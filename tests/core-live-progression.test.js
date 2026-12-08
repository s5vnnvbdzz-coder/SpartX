/* Regression contract: reproduce the real 190 → 195 → 200 kg Leg Press session. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const root=fs.readFileSync('index.html','utf8');
const guide=fs.readFileSync('assets/ascension/adaptive-set-guidance.js','utf8');
const programming=fs.readFileSync('assets/ascension/adaptive-programming.js','utf8');
const runtime=fs.readFileSync('assets/core/core-runtime-0.4.0.js','utf8');
assert(runtime.includes(guide.trim()),'Generated CORE runtime must match authoritative live loading module');
assert(runtime.includes(programming.trim()),'Generated CORE runtime must match authoritative week carryover module');
function harness(){
 const data=new Map();
 const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
 const w={localStorage:storage};
 vm.runInNewContext(guide,{window:w});
 vm.runInNewContext(programming,{window:w});
 return {G:w.SXAdaptiveSetGuidance,A:w.SXAscensionAdaptive,storage};
}
const {G,A,storage}=harness();
const fixture=(name='Leg Press',extra={})=>({name,notes:'AscensionX Adaptive Programming · Back Squat · Week 2 · 3 × 8–10 reps · Target RPE 8',sets:Array.from({length:3},()=>({type:'Working Set',weight:'190',reps:'10',rpe:'',done:false})),...extra});
const complete=(ex,i,rpe)=>{Object.assign(ex.sets[i],{rpe:String(rpe),done:true});return G.adjustNext(ex,i);};
const weights=ex=>ex.sets.map(s=>Number(s.weight));
const ex=fixture();
assert(complete(ex,0,7.5));
assert.deepEqual(weights(ex),[190,195,195],'Set 1 adjusts every remaining set');
assert(complete(ex,1,7.5));
assert.deepEqual(weights(ex),[190,195,200],'Set 2 adjusts the remaining set again');
complete(ex,2,8);
assert.deepEqual(weights(ex),[190,195,200],'Completed records are immutable');
assert.equal(G.sessionLoad(ex.name,ex.sets,{min:8,max:10,target:8,count:3}).weight,200);
storage.setItem('spartx_db',JSON.stringify({sessions:[{date:'2026-12-08T19:30:00Z',exercises:[ex]}]}));
assert.equal(A.recommend({name:'Leg Press',min:8,max:10,sets:3,targetRpe:8},'2026-12-01T00:00:00Z',3,storage).suggestedKg,200,'Next loading week starts at final successful load');
// Same available plate increment, different earned increases.
for(const [rpe,expected] of [[7.5,195],[7,200],[6.5,205],[6,205],[8,190],[8.5,190]]){
 const scaled=fixture();complete(scaled,0,rpe);
 assert.deepEqual(weights(scaled),[190,expected,expected],'Effort-scaled Leg Press at RPE '+rpe);
}
assert.equal(G.increaseKg('Leg Press',100,10,7,8,10,8,{step:5}),105,'Relative load matters');
assert.equal(G.increaseKg('Leg Press',300,10,7,8,10,8,{step:5}),315,'Relative load matters at heavier weights');
assert.equal(G.increaseKg('Leg Press',190,10,7,8,10,8,{step:5,late:true}),195,'Late loading stays conservative');
assert.equal(G.increaseKg('Leg Press',190,8,7,8,10,8,{step:5}),190,'Do not force heavier weight if upper rep target has not been reached');
assert.equal(G.increaseKg('Leg Press',190,10,7,8,10,8,{step:5,ceiling:195}),195,'Session ceiling still enforced');
const hold=fixture();
complete(hold,0,7.5);complete(hold,1,8.5);
assert.deepEqual(weights(hold),[190,195,195],'Above target holds the last load; no automatic reduction');
const target=fixture();complete(target,0,8);assert.deepEqual(weights(target),[190,190,190]);
const noRpe=fixture();noRpe.sets[0].done=true;G.adjustNext(noRpe,0);assert.deepEqual(weights(noRpe),[190,190,190]);
const cable=fixture('Cable Crossover');complete(cable,0,7.5);assert.deepEqual(weights(cable),[190,190,190]);assert(G.indicators(cable).some(x=>x.field==='weight'&&x.direction==='up'));
const stack=fixture('Leg Press',{equipmentType:'selectorized stack'});complete(stack,0,7.5);assert.deepEqual(weights(stack),[190,190,190]);
const stackAll=fixture('Leg Press',{equipmentType:'selectorized stack'});stackAll.sets.forEach(s=>{s.done=true;s.rpe='7.5'});
storage.setItem('spartx_db',JSON.stringify({sessions:[{date:'2026-12-08T19:30:00Z',exercises:[stackAll]}]}));
assert.equal(A.recommend({name:'Leg Press',equipmentType:'selectorized stack',min:8,max:10,sets:3,targetRpe:8},'2026-12-01T00:00:00Z',3,storage).suggestedKg,190,'Unknown stack must not auto-advance next week either');
A.setEquipment('Leg Press',{step:10,equipmentId:'gym-a'},storage);
assert.equal(G.loadRule('Leg Press',{equipmentId:'gym-a'}).step,10);
assert.equal(G.loadRule('Leg Press',{equipmentId:'gym-b'}),null);
A.setEquipment('Leg Press',null,storage);
const fixed=fixture('Romanian Deadlift',{sxStrengthSizeCompanion:{fixedDeadliftRdl:true,repsMin:8,repsMax:8,targetRpe:7}});complete(fixed,0,6);assert.deepEqual(weights(fixed),[190,190,190]);
const recovery=fixture('Leg Press',{notes:'AscensionX Adaptive Programming · Week 6 · 3 × 8–10 reps · Target RPE 8'});complete(recovery,0,7);assert.deepEqual(weights(recovery),[190,190,190]);
const manual=fixture();manual.sets[1].weight='180';manual.sets[1].sxManualWeight=true;complete(manual,0,7.5);assert.deepEqual(weights(manual),[190,180,195]);
assert(root.includes('window.SXAdaptiveSetGuidance?.adjustNext(work[i],j)===true'),'Actual logger calls shared CORE guidance');
assert(root.includes('if(!isBandExercise(work[i].name)&&sxApplyContinuousLoading(i,j))renderWork();'),'Completion redraws every adjusted pending set');
assert(root.includes('work[i].sets[j].done&&sxApplyContinuousLoading(i,j)'),'RPE entered after completion also recalculates');
console.log('PASS: live Leg Press replay, next-week carryover, above/at-target hold, unknown equipment, missing RPE, manual override, fixed/recovery guards, bundle parity and logger wiring.');
