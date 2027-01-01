/* Spartan Intelligence observation foundation; read-only evidence for CORE. */
(function(root){
function createAthleteObservations(){
 'use strict';
 const VERSION='0.1.0';
 const n=x=>x===null||x===undefined||x===''?NaN:Number(x);
 const finite=x=>Number.isFinite(x);
 const norm=x=>String(x??'').trim().toLowerCase().replace(/\s+/g,' ');
 const working=s=>s?.done===true&&s.completed!==false&&/^(?:working(?: set)?|top(?: set)?(?: \d+)?|back[\s-]*(?:off|down)(?: set)?(?: \d+)?|b)$/i.test(String(s.type||'Working Set'))&&finite(n(s.weight))&&n(s.weight)>0&&Number.isInteger(n(s.reps))&&n(s.reps)>0&&finite(n(s.rpe))&&n(s.rpe)>=6&&n(s.rpe)<=10;
 const round=x=>Math.round(x*100)/100;
 const median=values=>{const a=[...values].sort((x,y)=>x-y);return a.length?round((a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2):null;};
 const group=(map,key,value)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(value);};
 // Explicit start/end observations only. Never interpret a timer duration,
 // expiry, skip, or completion-to-completion gap as actual rest.
 function measuredRest(previous,next){
  const o=next?.sxRestObservation;
  if(!o||o.version!==1||o.source!=='set-start'||o.interrupted!==false)return null;
  if(typeof previous?.sxCompletedAt!=='number'||typeof o.startedAt!=='number'||typeof next?.sxCompletedAt!=='number')return null;
  const end=previous.sxCompletedAt,start=o.startedAt,finish=next.sxCompletedAt,seconds=(start-end)/1000;
  if(![end,start,finish].every(finite)||end<=0||start<end||finish<=start||seconds<15||seconds>900)return null;
  return round(seconds);
 }
 // A session must have a stable ID and timestamp; duplicate IDs are excluded
 // rather than choosing between incompatible records. Unknown equipment
 // variants are not combined with identified equipment.
 function analyse(sessions=[],options={}){
  const cutoff=options.beforeMs;
  if(typeof cutoff!=='number'||!finite(cutoff))throw new TypeError('Explicit finite beforeMs required (no future leakage).');
  const seen=new Map(),rest=new Map(),recovery=new Map();
  const counters={sessions:0,duplicates:0,missingSessionId:0,unknownDate:0,afterCutoff:0,invalidSets:0,missingRest:0,matchedRest:0};
  for(const s of Array.isArray(sessions)?sessions:[]){
   if(s?.id===undefined||s.id===null||String(s.id).trim()===''){counters.missingSessionId++;continue;}
   group(seen,String(s.id),s);
  }
  for(const [sessionId,entries] of seen){
   if(entries.length!==1){counters.duplicates+=entries.length;continue;}
   const session=entries[0],rawDate=session.completedAt||session.date;
   // Date-only values cannot establish precise recovery windows.
   const date=typeof rawDate==='string'&&/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(rawDate)?Date.parse(rawDate):NaN;
   if(!finite(date)){counters.unknownDate++;continue;}
   if(date>=cutoff){counters.afterCutoff++;continue;}
   counters.sessions++;
   const used=new Set(),exercises=Array.isArray(session.exercises)?session.exercises:[];
   for(let order=0;order<exercises.length;order++){
    const ex=exercises[order],name=norm(ex?.name),equipment=norm(ex?.equipmentId),link=ex?.programmeLink||ex?.ascensionLink||{};
    if(!name||link.recovery||link.deloadSupport||Number(link.week)===6&&ex.ascensionLink||ex.sxSuperset||ex.supersetId||ex.substitution||ex.sxSubstitution)continue;
    const role=norm(link.role||'unclassified'),key=JSON.stringify([name,equipment,role,order]);
    if(used.has(key))continue;used.add(key);
    const sets=Array.isArray(ex.sets)?ex.sets:[];
    const valid=sets.filter(working);
    if(!valid.length){counters.invalidSets++;continue;}
    // Do not bridge invalid / unfinished / warm-up sets in consecutive-pair analysis.
    let ordinal=0;
    for(let i=0;i<sets.length;i++){
     const current=sets[i];if(!working(current))continue;
     ordinal++;
     if(i===0||!working(sets[i-1]))continue;
     const previous=sets[i-1],seconds=measuredRest(previous,current);
     if(seconds===null){counters.missingRest++;continue;}
     if(n(previous.weight)!==n(current.weight)||n(previous.reps)!==n(current.reps))continue;
     const cohort=JSON.stringify([key,ordinal,n(current.weight),n(current.reps),n(previous.rpe)]);
     group(rest,cohort,{sessionId,seconds,delta:round(n(current.rpe)-n(previous.rpe))});counters.matchedRest++;
    }
    // Recovery is an interval between logged sessions containing comparable
    // exercises, not a physiological measurement. Retain all first-set exposures
    // in sequence so a different dose cannot be silently bridged.
    const first=valid[0];
    group(recovery,key,{sessionId,date,weight:n(first.weight),reps:n(first.reps),rpe:n(first.rpe)});
   }
  }
  const restFindings=[];
  for(const [key,rows] of rest){
   const short=rows.filter(x=>x.seconds<120),long=rows.filter(x=>x.seconds>=180);
   const count=a=>new Set(a.map(x=>x.sessionId)).size;
   const enough=count(short)>=3&&count(long)>=3;
   restFindings.push({cohort:JSON.parse(key),short:{sessions:count(short),medianRpeChange:median(short.map(x=>x.delta))},long:{sessions:count(long),medianRpeChange:median(long.map(x=>x.delta))},difference:enough?round(median(short.map(x=>x.delta))-median(long.map(x=>x.delta))):null,status:enough?'observational-comparison':'insufficient-evidence'});
  }
  const recoveryFindings=[];
  for(const [key,rows] of recovery){
   rows.sort((a,b)=>a.date-b.date);
   const matched=new Map();
   for(let i=1;i<rows.length;i++){
    const p=rows[i-1],c=rows[i],hours=(c.date-p.date)/3600000;
    if(hours<=0||hours>336||p.weight!==c.weight||p.reps!==c.reps)continue;
    group(matched,JSON.stringify([c.weight,c.reps,p.rpe]),{hours,delta:round(c.rpe-p.rpe)});
   }
   for(const [dose,pairs] of matched){
    const short=pairs.filter(x=>x.hours<48),long=pairs.filter(x=>x.hours>=72);
    const enough=short.length>=3&&long.length>=3;
    recoveryFindings.push({cohort:JSON.parse(key),dose:JSON.parse(dose),short:{pairs:short.length,medianRpeChange:median(short.map(x=>x.delta))},long:{pairs:long.length,medianRpeChange:median(long.map(x=>x.delta))},difference:enough?round(median(short.map(x=>x.delta))-median(long.map(x=>x.delta))):null,status:enough?'observational-comparison':'insufficient-evidence'});
   }
  }
  return {version:VERSION,counters,restFindings,recoveryFindings,readOnly:true,causal:false,heuristic:true};
 }
function adviceOutcome(sessions=[],exercise={},options={}){
 const num=x=>x==null||x===''?NaN:Number(x),norm=x=>String(x??'').trim().toLowerCase().replace(/\s+/g,' ');
 const working=s=>s?.done===true&&s.completed!==false&&/^(?:working(?: set)?|top(?: set)?(?: \d+)?|back[\s-]*(?:off|down)(?: set)?(?: \d+)?|b)$/i.test(String(s.type||'Working Set'))&&num(s.weight)>0&&Number.isInteger(num(s.reps))&&num(s.reps)>0&&num(s.rpe)>=6&&num(s.rpe)<=10;
 const current=options.completedSet,prior=options.priorSets,order=options.exerciseIndex,base=options.baseSeconds;
 const mode=e=>e?.ascensionLink?'ascension':e?.programmeLink?.system==='adaptive-block'?String(e.programmeLink.mode||e.programmeLink.goal||'adaptive-block'):e?.bodybuildingLink?'bodybuilding':e?.sxPowerbuildingSupport?'powerbuilding-support':e?.sxStrengthSizeCompanion?'companion':'unknown';
 const empty={status:'insufficient-evidence',baselineCount:0,longerCount:0,delta:null,extra:0,advisory:true,actualRestKnown:false};
 if(!working(current)||!Array.isArray(prior)||!Number.isInteger(order)||!Number.isFinite(base)||mode(exercise)==='unknown'||exercise.sxPrimarySubstitution||exercise.sxRestManual)return empty;
 const ordinal=prior.filter(working).length+1;
 const rows=[],ids=new Set(),duplicates=new Set(),input=Array.isArray(sessions)?sessions:[];
 for(const s of input){if(s?.id!=null){const id=String(s.id);if(ids.has(id))duplicates.add(id);ids.add(id);}}
 for(const s of input.slice(0,90)){
  if(s?.id==null||duplicates.has(String(s.id)))continue;
  const date=Date.parse(s.date||'');
  if(!Number.isFinite(date)||!Number.isFinite(options.beforeMs)||date>=options.beforeMs)continue;
  const e=s.exercises?.[order];
  if(!e||norm(e.name)!==norm(exercise.name)||norm(e.equipmentId)!==norm(exercise.equipmentId)||mode(e)!==mode(exercise)||e.sxPrimarySubstitution||e.sxRestManual||e.supersetId||e.sxSuperset)continue;
  const sets=e.sets||[];let ordinalSeen=0;
  for(let i=0;i<sets.length-1;i++){
   const a=sets[i],b=sets[i+1];if(!working(a))continue;
   ordinalSeen++;if(ordinalSeen!==ordinal||!working(b))continue;
   const d=a.sxRestRecommendation;
   if(!d||d.version!==1||d.kind!=='advisory'||d.exerciseIndex!==order||d.nextWorkingOrdinal!==ordinal+1||d.base!==base||!Number.isFinite(d.recordedAt)||d.recordedAt>date||date-d.recordedAt>24*3600000)continue;
   if(!Number.isFinite(d.seconds)||d.seconds<base||d.seconds>base+120||num(d.weight)!==num(a.weight)||num(d.reps)!==num(a.reps)||num(d.rpe)!==num(a.rpe))continue;
   if(num(a.weight)!==num(current.weight)||num(a.reps)!==num(current.reps)||num(a.rpe)!==num(current.rpe)||num(b.weight)!==num(a.weight)||num(b.reps)!==num(a.reps))continue;
   rows.push({seconds:d.seconds,delta:num(b.rpe)-num(a.rpe)});break;
  }
 }
 const baseline=rows.filter(x=>x.seconds===base),longer=rows.filter(x=>x.seconds>=base+30);
 if(baseline.length<3||longer.length<3)return {...empty,baselineCount:baseline.length,longerCount:longer.length};
 const median=a=>{const v=a.map(x=>x.delta).sort((a,b)=>a-b);return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;};
 const delta=median(baseline)-median(longer);
 return {...empty,status:'advisory-association',baselineCount:baseline.length,longerCount:longer.length,delta,extra:delta>=.5?15:0};
}
 // External reviews are coach/athlete observations, never completed workout logs
 // or calibrated bar-speed measurements. Require recognised lift/points and date.
 function techniqueReview(input,options={}){
  const core=options.core,cutoff=options.beforeMs;
  if(!input||input.version!==1||input.source!=='external-video-review'||!finite(cutoff))throw Error('Choose a version 1 external video review.');
  const date=input.observedOn;
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!finite(Date.parse(date))||new Date(Date.parse(date)).toISOString().slice(0,10)!==date||Date.parse(date)>cutoff)throw Error('Enter a real review date that is not in the future.');
  const lift=input.lift,allowed=core?.techniqueOptions?.(lift)||[];
  if(!allowed.length||!Array.isArray(input.stickingPoints)||input.stickingPoints.length>allowed.length||input.stickingPoints.some(id=>!allowed.some(x=>x.id===id)))throw Error('Choose a recognised lift and sticking point from CORE.');
  const kg=input.weightKg,reps=input.reps;
  if(!finite(kg)||kg<=0||kg>1000||!Number.isInteger(reps)||reps<1||reps>30)throw Error('Enter a valid load in kg and rep count.');
  const seconds=input.concentricSeconds;
  if(seconds!=null&&(!finite(seconds)||seconds<.1||seconds>30))throw Error('Enter a plausible clip ascent time or leave it blank.');
  const timing=input.timing;
  if(!['edited-unverified','original-speed-unverified','not-timed'].includes(timing)||timing==='not-timed'&&seconds!=null)throw Error('Choose the clip timing status; clip time is not measured velocity.');
  const effort=input.visualRpe;
  if(effort!=null&&(!Array.isArray(effort)||effort.length!==2||effort.some(x=>!finite(x)||x<6||x>10)||effort[0]>effort[1]))throw Error('Visual RPE must be an estimated range from 6 to 10.');
  if(typeof input.findings!=='string'||input.findings.trim().length<1||input.findings.length>600)throw Error('Enter a short coaching observation (up to 600 characters).');
  return {version:1,source:'external-video-review',observedOn:date,lift,weightKg:kg,reps,stickingPoints:[...new Set(input.stickingPoints)],concentricSeconds:seconds??null,timing,visualRpe:effort?effort.slice():null,findings:input.findings.trim(),key:JSON.stringify([date,lift,kg,reps]),advisoryOnly:true,measuredVelocity:false};
 }
 // Use distinct dated reviews, not repeat imports of the same set. Even a
 // repeated observation is descriptive, not evidence of causation or a weak muscle.
 function techniqueEvidence(reviews=[],options={}){
  const rows=[],seen=new Set(),groups=new Map();
  for(const raw of Array.isArray(reviews)?reviews:[]){
   let row;try{row=techniqueReview(raw,options);}catch(_){continue;}
   if(seen.has(row.key))continue;seen.add(row.key);
   const week=raw.appliedFromWeek;
   rows.push({...row,appliedFromWeek:Number.isInteger(week)&&week>=1&&week<=12?week:null});
   for(const id of row.stickingPoints){
    const key=JSON.stringify([row.lift,id]);
    if(!groups.has(key))groups.set(key,new Set());
    groups.get(key).add(row.observedOn);
   }
  }
  const signals=[...groups].map(([k,dates])=>{
   const [lift,id]=JSON.parse(k),opt=options.core.techniqueOptions(lift).find(x=>x.id===id);
   const lastObservedOn=[...dates].sort().at(-1);
   const latestReviewDate=rows.filter(x=>x.lift===lift).map(x=>x.observedOn).sort().at(-1);
   // A later review without this point is a prompt for reassessment, not proof
   // of improvement; loads, camera angle and effort may differ.
   return {lift,id,label:opt.label,exercise:opt.exercise,cue:opt.cue,distinctDates:dates.size,lastObservedOn,latestReviewDate,notNotedInLatest:latestReviewDate>lastObservedOn,status:dates.size>=2?'repeated-observation':'single-observation',advisoryOnly:true};
  });
  return {reviews:rows.sort((a,b)=>b.observedOn.localeCompare(a.observedOn)),signals,readOnly:true,causal:false,autoApply:false};
 }
 function activePeriodisedPlan(storage){
  try{const state=JSON.parse(storage.getItem('sx_adaptive_blocks_v1')||'null');if(state?.version!==1||!Array.isArray(state.programmes))return null;
   return state.programmes.find(x=>x?.id===state.activeId&&x.periodisedVersion===1&&x.mode==='powerlifting')||null;
  }catch(_){return null;}
 }
 function activeTechniqueReviews(storage){
  const p=activePeriodisedPlan(storage);
  return Array.isArray(p?.techniqueReviews)?p.techniqueReviews:[];
 }
 return Object.freeze({VERSION,measuredRest,analyse,adviceOutcome,techniqueReview,techniqueEvidence,activePeriodisedPlan,activeTechniqueReviews});
}
const api=createAthleteObservations();
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXAthleteObservations=api;
})(typeof window!=='undefined'?window:globalThis);
