/* node assets/ascension/cycle-intelligence.test.js */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'cycle-intelligence.js'),'utf8');
const adaptiveSource=fs.readFileSync(path.join(__dirname,'adaptive-programming.js'),'utf8');
const id='2026-11-01T09:00:00.000Z',next='2026-12-15T09:00:00.000Z';
const lifts=['Back Squat','Bench Press','Deadlift'];
const plan=[{rpe:7},{rpe:7},{rpe:7.5},{rpe:8},{rpe:8.5},{rpe:6}];
function boot(store={}){
 const map=new Map(Object.entries(store));
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),snapshot:()=>Object.fromEntries(map)};
 const window={localStorage:storage,addEventListener(){}};
 const ctx=vm.createContext({window});
 vm.runInContext(source,ctx,{filename:'cycle-intelligence.js'});
 return {I:window.SXAscensionCycleIntelligence,window,ctx,storage};
}
const fixture=Array.from({length:6},(_,index)=>lifts.map(lift=>({
 lift,cycleId:id,week:index+1,date:'2026-11-'+String(index+2).padStart(2,'0')+'T12:00:00Z',
 setsComplete:true,sets:[{rpe:plan[index].rpe}],avgRpe:plan[index].rpe
}))).flat();
const accessory=(cycleId,name,date,avg=9.5,nsets=3)=>({
 id:date+'-'+name,date,exercises:[{name,sxPowerbuildingSupport:{cycleId,week:2,day:'SAT'},
  sets:Array.from({length:nsets},()=>({done:true,type:'Working Set',weight:'40',reps:'10',rpe:String(avg)}))}]
});
let count=0;
function check(name,fn){fn();console.log('PASS '+name);count++;}
check('six-week check-in distinguishes completion and high RPE',()=>{
 const {I}=boot(),cycle={created:id,exercises:lifts};
 const logs=fixture.map(x=>({...x}));
 logs.find(x=>x.lift==='Deadlift'&&x.week===3).setsComplete=false;
 logs.find(x=>x.lift==='Bench Press'&&x.week===4).sets=[{rpe:9.5}];
 const review=I.evaluate(cycle,logs,[],plan);
 assert.equal(review.weekly.completed,14);
 assert.equal(review.weekly.possible,15);
 assert.equal(review.weekly.highEffort,1);
 assert.equal(review.weekly.weeks[3].high,1);
 assert.equal(review.readOnly,true);
});
check('data from old cycles cannot affect the next-cycle review',()=>{
 const {I}=boot(),cycle={created:id,exercises:lifts};
 const corrupted=fixture.concat([{lift:'Bench Press',cycleId:'older-cycle',week:1,
  date:'2026-12-01T12:00:00Z',setsComplete:false,sets:[{rpe:10}]}]);
 const r=I.evaluate(cycle,corrupted,[],plan);
 assert.equal(r.weekly.completed,15);assert.equal(r.weekly.highEffort,0);
});
check('high RPE across three valid accessory sessions proposes a modest set reduction',()=>{
 const {I}=boot();
 const days=[2,9,16].map(d=>accessory(id,'Iso-Lateral Row',
  '2026-11-'+String(d).padStart(2,'0')+'T10:00:00Z'));
 const suggestions=I.accessorySuggestions(id,days);
 assert.equal(suggestions.length,1);
 assert.equal(suggestions[0].delta,-1);
 assert.match(suggestions[0].reason,/3 logged sessions/);
});
check('missing effort evidence never gets misinterpreted as low fatigue',()=>{
 const {I}=boot();
 const days=[2,9,16].map(d=>accessory(id,'Iso-Lateral Row',
  '2026-11-'+String(d).padStart(2,'0')+'T10:00:00Z',''));
 assert.equal(I.accessorySuggestions(id,days).length,0);
});
check('unchecked warmups, other cycles and unlinked workouts are excluded',()=>{
 const {I}=boot();
 const otherCycle=accessory('other','Iso-Lateral Row','2026-11-03T10:00:00Z');
 const unlinked=accessory(id,'Iso-Lateral Row','2026-11-05T10:00:00Z');
 delete unlinked.exercises[0].sxPowerbuildingSupport;
 const legit=accessory(id,'Iso-Lateral Row','2026-11-07T10:00:00Z');
 legit.exercises[0].sets.push({done:true,type:'Warm-up',weight:'20',reps:'10',rpe:'9.5'});
 legit.exercises[0].sets.push({done:false,type:'Working Set',weight:'40',reps:'10',rpe:'9.5'});
 const group=I.accessoryLogs(id,[otherCycle,unlinked,legit]);
 assert.equal(group.size,1);
 assert.equal(group.get('isolateralrow').records.length,1);
 assert.equal(group.get('isolateralrow').records[0].sets,3);
});
check('low-RPE sessions do not trigger unnecessary increases',()=>{
 const {I}=boot();
 const days=[2,9,16].map(d=>accessory(id,'Iso-Lateral Row',
  '2026-11-'+String(d).padStart(2,'0')+'T10:00:00Z',7.5));
 assert.equal(I.accessorySuggestions(id,days).length,0);
});
check('only approved changes are stored, scoped to the NEXT cycle',()=>{
 const {I,storage}=boot();
 assert.equal(I.adjustment(next,'Iso-Lateral Row',storage),0);
 assert(I.saveApproved(next,id,[{name:'Iso-Lateral Row',delta:-1},{name:'Unrelated',delta:-25}],storage));
 assert.equal(I.adjustment(next,'Iso-Lateral Row',storage),-1);
 assert.equal(I.adjustment(id,'Iso-Lateral Row',storage),0);
 assert.equal(I.adjustment(next,'Unrelated',storage),0);
});
check('saving new-cycle guidance does not touch strength cycle or workout history',()=>{
 const original=JSON.stringify({cycle:{created:id,exercises:lifts},logs:fixture});
 const work=JSON.stringify({sessions:[accessory(id,'Iso-Lateral Row','2026-11-16T10:00:00Z')]});
 const {I,storage}=boot({'ascensionx_strength_v1':original,'spartx_db':work});
 I.saveApproved(next,id,[{name:'Iso-Lateral Row',delta:-1}],storage);
 assert.equal(storage.getItem('ascensionx_strength_v1'),original);
 assert.equal(storage.getItem('spartx_db'),work);
});
check('approved next-cycle reduction affects accessories, never main lift or taper',()=>{
 const fresh=JSON.stringify({cycle:{created:next,exercises:lifts,
  weeks:Object.fromEntries(lifts.map(lift=>[lift,1])),currentWeek:1},logs:[]});
 const {I,storage,window,ctx}=boot({'ascensionx_strength_v1':fresh});
 vm.runInContext(adaptiveSource,ctx,{filename:'adaptive-programming.js'});
 const A=window.SXAscensionAdaptive;
 A.save({enabled:true,focus:'strength',days:4},storage);
 const before=A.plan('Bench Press',1,{},storage).find(x=>x.name==='Iso-Lateral Row');
 const fourth=A.plan('Bench Press',4,{},storage).find(x=>x.name==='Iso-Lateral Row');
 assert(before&&before.sets>=2);
 assert(I.saveApproved(next,id,[{name:'Iso-Lateral Row',delta:-1}],storage));
 const after=A.plan('Bench Press',1,{},storage).find(x=>x.name==='Iso-Lateral Row');
 assert.equal(after.sets,before.sets-1);
 assert.equal(A.plan('Bench Press',4,{},storage).find(x=>x.name==='Iso-Lateral Row').sets,fourth.sets);
 const recovery=A.plan('Bench Press',6,{},storage);
 assert.equal(recovery.length,1);
 assert.ok(recovery.every(e=>e.deloadSupport===true&&e.name!=='Iso-Lateral Row'&&e.targetRpe===6&&e.sets<=2&&e.tmPercent<=50));
 assert.equal(storage.getItem('ascensionx_strength_v1'),fresh);
});
check('existing review UI uses the same workflow with opt-in controls',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../../AscensionX/index.html'),'utf8');
 assert(html.includes('function cycleIntelligenceReview()'));
 assert(html.includes('data-sx-cycle-adjust'));
 assert(html.includes('approvedAssistance'));
 assert(html.includes('saveApproved?.('));
 assert(html.includes('previousCycleId:oldId'));
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert(scripts.length>=1);
 scripts.forEach(match=>new vm.Script(match[1],{filename:'AscensionX inline JS'}));
});
check('approved sticking points replace assistance only, not fixed RDL or deload limits',()=>{
 const fresh=JSON.stringify({cycle:{created:next,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,1])),optimisation:{stickingPoints:{'Back Squat':['hips-first'],'Bench Press':['lockout'],'Deadlift':['off-floor']},recovery:'normal'}},logs:fixture});
 const {I,storage,window,ctx}=boot({'ascensionx_strength_v1':fresh});
 vm.runInContext(adaptiveSource,ctx,{filename:'adaptive-programming.js'});
 const A=window.SXAscensionAdaptive;A.save({enabled:true,focus:'strength',days:4},storage);
 for(const [lift,name] of [['Back Squat','Tempo Squat'],['Bench Press','Close-Grip Bench Press']]){
  const ex=A.plan(lift,1,{},storage).find(e=>e.name===name);
  assert(ex&&ex.weakPointTechnique&&ex.weakPointAdaptive&&ex.sets<=2&&ex.targetRpe===7);
  assert.equal(A.plan(lift,2,{},storage).find(e=>e.name===(lift==='Back Squat'?'Pause Squat':name)&&e.weakPointTechnique).targetRpe,7.5);
  assert.equal(A.plan(lift,3,{},storage).find(e=>e.name===(lift==='Back Squat'?'Bulgarian Split Squat':name)&&e.weakPointTechnique).targetRpe,8);
  assert(!A.plan(lift,4,{},storage).some(e=>e.weakPointTechnique));
  assert(A.plan(lift,6,{},storage).every(e=>e.deloadSupport&&e.sets<=2&&e.targetRpe===6));
 }
 const dl=A.plan('Deadlift',1,{},storage);assert.equal(dl[0].name,'Romanian Deadlift');assert.equal(dl[0].sets,3);assert.equal(dl[0].tmPercent,45);assert.equal(dl.length,3);assert(dl.some(e=>e.name==='Seated Leg Curl'&&e.sets===3));assert(!dl.some(e=>e.name==='Paused Deadlift'));const support=A.weeklyVolumePlan(A.activeCycle(storage),A.read(next,storage),1,storage)[3].exercises;assert(support.some(e=>e.name==='Paused Deadlift'&&e.coordinatedSecondary&&e.targetRpe===6&&e.sets<=2),JSON.stringify(support));
 assert.equal(storage.getItem('ascensionx_strength_v1'),fresh);
 assert.equal(I.techniqueChoice('Deadlift',{'Deadlift':['none']},'normal'),null);
 assert.equal(I.techniqueChoice('Deadlift',{'Deadlift':['off-floor']},'limited').working,false);
 assert.equal(I.approvedTechnique(id,'Deadlift',storage),null);
 const companionSource=fs.readFileSync(path.join(__dirname,'../bodybuilding/ascension-companion.js'),'utf8');
 vm.runInContext(companionSource,ctx,{filename:'ascension-companion.js'});
 const imported=window.SXAscensionCompanion.forImport({source:'AscensionX',cycleId:next,exercise:'Back Squat',week:1,tm:180},[],storage);
 const tech=imported.find(e=>e.name==='Tempo Squat');
 assert(tech&&tech.sxStrengthSizeCompanion.weakPointTechnique);
 assert.equal(tech.sets.length,2);
 assert(tech.sets.every(s=>s.weight==='90'&&s.reps==='3'&&s.rpe===''&&s.done===false));
});
check('unstarted successor can be optimised without resetting; started cycles and drafts cannot',()=>{
 const c={created:next,previousCycleId:id,exercises:lifts,currentWeek:1,weeks:Object.fromEntries(lifts.map(l=>[l,1]))};
 const {I,storage}=boot();
 const state={cycle:c,logs:fixture,draft:null};
 assert(I.unstartedCycle(state,storage));assert(I.needsSuccessorReview(state,storage));
 assert(!I.needsSuccessorReview({...state,cycle:{...c,optimisation:{reviewVersion:2}}},storage));
 assert(!I.needsSuccessorReview({cycle:{...c,previousCycleId:null},logs:[]},storage));
 assert(!I.unstartedCycle({...state,logs:[...fixture,{cycleId:next,lift:'Back Squat',week:1}]},storage));
 assert(!I.unstartedCycle({...state,draft:{}},storage));
 storage.setItem('spartx_draft_v1',JSON.stringify({sessionActive:true}));assert(!I.unstartedCycle(state,storage));
 storage.setItem('spartx_draft_v1',JSON.stringify({sessionActive:false}));
 storage.setItem('spartx_db',JSON.stringify({sessions:[{exercises:[{ascensionLink:{cycleId:next}}]}]}));
 assert(!I.unstartedCycle(state,storage));
});
check('previous cycle evidence and absolute TM selection are idempotent',()=>{
 const {I}=boot(),state={cycle:{created:next,previousCycleId:id,exercises:lifts},logs:fixture};
 const prior=I.predecessor(state);
 assert.equal(prior.cycle.created,id);assert.equal(prior.logs.length,18);
 const sessions=[{date:'2026-11-05',exercises:[{name:'Back Squat',ascensionLink:{cycleId:id,lift:'Back Squat',importedTm:175,week:5}}, {name:'Leg Press',sets:[{done:true,weight:100,reps:8,rpe:7}]}]}];
 assert.equal(I.previousTrainingMax(state,prior,'Back Squat',sessions),175);
 assert.equal(I.assistancePerformance(id,sessions)[0].name,'Leg Press');
 const opts=[{delta:5,label:'+5 kg'},{delta:0,label:'Hold TM'},{delta:-5,label:'Reduce'}];
 const make=(current,baseline,previousApproval)=>I.tmDecision({current,baseline,item:{delta:5},choices:opts,step:2.5,previousApproval});
 assert.equal(make(175,175).selected,180);assert.equal(make(180,175).selected,180);
 assert.equal(make(180,175,175).selected,175);assert.equal(make(180,null).selected,180);
 assert.equal(I.previousTrainingMax(state,prior,'Bench Press',sessions),null);
});
check('weekly dedicated coverage survives technique changes, uses conservative doses and does not mutate history',()=>{
 const fresh=JSON.stringify({cycle:{created:next,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,1])),trainingMaxes:{'Back Squat':180,'Bench Press':150,'Deadlift':205},optimisation:{stickingPoints:{'Back Squat':['hips-first'],'Bench Press':['off-chest'],'Deadlift':['off-floor']},recovery:'normal'}},logs:fixture});
 const {I,storage,window,ctx}=boot({'ascensionx_strength_v1':fresh});
 for(const relative of ['selection-quality.js','adaptive-programming.js','../science/volume-intelligence.js','workout-prescription.js','../bodybuilding/ascension-companion.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,relative),'utf8'),ctx,{filename:relative});
 const A=window.SXAscensionAdaptive;
 for(const days of [3,4,5]){
  A.save({enabled:true,focus:'strength',days},storage);
  for(const week of [1,2,3,4,5,6]){
   const slots=A.weeklyVolumePlan(A.activeCycle(storage),A.read(next,storage),week,storage);
   const audit=A.coverageAudit(slots,lifts,week);assert(audit.complete,JSON.stringify(audit));
   if(week<6){assert(audit.checks.every(x=>x.sets>=2));assert(slots.find(s=>s.lift==='Deadlift').exercises.some(e=>week===2?e.name==='Paused Deadlift'&&e.sets===2:e.name==='Romanian Deadlift'&&e.sets===3&&e.tmPercent===45));}
   else{assert(slots.flatMap(s=>s.exercises).every(e=>e.deloadSupport&&e.sets<=2));}
   if(week<=3){assert.equal(slots.find(s=>s.lift==='Deadlift').exercises.some(e=>e.name==='Paused Deadlift'),week===2);if(days===4)assert(slots[3].exercises.some(e=>/^(?:Pause Squat|Back Squat)$/.test(e.name)&&e.architectureDecision?.winner==='Back Squat'),JSON.stringify(slots[3]));if(days===5&&week!==2)assert(slots[3].exercises.some(e=>e.name==='Paused Deadlift'&&e.coordinatedSecondary),'Five-day upper support has no established squat slot to displace');assert(slots.flatMap(s=>s.exercises).some(e=>e.name==='Seated Leg Curl'));assert(slots.flatMap(s=>s.exercises).some(e=>e.name==='Cable Crossover'));}
  }
 }
 A.save({enabled:true,focus:'strength',days:4},storage);
 const imported=window.SXAscensionCompanion.forImport({source:'AscensionX',cycleId:next,exercise:'Deadlift',week:1,tm:205},[],storage);
 assert(!imported.some(e=>e.name==='Paused Deadlift'),'No third primary hinge');
 assert(imported.some(e=>e.name==='Seated Leg Curl'&&e.sets.length>=2));
 const before=JSON.stringify(storage.snapshot());
 const preview=A.previewOptimisation(JSON.parse(fresh),{inPlace:true,stickingPoints:{'Back Squat':['hips-first'],'Bench Press':['off-chest'],'Deadlift':['off-floor']},recovery:'normal',trainingMaxes:{'Back Squat':180,'Bench Press':150,'Deadlift':205}},storage);
 assert(preview.coverage.complete);assert.equal(JSON.stringify(storage.snapshot()),before);
 const low=A.previewOptimisation(JSON.parse(fresh),{inPlace:true,stickingPoints:{'Back Squat':['hips-first'],'Bench Press':['off-chest'],'Deadlift':['off-floor']},recovery:'limited'},storage);
 assert(low.coverage.complete);assert(!low.slots.flatMap(s=>s.exercises).some(e=>e.weakPointTechnique));
 assert.equal(storage.getItem('ascensionx_strength_v1'),fresh);
});

check('coordinated exposure: complementary squat and bench; taper, recovery and history safeguards',()=>{
 const lifts=['Back Squat','Bench Press','Deadlift'];
 const make=(deadPoint='none',recovery='normal',days=4,squatPoint='hips-first')=>{
  const fresh={profile:{max:{'Back Squat':185,'Bench Press':160,'Deadlift':215},tmPct:95,rounding:2.5},cycle:{created:next,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,1])),trainingMaxes:{'Back Squat':175,'Bench Press':155,'Deadlift':205},optimisation:{stickingPoints:{'Back Squat':[squatPoint],'Bench Press':['off-chest'],'Deadlift':[deadPoint]},recovery}},logs:[]};
  const {window,ctx,storage}=boot({'ascensionx_strength_v1':JSON.stringify(fresh),'spartx_db':JSON.stringify({sessions:[]})});
  for(const rel of ['selection-quality.js','adaptive-set-guidance.js','adaptive-programming.js','../science/volume-intelligence.js','workout-prescription.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,rel),'utf8'),ctx,{filename:rel});
  const A=window.SXAscensionAdaptive;A.save({enabled:true,focus:'strength',days},storage);
  const plan=w=>A.weeklyVolumePlan(A.activeCycle(storage),A.read(next,storage),w,storage);
  return {A,storage,plan,fresh};
 };
 const {A,storage,plan}=make();
 const snapshot=JSON.stringify(storage.snapshot());
 const report=A.architectureReport(1,storage);
 assert.equal(report.readOnly,true);assert.equal(report.exposure.find(x=>x.lift==='Back Squat').days.length,2);
 assert.equal(report.exposure.find(x=>x.lift==='Bench Press').days.length,2);
 assert.equal(report.exposure.find(x=>x.lift==='Deadlift').days.length,1);
 assert.equal(report.issues.length,0);assert.equal(JSON.stringify(storage.snapshot()),snapshot);
 const support=w=>plan(w)[3].exercises;
 assert(support(1).some(e=>e.name==='Pause Squat'&&e.targetRpe===6));
 assert(support(2).some(e=>e.name==='Back Squat'&&e.targetRpe===6));
 assert(!support(2).some(e=>e.name==='Pause Squat'));
 assert(support(3).some(e=>e.name==='Pause Squat'));
 for(const w of [1,2,3])assert(support(w).some(e=>e.name==='Close-Grip Bench Press'&&e.targetRpe===7&&e.suggestedKg<=93));
 for(const w of [4,5]){
  assert(support(w).some(e=>e.name==='Back Squat'&&e.sets===2&&e.targetRpe===6));
  assert(support(w).some(e=>e.name==='Bench Press'&&e.sets===2&&e.targetRpe===6));
 }
 assert.equal(support(6).length,0);
 assert.equal(JSON.stringify(storage.snapshot()),snapshot,'roadmap never writes programme or training history');
 const conflict=make('off-floor');
 const legacy=conflict.A.architectureReport(1,conflict.storage).legacyRule;
 assert.equal(legacy.exercise,'Paused Deadlift');assert.match(legacy.reason,/replacing an existing secondary squat/);assert.match(legacy.caveat,/not a historical audit/);
 assert.equal(report.legacyRule,null);
 for(const w of [1,2,3]){const slots=conflict.plan(w);assert(slots[3].exercises.some(e=>/^(?:Pause Squat|Back Squat)$/.test(e.name)&&e.architectureDecision?.winner==='Back Squat'));assert(!slots[3].exercises.some(e=>e.name==='Paused Deadlift'));assert.equal(slots[1].exercises[0].name,'Paused Bench Press');if(w<=2)assert(slots[0].exercises[0].weakPointTechnique);}
 const dead=make('off-floor','normal',4,'none');
 for(const w of [1,2,3]){
  const slots=dead.plan(w),primary=slots[2].exercises;
  assert(primary.some(e=>w===2?e.name==='Paused Deadlift'&&e.sets===2&&e.targetRpe===7:e.name==='Romanian Deadlift'&&e.sets===3&&e.tmPercent===45&&e.targetRpe===7));
  assert(primary.some(e=>e.name==='Seated Leg Curl'));
  assert.equal(primary.some(e=>e.name==='Paused Deadlift'),w===2);
  assert.equal(primary.some(e=>e.name==='Romanian Deadlift'),w!==2);
  assert.equal(slots[3].exercises.some(e=>e.name==='Paused Deadlift'&&e.sets<=2&&e.targetRpe===6&&e.suggestedKg<=82),w!==2);
  assert.equal(slots[3].exercises.some(e=>/^(?:Pause Squat|Back Squat|Tempo Squat)$/.test(e.name)),w===2);
 }
 assert(dead.A.schedule(null,dead.storage).slots[3].title.includes('Secondary Deadlift & Bench'));
 const five=make('above-knee','normal',5,'none').plan(1);
 assert(five[3].exercises.some(e=>e.name==='Tempo Deadlift'));
 assert(!five[4].exercises.some(e=>/deadlift|squat/i.test(e.name)));
 const three=make('off-floor','normal',3).plan(1);
 assert(!three.flatMap(s=>s.exercises).some(e=>e.name==='Paused Deadlift'));
 assert(three[2].exercises[0].reason.includes('deferred'));
 const low=make('off-floor','limited').plan(1);
 assert(!low.flatMap(s=>s.exercises).some(e=>e.weakPointTechnique));
 // Saved technique performed on the main day cannot be prescribed again as
 // a new technical pull on the support day of that same week.
 dead.storage.setItem('spartx_db',JSON.stringify({sessions:[{date:new Date().toISOString(),exercises:[
  {name:'Deadlift',ascensionLink:{cycleId:next,lift:'Deadlift',week:1},sets:[{done:true,type:'Working Set',weight:150,reps:3,rpe:7}]},
  {name:'Romanian Deadlift',sets:[{done:true,type:'Working Set',weight:90,reps:8,rpe:7}]},
  {name:'Tempo Deadlift',sxStrengthSizeCompanion:{cycleId:next,lift:'Deadlift',week:1,weakPointTechnique:true},sets:[{done:true,weight:80,reps:3,rpe:6}]}
 ]}]}));
 const saved=dead.storage.getItem('spartx_db');
 assert(!dead.plan(1)[3].exercises.some(e=>e.name==='Paused Deadlift'));
 assert(dead.plan(1)[3].exercises.some(e=>/^(?:Pause Squat|Back Squat)$/.test(e.name)));
 assert(dead.plan(1)[3].exercises.some(e=>/Bench Press/.test(e.name)));
 assert(dead.A.architectureReport(1,dead.storage).decisions.some(d=>d.hingeBudget?.loggedTechnical&&d.hingeBudget.loggedRdl));
 assert.equal(dead.storage.getItem('spartx_db'),saved);
 // Upper/lower fatigue warning must suppress optional technical exposures.
 const fatigued=make('off-floor');
 fatigued.storage.setItem('spartx_db',JSON.stringify({sessions:[{date:new Date().toISOString(),exercises:[{name:'Deadlift',ascensionLink:{cycleId:next,lift:'Deadlift',week:1},sets:[{done:true,type:'Working Set',weight:180,reps:3,rpe:9.5}]}]}]}));
 assert(!fatigued.plan(2).slice(3).flatMap(x=>x.exercises).some(e=>/^(?:Paused Deadlift|Pause Squat|Back Squat|Tempo Squat)$/.test(e.name)));
});

console.log('Passed '+count+' AscensionX cycle-intelligence checks.');
