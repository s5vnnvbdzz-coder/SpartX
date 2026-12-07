/* CORE shared programming intelligence v0.1. Pure functions; no storage writes.
 * Counts working sets only. Exposure and fatigue scores are coaching heuristics,
 * not measurements or universal physiological limits. */
(function(root){
'use strict';
if(typeof module!=='undefined'&&module.exports&&!root.SXScientificEngine)require('../science/evidence-engine.js');
const volume=root.SXVolumeIntelligence||(typeof require==='function'?require('../science/volume-intelligence.js'):null);
if(!volume)throw Error('CORE requires the shared volume intelligence module.');
const VERSION='0.1.0';
const norm=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const num=v=>v==null||v===''?NaN:Number(v);
const variants={
 pausesquat:'Back Squat',pausedsquat:'Back Squat',pausedbacksquat:'Back Squat',temposquat:'Back Squat',highbarsquat:'Back Squat',
 pausedbenchpress:'Bench Press',closegripbenchpress:'Bench Press',pauseddeadlift:'Deadlift',tempodeadlift:'Deadlift',
 conventionaldeadlift:'Deadlift',romaniandeadlift:'Romanian Deadlift'
};
function profile(name){return volume.classify(variants[norm(name)]||name);}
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
 return {version:VERSION,goal,exposure,unknown,kneeFlexion,dayDemand,scheduleKnown:known,warnings,recommendations,advisory:true};
}
const api=Object.freeze({VERSION,profile,workingCount,assessTop,auditWeek});root.SXCore=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
