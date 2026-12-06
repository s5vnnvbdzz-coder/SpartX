/* Spartan Intelligence · AscensionX cycle check-in and approved next-cycle accessory dose.
 * Pure evaluation. Current workouts / historical logs are never rewritten.
 * Conservative coaching heuristics; no claim of a validated personal SFR score.
 */
(function(root){
 'use strict';
 const VERSION='1.0.0',KEY='sx_ascension_cycle_intelligence_v1';
 const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const finite=x=>Number.isFinite(Number(x))?Number(x):null;
 const effort=x=>x!==null&&x!==undefined&&x!==''&&finite(x)>=6&&finite(x)<=10?Number(x):null;
 const between=(n,min,max)=>Math.max(min,Math.min(max,n));
 const shortName=name=>String(name||'').slice(0,100);
 const parseJSON=(storage,key,fallback)=>{try{
  const raw=storage?.getItem?.(key);
  return raw&&raw.length<1000000?JSON.parse(raw):fallback;
 }catch(_){return fallback}};
 const cycleLogs=(cycle,logs)=>{
  const start=Date.parse(cycle?.created||'');
  return (Array.isArray(logs)?logs:[]).filter(log=>log?.cycleId?
   log.cycleId===cycle?.created:Number.isFinite(start)&&
   (Date.parse(log?.date||'')||0)>=start);
 };
 function latest(logs,lift,week){
  return logs.filter(x=>x?.lift===lift&&Number(x.week)===week)
   .sort((a,b)=>(Date.parse(b.date||'')||0)-(Date.parse(a.date||'')||0))[0]||null;
 }
 function mainWeeks(cycle,logs,plan){
  const lifts=(Array.isArray(cycle?.exercises)?cycle.exercises:[]).filter(x=>typeof x==='string');
  const matched=cycleLogs(cycle,logs);
  const weeks=Array.from({length:6},(_,index)=>{
   const week=index+1;
   const matches=lifts.map(lift=>{
    const record=latest(matched,lift,week);
    const rpe=effort(record?.sets?.[0]?.rpe)??effort(record?.avgRpe);
    const target=Number(plan?.[index]?.rpe)||8;
    return {lift,done:record?.setsComplete===true,logged:!!record,
     high:rpe!==null&&(rpe>=9.5||rpe>target+.75),
     rpe,plannedRpe:target};
   });
   return {week,done:matches.filter(x=>x.done).length,total:lifts.length,
    high:matches.filter(x=>x.high).length,
    logged:matches.filter(x=>x.logged).length,
    rpeKnown:matches.filter(x=>x.rpe!==null).length};
  });
  const assessed=weeks.slice(0,5);
  return {weeks,lifts:lifts.length,completed:assessed.reduce((a,w)=>a+w.done,0),
   possible:5*lifts.length,highEffort:assessed.reduce((a,w)=>a+w.high,0),
   rpeKnown:assessed.reduce((a,w)=>a+w.rpeKnown,0)};
 }
 function accessoryLogs(cycleId,sessions){
  const grouped=new Map();
  if(!cycleId)return grouped;
  for(const session of (Array.isArray(sessions)?sessions:[]).slice(-1500)){
   const timestamp=Date.parse(session?.date||session?.savedAt||'');
   const date=Number.isFinite(timestamp)?new Date(timestamp).toISOString().slice(0,10):null;
   if(!date)continue;
   const exercises=Array.isArray(session?.exercises)?session.exercises:[];
   const linkedSession=exercises.some(e=>e.ascensionLink?.cycleId===cycleId);
   for(const ex of exercises){
    const link=ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport;
    const direct=link?.cycleId===cycleId;
    const contextual=!link&&!ex.ascensionLink&&linkedSession&&!['Back Squat','Bench Press','Deadlift','Overhead Press'].includes(ex.name);
    if((!direct&&!contextual)||!ex?.name)continue;
    const sets=(Array.isArray(ex.sets)?ex.sets:[]).filter(s=>
     s?.done===true&&!/^(w|warm.?up|cardio)$/i.test(String(s.type||''))&&
     Number(s.reps)>0&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0);
    if(!sets.length)continue;
    const rpes=sets.map(s=>effort(s.rpe)).filter(x=>x!==null);
    // Advice needs every completed set's RPE: missing effort is not a low RPE.
    const avg=rpes.length===sets.length?rpes.reduce((a,b)=>a+b,0)/rpes.length:null;
    const key=norm(ex.name);
    if(!key)continue;
    const prior=grouped.get(key)||{name:shortName(ex.name),records:[]};
    const id=String(session?.id??date)+'|'+date;
    const best=sets.reduce((a,b)=>!a||Number(b.weight)>Number(a.weight)||(Number(b.weight)===Number(a.weight)&&Number(b.reps)>Number(a.reps))?b:a,null);
    prior.records.push({id,date,sets:sets.length,avgRpe:avg,contextual,weight:Number(best.weight),bestReps:Number(best.reps),
     reps:sets.reduce((a,x)=>a+Number(x.reps),0)/sets.length});
    grouped.set(key,prior);
   }
  }
  return grouped;
 }
 function accessorySuggestions(cycleId,sessions){
  const grouped=accessoryLogs(cycleId,sessions),proposals=[];
  for(const [key,data] of grouped){
   const unique=[...new Map(data.records.map(x=>[x.id,x])).values()]
    .sort((a,b)=>a.date.localeCompare(b.date)).slice(-5);
   const valid=unique.filter(x=>x.avgRpe!==null&&!x.contextual);
   if(valid.length<3)continue;
   const last=valid.slice(-3);
   // Only consistent, comparable signals trigger a dose proposal:
   // all three sessions clearly high effort, at least three working sets.
   const overworked=last.every(r=>r.avgRpe>=9)&&last.every(r=>r.sets>=3);
   if(!overworked)continue;
   proposals.push({key,name:data.name,delta:-1,confidence:'cautious',
    sessions:last.length,reason:'High RPE in 3 logged sessions; consider one fewer working set.',
    note:'Not proof that volume caused fatigue. Review technique, sleep and performance.'});
  }
  return proposals.slice(0,6);
 }
 // Athlete-reported limitations are observations, not inferred diagnoses.
 // One conservative technique replacement per lift; no extra working sets.
 const TECHNIQUE={
  'Back Squat':[
   ['out-of-hole','Out of the hole','Pause Squat','Pause at consistent depth; drive hips and chest together.'],
   ['hips-first','Hips rise before chest','Tempo Squat','Controlled descent and coordinated ascent; maintain quad tension.'],
   ['midrange','Stalls above parallel','Pause Squat','Maintain position through the ascent.'],
   ['bracing','Bracing or torso position','Tempo Squat','Reset brace before each rep.'],
   ['depth','Inconsistent depth or knee tracking','Pause Squat','Use consistent depth and controlled knee tracking.']],
  'Bench Press':[
   ['off-chest','Off the chest','Paused Bench Press','Maintain tension through a controlled pause.'],
   ['midrange','Mid-range stall','Paused Bench Press','Practise a consistent touch point and press path.'],
   ['lockout','Lockout','Close-Grip Bench Press','Use a comfortable narrower grip and controlled elbow extension.'],
   ['bar-path','Bar path or touch point','Paused Bench Press','Practise a repeatable touch point.'],
   ['stability','Upper-back tightness or leg drive','Paused Bench Press','Maintain a stable setup and continuous leg drive.']],
  'Deadlift':[
   ['off-floor','Breaking from the floor','Paused Deadlift','Pause just off the floor while maintaining tension.'],
   ['below-knee','Below the knee','Paused Deadlift','Pause below the knee with the bar close.'],
   ['above-knee','Above the knee or lockout','Tempo Deadlift','Maintain position and finish with controlled hip extension.'],
   ['grip','Grip gives way',null,'Practise secure grip on existing sets; no extra pulling volume.'],
   ['position','Bracing, hips rising or bar drift','Paused Deadlift','Take slack out and maintain the brace and bar position.']],
  'Overhead Press':[
   ['start','Breaking from shoulders','Paused Overhead Press','Pause at the start and press without leg drive.'],
   ['midrange','Mid-range or bar path','Paused Overhead Press','Keep a consistent press path and brace.'],
   ['lockout','Lockout or stability','Paused Overhead Press','Finish under control without leaning back.']]
 };
 function normaliseAssessment(raw,lifts){
  const out={};
  for(const lift of lifts||[]){
   if(!TECHNIQUE[lift])continue;
   const selected=Array.isArray(raw?.[lift])?raw[lift]:[];
   const ids=[...new Set(selected.filter(id=>id==='none'||id==='unsure'||TECHNIQUE[lift].some(x=>x[0]===id)))];
   out[lift]=ids.includes('none')?['none']:ids.includes('unsure')?['unsure']:ids.slice(0,3);
  }
  return out;
 }
 function techniqueChoice(lift,assessment,recovery='normal',week=1){
  const ids=normaliseAssessment(assessment,[lift])[lift]||[];
  const matches=TECHNIQUE[lift]?.filter(x=>ids.includes(x[0]))||[];
  if(!matches.length)return null;
  const choice=matches.find(x=>x[2])||matches[0];
  let selected=choice,unilateral=false;
  const w=Number(week),loading=w>=1&&w<=3&&recovery!=='limited';
  // Rotate deliberately around the diagnosed limitation, not simply to make
  // workouts different. A single bench/deadlift priority stays consistent;
  // multiple distinct selected priorities may alternate compatible variants.
  if(loading&&choice[2]){
   if(lift==='Back Squat'){
    const ids=new Set(matches.map(x=>x[0]));
    if(w===2){
     selected=choice[2]==='Tempo Squat'?
      ['position','Position under load','Pause Squat','Pause at depth; maintain knee and torso position before driving up.']:
      ['position','Controlled descent','Tempo Squat','Control the descent and maintain the brace and quad tension.'];
    }else if(w===3&&['hips-first','out-of-hole','midrange','depth'].some(id=>ids.has(id))){
     selected=['unilateral','Unilateral strength and control','Bulgarian Split Squat','Perform 8 controlled reps per side, matching depth and control; let the weaker side set the load.'];
     unilateral=true;
    }
   }else{
    const distinct=matches.filter((x,i,a)=>x[2]&&a.findIndex(y=>y[2]===x[2])===i);
    if(distinct.length>1)selected=distinct[(w-1)%distinct.length];
   }
  }
  const name=selected[2],working=!!name&&recovery!=='limited';
  return {name,labels:matches.map(x=>x[1]),cue:selected[3],working,unilateral,
   sets:2,reps:unilateral?8:3,tmPercent:unilateral?null:lift==='Deadlift'?40:50,targetRpe:loading?[7,7.5,8][w-1]:6,
   replacement:lift==='Back Squat'?'Leg Extension or Bulgarian Split Squat':lift==='Bench Press'?'Chest press assistance':lift==='Deadlift'?'Seated Leg Curl':'Lateral Raise'};
 }
 // An already-created successor may be assessed without creating another
 // cycle, changing its training max or modifying any saved workout.
 function unstartedCycle(state,storage=root.localStorage){
  const c=state?.cycle,start=Date.parse(c?.created||'');
  if(!Number.isFinite(start)||!Array.isArray(c.exercises)||!c.exercises.length||state.draft)return false;
  if(Number(c.currentWeek||1)!==1||c.exercises.some(l=>Number(c.weeks?.[l]||1)!==1))return false;
  if(cycleLogs(c,state.logs).length)return false;
  try{
   const draft=JSON.parse(storage.getItem('spartx_draft_v1')||'null');
   if(draft?.sessionActive||draft?.editingSessionId!=null)return false;
   const history=JSON.parse(storage.getItem('spartx_db')||'{}');
   if((history.sessions||[]).some(s=>(s.exercises||[]).some(e=>[e.ascensionLink,e.sxPowerbuildingSupport,e.sxStrengthSizeCompanion].some(link=>link?.cycleId===c.created))))return false;
  }catch(_){return false}
  return true;
 }
 // A successor is reviewed against its predecessor, never against empty Week 1.
 function predecessor(state){
  const c=state?.cycle,stop=Date.parse(c?.created||'');
  if(!Number.isFinite(stop))return null;
  const logs=(state.logs||[]).filter(l=>l?.cycleId!==c.created&&Date.parse(l?.date||'')<stop);
  let id=c.previousCycleId||c.optimisation?.previousCycleId;
  if(!id){
   const candidates=[...new Set(logs.filter(l=>l.cycleId&&Number(l.week)===6&&l.setsComplete===true).map(l=>l.cycleId))].filter(x=>Number.isFinite(Date.parse(x))&&Date.parse(x)<stop).sort().reverse();
   id=candidates.find(x=>c.exercises.every(lift=>logs.some(l=>l.cycleId===x&&l.lift===lift&&Number(l.week)===6&&l.setsComplete===true)));
  }
  if(!id||!Number.isFinite(Date.parse(id))||Date.parse(id)>=stop)return null;
  // Untagged logs must fall inside the preceding cycle interval.
  const matching=logs.filter(l=>l.cycleId?l.cycleId===id:Date.parse(l.date||'')>=Date.parse(id));
  return {cycle:{created:id,exercises:c.exercises.slice()},logs:matching};
 }
 function previousTrainingMax(state,prior,lift,sessions){
  if(!prior)return null;
  const stored=Number(state.cycle.optimisation?.baselineTrainingMaxes?.[lift]);
  if(state.cycle.optimisation?.previousCycleId===prior.cycle.created&&stored>0&&Number.isFinite(stored))return stored;
  const evidence=[];
  for(const s of sessions||[])for(const ex of s.exercises||[]){
   const link=ex.ascensionLink;
   if(link?.cycleId!==prior.cycle.created||link.lift!==lift||ex.name!==lift)continue;
   const value=Number(link.importedTm);
   if(value>0&&Number.isFinite(value))evidence.push({value,date:Date.parse(s.date||'')||0,week:Number(link.week)||0});
  }
  for(const log of prior.logs||[]){
   const value=Number(log.trainingMax??log.importedTm);
   if(log.lift===lift&&value>0&&Number.isFinite(value))evidence.push({value,date:Date.parse(log.date||'')||0,week:Number(log.week)||0});
  }
  evidence.sort((a,b)=>b.week-a.week||b.date-a.date);
  return evidence[0]?.value??null;
 }
 function tmDecision({current,baseline,item,choices,step,previousApproval}){
  const round=n=>Math.round(n/step)*step;
  const base=baseline??current;
  const options=choices.map(x=>({value:round(base+x.delta),label:x.label,delta:x.delta})).filter(x=>x.value>0);
  if(!options.some(x=>x.value===current))options.push({value:current,label:'Retain current TM',delta:current-base});
  const recommended=options.find(x=>x.delta===(item.delta===null?choices.find(x=>x.delta<0)?.delta:item.delta))?.value??current;
  // Absolute values prevent a second increase when the same review is reopened.
  const selected=options.some(x=>x.value===previousApproval)?previousApproval:baseline===null?current:recommended;
  return {base,baseline,options,selected,recommended};
 }
 function needsSuccessorReview(state,storage=root.localStorage){
  const c=state?.cycle;
  return (!c?.optimisation||c.optimisation.reviewVersion!==2)&&unstartedCycle(state,storage)&&
   (!!c.previousCycleId||(state.logs||[]).some(log=>Number(log?.week)===6&&log?.setsComplete===true&&
    (log.cycleId?log.cycleId!==c.created:Date.parse(log.date||'')<Date.parse(c.created))));
 }
 function approvedTechnique(cycleId,lift,storage=root.localStorage,week=1){
  let cycle;try{cycle=JSON.parse(storage.getItem('ascensionx_strength_v1')||'null')?.cycle}catch(_){return null}
  if(cycle?.created!==cycleId||!cycle.optimisation)return null;
  return techniqueChoice(lift,cycle.optimisation.stickingPoints,cycle.optimisation.recovery,week);
 }
 function strengthDevelopment(cycle,logs){
  const matched=cycleLogs(cycle,logs);
  return (cycle?.exercises||[]).map(lift=>{
   const rows=Array.from({length:5},(_,i)=>{
    const log=latest(matched,lift,i+1),w=Number(log?.topWeight),r=Number(log?.topReps);
    return log?.setsComplete===true&&w>0&&Number.isFinite(w)&&Number.isInteger(r)&&r>=1&&r<=10?
     {week:i+1,weight:w,reps:r,estimate:w*(r===1?1:1+r/30)}:null;
   }).filter(Boolean);
   return {lift,first:rows[0]||null,last:rows.at(-1)||null,observations:rows.length};
  });
 }
 function assistancePerformance(cycleId,sessions){
  return [...accessoryLogs(cycleId,sessions).values()].map(x=>{
   const rows=[...new Map(x.records.map(r=>[r.id,r])).values()].sort((a,b)=>a.date.localeCompare(b.date));
   const known=rows.filter(r=>r.avgRpe!==null);
   return {name:x.name,sessions:rows.length,sets:rows.reduce((n,r)=>n+r.sets,0),avgRpe:known.length?known.reduce((n,r)=>n+r.avgRpe,0)/known.length:null,first:rows[0],last:rows.at(-1),contextual:rows.some(r=>r.contextual)};
  });
 }
 function evaluate(cycle,logs,spartanSessions,plan){
  const weekly=mainWeeks(cycle,logs,plan);
  const suggestions=accessorySuggestions(cycle?.created,spartanSessions);
  return {version:VERSION,cycleId:cycle?.created||null,readOnly:true,
   weekly,suggestions,strength:strengthDevelopment(cycle,logs),assistance:assistancePerformance(cycle?.created,spartanSessions),
   summary:weekly.possible?
    weekly.completed+'/'+weekly.possible+' loading sessions complete · '+
    weekly.highEffort+' high-effort flags':'No active main-lift sessions',
   note:weekly.rpeKnown<weekly.completed?'Some completed sessions have no valid RPE.':'RPE is a subjective effort indicator, not a full recovery assessment.'};
 }
 function approvedFor(cycleId,storage=root.localStorage){
  if(!cycleId||typeof cycleId!=='string')return {};
  const state=parseJSON(storage,KEY,{});
  const row=state?.[cycleId];
  if(!row||row.version!==VERSION||!row.adjustments||typeof row.adjustments!=='object')return {};
  return row.adjustments;
 }
 function adjustment(cycleId,exerciseName,storage=root.localStorage){
  const key=norm(exerciseName);
  const delta=approvedFor(cycleId,storage)[key];
  return delta===-1||delta===1?delta:0;
 }
 function saveApproved(newCycleId,previousCycleId,approved=[],storage=root.localStorage){
  if(typeof newCycleId!=='string'||!Number.isFinite(Date.parse(newCycleId))||
    typeof previousCycleId!=='string')return false;
  const existing=parseJSON(storage,KEY,{});
  const state=existing&&typeof existing==='object'&&!Array.isArray(existing)?existing:{};
  const adjustments={};
  for(const item of (Array.isArray(approved)?approved:[]).slice(0,6)){
   const key=norm(item?.name);
   if(key&&key.length<=100&&(item.delta===-1||item.delta===1))adjustments[key]=item.delta;
  }
  state[newCycleId]={version:VERSION,previousCycleId,approvedAt:new Date().toISOString(),adjustments};
  const entries=Object.keys(state).sort();
  while(entries.length>25)delete state[entries.shift()];
  try{storage.setItem(KEY,JSON.stringify(state));return true}catch(_){return false}
 }
 root.SXAscensionCycleIntelligence=Object.freeze({
  VERSION,KEY,TECHNIQUE,normaliseAssessment,techniqueChoice,predecessor,previousTrainingMax,tmDecision,unstartedCycle,needsSuccessorReview,approvedTechnique,strengthDevelopment,assistancePerformance,mainWeeks,accessoryLogs,accessorySuggestions,evaluate,approvedFor,adjustment,saveApproved
 });
 if(typeof module!=='undefined'&&module.exports)module.exports=root.SXAscensionCycleIntelligence;
})(typeof window!=='undefined'?window:globalThis);
