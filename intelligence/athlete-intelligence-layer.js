/* Shared athlete intelligence — read-only, per-athlete, derived from existing logs.
 * No new storage, no physiological claims, no automatic prescription changes. */
(function(root){
'use strict';
const VERSION='0.2.0-shadow';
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

// Cognitive Optimisation & Reasoning Engine: rebuild longitudinal learning from
// the athlete's canonical saved history, not a second unscoped database.
// Evidence is descriptive, never a causal conclusion or a prescription.
function learn(exposures,beforeMs){
 if(!finite(beforeMs))throw Error('Explicit learning cutoff required');
 const groups=new Map();
 const valid=(Array.isArray(exposures)?exposures:[]).filter(x=>x&&x.known===true&&!x.recovery&&finite(x.date)&&x.date<beforeMs&&typeof x.programmeId==='string'&&x.programmeId&&typeof x.name==='string'&&x.name&&typeof x.day==='string'&&x.day&&finite(x.meanKg)&&x.meanKg>0&&finite(x.meanReps)&&x.meanReps>0&&finite(x.meanRpe)&&x.meanRpe>=6&&x.meanRpe<=10&&Number.isInteger(x.count)&&x.count>0&&Number.isInteger(x.min)&&x.min>0&&finite(x.target)&&x.target>=6&&x.target<=10&&['powerlifting','bodybuilding','powerbuilding'].includes(x.goal)&&['primary','secondary','assistance'].includes(x.role));
 for(const x of valid){
  const cohort=key({...x,name:x.name.trim().toLowerCase()});
  if(!groups.has(cohort))groups.set(cohort,[]);
  groups.get(cohort).push(x);
 }
 const findings=[];
 for(const [cohort,group] of groups){
  const dates=new Map(),slots=new Map();
  for(const x of group){dates.set(x.date,(dates.get(x.date)||0)+1);const slot=JSON.stringify([x.programmeId,x.week]);slots.set(slot,(slots.get(slot)||0)+1);}
  const rows=group.filter(x=>dates.get(x.date)===1&&slots.get(JSON.stringify([x.programmeId,x.week]))===1).sort((a,b)=>a.date-b.date);
  if(!rows.length)continue;
  const last=rows.at(-1),recent=rows.slice(-3),prior=rows.slice(0,-3).slice(-9);
  const programmes=new Set(rows.map(x=>x.programmeId)).size;
  const controlled=r=>r.controlled===true&&r.hard!==true;
  const rate=(r,p)=>r.length?Math.round(100*r.filter(p).length/r.length):null;
  const baseline=rate(prior,controlled),current=rate(recent,controlled);
  const qualified=rows.length>=6&&programmes>=2&&recent.length===3&&prior.length>=3&&typeof last.equipment==='string'&&last.equipment.trim()!=='';
  const status=!qualified?'collect-evidence':recent.filter(x=>x.hard===true).length>=2?'review-repeated-difficulty':recent.every(controlled)&&current>baseline?'improved-recent-control':recent.every(controlled)&&current===baseline?'consistent-control':'mixed-response';
  const estimates=rows.filter(x=>finite(x.estimate)&&x.estimate>0);
  const span=estimates.length>1?(estimates.at(-1).date-estimates[0].date)/86400000:0;
  const median=a=>{const s=a.map(x=>x.estimate).sort((a,b)=>a-b);return s[Math.floor(s.length/2)];};
  const strengthTrend=qualified&&estimates.length>=6&&span>=14?{observations:estimates.length,changePct:Math.round((median(estimates.slice(-3))/median(estimates.slice(0,3))-1)*1000)/10,spanDays:span,descriptiveOnly:true}:null;
  findings.push({strengthTrend,cohort,goal:last.goal,name:last.name,equipment:last.equipment||null,role:last.role,day:last.day,sets:last.count,reps:last.min,targetRpe:last.target,observations:rows.length,programmes,priorCount:prior.length,recentCount:recent.length,baselineControlledPct:baseline,recentControlledPct:current,recentHardPct:rate(recent,x=>x.hard===true),lastDate:last.date,status,evidence:qualified?'cross-cycle-observational':'insufficient',advisoryOnly:true});
 }
 findings.sort((a,b)=>b.lastDate-a.lastDate||(a.cohort<b.cohort?-1:a.cohort>b.cohort?1:0));
 return {version:'1.0.0-shadow',name:'Cognitive Optimisation & Reasoning Engine',source:'canonical-completed-history',cohorts:findings.length,observations:findings.reduce((n,x)=>n+x.observations,0),qualified:findings.filter(x=>x.evidence==='cross-cycle-observational').length,findings,shadowOnly:true,causal:false,autoApply:false};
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
 return {version:VERSION,cutoff:beforeMs,goal:goal||null,observations:model.observations,knownEffort:model.knownEffort,programmeCount:model.programmeCount,exerciseResponses:model.exerciseResponses,cycles,outcomes,forecast:forecast(model.exposures),learning:learn(model.exposures,beforeMs),rest,readOnly:true,causal:false,shadowOnly:true};
}
function summary(s){
 return {version:VERSION,observations:s.observations,knownEffort:s.knownEffort,programmeCount:s.programmeCount,decisionOutcomes:s.outcomes.length,favourableAssociations:s.outcomes.filter(x=>x.status==='favourable-effort-association').length,forecast:s.forecast,learning:{version:s.learning.version,name:s.learning.name,cohorts:s.learning.cohorts,observations:s.learning.observations,qualified:s.learning.qualified,findings:s.learning.findings.slice(0,12),shadowOnly:true,autoApply:false},shadowOnly:true};
}
const api=Object.freeze({VERSION,build,summary,forecast,learn});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXAthleteIntelligence=api;
})(typeof window!=='undefined'?window:globalThis);
