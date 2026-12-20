'use strict';const assert=require('node:assert/strict');const {strengthSeries,values,bestWeight}=require('./apex-dashboard.js');
const set=(weight,reps,type='Working Set',done=true)=>({weight,reps,type,done});const ex=(name,sets,extra={})=>({name,sets,...extra});
const sessions=[{date:'2026-10-26T12:00:00Z',exercises:[ex('Back Squat',[set(160,3),set(999,1,'Warm Up'),set(999,1,'Working Set',false)])]},{date:'2026-11-02T10:00:00Z',exercises:[ex('Bench Press',[set(130,3)]),ex('Bench Press',[set(999,1)],{sxPowerbuildingSupport:{week:2,weakPointTechnique:true}})]},{date:'2026-11-03T10:00:00Z',exercises:[ex('Conventional Deadlift',[set(190,2)])]},{date:'2026-11-05T10:00:00Z',exercises:[ex('Bench Press',[set(140,2),set(100,12)])]},{date:'2026-11-30T10:00:00Z',exercises:[ex('Back Squat',[set(185,1)]),ex('Paused Bench Press',[set(999,1)])]}];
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
console.log('PASS: heaviest load first, reps break ties, real singles, six aligned weeks, warm-ups and support excluded, no mutations');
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
const secondary={date:'2026-12-19',exercises:[ex('Benchpress',[set(150,1)],{sxPowerbuildingSupport:{coordinatedSecondary:true}}),ex('Bench Press',[set(999,1)],{sxPrimarySubstitution:true}),ex('Incline Bench Press',[set(998,1)]),ex('Sumo Barbell Deadlift',[set(180,1)])]};
assert.equal(bestWeight([secondary],'bench'),150);
assert.equal(bestWeight([secondary],'deadlift'),180);
assert.equal(bestWeight([{date:'2026-12-19',exercises:[ex('Back Squat',[set(160,1)],{ascensionLink:{week:6}})]}],'squat'),160,'A genuine completed lift cannot be hidden by a week number');
console.log('PASS: all six deadlift weeks, manual squat alias, programme-independent actual best, valid secondary exposure, exclusions and no mutation');
