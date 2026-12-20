/* CORE regional muscle-role and exposure registry. Read-only. Weighted exposure is a coaching heuristic, not measured hypertrophy or fatigue. */
(function(global){
 'use strict';
const muscleProfiles=[["Kettlebell Counterbalance Squat","quads,glutes","adductors,core,shoulders,upper_back,forearms"],["Kettlebell Goblet Squat","quads,glutes","adductors,core,upper_back,forearms"],["Kettlebell Front Squat","quads,glutes","adductors,core,upper_back,shoulders"],["Kettlebell Reverse Lunge","quads,glutes","adductors,hamstrings,core,calves"],["Kettlebell Deadlift","glutes,hamstrings,quads","lower_back,core,forearms,upper_back"],["Kettlebell Romanian Deadlift","hamstrings,glutes","lower_back,core,forearms,upper_back"],["Kettlebell Single-Leg Romanian Deadlift","hamstrings,glutes","adductors,core,lower_back,forearms"],["Kettlebell Swing","glutes,hamstrings","quads,core,forearms,lower_back,upper_back"],["Kettlebell Single-Arm Row","lats,upper_back","biceps,shoulders,core,forearms"],["Kettlebell Single-Arm Floor Press","chest,triceps","shoulders,core"],["Kettlebell Single-Arm Overhead Press","shoulders,triceps","traps,core,forearms"],["Kettlebell Single-Arm Clean","glutes,hamstrings","quads,upper_back,core,forearms,shoulders"],["Machine Hip Abduction","glutes",""],["Machine Hip Adduction","adductors",""],["Machine Chest Fly","chest","shoulders"],["Back Squat|Pause Squat|Tempo Squat|Smith Machine Squat","quads,glutes","adductors,hamstrings,core,lower_back"],["Front Squat|Goblet Squat","quads,glutes","adductors,core,lower_back"],["Box Squat|Safety Bar Squat","glutes,quads","hamstrings,adductors,core,lower_back"],["Hack Squat|Leg Press|Single-Leg Leg Press","quads,glutes","adductors"],["Leg Extension|Single-Leg Leg Extension","quads",""],["Bulgarian Split Squat|Reverse Lunge|Walking Lunge|Step-Up","quads,glutes,adductors","hamstrings,core,calves"],["Single-Leg Romanian Deadlift|Romanian Deadlift|Stiff-Leg Deadlift","hamstrings,glutes","adductors,lower_back,traps,forearms,core"],["45° Back Extension","glutes,lower_back","hamstrings,core"],["Deadlift|Conventional Deadlift|Paused Deadlift","glutes,hamstrings,quads,lower_back","adductors,lats,upper_back,traps,forearms,core,calves"],["Deficit Deadlift","glutes,quads","hamstrings,adductors,lower_back,upper_back,traps,forearms,core"],["Sumo Deadlift","glutes,quads,adductors","hamstrings,lower_back,upper_back,traps,forearms,core"],["Trap Bar Deadlift","quads,glutes","hamstrings,adductors,lower_back,upper_back,traps,forearms,core"],["Hip Thrust|Single-Leg Hip Thrust|Glute Bridge","glutes","hamstrings,adductors,core"],["Cable Kickback","glutes","core"],["Lying Leg Curl|Seated Leg Curl|Single-Leg Curl","hamstrings","calves"],["Standing Calf Raise|Seated Calf Raise","calves",""],["Bench Press Static Hold","triceps,shoulders","chest,upper_back,core"],["Bench Press|Paused Bench Press|Dumbbell Chest Press|Flat Dumbbell Press|Single-Arm Dumbbell Chest Press","chest,triceps","shoulders,core"],["Machine Chest Press|Single-Arm Machine Chest Press","chest,triceps","shoulders"],["Push-Up","chest,triceps","shoulders,core"],["Close-Grip Bench Press","triceps,chest","shoulders"],["Incline Barbell Bench Press|Incline Dumbbell Chest Press|Incline Dumbbell Press","chest,triceps","shoulders,core"],["Decline Bench Press|Decline Dumbbell Press","chest,triceps","shoulders"],["Weighted Dip","chest,triceps","shoulders"],["Chest Fly|Dumbbell Fly|Incline Dumbbell Fly|Cable Crossover|Single-Arm Cable Fly","chest","shoulders,core"],["Overhead Press","shoulders,triceps","traps,core"],["Seated Barbell Shoulder Press|Seated Dumbbell Shoulder Press|Single-Arm Dumbbell Shoulder Press|Arnold Press","shoulders,triceps","traps,core"],["Machine Shoulder Press","shoulders,triceps","traps"],["Iso-Lateral Shoulder Press","shoulders","triceps,traps"],["Lateral Raise|Dumbbell Lateral Raise|Cable Lateral Raise|Single-Arm Cable Lateral Raise|Machine Lateral Raise|Single-Arm Dumbbell Lateral Raise","lateral_delts","traps"],["Rear Delt Fly|Cable Rear Delt Fly|Iso Rear Delt Fly|Rear Delt Reverse Fly|Reverse Pec Deck","shoulders","upper_back,traps"],["Single-Arm Cable Rear Delt Fly","shoulders","upper_back,traps,core"],["Face Pull","shoulders,upper_back","traps,biceps"],["Upright Row","shoulders,traps","biceps,forearms"],["Barbell Row|Pendlay Row|Dumbbell Row|Single-Arm Dumbbell Row","upper_back","lats,biceps,shoulders,forearms,lower_back,core"],["Chest-Supported Row|Seated Cable Row|Single-Arm Cable Row|Wide-Grip Seated Cable Row|Machine High Row|Single-Arm Machine Row|Iso-Lateral Row","upper_back","lats,biceps,shoulders,forearms,traps"],["Lat Pulldown|Neutral-Grip Lat Pulldown|Close-Grip Lat Pulldown|Single-Arm Lat Pulldown|Iso-Lateral Pulldown","lats","upper_back,biceps,shoulders,forearms,traps"],["Pull-Up|Chin-Up|Assisted Pull-Up","lats","upper_back,biceps,forearms,shoulders,core,traps"],["Straight-Arm Pulldown","lats","upper_back,shoulders,core"],["Barbell Curl|Dumbbell Curl|Incline Dumbbell Curl|Alternating Dumbbell Curl|Single-Arm Cable Curl|Preacher Curl|Single-Arm Preacher Curl|Machine Preacher Curl|Cable Curl|EZ-Bar Curl|Concentration Curl","biceps","forearms"],["Hammer Curl|Cross-Body Hammer Curl","biceps,forearms",""],["Triceps Pushdown|Triceps Pushdown (Bar)|Triceps Pushdown (Rope)|Single-Arm Triceps Pushdown|Machine Tricep Extension","triceps",""],["Overhead Triceps Extension|Single-Arm Overhead Triceps Extension|Skull Crusher|Dumbbell Skull Crusher","triceps","shoulders"],["Close-Grip Push-Up","triceps,chest","shoulders,core"],["Bench Dip","triceps,chest","shoulders"],["Ab Wheel","core","shoulders,lower_back"],["Cable Crunch","core",""],["Decline Sit-Up","core","hip_flexors"],["Hanging Knee Raise|Hanging Leg Raise","core,hip_flexors","forearms,lower_back"],["Plank","core","shoulders,glutes,lower_back"],["Side Plank","core","shoulders,glutes"],["Pallof Press","core","shoulders"],["Single-Arm Farmer Carry|Farmer Carry","forearms,core,traps,glutes","quads,calves,shoulders,lower_back"]];
muscleProfiles.push(
 ['Band Pull-Apart|Band Face Pull','shoulders,upper_back','traps'],
 ['Band External Rotation','shoulders','upper_back'],
 ['Band Internal Rotation','shoulders','chest,lats'],
 ['Band Lateral Raise','lateral_delts','traps'],
 ['Band Lateral Walk','glutes','core'],
 ['Band Pallof Press','core','shoulders'],
 ['Band Row','upper_back,lats','biceps,shoulders'],
 ['Band Chest Press','chest,triceps','shoulders'],
 ['Band Biceps Curl','biceps','forearms'],
 ['Band Triceps Pushdown','triceps',''],
 ['Band Good Morning','hamstrings,glutes','lower_back,core'],
 ['Band Glute Bridge','glutes','hamstrings,core'],
 ['Band Squat','quads,glutes','adductors,core']
);
const muscleMap=Object.fromEntries(muscleProfiles.flatMap(([names,primary,secondary])=>
 names.split('|').map(name=>[name,{primary:primary.split(',').filter(Boolean),secondary:secondary.split(',').filter(Boolean)}])
));
const normalizeExerciseName=name=>String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const muscleAliases={'iso lat shoulder press':'Iso-Lateral Shoulder Press','isolateral shoulder press':'Iso-Lateral Shoulder Press','hammer strength iso lateral shoulder press':'Iso-Lateral Shoulder Press','hammer strength isolateral shoulder press':'Iso-Lateral Shoulder Press','hammer strength shoulder press':'Iso-Lateral Shoulder Press','plate loaded iso lateral shoulder press':'Iso-Lateral Shoulder Press','incline db curl':'Incline Dumbbell Curl','incline db curls':'Incline Dumbbell Curl','incline dumbbell curls':'Incline Dumbbell Curl','seated incline dumbbell curl':'Incline Dumbbell Curl','hip abduction':'Machine Hip Abduction','hip abduction machine':'Machine Hip Abduction','seated hip abduction':'Machine Hip Abduction','seated hip abduction machine':'Machine Hip Abduction','abduction':'Machine Hip Abduction','abductor machine':'Machine Hip Abduction','hip abductor machine':'Machine Hip Abduction','hip adduction':'Machine Hip Adduction','hip adduction machine':'Machine Hip Adduction','seated hip adduction':'Machine Hip Adduction','seated hip adduction machine':'Machine Hip Adduction','adduction':'Machine Hip Adduction','adductor machine':'Machine Hip Adduction','hip adductor machine':'Machine Hip Adduction',
 'pec deck':'Machine Chest Fly','pec dec':'Machine Chest Fly','machine pec fly':'Machine Chest Fly',
 'paused back squat':'Pause Squat','paused squat':'Pause Squat','high bar squat':'Back Squat','tempo deadlift':'Paused Deadlift','rdl':'Romanian Deadlift','one arm dumbbell row':'Single-Arm Dumbbell Row','iso lateral row machine':'Iso-Lateral Row',
 deadlift:'Deadlift','barbell deadlift':'Deadlift','conventional barbell deadlift':'Conventional Deadlift',
 squat:'Back Squat','barbell squat':'Back Squat','barbell back squat':'Back Squat',
 bench:'Bench Press','barbell bench press':'Bench Press','benchpress':'Bench Press',
 ohp:'Overhead Press','military press':'Overhead Press','standing overhead press':'Overhead Press',
 'barbell overhead press':'Overhead Press','shoulder press':'Overhead Press',
 'barbell romanian deadlift':'Romanian Deadlift','dumbbell romanian deadlift':'Romanian Deadlift',
 'romanian deadlift barbell':'Romanian Deadlift','hex bar deadlift':'Trap Bar Deadlift',
 'back extension':'45° Back Extension','45 degree back extension':'45° Back Extension','hyperextension':'45° Back Extension',
 'trapbar deadlift':'Trap Bar Deadlift','sumo barbell deadlift':'Sumo Deadlift',
 'iso lat pulldown':'Iso-Lateral Pulldown','iso lat pull down':'Iso-Lateral Pulldown','iso lateral pull down':'Iso-Lateral Pulldown','hammer strength iso lateral pulldown':'Iso-Lateral Pulldown','hammer strength iso lateral pull down':'Iso-Lateral Pulldown','hammer strength lat pulldown':'Iso-Lateral Pulldown','iso lateral front pulldown':'Iso-Lateral Pulldown','hammer strength iso lateral front pulldown':'Iso-Lateral Pulldown',
 'kb counterbalance squat':'Kettlebell Counterbalance Squat','counterbalance squat':'Kettlebell Counterbalance Squat','counter balance squat':'Kettlebell Counterbalance Squat','kettlebell counter balance squat':'Kettlebell Counterbalance Squat','extended arm kettlebell squat':'Kettlebell Counterbalance Squat','kb counter balance squat':'Kettlebell Counterbalance Squat','kb goblet squat':'Kettlebell Goblet Squat','kb front squat':'Kettlebell Front Squat','kb reverse lunge':'Kettlebell Reverse Lunge','kb deadlift':'Kettlebell Deadlift','kb romanian deadlift':'Kettlebell Romanian Deadlift','kb single-leg romanian deadlift':'Kettlebell Single-Leg Romanian Deadlift','kb swing':'Kettlebell Swing','kb single-arm row':'Kettlebell Single-Arm Row','kb single-arm floor press':'Kettlebell Single-Arm Floor Press','kb single-arm overhead press':'Kettlebell Single-Arm Overhead Press','kb single-arm clean':'Kettlebell Single-Arm Clean',
 'hammer strength iso lateral row':'Iso-Lateral Row',
 'life fitness iso lateral row':'Iso-Lateral Row',
 'hammer strength row':'Iso-Lateral Row',
 'machine bicep curl':'Machine Preacher Curl','machine biceps curl':'Machine Preacher Curl','life fitness bicep curl':'Machine Preacher Curl','life fitness biceps curl':'Machine Preacher Curl','machine triceps extension':'Machine Tricep Extension','life fitness tricep extension':'Machine Tricep Extension','life fitness triceps extension':'Machine Tricep Extension',
 'tricep pushdown bar':'Triceps Pushdown (Bar)',
 'tricep pushdown rope':'Triceps Pushdown (Rope)',
 'cable rear delt fly single':'Single-Arm Cable Rear Delt Fly',
 'single cable rear delt fly':'Single-Arm Cable Rear Delt Fly',
 'iso lateral rear delt fly':'Iso Rear Delt Fly',
 'machine iso rear delt fly':'Iso Rear Delt Fly',
 'reverse rear delt fly':'Rear Delt Reverse Fly',
 'side lateral raise':'Lateral Raise','side raise':'Lateral Raise','lat raise':'Lateral Raise','dumbbell side raise':'Dumbbell Lateral Raise','cable side raise':'Cable Lateral Raise','single arm lateral raise':'Single-Arm Dumbbell Lateral Raise','seated lateral raise':'Dumbbell Lateral Raise','leaning cable lateral raise':'Single-Arm Cable Lateral Raise',
 'rear delt reverse fly machine':'Rear Delt Reverse Fly'
};

 // Curated regional roles. Secondary includes substantial loaded supporting
 // work; stabilising indicates lower-specificity tension, not a hypertrophy dose.
 const assign=(names,p,s,t='')=>{for(const name of names.split('|'))muscleMap[name]={primary:p.split(',').filter(Boolean),secondary:s.split(',').filter(Boolean),stabilising:t.split(',').filter(Boolean)};};
 assign('Kettlebell Counterbalance Squat','quads,glutes','adductors','core,shoulders,upper_back,forearms');
 assign('Kettlebell Goblet Squat','quads,glutes','adductors','core,upper_back,forearms');
 assign('Kettlebell Front Squat','quads,glutes','adductors','core,upper_back,shoulders');
 assign('Kettlebell Reverse Lunge','quads,glutes','adductors,hamstrings','core,calves');
 assign('Kettlebell Deadlift','glutes,hamstrings,quads','lower_back','core,forearms,upper_back');
 assign('Kettlebell Romanian Deadlift','hamstrings,glutes','lower_back','core,forearms,upper_back');
 assign('Kettlebell Single-Leg Romanian Deadlift','hamstrings,glutes','adductors','core,lower_back,forearms');
 assign('Kettlebell Swing','glutes,hamstrings','quads','core,forearms,lower_back,upper_back');
 assign('Kettlebell Single-Arm Row','lats,upper_back','biceps,shoulders','core,forearms');
 assign('Kettlebell Single-Arm Floor Press','chest,triceps','shoulders','core');
 assign('Kettlebell Single-Arm Overhead Press','shoulders,triceps','traps','core,forearms');
 assign('Kettlebell Single-Arm Clean','glutes,hamstrings','quads,upper_back','core,forearms,shoulders');
 assign('Deadlift|Conventional Deadlift|Paused Deadlift','glutes,hamstrings,quads','lower_back,traps,upper_back,forearms,adductors','lats,core,calves');
 assign('Deficit Deadlift','glutes,quads,hamstrings','lower_back,traps,upper_back,forearms,adductors','lats,core,calves');
 assign('Sumo Deadlift','glutes,quads,adductors','hamstrings,lower_back,traps,upper_back,forearms','lats,core,calves');
 assign('Trap Bar Deadlift','quads,glutes','hamstrings,lower_back,traps,upper_back,forearms','adductors,lats,core,calves');
 assign('Single-Leg Romanian Deadlift|Romanian Deadlift|Stiff-Leg Deadlift','hamstrings,glutes','lower_back,traps,upper_back,forearms','adductors,lats,core');
 assign('Bench Press|Paused Bench Press|Dumbbell Chest Press|Flat Dumbbell Press|Single-Arm Dumbbell Chest Press|Incline Barbell Bench Press|Incline Dumbbell Chest Press|Incline Dumbbell Press|Decline Bench Press|Decline Dumbbell Press|Push-Up|Band Chest Press','chest','triceps,shoulders','upper_back,core');
 assign('Machine Chest Press|Single-Arm Machine Chest Press','chest','triceps,shoulders');
 assign('Close-Grip Bench Press|Close-Grip Push-Up','triceps','chest,shoulders','upper_back,core');
 assign('Overhead Press|Seated Barbell Shoulder Press|Seated Dumbbell Shoulder Press|Single-Arm Dumbbell Shoulder Press|Arnold Press','shoulders','triceps,traps','core');
 assign('Machine Shoulder Press|Smith Machine Shoulder Press|Iso-Lateral Shoulder Press','shoulders','triceps,traps');
 assign('Barbell Row|Pendlay Row|Dumbbell Row|Single-Arm Dumbbell Row','upper_back,lats','biceps,shoulders,traps','forearms,lower_back,core');
 assign('Chest-Supported Row|Seated Cable Row|Single-Arm Cable Row|Machine High Row|Single-Arm Machine Row|Iso-Lateral Row','upper_back,lats','biceps,shoulders,traps','forearms');
 assign('Wide-Grip Seated Cable Row','upper_back','lats,biceps,shoulders,traps','forearms');
 assign('Lat Pulldown|Neutral-Grip Lat Pulldown|Close-Grip Lat Pulldown|Single-Arm Lat Pulldown|Pull-Up|Chin-Up|Assisted Pull-Up','lats','upper_back,biceps,shoulders,traps','forearms,core');
 assign('Iso-Lateral Pulldown','lats','upper_back,biceps,forearms,shoulders,traps');
 assign('Straight-Arm Pulldown','lats','shoulders','upper_back,core');
 assign('Back Squat|Pause Squat|Tempo Squat|Smith Machine Squat|Box Squat|Safety Bar Squat','quads,glutes','adductors','hamstrings,core,lower_back,upper_back,traps');
 assign('Front Squat|Goblet Squat','quads,glutes','adductors','core,lower_back,upper_back');
 assign('Bench Press Static Hold','triceps,shoulders','chest,upper_back','core');
 const normalizedMuscleNames=new Map(Object.keys(muscleMap).map(name=>[normalizeExerciseName(name),name]));
 const TARGETS={quads:'Quads',glutes:'Glutes',hamstrings:'Hamstrings',
  adductors:'Adductors',calves:'Calves',chest:'Chest',
  upper_back:'Upper Back',lats:'Lats',lower_back:'Lower Back',back:'Back',
  shoulders:'Shoulders',lateral_delts:'Shoulders',traps:'Traps',biceps:'Biceps',triceps:'Triceps',
  forearms:'Forearms',core:'Core',hip_flexors:'Hip flexors'};
 function muscles(name){
  const key=normalizeExerciseName(name);
  const canonical=muscleAliases[key]||normalizedMuscleNames.get(key);
  const result=canonical?muscleMap[canonical]:null;
  return result?{primary:[...result.primary],secondary:[...result.secondary],stabilising:[...(result.stabilising||[])]}:{primary:[],secondary:[],stabilising:[]};
 }
 function primaryGroups(name){return muscles(name).primary.map(key=>TARGETS[key]).filter(Boolean);}
 function primaryGroup(name){
  const result=muscles(name);
  const first=result.primary[0];
  return first?TARGETS[first]||null:null;
 }
 // Stabilisation is retained as a raw involvement count, not stimulus credit.
 const weights=Object.freeze({primary:1,secondary:.5,stabilising:0});
 function regionalRoles(name){
  const result=muscles(name),seen=new Set(),out=[];
  for(const role of Object.keys(weights))for(const key of result[role]){
   const group=TARGETS[key];if(!group||seen.has(group))continue;
   seen.add(group);out.push({key,group,role,weight:weights[role]});
  }
  return out;
 }
 function exposure(sessions,{planned=false}={}){
  const byMuscle=new Map(),unknown=new Set();
  for(const session of Array.isArray(sessions)?sessions:[])for(const ex of session.exercises||[]){
   const sets=Array.isArray(ex.sets)?ex.sets.filter(set=>set&&
      !/(warm|cardio|excluded)/i.test(String(set.type||set.label||''))&&!['w','x'].includes(String(set.type||'').toLowerCase())&&
      (planned||set.done===true&&set.completed!==false)):null;
   const count=sets?sets.length:planned&&Number.isInteger(ex.sets)&&ex.sets>0?ex.sets:0;
   if(!count)continue;
   const roles=regionalRoles(ex.name);
   if(!roles.length){unknown.add(String(ex.name||'Unknown exercise'));continue;}
   for(const {group,role,weight} of roles){
    if(!byMuscle.has(group))byMuscle.set(group,{name:group,primary:0,secondary:0,stabilising:0,sets:0,exercises:Object.create(null)});
    const row=byMuscle.get(group);row[role]+=count;row.sets+=count*weight;
    const source=row.exercises[ex.name]||{primary:0,secondary:0,stabilising:0,sets:0};source[role]+=count;source.sets+=count*weight;row.exercises[ex.name]=source;
   }
  }
  return {rows:[...byMuscle.values()].sort((a,b)=>b.sets-a.sets||a.name.localeCompare(b.name)),unknown:[...unknown],heuristic:true,weights};
 }
 global.SXMuscleLibrary=Object.freeze({muscles,primaryGroup,primaryGroups,regionalRoles,exposure,weights});
 if(typeof module!=='undefined'&&module.exports)module.exports=global.SXMuscleLibrary;
})(typeof window!=='undefined'?window:globalThis);