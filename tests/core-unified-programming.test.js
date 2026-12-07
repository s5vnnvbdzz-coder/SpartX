'use strict';
const assert=require('node:assert/strict');
const core=require('../assets/core/programming-engine.js');
const preview=require('../AscensionX2/next-engine.js');
require('../assets/bodybuilding/adaptive-blocks.js');
const live=globalThis.SXAdaptiveBlocks;
const ex=(name,role='assistance')=>({name,role,sets:[{type:'Warm-up'},{type:'warmup'},{type:'work'},{type:'Working Set'}]});
assert.equal(core.workingCount(ex('Bench Press')),2);
assert.equal(core.workingCount({sets:3}),3);
assert.equal(core.assessTop({reps:4,rpe:8},{reps:6,rpe:6,weight:100}).strong,true);
assert.equal(core.assessTop({reps:4,rpe:8},{reps:3,rpe:8,kg:100}).hard,true);
assert.equal(core.assessTop({reps:4,rpe:8},{reps:4,rpe:'',kg:100}).valid,false);
const days=[{name:'Pull',exercises:[{name:'Deadlift',role:'primary',sets:3}]},{name:'Push',exercises:[{name:'Back Squat',role:'primary',sets:3},ex('Machine Chest Fly'),ex('Unknown test exercise')]}];
const frozen=JSON.stringify(days);
const audit=core.auditWeek(days,{goal:'powerbuilding',trainingDays:['Mon','Tue']});
assert.equal(audit.exposure.Chest.direct,2);
assert(audit.warnings.some(w=>w.code==='adjacent-squat-hinge'));
assert(audit.warnings.some(w=>w.code==='unknown-exercise'));
assert.equal(JSON.stringify(days),frozen);
assert.equal(core.auditWeek(days).scheduleKnown,false);
const maxes={'Back Squat':175,'Bench Press':155,'Deadlift':200};
for(const mode of ['powerlifting','powerbuilding'])for(const n of [3,4,5]){
 const p=live.create({mode,days:n,tms:maxes});
 for(let w=1;w<=p.weeks;w++){
  const a=live.prescribeWeek(p,w);
  assert.equal(a.audit.version,core.VERSION);
  assert.equal(a.sessions.length,live.template(p,w).length);
  assert.deepEqual(a.sessions[0],live.prescribe(p,w,a.sessions[0].id));
 }
 for(const weeks of [4,8,12]){
  const p2=preview.generate({discipline:mode,weeks,days:n,maxes,goals:Object.fromEntries(Object.entries(maxes).map(([k,v])=>[k,v+5]))});
  assert(p2.weeks.every(w=>w.coreAudit.version===core.VERSION));
 }
}
console.log('CORE shared engine checks passed');
