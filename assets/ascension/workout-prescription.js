/* Shared AscensionX → SpartanX workout prescription.
 * Both the AscensionX programme page and native SpartanX Continue popup
 * call this single import builder. It does not mutate athlete records.
 * Plans and the recovery bridge are derived from the existing cycle state.
 */
(function(global){
 'use strict';
 const PLAN=[
 {week:1,name:'Volume foundation',topPct:72.5,topReps:6,backPct:67.5,backSets:3,backReps:6,rpe:7},
 {week:2,name:'Volume progression',topPct:77.5,topReps:5,backPct:72.5,backSets:4,backReps:5,rpe:7},
 {week:3,name:'Strength development',topPct:82.5,topReps:4,backPct:77.5,backSets:4,backReps:4,rpe:7.5},
 {week:4,name:'Intensification',topPct:87.5,topReps:3,backPct:82.5,backSets:3,backReps:3,rpe:8},
 {week:5,name:'Heavy strength',topPct:92.5,topReps:2,backPct:87.5,backSets:3,backReps:2,rpe:8.5},
 {week:6,name:'Deload & consolidate',topPct:60,topReps:5,backPct:null,backSets:0,backReps:0,rpe:6,deload:true}
];
 const LIFTS=['Back Squat','Bench Press','Deadlift','Overhead Press'];
 const key='ascensionx_strength_v1';
 const round=(n,step)=>Math.round(n/step)*step;
 // Repair a stale per-lift pointer only when a completed, cycle-linked log
 // already proves the next week. Preserve all logged sets, RPE and training maxes.
 function reconcileCompletedWeeks(state){
  const c=state?.cycle;
  if(!c?.created||!Array.isArray(state.logs))return state;
  const lifts=(Array.isArray(c.exercises)?c.exercises:LIFTS).filter(x=>LIFTS.includes(x));
  const logs=activeLogs(state);
  const weeks={...(c.weeks||{})};
  let changed=false;
  for(const lift of lifts){
   const current=Math.min(6,Math.max(1,Number(weeks[lift]||c.currentWeek)||1));
   const completed=Math.max(0,...logs.filter(x=>x.lift===lift&&x.setsComplete===true&&
    Number.isInteger(Number(x.week))&&Number(x.week)>=1&&Number(x.week)<=5)
    .map(x=>Number(x.week)));
   const next=Math.min(6,completed+1);
   if(next>current){weeks[lift]=next;changed=true;}
  }
  return changed?{...state,cycle:{...c,weeks}}:state;
 }
 // A completed SpartanX workout is the durable source of truth when the
 // cross-page completion queue was consumed by an older broken app version.
 // Only same-cycle, explicitly linked, fully prescribed sets may be recovered.
 function reconcileSavedSpartanSessions(state,storage=global.localStorage){
  const cycle=state?.cycle;
  if(!cycle?.created||!Array.isArray(state.logs))return state;
  const start=Date.parse(cycle.created);
  if(!Number.isFinite(start))return state;
  const allowed=new Set((Array.isArray(cycle.exercises)?cycle.exercises:LIFTS).filter(x=>LIFTS.includes(x)));
  const saved=sessions(storage);
  if(!saved.length)return reconcileCompletedWeeks(state);
  const logs=state.logs.slice();
  let changed=false;
  for(const session of saved.slice().reverse()){
   if(!Array.isArray(session?.exercises)||session.id==null)continue;
   const date=Date.parse(session.date||'');
   if(!Number.isFinite(date)||date<start)continue;
   for(const exercise of session.exercises){
    const link=exercise?.ascensionLink;
    if(!link||link.cycleId!==cycle.created||link.lift!==exercise.name||!allowed.has(link.lift))continue;
    const week=Number(link.week);
    if(!Number.isInteger(week)||week<1||week>PLAN.length)continue;
    const plan=PLAN[week-1],required=plan.deload?3:1+plan.backSets;
    const prescribed=Array.isArray(link.plannedSets)?link.plannedSets:[];
    const completed=(Array.isArray(exercise.sets)?exercise.sets:[]).filter(x=>
     ['Working Set','Backdown Set','B'].includes(x?.type));
    if(prescribed.length!==required||completed.length!==required||
     completed.some((set,i)=>set.done!==true||
      !Number.isFinite(Number(set.weight))||Number(set.weight)<=0||
      !Number.isInteger(Number(set.reps))||
      Number(set.reps)<(plan.deload?5:i===0?plan.topReps:plan.backReps)||
      !Number.isFinite(Number(prescribed[i]?.weight))||Number(prescribed[i].weight)<=0||
      !Number.isFinite(Number(prescribed[i]?.reps))||
      Number(set.weight)+0.01<Number(prescribed[i].weight)||
      Number(set.reps)<Number(prescribed[i].reps)))continue;
    const isThisLog=log=>log?.lift===link.lift&&Number(log.week)===week&&
     (log.cycleId===cycle.created||
      (!log.cycleId&&Number.isFinite(Date.parse(log.date||''))&&Date.parse(log.date)>=start));
    if(logs.some(log=>isThisLog(log)&&log.setsComplete===true))continue;
    const sets=completed.map((set,i)=>({
     label:plan.deload?'Deload '+(i+1):i===0?'Top set':'Back-off '+i,
     weight:Number(set.weight),reps:Number(set.reps),
     rpe:set.rpe==null||set.rpe===''?null:Number(set.rpe),done:true
    }));
    const scores=sets.map(x=>x.rpe).filter(x=>x!==null&&Number.isFinite(x));
    const avgRpe=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null;
    const existingIndex=logs.findIndex(isThisLog);
    const prior=existingIndex<0?null:logs[existingIndex];
    const recovered={...prior,id:prior?.id??(Number.isFinite(Number(session.id))?Number(session.id):date),
     date:session.date,source:'SpartanX',sourceSessionId:String(session.id),
     cycleId:cycle.created,lift:link.lift,week,sets,topWeight:sets[0].weight,
     topReps:sets[0].reps,volume:sets.reduce((sum,x)=>sum+x.weight*x.reps,0),
     notes:prior?.notes||'Recovered from completed SpartanX workout',
     avgRpe,success:avgRpe===null||avgRpe<=plan.rpe,setsComplete:true};
    if(existingIndex>=0)logs[existingIndex]=recovered;
    else logs.push(recovered);
    changed=true;
   }
  }
  return reconcileCompletedWeeks(changed?{...state,logs}:state);
 }
 function read(storage=global.localStorage){
  try{
   const state=JSON.parse(storage.getItem(key)||'null');
   if(!state?.cycle?.created||!Array.isArray(state.logs)||!state.profile?.max)return null;
   if(!Number.isFinite(Date.parse(state.cycle.created)))return null;
   const reconciled=reconcileSavedSpartanSessions(state,storage);
   if(reconciled!==state)try{storage.setItem(key,JSON.stringify(reconciled))}catch(_){}
   return reconciled;
  }catch(_){return null}
 }
 function activeLogs(state){
  const id=state?.cycle?.created,start=Date.parse(id||'');
  return (state?.logs||[]).filter(x=>x?.cycleId?
   x.cycleId===id:Number.isFinite(Date.parse(x?.date||''))&&
   Number.isFinite(start)&&Date.parse(x.date)>=start);
 }
 function sessions(storage){
  try{
   const raw=storage.getItem('spartx_db');
   if(!raw||raw.length>8000000)return [];
   const saved=JSON.parse(raw);
   return Array.isArray(saved?.sessions)?saved.sessions:[];
  }catch(_){return []}
 }
 // Warm-ups track the actual (including recovery-adjusted) working weight.
 // Four low-rep ramps for volume/deload; an extra submaximal single bridges
 // large jumps in the heavy weeks. All rounding is in the athlete's units.
 const WARMUP_VERSION=475;
 const WARMUP_STEP=5;
 function bridgeSingle(lift,week,top,last,step){
  if(!LIFTS.includes(lift)||week<4||week>5||!(top>0)||!(step>0)||!(last>0))return null;
  const gap=top-last;
  if(gap<Math.max(3*step,top*.13))return null;
  const ratio=(lift==='Bench Press'||lift==='Overhead Press') ? .93 : .915;
  const next=Math.min(round(top*ratio,step),top-step);
  return next>last&&next<top?{weight:next,reps:1}:null;
 }
 function legacyWarmupPlan(lift,week,top,step=2.5,oneRM=null){
  if(!LIFTS.includes(lift)||!Number.isInteger(week)||week<1||week>6||!Number.isFinite(top)||top<=0||!Number.isFinite(step)||step<=0)return [];
  // A first loaded set at ~37.5% of the athlete's actual 1RM is a coaching
  // starting point, NOT a minimum that may override a light working set.
  // No separate empty-bar/movement pattern set is added.
  const max=Number(oneRM),known=Number.isFinite(max)&&max>0;
  const ratios=week===6?[.42,.58,.70,.82]:[.43,.61,.72,.82];
  const floor=known&&week!==6?Math.min(top*.60,max*.375):0;
  const start=Math.max(top*ratios[0],floor);
  // Spread the remaining warm-ups across the available interval. Keep
  // the heavier phase bridge and the lower-stress deload calculation.
  const fractions=[0,.30,.50,.70];
  const result=[];
  ratios.forEach((ratio,i)=>{
   const desired=known&&week!==6?Math.max(top*ratio,start+(top-start)*fractions[i]):top*ratio;
   const weight=Math.min(round(desired,step),top-step);
   if(weight>0&&weight<top&&weight>(result.at(-1)?.weight||0))result.push({weight,reps:[5,3,2,1][i]});
  });
  const bridge=bridgeSingle(lift,week,top,result.at(-1)?.weight,step);
  if(bridge)result.push(bridge);
  return result;
 }
 // Jointly optimise a small lattice of 5 kg plate-load options. Preserve
 // the intended first-set anchor and low-rep progression, penalise widening
 // jumps and a disproportionately large final jump. Never round the top set.
 function warmupPlan(lift,week,top,step=2.5,oneRM=null){
  if(!LIFTS.includes(lift)||!Number.isInteger(week)||week<1||week>6||!Number.isFinite(top)||top<=WARMUP_STEP)return [];
  const grid=WARMUP_STEP,last=Math.floor((top-1e-8)/grid)*grid;
  // Standard Olympic bars weigh 20 kg. Do not invent sub-bar loads.
  const firstAllowed=20;
  if(last<firstAllowed)return [];
  const max=Number(oneRM),known=Number.isFinite(max)&&max>0;
  const ratios=week===6?[.42,.58,.70,.82]:[.43,.61,.72,.82];
  const start=Math.max(top*ratios[0],known&&week!==6?Math.min(top*.60,max*.375):0);
  let ideal=ratios.map((r,i)=>known&&week!==6?Math.max(top*r,start+(top-start)*[0,.30,.50,.70][i]):top*r);
  // Preserve four low-rep preparation sets, with an extra single in heavy
  // loading weeks when there is room. Very small loads use fewer sets.
  if(week>=4&&week<=5&&top-ideal[3]>=Math.max(10,top*.13))ideal.push(top*(lift==='Bench Press'||lift==='Overhead Press'?.93:.915));
  const minGap=Math.min(5,top/10);
  const maxCount=Math.floor((last-firstAllowed)/grid)+1;
  if(maxCount<ideal.length)ideal=ideal.slice(0,maxCount);
  if(!ideal.length)return [];
  const reps=[5,3,2,1,1],n=ideal.length;
  // Candidate windows around each ideal, including enough adjacent grid
  // choices to handle ties and closely spaced final sets. At most 9^5 paths.
  const choices=ideal.map((v,i)=>{
   const lo=firstAllowed+i*grid,hi=last-(n-1-i)*grid;
   const mid=Math.max(lo,Math.min(hi,round(v,grid)));
   const a=[];
   for(let w=Math.max(lo,mid-20);w<=Math.min(hi,mid+20);w+=grid)a.push(w);
   return a;
  });
  let best=null,bestCost=Infinity;
  function visit(seq,cost){
   const i=seq.length;
   if(cost>bestCost)return;
   if(i===n){
    const gap=top-seq.at(-1),prior=n>1?seq.at(-1)-seq.at(-2):gap;
    const finalCost=cost+2*Math.max(0,gap-prior-2.5)**2+3*Math.max(0,gap-Math.max(10,top*(week>=4&&week<=5?.12:.18)))**2+2*Math.max(0,minGap-gap)**2;
    if(finalCost<bestCost){bestCost=finalCost;best=seq.slice();}
    return;
   }
   for(const w of choices[i]){
    const prev=seq.at(-1);
    if(i&&w<=prev)continue;
    const gap=i?w-prev:0,prior=i>1?prev-seq[i-2]:gap;
    const penalty=(w-ideal[i])**2*(i===0?2:1)+1.5*Math.max(0,gap-prior-2.5)**2+2*Math.max(0,gap-Math.max(15,top*.25))**2;
    visit([...seq,w],cost+penalty);
   }
  }
  visit([],0);
  return (best||[]).map((weight,i)=>({weight,reps:reps[i]}));
 }
 // Upgrade only an ACTIVE linked draft, adding one bridge single before the
 // first working set. Preserve every existing set object and any entered data.
 // Never add a warm-up after working sets have started or to a historical edit.
 function upgradeActiveWarmups(exercise,cycleId,step=2.5,oneRM=null){
  const link=exercise?.ascensionLink,sets=exercise?.sets;
  if(!cycleId||link?.cycleId!==cycleId||link.lift!==exercise.name||
   Number(link.warmupVersion)>=WARMUP_VERSION||!Array.isArray(sets))return false;
  const warm=s=>/^(?:W|Warm[ -]?up)$/i.test(String(s?.type||''));
  const index=sets.findIndex(s=>!warm(s));
  if(index<1||sets.slice(index).some(s=>warm(s)||s?.done===true||s?.rpe!=null&&s.rpe!==''))return false;
  const first=sets[index],last=sets[index-1];
  if(!['Working Set','Backdown Set','B'].includes(first.type))return false;
  // Preserve a deliberately customised warm-up sequence; only bridge an
  // ascending existing ramp, never delete or overwrite any earlier row.
  const prefix=sets.slice(0,index);
  if(prefix.some((s,i)=>!Number.isFinite(Number(s.weight))||Number(s.weight)<=0||
   i>0&&Number(s.weight)<=Number(prefix[i-1].weight)))return false;
  // Only replace an untouched, precisely recognised previous-version
  // prescription. Completed, manually modified, or partial warm-ups stay
  // intact. The original bridge migration can still append a missing single.
  const untouched=prefix.every(s=>s.done===false&&(s.rpe==null||s.rpe===''));
  const week=Number(link.week),top=Number(first.weight);
  if(untouched&&[424,425].includes(Number(link.warmupVersion))&&Number(oneRM)>0){
   const old=legacyWarmupPlan(link.lift,week,top,Number(link.warmupStep)||2.5,Number(link.warmupVersion)===425?oneRM:null);
   const matches=old.length===prefix.length&&old.every((s,i)=>s.weight===Number(prefix[i].weight)&&s.reps===Number(prefix[i].reps));
   if(matches){
    const next=warmupPlan(link.lift,week,top,step,oneRM);
    if(next.length!==old.length||next.some((s,i)=>s.weight!==old[i]?.weight||s.reps!==old[i]?.reps)){
     sets.splice(0,index,...next.map(s=>({weight:String(s.weight),reps:String(s.reps),rpe:'',type:'Warm-up',done:false})));
     link.warmupVersion=WARMUP_VERSION;link.warmupStep=WARMUP_STEP;return true;
    }
    return false;
   }
  }
  if(Number(link.warmupVersion)>=425)return false;
  const bridge=bridgeSingle(link.lift,week,top,Number(last.weight),WARMUP_STEP);
  const next=bridge&&{...bridge,weight:Math.floor(bridge.weight/WARMUP_STEP)*WARMUP_STEP};
  if(next&&next.weight<=Number(last.weight))return false;
  if(!next)return false;
  sets.splice(index,0,{weight:String(next.weight),reps:'1',rpe:'',type:'Warm-up',done:false});
  link.warmupVersion=WARMUP_VERSION;
  return true;
 }
 function build(state,lift,storage=global.localStorage){
  const c=state?.cycle,p=state?.profile;
  if(!c?.created||!p||!LIFTS.includes(lift))return null;
  const lifts=Array.isArray(c.exercises)?c.exercises.filter(x=>LIFTS.includes(x)):LIFTS;
  if(!lifts.includes(lift))return null;
  const week=Math.min(6,Math.max(1,Number(c.weeks?.[lift]||c.currentWeek||1)));
  const plan=PLAN[week-1],step=Number(p.rounding)||2.5;
  const approved=Number(c.trainingMaxes?.[lift]);
  const tm=round(approved>0?approved:(Number(p.max[lift])||0)*(Number(p.tmPct)||95)/100,step);
  if(!(tm>0))return null;
  const topNormal=round(tm*plan.topPct/100,step);
  const backNormal=plan.backPct===null?null:round(tm*plan.backPct/100,step);
  const safe=global.SXAscensionLoadGuard?.reconcile({
   lift,week,trainingMax:tm,rounding:step,plan:PLAN,
   cycleId:c.created,logs:activeLogs(state),sessions:sessions(storage)
  });
  const top=safe?.topLoad??topNormal,back=safe?.backLoad??backNormal;
  const warmupSets=warmupPlan(lift,week,top,step,Number(p.max[lift]));
  const sets=plan.deload?Array.from({length:3},()=>({weight:top,reps:plan.topReps})):
   [{weight:top,reps:plan.topReps},...Array.from({length:plan.backSets},()=>
    ({weight:back,reps:plan.backReps}))];
  const liftTitle=({'Back Squat':'Squats','Bench Press':'Bench Press',
   'Deadlift':'Deadlifts','Overhead Press':'Overhead Press'})[lift]||lift;
  const cycleTitle=String(c.title||c.name||'').trim().slice(0,75)||liftTitle+' (current week)';
  return {source:'AscensionX',cycleId:c.created,cycleTitle,exercise:lift,
   week,weekLabel:plan.name,tm,targetRpe:plan.rpe,warmupSets,sets,warmupVersion:WARMUP_VERSION,warmupStep:WARMUP_STEP,warmupOneRM:Number(p.max[lift])||null,
   recoveryBridge:safe?.adjusted?{
    fromWeek:safe.sourceWeek,previousTop:safe.sourceTop,
    nominalTop:safe.nominalTop,adjustedTop:top
   }:null};
 }
 global.SXAscensionPrescription=Object.freeze({PLAN,LIFTS,WARMUP_VERSION,WARMUP_STEP,warmupPlan,legacyWarmupPlan,upgradeActiveWarmups,read,build,reconcileCompletedWeeks,reconcileSavedSpartanSessions});
})(window);
