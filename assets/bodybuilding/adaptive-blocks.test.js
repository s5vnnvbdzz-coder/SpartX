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

/* Build 555: neutral new setup, future-only athlete feedback, bounded
 * recovery signal, preserved existing phased/legacy programmes. */
{
 const q=M.create({periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,lifts:M.LIFTS,days:4,experience:'intermediate',oneRms:{'Back Squat':185,'Bench Press':160,Deadlift:215}});
 assert.deepEqual(q.trainingDays,[]);assert.equal(q.lowReadiness,false);
 assert.equal(M.recoveryFeedback(q,1,[]).limited,false);
 const sq=record(q,1,'squat',[],ex=>{top(ex).rpe='9.5'});
 const bp=record(q,1,'bench',[],ex=>{top(ex).rpe='9.5'});
 assert.equal(M.recoveryFeedback(q,2,[sq]).limited,false,'one hard lift is not whole-week readiness evidence');
 assert.equal(M.recoveryFeedback(q,2,[sq,structuredClone(sq)]).limited,false,'duplicate evidence is not two exposures');
 const repeated=[sq,bp],snapshot=JSON.stringify(repeated);
 assert.equal(M.recoveryFeedback(q,2,repeated).limited,true);
 assert.equal(M.recoveryFeedback(q,2,repeated).primaryLimited,false,'do not compound lift-specific TM response with global load reduction');
 assert.equal(M.recoveryFeedback(q,4,repeated).limited,false,'planned recovery preserved');
 assert.equal(M.recoveryFeedback(q,5,repeated).limited,false,'stale evidence expires');
 const existing={...q};delete existing.feedbackVersion;
 assert.equal(M.recoveryFeedback(existing,2,repeated).limited,false,'old plan not silently opted in');
 const adaptive=M.prescribeWeek(q,2,repeated).sessions.flatMap(d=>d.exercises);
 const unchanged=M.prescribeWeek(existing,2,repeated).sessions.flatMap(d=>d.exercises);
 assert(unchanged.some(e=>e.role==='assistance'&&e.name!=='Romanian Deadlift'&&e.targetRpe>7),'fixture contains eligible high-effort assistance');
 assert(adaptive.filter(e=>e.role==='assistance'&&e.name!=='Romanian Deadlift').every(e=>e.targetRpe<=7),'recovery flag must actually adjust eligible assistance effort');
 assert.deepEqual(adaptive.filter(e=>e.role==='primary').map(e=>e.sets),unchanged.filter(e=>e.role==='primary').map(e=>e.sets),'main lift loading not globally reduced twice');
 assert.deepEqual(adaptive.find(e=>e.name==='Romanian Deadlift').sets,unchanged.find(e=>e.name==='Romanian Deadlift').sets,'fixed RDL dose protected');
 const prior=JSON.stringify(q),oldPlan=M.prescribeWeek(q,1,repeated);
 const point=M.setFeedback(q,repeated,{lift:'Back Squat',ids:['hips-first']});
 assert.equal(point.week,2);assert.equal(JSON.stringify(q),prior);
 assert.deepEqual(M.weaknessesFor(point.plan,1),q.weakPoints);
 assert.deepEqual(M.weaknessesFor(point.plan,2)['Back Squat'],['hips-first']);
 assert.deepEqual(M.prescribeWeek(point.plan,1,repeated).sessions,oldPlan.sessions);
 assert.match(M.prescribe(point.plan,2,'squat',repeated).exercises[0].reason,/coordinated hip and chest rise/);
 const cleared=M.setFeedback(point.plan,repeated,{lift:'Back Squat',ids:[]});
 assert.deepEqual(M.weaknessesFor(cleared.plan,2)['Back Squat'],[]);
 assert.throws(()=>M.setFeedback(q,repeated,{lift:'Back Squat',ids:['invented']}),/recognised/);
 const reported=M.setFeedback(q,repeated,{capacity:'reduced'});
 assert.equal(M.recoveryFeedback(reported.plan,2,[]).primaryLimited,true);
 assert.equal(M.recoveryFeedback(reported.plan,3,[]).limited,false,'report applies to one future week');
 assert.equal(M.recoveryFeedback(reported.plan,1,[]).limited,false);
 assert(M.prescribeWeek(reported.plan,2,[]).sessions.flatMap(d=>d.exercises).filter(e=>e.role==='primary').every(e=>e.targetRpe<=7));
 assert.equal(JSON.stringify(repeated),snapshot,'no logger history writes');
}
console.log('Build 555 feedback, scope and recovery regression checks passed');

{
 const q=M.create({periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,lifts:M.LIFTS,days:4,oneRms:{'Back Squat':185,'Bench Press':160,Deadlift:215}});
 const initial={version:1,activeId:null,programmes:[p]},saved=M.addCycle(initial,q);
 assert.equal(saved.activeId,q.id);assert.equal(saved.programmes.length,2);
 assert.throws(()=>M.addCycle(saved,q),/already exists/);
 const input={lifts:['Back Squat','Bench Press'],days:3,experience:'advanced',oneRms:{'Back Squat':195,'Bench Press':160}};
 const unstarted=M.editCycle(q,input,[]);
 assert.equal(unstarted.week,1);assert.equal(unstarted.plan.id,q.id);assert.equal(unstarted.plan.createdAt,q.createdAt);
 assert.equal(unstarted.plan.tms['Back Squat'],175);
 assert.equal(unstarted.plan.tms['Bench Press'],q.tms['Bench Press']);
 const logged=[record(q,1,'squat')],snapshot=JSON.stringify(logged),oldPrescription=M.prescribeWeek(q,1,logged).sessions;
 const revised=M.editCycle(q,input,logged);
 assert.equal(revised.week,2);assert.equal(revised.plan.id,q.id);
 assert.deepEqual(M.prescribeWeek(revised.plan,1,logged).sessions,oldPrescription);
 assert.deepEqual(M.template(revised.plan,1),M.template(q,1));
 assert.equal(M.settingsAt(revised.plan,2).days,3);
 assert.equal(M.settingsAt(revised.plan,2).oneRms['Back Squat'],195);
 assert.equal(M.trainingMax(revised.plan,'Back Squat',logged,2).tm,175);
 assert.equal(M.progress(revised.plan,logged).completed,1);
 assert.equal(JSON.stringify(logged),snapshot);
 assert.throws(()=>M.editCycle(q,input,logged,[{programmeId:q.id}]),/active workout/);
 assert.throws(()=>M.deleteCycle(saved,q.id,[{programmeId:q.id}]),/active workout/);
 const duplicate={...q,id:'duplicate'},old={...saved,programmes:[...saved.programmes,duplicate]};
 assert.throws(()=>M.resumeCycle(old,duplicate.id),/Delete the current/);
 const cleaned=M.deleteCycle(old,duplicate.id);
 assert.equal(cleaned.activeId,q.id);assert.equal(cleaned.programmes.length,2);
 const deleted=M.deleteCycle(cleaned,q.id);
 assert.deepEqual(deleted.programmes,[p]);assert.equal(deleted.activeId,null);
 assert.equal(JSON.stringify(logged),snapshot);
}
console.log('Build 556 single-cycle management, revisions, preserved history and draft guards passed');
