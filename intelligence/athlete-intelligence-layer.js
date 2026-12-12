/* Shared athlete intelligence — read-only, per-athlete, derived from existing logs.
 * No new storage, no physiological claims, no automatic prescription changes. */
(function(root){
'use strict';
const VERSION='0.1.0-shadow';
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const key=x=>JSON.stringify([x.goal,x.name,x.equipment,x.role,x.day,x.count,x.min,x.target]);
function clean(rows,cutoff,dateField,idField){
 const all=Array.isArray(rows)?rows:[],ids=new Map();
 for(const r of all)if(r?.[idField]!=null)ids.set(String(r[idField]),(ids.get(String(r[idField]))||0)+1);
 return all.filter(r=>r?.[idField]!=null&&ids.get(String(r[idField]))===1&&Number.isFinite(Date.parse(r[dateField]||''))&&Date.parse(r[dateField])<cutoff);
}
function forecast(exposures){
 const groups=new Map(),errors=[];
 for(const x of exposures)if(x.known&&!x.recovery&&x.role==='primary'&&finite(x.estimate)&&x.estimate>0){const k=key(x);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);}
 for(const [cohort,rows] of groups){
  rows.sort((a,b)=>a.date-b.date);
  for(let i=3;i<rows.length;i++){
   const [a,b,c]=rows.slice(i-3,i),d=rows[i];
   if(!(a.date<b.date&&b.date<c.date&&c.date<d.date))continue;
   const trend=Math.max(-c.estimate*.025,Math.min(c.estimate*.025,(c.estimate-a.estimate)/2));
   errors.push({cohort,baseline:Math.abs(c.estimate-d.estimate),candidate:Math.abs(c.estimate+trend-d.estimate)});
  }
 }
 const n=errors.length,mae=k=>n?Math.round(errors.reduce((s,r)=>s+r[k],0)/n*100)/100:null,baseline=mae('baseline'),candidate=mae('candidate');
 return {n,cohorts:new Set(errors.map(e=>e.cohort)).size,baselineMAE:baseline,candidateMAE:candidate,status:n<20||new Set(errors.map(e=>e.cohort)).size<3?'insufficient-evidence':candidate<baseline?'candidate-improves-historical-baseline':'baseline-preferred',shadowOnly:true,unit:'kg estimated 1RM',note:'Chronological replay; not prospective validation or a prediction of actual maximal strength.'};
}
function build({core,programmes=[],sessions=[],beforeMs,goal}={}){
 if(!finite(beforeMs)||!core?.responseProfile)throw Error('Explicit evidence cutoff and CORE response model required');
 const history=clean(sessions,beforeMs,'date','id');
 const model=core.responseProfile(history,{now:beforeMs,...(goal?{goal}:{})});
 const accepted=Array.isArray(programmes)?programmes:[],ids=new Set(),duplicates=new Set();
 for(const p of accepted){if(typeof p?.id!=='string'||!p.id)continue;if(ids.has(p.id))duplicates.add(p.id);ids.add(p.id);}
 const outcomes=[],cycles=[];
 for(const p of accepted){
  if(typeof p?.id!=='string'||!p.id||duplicates.has(p.id)||goal&&goal!==p.goal)continue;
  const logs=clean(p.logs,beforeMs,'completedAt','id');
  const evaluated=core.powerProgramme?.decisionOutcomes?.(logs,13);
  for(const o of evaluated?.outcomes||[])outcomes.push({...o,programmeId:p.id,goal:p.goal});
  const relevant=model.exposures.filter(x=>x.programmeId===p.id&&x.known&&!x.recovery);
  cycles.push({programmeId:p.id,goal:p.goal,loggedSlots:logs.length,comparableExposures:relevant.length,controlled:relevant.filter(x=>x.controlled).length,outcomes:evaluated?.observations||0,completionVerified:false});
 }
 const rest=root.SXAthleteObservations?.analyse?.(history,{beforeMs})||null;
 return {version:VERSION,cutoff:beforeMs,goal:goal||null,observations:model.observations,knownEffort:model.knownEffort,programmeCount:model.programmeCount,exerciseResponses:model.exerciseResponses,cycles,outcomes,forecast:forecast(model.exposures),rest,readOnly:true,causal:false,shadowOnly:true};
}
function summary(s){
 return {version:VERSION,observations:s.observations,knownEffort:s.knownEffort,programmeCount:s.programmeCount,decisionOutcomes:s.outcomes.length,favourableAssociations:s.outcomes.filter(x=>x.status==='favourable-effort-association').length,forecast:s.forecast,shadowOnly:true};
}
const api=Object.freeze({VERSION,build,summary,forecast});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXAthleteIntelligence=api;
})(typeof window!=='undefined'?window:globalThis);
