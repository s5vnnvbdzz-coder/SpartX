'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const window={};for(const path of ['assets/ranks/xp-engine.js','assets/ranks/milestone-engine.js','assets/ranks/achievement-engine.js'])vm.runInNewContext(fs.readFileSync(path,'utf8'),{window});
const A=window.SXAchievements,ids=['Back Squat','Bench Press','Deadlift'],profile={standard:'male',bodyweight:100},cycle='2026-02-01T00:00:00Z';
const session=(date,weights,reps=1,link=false,id=date)=>({id,date,duration:3600,achievementBodyweightKg:100,exercises:ids.map((name,i)=>({name,...(link?{ascensionLink:{cycleId:cycle,lift:name,week:1,plannedSets:[{weight:weights[i],reps}]}}:{}),sets:[{weight:weights[i],reps,type:'Working Set',done:true}]}))});
const evalA=(sessions,other={})=>A.snapshot({sessions,profile,...other});
const get=(m,id)=>m.categories.find(c=>c.id===id),badge=(m,id)=>m.specials.find(s=>s.id===id);
const before=session('2026-01-01T12:00:00Z',[180,140,200],3),after=session('2026-02-03T12:00:00Z',[190,150,210],3,true);
const m=evalA([before,after]);assert.equal(m.total,39);assert.equal(m.categories.length,7);assert.equal(m.specials.length,11);assert.equal(get(m,'hours').value,2);assert.equal(badge(m,'trifecta').unlocked,true);assert.equal(get(m,'squat').unlocked,0);assert.equal(badge(m,'club500').unlocked,false);
assert.equal(badge(evalA([after]),'trifecta').unlocked,false);
const same=session('2026-02-03T12:00:00Z',[190,140,210],3,true);
assert.equal(badge(evalA([before,same]),'trifecta').unlocked,false);
const single=session('2026-03-01T12:00:00Z',[200,150,225]);
const s=evalA([single]);assert.equal(get(s,'squat').currentTier,'Gold');assert.equal(get(s,'bench').currentTier,'Gold');assert.equal(get(s,'deadlift').currentTier,'Gold');assert.equal(badge(s,'club500').unlocked,true);assert.equal(badge(s,'club600').unlocked,false);
const noBW={...single,achievementBodyweightKg:null};assert.equal(get(evalA([noBW]),'squat').unlocked,0);
assert.equal(get(evalA([noBW],{stored:s.highWater}),'squat').unlocked,3);
assert.equal(get(evalA([single],{profile:{standard:'female',bodyweight:100}}),'bench').currentTier,'Platinum');
assert.equal(get(evalA([single,single]),'hours').value,1);
// Strength progress is the best verified ratio divided by the next target,
// never the distance from the previous tier or an estimated one-rep maximum.
const example=session('2026-03-02T12:00:00Z',[100,163,100]);
const progress=evalA([example],{profile:{standard:'male',bodyweight:75}});
assert.equal(get(progress,'deadlift').value,1);
assert.equal(get(progress,'deadlift').nextGoal,1.25);
assert.equal(get(progress,'deadlift').progress,.8);
assert.equal(get(progress,'bench').unlocked,3);
assert.equal(get(progress,'bench').progress,.815);
assert.equal(get(evalA([before,after]),'deadlift').progress,0);
assert.equal(get(evalA([{...example,achievementBodyweightKg:null}]),'deadlift').progress,0);
const heavier={...session('2026-03-03T12:00:00Z',[100,163,110]),achievementBodyweightKg:120};
assert.equal(get(evalA([example,heavier]),'deadlift').value,1,'Best ratio, not heaviest absolute weight');
assert.equal(get(evalA([session('2026-03-04T12:00:00Z',[250,200,300])]),'deadlift').progress,1);
const days=Array.from({length:4},(_,w)=>[0,2,4].map(d=>session(new Date(Date.UTC(2026,0,5+w*7+d,12)).toISOString(),[50,50,50],5))).flat();
assert.equal(get(evalA(days),'weeks').value,4);assert.equal(get(evalA(days),'weeks').currentTier,'Bronze');
assert.equal(get(evalA([days[0],{...days[0],id:'same-day-2'},{...days[0],id:'same-day-3'}]),'weeks').value,0);
const priorWeeks=evalA(days);
const nextWeek=[0,2,4].map(d=>session(new Date(Date.UTC(2026,2,2+d,12)).toISOString(),[50,50,50],5));
assert.equal(get(evalA(nextWeek,{stored:priorWeeks.highWater}),'weeks').value,5,'Accumulate verified calendar weeks across cycles');
assert.equal(get(evalA(days,{stored:priorWeeks.highWater}),'weeks').value,4,'Repeated evaluation does not inflate qualifying weeks');
const lock=evalA([]);assert.equal(badge(lock,'trifecta').hidden,true);assert.equal(badge(lock,'complete').unlocked,false);
assert.equal(badge(evalA([],{stored:m.highWater}),'trifecta').unlocked,true);
assert.equal(A.badges(m).find(b=>b.id==='achievement:special:trifecta').unlocked,true);

// Actual working weight and logged single records are deliberately separate.
const anyRep=session('2026-03-05T12:00:00Z',[100,100,100],12);
const anyRepModel=evalA([anyRep]);
assert.equal(badge(anyRepModel,'forged').unlocked,true,'Exactly 100 kg for any positive number of reps qualifies');
assert.equal(badge(anyRepModel,'club500').unlocked,false);
assert.equal(get(anyRepModel,'squat').value,0,'Multi-rep weights do not feed single-only bodyweight tiers');
assert.equal(badge(evalA([session('2026-03-05T12:00:00Z',[100,99.99,160],5)]),'forged').unlocked,false);
const dated=(date,name,weight,reps,type='Working Set',done=true,extra={})=>({
 id:date,date,exercises:[{name,...extra,sets:[{weight,reps,type,done}]}]
});
const priorSquat=dated('2026-04-01T12:00:00Z','Squat',160,3,'Top Set');
const priorBench=dated('2026-04-03T12:00:00Z','Barbell Bench Press',145,1,'T');
const priorDead=dated('2026-04-05T12:00:00Z','Conventional Deadlift',160,5,'Backdown Set');
const historic=[priorSquat,priorBench,priorDead];
assert.equal(badge(evalA(historic),'forged').unlocked,true,'Retrospective actual working sets across separate sessions, no bodyweight needed');
assert.equal(badge(evalA(historic),'club500').unlocked,false);
const rejected=[
 dated('2026-04-06T12:00:00Z','Back Squat',200,1,'Warm-up'),
 dated('2026-04-06T12:00:00Z','Back Squat',200,1,'W'),
 dated('2026-04-06T12:00:00Z','Back Squat',200,1,'Working Set',false),
 dated('2026-04-06T12:00:00Z','Back Squat',200,0),
 dated('2026-04-06T12:00:00Z','Back Squat',200,1.5),
 dated('2026-04-06T12:00:00Z','Front Squat',200,1),
 dated('2026-04-06T12:00:00Z','Hack Squat',200,1),
 dated('2026-04-06T12:00:00Z','Paused Squat',200,1,'Working Set',true,{sxPrimarySubstitution:true}),
 dated('2026-04-06T12:00:00Z','Front Squat',200,1,'Working Set',true,{sxStrengthSizeCompanion:{weakPointTechnique:true}})
];
for(const x of rejected)assert.equal(badge(evalA([x,priorBench,priorDead]),'forged').unlocked,false,'Nonqualifying records are excluded: '+JSON.stringify(x));
for(const [name,other] of [
 ['Incline Barbell Bench Press',[priorSquat,priorDead]],['Close-Grip Bench Press',[priorSquat,priorDead]],
 ['Romanian Deadlift',[priorSquat,priorBench]],['Trap Bar Deadlift',[priorSquat,priorBench]]
]){
 assert.equal(badge(evalA([...other,dated('2026-04-08T12:00:00Z',name,250,1)]),'forged').unlocked,false,'Assistance lifts are not main lifts');
}
const splitSingles=(total)=>[
 dated('2026-05-01T12:00:00Z','Barbell Squat',180,1,'Top Set'),
 dated('2026-05-02T12:00:00Z','Bench',120,1),
 dated('2026-05-03T12:00:00Z','Sumo Deadlift',total-300,1)
];
for(const threshold of [500,600,700]){
 const id='club'+threshold;
 assert.equal(badge(evalA(splitSingles(threshold-.01)),id).unlocked,false,'Below '+threshold+' remains locked');
 assert.equal(badge(evalA(splitSingles(threshold)),id).unlocked,true,'Exact '+threshold+' qualifies across dates');
 assert.equal(badge(evalA([session('2026-05-05T12:00:00Z',[300,250,350],3)]),id).unlocked,false,'Multi-rep sets never qualify for a singles club');
}
const largeSet=dated('2026-05-04T12:00:00Z','Deadlift',350,8);
assert.equal(badge(evalA([...splitSingles(490),largeSet]),'club500').unlocked,false,'Neither a heavier working set nor e1RM replaces an actual single');
assert.equal(badge(evalA(splitSingles(700).slice(0,2)),'club500').unlocked,false,'All three main lifts required');
assert.equal(badge(evalA([...splitSingles(490),dated('2026-05-04T12:00:00Z','Deadlift',400,1,'Warm-up')]),'club500').unlocked,true,'Verified warm-up singles qualify for kg clubs');
assert.equal(badge(evalA([...splitSingles(490),dated('2026-05-04T12:00:00Z','Deadlift',400,2,'Warm-up')]),'club500').unlocked,false,'Warm-up doubles do not qualify');
assert.equal(get(evalA([{...dated('2026-05-01T12:00:00Z','Squat',180,1,'Top Set'),achievementBodyweightKg:100}]),'squat').value,1.8,'Canonical aliases and top singles feed ratio medals with real bodyweight evidence');
assert.equal(badge(evalA([before,session('2026-02-05T12:00:00Z',[250,200,300],12,true)]),'trifecta').unlocked,false,'High rep actual weights still cannot feed estimated-max comparison');
const previousStance=session('2026-01-02T12:00:00Z',[180,140,200],3);
previousStance.exercises[2].name='Conventional Deadlift';
const changedStance=session('2026-02-04T12:00:00Z',[190,150,210],3,true);
changedStance.exercises[2].name='Sumo Deadlift';
assert.equal(badge(evalA([previousStance,changedStance]),'trifecta').unlocked,false,'Do not compare explicitly different deadlift stances for estimated PRs');
changedStance.exercises[2].name='Conventional Deadlift';
assert.equal(badge(evalA([previousStance,changedStance]),'trifecta').unlocked,true,'Same movement alias can establish comparable progress');
const older=dated('2026-07-01T12:00:00Z','Conventional Deadlift',180,1);
assert.equal(badge(evalA([older,dated('2026-08-01T12:00:00Z','Sumo Deadlift',200,1)]),'renaissance').unlocked,false,'Different stance is not a comparable return PR');
assert.equal(badge(evalA([older,dated('2026-08-01T12:00:00Z','Conventional Barbell Deadlift',200,1)]),'renaissance').unlocked,true);
// Secondary main-lift singles count; the programmed role is not the actual lift.
// Historical captured BW wins; otherwise use the closest valid dated Measures entry.
const secondary=dated('2026-12-19T14:21:00Z','Back Squat',160,1,'Working Set',true,{sxPowerbuildingSupport:{weakPointTechnique:true}});
const measurements=[{date:'2026-11-16',values:{bodyweight:92.2}},{date:'2026-11-02',values:{bodyweight:91.3}},{date:'2026-12-19',values:{bodyweight:0}},{date:'2026-12-99',values:{bodyweight:1}}];
const historical=evalA([secondary],{measurements}),sq=get(historical,'squat');
assert.equal(sq.value,160/92.2);assert.equal(sq.currentTier,'Silver');assert.equal(sq.referenceApproximate,true);assert.equal(sq.referenceDate,'2026-11-16');assert.equal(sq.referenceKg,92.2);
assert.equal(get(evalA([{...secondary,achievementBodyweightKg:100}],{measurements}),'squat').value,1.6);
assert.equal(get(evalA([secondary]),'squat').missingBodyweight,true);
const tie=[{date:'2026-12-20',values:{bodyweight:80}},{date:'2026-12-18',values:{bodyweight:100}}];
assert.equal(get(evalA([secondary],{measurements:tie}),'squat').referenceDate,'2026-12-18');
for(const meta of [{sxPrimarySubstitution:true},{sxStrengthSizeCompanion:{weakPointTechnique:true}}]){
 const x=dated('2026-12-19T14:21:00Z','Back Squat (High Bar)',160,1,'Working Set',true,meta);
 assert.equal(get(evalA([x],{measurements}),'squat').value,160/92.2);
}
const legacySet=dated('2026-12-20T12:00:00Z','Standing Barbell Overhead Press',80,1);
delete legacySet.exercises[0].sets[0].done;
assert.equal(get(evalA([legacySet],{measurements}),'ohp').value,80/92.2);
for(const set of [{failed:true},{completed:false},{type:'Static Hold'},{type:'Failed Attempt'}]){
 const x=JSON.parse(JSON.stringify(secondary));Object.assign(x.exercises[0].sets[0],set);
 assert.equal(get(evalA([x],{measurements}),'squat').value,0);
}
const direct={date:'2026-12-18T12:00:00Z',lift:'Conventional Deadlift',setsComplete:true,sets:[{weight:190,reps:1,type:'Top Set',done:true}]};
assert.equal(get(evalA([],{measurements,ascension:{logs:[direct]}}),'deadlift').value,190/92.2);
assert.equal(get(evalA([],{measurements,ascension:{logs:[{...direct,sourceSessionId:'deleted'}]}}),'deadlift').value,0);
assert.equal(get(evalA([],{measurements,ascension:{logs:[{...direct,source:'SpartanX'}]}}),'deadlift').value,0);
assert.equal(get(evalA([],{measurements,ascension:{logs:[{...direct,setsComplete:false,sets:[{weight:190,reps:1}]}]}}),'deadlift').value,0);
assert.equal(badge(evalA([before,{...after,exercises:after.exercises.map(ex=>({...ex,sxPowerbuildingSupport:{weakPointTechnique:true}}))}]),'trifecta').unlocked,false,'Technical sessions are still excluded from progression comparisons');
// A completed warm-up single is actually lifted weight. The classification
// still excludes it from Forged in Iron, training time, weeks and progression.
const capture=(x)=>({...x,achievementBodyweightKg:100});
for(const type of ['Warm-up','Warm Up','Warm-up 2','W']){
 const warm=capture(dated('2026-06-01T12:00:00Z','Deadlift',180,1,type));
 const model=evalA([warm,priorSquat,priorBench]);
 assert.equal(get(model,'deadlift').value,1.8);
 assert.equal(get(model,'deadlift').currentTier,'Silver');
 assert.equal(badge(model,'forged').unlocked,false,'Warm-up must not count towards working-weight achievement');
 assert.equal(get(evalA([{...warm,duration:3600}]),'hours').value,0,'Warm-up only does not qualify as training time');
}
const actualWarm=capture(dated('2026-06-02T12:00:00Z','Deadlift',180,1,'Warm-up'));
for(const patch of [{done:false},{done:undefined},{done:null},{failed:true},{completed:false},{reps:2},{reps:0},{reps:1.5},{type:'Static Hold'},{type:'Failed Attempt'}]){
 const bad=JSON.parse(JSON.stringify(actualWarm));Object.assign(bad.exercises[0].sets[0],patch);
 assert.equal(get(evalA([bad]),'deadlift').value,0,'Reject unverified single: '+JSON.stringify(patch));
}
const completedFlag=JSON.parse(JSON.stringify(actualWarm));
delete completedFlag.exercises[0].sets[0].done;completedFlag.exercises[0].sets[0].completed=true;
assert.equal(get(evalA([completedFlag]),'deadlift').value,1.8);
const warmComparison={...after,exercises:after.exercises.map(ex=>({...ex,sets:[{weight:500,reps:1,type:'Warm-up',done:true}]}))};
assert.equal(badge(evalA([before,warmComparison]),'trifecta').unlocked,false,'Warm-up singles do not influence CORE-compatible estimated progression');
const warmReturn=capture(dated('2026-08-01T12:00:00Z','Conventional Deadlift',200,1,'Warm-up'));
assert.equal(badge(evalA([older,warmReturn]),'renaissance').unlocked,false,'Warm-up singles do not change return-PR award');
const warmStandalone={...direct,achievementBodyweightKg:100,sets:[{weight:180,reps:1,type:'Warm-up',done:true}]};
assert.equal(get(evalA([],{ascension:{logs:[warmStandalone]}}),'deadlift').value,1.8);
assert.equal(get(evalA([],{ascension:{logs:[{...warmStandalone,sets:[{weight:180,reps:1,type:'Warm-up'}]}]}}),'deadlift').value,0,'Unmarked legacy warm-up is not verified');
const actualTotal=evalA(splitSingles(490).map(capture).concat(actualWarm));
assert.equal(get(actualTotal,'ohp').missingSingle,true);
const noWeight=evalA([dated('2026-06-01T12:00:00Z','Overhead Press',80,1,'Warm-up')]);
assert.equal(get(noWeight,'ohp').missingBodyweight,true);
assert.equal(get(noWeight,'ohp').missingSingle,undefined,'A valid single with missing bodyweight is not a missing single');
const totalsWithWarm=evalA([capture(dated('2026-06-01T12:00:00Z','Squat',180,1)),capture(dated('2026-06-02T12:00:00Z','Bench',150,1)),capture(dated('2026-06-03T12:00:00Z','Deadlift',180,1,'Warm-up'))]);
assert.equal(get(totalsWithWarm,'total').value,1.8+1.5+1.8);
assert.equal(badge(totalsWithWarm,'club500').unlocked,true);
const storedData=new Map(),storage={getItem:k=>storedData.get(k)??null,setItem:(k,v)=>storedData.set(k,v)};
const historyBefore=JSON.stringify(historic);
const afterRecheck=A.read(storage,{sessions:historic,profile});
assert.equal(badge(afterRecheck,'forged').unlocked,true);
assert.equal(A.badges(afterRecheck).find(b=>b.id==='achievement:special:forged').unlocked,true);
assert.equal(badge(A.read(storage,{sessions:[],profile}),'forged').unlocked,true,'Retrospectively earned badge stays owned');
assert.equal(JSON.stringify(historic),historyBefore,'Achievement evaluation never edits training history');
assert.deepEqual([...storedData.keys()],[A.KEY],'Only achievement ownership gets written');

assert(fs.existsSync('ranks/achievements/trifecta.svg'));console.log('PASS: new achievement thresholds, verified singles, bodyweight evidence, weekly days, Trifecta baselines and permanent ownership');
