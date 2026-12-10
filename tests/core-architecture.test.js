'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const window={};vm.runInNewContext(fs.readFileSync('assets/core/core-runtime-0.4.0.js','utf8'),{window});
const A=window.SXCore.architecture,P=window.SXCore.powerProgramme;
const c=(id,penalty,issues=[],eligible=true)=>({id,penalty,issues,eligible});
assert.equal(A.rank([c('invalid',0,['missing primary']),c('valid',10)]).winner.id,'valid');
assert.equal(A.rank([c('invalid',0,['missing primary']),c('ineligible',1,[],false)]).winner,null);
assert.equal(A.rank([c('old',101),c('new',100)],{previousId:'old',relativeMargin:.05}).winner.id,'old');
assert.equal(A.rank([c('old',120),c('new',100)],{previousId:'old',relativeMargin:.05}).winner.id,'new');
assert.equal(A.rank([c('old',100,['invalid']),c('new',101)],{previousId:'old',relativeMargin:.05}).winner.id,'new');
const x=(name,extra={})=>({name,sets:3,...extra}),bench=x('Bench Press',{priority:0}),row=x('Iso-Lateral Row',{priority:1}),pause=x('Paused Bench Press',{priority:0});
const input=[bench,row,pause],snapshot=JSON.stringify(input);
assert.equal(A.sequence(input,e=>e.priority).map(e=>e.name).join('|'),'Bench Press|Paused Bench Press|Iso-Lateral Row');assert.equal(JSON.stringify(input),snapshot);
const pinned=x('Romanian Deadlift',{tmPercent:45,priority:1});assert.equal(A.sequence([row,pinned,pause],e=>e.priority)[1],pinned);
const result=A.audit([{exercises:[bench,pause]},{exercises:[x('Close-Grip Bench Press')]},{exercises:[x('Deadlift'),x('Romanian Deadlift')]}],{requiredLifts:['Bench Press','Deadlift'],maxVariations:2});
assert.equal(result.exposure[0].days.length,2);assert.equal(result.exposure[1].days.length,1);assert.equal(result.issues.length,0);
assert.ok(A.audit([{exercises:[bench,pause,x('Close-Grip Bench Press')]}],{requiredLifts:['Bench Press','Back Squat'],maxVariations:2}).issues.length===2);
let checked=0;
for(const days of [3,4,5,6])for(const experience of ['beginner','intermediate','experienced','advanced'])for(const goal of ['bodybuilding','powerbuilding'])for(let mask=0;mask<16;mask++){
 const cfg=P.makeConfig({days,experience,goal});
 // The configuration factory may use defaults; set explicit test dimensions.
 cfg.days=days;cfg.experience=experience;cfg.goal=goal;
 for(const [i,n] of P.LIFTS.entries()){cfg.lifts[n].active=!!(mask&(1<<i));cfg.lifts[n].max=[185,215,160,105][i];}
 const result=P.chooseProgramme(cfg);
 assert.equal(result.issues.length,0,JSON.stringify({days,experience,goal,mask,issues:result.issues}));assert.equal(result.plan.length,12*days);
 assert.equal(cfg.optimisation.architecture.candidates.length,3);
 const selected=cfg.optimisation.architecture.candidates.find(c=>c.split===cfg.optimisation.architecture.selected);
 assert.ok(selected, 'Selected architecture must be an evaluated candidate');
 assert.equal(selected.issues.length,0,JSON.stringify({days,experience,goal,mask,selected}));
 checked++;
}
assert.equal(checked,512,'All optional-lift masks across both POWER goals, experience levels and day counts must be tested');
console.log('CORE architecture:',checked,'POWER candidate configurations; rank, exposure, sequencing and continuity checks passed.');

const C=window.SXCore,log=(week,rpe,programmeId='p')=>({date:'2026-11-'+String(week+10).padStart(2,'0'),exercises:['Bench Press','Seated Leg Curl'].map(name=>({name,programmeLink:{system:'adaptive-block',programmeId,week,dayId:'d',exerciseName:name,role:name==='Bench Press'?'primary':'assistance',plannedSets:2,repsMin:5,targetRpe:8},sets:[1,2].map(()=>({weight:60,reps:5,rpe,done:true,type:'Working Set'}))}))});
const logs=[log(1,8),log(2,8),log(1,8,'older')],before=JSON.stringify(logs);
assert.equal(C.reviewBlock(logs,{programmeId:'p',beforeWeek:3}).status,'maintain-planned-transition');
assert.equal(C.reviewBlock(logs,{programmeId:'p',beforeWeek:2}).status,'insufficient-evidence');
assert.equal(C.reviewBlock([log(1,9.5),log(2,9.5)],{programmeId:'p',beforeWeek:3}).status,'recovery-review');
assert.equal(C.reviewBlock([log(1,9.5)],{programmeId:'p',beforeWeek:3}).status,'insufficient-evidence');
assert.equal(C.reviewBlock(logs,{programmeId:'p',beforeWeek:3}).programmeCount,2);
assert.equal(JSON.stringify(logs),before);
assert.equal(C.reviewBlock(logs,{programmeId:'p',beforeWeek:3,lowReadiness:true}).status,'recovery-review');
console.log('CORE block review: missing evidence, repeated difficulty, history preservation and cross-programme count checked.');
