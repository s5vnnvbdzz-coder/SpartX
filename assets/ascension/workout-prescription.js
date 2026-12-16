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
 // A new lift joins the calendar, not the intensity already reached by
 // existing lifts. Preserve the common Week 6 deload and cap introductory work.
 function planFor(cycle,lift){
  const legacy=cycle?.compoundTransition,join=Number.isInteger(cycle?.compoundJoins?.[lift])?{version:1,lift,startWeek:cycle.compoundJoins[lift]}:legacy;
  if(join?.version!==1||lift!==join.lift||!Number.isInteger(join.startWeek)||join.startWeek<2||join.startWeek>5)return PLAN;
  return PLAN.map(p=>{
   if(p.week<join.startWeek||p.deload)return p;
   const substituted=(cycle.substitutedDays||[]).filter(d=>d.lift===lift&&d.week>=join.startWeek&&d.week<p.week).length;
   const index=Math.max(0,Math.min(2,p.week-join.startWeek-substituted)),base=PLAN[index];
   return {...base,week:p.week,name:(lift==='Overhead Press'?'OHP':lift)+' introduction · '+(index+1),backSets:2,rpe:Math.min(7.5,base.rpe)};
  });
 }
 function liftStartWeek(cycle,lift){const j=cycle?.compoundTransition;return Number.isInteger(cycle?.compoundJoins?.[lift])?cycle.compoundJoins[lift]:j?.version===1&&j.lift===lift?j.startWeek:1;}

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
 // Day completion is a separate evidence channel. It never creates a
 // main-lift log, never transfers substitute loads, and never alters a TM.
 function substitutedDays(state,storage=global.localStorage){
  const c=state?.cycle,start=Date.parse(c?.created||'');
  if(!Number.isFinite(start)||c.compoundTransition?.version!==1)return [];
  const allowed=new Set(c.exercises||[]),found=new Map();
  for(const session of sessions(storage)){
   if(session.id==null||String(session.id)===c.compoundTransition.weekOneExtension?.sessionId||!Number.isFinite(Date.parse(session.date))||Date.parse(session.date)<start)continue;
   for(const ex of session.exercises||[]){
    const l=ex.sxPrimarySubstitution,week=Number(l?.week),count=Number(l?.plannedSets),reps=Number(l?.repsMin);
    if(l?.version!==1||l.cycleId!==c.created||l.lift!==c.compoundTransition.lift||l.lift!=='Overhead Press'||ex.name!=='Smith Machine Shoulder Press'||!allowed.has(l.lift)||l.exercise!==ex.name||l.lift===ex.name||ex.ascensionLink||
     !Number.isInteger(week)||week<liftStartWeek(c,l.lift)||week>5||!Number.isInteger(count)||count!==3||!Number.isInteger(reps)||reps<1||reps>20)continue;
    const work=(ex.sets||[]).filter(z=>z?.done===true&&/^(?:Working Set|Backdown Set|B)$/i.test(z.type||'')&&Number.isFinite(Number(z.weight))&&Number(z.weight)>0&&Number.isInteger(Number(z.reps))&&Number(z.reps)>=reps);
    if(work.length<count)continue;
    found.set(l.lift+'|'+week,{lift:l.lift,week,exercise:ex.name,sessionId:String(session.id)});
   }
  }
  return [...found.values()];
 }
 // Explicit athlete-approved calendar correction. The original workout is
 // immutable: its session ID is attributed to Week 1 only, never strength.
 function weekOneExtensionCandidates(state,storage=global.localStorage){
  const c=state?.cycle,j=c?.compoundTransition;
  if(j?.version!==1||j.startWeek!==2||j.priorSupportCompletedThrough!==1||j.weekOneExtension||
     c.exercises?.join('|')!==LIFTS.join('|')||state.draft)return [];
  try{if(JSON.parse(storage.getItem('spartx_draft_v1')||'null')?.sessionActive)return [];}catch(_){return [];}
  const main=LIFTS.slice(0,3),logs=activeLogs(state);
  if(!main.every(l=>Number(c.weeks?.[l])===2&&logs.some(z=>z.lift===l&&Number(z.week)===1&&z.setsComplete===true))||
     logs.some(z=>Number(z.week)>=2||z.lift==='Overhead Press')||![2,3].includes(Number(c.weeks?.['Overhead Press'])))return [];
  const saved=sessions(storage);
  if(saved.some(s=>(s.exercises||[]).some(e=>e.ascensionLink?.cycleId===c.created&&Number(e.ascensionLink.week)>=2)))return [];
  const validSet=z=>z?.done===true&&/^(?:Working Set|Backdown Set|B)$/i.test(z.type||'Working Set')&&Number.isFinite(Number(z.weight))&&Number(z.weight)>0&&Number.isInteger(Number(z.reps))&&Number(z.reps)>0;
  return saved.filter(s=>s.id!=null&&Number.isFinite(Date.parse(s.date))&&Date.parse(s.date)>=Date.parse(c.created)&&
   !(s.exercises||[]).some(e=>e.ascensionLink||e.sxPowerbuildingSupport||e.programmeLink||e.bodybuildingLink||
    (e.sxStrengthSizeCompanion&&(e.sxStrengthSizeCompanion.cycleId!==c.created||e.sxStrengthSizeCompanion.lift!=='Overhead Press'||Number(e.sxStrengthSizeCompanion.week)!==2)))&&
   (s.exercises||[]).some(e=>e.name==='Smith Machine Shoulder Press'&&(e.sets||[]).filter(validSet).length>=3&&
    (!e.sxPrimarySubstitution||(e.sxPrimarySubstitution.cycleId===c.created&&e.sxPrimarySubstitution.lift==='Overhead Press'&&Number(e.sxPrimarySubstitution.week)===2))))
   .filter(s=>!saved.some(other=>String(other.id)!==String(s.id)&&(other.exercises||[]).some(e=>e.sxPrimarySubstitution?.cycleId===c.created&&Number(e.sxPrimarySubstitution.week)>=2)))
   .filter(s=>Number(c.weeks?.['Overhead Press'])===2||substitutedDays(state,storage).some(d=>d.week===2&&d.sessionId===String(s.id)))
   .map(s=>({sessionId:String(s.id),name:String(s.name||'Smith Machine Shoulder Press'),date:s.date}));
 }
 function previewWeekOneExtension(state,sessionId,storage=global.localStorage){
  const chosen=weekOneExtensionCandidates(state,storage).find(s=>s.sessionId===String(sessionId));
  if(!chosen)return {valid:false,message:'No eligible saved Smith OHP session before Week 2 training. No changes made.'};
  const c=state.cycle,extension={sessionId:chosen.sessionId,week:1,day:5,lift:'Overhead Press',exercise:'Smith Machine Shoulder Press'};
  const next={...state,cycle:{...c,weeks:{...c.weeks,'Overhead Press':2},currentWeek:2,
   compoundTransition:{...c.compoundTransition,weekOneExtension:extension},
   substitutedDays:(c.substitutedDays||[]).filter(d=>d.sessionId!==chosen.sessionId)}};
  return {valid:true,state:next,extension};
 }
 function applyWeekOneExtension(sessionId,storage=global.localStorage){
  try{
   const state=JSON.parse(storage.getItem(key)||'null'),preview=previewWeekOneExtension(state,sessionId,storage);
   if(!preview.valid)return preview;
   storage.setItem(key,JSON.stringify(preview.state));return preview;
  }catch(_){return {valid:false,message:'Unable to save calendar correction. No workout history was changed.'};}
 }
 // Recover a legacy or incomplete SBD -> OHP calendar transition. This is
 // explicitly confirmed by the athlete, never a fabricated completed lift.
 function weekTwoAlignment(state,storage=global.localStorage){
  const c=state?.cycle,j=c?.compoundTransition;
  if(!c?.created||c.exercises?.length!==4||!LIFTS.every(l=>c.exercises.includes(l))||
     Number(c.weeks?.['Overhead Press'])!==1||state.draft||
     (j&&(j.version!==1||j.lift!=='Overhead Press'||j.startWeek!==2||j.weekOneExtension)))return null;
  try{if(JSON.parse(storage.getItem('spartx_draft_v1')||'null')?.sessionActive)return null;}catch(_){return null;}
  const main=LIFTS.slice(0,3),logs=activeLogs(state),prefs=global.SXAscensionAdaptive?.read(c.created,storage);
  if(!prefs?.enabled||![4,5].includes(prefs.days)||prefs.scheduleChange||
     !Number.isFinite(Number(state.profile?.max?.['Overhead Press']))||Number(state.profile.max['Overhead Press'])<=0||
     !main.every(l=>Number(c.weeks?.[l])===2&&logs.some(z=>z.lift===l&&Number(z.week)===1&&z.setsComplete===true))||
     logs.some(z=>Number(z.week)>=2||z.lift==='Overhead Press'))return null;
  const saved=sessions(storage);
  if(saved.some(s=>(s.exercises||[]).some(e=>
    (e.ascensionLink?.cycleId===c.created&&(Number(e.ascensionLink.week)>=2||e.ascensionLink.lift==='Overhead Press'))||
    (e.sxPowerbuildingSupport?.cycleId===c.created&&Number(e.sxPowerbuildingSupport.week)>=2)||
    (e.sxPrimarySubstitution?.cycleId===c.created&&Number(e.sxPrimarySubstitution.week)>=2))))return null;
  const validSet=z=>z?.done===true&&/^(?:Working Set|Backdown Set|B)$/i.test(z.type||'Working Set')&&Number.isFinite(Number(z.weight))&&Number(z.weight)>0&&Number.isInteger(Number(z.reps))&&Number(z.reps)>0;
  const candidates=saved.filter(s=>s.id!=null&&Date.parse(s.date)>=Date.parse(c.created)&&
    !(s.exercises||[]).some(e=>e.ascensionLink||e.sxPowerbuildingSupport||e.programmeLink||e.bodybuildingLink||
      (e.sxPrimarySubstitution&&(e.sxPrimarySubstitution.cycleId!==c.created||e.sxPrimarySubstitution.lift!=='Overhead Press'||Number(e.sxPrimarySubstitution.week)!==1))||
      (e.sxStrengthSizeCompanion&&(e.sxStrengthSizeCompanion.cycleId!==c.created||e.sxStrengthSizeCompanion.lift!=='Overhead Press'||Number(e.sxStrengthSizeCompanion.week)!==1)))&&
    (s.exercises||[]).some(e=>e.name==='Smith Machine Shoulder Press'&&(e.sets||[]).filter(validSet).length>=3))
    .map(s=>({sessionId:String(s.id),name:String(s.name||'Smith Machine Shoulder Press'),date:s.date}));
  return {candidates};
 }
 function previewWeekTwoAlignment(state,sessionId,storage=global.localStorage){
  const eligible=weekTwoAlignment(state,storage);
  if(!eligible)return {valid:false,message:'This calendar cannot be safely aligned. Finish any active draft and review cycle history.'};
  const chosen=sessionId?eligible.candidates.find(s=>s.sessionId===String(sessionId)):null;
  if(sessionId&&!chosen)return {valid:false,message:'Choose an eligible saved Smith press workout or align Week 2 without attribution.'};
  const c=state.cycle,transition={...(c.compoundTransition||{}),version:1,lift:'Overhead Press',startWeek:2,days:5,priorSupportCompletedThrough:1,calendarAlignment:'athlete-confirmed'};
  if(chosen)transition.weekOneExtension={sessionId:chosen.sessionId,week:1,day:5,lift:'Overhead Press',exercise:'Smith Machine Shoulder Press'};
  const next={...state,cycle:{...c,exercises:[...LIFTS],weeks:{...c.weeks,'Overhead Press':2},currentWeek:2,compoundTransition:transition}};
  const scratch={getItem:k=>k===key?JSON.stringify(next):storage.getItem(k)};
  const layout=global.SXAscensionAdaptive?.schedule(null,scratch);
  if(!layout?.valid||layout.slots.length!==5||layout.slots.some(s=>s.week!==2)||layout.slots[0]?.lift!=='Back Squat'||layout.slots[3]?.lift!=='Overhead Press'||layout.slots[4]?.kind!=='support')return {valid:false,message:'Unable to verify the five-day Week 2 schedule.'};
  return {valid:true,state:next,extension:transition.weekOneExtension||null};
 }
 function applyWeekTwoAlignment(sessionId,storage=global.localStorage){
  try{const state=JSON.parse(storage.getItem(key)||'null'),preview=previewWeekTwoAlignment(state,sessionId,storage);
   if(preview.valid)storage.setItem(key,JSON.stringify(preview.state));return preview;
  }catch(_){return {valid:false,message:'Unable to save calendar alignment. No workout history was changed.'};}
 }
 function reconcileSubstitutedDays(state,storage=global.localStorage){
  const c=state?.cycle;if(!c?.created)return state;
  const days=substitutedDays(state,storage),weeks={...(c.weeks||{})};
  let changed=false;
  for(const lift of c.exercises||[]){
   let w=Math.max(1,Number(weeks[lift]||c.currentWeek)||1);
   while(w<6&&days.some(d=>d.lift===lift&&d.week===w)){w++;changed=true;}
   if(w!==Number(weeks[lift]||c.currentWeek||1))weeks[lift]=w;
  }
  const prior=JSON.stringify(c.substitutedDays||[]);
  if(!changed&&prior===JSON.stringify(days))return state;
  return {...state,cycle:{...c,weeks,substitutedDays:days}};
 }
 // Validate the exact bounded recovery structure recorded at import. This is
 // independent of current consent: completed approved workouts remain valid
 // after disabling autonomy, changing TM or switching the selected lift.
 function recoveryStructure(link,plan){
  const a=link?.goalAdaptation,p=link?.plannedSets;
  if(!a||a.kind!=='autonomous-phase-recovery'||a.autoApply!==true||a.structureVersion!==1||
    a.cycleId!==link.cycleId||a.lift!==link.lift||a.week!==link.week||![3,4].includes(link.week)||plan?.deload||link.recoveryBridge)return null;
  const step=a.rounding,tm=Number(link.importedTm),base=a.baselineSets;
  const count=1+plan.backSets;
  if(!Number.isFinite(step)||step<=0||step>5||!Number.isFinite(tm)||tm<=0||!Array.isArray(base)||base.length!==count||!Array.isArray(p)||p.length!==(count>=4?count-1:count))return null;
  for(let i=0;i<base.length;i++){
   const reps=i===0?plan.topReps:plan.backReps,pct=i===0?plan.topPct:plan.backPct;
   if(base[i]?.reps!==reps||reps<2||Math.abs(Number(base[i]?.weight)-round(tm*pct/100,step))>.001||!Number.isFinite(Number(base[i]?.weight)))return null;
   if(i<p.length&&(!Number.isFinite(Number(p[i]?.weight))||p[i].weight<=0||Math.abs(p[i].weight-(base[i].weight-step))>.001||p[i].reps!==Math.max(2,reps-1)))return null;
  }
  if(a.baselineTop!==base[0].weight||a.reviewedTop!==p[0].weight)return null;
  return p;
 }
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
    if(week<liftStartWeek(cycle,link.lift))continue;
    const plan=planFor(cycle,link.lift)[week-1],structure=recoveryStructure(link,plan),required=structure?.length??(plan.deload?3:1+plan.backSets);
    const prescribed=Array.isArray(link.plannedSets)?link.plannedSets:[];
    if(link.goalAdaptation?.structureVersion&&!structure)continue;
    const completed=(Array.isArray(exercise.sets)?exercise.sets:[]).filter(x=>
     ['Working Set','Backdown Set','B'].includes(x?.type));
    if(prescribed.length!==required||completed.length!==required||
     completed.some((set,i)=>set.done!==true||
      !Number.isFinite(Number(set.weight))||Number(set.weight)<=0||
      !Number.isInteger(Number(set.reps))||
      Number(set.reps)<(structure?structure[i].reps:plan.deload?5:i===0?plan.topReps:plan.backReps)||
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
  return reconcileSubstitutedDays(reconcileCompletedWeeks(changed?{...state,logs}:state),storage);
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
 const WARMUP_VERSION=426;
 // Keep the athlete's light-load resolution; from 60 kg use a 5 kg grid.
 // Working sets and TM rounding are not changed.
 function warmupWeight(desired,top,step,legacy=false){
  const increment=!legacy&&desired>=60?5:step;
  const ceiling=Math.floor((top-step+1e-8)/increment)*increment;
  return Math.min(round(desired,increment),legacy?top-step:ceiling);
 }
 function bridgeSingle(lift,week,top,last,step,legacy=false){
  if(!LIFTS.includes(lift)||week<4||week>5||!(top>0)||!(step>0)||!(last>0))return null;
  const gap=top-last;
  if(gap<Math.max(3*step,top*.13))return null;
  const ratio=(lift==='Bench Press'||lift==='Overhead Press') ? .93 : .915;
  const next=warmupWeight(top*ratio,top,step,legacy);
  return next>last&&next<top?{weight:next,reps:1}:null;
 }
 function warmupPlan(lift,week,top,step=2.5,oneRM=null,legacy=false){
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
   const weight=warmupWeight(desired,top,step,legacy);
   if(weight>0&&weight<top&&weight>(result.at(-1)?.weight||0))result.push({weight,reps:[5,3,2,1][i]});
  });
  const bridge=bridgeSingle(lift,week,top,result.at(-1)?.weight,step,legacy);
  if(bridge)result.push(bridge);
  return result;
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
   const old=warmupPlan(link.lift,week,top,step,Number(link.warmupVersion)===425?oneRM:null,true);
   const matches=old.length===prefix.length&&old.every((s,i)=>s.weight===Number(prefix[i].weight)&&s.reps===Number(prefix[i].reps));
   if(matches){
    const next=warmupPlan(link.lift,week,top,step,oneRM);
    if(next.length!==old.length||next.some((s,i)=>s.weight!==old[i]?.weight||s.reps!==old[i]?.reps)){
     sets.splice(0,index,...next.map(s=>({weight:String(s.weight),reps:String(s.reps),rpe:'',type:'Warm-up',done:false})));
     link.warmupVersion=WARMUP_VERSION;return true;
    }
    link.warmupVersion=WARMUP_VERSION;return false;
   }
   return false; // Unrecognised manual ramp is not rewritten.
  }
  if(Number(link.warmupVersion)===425)return false;
  const next=bridgeSingle(link.lift,week,top,Number(last.weight),step);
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
  const template=planFor(c,lift),basePlan=template[week-1],step=Number(p.rounding)||2.5;
  if(week<liftStartWeek(c,lift))return null;
  const plan=basePlan;
  const approved=Number(c.trainingMaxes?.[lift]);
  const tm=round(approved>0?approved:(Number(p.max[lift])||0)*(Number(p.tmPct)||95)/100,step);
  if(!(tm>0))return null;
  const topNormal=round(tm*plan.topPct/100,step);
  const backNormal=plan.backPct===null?null:round(tm*plan.backPct/100,step);
  const safe=global.SXAscensionLoadGuard?.reconcile({
   lift,week,trainingMax:tm,rounding:step,plan:template,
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
   week,weekLabel:plan.name,tm,targetRpe:plan.rpe,warmupSets,sets,warmupVersion:WARMUP_VERSION,warmupStep:step,warmupOneRM:Number(p.max[lift])||null,
   recoveryBridge:safe?.adjusted?{
    fromWeek:safe.sourceWeek,previousTop:safe.sourceTop,
    nominalTop:safe.nominalTop,adjustedTop:top
   }:null};
 }
 global.SXAscensionPrescription=Object.freeze({PLAN,LIFTS,planFor,liftStartWeek,WARMUP_VERSION,warmupPlan,upgradeActiveWarmups,read,build,reconcileCompletedWeeks,reconcileSavedSpartanSessions,recoveryStructure,substitutedDays,reconcileSubstitutedDays,weekOneExtensionCandidates,previewWeekOneExtension,applyWeekOneExtension,weekTwoAlignment,previewWeekTwoAlignment,applyWeekTwoAlignment});
})(typeof window!=='undefined'?window:globalThis);
