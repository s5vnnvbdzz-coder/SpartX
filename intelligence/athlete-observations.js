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
 return Object.freeze({VERSION,measuredRest,analyse});
}
const api=createAthleteObservations();
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXAthleteObservations=api;
})(typeof window!=='undefined'?window:globalThis);
