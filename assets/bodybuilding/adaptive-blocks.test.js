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

// Build 563: saved main lift is the qualifying exposure; optional assistance
// can be skipped without replaying the primary day. Workouts remain read-only.
{
 const q=M.create({periodisedVersion:1,methodologyVersion:2,lifts:M.LIFTS,days:4,oneRms:{'Back Squat':180,'Bench Press':160,Deadlift:215}});
 const full=record(q,1,'squat');
 const primary=full.exercises.find(e=>e.programmeLink.role==='primary');
 const missingAssistance=structuredClone(full);
 missingAssistance.exercises.pop();
 assert(missingAssistance.exercises.length<primary.programmeLink.expected.length);
 const primaryOnly={...full,exercises:[primary]};
 const original=JSON.stringify([q,missingAssistance,primaryOnly]);
 for(const session of [missingAssistance,primaryOnly]){
  const g=M.progress(q,[session]);assert.equal(g.completed,1);assert.equal(g.next.week,1);assert.equal(g.next.day.id,'bench');
  assert.equal(M.progress(q,[session,structuredClone(session)]).completed,1,'Duplicate saved session cannot double count');
 }
 assert.equal(JSON.stringify([q,missingAssistance,primaryOnly]),original);
 const incomplete=structuredClone(primaryOnly);incomplete.exercises[0].sets=incomplete.exercises[0].sets.slice(0,-1);
 assert.equal(M.progress(q,[incomplete]).completed,0,'Incomplete prescribed primary work must not advance');
 const warmupOnly=structuredClone(primaryOnly);warmupOnly.exercises[0].sets=warmupOnly.exercises[0].sets.filter(s=>s.type==='Warm-up');
 assert.equal(M.progress(q,[warmupOnly]).completed,0);
 const unchecked=structuredClone(primaryOnly);unchecked.exercises[0].sets.forEach(s=>s.done=false);
 assert.equal(M.progress(q,[unchecked]).completed,0);
 const foreign=structuredClone(primaryOnly);foreign.exercises[0].programmeLink.programmeId='different-cycle';
 assert.equal(M.progress(q,[foreign]).completed,0);
 const replaced=structuredClone(primaryOnly);replaced.exercises[0].name='Front Squat';
 assert.equal(M.progress(q,[replaced]).completed,0);
 const assistanceOnly={...full,exercises:full.exercises.filter(e=>e.programmeLink.role==='assistance')};
 assert.equal(M.progress(q,[assistanceOnly]).completed,0,'Assistance alone cannot complete the squat day');
 const support=M.template(q,1).find(d=>d.id.startsWith('support-'));
 const supportFull=record(q,1,support.id);
 const technique=supportFull.exercises.filter(e=>e.programmeLink.role==='secondary');
 const supportReduced={...supportFull,exercises:technique.length?technique:[supportFull.exercises[0]]};
 assert.equal(M.progress(q,[supportReduced]).completed,1,'Support day can omit optional accessories');
 const supportWarmup={...supportReduced,exercises:supportReduced.exercises.map(e=>({...e,sets:e.sets.map(s=>({...s,type:'Warm-up'}))}))};
 assert.equal(M.progress(q,[supportWarmup]).completed,0);
 for(const mode of ['powerlifting','powerbuilding']){
  const oldPlan=M.create({mode,days:4,tms}),oldLog=record(oldPlan,1,'bench');
  oldLog.exercises.pop();assert.equal(M.progress(oldPlan,[oldLog]).completed,0,'Unrelated legacy programme policy unchanged');
 }
}
console.log('Build 563 optional assistance and protected primary progression passed');

// Build 564: progressive accumulation after rounding, forward-only migration,
// and a bounded, genuinely logged assessment. No estimated max is logged.
{
 const q=M.create({periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,lifts:M.LIFTS,days:4,experience:'advanced',oneRms:{'Back Squat':185,'Bench Press':160,Deadlift:215}});
 const main=(p,w,l,h=[])=>M.prescribeWeek(p,w,h).sessions.flatMap(d=>d.exercises).find(e=>e.role==='primary'&&e.lift===l);
 const sets=e=>e.sets.filter(s=>s.type!=='Warm-up');
 const volume=e=>sets(e).reduce((v,s)=>v+s.weight*s.reps,0);
 const expected={'Back Squat':[[140,120,4],[145,125,4],[145,130,4]],'Bench Press':[[120,105,4],[125,110,4],[125,115,4]],Deadlift:[[160,140,3],[165,145,3],[170,155,3]]};
 for(const l of M.LIFTS)for(let w=1;w<=3;w++){
  const e=main(q,w,l),[t,b,n]=expected[l][w-1];
  assert.deepEqual(sets(e).map(s=>[s.weight,s.reps]),[[t,4],...Array.from({length:n},()=>[b,6])]);
  assert(e.prescribedKg<=q.oneRms[l]*.8);if(w>1)assert(volume(e)>volume(main(q,w-1,l)));
 }
 const light=M.create({periodisedVersion:1,methodologyVersion:2,lifts:['Bench Press'],days:3,oneRms:{'Bench Press':60}});
 assert(volume(main(light,3,'Bench Press'))>volume(main(light,2,'Bench Press')));
 assert(volume(main(light,2,'Bench Press'))>volume(main(light,1,'Bench Press')));
 const hard=record(q,2,'bench',[],ex=>{top(ex).rpe=10;top(ex).reps='2'});
 assert(sets(main(q,3,'Bench Press',[hard])).filter(s=>s.type==='Backdown Set').every(s=>s.reps<=5));
 const old={...q};delete old.phaseRevision;delete old.phaseRevisionFromWeek;
 const h=[record(old,1,'squat')],s={version:1,activeId:old.id,programmes:[old,p]},snapshot=JSON.stringify([s,h]);
 const upgraded=M.upgradePhasePlans(s,h,[]),updated=upgraded.programmes[0];
 assert.equal(updated.phaseRevisionFromWeek,2);assert.equal(upgraded.activeId,old.id);assert.equal(upgraded.programmes[1],p);
 assert.deepEqual(M.prescribeWeek(updated,1,h),M.prescribeWeek(old,1,h));
 assert.equal(main(old,3,'Bench Press').prescribedReps,3);assert.equal(main(updated,3,'Bench Press').prescribedReps,4);
 assert.equal(M.upgradePhasePlans(upgraded,h,[]),upgraded);
 const draft=M.upgradePhasePlans(s,h,[{system:'adaptive-block',programmeId:old.id,week:3}]).programmes[0];
 assert.equal(draft.phaseRevisionFromWeek,4);assert.deepEqual(sets(main(draft,3,'Bench Press')),sets(main(old,3,'Bench Press')));
 assert.equal(JSON.stringify([s,h]),snapshot);
 const assessment=(history=[])=>M.logger(q,M.prescribe(q,12,'bench',history))[0];
 const a=assessment(),open=a.sets.find(s=>s.sxAssessmentAttempt===1);
 assert.equal(open.weight,'145');assert.equal(open.done,false);assert.equal(M.assessmentConfig(a).maxLimit,0);
 assert.equal(M.assessmentNext(a).status,'wait');
 open.done=true;assert.equal(M.assessmentNext(a).status,'wait');
 open.rpe='6.5';let n=M.assessmentNext(a);assert.equal(n.status,'ready');assert.equal(n.weight,150);
 a.sets.push({weight:String(n.weight),reps:'1',rpe:'',type:'Top Set',done:false,sxAssessmentAttempt:n.attempt});
 assert.equal(M.assessmentNext(a).status,'wait');a.sets.at(-1).done=true;a.sets.at(-1).rpe='8';
 assert.equal(M.assessmentNext(a).status,'stop');
 const history=[record(q,9,'bench',[],ex=>{top(ex).weight='145';top(ex).rpe=7;}),record(q,10,'bench',[],ex=>{top(ex).weight='150';top(ex).rpe=7;})];
 const max=assessment(history),cfg=M.assessmentConfig(max);
 assert(cfg.maxLimit>=160&&cfg.maxLimit<=168);assert.equal(M.assessmentNext(max).maxMode,false);
 max.sxAssessmentMaxTest=true;const first=max.sets.find(s=>s.sxAssessmentAttempt===1);first.done=true;first.rpe='6.5';
 n=M.assessmentNext(max);assert(n.weight>Number(first.weight)&&n.weight<=cfg.maxLimit&&n.target===9);
 const fail=structuredClone(max);fail.sets.find(s=>s.sxAssessmentAttempt===1).failed=true;assert.equal(M.assessmentNext(fail).status,'stop');
 const warm=structuredClone(max);warm.sets[0].done=true;warm.sets[0].rpe=8;assert.equal(M.assessmentNext(warm).status,'stop');
 const manual=structuredClone(max);manual.sets.push({type:'Working Set',weight:'155',reps:1,done:false});assert.equal(M.assessmentNext(manual).status,'stop');
 const limited=assessment([record(q,10,'bench',[],ex=>{top(ex).rpe=10;})]);assert.equal(M.assessmentConfig(limited).maxLimit,0);assert.equal(M.assessmentNext(limited).status,'stop');
 assert.equal(M.assessmentConfig(assessment(history.slice(1))).maxLimit,0);
 const legacy=M.logger(old,M.prescribe(old,12,'bench'))[0];assert.equal(M.assessmentConfig(legacy),null);
}
console.log('Build 564 rounded accumulation, migration, assessment gates and legacy preservation passed');

// Build 570: extra reps at target effort are real performance evidence.
// The 85% confirmed-max accumulation cap is only reachable through earned
// reference progression; no baseline increase or broader back-down ceiling.
{
 const q=M.create({periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,lifts:M.LIFTS,days:4,oneRms:{'Back Squat':185,'Bench Press':160,Deadlift:215}});
 const lift='Bench Press',base=q.tms[lift],kg=(w,h=[],plan=q)=>M.prescribe(plan,w,'bench',h).exercises[0].prescribedKg;
 const actual=(w,h=[],extra=1,delta=0,loadDelta=0,plan=q)=>record(plan,w,'bench',h,ex=>{
  const a=top(ex),l=ex[0].programmeLink;
  a.reps=String(Number(l.prescribedReps)+extra);a.rpe=String(Number(l.targetRpe)+delta);a.weight=String(Number(l.prescribedKg)+loadDelta);
 });
 const old={...q};delete old.progressionPolicy;delete old.progressionPolicyFromWeek;
 assert.equal(kg(1),120);assert.equal(kg(2),125);assert.equal(kg(3),125);
 const one=actual(1),two=actual(2,[one]),both=[one,two],snapshot=JSON.stringify([q,both]);
 assert.equal(M.trainingMax(q,lift,[one],2).tm,base);
 assert.match(M.trainingMax(q,lift,[one],2).reason,/Positive extra-rep/);
 assert.equal(M.trainingMax(q,lift,both,3).tm,base+5);
 assert.equal(kg(3,both),130);
 assert.equal(M.trainingMax(old,lift,both,3).tm,base,'legacy policy retains same-RPE reference');
 assert.equal(M.trainingMax(q,lift,[one,structuredClone(one)],3).tm,base,'duplicates cannot earn a reference increase');
 assert.equal(M.trainingMax(q,lift,[one,actual(2,[one],1,.5)],3).tm,base,'extra effort is not extra capacity');
 assert.equal(M.trainingMax(q,lift,[one,actual(2,[one],1,0,-5)],3).tm,base,'lighter than prescribed is not qualifying evidence');
 assert.equal(M.trainingMax(q,lift,[one,actual(2,[one],0,0)],3).tm,base);
 assert.equal(M.trainingMax(q,lift,[one,actual(2,[one],0,2)],3).tm,base-5);
 const strong1=actual(1,[],2),strong2=actual(2,[strong1],2),strong=[strong1,strong2];
 assert.equal(M.trainingMax(q,lift,[strong1],2).tm,base+5);
 assert.equal(M.trainingMax(q,lift,strong,3).tm,base+10);
 assert.equal(kg(3,strong),135,'earned strength may access the expanded 85% cap');
 assert.equal(kg(3,strong,old),125,'earlier 80% cap is retained for old prescriptions');
 const back=M.prescribe(q,3,'bench',strong).exercises[0].sets.filter(s=>s.type==='Backdown Set');
 assert(back.every(s=>s.weight<=160*.725));assert.equal(back.length,4);
 const w3=actual(3),w5=actual(5,[w3]);
 assert.equal(M.trainingMax(q,lift,[w3,w5],6).tm,base+5,'carry evidence through scheduled recovery');
 const missed=actual(5,[one]);
 assert.equal(M.trainingMax(q,lift,[one,missed],6).tm,base,'a missed strength week breaks moderate evidence streak');
 const peak=actual(9,[],2,0);
 assert.equal(M.trainingMax(q,lift,[peak],10).tm,base,'peak does not award new training reference increases');
 const taper=actual(11,[],2,0);
 assert.equal(M.trainingMax(q,lift,[taper],12).tm,base);
 const lowerReadiness={...q,lowReadiness:true};
 assert(kg(3,strong,lowerReadiness)<=kg(3,[],lowerReadiness),'explicit reduced capacity does not apply earned upside');
 for(let w=1;w<=12;w++){
  const cap=[85,85,85,65,87.5,87.5,87.5,65,92.5,92.5,80,92.5][w-1];
  for(const l of M.LIFTS){
   const e=M.prescribeWeek(q,w,strong).sessions.flatMap(d=>d.exercises).find(e=>e.role==='primary'&&e.lift===l);
   assert(e.prescribedKg<=q.oneRms[l]*cap/100);assert.equal(e.prescribedKg%5,0);
  }
 }
 const s={version:1,activeId:old.id,programmes:[old,p]};
 const upgraded=M.upgradePhasePlans(s,[one],[]),active=upgraded.programmes[0];
 assert.equal(active.phaseRevisionFromWeek,1,'previous volume/assessment revision preserved');
 assert.equal(active.progressionPolicyFromWeek,2);
 assert.deepEqual(M.prescribeWeek(active,1,[one]),M.prescribeWeek(old,1,[one]));
 assert.equal(kg(3,both,active),130);
 assert.equal(M.upgradePhasePlans(upgraded,[one],[]),upgraded);
 const draft=M.upgradePhasePlans(s,both,[{system:'adaptive-block',programmeId:old.id,week:3}]).programmes[0];
 assert.equal(draft.progressionPolicyFromWeek,4);
 assert.deepEqual(M.prescribeWeek(draft,3,both),M.prescribeWeek(old,3,both));
 assert.equal(JSON.stringify([q,both]),snapshot);
 assert.equal(upgraded.programmes[1],p);
}
console.log('Build 570 earned same-RPE progression, phase caps, recovery, and historical/draft protection passed');
