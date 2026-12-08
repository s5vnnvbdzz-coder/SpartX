/* CORE 0.5: derived evidence model, no storage mutations. */
(function(root){
'use strict';
const H=root.SXCoreHistory||(typeof require==='function'?require('./history-adapters.js'):null);
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const round=n=>n===null?null:Math.round(n*100)/100;
const lifts=new Set(['back squat','bench press','deadlift','overhead press']);
function build(exposures=[],profile={},asOf=null){
const cutoff=asOf?Date.parse(asOf):Infinity;if(Number.isNaN(cutoff))throw Error('Invalid cutoff');
const byExercise=Object.create(null),strength=Object.create(null);
for(const x of exposures){if(Date.parse(x.date)>cutoff||x.recovery||x.calibration)continue;const key=JSON.stringify([x.name,x.equipmentId,x.role]);const b=byExercise[key]??={name:x.name,equipmentId:x.equipmentId,role:x.role,history:[]};
const validRpe=x.sets.every(s=>s.rpe!==null),avg=mean(x.sets.map(s=>s.weight)),same=x.sets.every(s=>s.weight===x.sets[0].weight);const hard=x.complete&&((x.targetReps!==null&&x.sets.some(s=>s.reps<x.targetReps))||(validRpe&&x.targetRpe!==null&&x.sets.some(s=>s.rpe>=9.5||s.rpe>x.targetRpe+1)));
b.history.push({...x,avgWeight:round(avg),minReps:Math.min(...x.sets.map(s=>s.reps)),avgRpe:validRpe?round(mean(x.sets.map(s=>s.rpe))):null,sameWeight:same,hard});
if(lifts.has(x.name)){const best=Math.max(0,...x.sets.filter(s=>s.weight>0&&s.reps<=8).map(s=>s.reps===1?s.weight:s.weight*(1+s.reps/30)));if(best>0){const entry=strength[x.name]??={observations:[],estimated1RM:null};entry.observations.push({date:x.date,estimate:round(best),source:x.source});entry.estimated1RM=round(best);}}
}
for(const b of Object.values(byExercise)){b.history.sort((a,b)=>a.date.localeCompare(b.date));const last=b.history.at(-1);b.latest={date:last.date,sets:last.sets.length,weight:last.avgWeight,reps:last.minReps,rpe:last.avgRpe};b.confidence=b.history.length>=3&&b.history.slice(-3).every(x=>x.complete&&x.avgRpe!==null)?'moderate':b.history.length?'limited':'unknown';}
const confirmed=Object.fromEntries(Object.entries(profile.confirmed1RM||{}).filter(([k,v])=>lifts.has(H.canonical(k))&&typeof v==='number'&&Number.isFinite(v)&&v>0).map(([k,v])=>[H.canonical(k),v]));
return {schema:1,version:'0.5.0-shadow',profile:{confirmed1RM:confirmed,bodyweight:Number.isFinite(profile.bodyweight)&&profile.bodyweight>0?profile.bodyweight:null,experience:profile.experience||null,activity:profile.activity||null,sleep:profile.sleep??null,nutrition:profile.nutrition||null,days:profile.days??null,sessionMinutes:profile.sessionMinutes??null,equipment:profile.equipment||null,programmeBaselines:profile.programmeBaselines||{},weakPoints:profile.weakPoints||{}},strength,byExercise,exposureCount:Object.values(byExercise).reduce((n,b)=>n+b.history.length,0),limitations:['Volume tolerance and recovery capacity remain unknown until comparable response evidence exists.','Strength estimates are Epley estimates, not confirmed maxima.']};}
const api=Object.freeze({build});if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SXCoreAthlete=api;
})(typeof window!=='undefined'?window:globalThis);
