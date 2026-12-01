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
   for(const ex of (Array.isArray(session?.exercises)?session.exercises:[])){
    const link=ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport;
    if(link?.cycleId!==cycleId||!ex?.name||Number(link.week)===6)continue;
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
    prior.records.push({id,date,sets:sets.length,avgRpe:avg,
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
   const valid=unique.filter(x=>x.avgRpe!==null);
   if(valid.length<3)continue;
   const last=valid.slice(-3);
   // Only consistent, comparable signals trigger a dose proposal:
   // all three sessions clearly high effort, at least three working sets.
   const overworked=last.every(r=>r.avgRpe>=9)&&last.every(r=>r.sets>=3);
   if(!overworked||['romaniandeadlift','benchpress','pausesquat'].includes(key))continue;
   proposals.push({key,name:data.name,delta:-1,confidence:'cautious',
    sessions:last.length,reason:'High RPE in 3 logged sessions; consider one fewer working set.',
    note:'Not proof that volume caused fatigue. Review technique, sleep and performance.'});
  }
  return proposals.slice(0,6);
 }

 // Only actual, completed primary top sets contribute to comparable strength.
 // Raw Epley estimates are not effort-adjusted max tests.
 const point=(log)=>{
  const top=log?.sets?.[0];
  if(!log||!(top?.done===true||log.setsComplete===true))return null;
  const weight=Number(top?.weight??log.topWeight),reps=Number(top?.reps??log.topReps);
  if(!(weight>0)||!Number.isInteger(reps)||reps<1||reps>12)return null;
  return {week:Number(log.week),weight,reps,rpe:effort(top?.rpe)??effort(log.avgRpe),e1rm:weight*(1+reps/30),date:log.date,complete:log.setsComplete===true};
 };
 function compare(a,b){
  if(!a||!b||a.reps!==b.reps||a.rpe===null||b.rpe===null)return null;
  const dw=b.weight-a.weight,dr=b.rpe-a.rpe;
  if(dw>0&&dr<=.5||dw===0&&dr<=-1)return 'improved';
  if(dw<0&&dr>=-.5||dw===0&&dr>=1)return 'declined';
  if(dw===0&&Math.abs(dr)<=.5)return 'stable';
  return null;
 }
 function performance(cycle,logs,plan,options={}){
  const current=cycleLogs(cycle,logs),all=Array.isArray(logs)?logs:[],step=Number(options.rounding)>0?Number(options.rounding):2.5;
  const previous=cycle?.previousCycleId?all.filter(l=>l.cycleId===cycle.previousCycleId):[];
  return (cycle?.exercises||[]).map(lift=>{
   const tm=Number(options.trainingMaxes?.[lift]??cycle.trainingMaxes?.[lift]);
   const weeks=Array.from({length:6},(_,i)=>{
    const p=plan?.[i],actual=point(latest(current,lift,i+1));
    const weight=tm>0&&Number(p?.topPct)>0?Math.round(tm*p.topPct/100/step)*step:null;
    const expected=weight>0&&Number(p?.topReps)>0?weight*(1+Number(p.topReps)/30):null;
    return {week:i+1,actual,expected,deload:i===5};
   });
   const working=weeks.slice(0,5).map(w=>w.actual).filter(Boolean);
   const comparisons=[];
   for(const b of working){
    const a=point(latest(previous,lift,b.week));
    const status=compare(a,b);if(status)comparisons.push({previous:a,current:b,status});
   }
   const improved=comparisons.filter(x=>x.status==='improved').length,declined=comparisons.filter(x=>x.status==='declined').length;
   const trend=improved>=2&&!declined?'improving':declined>=2&&!improved?'declining':comparisons.length>=2&&!improved&&!declined?'stable':'insufficient';
   const high=working.filter(x=>x.rpe!==null&&(x.rpe>=9.5||x.rpe>Number(plan?.[x.week-1]?.rpe||8)+.75)).length;
   const known=working.filter(x=>x.rpe!==null).length;
   const fatigue=high>=2||working.some(x=>x.week===5&&x.rpe>=9.5)?'elevated':high===1?'review':known>=4?'controlled effort':'unknown';
   return {lift,weeks,latest:working.at(-1)||null,best:working.length?Math.max(...working.map(x=>x.e1rm)):null,comparisons,trend,high,known,fatigue};
  });
 }
 function assistancePerformance(cycleId,sessions){
  const groups=new Map();
  for(const session of Array.isArray(sessions)?sessions:[]){
   if(!Number.isFinite(Date.parse(session?.date||'')))continue;
   for(const ex of session.exercises||[]){
    const link=ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport;
    if(link?.cycleId!==cycleId||!ex.name||Number(link.week)<1||Number(link.week)>5)continue;
    const candidates=(ex.sets||[]).filter(s=>s.done===true&&!/^(?:w|warm.?up|cardio|failure set|isometric hold)$/i.test(String(s.type||''))&&Number(s.weight)>0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&effort(s.rpe)!==null);
    if(!candidates.length)continue;
    const s=candidates[0],key=[link.lift||'Upper Assistance',norm(ex.name),ex.equipmentId||link.equipmentId||''].join('|');
    const group=groups.get(key)||{name:shortName(ex.name),lift:link.lift||'Upper Assistance',records:[],equipmentKnown:!!(ex.equipmentId||link.equipmentId)};
    group.records.push({date:session.date,week:Number(link.week),weight:Number(s.weight),reps:Number(s.reps),rpe:effort(s.rpe),sets:candidates.length});
    groups.set(key,group);
   }
  }
  return [...groups.values()].map(g=>{
   const records=[...new Map(g.records.map(r=>[r.date,r])).values()].sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
   const early=records[0],recent=records.at(-1),status=records.length>=2?compare(early,recent):null;
   return {name:g.name,lift:g.lift,early,recent,observations:records.length,status:status||'insufficient',equipmentKnown:g.equipmentKnown};
  });
 }
 const WEAK={
  'Back Squat':[['unknown','Not assessed','Review squat technique before selecting a variation.'],['none','No sticking point','Retain the existing selection.'],['hips','Hips rise before shoulders','Review bracing and coordinated ascent; consider controlled pause squats.'],['bottom','Weak out of the hole','Consider pause squats if technique and recovery support them.'],['mid','Mid-range sticking point','Review bar path; consider a pin or pause squat.']],
  'Bench Press':[['unknown','Not assessed','Review pressing mechanics.'],['none','No sticking point','Retain the existing selection.'],['chest','Weak off the chest','Consider paused bench technique.'],['mid','Mid-range sticking point','Review bar path and pressing coordination.'],['lockout','Lockout weakness','Consider triceps-focused assistance.']],
  'Deadlift':[['unknown','Not assessed','Review starting position and bar path.'],['none','No sticking point','Retain the existing selection.'],['floor','Slow off the floor','Consider controlled paused deadlift technique.'],['knee','Sticking below knee','Review positioning through the knee.'],['lockout','Lockout weakness','Review hip extension and lockout mechanics.']],
  'Overhead Press':[['unknown','Not assessed','Review pressing technique.'],['none','No sticking point','Retain the existing selection.'],['bottom','Weak off the shoulders','Review bracing and starting position.'],['lockout','Lockout weakness','Consider triceps assistance.']]
 };
 function recommendation(item,report){
  if(!item||item.delta===null||item.delta<=0||!report)return item;
  if(report.trend==='declining'||report.fatigue==='elevated'||report.fatigue==='unknown'){
   return {...item,delta:0,level:'hold',reason:item.reason+' Comparable performance or recorded effort warrants a hold.'};
  }
  if(report.trend==='insufficient'){
   return {...item,delta:0,level:'hold',reason:item.reason+' Insufficient like-for-like evidence; review before increasing TM.'};
  }
  if(report.fatigue==='review')return {...item,delta:item.standard>=5?Math.min(item.delta,2.5):0,level:'cautious',reason:item.reason+' An effort flag warrants caution.'};
  return item;
 }
 function weakChoices(lift){return WEAK[lift]||WEAK['Back Squat']}

 // A small allowlist of technical substitutions. No automatic new compound
 // when recovery or comparable strength is uncertain, and no extra sets.
 function variationSuggestions(analysis,weak={},sessions=[]){
  const map={'Back Squat':{hips:'Pause Squat',bottom:'Pause Squat'},'Bench Press':{chest:'Paused Bench Press',lockout:'Close-Grip Bench Press'}};
  const result=[];
  for(const r of analysis?.performance||[]){
   const variation=map[r.lift]?.[weak[r.lift]];
   if(!variation||r.fatigue!=='controlled effort'||!['improving','stable'].includes(r.trend))continue;
   // Require two actual prior tolerated exposures to that exact variation.
   // Reported sticking points alone do not establish exercise tolerance.
   const exposures=(Array.isArray(sessions)?sessions:[]).filter(session=>(session.exercises||[]).some(ex=>norm(ex.name)===norm(variation)&&(ex.sets||[]).some(s=>s.done===true&&Number(s.weight)>0&&Number(s.reps)>0&&effort(s.rpe)!==null&&effort(s.rpe)<=7)));
   if(new Set(exposures.map(s=>String(s.id??s.date))).size<2)continue;
   const replace=r.lift==='Back Squat'?['Leg Extension']:['Incline Dumbbell Press','Machine Chest Press'];
   result.push({lift:r.lift,variation,replace,reason:'Reported sticking point, controlled effort and at least two prior tolerated exposures. Substitute existing work; do not add volume.'});
  }
  return result;
 }
 function variationFor(cycleId,lift,storage=root.localStorage){
  const state=parseJSON(storage,KEY,{})?.[cycleId];
  if(state?.version!==VERSION)return null;
  const value=state?.variations?.[lift];
  if(lift==='Back Squat'&&value==='Pause Squat'||lift==='Bench Press'&&['Paused Bench Press','Close-Grip Bench Press'].includes(value))return value;
  return null;
 }
 function readWeak(cycleId,storage=root.localStorage){
  const row=parseJSON(storage,'sx_cycle_review_draft_v2',{})?.[cycleId];return row?.weak||{};
 }

 function weeklyWorkload(cycle,logs,sessions){
  const rows=Array.from({length:6},(_,i)=>({week:i+1,primarySets:0,primaryVolume:0,assistanceSets:0,assistanceVolume:0,knownPrimary:false,knownAssistance:false}));
  const add=(row,sets,kind)=>{
   const valid=(Array.isArray(sets)?sets:[]).filter(s=>s?.done===true&&!/^(?:w|warm.?up|cardio|isometric hold)$/i.test(String(s.type||''))&&Number(s.weight)>=0&&s.weight!==''&&s.weight!=null&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0);
   if(!valid.length)return;
   row[kind+'Sets']+=valid.length;row[kind+'Volume']+=valid.reduce((sum,s)=>sum+Number(s.weight)*Number(s.reps),0);
   row[kind==='primary'?'knownPrimary':'knownAssistance']=true;
  };
  const current=cycleLogs(cycle,logs);
  for(const row of rows){
   for(const lift of cycle?.exercises||[]){const log=latest(current,lift,row.week);if(log)add(row,log.sets,'primary')}
  }
  for(const session of Array.isArray(sessions)?sessions:[]){
   for(const ex of session.exercises||[]){
    const link=ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport;
    if(link?.cycleId!==cycle.created||!Number.isInteger(Number(link.week))||Number(link.week)<1||Number(link.week)>6)continue;
    add(rows[Number(link.week)-1],ex.sets,'assistance');
   }
  }
  return rows;
 }
 function evaluate(cycle,logs,spartanSessions,plan,options={}){
  const weekly=mainWeeks(cycle,logs,plan);
  const suggestions=accessorySuggestions(cycle?.created,spartanSessions);
  return {version:VERSION,cycleId:cycle?.created||null,readOnly:true,
   weekly,suggestions,workload:weeklyWorkload(cycle,logs,spartanSessions),performance:performance(cycle,logs,plan,options),assistance:assistancePerformance(cycle?.created,spartanSessions),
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
 function saveApproved(newCycleId,previousCycleId,approved=[],storage=root.localStorage,variations=[]){
  if(typeof newCycleId!=='string'||!Number.isFinite(Date.parse(newCycleId))||
    typeof previousCycleId!=='string')return false;
  const existing=parseJSON(storage,KEY,{});
  const state=existing&&typeof existing==='object'&&!Array.isArray(existing)?existing:{};
  const adjustments={};
  for(const item of (Array.isArray(approved)?approved:[]).slice(0,6)){
   const key=norm(item?.name);
   if(key&&key.length<=100&&(item.delta===-1||item.delta===1))adjustments[key]=item.delta;
  }
  const selected={};
  for(const v of Array.isArray(variations)?variations:[]){if(v.lift==='Back Squat'&&v.variation==='Pause Squat'||v.lift==='Bench Press'&&['Paused Bench Press','Close-Grip Bench Press'].includes(v.variation))selected[v.lift]=v.variation;}
  state[newCycleId]={version:VERSION,previousCycleId,approvedAt:new Date().toISOString(),adjustments,variations:selected};
  const entries=Object.keys(state).sort();
  while(entries.length>25)delete state[entries.shift()];
  try{storage.setItem(KEY,JSON.stringify(state));return true}catch(_){return false}
 }
 root.SXAscensionCycleIntelligence=Object.freeze({
  VERSION,KEY,mainWeeks,accessoryLogs,accessorySuggestions,evaluate,approvedFor,adjustment,saveApproved,performance,assistancePerformance,recommendation,weakChoices,readWeak,weeklyWorkload,variationSuggestions,variationFor
 });
 if(typeof module!=='undefined'&&module.exports)module.exports=root.SXAscensionCycleIntelligence;
})(typeof window!=='undefined'?window:globalThis);
