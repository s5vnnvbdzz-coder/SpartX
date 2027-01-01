'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),window={};
for(const p of ['intelligence/athlete-observations.js','intelligence/athlete-intelligence-layer.js','assets/core/core-runtime-0.4.0.js','assets/bodybuilding/physique-programmes.js'])vm.runInNewContext(fs.readFileSync(path.join(root,p),'utf8'),{window});
const C=window.SXCore,P=C.powerProgramme,M=window.SXPhysiqueProgrammes,L=window.SXAthleteIntelligence;
const counts={configurations:0,valid:0,protected:0,logger:0};
const failures=[];
const levels=['beginner','intermediate','experienced','advanced'];
const exhaustive=process.argv.includes('--full');
for(const mode of ['aesthetic','hybrid'])for(const days of [3,4,5])for(const experience of levels)for(const mask of mode==='aesthetic'?[0]:exhaustive?Array.from({length:15},(_,i)=>i+1):[1,2,4,8,15]){
 counts.configurations++;
 const label=[mode,days,experience,mask].join('/');
 try{
  const lifts=Object.fromEntries(P.LIFTS.map((n,i)=>[n,{active:!!(mask&(1<<i)),max:[185,215,160,105][i]}]));
  const p=M.create({mode,days,experience,lifts});
  assert.equal(p.baseline.length,12*days);assert.equal(P.validatePlan(p.baseline,p.config,0).length,0);counts.valid++;
  const locked=P.clone(p.baseline[1]),regenerated=P.generate(P.clone(p.config),[],1,p.baseline,locked);
  assert.equal(JSON.stringify(regenerated[0]),JSON.stringify(p.baseline[0]));assert.equal(JSON.stringify(regenerated[1]),JSON.stringify(locked));counts.protected++;
  const day=M.prescribe(p,1,'day-1'),logger=M.logger(p,day);
  assert.equal(logger.length,day.exercises.length);
  for(let i=0;i<logger.length;i++)assert.equal(logger[i].sets.filter(s=>s.type==='Working Set').length,day.exercises[i].sets);
  counts.logger++;
 }catch(e){failures.push({case:label,error:e.message});}
}
// Real logger -> records -> shared learner round trip. Synthetic training, not a real athlete.
const p=M.create({mode:'aesthetic',days:3,experience:'intermediate',lifts:{}});
const make=(slot,anchor)=>{
 const day={slot,week:Math.floor(slot/3)+1,day:slot%3+1,id:'day-'+(slot%3+1),phase:'Development',recovery:false,exercises:[{name:'Dumbbell Curl',sets:anchor==null?3:2,reps:'10–15',targetReps:10,targetRpe:8,weight:40,compound:false,phase:'Hypertrophy',...(anchor==null?{}:{coreDecision:{kind:'recovery',anchor,reason:'synthetic recovery trial'}})}]};
 const date=new Date(Date.UTC(2026,0,slot+1)).toISOString();
 const exercises=M.logger(p,day).map(e=>({...e,sets:e.sets.map(s=>({...s,done:true,weight:40,reps:10,rpe:anchor==null?9.5:8}))}));
 return {id:'lab-'+slot,date,exercises};
};
const history=[make(0,null),make(3,0)],beforeMs=Date.UTC(2026,1,1);
const logs=[...M.records(p,history).values()];
assert.equal(logs[1].day,1);assert.equal(logs[1].exercises[0].coreDecision.anchor,0);
const original=JSON.stringify(history);
const snapshot=L.build({core:C,programmes:[{id:p.id,goal:'bodybuilding',logs}],sessions:history,beforeMs,goal:'bodybuilding'});
assert.equal(snapshot.outcomes.length,1);assert.equal(snapshot.outcomes[0].status,'favourable-effort-association');
assert.equal(snapshot.forecast.status,'insufficient-evidence');assert.equal(snapshot.shadowOnly,true);assert.equal(JSON.stringify(history),original);
assert.equal(L.build({core:C,programmes:[{id:p.id,goal:'bodybuilding',logs}],sessions:history,beforeMs:Date.UTC(2026,0,3),goal:'bodybuilding'}).outcomes.length,0);
assert.equal(L.build({core:C,programmes:[{id:p.id,goal:'bodybuilding',logs:[...logs,logs[0]]}],sessions:history,beforeMs,goal:'bodybuilding'}).outcomes.length,0);

// C.O.R.E. longitudinal learner — synthetic evidence; never changes prescriptions.
assert.equal(snapshot.learning.shadowOnly,true);
assert.equal(snapshot.learning.autoApply,false);
assert.equal(L.summary(snapshot).learning.name,'Cognitive Optimisation & Reasoning Engine');
const origin=Date.UTC(2026,0,1),dayMs=86400000,cutoff=origin+20*dayMs;
const rows=Array.from({length:6},(_,i)=>({programmeId:i<3?'cycle-a':'cycle-b',week:i%3+1,date:origin+i*dayMs,goal:'powerlifting',name:'Squat',equipment:'barbell-a',role:'primary',day:'squat',count:3,min:5,target:8,known:true,recovery:false,controlled:i>=3,hard:i<3,meanKg:100+i,meanReps:5,meanRpe:i>=3?8:9.5}));
const unchanged=JSON.stringify(rows);
const learned=L.learn(rows,cutoff);
assert.equal(learned.qualified,1);assert.equal(learned.findings[0].status,'improved-recent-control');
assert.equal(learned.findings[0].baselineControlledPct,0);assert.equal(learned.findings[0].recentControlledPct,100);
assert.equal(learned.findings[0].programmes,2);assert.equal(learned.autoApply,false);
assert.equal(JSON.stringify(rows),unchanged);
assert.equal(JSON.stringify(L.learn([...rows].reverse(),cutoff)),JSON.stringify(learned));
assert.equal(L.learn(rows,origin+5*dayMs).qualified,0);
assert.equal(L.learn(rows.map(x=>({...x,programmeId:'one',week:Math.round((x.date-origin)/dayMs)+1})),cutoff).qualified,0);
assert.equal(L.learn(rows.map(x=>({...x,equipment:''})),cutoff).qualified,0);
assert.equal(L.learn(rows.map((x,i)=>({...x,equipment:i<3?'a':'b'})),cutoff).qualified,0);
assert.equal(L.learn([...rows,rows[0]],cutoff).qualified,0);
assert.equal(L.learn(rows.map((x,i)=>({...x,recovery:i===5})),cutoff).qualified,0);
assert.equal(L.learn(rows.map((x,i)=>({...x,known:i!==5})),cutoff).qualified,0);
assert.equal(L.learn(rows.map((x,i)=>({...x,controlled:i<3,hard:i>=3})),cutoff).findings[0].status,'review-repeated-difficulty');
assert.throws(()=>L.learn(rows),/cutoff/);

const trendRows=rows.map((x,i)=>({...x,date:origin+i*4*dayMs,estimate:100+i}));
const trend=L.learn(trendRows,origin+30*dayMs).findings[0].strengthTrend;
assert.equal(trend.observations,6);assert.ok(trend.changePct>0);assert.equal(trend.descriptiveOnly,true);
assert.equal(L.learn(rows,cutoff).findings[0].strengthTrend,null);
// Predictive evidence is deterministic, chronological and equipment-specific.
const predRows=Array.from({length:9},(_,i)=>({...rows[i%6],programmeId:i<5?'a':'b',week:i<5?i+1:i-4,date:origin+i*7*dayMs,estimate:100+i,meanKg:90+i,meanRpe:8,controlled:true,hard:false}));
const predictCutoff=origin+65*dayMs,prior=JSON.stringify(predRows);
const pred=L.predictive(predRows,predictCutoff);
assert.equal(pred.strength.length,1);assert.equal(pred.strength[0].method,'bounded-trend');
assert.ok(pred.strength[0].low<=pred.strength[0].next&&pred.strength[0].high>=pred.strength[0].next);
assert.equal(JSON.stringify(predRows),prior);
assert.equal(JSON.stringify(L.predictive([...predRows].reverse(),predictCutoff)),JSON.stringify(pred));
assert.equal(L.predictive(predRows.map(x=>({...x,equipment:''})),predictCutoff).strength.length,0);
assert.equal(L.predictive(predRows,predRows[4].date).strength.length,0);
assert.equal(L.predictive(predRows.map(x=>({...x,estimate:100})),predictCutoff).strength[0].plateau,true);
assert.equal(L.predictive(predRows.map(x=>({...x,hard:true,controlled:false})),predictCutoff).fatigue[0].recentHard,3);
const eff=L.predictive(predRows.map(x=>({...x,role:'assistance'})),predictCutoff);
assert.equal(eff.effectiveness[0].status,'improving-at-comparable-effort');
assert.equal(eff.strength.length,0);
assert.equal(L.predictive(predRows.map(x=>({...x,role:'assistance',programmeId:'one',week:Math.round((x.date-origin)/dayMs)+1})),predictCutoff).effectiveness.length,0);
assert.throws(()=>L.predictive(predRows),/cutoff/);
const gaps=[0,1,5,6,10,11,15,16,20],recoveryRows=predRows.map((x,i)=>({...x,date:origin+gaps[i]*dayMs,meanKg:100,meanReps:5,hard:i%2===1,muscle:'Quads'}));
const recover=L.predictive(recoveryRows,origin+21*dayMs);
assert.equal(recover.recovery[0].shortPairs,4);assert.equal(recover.recovery[0].longPairs,4);
assert.equal(recover.recovery[0].shortHardPct,100);assert.equal(recover.recovery[0].longHardPct,0);
const hybrid=M.create({mode:'hybrid',days:3,experience:'intermediate',lifts:{'Bench Press':{active:true,max:160}}});
assert.equal(hybrid.config.corePolicyVersion,'1.0');assert.equal(P.validatePlan(M.plan(hybrid,[]),hybrid.config,0).length,0);
// Exercise the actual native recovery policy on a generated, valid HybridX
// week with two complete synthetic prior weeks of matched prescriptions.
let trial=null;
for(const days of [3,4,5]){
 if(trial)break;
 const hp=M.create({mode:'hybrid',days,experience:'advanced',lifts:{'Bench Press':{active:true,max:160}}});
 const upcoming=hp.baseline.filter(d=>d.week===3);
 for(const session of upcoming){
  if(trial)break;
  for(const e of session.exercises){
   if(e.compound||e.protectedPrescription||e.calibration||e.sets<3)continue;
   const logs=[1,2].flatMap(week=>upcoming.map(d=>({id:(week-1)*days+d.day-1,day:d.day,week,completedAt:new Date(origin+((week-1)*7+d.day)*dayMs).toISOString(),exercises:d.exercises.map(x=>({...P.clone(x),actual:Array.from({length:x.sets},()=>({weight:Number(x.weight)>0?Number(x.weight):40,reps:Number(x.targetReps)||parseInt(x.reps,10),rpe:d.day===session.day&&x.name===e.name?9.5:Math.min(8,Number(x.targetRpe)),done:true}))}))})));
   const next=P.clone(upcoming),before=JSON.stringify(upcoming),savedLogs=JSON.stringify(logs);
   const decision=P.phaseAdjustment(next,hp.config,logs,2*days,null,3);
   if(!decision.changes.length)continue;
   assert.equal(decision.action,'local-recovery');
   assert.equal(JSON.stringify(upcoming),before);assert.equal(JSON.stringify(logs),savedLogs);
   assert(decision.changes.length<=2);
   for(let i=0;i<next.length;i++)for(let j=0;j<next[i].exercises.length;j++){
    const old=upcoming[i].exercises[j],now=next[i].exercises[j];
    if(old.compound||old.protectedPrescription)assert.equal(JSON.stringify(now),JSON.stringify(old));
    if(JSON.stringify(old)!==JSON.stringify(now)){assert.equal(now.sets,old.sets-1);assert.equal(now.coreDecision.kind,'phase-recovery');assert.equal(now.weight,old.weight);assert.equal(now.targetRpe,old.targetRpe);}
   }
   const plan=hp.baseline.map(d=>next.find(x=>x.id===d.id)||d);
   assert.equal(P.validatePlan(plan,hp.config,0).length,0);
   for(const [history,start,locked] of [[logs.slice(1),2*days,null],[logs,2*days+1,null],[logs,2*days,upcoming[0]]]){
    const protectedWeek=P.clone(upcoming);
    assert.equal(P.phaseAdjustment(protectedWeek,hp.config,history,start,locked,3).changes.length,0);
    assert.equal(JSON.stringify(protectedWeek),before);
   }
   // The standard generator must preserve completed and explicitly locked slots.
   const lock=P.clone(hp.baseline[2*days]);
   const regenerated=P.generate(P.clone(hp.config),logs,2*days,hp.baseline,lock);
   assert.equal(JSON.stringify(regenerated.slice(0,2*days)),JSON.stringify(hp.baseline.slice(0,2*days)));
   assert.equal(JSON.stringify(regenerated[2*days]),JSON.stringify(lock));
   trial={exercise:e.name,days,changes:decision.changes.length};break;
  }
 }
}
assert.ok(trial,'At least one generated HybridX configuration must apply native bounded assistance recovery');
console.log('Native HybridX recovery and protected slots:',JSON.stringify(trial));
// Verify root and Intelligence entry points are version-aligned.
const rootHtml=fs.readFileSync(path.join(root,'index.html'),'utf8'),intelHtml=fs.readFileSync(path.join(root,'intelligence/index.html'),'utf8'),worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const releaseBuild=Number(rootHtml.match(/const BUILD=(\d+);/)?.[1]);
assert(Number.isInteger(releaseBuild)&&releaseBuild>=537);
// Registration uses a single-quoted URL; check the actual register call and cache declaration.
assert.equal(Number(rootHtml.match(/navigator\.serviceWorker\.register\(\s*['"]\.\/sw\.js\?v=(\d+)['"]/)?.[1]),releaseBuild);
assert.equal(Number(worker.match(/const CACHE\s*=\s*['"]spartanx-v(\d+)['"]/)?.[1]),releaseBuild);
// Build 573 shares the deviation evidence reader across both entry points and
// updates the Intelligence app. Keep exact cache assertions for changed and
// unchanged scripts; the older engine/live assets are intentionally untouched.
for(const h of [rootHtml,intelHtml]){
 assert(h.includes('session-deviation.js?v=573'));
 assert(h.includes('athlete-observations.js?v=573'));
 assert(h.includes('athlete-intelligence-layer.js?v=573'));
}
assert(intelHtml.includes('app.js?v=573'));
for(const asset of ['engine','live'])assert(intelHtml.includes(asset+'.js?v=569'));
assert(rootHtml.includes('adaptive-blocks.js?v=573'));
assert(rootHtml.includes('adaptive-blocks-ui.js?v=573'));
assert(rootHtml.includes('adaptive-blocks.css?v=572'));
assert(intelHtml.includes('bridge.js?v=536'));
assert(intelHtml.includes('powerlifting-obsidian.css?v=549'));
for(const h of [rootHtml,intelHtml])assert(h.includes('goal-intelligence.js?v=542'));
assert(rootHtml.includes('quick-access.js?v=542'));
// Goal bridge: explicit saved goal, correct lift alias, read-only programme,
 // conservative rounding and immutable native prescriptions.
const G=require('../assets/core/goal-intelligence.js');
const fixture={'sx_intelligence_linked_goals_v1':JSON.stringify({Squat:200,'Deadlift':240,'Bench Press':160}),'ascensionx_strength_v1':JSON.stringify({cycle:{created:'2026-11-01T00:00:00Z',exercises:['Deadlift','Back Squat']},profile:{max:{Deadlift:215,'Back Squat':185}}})};
const storage={getItem:k=>fixture[k]||null,setItem(){throw Error('Goal preview must not write');}};
const native={exercise:'Deadlift',week:2,tm:205,targetRpe:7,sets:[{weight:160,reps:5},{weight:150,reps:5}]},unchangedNative=JSON.stringify(native);
const goal=G.fromStorage('Deadlift',storage,native);
assert.equal(goal.current,215);assert.equal(goal.goal,240);assert.equal(goal.gap,25);assert.equal(goal.autoApply,false);
assert.equal(JSON.stringify(goal.session.sets),JSON.stringify(native.sets));assert.equal(JSON.stringify(native),unchangedNative);
assert.equal(G.fromStorage('Squat',storage).current,185);assert.equal(G.fromStorage('Bench Press',storage).current,null);
assert.equal(G.fromStorage('Overhead Press',storage),null);
assert.equal(G.equivalent(215,1,10),215);assert.equal(G.equivalent(215,5,8),170);
assert.equal(G.equivalent(215,5,11),null);assert.equal(G.equivalent(215,9,8),null);
assert.equal(G.preview({lift:'Deadlift',goal:200,current:215}).status,'target-met-or-below-baseline');
assert.equal(G.preview({lift:'Deadlift',goal:-1,current:215}),null);
assert.equal(G.preview({lift:'Deadlift',goal:240,current:215,workout:{...native,week:6}}).session.recovery,true);

 // Goal-aware shadow candidate. Never mutates a prescription or the saved history.
const shadowId='2026-11-01T00:00:00Z';
const shadowWorkout={exercise:'Back Squat',cycleId:shadowId,week:3,tm:175,targetRpe:8,sets:[{weight:120,reps:4},{weight:110,reps:4}]};
const shadowSession=(w,rpe=6.5)=>({id:'shadow-'+w,date:'2026-11-'+String(1+7*w).padStart(2,'0')+'T12:00:00Z',exercises:[{name:'Back Squat',ascensionLink:{cycleId:shadowId,lift:'Back Squat',week:w,targetRpe:8,plannedSets:[{weight:120,reps:4},{weight:110,reps:4}]},sets:[{type:'Warm-up',weight:60,reps:6,done:true},{type:'Working Set',weight:120,reps:4,rpe,done:true},{type:'Working Set',weight:110,reps:4,rpe,done:true}]}]});
const shadowLogs=[shadowSession(1),shadowSession(2)],shadowBefore=JSON.stringify([shadowWorkout,shadowLogs]);
const shadowArgs={lift:'Back Squat',goal:200,current:185,workout:shadowWorkout,sessions:shadowLogs,step:5,readiness:'good'};
const shadowDecision=G.assessNext(shadowArgs);
assert.equal(shadowDecision.status,'candidate-increase');
assert.equal(shadowDecision.candidate[0].weight,125);
assert.deepEqual(shadowDecision.candidate[1],shadowWorkout.sets[1]);
assert.equal(shadowDecision.autoApply,false);assert.equal(shadowDecision.shadowOnly,true);
assert.equal(JSON.stringify([shadowWorkout,shadowLogs]),shadowBefore);
assert.equal(G.assessNext({...shadowArgs,readiness:'unknown'}).status,'readiness-review');
assert.equal(G.assessNext({...shadowArgs,readiness:'poor'}).status,'hold-review');
assert.equal(G.assessNext({...shadowArgs,sessions:[shadowSession(1),shadowSession(2,9.5)]}).status,'hold-review');
assert.equal(G.assessNext({...shadowArgs,sessions:[shadowSession(2)]}).status,'insufficient-evidence');
assert.equal(G.assessNext({...shadowArgs,sessions:[...shadowLogs,shadowSession(2)]}).status,'insufficient-evidence');
assert.equal(G.assessNext({...shadowArgs,goal:185}).status,'goal-review');
assert.equal(G.assessNext({...shadowArgs,workout:{...shadowWorkout,week:6}}).status,'protected-recovery');
assert.equal(G.assessNext({...shadowArgs,workout:{...shadowWorkout,recoveryBridge:{adjustedTop:120}}}).status,'protected-recovery');
assert.equal(G.assessNext({...shadowArgs,goal:1000}).candidate[0].weight,shadowDecision.candidate[0].weight);
assert.equal(G.assessNext({...shadowArgs,workout:{...shadowWorkout,sets:[{weight:150,reps:4},{weight:110,reps:4}]}}).status,'capacity-hold');
assert.equal(G.observations(shadowLogs,{lift:'Back Squat',cycleId:'2026-10-01T00:00:00Z',week:3}).length,0);
const shadowBad=shadowSession(2);shadowBad.exercises[0].sets[1].rpe='';
assert.equal(G.assessNext({...shadowArgs,sessions:[shadowSession(1),shadowBad]}).status,'insufficient-evidence');
const shadowIncomplete=shadowSession(2);shadowIncomplete.exercises[0].sets[1].done=false;
assert.equal(G.assessNext({...shadowArgs,sessions:[shadowSession(1),shadowIncomplete]}).status,'insufficient-evidence');
console.log('Goal-aware shadow decision and history safeguards passed.');

const reviewedBase={...shadowWorkout,source:'AscensionX',warmupStep:5,warmupOneRM:185,warmupSets:[{weight:60,reps:5}]};
const reviewStore={'sx_intelligence_linked_goals_v1':JSON.stringify({Squat:200}),'ascensionx_strength_v1':JSON.stringify({cycle:{created:shadowId,exercises:['Back Squat'],weeks:{'Back Squat':3}},profile:{max:{'Back Squat':185},rounding:5}}),'spartx_db':JSON.stringify({sessions:shadowLogs})};
const reviewStorage={getItem:k=>reviewStore[k]||null,setItem(){throw Error('Must not write training history');}};
const warmupPlan=(lift,week,top)=>[{weight:60,reps:5},{weight:top-10,reps:1}];
const reviewOptions={ready:true,warmupPlan};
assert.equal(G.reviewedPrescription('Back Squat',reviewStorage,reviewedBase,{...reviewOptions,ready:false}),null);
const reviewed=G.reviewedPrescription('Back Squat',reviewStorage,reviewedBase,reviewOptions);
assert(reviewed);assert.equal(reviewed.sets[0].weight,125);assert.equal(reviewed.sets[0].reps,4);
assert.deepEqual(reviewed.sets.slice(1),reviewedBase.sets.slice(1));assert.equal(reviewed.targetRpe,8);
assert.equal(reviewed.tm,175);assert.equal(reviewed.warmupSets.at(-1).weight,115);
assert.equal(reviewed.goalAdaptation.readinessConfirmed,true);
assert(G.sameReviewedPrescription(reviewed,G.reviewedPrescription('Back Squat',reviewStorage,reviewedBase,reviewOptions)));
assert(!G.sameReviewedPrescription(reviewed,{...reviewed,sets:[{weight:130,reps:4},reviewed.sets[1]]}));
assert.equal(G.reviewedPrescription('Back Squat',reviewStorage,{...reviewedBase,week:4},reviewOptions),null);
assert.equal(G.reviewedPrescription('Back Squat',reviewStorage,{...reviewedBase,cycleId:'2026-10-01T00:00:00Z'},reviewOptions),null);
assert.equal(G.reviewedPrescription('Back Squat',reviewStorage,reviewedBase,{ready:true,warmupPlan:()=>[{weight:125,reps:1}]}),null);
const reviewedLog=shadowSession(3);reviewedLog.exercises[0].ascensionLink.plannedSets=reviewed.sets;reviewedLog.exercises[0].ascensionLink.goalAdaptation=reviewed.goalAdaptation;reviewedLog.exercises[0].sets[1].weight=125;reviewedLog.exercises[0].sets[2].type='B';
assert.equal(G.observations([...shadowLogs,reviewedLog],{lift:'Back Squat',cycleId:shadowId,week:4}).at(-1).reviewedOutcome,'target-met-at-intended-effort');
assert.equal(JSON.stringify([shadowWorkout,shadowLogs]),shadowBefore);
{
const autoStore={...reviewStore};
const autoStorage={getItem:k=>autoStore[k]||null,setItem:(k,v)=>{autoStore[k]=v;}};
assert.equal(G.autonomousEnabled(autoStorage,shadowId),false);
assert.equal(G.autonomousPrescription('Back Squat',autoStorage,reviewedBase,reviewOptions),null);
assert(G.setAutonomous(autoStorage,shadowId,true));
assert.equal(G.autonomousEnabled(autoStorage,'2026-10-01T00:00:00Z'),false);
assert.equal(G.autonomousDecision('Back Squat',autoStorage,reviewedBase).status,'readiness-review');
assert.equal(G.autonomousPrescription('Back Squat',autoStorage,reviewedBase,{...reviewOptions,ready:false}),null);
const automatic=G.autonomousPrescription('Back Squat',autoStorage,reviewedBase,reviewOptions);
assert.equal(automatic.sets[0].weight,125);
assert.equal(automatic.goalAdaptation.kind,'autonomous-top-increase');
assert.deepEqual(automatic.sets.slice(1),reviewedBase.sets.slice(1));
assert.deepEqual(G.revalidatePrescription('Back Squat',autoStorage,reviewedBase,automatic,warmupPlan),automatic);
assert.equal(G.revalidatePrescription('Back Squat',autoStorage,reviewedBase,{...automatic,sets:[{weight:130,reps:4},automatic.sets[1]]},warmupPlan),null);
assert(G.setAutonomous(autoStorage,shadowId,false));
assert.equal(G.revalidatePrescription('Back Squat',autoStorage,reviewedBase,automatic,warmupPlan),null);
assert(G.setAutonomous(autoStorage,shadowId,true));
autoStore.spartx_db=JSON.stringify({sessions:[shadowSession(1,9.5),shadowSession(2,9.5)]});
const recovery=G.autonomousPrescription('Back Squat',autoStorage,reviewedBase,{ready:false,warmupPlan});
assert.equal(recovery.goalAdaptation.kind,'autonomous-phase-recovery');
assert.deepEqual(recovery.sets,[{weight:115,reps:3},{weight:105,reps:3}]);
assert.equal(recovery.tm,reviewedBase.tm);
assert.equal(recovery.targetRpe,reviewedBase.targetRpe);
assert.deepEqual(G.revalidatePrescription('Back Squat',autoStorage,reviewedBase,recovery,warmupPlan),recovery);
const oldSessions=['2026-09-01','2026-10-01'].flatMap(d=>[3,4].map(w=>{
 const s=shadowSession(w,9.5);s.id=d+'-'+w;s.date=d.slice(0,8)+String(1+7*w).padStart(2,'0')+'T12:00:00Z';
 s.exercises[0].ascensionLink.cycleId=d+'T00:00:00Z';return s;
}));
const prior=G.crossCycle([...oldSessions,...shadowLogs],{lift:'Back Squat',cycleId:shadowId,week:3});
assert.equal(prior.cycles,2);assert.equal(prior.exposures,4);assert.equal(prior.status,'repeated-phase-difficulty');
assert.equal(G.crossCycle([...oldSessions,oldSessions[0]],{lift:'Back Squat',cycleId:shadowId,week:3}).exposures,3);
autoStore.spartx_db=JSON.stringify({sessions:[...oldSessions,...shadowLogs]});
assert.equal(G.autonomousDecision('Back Squat',autoStorage,reviewedBase,'good').status,'cross-cycle-hold');
assert.equal(G.autonomousPrescription('Back Squat',autoStorage,reviewedBase,reviewOptions),null);
autoStore.spartx_db=JSON.stringify({sessions:[...oldSessions,shadowSession(1),shadowSession(2,9.5)]});
assert.equal(G.autonomousDecision('Back Squat',autoStorage,reviewedBase).status,'phase-recovery');
const peakState=JSON.parse(autoStore.ascensionx_strength_v1);peakState.cycle.weeks['Back Squat']=5;autoStore.ascensionx_strength_v1=JSON.stringify(peakState);
assert.equal(G.autonomousPrescription('Back Squat',autoStorage,{...reviewedBase,week:5},reviewOptions),null);
assert.equal(JSON.stringify([shadowWorkout,shadowLogs]),shadowBefore);
// Verify a real classic week-three prescription, not the synthetic two-row
// test fixture used above. The same validator is used by both completion paths.
const rt={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/ascension/workout-prescription.js'),'utf8'),{window:rt});
const P=rt.SXAscensionPrescription;
const realState=JSON.parse(reviewStore.ascensionx_strength_v1);realState.cycle.trainingMaxes={'Back Squat':175};realState.logs=[];
autoStore.ascensionx_strength_v1=JSON.stringify(realState);
autoStore.spartx_db=JSON.stringify({sessions:[shadowSession(1,9.5),shadowSession(2,9.5)]});
const realBase=P.build(realState,'Back Squat',autoStorage);
const reduced=G.autonomousPrescription('Back Squat',autoStorage,realBase,{ready:false,warmupPlan:P.warmupPlan});
assert(reduced);assert.equal(reduced.sets.length,realBase.sets.length-1);
assert.equal(reduced.sets[0].reps,realBase.sets[0].reps-1);
const link={cycleId:shadowId,lift:'Back Squat',week:3,importedTm:reduced.tm,plannedSets:reduced.sets,goalAdaptation:reduced.goalAdaptation};
assert(P.recoveryStructure(link,P.PLAN[2]));
assert.equal(P.recoveryStructure({...link,plannedSets:link.plannedSets.slice(1)},P.PLAN[2]),null);
const complete={id:'recovery3',date:'2026-11-23T12:00:00Z',exercises:[{name:'Back Squat',ascensionLink:link,sets:reduced.sets.map(x=>({...x,type:'Working Set',done:true,rpe:7}))}]};
const evidenceStore={getItem:k=>k==='spartx_db'?JSON.stringify({sessions:[complete]}):null};
const recoveredState=P.reconcileSavedSpartanSessions(realState,evidenceStore);
assert.equal(recoveredState.cycle.weeks['Back Squat'],4);
assert.equal(recoveredState.logs[0].setsComplete,true);
const partial=JSON.parse(JSON.stringify(complete));partial.exercises[0].sets.pop();
assert.equal(P.reconcileSavedSpartanSessions(realState,{getItem:k=>k==='spartx_db'?JSON.stringify({sessions:[partial]}):null}).cycle.weeks['Back Squat'],3);
assert.equal(realState.cycle.weeks['Back Squat'],3);
console.log('PASS autonomous rep/set restructuring and durable cycle advancement; reject incomplete and malformed structures.');
console.log('Autonomous consent, progression, phase recovery, cross-cycle learning and stale-payload checks passed.');
}


console.log('Reviewed goal prescription, provenance and outcome feedback safeguards passed.');


// Machine hip abduction/adduction: catalogue, alias and shared anatomy
// agree across workout logging and CORE. Do not alter programme selection.
const hipLibrary=require('../intelligence/muscle-library.js'),hipCORE=require('../assets/core/exercise-intelligence.js');
for(const [name,alias,region,pattern] of [
 ['Machine Hip Abduction','seated hip abduction','glutes','hip-abduction'],
 ['Machine Hip Adduction','seated hip adduction','adductors','hip-adduction']
]){
 const catalogue=rootHtml.match(/const exerciseNames=\[([\s\S]*?)\]/)?.[1]||'';
 const legs=rootHtml.match(/'Legs':\[([^\]]+)\]/)?.[1]||'';
 for(const list of [catalogue,legs])assert.equal(list.split("'"+name+"'").length-1,1,'Listed once in catalogue and Legs');
 assert.deepEqual(hipLibrary.muscles(name).primary,[region]);
 assert.deepEqual(hipLibrary.muscles(alias).primary,[region]);
 assert.equal(hipCORE.get(name).pattern,pattern);
 assert.equal(hipCORE.get(alias).name,name);
 assert.equal(hipCORE.get(name).equipment,'machine');
 const exp=hipLibrary.exposure([{exercises:[{name,sets:[{done:true,type:'Working Set'},{done:true,type:'Working Set'},{done:true,type:'Warm-up'},{done:false,type:'Working Set'}]}]}]);
 assert.equal(exp.rows.length,1);assert.equal(exp.rows[0].sets,2);assert.equal(exp.rows[0].primary,2);assert.equal(exp.unknown.length,0);
}
assert(rootHtml.includes('muscle-library.js?v=553')&&intelHtml.includes('muscle-library.js?v=553'));
{
 const name='Iso-Lateral Pulldown';
 const catalogue=rootHtml.match(/const exerciseNames=\[([\s\S]*?)\]/)?.[1]||'';
 const back=rootHtml.match(/'Back':\[([^\]]+)\]/)?.[1]||'';
 for(const list of [catalogue,back])assert.equal(list.split("'"+name+"'").length-1,1);
 for(const alias of [name,'iso lat pull down','Hammer Strength Iso-Lateral Pulldown','Hammer Strength Iso-Lateral Front Pulldown']){
  assert.equal(hipCORE.get(alias).name,name);
  assert.deepEqual(hipLibrary.muscles(alias).primary,['lats']);
 }
 assert.equal(hipCORE.get(name).pattern,'vertical-pull');
 assert.equal(hipCORE.get(name).equipment,'machine');
 assert.equal(hipCORE.get('Iso-Lateral Row').pattern,'row');
 assert(hipLibrary.muscles(name).secondary.includes('biceps'));
 assert(hipLibrary.muscles(name).secondary.includes('forearms'));
 for(const from of ['Lat Pulldown','Neutral-Grip Lat Pulldown'])assert.equal(hipCORE.complementaryVariant(from,name).independentProgression,true);
 const exp=hipLibrary.exposure([{exercises:[{name,sets:[{done:true,type:'Working Set'},{done:true,type:'Warm-up'},{done:false,type:'Working Set'}]}]}]);
 assert.equal(exp.unknown.length,0);
 assert.equal(exp.rows.find(x=>x.muscle==='lats'||x.id==='lats'||x.key==='lats')?.primary??exp.rows.find(x=>x.primary===1)?.primary,1);
}
console.log('PASS iso-lateral pulldown catalogue, aliases, separate progression and shared muscle mapping.');
// Kettlebells: distinct catalogue, muscle exposure and CORE technique classification.
{
 const catalogue=rootHtml.match(/const exerciseNames=\[([\s\S]*?)\]/)?.[1]||'';
 const kb=rootHtml.match(/'Kettlebells':\[([^\]]+)\]/)?.[1]||'';
 for(const [name,category,pattern,primary] of [["Kettlebell Counterbalance Squat","Legs","squat",["quads","glutes"]],["Kettlebell Goblet Squat","Legs","squat",["quads","glutes"]],["Kettlebell Front Squat","Legs","squat",["quads","glutes"]],["Kettlebell Reverse Lunge","Legs","single-leg",["quads","glutes"]],["Kettlebell Deadlift","Legs","hinge",["glutes","hamstrings","quads"]],["Kettlebell Romanian Deadlift","Legs","hinge",["hamstrings","glutes"]],["Kettlebell Single-Leg Romanian Deadlift","Legs","hinge",["hamstrings","glutes"]],["Kettlebell Swing","Legs","hinge",["glutes","hamstrings"]],["Kettlebell Single-Arm Row","Back","row",["lats","upper_back"]],["Kettlebell Single-Arm Floor Press","Chest","horizontal-press",["chest","triceps"]],["Kettlebell Single-Arm Overhead Press","Shoulders","vertical-press",["shoulders","triceps"]],["Kettlebell Single-Arm Clean","Legs","hinge",["glutes","hamstrings"]]]){
  const group=rootHtml.match(new RegExp("'"+category+"':\\[([^\\]]+)\\]"))?.[1]||'';
  for(const list of [catalogue,kb,group])assert.equal(list.split("'"+name+"'").length-1,1,name);
  assert.equal(hipCORE.get(name).equipment,'kettlebell');
  assert.equal(hipCORE.get(name).pattern,pattern);
  assert.deepEqual(hipLibrary.muscles(name).primary,primary);
  assert.equal(hipCORE.get('KB '+name.slice(11)).name,name);
 }
 const name='Kettlebell Counterbalance Squat';
 assert.equal(hipCORE.get('counterbalance squat').name,name);
 assert.equal(hipCORE.get('extended arm kettlebell squat').name,name);
 assert.equal(hipCORE.get(name).trainingRole,'technique');
 assert.equal(hipCORE.get(name).hypertrophySuitability,1);
 assert(hipLibrary.muscles(name).stabilising.includes('core'));
 assert.equal(hipCORE.complementaryVariant('Back Squat',name),null);
 const exp=hipLibrary.exposure([{exercises:[{name,sets:[{done:true,type:'Warm-up'}]}]}]);
 assert.equal(exp.rows.length,0);
}
{
 const name='Incline Dumbbell Curl';
 const catalogue=rootHtml.match(/const exerciseNames=\[([\s\S]*?)\]/)?.[1]||'';
 const arms=rootHtml.match(/'Arms':\[([^\]]+)\]/)?.[1]||'';
 for(const list of [catalogue,arms])assert.equal(list.split("'"+name+"'").length-1,1);
 for(const alias of [name,'incline db curl','incline db curls','incline dumbbell curls','seated incline dumbbell curl']){
  assert.equal(hipCORE.get(alias).name,name);
  assert.deepEqual(hipLibrary.muscles(alias).primary,['biceps']);
 }
 assert.equal(hipCORE.get(name).equipment,'dumbbell');
 assert.equal(hipCORE.get(name).pattern,'elbow-flexion');
 assert.notEqual(hipCORE.get(name).name,hipCORE.get('Dumbbell Curl').name);
 assert(hipLibrary.muscles(name).secondary.includes('forearms'));
 const exp=hipLibrary.exposure([{exercises:[{name,sets:[{done:true,type:'Working Set'},{done:true,type:'Warm-up'},{done:false,type:'Working Set'}]}]}]);
 assert.equal(exp.unknown.length,0);
 assert(exp.rows.some(x=>x.primary===1));
}
// Independent shoulder press catalogue, aliases and exposure.
{
 const name='Iso-Lateral Shoulder Press';
 const catalogue=rootHtml.match(/const exerciseNames=\[([\s\S]*?)\]/)?.[1]||'';
 const shoulders=rootHtml.match(/'Shoulders':\[([^\]]+)\]/)?.[1]||'';
 for(const list of [catalogue,shoulders])assert.equal(list.split("'"+name+"'").length-1,1);
 for(const alias of [name,'iso lat shoulder press','isolateral shoulder press','Hammer Strength Iso-Lateral Shoulder Press','Hammer Strength shoulder press','plate-loaded iso-lateral shoulder press']){
  assert.equal(hipCORE.get(alias).name,name);
  assert.deepEqual(hipLibrary.muscles(alias).primary,['shoulders']);
  assert(hipLibrary.muscles(alias).secondary.includes('triceps'));
 }
 assert.equal(hipCORE.get(name).equipment,'machine');
 assert.equal(hipCORE.get(name).pattern,'vertical-press');
 assert.notEqual(hipCORE.get(name).name,hipCORE.get('Machine Shoulder Press').name);
 assert.notEqual(hipCORE.get(name).name,hipCORE.get('Overhead Press').name);
 assert.equal(hipCORE.complementaryVariant('Machine Shoulder Press',name).independentProgression,true);
 const exp=hipLibrary.exposure([{exercises:[{name,sets:[{done:true,type:'Working Set'},{done:true,type:'Warm-up'},{done:false,type:'Working Set'}]}]}]);
 assert.equal(exp.unknown.length,0);
 assert(exp.rows.some(x=>x.primary===1));
}
console.log('PASS: Iso-Lateral Shoulder Press catalogue, aliases, anatomy and independent progression.');
const report={version:1,synthetic:true,counts,failures,roundTrip:'passed',cognitiveLearning:'passed',benchmark:{score:null,status:'not-assessed',reason:'Scenario checks do not measure real-world coaching efficacy, forecasting accuracy or all methodology paths.'}};
console.log(JSON.stringify(report,null,2));
if(failures.length)process.exitCode=1;



/* Phase-aware AscensionX Periodised regression: actual live generator + CORE bundle. */
(function phaseAwarePeriodisedRegression(){
 const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const context={console};context.window=context;context.globalThis=context;vm.createContext(context);
 for(const file of ['assets/core/core-runtime-0.4.0.js','assets/bodybuilding/adaptive-blocks.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
 const M=context.SXAdaptiveBlocks,max={'Back Squat':185,'Bench Press':160,'Deadlift':215,'Overhead Press':105};
 const input={periodisedVersion:1,methodologyVersion:2,lifts:M.LIFTS,oneRms:max,days:5,experience:'advanced',trainingDays:['Mon','Tue','Thu','Fri','Sat']};
 const p=M.create(input),phases=['Accumulation','Accumulation','Accumulation','Deload','Intensification','Intensification','Intensification','Recovery','Peak preparation','Peak preparation','Taper','Assessment'];
 const tops=[4,4,4,5,3,3,2,3,2,1,1,1],backs=[4,4,4,2,4,3,3,1,2,2,1,0],br=[6,6,6,5,4,3,3,3,3,2,2,0],caps=[80,80,80,65,87.5,87.5,87.5,65,92.5,92.5,80,92.5];
 const getPrimary=(plan,w,lift,h=[])=>M.prescribeWeek(plan,w,h).sessions.flatMap(d=>d.exercises).find(e=>e.role==='primary'&&e.lift===lift);
 for(let w=1;w<=12;w++){
  const week=M.prescribeWeek(p,w,[]);assert.equal(M.phaseFor(p,w),phases[w-1]);
  assert.equal(week.sessions.length,[4,8,11,12].includes(w)?3:5);
  for(const lift of M.LIFTS){
   const ex=week.sessions.flatMap(d=>d.exercises).find(e=>e.role==='primary'&&e.lift===lift);assert(ex);
   const top=ex.sets.find(z=>z.type==='Top Set'),back=ex.sets.filter(z=>z.type==='Backdown Set');
   assert.equal(top.reps,tops[w-1]);assert.equal(back.length,backs[w-1]-(lift==='Deadlift'&&[1,2,3,5].includes(w)?1:0));
   assert(back.every(x=>x.reps===br[w-1]&&x.weight<=top.weight&&x.weight%5===0));
   assert(top.weight/max[lift]*100<=caps[w-1]+1e-8);assert.equal(top.weight%5,0);
  }
 }
 assert.equal(getPrimary(p,3,'Back Squat').prescribedKg,145);
 assert.throws(()=>M.create({...input,oneRms:{}}),/1RM/);
 const week=M.prescribeWeek(p,1,[]),day=week.sessions.find(d=>d.id==='squat'),logger=M.logger(p,day);
 assert(logger.every(e=>e.programmeLink.programmeId===p.id&&e.sets.every(z=>z.done===false)));
 const logged={date:'2026-12-21',exercises:logger.map(e=>({...e,sets:e.sets.map(z=>({...z,done:true,weight:z.weight||'10',rpe:6,reps:z.type==='Top Set'?Number(z.reps)+1:z.reps}))}))};
 assert(M.sessionComplete(logged,p,1,day));assert.equal(M.progress(p,[logged]).completed,1);
 assert(getPrimary(p,2,'Back Squat',[logged]).prescribedKg<=145,'Phase ceiling survives easy performance and training-reference progression');
 const hard=JSON.parse(JSON.stringify(logged));hard.exercises.find(e=>e.name==='Back Squat').sets.find(z=>z.type==='Top Set').rpe=9.5;
 assert(getPrimary(p,2,'Back Squat',[hard]).prescribedKg<=140,'Hard exposure must not cause an increase');
 const classic={cycle:{created:'2026-12-20T00:00:00.000Z',exercises:M.LIFTS,trainingMaxes:{'Back Squat':175,'Bench Press':150,'Deadlift':205}},profile:{max,tmPct:95,rounding:5},logs:[]};
 const snapshot=JSON.stringify(classic);const copy=M.duplicateClassic(classic,{methodologyVersion:2,days:5},[]);
 assert.equal(JSON.stringify(classic),snapshot);assert.equal(copy.methodologyVersion,2);assert.equal(copy.oneRms['Back Squat'],185);assert.equal(copy.tms['Back Squat'],175);assert.equal(M.progress(copy,[]).next.week,1);
 const legacy=M.create({periodisedVersion:1,lifts:M.LIFTS,tms:classic.cycle.trainingMaxes,days:4});
 assert.equal(M.phaseFor(legacy,1),'Volume');assert.equal(getPrimary(legacy,1,'Back Squat').prescribedReps,6);
 assert.equal(M.phaseFor(legacy,8),'Intensification');assert.equal(M.prescribeWeek(legacy,8,[]).sessions.length,4);
 for(const days of [3,4,5]){
  const plan=M.create({...input,days,trainingDays:[],lifts:days===3?M.LIFTS:M.allLifts,readiness:'limited'});
  for(let w=1;w<=12;w++){const q=M.prescribeWeek(plan,w,[]);assert(q.sessions.every(d=>d.exercises.length));assert(q.sessions.flatMap(d=>d.exercises.filter(e=>e.role==='primary')).every(e=>e.targetRpe<=7));}
 }
 console.log('Phase-aware 12-week live generator, phase ceilings, legacy isolation, logger, independent duplication and low-readiness checks passed.');
})();

