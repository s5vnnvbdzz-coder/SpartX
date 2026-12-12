/* node assets/ascension/adaptive-priority.test.js */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const code=fs.readFileSync(path.join(__dirname,'adaptive-programming.js'),'utf8');
const id='2026-11-21T12:00:00.000Z';
function boot(lifts=['Back Squat','Bench Press','Deadlift'],week=1) {
 const values=new Map([['ascensionx_strength_v1',JSON.stringify({cycle:{
  created:id,exercises:lifts,weeks:Object.fromEntries(lifts.map(lift=>[lift,week])),currentWeek:week
 },logs:[]})]]);
 const storage={getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,String(value)),snapshot:()=>Object.fromEntries(values)};
 const win={localStorage:storage,addEventListener(){}};
 const context=vm.createContext({window:win});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'selection-quality.js'),'utf8'),context,{filename:'selection-quality.js'});
 vm.runInContext(code,context,{filename:'adaptive-programming.js'});
 return {A:win.SXAscensionAdaptive,storage};
}
const names=slot=>slot.exercises.map(ex=>ex.name);
const signature=schedule=>schedule.slots.map(slot=>[slot.day,slot.title,
 ...slot.exercises.map(e=>e.name+':'+e.sets)].join('|')).join('\n');
let passed=0;
function check(name,fn){fn();passed++;console.log('PASS '+name);}
check('draft goal priority changes the actual prescription before a cycle exists',()=>{
 const {A,storage}=boot();
 const opts={enabled:true,days:4};
 const result=['strength','balanced','hypertrophy'].map(focus=>
  A.previewSchedule(['Back Squat','Bench Press','Deadlift'],{...opts,focus},null,storage));
 assert(result.every(x=>x.valid&&x.slots.length===4));
 assert.equal(new Set(result.map(signature)).size,3);
 assert(result[2].slots[1].exercises.some(x=>x.name==='Machine Chest Press'));
 assert(result[1].slots[1].exercises.some(x=>x.name==='Machine Chest Press'));
 const strengthPress=result[0].slots[1].exercises.find(x=>x.name==='Incline Dumbbell Press');
 assert(strengthPress,'Strength bench assistance includes the controlled incline press in loading weeks');
 assert.equal(strengthPress.sets,3);
 assert.equal(strengthPress.targetRpe,7);
});
check('all priorities produce different fifth-day content from Saturday',()=>{
 const {A,storage}=boot();
 for(const focus of ['strength','balanced','hypertrophy']){
  const p=A.previewSchedule(['Back Squat','Bench Press','Deadlift'],{enabled:true,focus,days:5},null,storage);
  assert.equal(p.slots.length,5);
  assert.equal(p.slots[3].day,'SAT');
  assert.equal(p.slots[4].day,'SUN');
  assert.equal(p.slots[3].kind,'support');
  assert.equal(p.slots[4].kind,'support');
  const saturday=new Set(names(p.slots[3]));
  const sunday=names(p.slots[4]);
  assert(sunday.length>=2);
  assert(sunday.every(n=>!saturday.has(n)),focus+' repeats Saturday exercises on Sunday');
  assert(p.slots[4].exercises.every(e=>e.sets<=2),focus+' Sunday support is not low fatigue');
  assert(p.slots[3].exercises.every(e=>e.sets>=2),focus+' Saturday support disappeared');
 }
});
check('live schedule agrees with editor preview for selected priority and 5-day structure',()=>{
 const {A,storage}=boot(['Back Squat','Bench Press','Deadlift'],2);
 for(const focus of ['strength','balanced','hypertrophy']){
  A.save({enabled:true,focus,days:5},storage);
  const settings=A.read(id,storage);
  const actual=A.schedule(null,storage);
  const editor=A.previewSchedule(['Back Squat','Bench Press','Deadlift'],settings,A.activeCycle(storage),storage);
  assert(actual.valid&&editor.valid);
  assert.equal(actual.slots.length,5);
  for(let i=0;i<actual.slots.length;i++){
   assert.deepEqual(names(actual.slots[i]),names(editor.slots[i]),focus+' day '+(i+1)+' differed from editor preview');
   assert.deepEqual(Array.from(actual.slots[i].exercises,e=>e.sets),
      Array.from(editor.slots[i].exercises,e=>e.sets));
  }
 }
});
check('different focus choices alter live assistance, not only labels',()=>{
 const {A,storage}=boot();
 let previews=[];
 for(const focus of ['strength','balanced','hypertrophy']){
  A.save({enabled:true,focus,days:4},storage);
  previews.push(signature(A.schedule(null,storage)));
 }
 assert.equal(new Set(previews).size,3);
});
check('deadlift assistance includes exactly one controlled RDL and no second heavy pull',()=>{
 const {A,storage}=boot();
 for(const focus of ['strength','balanced','hypertrophy']){
  A.save({enabled:true,focus,days:4},storage);
  const ex=A.plan('Deadlift',1,{},storage);
  assert.deepEqual(Array.from(ex,x=>x.name),
   ['Romanian Deadlift','Lat Pulldown','Seated Leg Curl']);
  const rdl=ex[0];
  assert.equal(rdl.sets,3,focus+' RDL working sets');
  assert.equal(rdl.min,8,focus+' RDL repetitions');
  assert.equal(rdl.max,8,focus+' RDL repetitions');
  assert.equal(rdl.tmPercent,45,focus+' RDL must stay at 45% TM');
  assert.equal(rdl.targetRpe,7,focus+' RDL target effort');
  assert(ex.slice(1).every(x=>!/good morning|deadlift|squat/i.test(x.name)),
   focus+' no extra heavy hinge after prescribed controlled RDL');
 }
});
check('four main lifts in five days still use exactly four main sessions and one distinct support',()=>{
 const lifts=['Back Squat','Bench Press','Deadlift','Overhead Press'];
 const {A,storage}=boot(lifts);
 A.save({enabled:true,focus:'balanced',days:5},storage);
 const scheduled=A.schedule(null,storage);
 assert.equal(scheduled.slots.filter(s=>s.kind==='ascension').length,4);
 assert.equal(scheduled.slots.filter(s=>s.kind==='support').length,1);
 assert.equal(scheduled.slots[3].kind,'support');
 assert.equal(scheduled.slots[3].day,'FRI');
 assert.equal(scheduled.slots[4].lift,'Overhead Press');
 assert.equal(scheduled.slots[4].day,'SUN');
 assert(scheduled.slots[3].exercises.length>=2);
});
check('scheduling and editor preview do not alter existing AscensionX main cycle',()=>{
 const {A,storage}=boot();
 const before=storage.getItem('ascensionx_strength_v1');
 A.previewSchedule(['Back Squat','Bench Press','Deadlift'],{enabled:true,focus:'hypertrophy',days:5},null,storage);
 A.save({enabled:true,focus:'hypertrophy',days:5},storage);
 A.schedule(null,storage);
 assert.equal(storage.getItem('ascensionx_strength_v1'),before);
});
check('editing existing cycle lift choices preserves individual weeks in preview',()=>{
 const {A,storage}=boot(['Back Squat','Bench Press','Deadlift'],3);
 A.save({enabled:true,focus:'balanced',days:5},storage);
 const selected=['Back Squat','Bench Press','Deadlift','Overhead Press'];
 const plan=A.previewSchedule(selected,{enabled:true,focus:'balanced',days:5},A.activeCycle(storage),storage);
 assert.equal(plan.slots[0].week,3);
 assert.equal(plan.slots[1].week,3);
 assert.equal(plan.slots[2].week,3);
 assert.equal(plan.slots[3].week,1);
 assert.equal(plan.slots[4].kind,'support');
});
check('Week 6 removes normal accessories and standalone assistance, retaining capped technique work',()=>{
 const {A,storage}=boot(['Back Squat','Bench Press','Deadlift'],6);
 A.save({enabled:true,focus:'hypertrophy',days:5},storage);
 const result=A.schedule(null,storage);
 assert.equal(result.slots.filter(x=>x.kind==='support').length,2);
 for(const slot of result.slots){
  assert.equal(slot.exercises.length,slot.kind==='support'?0:1);
  assert.ok(slot.exercises.every(e=>e.deloadSupport===true&&e.sets>=1&&e.sets<=2&&e.targetRpe===6&&e.tmPercent<=50));
 }
});
check('preview only creates the requested number of support sessions',()=>{
 const {A,storage}=boot();
 for(const days of [3,4,5]){
  const p=A.previewSchedule(['Back Squat','Bench Press','Deadlift'],{enabled:true,focus:'balanced',days},null,storage);
  assert.equal(p.slots.length,days);
  assert.equal(p.slots.filter(x=>x.kind==='support').length,days-3);
 }
});
console.log('Passed '+passed+' AscensionX priority and support-day regression checks.');
