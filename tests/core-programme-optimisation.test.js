'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),window={};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/core/core-runtime-0.4.0.js'),'utf8'),{window});
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/bodybuilding/physique-programmes.js'),'utf8'),{window});
const C=window.SXCore,O=C.optimisation,P=C.powerProgramme,M=window.SXPhysiqueProgrammes;
assert.equal(O.VERSION,'0.5.0');
for(const e of C.exerciseIntelligence.list()){const v=O.evidenceFor(e.name);assert.equal(v.ratings.grade,'E');assert.ok(v.claims.length);}
let generated=0,corrected=0;
for(const mode of ['aesthetic','hybrid'])for(const days of [3,4,5])for(const experience of ['beginner','intermediate','experienced','advanced'])for(const mask of mode==='aesthetic'?[0]:[1,2,4,8,7,15]){
 const lifts=Object.fromEntries(P.LIFTS.map((n,i)=>[n,{active:!!(mask&(1<<i)),max:[185,215,160,105][i]}]));
 const p=M.create({mode,days,experience,lifts});
 assert.equal(p.baseline.length,12*days);assert.equal(P.validatePlan(p.baseline,p.config,0).length,0);
 assert.equal(p.config.goal,mode==='aesthetic'?'bodybuilding':'powerbuilding');
 for(const d of p.baseline){const o=d.sharedCore?.optimisation;if(o){assert.ok(o.after<=o.before+1e-7);corrected+=o.changes.length;}if(d.week===12)assert.equal(o,undefined);}
 const legacy=P.clone(p.config);delete legacy.coreOptimisation;delete legacy.goal;
 const old=P.generate(legacy);const same=P.generate(legacy,[],1,old);
 assert.equal(JSON.stringify(same[0]),JSON.stringify(old[0]));
 assert.ok(old.every(d=>!d.sharedCore?.optimisation));
 const locked=P.clone(p.baseline[1]);const regen=P.generate(P.clone(p.config),[],1,p.baseline,locked);
 assert.equal(JSON.stringify(regen[0]),JSON.stringify(p.baseline[0]));assert.equal(JSON.stringify(regen[1]),JSON.stringify(locked));
 const d=M.prescribe(p,1,'day-1');assert.ok(M.logger(p,d).every(e=>e.sets.length>0));
 generated++;
}
assert.ok(corrected>0);
const sample=[1,2,3].map((week,i)=>({id:i,week,completedAt:'2026-11-'+String(10+i).padStart(2,'0'),exercises:[{name:'Seated Leg Curl',sets:3,targetReps:10,targetRpe:8,actual:[1,2,3].map(()=>({weight:60,reps:10,rpe:8}))}]}));
assert.equal(O.athleteResponse(sample,{beforeWeek:4}).byExercise['seatedlegcurl||3'].status,'stable-tolerated');
assert.equal(Object.keys(O.athleteResponse(sample,{beforeWeek:3}).byExercise).length,0);
const difficult=JSON.parse(JSON.stringify(sample));for(const l of difficult.slice(1))for(const s of l.exercises[0].actual)s.rpe=10;
assert.equal(O.athleteResponse(difficult,{beforeWeek:4}).byExercise['seatedlegcurl||3'].status,'repeated-difficulty');
console.log('CORE 0.5:',generated,'generation configurations; accepted corrections:',corrected,'; protected plans and athlete evidence checked.');
