'use strict';const assert=require('node:assert/strict');const {strengthSeries,values,bestWeight}=require('./apex-dashboard.js');
const set=(weight,reps,type='Working Set',done=true)=>({weight,reps,type,done});const ex=(name,sets,extra={})=>({name,sets,...extra});
const sessions=[{date:'2026-10-26T12:00:00Z',exercises:[ex('Back Squat',[set(160,3),set(999,1,'Warm Up'),set(999,1,'Working Set',false)])]},{date:'2026-11-02T10:00:00Z',exercises:[ex('Bench Press',[set(130,3)]),ex('Paused Bench Press',[set(999,1)],{sxPowerbuildingSupport:{week:2,weakPointTechnique:true}})]},{date:'2026-11-03T10:00:00Z',exercises:[ex('Conventional Deadlift',[set(190,2)])]},{date:'2026-11-05T10:00:00Z',exercises:[ex('Bench Press',[set(140,2),set(100,12)])]},{date:'2026-11-30T10:00:00Z',exercises:[ex('Back Squat',[set(185,1)]),ex('Paused Bench Press',[set(999,1)])]}];
const saved=JSON.stringify(sessions),result=strengthSeries(sessions);assert.equal(result.weeks.length,6);assert.equal(result.series.squat[0],160);assert.equal(result.series.squat[5],185);assert.equal(result.series.bench[1],140);assert.equal(result.series.deadlift[1],190);assert.equal(result.series.bench[5],null);assert.equal(result.series.squat[1],null);assert.equal(JSON.stringify(sessions),saved);assert.equal(strengthSeries([]).weeks.length,0);assert.equal(values(sessions[0],'squat').length,1);

// A lighter higher-rep set would produce a larger Epley estimate, but must
// not win. Cover comparison both inside a session and across sessions.
const bench=(date,sets)=>({date,exercises:[ex('Bench Press',sets)]});
const heavyFirst=bench('2026-11-30T10:00:00Z',[set(140,2),set(137.5,4),set(160,1,'Warm Up'),set(155,1,'Working Set',false)]);
const lightOther=bench('2026-12-02T10:00:00Z',[set(135,6)]);
const tie=bench('2026-12-03T10:00:00Z',[set(140,3),set(120,10)]);
const expected=140;
assert.equal(strengthSeries([heavyFirst]).series.bench[5],expected,'Heaviest eligible set wins within a workout');
assert.equal(strengthSeries([heavyFirst,lightOther]).series.bench[5],expected,'Heaviest eligible set wins across workouts');
assert.equal(strengthSeries([lightOther,heavyFirst]).series.bench[5],expected,'Input order does not change selection');
assert.equal(strengthSeries([heavyFirst,lightOther,tie]).series.bench[5],140,'At identical weight, the higher actual rep count wins');
assert.equal(strengthSeries([bench('2026-12-03T10:00:00Z',[set(160,1),set(150,5)])]).series.bench[5],160,'A heavier single wins and is not inflated');
assert.equal(strengthSeries([bench('2026-12-03T10:00:00Z',[set(140,2),set(145,11)])]).series.bench[5],145,'All completed positive rep counts qualify for actual load history');
console.log('PASS: heaviest load first, reps break ties, real singles, six aligned weeks, warm-ups and distinct movement variants excluded, no mutations');
// Actual history must not hide a completed recovery session. This is not a plateau metric.
const squatLatest={date:'2026-12-19T15:00:00Z',name:'Back Squat - Week 2',
 exercises:[ex('Back Squat',[set(160,1),set(142.5,4)])]};
const recoveryNamed={date:'2026-12-20T15:00:00Z',name:'Back Squat Deload',
 exercises:[ex('Back Squat',[set(100,5)])]};
const recoveryClassic={date:'2026-12-21T15:00:00Z',name:'Back Squat - Week 6',
 exercises:[ex('Back Squat',[set(95,5)],{ascensionLink:{week:6,lift:'Back Squat'}})]};
const recoveryTyped={date:'2026-12-22T15:00:00Z',name:'Back Squat technique',
 exercises:[ex('Back Squat',[set(90,5,'Deload Set')])]};
const last=strengthSeries([squatLatest,recoveryNamed,recoveryClassic,recoveryTyped]);
assert.equal(last.series.squat[4],160,'Recent 160kg squat must remain visible');
assert.equal(last.series.squat[5],95,'Following recovery week has its actual heaviest set');
assert.equal(bestWeight([squatLatest,recoveryNamed,recoveryClassic,recoveryTyped],'squat'),160,'All-time best survives following recovery sessions');
assert.equal(last.weeks.length,6);
assert.equal(values(recoveryNamed,'squat').length,1);
assert.equal(values(recoveryClassic,'squat').length,1);
assert.equal(values(recoveryTyped,'squat').length,1);
console.log('PASS: actual recovery weeks visible; 160kg working single retained');

// Reproduce the reported six-week profile: every deadlift week exists, and
// the new 160kg squat must replace the prior programme best of 157.5kg.
const dates=['2026-11-09','2026-11-16','2026-11-23','2026-11-30','2026-12-07','2026-12-14'];
const history=dates.map((date,i)=>({date,name:i===3?'Deadlift deload':'Workout',exercises:[ex(i===4?'Conventional Barbell Deadlift':'Deadlift',[set([160,180,190,115,150,160][i],3,i===3?'Deload Set':'Working Set')],i===3?{ascensionLink:{week:6}}:{})]}));
history.push({date:'2026-11-23',exercises:[ex('Back Squat',[set(157.5,1)],{ascensionLink:{week:3}})]},{date:'2026-12-19',name:'Manual workout',exercises:[ex('High-Bar Squat',[set(160,1),set(999,1,'Failed Attempt'),{...set(998,1),failed:true},set(997,1,'Working Set',false),set(996,1,'Warm Up')]),ex('Front Squat',[set(995,1)]),ex('Hack Squat',[set(994,1)]),ex('Romanian Deadlift',[set(993,1)])]});
const snapshot=JSON.stringify(history),actual=strengthSeries(history);
assert.deepEqual(actual.series.deadlift,[160,180,190,115,150,160]);
assert.equal(actual.series.squat[5],160);
assert.equal(actual.series.squat[3],null,'Genuinely missing weeks remain blank');
assert.equal(bestWeight(history,'squat'),160);
assert.equal(bestWeight(history,'deadlift'),190);
assert.equal(bestWeight(history,'bench'),null);
assert.equal(JSON.stringify(history),snapshot,'Read-only aggregation preserves historical records');
const secondary={date:'2026-12-19',exercises:[ex('Benchpress',[set(150,1)],{sxPowerbuildingSupport:{coordinatedSecondary:true}}),ex('Incline Bench Press',[set(999,1)],{sxPrimarySubstitution:true}),ex('Incline Bench Press',[set(998,1)]),ex('Sumo Barbell Deadlift',[set(180,1)])]};
assert.equal(bestWeight([secondary],'bench'),150);
assert.equal(bestWeight([secondary],'deadlift'),180);
assert.equal(bestWeight([{date:'2026-12-19',exercises:[ex('Back Squat',[set(160,1)],{ascensionLink:{week:6}})]}],'squat'),160,'A genuine completed lift cannot be hidden by a week number');
console.log('PASS: all six deadlift weeks, manual squat alias, programme-independent actual best, valid secondary exposure, exclusions and no mutation');


// The profile must combine saved native and standalone actual history without
// resurrecting a stale mirror, treating a planned set as performed, or writing data.
const {combinedHistory,readHistory,mainLiftKind,recordDate}=require('./apex-dashboard.js');
const screenshotWeeks=['2026-11-16','2026-11-23','2026-11-30','2026-12-07','2026-12-14','2026-12-21'];
const native=screenshotWeeks.flatMap((date,i)=>{
 const weight=[150,157.5,127.5,135,null,135][i];
 return weight===null?[]:[{id:i+1,date,exercises:[ex(i===3?'Back Squat (Barbell)':'Back Squat',[set(weight,2)])]}];
});
native.push({id:100,date:'2026-12-07T11:00:00Z',exercises:[ex('Bench Press',[set(140,2)])]},
 {id:101,date:'2026-12-21T11:00:00Z',exercises:[ex('Bench Press',[set(150,1)])]});
const direct=[
 {id:500,date:'2026-12-19T14:00:00Z',cycleId:'old-cycle',lift:'Back Squat',week:4,setsComplete:false,topWeight:200,topReps:1,
 sets:[{label:'Top set',weight:160,reps:1,done:true},{label:'Back-off 1',weight:140,reps:4,done:true},{label:'Back-off 2',weight:200,reps:4,done:false}]},
 {date:'2026-12-19',lift:'Back Squat',source:'SpartanX',sourceSessionId:'deleted-native-session',sets:[set(999,1)]},
 {date:'2026-12-19',lift:'Back Squat',sourceSessionId:2,sets:[set(998,1)]},
 {date:'2026-12-19',lift:'Back Squat',topWeight:997,topReps:1,sets:[]},
 {date:'2026-12-19',lift:'Back Squat',setsComplete:false,sets:[{weight:996,reps:1}]},
 {date:'2026-12-19',lift:'Back Squat',setsComplete:true,sets:[{weight:995,reps:1,done:false}]},
 {date:'2026-12-19',lift:'Back Squat',sets:[{label:'Warm-up 2',weight:994,reps:1,done:true},{label:'Failed attempt 1',weight:993,reps:1,done:true}]},
 {date:'bad-date',lift:'Back Squat',sets:[set(992,1)]}
];
const before=JSON.stringify({native,direct}),joined=combinedHistory(native,direct);
assert.equal(bestWeight(joined,'squat'),160);
assert.deepEqual(strengthSeries(joined).series.squat,[150,157.5,127.5,135,160,135]);
assert.deepEqual(strengthSeries(joined).series.bench,[null,null,null,140,null,150]);
assert.equal(bestWeight(joined,'bench'),150);
assert.equal(JSON.stringify({native,direct}),before);
assert.equal(bestWeight(combinedHistory([],[{date:'2026-12-19',lift:'Back Squat',setsComplete:true,sets:[{weight:160,reps:1}]}]),'squat'),160,'Legacy fully checked standalone history without row-level flags remains readable');
assert.equal(bestWeight(combinedHistory(native,direct.filter(x=>x.id!==500)),'squat'),157.5,'Deleting a saved direct session removes it from the aggregate');
assert.equal(bestWeight(combinedHistory([{date:'2026-12-19',exercises:[ex('Back Squat',[set(150,1)],{ascensionLink:{cycleId:'test',week:2}})]}],[{date:'2026-12-19',cycleId:'test',week:2,lift:'Back Squat',sets:[set(200,1)]}]),'squat'),150,'Legacy exact native mirror cannot override an edited workout');
const aliasSession={completedAt:'2026-12-19',exercises:[{exerciseName:'Barbell Squat',sets:[set(160,1)]}]};
assert.equal(bestWeight([aliasSession],'squat'),160);
assert.equal(strengthSeries([aliasSession]).series.squat[5],160);
for(const name of ['Back Squat (High Bar)','Back Squat (Barbell)','BB Back Squat','Low-Bar Barbell Squat'])assert.equal(mainLiftKind(name),'squat',name);
for(const name of ['Front Squat','Hack Squat','Smith Machine Squat','Bulgarian Split Squat','Paused Squat','Romanian Deadlift','Incline Bench Press','Dumbbell Bench Press'])assert.equal(mainLiftKind(name),null,name);
assert.equal(recordDate({timestamp:1766145600}),1766145600000);
assert.equal(recordDate({date:'',completedAt:'2026-12-19'}),Date.parse('2026-12-19'));
const mockStore={getItem:key=>key==='spartx_db'?JSON.stringify({sessions:native}):JSON.stringify({logs:direct,draft:{sets:[set(999,1)]}}),setItem:()=>{throw Error('Read-only');}};
assert.equal(bestWeight(readHistory(mockStore,[{exercises:[ex('Back Squat',[set(999,1)])]}]),'squat'),160,'Fresh persisted records override stale app memory; drafts ignored');
assert.equal(bestWeight(readHistory({getItem:()=>null},native),'squat'),157.5,'Unavailable storage safely falls back to native in-memory history');
console.log('PASS: screenshot reproduced from two saved sources, direct partial sets, stale mirrors/drafts/failed rows excluded, aliases, date fallback, fresh read-only storage');

// Regression modelling a completed secondary squat session.
// The primary-lift name did not change: only the programme role was technical.
const actualSecondary={id:610,date:'2026-12-19T12:00:00Z',name:'Secondary Squat & Bench - Week 2',
 exercises:[ex('Back Squat',[[100,4,6],[120,4,6.5],[140,3,7.5],[150,2,8],[160,1,9]].map(([weight,reps,rpe])=>({...set(weight,reps),rpe})),{
 notes:'Synthetic secondary technique fixture: target RPE 6',
 sxPowerbuildingSupport:{cycleId:'classic-cycle',week:2,day:4,repsMin:3,repsMax:3,targetRpe:6,weakPointTechnique:true,weakPointAdaptive:false,coordinatedSecondary:true,recoveryGuard:{nextHours:48},plannedSets:3}
 })]};
const originalHistory=JSON.stringify({native,actualSecondary});
const actualHistory=[...native,actualSecondary];
assert.equal(bestWeight(actualHistory,'squat'),160,'Actual recorded secondary 160kg single must count');
assert.deepEqual(strengthSeries(actualHistory).series.squat,[150,157.5,127.5,135,160,135],'Week of 14 December is no longer missing');
assert.equal(values(actualSecondary,'squat').length,5,'Every actual completed working set is eligible even if the plan was three reps at RPE 6');
assert.equal(JSON.stringify({native,actualSecondary}),originalHistory,'Do not change the programme, metadata or history');
for(const [kind,name,variant] of [['squat','Back Squat','Paused Squat'],['bench','Bench Press','Close-Grip Bench Press'],['deadlift','Deadlift','Deficit Deadlift']]){
 for(const metadata of [{sxPowerbuildingSupport:{weakPointTechnique:true,coordinatedSecondary:true}},{sxStrengthSizeCompanion:{weakPointTechnique:true}},{sxAscensionAccessory:{weakPointTechnique:true}},{sxPrimarySubstitution:{lift:'Other lift'}}]){
  const completed={date:'2026-12-19',exercises:[ex(name,[set(160,1),set(999,1,'Warm-up'),set(998,1,'Working Set',false),{...set(997,1),failed:true}],metadata),ex(variant,[set(996,1)],metadata)]};
  assert.equal(bestWeight([completed],kind),160,'Role cannot exclude an actual '+name+' or include an unrelated variant');
 }
}
console.log('PASS Build 560: secondary squat working-set regression, all actual main-lift roles included, variants/failed/unchecked/warmups excluded, original data preserved');
const estimateFixture=[
 bench('2026-12-07',[set(155,1),set(145,3)]),
 bench('2026-12-21',[set(160,1),set(150,3),set(145,4),set(155,11),set(999,1,'Warm Up'),set(999,3,'Working Set',false),{...set(999,2),failed:true}])
];
assert.equal(strengthSeries(estimateFixture,true).series.bench[5],165,'Weekly best Epley estimate wins over heavier single');
assert.equal(strengthSeries(estimateFixture,true).series.bench[4],null);
assert.equal(strengthSeries([bench('2026-12-21',[set(160,1)])],true).series.bench[5],160);
assert.equal(strengthSeries([bench('2026-12-21',[set(100,11)])],true).weeks.length,0);
assert.equal(bestWeight(estimateFixture,'bench'),160,'Actual all-time tiles remain actual weight');
console.log('PASS Build 568: Epley estimated trend, actual singles, comparable sets and missing weeks');
