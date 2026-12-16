/* CORE goal intelligence — first release: read-only planning milestones.
   The athlete's current 1RM and approved TM remain authoritative.
   Goal-equivalent sets are illustrative, never workout prescriptions. */
(function(root){
'use strict';
const VERSION='1.0-preview',KEY='sx_intelligence_linked_goals_v1',CYCLE='ascensionx_strength_v1';
const aliases={'Squat':'Back Squat','Back Squat':'Back Squat','Bench Press':'Bench Press','Deadlift':'Deadlift','Overhead Press':'Overhead Press'};
const valid=x=>typeof x==='number'&&Number.isFinite(x)&&x>=1&&x<=1500;
const kg=x=>Math.round(x*10)/10;
function goalKey(lift){return aliases[lift]==='Back Squat'?'Squat':aliases[lift]||null;}
function readGoals(storage=root.localStorage){
 try{const raw=storage.getItem(KEY);if(!raw||raw.length>20000)return {};
 const v=JSON.parse(raw);return Object.fromEntries(['Squat','Bench Press','Deadlift','Overhead Press'].filter(k=>valid(v?.[k])).map(k=>[k,v[k]]));}catch(_){return {};}
}
function readCycle(storage=root.localStorage){
 try{const raw=storage.getItem(CYCLE);if(!raw||raw.length>8000000)return null;const s=JSON.parse(raw);return s?.cycle?.created&&Number.isFinite(Date.parse(s.cycle.created))&&s.profile?.max?s:null;}catch(_){return null;}
}
// Epley with estimated reps in reserve: a transparent starting heuristic,
// not an individualized validated RPE table. Limit to low/moderate reps.
function equivalent(max,reps,rpe,step=5){
 if(!valid(max)||!Number.isInteger(reps)||reps<1||reps>8||!Number.isFinite(rpe)||rpe<6||rpe>10||!Number.isFinite(step)||step<=0||step>10)return null;
 const effective=reps+10-rpe,raw=effective===1?max:max/(1+effective/30);
 const load=Math.floor((raw+1e-8)/step)*step;
 return load>0?kg(load):null;
}
function preview({lift,goal,current,step=5,rpe=8,workout=null}={}){
 const name=aliases[lift];if(!name||!valid(goal))return null;
 const known=valid(current),gap=known?kg(goal-current):null;
 const rows=[8,5,4,3,2,1].map(reps=>({reps,rpe,current:known?equivalent(current,reps,rpe,step):null,target:equivalent(goal,reps,rpe,step)}));
 // These are actual native prescribed sets, not recalculated from the goal.
 const session=workout?.exercise===name&&Number.isInteger(workout.week)&&Array.isArray(workout.sets)?{
 week:workout.week,tm:workout.tm,targetRpe:workout.targetRpe,sets:workout.sets.map(s=>({weight:s.weight,reps:s.reps})),recovery:workout.week===6}:null;
 return {version:VERSION,lift:name,goal,current:known?current:null,gap,progressPct:known?kg(current/goal*100):null,rows,session,
 status:!known?'current-1rm-required':gap<=0?'target-met-or-below-baseline':'working-towards-target',
 guidance:!known?'Set a current 1RM in AscensionX to compare capacity.':gap<=0?'Maintain verified capacity; review the next goal before changing the programme.':'Use current capacity and prescribed RPE; reassess progress from completed sets before changing training max.',
 advisoryOnly:true,autoApply:false};
}
function fromStorage(lift,storage=root.localStorage,workout=null){
 const key=goalKey(lift),goals=readGoals(storage),state=readCycle(storage);
 if(!key||!valid(goals[key]))return null;
 const name=aliases[lift],active=Array.isArray(state?.cycle?.exercises)&&state.cycle.exercises.includes(name);
 // Never use an inactive lift's old max as active-cycle evidence.
 const current=active?Number(state.profile.max[name]):null;
 return preview({lift,goal:goals[key],current:valid(current)?current:null,workout});
}
const api=Object.freeze({VERSION,KEY,goalKey,readGoals,readCycle,equivalent,preview,fromStorage});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXGoalIntelligence=api;
})(typeof window!=='undefined'?window:globalThis);
