/* CORE goal intelligence — first release: read-only planning milestones.
   The athlete's current 1RM and approved TM remain authoritative.
   Goal-equivalent sets are illustrative, never workout prescriptions. */
(function(root){
'use strict';
const VERSION='1.0-preview',KEY='sx_intelligence_linked_goals_v1',CYCLE='ascensionx_strength_v1';
const aliases={'Squat':'Back Squat','Back Squat':'Back Squat','Bench Press':'Bench Press','Deadlift':'Deadlift','Overhead Press':'Overhead Press'};
const valid=x=>typeof x==='number'&&Number.isFinite(x)&&x>=1&&x<=1500;
const kg=x=>Math.round(x*10)/10;
function goalKey(lift){return aliases[lift]==='Back Squat'?'Squat':aliases[lift]||null;}
function readGoals(storage=root.localStorage){
 try{const raw=storage.getItem(KEY);if(!raw||raw.length>20000)return {};
 const v=JSON.parse(raw);return Object.fromEntries(['Squat','Bench Press','Deadlift','Overhead Press'].filter(k=>valid(v?.[k])).map(k=>[k,v[k]]));}catch(_){return {};}
}
function readCycle(storage=root.localStorage){
 try{const raw=storage.getItem(CYCLE);if(!raw||raw.length>8000000)return null;const s=JSON.parse(raw);return s?.cycle?.created&&Number.isFinite(Date.parse(s.cycle.created))&&s.profile?.max?s:null;}catch(_){return null;}
}
// Epley with estimated reps in reserve: a transparent starting heuristic,
// not an individualized validated RPE table. Limit to low/moderate reps.
function equivalent(max,reps,rpe,step=5){
 if(!valid(max)||!Number.isInteger(reps)||reps<1||reps>8||!Number.isFinite(rpe)||rpe<6||rpe>10||!Number.isFinite(step)||step<=0||step>10)return null;
 const effective=reps+10-rpe,raw=effective===1?max:max/(1+effective/30);
 const load=Math.floor((raw+1e-8)/step)*step;
 return load>0?kg(load):null;
}
function preview({lift,goal,current,step=5,rpe=8,workout=null}={}){
 const name=aliases[lift];if(!name||!valid(goal))return null;
 const known=valid(current),gap=known?kg(goal-current):null;
 const rows=[8,5,4,3,2,1].map(reps=>({reps,rpe,current:known?equivalent(current,reps,rpe,step):null,target:equivalent(goal,reps,rpe,step)}));
 // These are actual native prescribed sets, not recalculated from the goal.
 const session=workout?.exercise===name&&Number.isInteger(workout.week)&&Array.isArray(workout.sets)?{
 week:workout.week,tm:workout.tm,targetRpe:workout.targetRpe,sets:workout.sets.map(s=>({weight:s.weight,reps:s.reps})),recovery:workout.week===6}:null;
 return {version:VERSION,lift:name,goal,current:known?current:null,gap,progressPct:known?kg(current/goal*100):null,rows,session,
 status:!known?'current-1rm-required':gap<=0?'target-met-or-below-baseline':'working-towards-target',
 guidance:!known?'Set a current 1RM in AscensionX to compare capacity.':gap<=0?'Maintain verified capacity; review the next goal before changing the programme.':'Use current capacity and prescribed RPE; reassess progress from completed sets before changing training max.',
 advisoryOnly:true,autoApply:false};
}
function fromStorage(lift,storage=root.localStorage,workout=null){
 const key=goalKey(lift),goals=readGoals(storage),state=readCycle(storage);
 if(!key||!valid(goals[key]))return null;
 const name=aliases[lift],active=Array.isArray(state?.cycle?.exercises)&&state.cycle.exercises.includes(name);
 // Never use an inactive lift's old max as active-cycle evidence.
 const current=active?Number(state.profile.max[name]):null;
 return preview({lift,goal:goals[key],current:valid(current)?current:null,workout});
}

// Shadow decisions for the next unstarted classic primary session. The existing
// prescription remains authoritative. One exposure per cycle week; ambiguous
// duplicates, warmups, substitutions and incomplete or unlinked work are excluded.
const DECISION_VERSION='2.0-shadow';
function observations(sessions,{lift,cycleId,week}={}){
 if(!aliases[lift]||typeof cycleId!=='string'||!Number.isInteger(week))return [];
 const start=Date.parse(cycleId);if(!Number.isFinite(start))return [];
 const byWeek=new Map();
 for(const session of Array.isArray(sessions)?sessions:[]){
  const date=Date.parse(session?.date||'');
  if(session?.id==null||!Number.isFinite(date)||date<start)continue;
  for(const ex of Array.isArray(session.exercises)?session.exercises:[]){
   const link=ex?.ascensionLink,w=Number(link?.week);
   if(ex.name!==aliases[lift]||ex.sxPrimarySubstitution||link?.cycleId!==cycleId||link.lift!==aliases[lift]||!Number.isInteger(w)||w<1||w>=Math.min(week,6))continue;
   // Record all competing linked exposures, even if one is incomplete.
   const list=byWeek.get(w)||[];list.push({session,ex,link,date});byWeek.set(w,list);
  }
 }
 const rows=[];
 for(const [w,list] of byWeek){
  if(list.length!==1)continue;
  const {session,ex,link,date}=list[0],target=Number(link.targetRpe);
  const sets=(ex.sets||[]).filter(x=>['Working Set','Backdown Set','B'].includes(x?.type)),planned=link.plannedSets;
  if(!Number.isFinite(target)||target<6||target>9||!Array.isArray(planned)||!planned.length||sets.length!==planned.length)continue;
  if(!sets.every((s,i)=>s.done===true&&valid(Number(s.weight))&&Number.isInteger(Number(s.reps))&&Number(s.reps)>=1&&Number(s.reps)<=12&&s.rpe!==''&&s.rpe!=null&&Number(s.rpe)>=6&&Number(s.rpe)<=10&&valid(Number(planned[i]?.weight))&&Number.isInteger(Number(planned[i]?.reps))&&Number(planned[i].reps)>0))continue;
  const top=sets[0],rpe=Number(top.rpe),reps=Number(top.reps),weight=Number(top.weight);
  const met=sets.every((s,i)=>Number(s.weight)>=Number(planned[i].weight)-.01&&Number(s.reps)>=Number(planned[i].reps));
  const delta=Math.max(...sets.map(s=>Number(s.rpe)-target));
  const estimate=reps<=8?kg(weight*(1+(reps+10-rpe)/30)):null;
  const reviewed=link.goalAdaptation,reviewedMatch=['reviewed-top-increase','autonomous-top-increase','autonomous-phase-recovery'].includes(reviewed?.kind)&&reviewed.cycleId===cycleId&&reviewed.week===w&&reviewed.lift===aliases[lift]&&reviewed.reviewedTop===Number(planned[0].weight);
  rows.push({week:w,sessionId:String(session.id),date,weight,reps,rpe,target,estimate,met,delta,
   easy:met&&delta<=-1,hard:!met||delta>=1,reviewedOutcome:reviewedMatch?(met&&delta<=0?'target-met-at-intended-effort':met?'target-met-higher-effort':'prescription-not-met'):null});
 }
 return rows.sort((a,b)=>a.week-b.week);
}
function assessNext({lift,goal,current,workout,sessions=[],step=5,readiness='unknown'}={}){
 const name=aliases[lift],week=workout?.week,base=workout?.sets;
 if(!name||!valid(goal)||!valid(current)||workout?.exercise!==name||!Number.isInteger(week)||week<1||week>6||!Array.isArray(base)||!base.length||!base.every(s=>valid(Number(s.weight))&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0)||!valid(Number(workout.tm))||!Number.isFinite(step)||step<=0||step>5)return null;
 const baseline=base.map(s=>({weight:Number(s.weight),reps:Number(s.reps)}));
 const evidence=observations(sessions,{lift:name,cycleId:workout.cycleId,week}),last=evidence.slice(-2);
 const gap=kg(goal-current),targetRpe=Number(workout.targetRpe);
 const result={version:DECISION_VERSION,status:'maintain',reason:'Retain the validated phase prescription.',goal,current,gap,week,observations:evidence.length,reviewedOutcomes:evidence.filter(x=>x.reviewedOutcome).map(x=>({week:x.week,status:x.reviewedOutcome})),latest:last.at(-1)||null,baseline,candidate:baseline.map(s=>({...s})),targetRpe,autoApply:false,shadowOnly:true};
 if(week===6||workout.recoveryBridge)return {...result,status:'protected-recovery',reason:'Deload and recovery bridge take priority over the strength target.'};
 if(!Number.isFinite(targetRpe)||targetRpe<6||targetRpe>8.5)return {...result,status:'protected-effort',reason:'No eligible target effort for additional progression.'};
 if(gap<=0)return {...result,status:'goal-review',reason:'Current entered capacity meets the goal. Review the target before adding goal-driven load.'};
 if(last.length<2||last[1].week!==week-1||last[0].week!==week-2||last[0].date>=last[1].date||last[0].sessionId===last[1].sessionId)return {...result,status:'insufficient-evidence',reason:'Require two consecutive completed comparable primary exposures.'};
 if(last.some(x=>x.hard)||readiness==='poor')return {...result,status:'hold-review',reason:'Recent difficulty or poor recovery: do not add progression. Review future volume and readiness.'};
 if(!last.every(x=>x.easy))return result;
 if(readiness!=='good')return {...result,status:'readiness-review',reason:'Repeated below-target effort supports reviewing progression; recovery is not confirmed.'};
 // One increment at most, capped by the athlete's current entered capacity,
 // approved TM and last observed load. Never use the goal max as load capacity.
 const inc=Math.min(step,/^(Bench Press|Overhead Press)$/.test(name)?2.5:5);
 if(inc<step)return {...result,status:'rounding-hold',reason:'The permitted increase is smaller than the approved weight increment.'};
 const cap=equivalent(current,baseline[0].reps,targetRpe,step);
 const top=baseline[0].weight+inc;
 if(!cap||top>Math.min(cap,Number(workout.tm),last[1].weight+inc))return {...result,status:'capacity-hold',reason:'The baseline already uses the available progression allowance.'};
 result.candidate[0]={...baseline[0],weight:top};
 return {...result,status:'candidate-increase',reason:'Two consecutive easier completed exposures plus confirmed recovery support testing one top-set increment. Back-downs and phase are unchanged.'};
}
function nextFromStorage(lift,storage=root.localStorage,workout=null,readiness='unknown'){
 const p=fromStorage(lift,storage,workout);if(!p||p.current==null||!workout)return null;
 let sessions=[];try{const raw=storage.getItem('spartx_db');if(raw&&raw.length<=8000000)sessions=JSON.parse(raw)?.sessions||[];}catch(_){}
 const state=readCycle(storage),step=Number(state?.profile?.rounding)||2.5;
 const activeWeek=Number(state?.cycle?.weeks?.[workout.exercise]||state?.cycle?.currentWeek||1);
 if(state?.cycle?.created!==workout.cycleId||activeWeek!==workout.week)return null;
 // Readiness is explicitly supplied for this session, never inferred or persisted.
 return assessNext({lift,goal:p.goal,current:p.current,workout,sessions,step,readiness});
}

// An explicitly reviewed alternative for a fresh session. No training-max,
// phase, count, reps, or back-down changes; no storage writes.
function reviewedPrescription(lift,storage,workout,{ready=false,warmupPlan}={}){
 if(ready!==true||typeof warmupPlan!=='function')return null;
 const decision=nextFromStorage(lift,storage,workout,'good');
 if(decision?.status!=='candidate-increase')return null;
 const top=decision.candidate[0].weight;
 const warmupSets=warmupPlan(workout.exercise,workout.week,top,workout.warmupStep,workout.warmupOneRM);
 if(!Array.isArray(warmupSets)||!warmupSets.length||!warmupSets.every(x=>valid(Number(x.weight))&&Number(x.weight)<top&&Number.isInteger(Number(x.reps))&&Number(x.reps)>0))return null;
 const goalAdaptation={version:DECISION_VERSION,kind:'reviewed-top-increase',cycleId:workout.cycleId,week:workout.week,lift:workout.exercise,goal:decision.goal,baselineTop:decision.baseline[0].weight,reviewedTop:top,evidenceSessionId:decision.latest.sessionId,readinessConfirmed:true,autoApply:false};
 return {...workout,sets:decision.candidate,warmupSets,goalAdaptation};
}
function sameReviewedPrescription(a,b){
 if(!a?.goalAdaptation||!b?.goalAdaptation)return false;
 const fields=x=>[x.source,x.cycleId,x.exercise,x.week,x.tm,x.targetRpe,x.warmupStep,x.warmupOneRM,x.sets,x.warmupSets,x.goalAdaptation];
 return JSON.stringify(fields(a))===JSON.stringify(fields(b));
}

// Bounded autonomous policy: consent belongs to the current cycle, not to
// every future cycle or another athlete. The saved history remains the source
// of truth; the cross-cycle profile is recomputed from it, never fabricated.
const AUTO_VERSION='3.0-bounded',AUTO_KEY='sx_core_goal_autonomy_v1';
function autonomousEnabled(storage=root.localStorage,cycleId){
 try{const active=readCycle(storage)?.cycle?.created,raw=storage.getItem(AUTO_KEY);
  if(!active||active!==cycleId||!raw||raw.length>2000)return false;
  const p=JSON.parse(raw);return p.version===1&&p.cycleId===cycleId&&p.enabled===true;
 }catch(_){return false;}
}
function setAutonomous(storage,cycleId,enabled){
 if(typeof enabled!=='boolean'||readCycle(storage)?.cycle?.created!==cycleId||!cycleId)return false;
 try{storage.setItem(AUTO_KEY,JSON.stringify({version:1,cycleId,enabled}));return autonomousEnabled(storage,cycleId)===enabled;}catch(_){return false;}
}
function savedSessions(storage){
 try{const raw=storage.getItem('spartx_db');if(raw&&raw.length<=8000000){const a=JSON.parse(raw)?.sessions;return Array.isArray(a)?a:[];}}catch(_){}
 return [];
}
function phaseOf(week){return week<=2?'volume':week<=4?'strength':week===5?'peak':'deload';}
function crossCycle(sessions,{lift,cycleId,week}={}){
 const cutoff=Date.parse(cycleId),phase=phaseOf(week),empty={phase,cycles:0,exposures:0,hardCycles:0,successfulAdaptations:0,difficultAdaptations:0,status:'insufficient-evidence',heuristic:true};
 if(!aliases[lift]||!Number.isInteger(week)||week<1||week>5||!Number.isFinite(cutoff)||!Array.isArray(sessions))return empty;
 const ids=new Map();for(const s of sessions)if(s?.id!=null)ids.set(String(s.id),(ids.get(String(s.id))||0)+1);
 const prior=sessions.filter(s=>s?.id!=null&&ids.get(String(s.id))===1&&Number.isFinite(Date.parse(s.date))&&Date.parse(s.date)<cutoff);
 const cycles=new Set();
 for(const s of prior)for(const e of s.exercises||[]){const l=e?.ascensionLink,c=Date.parse(l?.cycleId);if(e.name===aliases[lift]&&l?.lift===aliases[lift]&&Number.isFinite(c)&&c<cutoff)cycles.add(l.cycleId);}
 const groups=[];
 for(const id of cycles){
  const rows=observations(prior,{lift,cycleId:id,week:6}).filter(x=>phaseOf(x.week)===phase);
  if(rows.length)groups.push({id,rows});
 }
 const exposures=groups.flatMap(g=>g.rows),hardCycles=groups.filter(g=>g.rows.some(x=>x.hard)).length;
 const successfulAdaptations=exposures.filter(x=>x.reviewedOutcome==='target-met-at-intended-effort').length;
 const difficultAdaptations=exposures.filter(x=>x.reviewedOutcome&&x.reviewedOutcome!=='target-met-at-intended-effort').length;
 return {...empty,cycles:groups.length,exposures:exposures.length,hardCycles,successfulAdaptations,difficultAdaptations,
 status:groups.length<2||exposures.length<3?'insufficient-evidence':hardCycles>=2?'repeated-phase-difficulty':'observed-phase-response'};
}
function autonomousDecision(lift,storage,workout,readiness='unknown'){
 if(!workout||!autonomousEnabled(storage,workout.cycleId))return null;
 const d=nextFromStorage(lift,storage,workout,readiness);if(!d)return null;
 const history=savedSessions(storage),profile=crossCycle(history,{lift,cycleId:workout.cycleId,week:workout.week});
 const result={...d,policy:AUTO_VERSION,phase:phaseOf(workout.week),crossCycle:profile,action:'maintain',autoApply:false};
 if(workout.week<3||workout.week>=5||workout.recoveryBridge||d.gap<=0||['protected-recovery','protected-effort','insufficient-evidence'].includes(d.status))return result;
 const recent=observations(history,{lift,cycleId:workout.cycleId,week:workout.week}).slice(-2);
 const consecutive=recent.length===2&&recent[0].week===workout.week-2&&recent[1].week===workout.week-1&&recent[0].date<recent[1].date&&recent[0].sessionId!==recent[1].sessionId;
 // One lighter loading exposure when two consecutive sessions were hard,
 // or recent difficulty is corroborated by at least two previous cycles.
 // A preceding recovery exposure prevents repeated automatic reductions.
 const step=Number(readCycle(storage)?.profile?.rounding)||2.5;
 const recoveredRecently=history.some(s=>(s.exercises||[]).some(e=>e.ascensionLink?.cycleId===workout.cycleId&&e.ascensionLink?.lift===workout.exercise&&Number(e.ascensionLink.week)===workout.week-1&&e.ascensionLink.goalAdaptation?.kind==='autonomous-phase-recovery'));
 if(consecutive&&!recoveredRecently&&(recent.every(x=>x.hard)||(recent[1].hard&&profile.status==='repeated-phase-difficulty'))){
  const lower=d.baseline.map(s=>({weight:kg(s.weight-step),reps:Math.max(2,s.reps-1)}));
  // Remove one back-down only where at least three are prescribed. Preserve
  // a top set plus at least two back-downs. Never add volume on uncertain data.
  if(lower.length>=4)lower.pop();
  if(lower.every((s,i)=>s.weight>0&&s.weight<d.baseline[i].weight&&Math.abs(s.weight/step-Math.round(s.weight/step))<.001))
   return {...result,status:'phase-recovery',action:'restructure-recovery',candidate:lower,autoApply:true,reason:'Repeated difficulty supports an early recovery exposure: reduce working loads, reps and one back-down where eligible. Preserve training max and scheduled deload.'};
 }
 if(profile.status==='repeated-phase-difficulty'&&['candidate-increase','readiness-review'].includes(d.status))return {...result,status:'cross-cycle-hold',reason:'Repeated difficulty in comparable phases of earlier cycles: keep the planned load rather than add progression.'};
 if(d.status==='candidate-increase')return {...result,action:'increase-top',autoApply:true,reason:'Current evidence and session readiness support one bounded top-set increase; historical phase response does not veto it.'};
 return result;
}
function autonomousPrescription(lift,storage,workout,{ready=false,warmupPlan}={}){
 if(typeof warmupPlan!=='function')return null;
 const d=autonomousDecision(lift,storage,workout,ready===true?'good':'unknown');if(!d?.autoApply)return null;
 if(d.action==='increase-top'&&ready!==true)return null;
 const top=d.candidate[0].weight,warmupSets=warmupPlan(workout.exercise,workout.week,top,workout.warmupStep,workout.warmupOneRM);
 if(!Array.isArray(warmupSets)||!warmupSets.length||!warmupSets.every(x=>valid(Number(x.weight))&&Number(x.weight)<top&&Number.isInteger(Number(x.reps))&&Number(x.reps)>0))return null;
 const goalAdaptation={version:AUTO_VERSION,kind:d.action==='restructure-recovery'?'autonomous-phase-recovery':'autonomous-top-increase',cycleId:workout.cycleId,week:workout.week,lift:workout.exercise,goal:d.goal,baselineTop:d.baseline[0].weight,reviewedTop:top,evidenceSessionId:d.latest.sessionId,readinessConfirmed:ready===true,autoApply:true,phase:d.phase,priorCycles:d.crossCycle.cycles,...(d.action==='restructure-recovery'?{structureVersion:1,baselineSets:d.baseline,rounding:Number(readCycle(storage)?.profile?.rounding)||2.5}:{})};
 return {...workout,sets:d.candidate,warmupSets,goalAdaptation,...(d.action==='restructure-recovery'?{weekLabel:workout.weekLabel+' · CORE recovery'}:{})};
}
function revalidatePrescription(lift,storage,baseline,payload,warmupPlan){
 const a=payload?.goalAdaptation;if(!a)return null;
 const opts={ready:a.readinessConfirmed===true,warmupPlan};
 const next=a.autoApply===true?autonomousPrescription(lift,storage,baseline,opts):reviewedPrescription(lift,storage,baseline,opts);
 return sameReviewedPrescription(payload,next)?next:null;
}
const api=Object.freeze({VERSION,DECISION_VERSION,KEY,goalKey,readGoals,readCycle,equivalent,preview,fromStorage,observations,assessNext,nextFromStorage,reviewedPrescription,sameReviewedPrescription,AUTO_VERSION,AUTO_KEY,autonomousEnabled,setAutonomous,crossCycle,autonomousDecision,autonomousPrescription,revalidatePrescription});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXGoalIntelligence=api;
})(typeof window!=='undefined'?window:globalThis);
