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

 // CORE 1.0 experimental policies: explicit opt-in; legacy prescriptions unchanged.
assert.equal(C.methodology('powerlifting').peak,true);
assert.equal(C.methodology('bodybuilding').peak,false);
assert.ok(C.methodology('powerlifting').specificity>C.methodology('bodybuilding').specificity);
assert.ok(C.methodology('bodybuilding').coverage>C.methodology('powerlifting').coverage);
assert.equal(C.methodology('unknown'),null);
const fatigueDays=[{name:'Press A',exercises:[{name:'Bench Press',sets:4,targetRpe:9}]},{name:'Press B',exercises:[{name:'Bench Press',sets:4,targetRpe:9}]}];
const original=JSON.stringify(fatigueDays);
const adjacent=C.fatigueAudit(fatigueDays,{dayOffsets:[0,1]});
assert.ok(adjacent.penalty>0);
assert.equal(C.fatigueAudit(fatigueDays,{dayOffsets:[0,4]}).penalty,0);
assert.equal(C.fatigueAudit(fatigueDays).scheduleKnown,false);
assert.equal(JSON.stringify(fatigueDays),original);
const completed=C.fatigueAudit([{exercises:[{name:'Bench Press',sets:[{type:'Warm-up',done:true,rpe:8},{type:'Working Set',done:false,rpe:10},{type:'Working Set',done:true,rpe:8}]}]}],{mode:'completed',dayOffsets:[0]});
assert.equal(completed.days[0].total,1);
assert.equal(C.fatigueAudit([{exercises:[{name:'Bench Press',sets:[{done:true}]}]}],{mode:'completed',dayOffsets:[0]}).missingEffort.length,1);
const draft={name:'Bench Press',compound:true,secondary:false,reps:'3',targetRpe:8.5,weight:100};
const legacy=P.COREExperience.prescribe(draft,{experience:'advanced',goal:'bodybuilding'},10);
assert.equal(legacy.reps,'3');
const hypertrophy=P.COREExperience.prescribe(draft,{experience:'advanced',goal:'bodybuilding',corePolicyVersion:'1.0'},10);
assert.equal(hypertrophy.reps,'6');assert.ok(hypertrophy.weight<=draft.weight);
assert.equal(P.COREExperience.prescribe(draft,{experience:'advanced',goal:'powerbuilding',corePolicyVersion:'1.0'},10).reps,'3');
assert.equal(P.COREExperience.prescribe(draft,{experience:'advanced',goal:'bodybuilding',corePolicyVersion:'1.0'},12),draft);
for(const goal of ['bodybuilding','powerbuilding']){
 const cfg=P.makeConfig();cfg.days=4;cfg.experience='advanced';cfg.goal=goal;cfg.corePolicyVersion='1.0';
 cfg.lifts.Squat.active=true;cfg.lifts.Squat.max=185;cfg.lifts['Bench Press'].max=160;
 const result=P.chooseProgramme(cfg);assert.equal(result.issues.length,0,JSON.stringify(result.issues));
 assert.equal(result.plan.length,48);
 if(goal==='bodybuilding')assert.ok(result.plan.filter(s=>s.week!==12).flatMap(s=>s.exercises).filter(e=>e.compound&&!e.calibration).every(e=>parseInt(e.reps,10)>=6));
}
console.log('CORE 1.0 experimental methodology and fatigue checks passed.');

const D=C.assistance.methodologyDose;
const spec={sets:3,min:8,targetRpe:8};
const record=(rpe,weight=50,reps=8)=>({sets:Array.from({length:3},()=>({weight,reps,rpe,done:true}))});
const base={cost:1,effective:5,floor:8,ceiling:14};
const controlled=[record(8),record(8),record(8)],difficulty=[record(9.5),record(9.5)];
assert.equal(D(spec,controlled.slice(0,2),{...base,goal:'powerlifting'}).delta,1);
assert.equal(D(spec,controlled.slice(0,2),{...base,goal:'bodybuilding'}).delta,0);
assert.equal(D(spec,controlled,{...base,goal:'bodybuilding'}).delta,1);
assert.equal(D(spec,[record(8,55),record(8,52.5),record(8,50)],{...base,goal:'bodybuilding'}).delta,0,'Progressing loads should not trigger plateau volume addition');
assert.equal(D(spec,controlled,{...base,goal:'powerlifting',intensification:true}).delta,0);
assert.equal(D(spec,difficulty,{...base,goal:'powerlifting',intensification:true}).delta,-1);
assert.equal(D(spec,difficulty,{...base,effective:10,goal:'bodybuilding'}).delta,-1);
for(const goal of ['powerlifting','bodybuilding']){
 assert.equal(D(spec,difficulty,{...base,goal,protected:true,highFatigue:true}).delta,0);
 assert.equal(D(spec,controlled,{...base,goal,recovery:true}).delta,0);
 assert.equal(D(spec,controlled,{...base,goal,highFatigue:true}).delta,0);
 assert.equal(D(spec,[record(null),record(8),record(8)],{...base,goal}).delta,0);
}
assert.equal(C.optimisation.band('Side delts','bodybuilding','intermediate','Side delts').min,C.optimisation.band('Side delts','bodybuilding','intermediate').min+2);
assert.equal(C.optimisation.band('Side delts','powerlifting','intermediate','Side delts').min,C.optimisation.band('Side delts','powerlifting','intermediate').min);
const physiqueWindow=window;
vm.runInNewContext(fs.readFileSync('assets/bodybuilding/physique-programmes.js','utf8'),{window:physiqueWindow});
const physique=physiqueWindow.SXPhysiqueProgrammes;
const aesthetic=physique.create({mode:'aesthetic',days:4,experience:'intermediate',priority:'Side delts'});
assert.equal(aesthetic.config.corePolicyVersion,'1.0');
assert.equal(aesthetic.config.musclePriority,'Side delts');
assert.equal(aesthetic.baseline.length,48);
assert.ok(aesthetic.baseline.every(day=>day.exercises.every(e=>!e.compound)));
assert.equal(P.validatePlan(aesthetic.baseline,aesthetic.config,0).length,0);
const lockedSnapshot=JSON.stringify(aesthetic.baseline);
physique.plan(aesthetic,[]);
assert.equal(JSON.stringify(aesthetic.baseline),lockedSnapshot);
console.log('CORE methodology dose, priority bands, real AestheticX adapter and baseline preservation checked.');

const responseHistory=[];
const bodyExposure=(pid,w,name,kg,rpe,equipment='machine-a',recovery=false)=>({id:pid+'-'+w+'-'+name+'-'+equipment,date:'2026-10-'+String(w+1).padStart(2,'0'),exercises:[{name,equipmentId:equipment,programmeLink:{system:'adaptive-block',programmeId:pid,mode:'aesthetic',week:w,dayId:'day-1',exerciseName:name,role:'assistance',plannedSets:3,repsMin:8,prescribedReps:8,targetRpe:8,recovery},sets:Array.from({length:3},()=>({weight:kg,reps:8,rpe,done:true,type:'Working Set'}))}]});
responseHistory.push(bodyExposure('old',1,'Machine Chest Press',50,8),bodyExposure('old',2,'Machine Chest Press',52.5,8),bodyExposure('new',3,'Machine Chest Press',55,8),bodyExposure('new',4,'Machine Chest Press',100,8,'machine-b'));
const responseBefore=JSON.stringify(responseHistory),model=C.responseProfile(responseHistory,{goal:'bodybuilding'});
assert.equal(model.programmeCount,2);assert.equal(model.observations,4);
assert.equal(model.exerciseResponses.find(x=>x.equipment==='machine-a').status,'improving');
assert.equal(model.exerciseResponses.find(x=>x.equipment==='machine-b').status,'learning');
assert.equal(JSON.stringify(responseHistory),responseBefore);
assert.equal(C.responseProfile(responseHistory,{goal:'powerlifting'}).observations,0);
const difficult=[1,2].flatMap(w=>['Machine Chest Press','Leg Press','Seated Leg Curl'].map(name=>bodyExposure('trial',w,name,50,9.5)));
const phaseOptions={programmeId:'trial',goal:'bodybuilding',week:3,phase:'Foundation',completeWeeks:true};
assert.equal(C.phaseDecision(C.responseProfile(difficult),phaseOptions).action,'recovery-week');
assert.equal(C.phaseDecision(C.responseProfile(difficult),{...phaseOptions,completeWeeks:false}).action,'maintain');
assert.equal(C.phaseDecision(C.responseProfile(difficult),{...phaseOptions,fixedRecovery:true}).action,'maintain');
const local=difficult.map(s=>({...s,exercises:s.exercises.map(e=>({...e,sets:e.sets.map(z=>({...z,rpe:e.name==='Machine Chest Press'?9.5:8}))}))}));
assert.equal(C.phaseDecision(C.responseProfile(local),phaseOptions).action,'local-recovery');
const withRecovery=[...difficult,bodyExposure('trial',2,'Machine Chest Press',40,6,'machine-recovery',true)];
// Recovery is separately linked, not an invitation to schedule another recovery week.
assert.equal(C.phaseDecision(C.responseProfile(withRecovery),phaseOptions).action,'maintain');
const strengthHistory=[1,2].flatMap(w=>['Bench Press','Back Squat'].map(name=>({date:'2026-10-'+String(w+10),exercises:[{name,ascensionLink:{cycleId:'2026-10-01T00:00:00Z',week:w,lift:name,plannedSets:[{weight:100,reps:5},{weight:90,reps:5}],targetRpe:8},sets:[{type:'Top Set',weight:100,reps:5,rpe:9.5,done:true},{type:'Backdown Set',weight:90,reps:5,rpe:9.5,done:true}]}]})));
assert.equal(C.phaseDecision(C.responseProfile(strengthHistory),{programmeId:'2026-10-01T00:00:00Z',goal:'powerlifting',week:3,completeWeeks:true}).action,'review-strength-phase');
const pHistory=[];
for(let i=0;i<aesthetic.days*2;i++){
 const d=aesthetic.baseline[i],day={...d,id:'day-'+d.day,slot:d.id,recovery:false};
 pHistory.push({id:'trial-slot-'+i,date:'2026-10-'+String(i+1).padStart(2,'0'),exercises:physique.logger(aesthetic,day).map(e=>({...e,sets:e.sets.map(z=>({...z,weight:'50',rpe:9.5,done:true}))}))});
}
const savedBefore=JSON.stringify(pHistory),planBefore=JSON.stringify(aesthetic.baseline),recoveryPlan=physique.plan(aesthetic,pHistory),nextSlot=aesthetic.days*2;
assert.ok(['local-recovery','recovery-week'].includes(recoveryPlan[nextSlot].phaseDecision.action),JSON.stringify(recoveryPlan[nextSlot].phaseDecision));
assert.ok(recoveryPlan.slice(nextSlot,nextSlot+aesthetic.days).some(d=>d.exercises.some(e=>e.adaptiveRecovery&&e.targetRpe===6)));
assert.equal(JSON.stringify(pHistory),savedBefore);assert.equal(JSON.stringify(aesthetic.baseline),planBefore);
assert.equal(JSON.stringify(recoveryPlan.slice(0,nextSlot)),JSON.stringify(aesthetic.baseline.slice(0,nextSlot)));
const oldPhysique={...aesthetic,config:{...aesthetic.config,adaptivePeriodisation:undefined}};
assert.ok(physique.plan(oldPhysique,pHistory).every(d=>!d.phaseDecision));
console.log('Cross-cycle athlete evidence, equipment isolation, phase review, recovery protections and actual AestheticX integration checked.');

vm.runInNewContext(fs.readFileSync('assets/bodybuilding/adaptive-blocks.js','utf8'),{window});
const Blocks=window.SXAdaptiveBlocks;
const classic={profile:{max:{'Bench Press':160,'Back Squat':185},tmPct:95,rounding:5},cycle:{created:'2026-11-01T00:00:00Z',exercises:['Bench Press','Back Squat'],trainingMaxes:{'Bench Press':155,'Back Squat':175},optimisation:{stickingPoints:{'Back Squat':['hips-first']},recovery:'normal'}},logs:[{cycleId:'2026-11-01T00:00:00Z',lift:'Bench Press',week:1,setsComplete:true}]};
const savedClassic=JSON.stringify(classic),periodised=Blocks.duplicateClassic(classic,{days:4,enabled:true,focus:'strength'});
assert.equal(periodised.weeks,12);assert.equal(periodised.days,4);assert.equal(periodised.tms['Bench Press'],155);assert.equal(periodised.tms['Back Squat'],175);
assert.equal(periodised.sourceCompleted,1);assert.equal(periodised.weakPoints['Back Squat'][0],'hips-first');
assert.equal(JSON.stringify(classic),savedClassic);assert.equal(Blocks.progress(periodised,[]).completed,0);
for(const [lifts,days] of [[['Bench Press'],3],[['Back Squat','Bench Press'],4],[['Back Squat','Bench Press','Deadlift'],4],[['Back Squat','Bench Press','Deadlift','Overhead Press'],5]]){
 const p=Blocks.create({periodisedVersion:1,lifts,days,tms:Object.fromEntries(lifts.map(l=>[l,155]))});
 for(let w=1;w<=12;w++){
  const result=Blocks.prescribeWeek(p,w,[]);
  assert.equal(result.sessions.length,Blocks.template(p,w).length);
  assert.ok(result.sessions.every(d=>d.exercises.length&&!d.blocked),JSON.stringify({lifts,days,w}));
  const prim=result.sessions.flatMap(d=>d.exercises.filter(e=>e.role==='primary'));
  assert.equal(prim.length,lifts.length);assert.ok(prim.every(e=>lifts.includes(e.lift)));
  assert.ok(prim.every(e=>e.sets.filter(s=>s.type!=='Warm-up').every(s=>s.weight%5===0)));
  if(w===12)assert.ok(prim.every(e=>e.sets.filter(s=>s.type!=='Warm-up').length===1&&e.targetRpe<=7));
 }
}
assert.equal(Blocks.phaseFor(periodised,4),'Volume');assert.equal(Blocks.phaseFor(periodised,5),'Intensification');assert.equal(Blocks.phaseFor(periodised,11),'Taper');
const legacyBlock=Blocks.create({mode:'powerlifting',days:4,tms:{'Back Squat':175,'Bench Press':155,'Deadlift':190}});
assert.equal(legacyBlock.weeks,14);
console.log('AscensionX Periodised: fixed horizon, optional compounds, migration evidence isolation and legacy protection checked.');

const regional=window.SXCore.muscleIntelligence;
assert.ok(regional&&typeof regional.exposure==='function','CORE exposes shared regional roles');
const example=[{exercises:[
 {name:'Conventional Deadlift',sets:[...Array.from({length:4},()=>({type:'Working Set',done:true})),{type:'Warm-up',done:true},{type:'Working Set',done:false}]},
 {name:'Bench Press',sets:4},{name:'Lat Pulldown',sets:4},{name:'Iso-Lateral Row',sets:4},{name:'Dumbbell Curl',sets:2}
]}];
const beforeRegional=JSON.stringify(example);
const observed=regional.exposure(example).rows;
const regionalRow=(name,rows=observed)=>rows.find(x=>x.name===name);
assert.equal(regionalRow('Lower Back').sets,2);
assert.equal(regionalRow('Traps').sets,2);
assert.equal(regionalRow('Upper Back').sets,2);
assert.equal(regionalRow('Lats').sets,0);assert.equal(regionalRow('Lats').stabilising,4);
assert.equal(regionalRow('Forearms').sets,2);
assert.equal(regionalRow('Hamstrings').primary,4);
assert.equal(regionalRow('Lower Back').primary,0);
const planned=window.SXCore.regionalExposure(example,{planned:true}).rows;
assert.equal(regionalRow('Biceps',planned).sets,6);
assert.equal(regionalRow('Triceps',planned).sets,2);
assert.equal(regionalRow('Lats',planned).primary,8);
assert.equal(JSON.stringify(example),beforeRegional,'Exposure must not mutate sessions');
assert.equal(regional.regionalRoles('Close-Grip Bench Press').find(x=>x.group==='Triceps').role,'primary');
assert.ok(regional.regionalRoles('Machine Chest Fly').some(x=>x.group==='Chest'&&x.role==='primary'));
assert.ok(regional.regionalRoles('Band Row').some(x=>x.group==='Biceps'));
assert.equal(regional.exposure([{exercises:[{name:'Unrecognised movement',sets:3}]}],{planned:true}).unknown[0],'Unrecognised movement');
for(const name of ['Back Squat','Pause Squat','Tempo Squat','High Bar Squat']){
 const roles=regional.regionalRoles(name);
 for(const group of ['Upper Back','Lower Back','Traps','Core','Hamstrings']){
  const r=roles.find(x=>x.group===group);assert.equal(r.role,'stabilising');assert.equal(r.weight,0);
 }
 const rows=regional.exposure([{exercises:[{name,sets:3}]}],{planned:true}).rows;
 assert.equal(regionalRow('Upper Back',rows).sets,0);assert.equal(regionalRow('Upper Back',rows).stabilising,3);
 assert.equal(regionalRow('Quads',rows).sets,3);assert.equal(regionalRow('Glutes',rows).sets,3);assert.equal(regionalRow('Adductors',rows).sets,1.5);
}
assert.equal(regional.regionalRoles('Iso-Lateral Row').find(x=>x.group==='Upper Back').weight,1);
assert.equal(regional.regionalRoles('45° Back Extension').find(x=>x.group==='Lower Back').weight,1);
console.log('CORE regional muscle roles, zero stimulus credit for bracing, and direct work preservation checked.');

{
 const adaptive=window.SXAscensionAdaptive,prescription=window.SXAscensionPrescription;
 const lifts=['Back Squat','Bench Press','Deadlift'],id='2026-11-01T09:00:00.000Z';
 function fixture(week,{missingSupport=false,asynchronous=false,activeDraft=false,priorOHP=false,invalidMax=false}={}){
  const state={profile:{max:{'Back Squat':185,'Bench Press':160,'Deadlift':215,'Overhead Press':invalidMax?0:105},tmPct:95,rounding:5},
   cycle:{created:id,exercises:lifts.slice(),currentWeek:week,weeks:Object.fromEntries(lifts.map(l=>[l,asynchronous&&l==='Bench Press'?week-1:week])),trainingMaxes:{'Back Squat':175,'Bench Press':155,'Deadlift':195},optimisation:{stickingPoints:{},recovery:'normal'},corePolicyVersion:'1.0'},
   logs:Array.from({length:week-1},(_,i)=>lifts.map(lift=>({cycleId:id,lift,week:i+1,date:id,setsComplete:true,sets:[{weight:100,reps:5,rpe:7,done:true}]}))).flat(),draft:null};
  if(priorOHP)state.logs.push({cycleId:id,lift:'Overhead Press',week:1,setsComplete:true,date:id});
  const support={id:'previous-support',date:id,exercises:['Pause Squat','Bench Press','Seated Cable Row'].map(name=>({name,sxPowerbuildingSupport:{cycleId:id,week:week-1,day:'SAT',plannedExerciseCount:3,plannedSets:2},sets:[1,2].map(()=>({weight:60,reps:6,rpe:6,done:true,type:'Working Set'}))}))};
  const values=new Map([['ascensionx_strength_v1',JSON.stringify(state)],['sx_ascension_adaptive_v1',JSON.stringify({[id]:{enabled:true,focus:'strength',days:4}})],['spartx_db',JSON.stringify({sessions:missingSupport?[]:[support]})],['spartx_draft_v1',JSON.stringify(activeDraft?{sessionActive:true}:null)]]);
  const storage={getItem:k=>values.get(k)??null,setItem:()=>{throw Error('preview attempted storage write')}};
  return {state,storage,values};
 }
 for(const week of [2,3,4,5]){
  const {state,storage,values}=fixture(week),before=JSON.stringify(state),saved=[...values];
  const old=Object.fromEntries(lifts.map(l=>[l,prescription.build(state,l,storage)]));
  const result=adaptive.previewAddOHP(state,storage);
  assert.equal(result.valid,true,JSON.stringify(result));
  assert.equal(result.week,week);assert.equal(result.cycle.created,id);
  assert.equal(JSON.stringify(result.cycle.trainingMaxes),JSON.stringify(state.cycle.trainingMaxes));
  for(const lift of lifts){assert.equal(result.cycle.weeks[lift],week);assert.equal(JSON.stringify(result.prescriptions[lift]),JSON.stringify(old[lift]));}
  assert.equal(result.cycle.weeks['Overhead Press'],week);
  assert.equal(result.layout.slots.map(s=>s.day).join('|'),'MON|TUE|WED|THU|SAT');
  const ohp=result.prescriptions['Overhead Press'];
  assert.equal(ohp.targetRpe,7);assert.equal(ohp.sets.length,3);
  assert.equal(ohp.sets[0].reps,6);
  assert.equal(ohp.sets[0].weight,Math.round(ohp.tm*.725/5)*5);
  assert.ok(result.layout.slots[4].exercises.some(e=>/Squat/.test(e.name)));
  assert.ok(result.layout.slots[4].exercises.some(e=>/Bench Press/.test(e.name)));
  assert.ok(!result.layout.slots[4].exercises.some(e=>/Deadlift/.test(e.name)));
  assert.ok(!result.layout.slots[3].exercises.some(e=>/triceps|pushdown|shoulder press/i.test(e.name)));
  const candidate={...state,cycle:result.cycle};
  const scratch={getItem:k=>k==='ascensionx_strength_v1'?JSON.stringify(candidate):storage.getItem(k)};
  assert.equal(adaptive.read(id,scratch).days,5);
  assert.equal(adaptive.pendingSupportDay(null,scratch),null,'No replay of completed four-day week');
  assert.equal(prescription.planFor(result.cycle,'Overhead Press')[5].deload,true);
  assert.equal(prescription.liftStartWeek(result.cycle,'Overhead Press'),week);

  // A completed introductory OHP must reconcile against its three actual
  // prescribed sets, not the standard calendar week's set count.
  const intro={id:'intro-ohp',date:new Date().toISOString(),exercises:[{
    name:'Overhead Press',ascensionLink:{cycleId:id,lift:'Overhead Press',week,plannedSets:ohp.sets},
    sets:ohp.sets.map((set,i)=>({...set,rpe:7,done:true,type:i===0?'Working Set':'Backdown Set'}))
  }]};
  const independentSmith={...intro,id:'smith-independent',exercises:[{name:'Smith Machine Shoulder Press',sets:intro.exercises[0].sets}]};
  const fakeHistory={getItem:k=>k==='spartx_db'?JSON.stringify({sessions:[independentSmith,intro]}):scratch.getItem(k)};
  const reconciled=prescription.reconcileSavedSpartanSessions(candidate,fakeHistory);
  assert.equal(reconciled.cycle.weeks['Overhead Press'],week+1);
  for(const lift of lifts)assert.equal(reconciled.cycle.weeks[lift],week);
  assert.equal(reconciled.logs.length,state.logs.length+1);
  assert.equal(reconciled.logs.at(-1).sourceSessionId,'intro-ohp');
  const smithOnly={getItem:k=>k==='spartx_db'?JSON.stringify({sessions:[independentSmith]}):scratch.getItem(k)};
  assert.equal(prescription.reconcileSavedSpartanSessions(candidate,smithOnly).cycle.weeks['Overhead Press'],week,'Unlinked Smith machine work must not advance barbell OHP');
  vm.runInNewContext(fs.readFileSync('assets/ascension/cycle-progression.js','utf8'),{window});
  const endLogs=[...state.logs,...Array.from({length:7-week},(_,i)=>({cycleId:id,lift:'Overhead Press',week:week+i,date:id,setsComplete:true,avgRpe:7,sets:[{rpe:7}]}))];
  const review=window.SXAscensionProgression.review(result.cycle,endLogs,prescription.PLAN).lifts.find(x=>x.lift==='Overhead Press');
  assert.equal(review.missing,0);assert.equal(review.delta,0);assert.equal(review.done6,true);

  vm.runInNewContext(fs.readFileSync('assets/workouts/exercise-replacement.js','utf8'),{window});
  const replacement=window.SpartanXExerciseReplacement.prepare({name:'Overhead Press',ascensionLink:{cycleId:id,lift:'Overhead Press',week,plannedSets:ohp.sets},sets:ohp.sets},'Smith Machine Shoulder Press',null,adaptive,scratch);
  assert.ok(replacement.exercise.sxPrimarySubstitution);
  assert.equal(replacement.exercise.ascensionLink,undefined);
  assert.equal(replacement.exercise.sets.length,3);
  assert.ok(replacement.exercise.sets.every(z=>!z.done&&z.weight===''));
  const smith={id:'smith-substitute',date:new Date().toISOString(),exercises:[{...replacement.exercise,sets:replacement.exercise.sets.map(z=>({...z,weight:50,done:true}))}]};
  const smithStorage={getItem:k=>k==='spartx_db'?JSON.stringify({sessions:[smith]}):scratch.getItem(k)};
  const substituted=prescription.reconcileSavedSpartanSessions(candidate,smithStorage);
  assert.equal(substituted.cycle.weeks['Overhead Press'],week+1);
  assert.equal(substituted.logs.length,state.logs.length);
  assert.equal(substituted.cycle.substitutedDays[0].exercise,'Smith Machine Shoulder Press');
  assert.equal(substituted.cycle.trainingMaxes['Bench Press'],155);
  for(const lift of lifts)assert.equal(substituted.cycle.weeks[lift],week);
  if(week<5)assert.equal(prescription.build(substituted,'Overhead Press',smithStorage).sets[0].weight,ohp.sets[0].weight);
  if(week===2){
   const P=prescription,history=JSON.stringify({sessions:[smith]});
   const savedMap=new Map([['ascensionx_strength_v1',JSON.stringify(substituted)],['spartx_db',history],
    ['sx_ascension_adaptive_v1',JSON.stringify({[id]:{enabled:true,focus:'strength',days:4}})]]);
   const local={getItem:k=>savedMap.get(k)??null,setItem:(k,v)=>savedMap.set(k,v)};
   const before=JSON.stringify([...savedMap]);
   const candidates=P.weekOneExtensionCandidates(substituted,local);
   assert.equal(candidates.length,1);
   assert.equal(candidates[0].sessionId,'smith-substitute');
   assert.equal(P.previewWeekOneExtension(substituted,'wrong-id',local).valid,false);
   const preview=P.previewWeekOneExtension(substituted,'smith-substitute',local);
   assert.equal(preview.valid,true);
   assert.equal(JSON.stringify([...savedMap]),before,'Preview must not write');
   assert.equal(P.applyWeekOneExtension('smith-substitute',local).valid,true);
   const corrected=P.read(local);
   assert.equal(corrected.cycle.compoundTransition.weekOneExtension.week,1);
   assert.equal(corrected.cycle.compoundTransition.weekOneExtension.day,5);
   assert.equal(corrected.cycle.weeks['Overhead Press'],2);
   assert.equal(corrected.cycle.currentWeek,2);
   assert.equal(corrected.cycle.substitutedDays.length,0);
   assert.equal(JSON.stringify(corrected.logs),JSON.stringify(state.logs));
   assert.equal(JSON.stringify(corrected.cycle.trainingMaxes),JSON.stringify(state.cycle.trainingMaxes));
   assert.equal(local.getItem('spartx_db'),history);
   assert.equal(P.applyWeekOneExtension('smith-substitute',local).valid,false,'One-time attribution');
   assert.equal(adaptive.pendingSupportDay(null,local),null);
   assert.equal(adaptive.schedule(null,local).slots[0].lift,'Back Squat');
   assert.equal(adaptive.schedule(null,local).slots[0].week,2);
   assert.equal(adaptive.schedule(null,local).slots.length,5);
   assert.equal(P.build(corrected,'Overhead Press',local).sets[0].weight,ohp.sets[0].weight);
   assert.equal(P.weekOneExtensionCandidates({...substituted,logs:[...substituted.logs,{cycleId:id,lift:'Back Squat',week:2,setsComplete:true}]},local).length,0);
   const changeMap=new Map(values),changeStorage={getItem:k=>changeMap.get(k)??null,setItem:(k,v)=>changeMap.set(k,v)};
   const changeBefore=JSON.stringify([...changeMap]),change=adaptive.previewDayCountChange(5,changeStorage);
   assert.equal(change.valid,true,JSON.stringify(change));assert.equal(change.layout.slots.length,5);
   assert.equal(JSON.stringify([...changeMap]),changeBefore);
   assert.equal(adaptive.applyDayCountChange(5,changeStorage).valid,true);
   assert.equal(adaptive.schedule(null,changeStorage).slots.length,5);
   assert.equal(adaptive.pendingSupportDay(null,changeStorage),null);
   assert.equal(changeStorage.getItem('ascensionx_strength_v1'),values.get('ascensionx_strength_v1'));
   assert.equal(changeStorage.getItem('spartx_db'),values.get('spartx_db'));
   assert.equal(adaptive.applyDayCountChange(4,changeStorage).valid,true);
   changeMap.set('spartx_draft_v1',JSON.stringify({sessionActive:true}));
   assert.equal(adaptive.previewDayCountChange(5,changeStorage).valid,false);
   console.log('PASS calendar-only Week 1 extension, Week 2 restart, immutable history and boundary day-count rebalancing');
  }
  const partial={...smith,exercises:[{...smith.exercises[0],sets:smith.exercises[0].sets.slice(0,2)}]};
  const partialStorage={getItem:k=>k==='spartx_db'?JSON.stringify({sessions:[partial]}):scratch.getItem(k)};
  assert.equal(prescription.reconcileSavedSpartanSessions(candidate,partialStorage).cycle.weeks['Overhead Press'],week);
  const allMain={...substituted,logs:[...state.logs,...lifts.map(lift=>({cycleId:id,lift,week,setsComplete:true,date:id}))],cycle:{...substituted.cycle,weeks:Object.fromEntries(result.cycle.exercises.map(l=>[l,week+1]))}};
  const allStorage={getItem:k=>k==='ascensionx_strength_v1'?JSON.stringify(allMain):smithStorage.getItem(k)};
  assert.equal(adaptive.pendingSupportDay(null,allStorage)?.week,week,'Substitute completes OHP calendar slot and unlocks secondary day');
  const recovery={...candidate,cycle:{...candidate.cycle,weeks:{...candidate.cycle.weeks,'Overhead Press':6}}};
  const deload=prescription.build(recovery,'Overhead Press',scratch);
  assert.equal(deload.sets.length,3);assert.equal(deload.targetRpe,6);
  assert.equal(JSON.stringify(state),before);assert.equal(JSON.stringify([...values]),JSON.stringify(saved));
 }
 for(const flags of [{missingSupport:true},{asynchronous:true},{activeDraft:true},{priorOHP:true},{invalidMax:true}]){
  const {state,storage}=fixture(3,flags);
  assert.equal(adaptive.previewAddOHP(state,storage).valid,false,JSON.stringify(flags));
 }
 console.log('PASS week-boundary SBD→SBD+OHP: four calendar entry weeks, primary preservation, controlled OHP, common deload, retained secondary day, no storage writes and rejection guards.');
}

{
 const registry=window.SXExerciseIntelligence,regional=window.SXMuscleLibrary,V=window.SXVolumeIntelligence,adaptive=window.SXAscensionAdaptive;
 const html=fs.readFileSync('index.html','utf8');
 const storage={getItem:()=>null};
 for(const [name,primary,original] of [['Machine Preacher Curl','Biceps','Preacher Curl'],['Machine Tricep Extension','Triceps','Triceps Pushdown (Bar)']]){
  assert.equal(registry.get(name).equipment,'machine');
  assert.equal(regional.primaryGroup(name),primary);
  assert.equal(V.classify(name).primary,primary);
  assert.equal(V.classify(name).axial,0);
  assert.ok(html.match(new RegExp("'"+name+"'","g")).length>=2,'Exercise is in the searchable library and Arms category');
  const plan=adaptive.prescribeSubstitution({name:original},name,2,{plannedSets:3,targetRpe:8},null,storage);
  assert.equal(plan.sets,3);assert.equal(plan.min,10);assert.equal(plan.max,15);assert.equal(plan.targetRpe,8);assert.equal(plan.rest,75);
  assert.ok(!plan.suggestedKg,'No unrelated load history');
 }
 assert.equal(registry.get('Machine Triceps Extension').name,'Machine Tricep Extension');
 assert.equal(regional.primaryGroup('Life Fitness Biceps Curl'),'Biceps');
 assert.equal(window.SXCore.restAdvice({name:'Machine Tricep Extension',targetRpe:8},{baseSeconds:75,completedSet:{done:true,rpe:9,reps:12}}).category,'isolation');
 console.log('PASS machine arm exercises: canonical names, aliases, muscle exposure, equipment, substitution and rest classification.');
}
