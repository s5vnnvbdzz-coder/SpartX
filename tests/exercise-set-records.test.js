'use strict';
const assert=require('node:assert/strict');
const {setRecords}=require('../assets/exercises/exercise-stats-layout.js');
const set=(weight,reps,extra={})=>({weight,reps,type:'Working Set',done:true,...extra});
const points=[{date:'2025-01-01',sets:[set(155,2),set(145,3),set(110,10),set(0,6)]},
 {date:'2026-12-26',sets:[set(160,1),set(150,3),set(145,4),set(130,7),set(120,8),set(100,11),set(999,1,{done:false}),set(999,2,{failed:true}),set(999,3,{type:'Warm Up'}),set(999,4,{completed:false}),set(999,5,{type:'Failed Attempt'}),set(999,6,{durationSeconds:30})]},
 {isLive:true,sets:[set(999,1)]}];
const original=JSON.stringify(points);
assert.deepEqual(setRecords(points),[160,155,150,145,null,0,130,120,null,110]);
assert.deepEqual(setRecords([]),Array(10).fill(null));
assert.equal(JSON.stringify(points),original);
console.log('PASS: all-time exact-rep records, no inferred records, valid zero load, exclusions and read-only input.');
