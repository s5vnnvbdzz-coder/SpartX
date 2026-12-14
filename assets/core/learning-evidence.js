/* Shared CORE / Intelligence evidence candidate. No storage or programme mutation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SXLearningEvidence=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function summarize(observations,exerciseId){
 const unique=new Map(), conflicts=new Set();
 for(const o of Array.isArray(observations)?observations:[]){
 if(!o||o.exerciseId!==exerciseId||o.completed!==true||o.kind!=='working'||typeof o.sessionId!=='string'||!o.sessionId||typeof o.setId!=='string'||!o.setId||!Number.isFinite(o.timestamp)||!Number.isFinite(o.kg)||o.kg<=0||!Number.isInteger(o.reps)||o.reps<1||o.reps>10||!Number.isFinite(o.rpe)||o.rpe<7||o.rpe>10)continue;
 const key=JSON.stringify([o.sessionId,o.setId]), value={sessionId:o.sessionId,timestamp:o.timestamp,estimate:o.kg*(1+(o.reps+10-o.rpe)/30)};
 if(unique.has(key)&&JSON.stringify(unique.get(key))!==JSON.stringify(value))conflicts.add(key);
 unique.set(key,value);
 }
 const sessions=new Map();
 for(const [key,o] of unique){if(conflicts.has(key))continue;const prev=sessions.get(o.sessionId);if(!prev||o.estimate>prev.estimate)sessions.set(o.sessionId,o);}
 const rows=[...sessions.values()].sort((a,b)=>a.timestamp-b.timestamp);
 const recent=rows.slice(-8), n=recent.length;
 const median=a=>{const s=[...a].sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;};
 const baseline=n?median(recent.map(x=>x.estimate)):null;
 const span=n>1?(recent[n-1].timestamp-recent[0].timestamp)/86400000:0;
 const change=n>=6&&span>=14?(median(recent.slice(-3).map(x=>x.estimate))/median(recent.slice(0,3).map(x=>x.estimate))-1)*100:null;
 return {exerciseId,sessionCount:n,baselineKg:baseline,observedChangePct:change,evidence:change===null?'insufficient':'descriptive',automaticAdjustmentAllowed:false,limitations:['RPE-adjusted Epley estimate, not measured maximum','Observational trend, not a causal or validated forecast']};
}
return Object.freeze({summarize});
});
