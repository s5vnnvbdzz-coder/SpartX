/* CORE — session deviation evidence. Derived from saved logger snapshots;
 * no data writes, readiness diagnosis, or automatic tested-max replacement. */
(function(root){
'use strict';
const VERSION=1;
const n=v=>v==null||v===''?NaN:Number(v);
const kg=v=>Number.isFinite(n(v))&&n(v)>0&&n(v)<=1000;
const reps=v=>Number.isInteger(n(v))&&n(v)>=1&&n(v)<=100;
const effort=v=>Number.isFinite(n(v))&&n(v)>=6&&n(v)<=10?n(v):null;
const norm=v=>String(v??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const liftName=v=>({squat:'Back Squat',backsquat:'Back Squat',benchpress:'Bench Press',deadlift:'Deadlift',overheadpress:'Overhead Press'})[norm(v)]||null;
const type=s=>String(s?.type||s?.label||'Working Set');
const top=s=>/^(?:top(?:[ -]*set)?(?:\s*\d+)?|t)$/i.test(type(s));
const work=s=>s?.done===true&&s.completed!==false&&/^(?:working(?:[ -]*set)?(?:\s*\d+)?|top(?:[ -]*set)?(?:\s*\d+)?|back[ -]*(?:down|off)(?:[ -]*set)?(?:\s*\d+)?|t|b|\d+)$/i.test(type(s));
const failed=s=>s?.failed===true||s?.isFailed===true||s?.success===false;
const successful=s=>work(s)&&!failed(s)&&kg(s.weight)&&reps(s.reps);
const round=v=>Math.round(v*100)/100;
const family=lift=>['Back Squat','Deadlift'].includes(lift)?'lower':['Bench Press','Overhead Press'].includes(lift)?'press':null;
function referenceAt(plan,lift,week){
 plan=plan?._settingsSource||plan;
 if(!plan||plan.periodisedVersion!==1||plan.methodologyVersion!==2)return null;
 let value=plan.oneRms?.[lift];
 for(const r of (plan.settingsRevisions||[]).filter(r=>Number.isInteger(r?.week)&&r.week<=week).sort((a,b)=>a.week-b.week)){
  if(r.settings?.oneRms&&Object.hasOwn(r.settings.oneRms,lift))value=r.settings.oneRms[lift];
 }
 return kg(value)?n(value):null;
}
function analyseExercise(ex,options={}){
 const l=ex?.programmeLink,w=n(l?.week),lift=liftName(l?.lift||l?.sessionLift);
 if(l?.system!=='adaptive-block'||l.mode!=='powerlifting'||l.role!=='primary'||!lift||liftName(ex.name)!==lift||liftName(l.exerciseName)!==lift||
  l.substitutedFrom||ex.sxPrimarySubstitution||l.assessment||w===12||!Number.isInteger(w)||w<1||w>11||typeof l.programmeId!=='string'||!l.programmeId||typeof l.dayId!=='string'||!l.dayId||options.programmeId&&l.programmeId!==options.programmeId)return null;
 const plan=l.plannedWorkingSets||(Array.isArray(l.plannedSets)?l.plannedSets:null),count=n(l.plannedCount??l.plannedSets);
 if(!Array.isArray(plan)||!Number.isInteger(count)||count<1||count>20||plan.length!==count||!plan.every(s=>kg(s.weight)&&reps(s.reps)))return null;
 const planned=plan.map(s=>({weight:n(s.weight),reps:n(s.reps)})),prescribed=planned[0],target=effort(l.targetRpe);
 // A valid immutable logger snapshot is required; reject contradictory metadata.
 if(l.prescribedKg!=null&&n(l.prescribedKg)!==prescribed.weight||l.prescribedReps!=null&&n(l.prescribedReps)!==prescribed.reps)return null;
 const sets=(Array.isArray(ex.sets)?ex.sets:[]).slice(0,80);
 const first=sets.findIndex(top),original=first>=0&&successful(sets[first])?sets[first]:null;
 const actual=sets.filter(successful);
 if(!actual.length)return null;
 const limit=Math.max(...planned.map(s=>s.weight),original?n(original.weight):0);
 const extra=[];
 // Require a consecutive increasing sequence above the ORIGINAL prescription.
 // A later back-down or warm-up ends the sequence, never becomes test evidence.
 if(original){
  for(let i=first+1;i<sets.length;i++){
   const s=sets[i];
   if(!successful(s)||n(s.reps)!==1||n(s.weight)<limit+2.5){if(extra.length)break;continue;}
   if(extra.length&&n(s.weight)<=n(extra.at(-1).weight))break;
   extra.push(s);
  }
 }
 const modifiedTop=!!original&&prescribed.reps>1&&n(original.reps)===1&&n(original.weight)>=prescribed.weight+2.5;
 const possibleTest=extra.length>=2;
 const unexpectedSingle=extra.length>0||modifiedTop;
 const testLike=possibleTest||unexpectedSingle;
 const singles=[...(modifiedTop?[original]:[]),...extra].map(s=>({weight:n(s.weight),reps:1,rpe:effort(s.rpe)}));
 const heaviest=actual.reduce((a,b)=>n(b.weight)>n(a.weight)?b:a);
 const single=singles.length?singles.reduce((a,b)=>a.weight>=b.weight?a:b):null;
 const hardSingles=singles.filter(s=>s.rpe!=null&&s.rpe>=9).length;
 const highEffort=hardSingles>=2||singles.some(s=>s.rpe===10);
 const ordinary=actual.filter(s=>!extra.includes(s)&&!(modifiedTop&&s===original));
 // A candidate can satisfy the saved session slot but is not equivalent
 // to the intended back-down volume; no test-derived progression credit.
 const originalMet=!!original&&!modifiedTop&&n(original.reps)>=prescribed.reps;
 const modifiedComplete=possibleTest&&originalMet&&!l.recovery&&!sets.some(s=>s?.done===true&&failed(s));
 const plannedVolume=round(planned.reduce((a,s)=>a+s.weight*s.reps,0)),actualVolume=round(actual.reduce((a,s)=>a+n(s.weight)*n(s.reps),0));
 const actualReps=actual.reduce((a,s)=>a+n(s.reps),0),plannedReps=planned.reduce((a,s)=>a+s.reps,0);
 const hard=actual.filter(s=>effort(s.rpe)!=null&&(effort(s.rpe)>=9.5||target!=null&&effort(s.rpe)>target+1)).length;
 const matched=ordinary.length===planned.length&&ordinary.every((s,i)=>n(s.weight)===planned[i].weight&&n(s.reps)===planned[i].reps);
 const kind=possibleTest?'possible-assessment':unexpectedSingle?'unplanned-heavy-single':hard?'high-effort':actual.length<count||actualReps<plannedReps||actualVolume<plannedVolume*.9?'reduced-dose':!matched?'modified-dose':'as-prescribed';
 const reference=kg(l.referenceOneRM)?n(l.referenceOneRM):referenceAt(options.plan,lift,w);
 return {version:VERSION,programmeId:l.programmeId,week:w,dayId:l.dayId,lift,family:family(lift),recovery:l.recovery===true,kind,testLike,possibleTest,modifiedComplete,highEffort,hardSets:hard,hardSingles,singles,heaviestSingle:single,heaviestKg:n(heaviest.weight),plannedTop:{...prescribed,targetRpe:target},actualTop:original?{weight:n(original.weight),reps:n(original.reps),rpe:effort(original.rpe)}:null,plannedSets:count,actualSets:actual.length,ordinarySets:ordinary.length,plannedReps,actualReps,plannedVolume,actualVolume,referenceOneRM:reference??null,referencePct:reference&&single?round(single.weight/reference*100):null,referenceReview:!!(single&&single.rpe!=null&&single.rpe>=9.5&&reference&&Math.abs(single.weight-reference)>=2.5),matched,readOnly:true};
}
function analyseHistory(history=[],options={}){
 const slots=new Map();
 for(const s of Array.isArray(history)?history:[]){
  const ms=Date.parse(s?.date||s?.completedAt||'');
  if(!Number.isFinite(ms)||Number.isFinite(options.beforeMs)&&ms>=options.beforeMs)continue;
  for(const ex of Array.isArray(s.exercises)?s.exercises:[]){
   const r=analyseExercise(ex,options);if(!r||Number.isInteger(options.beforeWeek)&&r.week>=options.beforeWeek)continue;
   const key=JSON.stringify([r.programmeId,r.week,r.dayId,r.lift]),signature=JSON.stringify([s.id??null,ms,r]);
   const group=slots.get(key)||new Map();group.set(signature,{...r,date:ms});slots.set(key,group);
  }
 }
 // Multiple distinct submissions for the same slot are ambiguous; do not choose
 // an outcome or allow duplicate evidence to drive workload adjustments.
 return [...slots.values()].filter(g=>g.size===1).map(g=>g.values().next().value).sort((a,b)=>b.date-a.date||b.week-a.week);
}
function comparableHistory(history=[],options={}){
 // Keep actual history elsewhere (PRs, volume, fatigue and recovery). Remove
 // only the mixed primary exposure from ordinary matched-dose learning.
 return (Array.isArray(history)?history:[]).map(s=>{
  if(!Array.isArray(s?.exercises))return s;
  let changed=false;
  const exercises=s.exercises.flatMap(ex=>{
   const l=ex?.programmeLink,week=n(l?.week);
   // The original Periodised logger stored mode but not goal. Backfill
   // only in the in-memory learning view of a positively identified cycle.
   const linked=l?.system==='adaptive-block'&&l.mode==='powerlifting'&&typeof l.programmeId==='string'&&l.programmeId&&
    (options.programmeId?l.programmeId===options.programmeId:l.periodisedVersion===1)&&
    Number.isInteger(week)&&week>=1&&week<=12&&['primary','secondary','assistance'].includes(l.role)&&norm(l.exerciseName)===norm(ex.name);
   if(!linked)return [ex];
   if(analyseExercise(ex,options)?.testLike){changed=true;return [];}
   if(l.goal==null){changed=true;return [{...ex,programmeLink:{...l,goal:'powerlifting'}}];}
   return [ex];
  });
  return changed?{...s,exercises}:s;
 });
}
function nextWeekRisk(history,plan,week){
 if(!plan||plan.periodisedVersion!==1||plan.methodologyVersion!==2||!Number.isInteger(week)||week<2||week>10||[4,8].includes(week))return [];
 return analyseHistory(history,{programmeId:plan.id,plan,beforeWeek:week}).filter(r=>r.week===week-1&&!r.recovery&&r.testLike&&r.highEffort);
}
function label(r){return ({'possible-assessment':'Possible strength assessment','unplanned-heavy-single':'Unplanned heavy single','high-effort':'High-effort deviation','reduced-dose':'Reduced training dose','modified-dose':'Modified training dose','as-prescribed':'As prescribed'})[r?.kind]||'Session review';}
function describe(r){
 const load=r.heaviestSingle,base=r.actualSets+' / '+r.plannedSets+' working sets · '+r.actualReps+' / '+r.plannedReps+' reps · '+r.actualVolume+' / '+r.plannedVolume+' kg';
 const assessment=load?' · '+r.ordinarySets+' ordinary sets + '+r.singles.length+' unplanned singles · '+load.weight+' kg × 1'+(load.rpe!=null?' @ RPE '+load.rpe:' · RPE not logged')+(r.referencePct!=null?' · '+r.referencePct+'% of recorded 1RM':''):'';
 const review=r.referenceReview?' Review '+load.weight+' kg as a possible conservative reference; not a confirmed fresh 1RM.':'';
 return base+assessment+(r.testLike?' · Not normal progression evidence.':'')+(r.highEffort?' High-effort unplanned singles: review overlapping training and recovery.':'')+review;
}
const api=Object.freeze({VERSION,analyseExercise,analyseHistory,comparableHistory,nextWeekRisk,referenceAt,family,label,describe});
root.SXSessionDeviation=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
