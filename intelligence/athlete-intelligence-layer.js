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


 // Forecasts are for the next comparable exposure, not a tested 1RM.
 // Select the trend only if chronological holdout errors beat persistence.
 function predictive(exposures,beforeMs){
  if(!finite(beforeMs))throw Error('Explicit predictive cutoff required');
  const groups=new Map(),day=86400000,round=x=>Math.round(x*10)/10;
  const median=a=>{const v=[...a].sort((a,b)=>a-b);return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;};
  for(const x of Array.isArray(exposures)?exposures:[]){
   if(!x||!x.known||x.recovery||!finite(x.date)||x.date>=beforeMs||!x.programmeId||!Number.isInteger(x.week)||!x.name||!x.day||typeof x.equipment!=='string'||!x.equipment.trim()||!finite(x.meanRpe)||x.meanRpe<6||x.meanRpe>10||!finite(x.meanKg)||x.meanKg<=0||!finite(x.meanReps)||x.meanReps<=0||!Number.isInteger(x.count)||x.count<1||!Number.isInteger(x.min)||x.min<1||!finite(x.target)||x.target<6||x.target>10||!['powerlifting','bodybuilding','powerbuilding'].includes(x.goal)||!['primary','secondary','assistance'].includes(x.role))continue;
   const k=key({...x,name:x.name.trim().toLowerCase()});if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);
  }
  const strength=[],fatigue=[],effectiveness=[],recovery=[],accepted=[];
  for(const [cohort,raw] of groups){
   const dates=new Map(),slots=new Map(),slot=x=>JSON.stringify([x.programmeId,x.week]);
   for(const x of raw){dates.set(x.date,(dates.get(x.date)||0)+1);slots.set(slot(x),(slots.get(slot(x))||0)+1);}
   const rows=raw.filter(x=>dates.get(x.date)===1&&slots.get(slot(x))===1).sort((a,b)=>a.date-b.date);
   accepted.push(...rows);
   if(rows.length<3)continue;
   const last=rows.at(-1),recent=rows.slice(-3),age=(beforeMs-last.date)/day;
   const identity={cohort,name:last.name,equipment:last.equipment,goal:last.goal,role:last.role,day:last.day,sets:last.count,reps:last.min,targetRpe:last.target,observations:rows.length,lastDate:last.date};
   const hard=recent.filter(x=>x.hard===true).length;
   // Recovery evidence is a workload/effort signal, not readiness measured by a sensor.
   if(age<=21)fatigue.push({...identity,muscle:last.muscle||null,recentHard:hard,recentMeanRpe:round(recent.reduce((s,x)=>s+x.meanRpe,0)/recent.length),daysSinceExposure:round(age),status:hard>=2?'repeated-high-effort':'no-repeated-high-effort-signal',recommendation:hard>=2?'Review recovery, overlapping assistance and dose before the next exposure.':'Continue monitoring logged effort; readiness is not measured.'});
   // Only compare consecutive same-dose exposures; dates are day-scale
   // estimates of spacing, not proof of exact rest or recovery.
   const short=[],long=[];
   for(let i=1;i<rows.length;i++){
    const p=rows[i-1],q=rows[i],gap=(q.date-p.date)/day;
    if(gap<=0||gap>14||Math.abs(p.meanKg-q.meanKg)>.01||Math.abs(p.meanReps-q.meanReps)>.01)continue;
    if(gap<2)short.push(q);else if(gap>=3)long.push(q);
   }
   if(age<=21&&short.length>=3&&long.length>=3){
    const rate=r=>round(100*r.filter(x=>x.hard===true).length/r.length);
    recovery.push({...identity,shortPairs:short.length,longPairs:long.length,shortHardPct:rate(short),longHardPct:rate(long),recommendation:rate(short)-rate(long)>=25?'Shorter logged spacing was associated with more high-effort exposures; review scheduling and overlap.':'No clear disadvantage in shorter matched spacing; recovery remains unmeasured.',causal:false});
   }
   if(last.role==='assistance'&&rows.length>=6&&new Set(rows.map(x=>x.programmeId)).size>=2&&(last.date-rows[0].date)>=14*day){
    const first=rows.slice(0,3),controlled=recent.every(x=>x.controlled===true&&x.hard!==true),kg=median(recent.map(x=>x.meanKg))/median(first.map(x=>x.meanKg))-1,reps=median(recent.map(x=>x.meanReps))-median(first.map(x=>x.meanReps)),effort=median(recent.map(x=>x.meanRpe))-median(first.map(x=>x.meanRpe));
    const status=hard>=2?'review-tolerance':controlled&&((kg>=.02&&reps>=-.01&&effort<=.25)||(kg>=-.01&&reps>=.5&&effort<=.25)||(kg>=-.01&&reps>=-.01&&effort<=-.5))?'improving-at-comparable-effort':'mixed-or-stable';
    effectiveness.push({...identity,muscle:last.muscle||null,status,loadChangePct:round(kg*100),repChange:round(reps),rpeChange:round(effort),controlledRecent:recent.filter(x=>x.controlled).length,recommendation:status==='improving-at-comparable-effort'?'Consider retaining this variation in comparable programmes.':status==='review-tolerance'?'Review dose and suitability before replacing the exercise.':'Collect more comparable exposures.',causal:false});
   }
   if(last.role!=='primary'||age>35)continue;
   const vals=rows.filter(x=>finite(x.estimate)&&x.estimate>0);
   if(vals.length<6||vals.at(-1)!==last||last.date-vals[0].date<21*day)continue;
   const drift=(a,c)=>Math.max(-c*.025,Math.min(c*.025,(c-a)/2));
   const b=[],t=[];
   for(let i=3;i<vals.length;i++){const a=vals[i-3].estimate,c=vals[i-1].estimate,d=vals[i].estimate;b.push(Math.abs(c-d));t.push(Math.abs(c+drift(a,c)-d));}
   const mae=a=>a.reduce((s,x)=>s+x,0)/a.length;
   const useTrend=b.length>=5&&mae(t)<mae(b)*.9;
   const estimate=last.estimate+(useTrend?drift(vals.at(-3).estimate,last.estimate):0);
   const errors=(useTrend?t:b).slice().sort((a,b)=>a-b),width=Math.max(last.estimate*.025,errors[Math.ceil(errors.length*.8)-1]);
   const a=median(vals.slice(-6,-3).map(x=>x.estimate)),c=median(vals.slice(-3).map(x=>x.estimate));
   const plateau=vals.at(-1).date-vals.at(-6).date>=21*day&&Math.abs(c/a-1)<=.015&&vals.slice(-6).every(x=>x.controlled===true&&!x.hard);
   strength.push({...identity,latest:round(last.estimate),next:round(estimate),low:round(Math.max(0,estimate-width)),high:round(estimate+width),method:useTrend?'bounded-trend':'last-observation',replayCount:b.length,baselineMAE:round(mae(b)),trendMAE:round(mae(t)),plateau,status:plateau?'possible-plateau':'monitor',recommendation:plateau?'Review progression, recovery and specificity; do not force an increase.':'Compare with the next matched exposure.',interval:'historical-error band, not calibrated confidence interval'});
  }
  const byRecent=(a,b)=>b.lastDate-a.lastDate||a.cohort.localeCompare(b.cohort);
  const muscles=new Map();
  for(const x of accepted)if(x.muscle&&beforeMs-x.date<=3*day){
   const m=muscles.get(x.muscle)||{muscle:x.muscle,linkedSets:0,hardExposureSets:0,dates:new Set(),exercises:new Set()};
   m.linkedSets+=x.count;if(x.hard)m.hardExposureSets+=x.count;m.dates.add(Math.floor(x.date/day));m.exercises.add(x.name);muscles.set(x.muscle,m);
  }
  const overlap=[...muscles.values()].filter(x=>x.dates.size>=2&&x.exercises.size>=2).map(x=>({muscle:x.muscle,linkedSets:x.linkedSets,hardExposureSets:x.hardExposureSets,days:x.dates.size,exercises:[...x.exercises].sort(),recommendation:'Review overlapping direct work before adding more dose; only linked primary-muscle assignments are counted.'})).sort((a,b)=>b.hardExposureSets-a.hardExposureSets||a.muscle.localeCompare(b.muscle));
  return {version:'1.0-candidate',strength:strength.sort(byRecent),fatigue:fatigue.sort(byRecent),recovery:recovery.sort(byRecent),overlap,effectiveness:effectiveness.sort(byRecent),readOnly:true,causal:false,physiologicalReadiness:false};
 }

function build({core,programmes=[],sessions=[],techniqueReviews=[],periodisedPlan=null,beforeMs,goal}={}){
 if(!finite(beforeMs)||!core?.responseProfile)throw Error('Explicit evidence cutoff and CORE response model required');
 const history=clean(sessions,beforeMs,'date','id');
 const detector=root.SXSessionDeviation||(typeof require==='function'?require('../assets/core/session-deviation.js'):null);
 const active=periodisedPlan?.periodisedVersion===1&&periodisedPlan.methodologyVersion===2&&periodisedPlan.mode==='powerlifting'&&periodisedPlan.id?periodisedPlan:null;
 const deviations=active&&detector?detector.analyseHistory(history,{programmeId:active.id,plan:active,beforeMs}).filter(r=>r.kind!=='as-prescribed'):[];
 const marked=detector?detector.comparableHistory(history):history;
 const comparable=active&&detector?detector.comparableHistory(marked,{programmeId:active.id,plan:active}):marked;
 const model=core.responseProfile(comparable,{now:beforeMs,...(goal?{goal}:{})});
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
 const technique=root.SXAthleteObservations?.techniqueEvidence?.(techniqueReviews,{core,beforeMs})||null;
 return {version:VERSION,cutoff:beforeMs,goal:goal||null,observations:model.observations,knownEffort:model.knownEffort,programmeCount:model.programmeCount,exerciseResponses:model.exerciseResponses,cycles,outcomes,forecast:forecast(model.exposures),learning:learn(model.exposures,beforeMs),predictive:predictive(model.exposures,beforeMs),rest,technique,deviations,readOnly:true,causal:false,shadowOnly:true};
}
function summary(s){
 return {version:VERSION,observations:s.observations,knownEffort:s.knownEffort,programmeCount:s.programmeCount,decisionOutcomes:s.outcomes.length,favourableAssociations:s.outcomes.filter(x=>x.status==='favourable-effort-association').length,forecast:s.forecast,predictive:s.predictive,learning:{version:s.learning.version,name:s.learning.name,cohorts:s.learning.cohorts,observations:s.learning.observations,qualified:s.learning.qualified,findings:s.learning.findings.slice(0,12),shadowOnly:true,autoApply:false},shadowOnly:true};
}
const api=Object.freeze({VERSION,build,summary,forecast,learn,predictive});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXAthleteIntelligence=api;
})(typeof window!=='undefined'?window:globalThis);
