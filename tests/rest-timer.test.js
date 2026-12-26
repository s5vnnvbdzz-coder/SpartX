/* node tests/rest-timer.test.js
   Regression tests against the actual rest planner embedded in index.html. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').resolve(__dirname,'../index.html'),'utf8');
const begin=src.indexOf('function isNumberedWorkoutSet(set){');
const end=src.indexOf('function attachRestCountdown(i,timer){',begin);
assert.ok(begin!==-1&&end>begin,'Rest planner functions must exist');
const section=src.slice(begin,end);
const working=(done=false)=>({type:'Working Set',done});
const warmup=(done=false)=>({type:'Warm-up',done});
const fixtures=[
 {name:'Bench Press',rest:120,sets:[warmup(true),warmup(false),working(),working()]},
 {name:'Back Squat',rest:150,sets:[working(),working()]},
 {name:'Lateral Raise',rest:60,sets:[working(),working()]},
 {name:'Deadlift',rest:120,notes:'Imported from AscensionX',sets:[warmup(true),working(),working()]},
 {name:'Overhead Press',rest:120,sets:[working(),working()]}
];
const rest=new Function('work',section+'\nreturn ascensionRestPlan;')(fixtures);
assert.deepEqual(rest(0),{seconds:120,phase:'WARM-UP'},'Warm-up defaults to baseline');
assert.deepEqual(rest(0,0),{seconds:120,phase:'WARM-UP'},'Intermediate warm-up has no boost');
assert.deepEqual(rest(0,1),{seconds:180,phase:'MAIN SETS'},'Boost after final warm-up');
assert.deepEqual(rest(0,2),{seconds:180,phase:'MAIN SETS'},'Boost after numbered working set');
assert.deepEqual(rest(1),{seconds:210,phase:'MAIN SETS'},'Saved-routine squats get 60s over baseline');
assert.deepEqual(rest(2),{seconds:60,phase:''},'Accessory intervals remain unchanged');
assert.deepEqual(rest(3,1),{seconds:180,phase:'MAIN SETS'},'AscensionX imports retain original boost');
assert.deepEqual(rest(4),{seconds:180,phase:'MAIN SETS'},'Overhead Press also gets routine boost');
console.log('PASS — SpartanX saved routine and main-set rest boost.');

const collapseStart=src.indexOf('function sxExerciseCompletion(');
const collapseEnd=src.indexOf('function syncCompletedExerciseCards()',collapseStart);
assert(collapseStart>=0&&collapseEnd>collapseStart);
const completion=new Function(src.slice(collapseStart,collapseEnd)+'\nreturn sxExerciseCompletion;')();
const valid=s=>s.weight>0&&s.reps>0;
const exercise={name:'Bench Press',sets:[{done:true,weight:60,reps:5,type:'Warm-up'},{done:false,weight:100,reps:5}]};
assert.equal(completion(exercise,true,false,valid).collapsed,false,'Partial exercise remains open');
exercise.sets[1].done=true;
assert.equal(completion(exercise,true,false,valid).collapsed,true,'Final checked set collapses exercise');
exercise.sxCompletedCardExpanded=true;
assert.equal(completion(exercise,true,false,valid).collapsed,false,'Manually reopened card stays open');
exercise.sets[1].done=false;
assert.equal(completion(exercise,true,false,valid).complete,false,'Unchecking a set reopens exercise');
assert.equal(exercise.sxCompletedCardExpanded,undefined,'Reset manual override when incomplete');
exercise.sets[1].done=true;
assert.equal(completion(exercise,true,false,valid).collapsed,true,'Recompletion collapses again');
exercise.sets.push({done:false,weight:100,reps:5});
assert.equal(completion(exercise,true,false,valid).collapsed,false,'Added set reopens exercise');
exercise.sets[2]={done:true,weight:100,reps:0};
assert.equal(completion(exercise,true,false,valid).collapsed,false,'Invalid set cannot trigger collapse');
exercise.sets[2].reps=5;
assert.equal(completion(exercise,true,false,valid).collapsed,true);
assert.equal(completion(exercise,true,true,valid).collapsed,false,'Historical edits remain open');
assert.equal(completion(exercise,false,false,valid).collapsed,false,'No active session means no collapse');
assert.equal(completion({name:'Empty',sets:[]},true,false,valid).collapsed,false);
assert(src.includes('refreshAdaptiveSetGuidance();syncCompletedExerciseCards();'));
assert(src.includes('exercise.sxCompletedCardExpanded=state.collapsed;syncCompletedExerciseCards();saveDraft();'));
console.log('PASS — completed exercise collapse, reopen and valid-set checks.');

// Exercise completion and workout persistence use the same real validation.
// Weighted Dip may be performed with no added load before loading the belt.
const validationStart=src.indexOf('const BODYWEIGHT_EXERCISES=');
const validationEnd=src.indexOf('const categories=',validationStart);
assert(validationStart>=0&&validationEnd>validationStart);
const tracked=new Function('window',src.slice(validationStart,validationEnd)+'\nreturn isValidTrackedSet;')({});
const dip={name:'Weighted Dip',sets:[
 {done:true,weight:'',reps:12,rpe:6.5},
 {done:true,weight:0,reps:12,rpe:6.5},
 {done:true,weight:25,reps:9,rpe:7.5},
 {done:false,weight:25,reps:9,rpe:8.5}
]};
assert.equal(completion(dip,true,false,tracked).completed,3);
assert.equal(completion(dip,true,false,tracked).collapsed,false);
dip.sets[3].done=true;
assert.deepEqual(completion(dip,true,false,tracked),{completed:4,total:4,complete:true,collapsed:true});
assert.equal(dip.sets.filter(s=>s.done&&tracked(s,dip.name)).length,4,'All completed sets are eligible for saving');
assert.equal(tracked({weight:0,reps:12},'Bench Press'),false,'Loaded exercises still require positive weight');
assert.equal(tracked({weight:-5,reps:12},dip.name),false);
assert.equal(tracked({weight:0,reps:0},dip.name),false);
assert.equal(tracked({weight:25,reps:''},dip.name),false);
dip.sets[0].done=false;
assert.equal(completion(dip,true,false,tracked).collapsed,false);
dip.sets[0].done=true;
assert.equal(completion(dip,true,false,tracked).collapsed,true);
console.log('PASS — mixed bodyweight/weighted dips count all four sets and collapse without weakening load validation.');
