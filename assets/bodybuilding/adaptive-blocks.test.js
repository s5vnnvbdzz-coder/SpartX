'use strict';
const assert=require('node:assert/strict');
require('./adaptive-blocks.js');
const M=globalThis.SXAdaptiveBlocks;
const tms={'Back Squat':175,'Bench Press':155,'Deadlift':200};
const p=M.create({mode:'powerlifting',days:4,tms});
const record=(plan,w,day,history=[],edit)=>{const prescription=M.prescribe(plan,w,day,history);const exercises=M.logger(plan,prescription);for(const ex of exercises)for(const s of ex.sets){s.done=true;s.rpe=7;if(s.weight==='')s.weight=ex.name==='Hanging Knee Raise'?'0':'20';}if(edit)edit(exercises);return {date:new Date(Date.UTC(2026,0,w)).toISOString(),exercises};};
const top=ex=>ex[0].sets.find(s=>s.type==='Top Set');
const first=M.prescribe(p,1,'bench');
assert.equal(first.exercises[0].prescribedKg,112.5);
const h=[record(p,1,'bench',[],ex=>{top(ex).reps='8';top(ex).rpe=6;})];
assert.equal(M.trainingMax(p,'Bench Press',h,2).tm,157.5);
assert.equal(M.prescribe(p,2,'bench',h).exercises[0].prescribedKg,117.5);
assert.equal(M.trainingMax(p,'Bench Press',h,14).tm,157.5,'single evidence is not compounded over preview weeks');
assert.equal(M.trainingMax(p,'Back Squat',h,2).tm,175);
assert.equal(M.progress(p,h).completed,1);
assert.equal(M.progress(p,h).next.day.id,'squat');
const dup=structuredClone(h[0]);assert.equal(M.trainingMax(p,'Bench Press',[...h,dup],2).tm,157.5);
const missing=record(p,1,'bench',[],ex=>{top(ex).reps='8';top(ex).rpe='';});assert.equal(M.trainingMax(p,'Bench Press',[missing],2).tm,155);
const hard=record(p,1,'bench',[],ex=>{top(ex).reps='4';top(ex).rpe=9.5;});assert.equal(M.trainingMax(p,'Bench Press',[hard],2).tm,152.5);
const swapped=record(p,1,'bench',[],ex=>{ex[0].name='Incline Bench Press';top(ex).reps='8';top(ex).rpe=6;});assert.equal(M.trainingMax(p,'Bench Press',[swapped],2).tm,155);assert.equal(M.progress(p,[swapped]).completed,0);
const partial=record(p,1,'bench',[],ex=>ex[0].sets.pop());assert.equal(M.progress(p,[partial]).completed,0);
const bodyweight=record(p,1,'squat');assert.equal(M.progress(p,[bodyweight]).completed,1);
const restricted=structuredClone(p);restricted.paused=['benchpress'];assert(M.prescribe(restricted,1,'bench').blocked);assert.throws(()=>M.logger(restricted,M.prescribe(restricted,1,'bench')));
for(const mode of ['powerlifting','powerbuilding'])for(const days of [3,4,5]){
 const plan=M.create({mode,days,tms});const hist=[];
 for(let w=1;w<=plan.weeks;w++)for(const day of M.template(plan,w)){
 const d=M.prescribe(plan,w,day.id,hist);assert(d.exercises.length);for(const e of d.exercises){assert(e.sets.length);const warm=e.sets.filter(s=>s.type==='Warm-up');assert(warm.every(s=>s.weight%2.5===0));assert(warm.every((s,i)=>!i||s.weight>warm[i-1].weight));}
 hist.push(record(plan,w,day.id,hist));
 }assert(M.progress(plan,hist).finished);
 if(mode==='powerlifting'){assert.equal(M.template(plan,14).length,3);assert.equal(M.prescribe(plan,14,'bench',hist).exercises[0].sets.filter(s=>s.type!=='Warm-up').length,1);}
}
console.log('Adaptive block engine regression checks passed');
