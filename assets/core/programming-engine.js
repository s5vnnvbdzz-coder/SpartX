/* CORE authoritative AscensionX programming intelligence. Pure functions; no storage writes.
 * Counts working sets only. Exposure and fatigue scores are coaching heuristics,
 * not measurements or universal physiological limits. */
(function(root){
'use strict';
if(typeof module!=='undefined'&&module.exports&&!root.SXScientificEngine)require('../science/evidence-engine.js');
const volume=root.SXVolumeIntelligence||(typeof require==='function'?require('../science/volume-intelligence.js'):null);
if(!volume)throw Error('CORE requires the shared volume intelligence module.');
const VERSION='0.4.0';
const regionalRegistry=()=>root.SXMuscleLibrary||(typeof require==='function'?require('../../intelligence/muscle-library.js'):null);
const exerciseIntelligence=root.SXExerciseIntelligence||(typeof require==='function'?require('./exercise-intelligence.js'):null);
const optimisation=root.SXCoreOptimisation||(typeof require==='function'?require('./programme-optimisation.js'):null);
if(typeof module!=='undefined'&&module.exports){
 if(!root.SXAscensionSelection)require('../ascension/selection-quality.js');
 if(!root.SXAscensionCycleIntelligence)require('../ascension/cycle-intelligence.js');
 if(!root.SXAdaptiveSetGuidance)require('../ascension/adaptive-set-guidance.js');
 if(!root.SXAscensionAdaptive)require('../ascension/adaptive-programming.js');
 if(!root.SXAscensionLoadGuard)require('../ascension/load-guard.js');
 if(!root.SXAscensionPrescription)require('../ascension/workout-prescription.js');
 if(!root.SX2Engine)require('../../AscensionX2/engine.js');
}
// The original implementations are the authority; no copied rules.
// Keep application storage outside this read-only history adapter.
function isolatedHistory(history=[],equipment={}){
 const values=new Map([['spartx_db',JSON.stringify({sessions:Array.isArray(history)?history:[]})],['sx_ascension_equipment_v1',JSON.stringify(equipment||{})]]);
 return Object.freeze({getItem:key=>values.get(key)??null});
}
function recommendAssistance(spec,history=[],options={}){
 const source=root.SXAscensionAdaptive;
 if(!source?.recommend)throw Error('CORE native recommendation unavailable');
 const week=Math.max(1,Math.min(5,Number(options.effortWeek)||1));
 return source.recommend({...spec},null,week,isolatedHistory(history,options.equipment));
}
function substituteAssistance(previous,name,history=[],options={}){
 const source=root.SXAscensionAdaptive;
 if(!source?.prescribeSubstitution)throw Error('CORE native substitution unavailable');
 const week=Math.max(1,Math.min(5,Number(options.effortWeek)||1));
 return source.prescribeSubstitution(previous,name,week,{plannedSets:options.plannedSets,targetRpe:options.targetRpe},null,isolatedHistory(history,options.equipment));
}
function warmup(lift,top,options={}){
 const original=root.SXAscensionPrescription;
 if(!original?.warmupPlan)throw Error('CORE native warm-up unavailable');
 return original.warmupPlan(lift,options.recovery?6:Math.max(1,Math.min(5,Number(options.effortWeek)||1)),top,options.step||2.5,options.oneRM??null);
}
function inheritedSupport(input,history,equipment){
 const source=root.SXAscensionAdaptive;
 if(!source?.coreSupportPlan)throw Error('Original AscensionX intelligence is unavailable.');
 return source.coreSupportPlan(input,history,equipment);
}
function inheritedCoverage(sessions,effortWeek){
 const source=root.SXAscensionAdaptive;
 const slots=sessions.map(d=>({lift:d.exercises.find(e=>e.role==='primary')?.lift||null,exercises:d.exercises.filter(e=>e.role!=='primary').map(e=>({...e,sets:workingCount(e)}))}));
 const result=source.coverageAudit(slots,['Back Squat','Bench Press','Deadlift'],effortWeek);
 return {...result,exposure:null}; // actual working-set exposure is audited separately
}
function inheritedLoadAdvice(name,sets,options){
 return root.SXAdaptiveSetGuidance?.sessionLoad(name,sets,options)||null;
}
const norm=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const num=v=>v==null||v===''?NaN:Number(v);
const variants={
 pausesquat:'Back Squat',pausedsquat:'Back Squat',pausedbacksquat:'Back Squat',temposquat:'Back Squat',highbarsquat:'Back Squat',
 pausedbenchpress:'Bench Press',closegripbenchpress:'Bench Press',pauseddeadlift:'Deadlift',tempodeadlift:'Deadlift',
 conventionaldeadlift:'Deadlift',romaniandeadlift:'Romanian Deadlift'
};
function profile(name){
 const k=norm(name),info=volume.classify(variants[k]||name);
 if(!info)return null;
 let pattern=info.pattern;
 if(/latpulldown|pullup|chinup/.test(k))pattern='verticalPull';
 else if(/row/.test(k))pattern='row';
 else if(/reardelt|reversefly|reversepecdeck|facepull/.test(k))pattern='rearDelts';
 else if(/lateralraise/.test(k))pattern='lateral';
 else if(/chestfly|cablefly|crossover|pecdeck/.test(k))pattern='chestIsolation';
 else if(/legextension/.test(k))pattern='quadIsolation';
 return {...info,pattern,regionalRoles:regionalRegistry()?.regionalRoles(name)||[]};
}
const TECHNIQUE={"Back Squat":[["out-of-hole","Out of the hole","Paused Back Squat","Practise a controlled pause at depth."],["hips-first","Hips rise before chest","Tempo Squat","Practise coordinated hip and chest rise."],["torso","Torso folds forward","Tempo Squat","Maintain bracing and torso position."],["knees","Knees cave inward","Paused Back Squat","Practise controlled knee tracking."],["depth","Inconsistent depth","Paused Back Squat","Use consistent competition depth."],["midpoint","Stalls above parallel","Paused Back Squat","Maintain force and position through the ascent."],["bracing","Lose brace or upper-back tightness","Tempo Squat","Reset brace before each rep."]],"Bench Press":[["off-chest","Off the chest","Paused Bench Press","Maintain tension during the pause."],["midpoint","Mid-range stall","Paused Bench Press","Practise consistent bar path through mid-range."],["lockout","Lockout","Close-Grip Bench Press","Practise controlled elbow extension."],["bar-path","Inconsistent bar path","Paused Bench Press","Practise repeatable touch point and press path."],["tightness","Lose upper-back tightness","Paused Bench Press","Maintain stable upper-back setup."],["leg-drive","Lose leg drive","Paused Bench Press","Practise continuous leg drive without lifting hips."],["touch-point","Inconsistent touch point","Paused Bench Press","Use a repeatable touch point."]],"Deadlift":[["off-floor","Breaking from the floor","Paused Deadlift","Pause briefly just off the floor while maintaining position."],["knees","Stalls around the knees","Paused Deadlift","Pause just below the knees without losing tension."],["lockout","Lockout","Romanian Deadlift","Practise controlled hip extension without leaning back."],["back-position","Lose back position","Paused Deadlift","Practise bracing and position at submaximal effort."],["tension","Lose tension before liftoff","Paused Deadlift","Take slack out before initiating the pull."],["hips-first","Hips shoot up","Paused Deadlift","Maintain coordinated hip and shoulder rise."],["bar-drift","Bar drifts away from body","Paused Deadlift","Keep the bar close throughout the pull."],["grip","Grip gives way",null,"Review grip setup; use appropriate grip practice without forcing failed pulls."]]};
const techniqueOptions=lift=>(TECHNIQUE[lift]||[]).map(([id,label,exercise,cue])=>({id,label,exercise,cue}));
function techniquePriorities(raw={}){
 return Object.keys(TECHNIQUE).map(lift=>{const selected=Array.isArray(raw.weakPoints?.[lift])?raw.weakPoints[lift]:[];const items=TECHNIQUE[lift].filter(x=>selected.includes(x[0]));return {lift,items,labels:items.map(x=>x[1])};}).filter(x=>x.items.length);
}
function selectTechnique(lift,id){return techniqueOptions(lift).find(x=>x.id===id)||null;}

function workingCount(ex){
 if(Array.isArray(ex?.sets))return ex.sets.filter(s=>s&&!/^warm[\s-]*up$/i.test(String(s.type||''))).length;
 return Number.isInteger(ex?.sets)&&ex.sets>0?ex.sets:0;
}
function assessTop(target,actual,options={}){
 const reps=num(actual?.reps),rpe=num(actual?.rpe),kg=num(actual?.kg??actual?.weight),goal=num(target?.reps),effort=num(target?.rpe);
 if(!Number.isInteger(reps)||reps<1||!Number.isFinite(kg)||kg<=0||rpe<6||rpe>10||!Number.isFinite(rpe)||!Number.isInteger(goal)||goal<1||effort<6||effort>10||!Number.isFinite(effort))
  return {valid:false,hard:false,easier:false,strong:false,estimate:null};
 const excess=Number.isFinite(options.excessRpe)?options.excessRpe:1;
 return {valid:true,hard:reps<goal||rpe>=9.5||rpe>effort+excess,easier:reps>=goal&&rpe<effort,strong:reps>=goal+2&&rpe<=effort-1,estimate:kg*(1+(Math.min(10,reps)+10-rpe)/30)};
}
function auditWeek(sessions,options={}){
 const days=Array.isArray(sessions)?sessions:[],unknown=[],kneeFlexion=[],dayDemand=[],candidates=[];
 const goal=['powerlifting','powerbuilding','bodybuilding'].includes(options.goal)?options.goal:'powerlifting';
 const lean=options.recovery===true||options.assessment===true;
 const normalized=days.map((day,i)=>{
  let axial=0,hinge=0,squat=0;
  const exercises=(day.exercises||[]).flatMap(ex=>{
   const sets=workingCount(ex);if(!sets)return [];
   const info=profile(ex.name);if(!info){unknown.push({day:day.name||day.id||i+1,name:ex.name});return [];}
   axial+=(Number(info.axial)||0)*sets;
   if(/deadlift|hinge/i.test(info.pattern)||/deadlift/i.test(ex.name))hinge+=sets;
   if(/squat/i.test(info.pattern)||/squat/i.test(ex.name))squat+=sets;
   if(/hamcurl/i.test(info.pattern)||/legcurl|nordic/i.test(norm(ex.name)))kneeFlexion.push({day:day.name||day.id||i+1,sets});
   if(!lean&&['accessory','assistance'].includes(ex.role)&&!info.main)candidates.push({day:day.name||day.id||i+1,name:ex.name,sets,info,dayIndex:i});
   return [{name:variants[norm(ex.name)]||ex.name,sets}];
  });
  dayDemand.push({day:day.name||day.id||i+1,axial,hinge,squat});
  return {exercises};
 });
 const exposure=volume.countExposure(normalized);
 const warnings=[];
 if(unknown.length)warnings.push({code:'unknown-exercise',message:'Some exercise profiles are unclassified; exposure may be underestimated.'});
 if(!lean&&!kneeFlexion.length&&exposure.Hamstrings?.direct>0)warnings.push({code:'knee-flexion-gap',message:'Review direct knee-flexion work; hinge exposure alone does not provide the same training stimulus.'});
 const schedule=options.trainingDays||[];
 const dayNo={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6};
 const known=schedule.length===days.length&&schedule.every(d=>Object.hasOwn(dayNo,d))&&new Set(schedule).size===schedule.length;
 if(!lean&&known)for(let i=0;i<days.length;i++)for(let j=0;j<days.length;j++){
  if((dayNo[schedule[j]]-dayNo[schedule[i]]+7)%7!==1)continue;
  const a=dayDemand[i],b=dayDemand[j];
  if((a.hinge>=3&&b.squat>=3)||(a.squat>=3&&b.hinge>=3))warnings.push({code:'adjacent-squat-hinge',message:a.day+' and '+b.day+' have consecutive squat/hinge work; review effort and recovery, not an automatic conflict.'});
 }
 if(!lean)for(const [muscle,v] of Object.entries(exposure)){
  const band=volume.bandFor(muscle,{goal,experience:options.experience,priority:options.priority});
  if(v.effective<band.min)warnings.push({code:'below-starting-range',muscle,message:muscle+': '+v.effective+' estimated sets, below the provisional starting range of '+band.min+'–'+band.max+'.'});
  if(v.effective>band.max)warnings.push({code:'above-starting-range',muscle,message:muscle+': '+v.effective+' estimated sets, above the provisional starting range of '+band.min+'–'+band.max+'.'});
 }
 const recommendations=candidates.map(x=>{
  const suggestion=volume.recommendWorkingSets({name:variants[norm(x.name)]||x.name,goal,experience:options.experience,priority:options.priority,existingSets:x.sets,weeklyExposure:Math.max(0,(exposure[x.info.primary]?.effective||0)-x.sets),remainingSlots:candidates.filter(y=>y.info.primary===x.info.primary).length,lowReadiness:options.lowReadiness===true,afterHeavyLift:dayDemand[x.dayIndex].axial>=6});
  return {day:x.day,name:x.name,currentSets:x.sets,suggestedSets:suggestion.sets,reason:suggestion.reason};
 }).filter(x=>x.currentSets!==x.suggestedSets);
 return {version:VERSION,goal,exposure,unknown,kneeFlexion,dayDemand,scheduleKnown:known,warnings,recommendations,compoundSupport:lean||goal==='bodybuilding'?null:compoundSupportAudit(days,options),exerciseIntelligence:exerciseIntelligence?.audit(days,{...options,goal})||null,advisory:true};
}
// Derived only from completed, linked, comparable logger records. No writes.
function athleteModel(history=[],options={}){
 const before=Number(options.beforeWeek),id=options.programmeId,records=new Map();
 for(const session of Array.isArray(history)?history:[]){
  const date=Date.parse(session?.date||'');if(!Number.isFinite(date))continue;
  for(const ex of session.exercises||[]){
   const l=ex.programmeLink||{},week=Number(l.week),target=num(l.targetRpe),min=num(l.repsMin),count=num(l.plannedSets);
   if(l.system!=='adaptive-block'||!l.programmeId||!Number.isInteger(week)||week<1||l.recovery||!['assistance','primary','secondary'].includes(l.role)||norm(l.exerciseName)!==norm(ex.name))continue;
   if(id&&l.programmeId===id&&Number.isFinite(before)&&week>=before)continue;
   if(!Number.isInteger(count)||count<1||!Number.isFinite(target)||target<6||target>9||!Number.isInteger(min)||min<1)continue;
   const work=(ex.sets||[]).filter(s=>s?.done===true&&!/^warm[\s-]*up$/i.test(s.type||''));
   if(work.length!==count||work.some(s=>!Number.isFinite(num(s.weight))||num(s.weight)<0||!Number.isInteger(num(s.reps))||num(s.reps)<1||!Number.isFinite(num(s.rpe))||num(s.rpe)<6||num(s.rpe)>10))continue;
   const key=[l.programmeId,week,l.dayId,norm(ex.name),ex.equipmentId||''].join('|'),old=records.get(key);
   if(old&&old.date>=date)continue;
   const average=field=>work.reduce((a,s)=>a+num(s[field]),0)/work.length;
   records.set(key,{programmeId:l.programmeId,week,dayId:l.dayId,name:ex.name,equipmentId:ex.equipmentId||'',role:l.role,date,count,target,min,meanKg:average('weight'),meanReps:average('reps'),meanRpe:average('rpe'),hard:work.some(s=>num(s.reps)<min||num(s.rpe)>=9.5||num(s.rpe)>target+1),onTarget:work.every(s=>num(s.reps)>=min&&num(s.rpe)<=target)});
  }
 }
 const exposures=[...records.values()].sort((a,b)=>a.date-b.date||a.week-b.week);
 const byExercise=Object.create(null);for(const x of exposures){const key=norm(x.name);(byExercise[key]??=[]).push(x);}
 return {version:VERSION,programmeCount:new Set(exposures.map(x=>x.programmeId)).size,exposureCount:exposures.length,byExercise};
}
// Advisory phase gate using actual comparable completed exposures. Never
// advances a phase or rewrites a primary prescription. Multiple hard
// sessions are a reason to review, not a diagnosis of overtraining.
function reviewBlock(history=[],options={}){
 const model=athleteModel(history,{programmeId:options.programmeId,beforeWeek:options.beforeWeek});
 const groups=Object.values(model.byExercise),current=groups.flat().filter(x=>x.programmeId===options.programmeId);
 const weeks=[...new Set(current.map(x=>x.week))].sort((a,b)=>a-b),recentWeeks=weeks.slice(-3);
 const recent=current.filter(x=>recentWeeks.includes(x.week)),flags=[];
 for(const rows of groups){
  const eligible=rows.filter(x=>x.programmeId===options.programmeId&&recentWeeks.includes(x.week));
  const comparable=new Map();
  for(const x of eligible){const key=[x.role,x.dayId,x.equipmentId,x.count,x.min,x.target].join('|');const group=comparable.get(key)||[];group.push(x);comparable.set(key,group);}
  for(const group of comparable.values()){
   const byWeek=new Map();for(const x of group)byWeek.set(x.week,x);
   const last=[...byWeek.values()].sort((a,b)=>b.week-a.week).slice(0,2);
   if(last.length===2&&last[0].week===last[1].week+1&&last.every(x=>x.hard))flags.push({name:last[0].name,role:last[0].role,weeks:last.map(x=>x.week),reason:'Two consecutive comparable difficult exposures.'});
  }
 }
 const onTarget=recent.filter(x=>x.onTarget).length;
 const enough=recentWeeks.length>=2&&recent.length>=4;
 const status=options.lowReadiness?'recovery-review':flags.length?'recovery-review':!enough?'insufficient-evidence':onTarget/recent.length>=.75?'maintain-planned-transition':'hold-for-review';
 return {status,reason:status==='recovery-review'?'Review fatigue and recovery before progressing the block.':status==='insufficient-evidence'?'Collect at least two weeks and four complete comparable exercise exposures before recommending a change.':status==='maintain-planned-transition'?'Recorded effort supports keeping the planned transition; no extra progression is implied.':'Mixed recent effort; review before changing the block.',weeks:recentWeeks,observations:recent.length,onTarget,flags,programmeCount:model.programmeCount,lifetimeExposures:model.exposureCount,readOnly:true,heuristic:true};
}
function volumeDecision(ex,model,options={}){
 const count=workingCount(ex),hold=reason=>({sets:count,delta:0,reason});
 if(!['accessory','assistance'].includes(ex.role)||count<2||options.recovery||options.assessment||options.protected||ex.protectedPrescription)return hold('Preserve current prescription.');
 if(!options.programmeId||!Number.isInteger(options.week))return hold('Insufficient linked performance history.');
 const info=profile(ex.name);if(!info||info.main)return hold('Preserve primary or unclassified exercise.');
 const history=(model.byExercise[norm(ex.name)]||[]).filter(x=>x.role==='assistance'&&x.programmeId===options.programmeId&&x.week<options.week&&x.dayId===options.dayId&&x.equipmentId===(ex.equipmentId||''));
 const unique=new Map();for(const x of history)unique.set(x.week,x);
 const recent=[...unique.values()].sort((a,b)=>b.week-a.week).slice(0,2);
 if(recent.length!==2||recent[0].week!==options.week-1||recent[1].week!==options.week-2)return hold('Require two recent comparable completed exposures.');
 const [last,prior]=recent;
 if(last.count!==prior.count||last.count!==count)return hold('Volume recently changed; collect comparable evidence.');
 if(last.hard&&prior.hard&&count>2)return {sets:count-1,delta:-1,reason:'Two consecutive difficult exposures at comparable volume; trial one fewer assistance set.'};
 const stable=last.meanKg>0&&Math.abs(last.meanKg-prior.meanKg)<=.01&&Math.abs(last.meanReps-prior.meanReps)<=.01;
 const band=volume.bandFor(info.primary,{goal:options.goal,experience:options.experience});
 const max=Number.isInteger(options.maxSets)?options.maxSets:4;
 if(options.allowIncrease&&options.lowReadiness!==true&&last.onTarget&&prior.onTarget&&stable&&count<max&&Number.isFinite(options.weeklyExposure)&&options.weeklyExposure+1<=band.max&&options.weeklyExposure<band.min&&info.axial<2){
  return {sets:count+1,delta:1,reason:'Two stable, manageable exposures and low weekly stimulus estimate; trial one additional assistance set.'};
 }
 return hold('Maintain baseline volume while collecting performance evidence.');
}
function optimiseWeek(sessions,history=[],options={}){
 const copy=(sessions||[]).map(d=>({...d,exercises:(d.exercises||[]).map(e=>({...e,sets:Array.isArray(e.sets)?e.sets.map(s=>({...s})):e.sets}))}));
 const model=athleteModel(history,{programmeId:options.programmeId,beforeWeek:options.week});
 const changes=[],touched=new Set();let additions=0;
 if(options.enabled&&!options.recovery&&!options.assessment){
  for(const d of copy){
   if(d.blocked)continue;
   let dayAddition=false;
   for(const e of d.exercises){
    if(!Array.isArray(e.sets)||!['accessory','assistance'].includes(e.role))continue;
    const info=profile(e.name);if(!info||touched.has(info.primary))continue;
    const audit=auditWeek(copy,options);
    const decision=volumeDecision(e,model,{...options,dayId:d.id,weeklyExposure:audit.exposure[info.primary]?.effective,allowIncrease:options.allowIncrease&&!dayAddition&&additions<2});
    if(!decision.delta)continue;
    const work=e.sets.filter(s=>!/^warm[\s-]*up$/i.test(s.type||''));
    if(decision.delta<0){const index=e.sets.findLastIndex(s=>!/^warm[\s-]*up$/i.test(s.type||''));if(index<0)continue;e.sets.splice(index,1);}
    else{const sample=work.at(-1);if(!sample)continue;e.sets.push({...sample});dayAddition=true;additions++;}
    touched.add(info.primary);
    const field=Object.hasOwn(e,'rationale')?'rationale':'reason';
    e[field]=[e[field],decision.reason].filter(Boolean).join(' ');
    changes.push({day:d.id,name:e.name,...decision});
   }
  }
 }
 return {sessions:copy,audit:auditWeek(copy,options),changes,athlete:{exposureCount:model.exposureCount,programmeCount:model.programmeCount}};
}
// Rest advice uses conservative coaching heuristics, not a physiological
// recovery measurement. Never shorten an established interval or modify
// an athlete override. Warm-ups retain their separate base interval.
function restTrend(completed,prior=[],target){
 const n=v=>v==null||v===''?NaN:Number(v),valid=s=>s?.done===true&&s.completed!==false&&/^(?:working(?: set)?|top(?: set)?(?: \d+)?|back[\s-]*(?:off|down)(?: set)?(?: \d+)?|b)$/i.test(String(s.type||'Working Set'))&&n(s.weight)>0&&Number.isInteger(n(s.reps))&&n(s.reps)>0&&n(s.rpe)>=6&&n(s.rpe)<=10;
 const previous=Array.isArray(prior)?prior[prior.length-1]:null;
 if(!valid(completed)||!valid(previous)||n(completed.weight)!==n(previous.weight)||n(completed.reps)!==n(previous.reps))return {delta:null,extra:0};
 const delta=n(completed.rpe)-n(previous.rpe);
 // A modest rise is normal; a full point at matched dose can justify
 // a trial of longer advisory rest, not a diagnosis of fatigue.
 const extra=delta>=2?60:delta>=1.5?30:delta>=1&&(!Number.isFinite(target)||n(completed.rpe)>=target-.5)?15:0;
 return {delta,extra};
}
function restAdvice(ex={},options={}){
 const name=String(ex.name||''),key=norm(name);
 const link=ex.ascensionLink||ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport||ex.programmeLink||ex.bodybuildingLink||ex.sxAdaptiveTarget||{};
 const p=exerciseIntelligence?.get(name)||exerciseIntelligence?.get(key==='squat'?'Back Squat':name);
 const primary=options.primary===true||ex.compound===true&&!ex.secondary||link.role==='primary';
 const technical=!primary&&(ex.secondary||link.role==='secondary'||ex.weakPointTechnique||link.weakPointTechnique||link.coordinatedSecondary||/^(?:pause|paused|tempo|deficit|closegrip|spoto|pinbench)/.test(key));
 const heavy=!primary&&!technical&&(/romanian deadlift|hack squat|leg press|good morning|bulgarian split squat/i.test(name)||(p?.fatigue?.systemic>=3&&p?.fatigue?.axial>=3));
 const isolation=!primary&&!technical&&!heavy&&(/curl|raise|fly|crossover|pushdown|triceps? extension|leg extension|pec deck|crunch|calf/i.test(name));
 const category=primary?'primary':technical?'technical':heavy?'heavy-assistance':isolation?'isolation':'assistance';
 const bounds={primary:[180,300],technical:[150,240],'heavy-assistance':[120,240],assistance:[90,180],isolation:[60,150]}[category];
 const proposed=num(options.baseSeconds??ex.restSeconds??ex.rest),base=Number.isFinite(proposed)&&proposed>0?Math.round(proposed):bounds[0];
 if(ex.sxRestManual||options.manual||options.warmup||options.superset||options.cardio)return {seconds:base,base,category,reason:'Manual or separate interval preserved.',adaptive:false,heuristic:true};
 const completed=options.completedSet,actual=num(completed?.rpe),reps=num(completed?.reps);
 const target=num(ex.targetRpe??link.targetRpe??(String(ex.notes||'').match(/Target RPE\s*([\d.]+)/i)||[])[1]);
 const known=Number.isFinite(actual)&&actual>=6&&actual<=10&&completed?.done===true;
 const recovery=options.recovery||link.recovery||link.deloadSupport||/deload|recovery/i.test(String(ex.phase||link.phase||''));
 let seconds=Math.max(base,bounds[0]),reasons=[];
 if(seconds>base)reasons.push('Exercise-specific recovery floor');
 // Never reduce rest because RPE is missing or below target. Higher effort
 // can justify extra time even in a recovery week.
 if(known){
  if(actual>=9.5){seconds+=primary||heavy?60:30;reasons.push('Very high recorded effort');}
  else if(actual>=9||Number.isFinite(target)&&actual>=target+1){seconds+=primary||heavy?30:15;reasons.push('High effort or above target');}
  if((primary||heavy)&&reps>=8&&actual>=8){seconds+=15;reasons.push('Demanding higher-repetition set');}
 }
 const trend=restTrend(completed,options.priorSets,target);
 // Absolute effort and rapid drift can describe the same fatigue; apply
 // the larger recommendation rather than stacking the two in full.
 if(known&&trend.extra){
  const absolute=actual>=9.5?(primary||heavy?60:30):actual>=9||Number.isFinite(target)&&actual>=target+1?(primary||heavy?30:15):0;
  seconds+=Math.max(0,trend.extra-absolute);reasons.push('RPE rose '+trend.delta+' at matching load and repetitions');
  const feedback=root.SXAthleteObservations?.adviceOutcome?.(options.history,ex,{...options,baseSeconds:base});
  if(!recovery&&feedback?.extra===15){seconds+=15;reasons.push('Prior longer rest recommendations associated with lower RPE drift; actual rest unknown');}
 }
 const prior=(options.priorSets||[]).filter(s=>s?.done===true&&!/^(?:w|warm[\s-]*up|cardio)$/i.test(String(s.type||''))&&num(s.rpe)>=8.5&&num(s.rpe)<=10);
 if(known&&!recovery&&actual>=8&&prior.length>=2){seconds+=15;reasons.push('Accumulated difficult sets');}
 const sessionHard=(options.sessionPriorSets||[]).filter(s=>s?.done===true&&!/^(?:w|warm[\s-]*up|cardio)$/i.test(String(s.type||''))&&num(s.rpe)>=9&&num(s.rpe)<=10).length;
 if(!recovery&&known&&(primary||heavy)&&actual>=8.5&&sessionHard>=3){seconds+=15;reasons.push('Prior demanding session work');}
 if(!recovery&&primary&&known&&actual>=8.5&&reps<=3){seconds+=15;reasons.push('Heavy low-repetition effort');}
 seconds=Math.max(base,Math.min(bounds[1],Math.ceil(seconds/15)*15));
 return {seconds,base,category,reason:reasons.join('; ')||'Maintain planned rest',adaptive:seconds!==base,heuristic:true};
}
// Experimental CORE 1.0 policies. Ordinal coaching costs, not measured fatigue or physiological optima.
const METHODOLOGY=Object.freeze({
 powerlifting:Object.freeze({goal:'powerlifting',specificity:3,coverage:1,overlap:2,peak:true}),
 bodybuilding:Object.freeze({goal:'bodybuilding',specificity:1,coverage:3,overlap:3,peak:false}),
 powerbuilding:Object.freeze({goal:'powerbuilding',specificity:2,coverage:2,overlap:2.5,peak:false})
});
function methodology(goal){return Object.hasOwn(METHODOLOGY,goal)?METHODOLOGY[goal]:null;}
// Compound support is a separate view of programmed exposure; it does not
// assume that an isometric contribution equals direct hypertrophy work.
function compoundSupportAudit(sessions=[],options={}){
 const canonical=x=>({squat:'Back Squat',backsquat:'Back Squat',benchpress:'Bench Press',deadlift:'Deadlift',conventionaldeadlift:'Deadlift',overheadpress:'Overhead Press',ohp:'Overhead Press'})[norm(x)]||null;
 const targets={
  'Back Squat':{key:'squat',muscles:['Quads','Glutes','Core']},
  'Bench Press':{key:'bench',muscles:['Chest','Triceps','Upper Back']},
  'Deadlift':{key:'deadlift',muscles:['Hamstrings','Glutes','Lower Back','Upper Back','Forearms']},
  'Overhead Press':{key:'overheadPress',muscles:['Shoulders','Triceps','Upper Back']}
 };
 const rows=(Array.isArray(sessions)?sessions:[]).flatMap(day=>(day.exercises||[]).map(e=>({e,day:day.id??day.name??day.title??null})));
 const primary=e=>e.role==='primary'||e.compound===true&&!e.secondary;
 const selected=Array.isArray(options.requiredLifts)?options.requiredLifts:rows.filter(x=>primary(x.e)).map(x=>x.e.name);
 const lifts=[...new Set(selected.map(canonical).filter(Boolean))],unknown=new Set(),total=Object.create(null),support=Object.create(null),assistance=[];
 const empty=()=>({primary:0,secondary:0,stabilising:0});
 const add=(obj,role,count)=>{const m=role.group;if(!obj[m])obj[m]=empty();if(Object.hasOwn(obj[m],role.role))obj[m][role.role]+=count;};
 for(const {e,day} of rows){
  const count=Array.isArray(e.sets)?e.sets.filter(s=>s&&!/^(?:w\d*|warm[\s-]*up(?: set)?|cardio|excluded)$/i.test(String(s.type||''))).length:Number.isInteger(e.sets)&&e.sets>0?e.sets:0;
  if(!count)continue;
  const roles=regionalRegistry()?.regionalRoles(e.name)||[],info=exerciseIntelligence?.get(e.name);
  if(!roles.length)unknown.add(String(e.name||'Unknown'));
  for(const role of roles){add(total,role,count);if(!primary(e))add(support,role,count);}
  if(!primary(e)&&info)assistance.push({name:e.name,day,sets:count,specificity:info.specificity||{}});
 }
 const reports=lifts.map(lift=>{
  const t=targets[lift],muscles=t.muscles.map(m=>({muscle:m,total:total[m]||empty(),assistance:support[m]||empty()}));
  const missing=muscles.filter(x=>!Object.values(x.total).some(v=>v>0)).map(x=>x.muscle);
  const movements=assistance.filter(x=>Number(x.specificity[t.key])>=2).map(x=>({name:x.name,day:x.day,sets:x.sets,specificity:x.specificity[t.key]}));
  return {lift,muscles,missing,movements};
 });
 // These are review priorities, not hard quotas. Unknown profiles must
 // not create artificial penalties or encourage unnecessary assistance.
 return {lifts:reports,unknown:[...unknown],penalty:unknown.size?0:reports.reduce((sum,r)=>sum+r.missing.length,0),heuristic:true,advisory:true};
}

function fatigueAudit(sessions=[],options={}){
 const planned=options.mode!=='completed',unknown=[],missingEffort=[];
 const round=n=>Math.round(n*100)/100;
 const add=(out,key,value)=>{out[key]=(out[key]||0)+value;};
 const days=(Array.isArray(sessions)?sessions:[]).map((day,i)=>{
  const muscles=Object.create(null),patterns=Object.create(null),shared={hinge:0,press:0,grip:0};let axial=0,total=0;
  for(const ex of day.exercises||[]){
   const info=profile(ex.name),sets=Array.isArray(ex.sets)?ex.sets.filter(s=>s&&!/^(?:w|warm[\s-]*up|cardio)$/i.test(String(s.type||''))&&(planned||s.done===true)):planned&&Number.isInteger(ex.sets)&&ex.sets>0?Array.from({length:Math.min(30,ex.sets)},()=>({})): [];
   if(!sets.length)continue;
   if(!info){unknown.push({day:i,name:ex.name});continue;}
   const effort=sets.reduce((sum,s)=>{
    const r=num(planned?(s.targetRpe??ex.targetRpe):s.rpe);
    if(!Number.isFinite(r)||r<6||r>10){missingEffort.push({day:i,name:ex.name});return sum+1;}
    return sum+.75+(r-6)*.125;
   },0);
   const direct=new Set(info.primaryGroups||[info.primary]);
   for(const m of direct)add(muscles,m,effort);
   for(const m of new Set(info.secondary||[]))if(!direct.has(m))add(muscles,m,effort*.5);
   add(patterns,info.pattern||'unclassified',effort);axial+=Math.max(0,Number(info.axial)||0)*effort;total+=effort;
   const p=exerciseIntelligence?.get(ex.name),movement=String(p?.pattern||'');
   if(/^(?:hinge|deadlift)$/.test(movement))shared.hinge+=effort;
   if(/^(?:horizontal-press|incline-press|vertical-press|press-isometric|dip)$/.test(movement))shared.press+=effort;
   if([...(p?.primary||[]),...(p?.secondary||[])].some(m=>/^(?:grip|forearms|forearm flexors)$/i.test(m)))shared.grip+=effort;
  }
  return {day:day.name||day.title||String(i+1),offset:options.dayOffsets?.[i]??null,muscles,patterns,shared,axial,total};
 });
 const offsets=days.map(d=>d.offset),known=offsets.every(Number.isFinite)&&new Set(offsets).size===offsets.length;
 const pairs=[];let penalty=0;
 if(known)for(let i=0;i<days.length;i++)for(let j=i+1;j<days.length;j++){
  const a=days[i],b=days[j],gap=Math.abs(a.offset-b.offset);
  if(gap>2)continue;
  const overlap=(left,right)=>Object.entries(left).reduce((sum,[k,n])=>sum+Math.max(0,Math.min(n,right[k]||0)-2),0);
  // Distinct dimensions describe the same workload; max avoids adding muscle and pattern overlap twice.
  const muscular=overlap(a.muscles,b.muscles),movement=overlap(a.patterns,b.patterns);
  const axial=Math.max(0,Math.min(a.axial,b.axial)-4)/2;
  const shared=Math.max(Math.max(0,Math.min(a.shared.hinge,b.shared.hinge)-2),Math.max(0,Math.min(a.shared.press,b.shared.press)-2),.5*Math.max(0,Math.min(a.shared.grip,b.shared.grip)-2));
  const cost=Math.max(muscular,movement,axial,shared)*(gap<=1?1:.35);
  if(cost>0)pairs.push({from:a.day,to:b.day,gap,muscular:round(muscular),movement:round(movement),axial:round(axial),shared:round(shared),cost:round(cost)});
  penalty+=cost;
 }
 return {mode:planned?'planned':'completed',days,pairs,penalty:round(penalty),scheduleKnown:known,unknown,missingEffort,heuristic:true,advisory:true};
}

// Movement-family distribution is separate from estimated muscular stimulus.
 // It is a conservative scheduling heuristic, never a recovery measurement.
 function movementDistribution(sessions=[],offsets=[]){
  const entries=sessions.map((d,i)=>({index:i,offset:offsets[i],exercises:(d.exercises||[]).map(e=>{
   const info=profile(e.name),detail=exerciseIntelligence?.get(e.name);
   const count=workingCount(e),rpe=Number(e.targetRpe)||7;
   const pattern=detail?.pattern||info?.pattern;
   return {name:norm(e.name),pattern,group:info?.primary,count,effort:count*(.75+.125*Math.max(0,Math.min(4,rpe-6))),axial:Number(info?.axial)||0,primary:e.role==='primary'||e.compound===true&&!e.secondary};
  }).filter(e=>e.pattern&&e.count>0)}));
  if(offsets.length!==entries.length||offsets.some(x=>!Number.isFinite(x)))return {penalty:0,pairs:[],scheduleKnown:false,heuristic:true};
  const pairs=[];let total=0;
  for(let i=1;i<=entries.length&&entries.length>1;i++){
   const a=entries[i-1],b=entries[i%entries.length],gap=i===entries.length?7+b.offset-a.offset:b.offset-a.offset;if(gap<1||gap>2)continue;
   let cost=0,matches=[];
   for(const x of a.exercises)for(const y of b.exercises){
    const heavyLower=x.primary&&y.primary&&['squat','deadlift','hinge','knee-dominant'].includes(x.pattern)&&['squat','deadlift','hinge','knee-dominant'].includes(y.pattern);
    const same=x.pattern===y.pattern,identical=x.name===y.name;
    if(!same&&!heavyLower)continue;
    const overlap=Math.min(x.effort,y.effort);
    // Same muscle, different patterns is not penalised here unless both
    // are demanding primary lower-body lifts; existing fatigueAudit handles muscle/axial overlap.
    const charge=(overlap*(identical?2.4:1.3)+(heavyLower?3:0))*(gap===1?1:.3);
    cost+=charge;matches.push({from:x.name,to:y.name,pattern:x.pattern,heavyLower});
   }
   if(cost){total+=cost;pairs.push({from:a.index,to:b.index,gap,cost:Math.round(cost*100)/100,matches});}
  }
  return {penalty:Math.round(total*100)/100,pairs,scheduleKnown:true,heuristic:true};
 }
 // Redistribute only interchangeable, unprotected assistance movements. Swapping equal
 // set counts and identical direct muscle regions preserves split/weekly coverage.
 function redistributeMovement(sessions=[],options={}){
  const offsets=options.offsets||[],copy=JSON.parse(JSON.stringify(sessions)),changes=[];
  const canonical=n=>exerciseIntelligence?.get(n)?.name||n;
  const stable=(d,e)=>options.protect?.(d,e)||e.protectedPrescription&&!e.distributable||e.weakPointTechnique||e.coordinatedSecondary||e.equipmentId||e.coreDecision||e.compound||['primary','secondary'].includes(e.role)||/romanian deadlift/i.test(e.name);
  const score=()=>movementDistribution(copy,offsets).penalty;
  const before=score();let current=before;
  // At most two strictly improving swaps. Inspect only same-muscle, equal-dose pairs.
  for(let pass=0;pass<2&&current>0;pass++){
   let best=null,attempts=0;
   for(let i=0;i<copy.length;i++)for(let j=i+1;j<copy.length;j++){
    const a=copy[i],b=copy[j];if(options.locked?.(a)||options.locked?.(b))continue;
    for(let x=0;x<a.exercises.length;x++)for(let y=0;y<b.exercises.length;y++){
     const u=a.exercises[x],v=b.exercises[y],p=profile(u.name),q=profile(v.name);
     if(!p||!q||p.primary!==q.primary||(exerciseIntelligence?.get(u.name)?.pattern||p.pattern)===(exerciseIntelligence?.get(v.name)?.pattern||q.pattern)||stable(a,u)||stable(b,v)||workingCount(u)!==workingCount(v)||options.sameTier&&!options.sameTier(u,v))continue;
     if(a.exercises.some(z=>canonical(z.name)===canonical(v.name))||b.exercises.some(z=>canonical(z.name)===canonical(u.name)))continue;
     if(++attempts>24)continue;
     a.exercises[x]=v;b.exercises[y]=u;const value=score();a.exercises[x]=u;b.exercises[y]=v;
     if(value<current-.25&&(!best||value<best.value))best={i,j,x,y,u,v,value};
    }
   }
   if(!best)break;
   const a=copy[best.i],b=copy[best.j];
   a.exercises[best.x]=best.v;b.exercises[best.y]=best.u;
   changes.push({fromDay:a.id??best.i,toDay:b.id??best.j,from:best.u.name,to:best.v.name,reason:'Complementary movement-family spacing; same work-set dose.'});
   current=best.value;
  }
  return {sessions:copy,before,after:current,changes,heuristic:true};
 }
 // A read-only successor profile: explicitly saved choices are different from
 // observed familiarity. Only completed, linked, comparable exposures inform fatigue
 // or lift progression; unknown equipment and recovery are excluded from decisions.
 function successorProfile(history=[],options={}){
  const cutoff=Number.isFinite(options.now)?options.now:Date.now(),rows=Array.isArray(history)?history:[];
  const ids=new Map();for(const s of rows){const id=String(s?.id??'');if(id)ids.set(id,(ids.get(id)||0)+1);}
  const clean=rows.filter(s=>s?.id!=null&&ids.get(String(s.id))===1&&Number.isFinite(Date.parse(s.date||s.completedAt))&&Date.parse(s.date||s.completedAt)<=cutoff);
  const normExercise=n=>exerciseIntelligence?.get(n)?.name||String(n||'').trim();
  const choices=x=>[...new Set((Array.isArray(x)?x:[]).map(normExercise).filter(n=>n&&exerciseIntelligence?.get(n)))].slice(0,80);
  const used=new Map(),linked=[];
  for(const session of clean){
   const exercises=[];
   for(const e of session.exercises||[]){
    const a=e.ascensionLink,l=e.programmeLink,c=e.sxStrengthSizeCompanion||e.sxPowerbuildingSupport;
    if(a?.week===6||Number(a?.week)===6||l?.recovery||l?.assessment||c?.deloadSupport||Number(c?.week)===6||/recovery|deload|taper|assessment/i.test(String(l?.phase||'')))continue;
    const sets=(e.sets||[]).filter(z=>!/^w(?:\d+)?$|warm[\s-]*up/i.test(String(z.type||'')));
    if(!sets.length||sets.some(z=>z.done!==true||z.completed===false||!Number.isFinite(num(z.weight))||num(z.weight)<=0||!Number.isInteger(num(z.reps))||num(z.reps)<1||!/^(?:working(?: set)?|top(?: set)?(?: \d+)?|back[\s-]*(?:off|down)(?: set)?(?: \d+)?|b)$/i.test(String(z.type||'Working Set'))))continue;
    const name=normExercise(e.name);if(!name||!exerciseIntelligence?.get(name))continue;
    const equipment=String(e.equipmentId||'');
    const key=[name,equipment].join('|'),old=used.get(key)||{name,equipment,observations:0,lastDate:0};
    old.observations++;old.lastDate=Math.max(old.lastDate,Date.parse(session.date||session.completedAt));used.set(key,old);
    // Classic support logger metadata has explicit prescribed dose; normalise
    // it for the existing comparable response engine, without altering history.
    if(!a&&!l&&c?.cycleId&&Number.isInteger(Number(c.week))&&!c.weakPointTechnique&&Number.isInteger(Number(c.plannedSets))&&sets.length===Number(c.plannedSets)){
     const day=String(c.day||c.sourceLift||'');if(day)exercises.push({...e,programmeLink:{system:'adaptive-block',programmeId:c.cycleId,week:Number(c.week),dayId:day,exerciseName:e.name,role:'assistance',plannedSets:Number(c.plannedSets),repsMin:Number(c.repsMin),targetRpe:Number(c.targetRpe),goal:'powerlifting'},sets});continue;
    }
    if(l?.system==='adaptive-block'&&!l.goal&&['powerlifting','powerbuilding','bodybuilding'].includes(l.mode))exercises.push({...e,programmeLink:{...l,goal:l.mode},sets});
    else exercises.push({...e,sets});
   }
   if(exercises.length)linked.push({...session,exercises});
  }
  const slotKey=e=>{const a=e.ascensionLink,l=e.programmeLink;return a?.cycleId?[a.cycleId,Number(a.week),norm(e.name),'primary'].join('|'):l?.programmeId?[l.programmeId,Number(l.week),String(l.dayId??l.slot),norm(e.name),l.role].join('|'):null;};
  const counts=new Map();for(const s of linked)for(const e of s.exercises||[]){const k=slotKey(e);if(k)counts.set(k,(counts.get(k)||0)+1);}
  const unique=linked.map(s=>({...s,exercises:s.exercises.filter(e=>{const k=slotKey(e);return !k||counts.get(k)===1;})})).filter(s=>s.exercises.length);
  const model=responseProfile(unique,{now:cutoff}),safe=model.exposures.filter(x=>x.known&&!x.recovery);
  const primary={};for(const name of ['Back Squat','Bench Press','Deadlift','Overhead Press']){
   const list=safe.filter(r=>r.role==='primary'&&norm(normExercise(r.name))===norm(name)&&Number.isFinite(r.estimate)&&(!options.sourceCycleId||r.programmeId===options.sourceCycleId));
   if(!list.length)continue;const last=list.at(-1),same=list.filter(r=>r.equipment===last.equipment),recent=same.slice(-3),two=recent.slice(-2);
   const hard=!!last.equipment&&two.length===2&&two.every(r=>r.hard)&&two[0].count===two[1].count&&two[0].min===two[1].min&&Math.abs(two[0].target-two[1].target)<=.5&&cutoff-last.date<=42*86400000;
   primary[name]={observations:same.length,equipment:last.equipment,lastDate:last.date,latestEstimate:Math.round(last.estimate*10)/10,latestControlledEstimate:Math.round((same.filter(r=>r.controlled).at(-1)?.estimate||0)*10)/10||null,firstEstimate:Math.round(same[0].estimate*10)/10,repeatedDifficulty:hard,sourceProgramme:last.programmeId,referencePolicy:hard?'conservative-start':'confirmed-reference'};
  }
  const responses=model.exerciseResponses.filter(r=>r.observations>=3&&r.lastDate<=cutoff&&cutoff-r.lastDate<=56*86400000&&r.equipment&&['repeated-difficulty','improving','stable-tolerated'].includes(r.status)).slice(-80);
  return {version:1,sourceCycleId:options.sourceCycleId||null,asOf:cutoff,programmes:model.programmeCount,exposures:model.observations,knownEffort:model.knownEffort,primary,responses,observedExercises:[...used.values()].sort((a,b)=>b.observations-a.observations||b.lastDate-a.lastDate).slice(0,80),preferences:{preferred:choices(options.preferred),excluded:choices(options.excluded)},experience:['beginner','intermediate','experienced','advanced'].includes(options.experience)?options.experience:null,heuristic:true};
 }

// Persistent evidence is derived from durable completed workout records, not
// synthetic scores or a second mutable store. Separate equipment, roles, goals
// and prescriptions. Never interpret strength changes as measured hypertrophy.
function responseProfile(history=[],options={}){
 const now=Number.isFinite(options.now)?options.now:Date.now(),rows=new Map();
 for(const session of Array.isArray(history)?history:[]){
  const date=Date.parse(session?.date||session?.completedAt||'');if(!Number.isFinite(date)||date>now)continue;
  for(const e of session.exercises||[]){
   const l=e.programmeLink,a=e.ascensionLink;
   const classic=!!a&&Array.isArray(a.plannedSets)&&norm(a.lift)===norm(e.name)&&Number.isFinite(Date.parse(a.cycleId));
   const linked=l?.system==='adaptive-block'&&typeof l.programmeId==='string'&&!!l.programmeId&&norm(l.exerciseName)===norm(e.name)&&['primary','secondary','assistance'].includes(l.role);
   if(!classic&&!linked)continue;
   const programmeId=classic?a.cycleId:l.programmeId,week=Number(classic?a.week:l.week);
   if(!Number.isInteger(week)||week<1||week>52||classic&&week>6)continue;
   if(options.programmeId===programmeId&&Number.isFinite(options.beforeWeek)&&week>=options.beforeWeek)continue;
   const recovery=classic?week===6:!!l.recovery;
   const goal=classic?'powerlifting':l.mode==='aesthetic'?'bodybuilding':l.mode==='hybrid'?'powerbuilding':l.goal;
   if(!methodology(goal)||options.goal&&options.goal!==goal)continue;
   const count=Number(classic?a.plannedSets.length:l.plannedSets),target=num(classic?a.targetRpe:l.targetRpe),min=num(classic?a.plannedSets[0]?.reps:l.prescribedReps??l.repsMin);
   if(!Number.isInteger(count)||count<1||count>30||!Number.isInteger(min)||min<1||!Number.isFinite(target)||target<6||target>10)continue;
   const work=(e.sets||[]).filter(z=>z&&!/^(?:w\d*|warm[\s-]*up(?: set)?)$/i.test(String(z.type||'')));
   if(work.length!==count||work.some(z=>z.done!==true||z.completed===false||!Number.isFinite(num(z.weight))||num(z.weight)<=0||!Number.isInteger(num(z.reps))||num(z.reps)<1||!/^(?:working(?: set)?|top(?: set)?(?: \d+)?|back[\s-]*(?:off|down)(?: set)?(?: \d+)?|b|deload(?: \d+)?)$/i.test(String(z.type||'Working Set'))))continue;
   const known=work.every(z=>Number.isFinite(num(z.rpe))&&num(z.rpe)>=6&&num(z.rpe)<=10);
   const role=classic?'primary':l.role,equipment=String(e.equipmentId||''),day=classic?norm(a.lift):String(l.dayId??l.slot??'');
   if(!day)continue;
   const primary=role==='primary',top=work.find(z=>/^top(?: set)?(?: \d+)?$/i.test(z.type||''))||work[0];
   const hard=known&&work.some((z,i)=>num(z.reps)<(classic?Number(a.plannedSets[i]?.reps):min)||num(z.rpe)>=9.5||num(z.rpe)>target+1);
   const controlled=known&&work.every((z,i)=>num(z.reps)>=(classic?Number(a.plannedSets[i]?.reps):min)&&num(z.rpe)<=target+.25);
   const average=f=>work.reduce((sum,z)=>sum+num(z[f]),0)/count;
   const info=profile(e.name);
   const key=[programmeId,week,day,norm(e.name),equipment,role].join('|');
   const row={programmeId,week,day,date,goal,name:e.name,equipment,role,count,target,min,recovery,known,hard,controlled,muscle:info?.primary||null,meanKg:average('weight'),meanReps:average('reps'),meanRpe:known?average('rpe'):null,estimate:primary&&num(top.reps)<=12?num(top.weight)*(num(top.reps)===1?1:1+num(top.reps)/30):null};
   if(!rows.has(key)||rows.get(key).date<date)rows.set(key,row);
  }
 }
 const exposures=[...rows.values()].sort((a,b)=>a.date-b.date||a.week-b.week),cohorts=new Map();
 for(const row of exposures.filter(x=>x.known&&!x.recovery)){
  const k=[row.goal,norm(row.name),row.equipment,row.role,row.day,row.count,row.min,row.target].join('|');if(!cohorts.has(k))cohorts.set(k,[]);cohorts.get(k).push(row);
 }
 const exerciseResponses=[...cohorts.values()].map(list=>{
  const recent=list.slice(-5),a=recent[0],b=recent.at(-1),n=recent.length;
  const comparable=n>=3,controlled=recent.filter(x=>x.controlled).length,hard=recent.filter(x=>x.hard).length;
  const improved=comparable&&b.controlled&&(b.meanKg>a.meanKg+.01&&b.meanReps>=a.meanReps-.01||Math.abs(b.meanKg-a.meanKg)<.01&&(b.meanReps>a.meanReps+.25||b.meanReps>=a.meanReps-.01&&b.meanRpe<a.meanRpe-.5));
  return {goal:b.goal,name:b.name,equipment:b.equipment,role:b.role,day:b.day,muscle:b.muscle,sets:b.count,reps:b.min,targetRpe:b.target,observations:n,programmes:new Set(recent.map(x=>x.programmeId)).size,status:!comparable?'learning':recent.slice(-2).every(x=>x.hard)?'repeated-difficulty':improved?'improving':controlled===n&&Math.abs(b.meanKg-a.meanKg)<.01&&Math.abs(b.meanReps-a.meanReps)<=.25&&Math.abs(b.meanRpe-a.meanRpe)<=.5?'stable-tolerated':'mixed',controlled,hard,lastDate:b.date};
 });
 return {version:'1.1',exposures,exerciseResponses,programmeCount:new Set(exposures.map(x=>x.programmeId)).size,observations:exposures.length,knownEffort:exposures.filter(x=>x.known).length,heuristic:true,readOnly:true};
}
// Phase decisions are based on two consecutive finished weeks, never a single bad set.
// Classic AscensionX remains review-only: do not move its competition-lift calendar.
function phaseDecision(model,options={}){
 const {programmeId,week,goal}=options,phase=options.phase||'Development';
 const base={phase,action:'maintain',muscles:[],flags:[],reason:'Keep planned phase; insufficient comparable recent evidence.',heuristic:true};
 if(!methodology(goal)||!programmeId||!Number.isInteger(week)||week<3)return base;
 if(options.fixedRecovery||options.peak||options.assessment)return {...base,reason:'Preserve protected peak, assessment or scheduled recovery.'};
 const prior=(model.exposures||[]).filter(x=>x.programmeId===programmeId&&x.goal===goal&&x.week<week);
 if(prior.some(x=>x.week===week-1&&x.recovery))return {...base,reason:'Previous week included recovery; collect fresh evidence before another adjustment.'};
 const current=prior.filter(x=>x.week===week-1&&x.known&&!x.recovery),previous=prior.filter(x=>x.week===week-2&&x.known&&!x.recovery);
 if(current.length<2||previous.length<2||options.completeWeeks!==true)return base;
 const key=x=>[norm(x.name),x.equipment,x.role,x.day,x.count].join('|');
 const flags=current.filter(x=>x.hard&&previous.some(y=>key(x)===key(y)&&y.hard&&Math.abs(x.target-y.target)<=.5&&(goal==='powerlifting'||x.min===y.min)));
 const muscles=[...new Set(flags.map(x=>x.muscle).filter(Boolean))];
 const reason=flags.length? 'Repeated high effort or missed repetitions in comparable exposures across two completed weeks.':'No repeated difficulty across the last two comparable weeks.';
 if(goal==='powerlifting')return {...base,action:flags.length?'review-strength-phase':'maintain',flags:flags.map(x=>x.name),muscles,reason:reason+' Preserve classic loading and review readiness before the next phase.'};
 if(goal==='powerbuilding'&&flags.length){
  // Hybrid training must protect primary strength work before changing
  // assistance. A phase recommendation remains advisory.
  if(flags.some(x=>x.role==='primary'||x.role==='secondary'))return {...base,action:'review-strength-phase',flags:flags.map(x=>x.name),muscles,reason:reason+' Review compound readiness and assistance overlap before changing strength progression.'};
  return {...base,action:muscles.length?'local-recovery':'maintain',muscles,flags:flags.map(x=>x.name),reason:reason+' Review local assistance dose; protect primary lift prescriptions.'};
 }
 if(goal==='bodybuilding'&&flags.length){
  const broad=muscles.length>=3&&flags.length>=3&&flags.length/current.length>=.4;
  return {...base,action:broad?'recovery-week':muscles.length?'local-recovery':'maintain',muscles,flags:flags.map(x=>x.name),reason};
 }
 return {...base,reason};
}

const api=Object.freeze({VERSION,
 // Full original implementations are accessible under one CORE namespace.
 get exerciseIntelligence(){return exerciseIntelligence;},
 get optimisation(){return optimisation;},
 get programme(){return root.SX2Engine;},
 get powerProgramme(){return root.SXPowerProgramme;},
 get periodisedProgramme(){return root.SXNextEngine||(typeof require==='function'?require('../../AscensionX2/next-engine.js'):null);},
 get assistance(){return root.SXAscensionAdaptive;},
 get architecture(){const A=root.SXAscensionAdaptive;return Object.freeze({rank:A.rankArchitectureCandidates,sequence:A.sequenceArchitecture,audit:A.auditArchitecture,family:A.architectureFamily});},
 get loading(){return root.SXAdaptiveSetGuidance;},
 get selection(){return root.SXAscensionSelection;},
 get classicPrescription(){return root.SXAscensionPrescription;},
 get recoveryGuard(){return root.SXAscensionLoadGuard;},
 get volume(){return volume;},
 get muscleIntelligence(){return regionalRegistry();},
 regionalExposure(sessions,options={}){return regionalRegistry()?.exposure(sessions,options)||{rows:[],unknown:[],heuristic:true,unavailable:true};},
 get science(){return root.SXScientificEngine;},
 // Analytics ownership remains Spartan Intelligence; CORE consumes results.
 get athleteFeedback(){return root.SXAscensionCycleIntelligence;},
 methodology,movementDistribution,redistributeMovement,successorProfile,responseProfile,phaseDecision,fatigueAudit,compoundSupportAudit,restAdvice,restTrend,profile,workingCount,assessTop,auditWeek,techniqueOptions,techniquePriorities,selectTechnique,inheritedSupport,inheritedCoverage,inheritedLoadAdvice,recommendAssistance,substituteAssistance,warmup,athleteModel,reviewBlock,volumeDecision,optimiseWeek});root.SXCore=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
