'use strict';
const assert=require('node:assert/strict');
global.window=global;require('../assets/workouts/session-achievements.js');
const {summarize,availableYears,longestStreak}=require('../assets/profile/year-review.js');
const now=new Date(2026,11,30,12),options={now,achievements:global.SpartanXSessionAchievements,
 isCardio:n=>n==='Bike',
 validSet:(s,n)=>n==='Bike'?s.durationSeconds>0:s.type==='Isometric Hold'?s.durationSeconds>0:Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number(s.reps)>0};
const set=(weight,reps,extra={})=>({weight,reps,done:true,...extra});
const exercise=(name,...sets)=>({name,sets});
const session=(id,date,exercises,duration=3600)=>({id,date,exercises,duration});
const entries=[
 session('before','2025-12-28',[exercise('Bench Press',set(100,5))]),
 session('a','2026-01-05',[exercise('Bench Press',set(105,5),set(20,10,{type:'Warm-up'}),set(500,5,{done:false})),exercise('Bike',{type:'Cardio',done:true,durationSeconds:1800}),exercise('Push-Up',set(0,10))]),
 session('b','2026-01-12',[exercise('Bench Press',set(105,6)),exercise('Bench Press',set(100,5)),exercise('Bench Press Static Hold',set(250,0,{type:'Isometric Hold',durationSeconds:10}) )],1800),
 session('c','2026-01-26',[exercise('Bench Press',set(105,6)),exercise('Deadlift',set(160,3))],2700),
 session('invalid','2026-02-02',[exercise('Bench Press',set(200,1,{done:false}))]),
 session('bad-date','bad-date',[exercise('Bench Press',set(200,1))]),
 session('future','2027-01-01',[exercise('Bench Press',set(200,1))])
];
entries.push(structuredClone(entries[1]));
const prior=JSON.stringify(entries),r=summarize(entries,2026,options);
assert.equal(r.workouts,3);assert.equal(r.duration,8100);
assert.equal(r.volume,105*5+20*10+105*6+100*5+105*6+160*3);
assert.equal(r.reps,5+10+10+6+5+6+3);
assert.equal(r.prCount,2,'actual PRs only, no Epley double count or first baseline');
assert.deepEqual(r.favourite,{name:'Bench Press',sessions:3});
assert.equal(r.activeWeeks,3);assert.equal(r.longestStreak,2);
assert.equal(r.recentPRs[0].kg,105);assert.equal(r.recentPRs[0].reps,6);
assert.equal(JSON.stringify(entries),prior,'never mutates workout history');
assert.deepEqual(availableYears(entries,now),[2026,2025]);
assert.equal(summarize(entries,2025,options).prCount,0);
assert.equal(summarize(entries,2024,options).workouts,0);
assert.equal(summarize([],2026,options).favourite,null);
assert.equal(longestStreak(new Set([7,14,21,35,42])),3);
const boundary=[session('sun','2025-12-28',[exercise('Bench Press',set(100,5))]),
 session('thu','2026-01-01',[exercise('Bench Press',set(100,5))]),
 session('mon','2026-01-05',[exercise('Bench Press',set(100,5))])];
assert.equal(summarize(boundary,2026,options).longestStreak,2);
assert.equal(summarize(boundary,2026,options).workouts,2);
console.log('Year Review: saved sets, historical PRs, year boundaries, volume, duration, reps, streak, favourite, duplicates and immutability passed.');
