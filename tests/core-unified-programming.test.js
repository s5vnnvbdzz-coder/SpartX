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
assert.equal(core.selectTechnique('Back Squat','hips-first').exercise,'Tempo Squat');
assert.equal(core.profile('Lat Pulldown').pattern,'verticalPull');
assert.equal(core.profile('Machine Chest Fly').pattern,'chestIsolation');
const plan=live.create({mode:'powerbuilding',days:4,tms:maxes,trainingDays:['Mon','Tue','Thu','Sat'],weakPoints:{'Back Squat':'hips-first'}});
assert.equal(plan.technique['Back Squat'],'Tempo Squat');
assert(live.prescribeWeek(plan,1).audit.scheduleKnown);
assert.throws(()=>live.create({mode:'powerbuilding',days:4,tms:maxes,trainingDays:['Mon','Tue']}));
const record=(p,w,day,hard=false)=>{
 const es=live.logger(p,live.prescribe(p,w,day));
 for(const e of es)for(const s of e.sets){s.done=true;s.rpe=e.programmeLink.targetRpe;s.weight=s.weight||'20';if(e.name==='Lateral Raise'&&s.type==='Working Set')s.rpe=hard?9.5:7;}
 return {date:new Date(Date.UTC(2026,0,w)).toISOString(),exercises:es};
};
// Compatibility tests for the earlier CORE v0.2 policy; new plans use AX's own volume rules.
plan.coreVersion=2;
const h=[record(plan,1,'upper',true),record(plan,2,'upper',true)];
const model=core.athleteModel([...h,h[0]],{programmeId:plan.id,beforeWeek:3});
assert.equal(model.byExercise.lateralraise.length,2);
const changed=live.prescribeWeek(plan,3,h);
assert(changed.changes.some(x=>x.name==='Lateral Raise'&&x.delta===-1));
assert.equal(live.prescribe(plan,3,'upper',h).exercises.find(e=>e.name==='Lateral Raise').sets.length,2);
const old={...plan};delete old.coreVersion;
assert.equal(live.prescribeWeek(old,3,h).changes.length,0);
assert.equal(live.prescribeWeek(plan,4,h).changes.length,0);
const testEx={name:'Lateral Raise',role:'assistance',sets:[{type:'Working Set'},{type:'Working Set'},{type:'Working Set'}]};
const stable=core.athleteModel([record(plan,1,'upper'),record(plan,2,'upper')],{programmeId:plan.id,beforeWeek:3});
const increase=core.volumeDecision(testEx,stable,{programmeId:plan.id,week:3,dayId:'upper',goal:'powerbuilding',experience:'intermediate',allowIncrease:true,weeklyExposure:3,maxSets:4});
assert.equal(increase.delta,1);
assert.equal(core.volumeDecision(testEx,stable,{programmeId:plan.id,week:3,dayId:'upper',goal:'powerbuilding',allowIncrease:true,weeklyExposure:3,lowReadiness:true}).delta,0);
const inherited=live.create({mode:'powerbuilding',days:4,tms:maxes,trainingDays:['Mon','Tue','Thu','Sat'],weakPoints:{'Back Squat':'hips-first'}});
assert.equal(inherited.coreVersion,4);
const w1=live.prescribeWeek(inherited,1),get=(w,id)=>live.prescribe(inherited,w,id);
const dead=get(1,'deadlift');
assert.deepEqual(dead.exercises.slice(1).map(e=>e.name),['Romanian Deadlift','Lat Pulldown','Seated Leg Curl']);
const rdl=dead.exercises[1];
assert.equal(rdl.sets.length,3);assert.equal(rdl.sets[0].weight,90);assert.equal(rdl.sets[0].reps,8);assert.equal(rdl.targetRpe,7);
assert.equal(live.logger(inherited,dead)[1].programmeLink.adaptive,false);
assert.equal(get(1,'bench').exercises[1].name,'Iso-Lateral Row');
assert.equal(w1.inherited.coverage.complete,true);
assert(get(1,'squat').exercises.some(e=>e.name==='Tempo Squat'));
assert(get(2,'squat').exercises.some(e=>e.name==='Pause Squat'));
assert(get(3,'squat').exercises.some(e=>e.name==='Bulgarian Split Squat'));
for(const id of ['bench','squat','deadlift'])assert(get(4,id).exercises.some(e=>e.deloadSupport&&e.targetRpe===6));
assert.deepEqual(w1.sessions.map(d=>d.id),['bench','squat','deadlift','upper']);
const excluded={...inherited,excluded:['cablecrossover']};
assert.equal(live.prescribeWeek(excluded,1).inherited.coverage.complete,false,'report real coverage after user exclusions');
const classicApi=globalThis.SXAscensionAdaptive;
assert.equal(typeof classicApi.coreSupportPlan,'function');
const base={goal:'powerlifting',days:4,week:1,effortWeek:1,tms:maxes,primaryCounts:{'Back Squat':4,'Bench Press':4,Deadlift:4}};
assert.deepEqual(core.inheritedSupport(base,[],{}),classicApi.coreSupportPlan(base,[],{}),'CORE calls the original planner directly');
console.log('CORE shared engine and AscensionX inheritance checks passed');
