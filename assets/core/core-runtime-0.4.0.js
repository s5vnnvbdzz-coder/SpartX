/* CORE 0.4.0 browser runtime. Generated from authoritative source modules; do not edit. */
/* intelligence/muscle-library.js */
if(!window.SXMuscleLibrary){
/* CORE regional muscle-role and exposure registry. Read-only. Weighted exposure is a coaching heuristic, not measured hypertrophy or fatigue. */
(function(global){
 'use strict';
const muscleProfiles=[["Machine Chest Fly","chest","shoulders"],["Back Squat|Pause Squat|Tempo Squat|Smith Machine Squat","quads,glutes","adductors,hamstrings,core,lower_back"],["Front Squat|Goblet Squat","quads,glutes","adductors,core,lower_back"],["Box Squat|Safety Bar Squat","glutes,quads","hamstrings,adductors,core,lower_back"],["Hack Squat|Leg Press|Single-Leg Leg Press","quads,glutes","adductors"],["Leg Extension|Single-Leg Leg Extension","quads",""],["Bulgarian Split Squat|Reverse Lunge|Walking Lunge|Step-Up","quads,glutes,adductors","hamstrings,core,calves"],["Single-Leg Romanian Deadlift|Romanian Deadlift|Stiff-Leg Deadlift","hamstrings,glutes","adductors,lower_back,traps,forearms,core"],["45° Back Extension","glutes,lower_back","hamstrings,core"],["Deadlift|Conventional Deadlift|Paused Deadlift","glutes,hamstrings,quads,lower_back","adductors,lats,upper_back,traps,forearms,core,calves"],["Deficit Deadlift","glutes,quads","hamstrings,adductors,lower_back,upper_back,traps,forearms,core"],["Sumo Deadlift","glutes,quads,adductors","hamstrings,lower_back,upper_back,traps,forearms,core"],["Trap Bar Deadlift","quads,glutes","hamstrings,adductors,lower_back,upper_back,traps,forearms,core"],["Hip Thrust|Single-Leg Hip Thrust|Glute Bridge","glutes","hamstrings,adductors,core"],["Cable Kickback","glutes","core"],["Lying Leg Curl|Seated Leg Curl|Single-Leg Curl","hamstrings","calves"],["Standing Calf Raise|Seated Calf Raise","calves",""],["Bench Press Static Hold","triceps,shoulders","chest,upper_back,core"],["Bench Press|Paused Bench Press|Dumbbell Chest Press|Flat Dumbbell Press|Single-Arm Dumbbell Chest Press","chest,triceps","shoulders,core"],["Machine Chest Press|Single-Arm Machine Chest Press","chest,triceps","shoulders"],["Push-Up","chest,triceps","shoulders,core"],["Close-Grip Bench Press","triceps,chest","shoulders"],["Incline Barbell Bench Press|Incline Dumbbell Chest Press|Incline Dumbbell Press","chest,triceps","shoulders,core"],["Decline Bench Press|Decline Dumbbell Press","chest,triceps","shoulders"],["Weighted Dip","chest,triceps","shoulders"],["Chest Fly|Dumbbell Fly|Incline Dumbbell Fly|Cable Crossover|Single-Arm Cable Fly","chest","shoulders,core"],["Overhead Press","shoulders,triceps","traps,core"],["Seated Barbell Shoulder Press|Seated Dumbbell Shoulder Press|Single-Arm Dumbbell Shoulder Press|Arnold Press","shoulders,triceps","traps,core"],["Machine Shoulder Press","shoulders,triceps","traps"],["Lateral Raise|Dumbbell Lateral Raise|Cable Lateral Raise|Single-Arm Cable Lateral Raise|Machine Lateral Raise|Single-Arm Dumbbell Lateral Raise","lateral_delts","traps"],["Rear Delt Fly|Cable Rear Delt Fly|Iso Rear Delt Fly|Rear Delt Reverse Fly|Reverse Pec Deck","shoulders","upper_back,traps"],["Single-Arm Cable Rear Delt Fly","shoulders","upper_back,traps,core"],["Face Pull","shoulders,upper_back","traps,biceps"],["Upright Row","shoulders,traps","biceps,forearms"],["Barbell Row|Pendlay Row|Dumbbell Row|Single-Arm Dumbbell Row","upper_back","lats,biceps,shoulders,forearms,lower_back,core"],["Chest-Supported Row|Seated Cable Row|Single-Arm Cable Row|Wide-Grip Seated Cable Row|Machine High Row|Single-Arm Machine Row|Iso-Lateral Row","upper_back","lats,biceps,shoulders,forearms,traps"],["Lat Pulldown|Neutral-Grip Lat Pulldown|Close-Grip Lat Pulldown|Single-Arm Lat Pulldown","lats","upper_back,biceps,shoulders,forearms,traps"],["Pull-Up|Chin-Up|Assisted Pull-Up","lats","upper_back,biceps,forearms,shoulders,core,traps"],["Straight-Arm Pulldown","lats","upper_back,shoulders,core"],["Barbell Curl|Dumbbell Curl|Alternating Dumbbell Curl|Single-Arm Cable Curl|Preacher Curl|Single-Arm Preacher Curl|Machine Preacher Curl|Cable Curl|EZ-Bar Curl|Concentration Curl","biceps","forearms"],["Hammer Curl|Cross-Body Hammer Curl","biceps,forearms",""],["Triceps Pushdown|Triceps Pushdown (Bar)|Triceps Pushdown (Rope)|Single-Arm Triceps Pushdown|Machine Tricep Extension","triceps",""],["Overhead Triceps Extension|Single-Arm Overhead Triceps Extension|Skull Crusher|Dumbbell Skull Crusher","triceps","shoulders"],["Close-Grip Push-Up","triceps,chest","shoulders,core"],["Bench Dip","triceps,chest","shoulders"],["Ab Wheel","core","shoulders,lower_back"],["Cable Crunch","core",""],["Decline Sit-Up","core","hip_flexors"],["Hanging Knee Raise|Hanging Leg Raise","core,hip_flexors","forearms,lower_back"],["Plank","core","shoulders,glutes,lower_back"],["Side Plank","core","shoulders,glutes"],["Pallof Press","core","shoulders"],["Single-Arm Farmer Carry|Farmer Carry","forearms,core,traps,glutes","quads,calves,shoulders,lower_back"]];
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
const muscleAliases={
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
 assign('Deadlift|Conventional Deadlift|Paused Deadlift','glutes,hamstrings,quads','lower_back,traps,upper_back,forearms,adductors','lats,core,calves');
 assign('Deficit Deadlift','glutes,quads,hamstrings','lower_back,traps,upper_back,forearms,adductors','lats,core,calves');
 assign('Sumo Deadlift','glutes,quads,adductors','hamstrings,lower_back,traps,upper_back,forearms','lats,core,calves');
 assign('Trap Bar Deadlift','quads,glutes','hamstrings,lower_back,traps,upper_back,forearms','adductors,lats,core,calves');
 assign('Single-Leg Romanian Deadlift|Romanian Deadlift|Stiff-Leg Deadlift','hamstrings,glutes','lower_back,traps,upper_back,forearms','adductors,lats,core');
 assign('Bench Press|Paused Bench Press|Dumbbell Chest Press|Flat Dumbbell Press|Single-Arm Dumbbell Chest Press|Incline Barbell Bench Press|Incline Dumbbell Chest Press|Incline Dumbbell Press|Decline Bench Press|Decline Dumbbell Press|Push-Up|Band Chest Press','chest','triceps,shoulders','upper_back,core');
 assign('Machine Chest Press|Single-Arm Machine Chest Press','chest','triceps,shoulders');
 assign('Close-Grip Bench Press|Close-Grip Push-Up','triceps','chest,shoulders','upper_back,core');
 assign('Overhead Press|Seated Barbell Shoulder Press|Seated Dumbbell Shoulder Press|Single-Arm Dumbbell Shoulder Press|Arnold Press','shoulders','triceps,traps','core');
 assign('Machine Shoulder Press|Smith Machine Shoulder Press','shoulders','triceps,traps');
 assign('Barbell Row|Pendlay Row|Dumbbell Row|Single-Arm Dumbbell Row','upper_back,lats','biceps,shoulders,traps','forearms,lower_back,core');
 assign('Chest-Supported Row|Seated Cable Row|Single-Arm Cable Row|Machine High Row|Single-Arm Machine Row|Iso-Lateral Row','upper_back,lats','biceps,shoulders,traps','forearms');
 assign('Wide-Grip Seated Cable Row','upper_back','lats,biceps,shoulders,traps','forearms');
 assign('Lat Pulldown|Neutral-Grip Lat Pulldown|Close-Grip Lat Pulldown|Single-Arm Lat Pulldown|Pull-Up|Chin-Up|Assisted Pull-Up','lats','upper_back,biceps,shoulders,traps','forearms,core');
 assign('Straight-Arm Pulldown','lats','shoulders','upper_back,core');
 assign('Back Squat|Pause Squat|Tempo Squat|Smith Machine Squat|Box Squat|Safety Bar Squat','quads,glutes','adductors,lower_back','hamstrings,core,upper_back');
 assign('Front Squat|Goblet Squat','quads,glutes','adductors,upper_back','core,lower_back');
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
 const weights=Object.freeze({primary:1,secondary:.5,stabilising:.25});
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
}
/* assets/science/evidence-engine.js */
if(!window.SXScientificEngine){
/* SpartanX Scientific Programming Engine v0.1 (Phase 2).
 * Deterministic, offline, read-only programme preview.
 * Rules are evidence-informed coaching heuristics, NOT experimentally derived
 * exercise-specific SFR scores. No saved workout / cycle / TM storage writes.
 */
(function(root){
'use strict';
const VERSION='0.1.0';
const EVIDENCE=Object.freeze([
 {id:'ACSM2026',level:'overview-of-reviews',title:'ACSM Resistance Training Prescription Position Stand (2026)',url:'https://pubmed.ncbi.nlm.nih.gov/41843416/',use:'Progressive training, heavier loading for strength, sufficient sets for hypertrophy; avoid unnecessary complexity.'},
 {id:'PELLAND2026',level:'meta-regression',title:'Pelland et al. Resistance Training Dose Response (2026)',url:'https://pubmed.ncbi.nlm.nih.gov/41343037/',use:'Weekly sets have diminishing returns; count indirect exposure fractionally rather than as direct work.'},
 {id:'ROBINSON2024',level:'exploratory-meta-regression',title:'Robinson et al. Proximity to Failure and Adaptation (2024)',url:'https://pubmed.ncbi.nlm.nih.gov/38970765/',use:'Hypertrophy may benefit from closer proximity to failure; precision of the RIR relationship is uncertain.'},
 {id:'AUTOREG2025',level:'systematic-review',title:'Autoregulated Resistance Training for Maximal Strength (2025)',url:'https://pubmed.ncbi.nlm.nih.gov/40791980/',use:'Supports evaluating autoregulation; exact response thresholds below are conservative engineering choices, not study-derived cutoffs.'}
]);
// Deadlift roles: PMID 32107499, 30662500; doi:10.3389/fbioe.2025.1597209. Broad Back exposure stays fractional, not a full row equivalent.
const MUSCLES=['Chest','Back','Shoulders','Quads','Hamstrings','Glutes','Calves','Biceps','Triceps','Core'];
const ex=(id,name,pattern,equipment,primary,secondary=[],axial=0,kind='accessory',primaryGroups=[primary])=>Object.freeze({id,name,pattern,equipment,primary,secondary,axial,kind,primaryGroups:Object.freeze(primaryGroups)});
const EXERCISES=Object.freeze([
 ex('barbell-squat','Back Squat','squat','barbell','Quads',['Glutes','Core'],3,'main'),
 ex('paused-squat','Paused Squat','squatSecondary','barbell','Quads',['Glutes','Core'],2,'main'),
 ex('goblet-squat','Goblet Squat','quad','dumbbell','Quads',['Glutes','Core'],1),
 ex('leg-press','Leg Press','quad','machine','Quads',['Glutes'],1),
 ex('hack-squat','Hack Squat','quad','machine','Quads',['Glutes'],1),
 ex('split-squat','Bulgarian Split Squat','singleLeg','dumbbell','Quads',['Glutes'],1),
 ex('body-split-squat','Split Squat','singleLeg','bodyweight','Quads',['Glutes'],0),
 ex('leg-extension','Leg Extension','quadIsolation','machine','Quads',[],0),
 ex('conventional-deadlift','Deadlift','deadlift','barbell','Hamstrings',['Back','Core','Calves'],3,'main',['Hamstrings','Glutes','Quads']),
 ex('romanian-deadlift','Romanian Deadlift','hinge','barbell','Hamstrings',['Glutes','Back'],3),
 ex('dumbbell-rdl','Dumbbell Romanian Deadlift','hinge','dumbbell','Hamstrings',['Glutes'],2),
 ex('seated-curl','Seated Leg Curl','hamCurl','machine','Hamstrings',[],0),
 ex('lying-curl','Lying Leg Curl','hamCurl','machine','Hamstrings',[],0),
 ex('sliding-curl','Sliding Leg Curl','hamCurl','bodyweight','Hamstrings',[],0),
 ex('hip-thrust','Hip Thrust','glutes','barbell','Glutes',['Hamstrings'],1),
 ex('glute-bridge','Glute Bridge','glutes','bodyweight','Glutes',['Hamstrings'],0),
 ex('barbell-bench','Bench Press','bench','barbell','Chest',['Triceps','Shoulders'],1,'main'),
 ex('close-grip-bench','Close-Grip Bench Press','benchSecondary','barbell','Chest',['Triceps','Shoulders'],1,'main'),
 ex('dumbbell-bench','Dumbbell Bench Press','chestPress','dumbbell','Chest',['Triceps','Shoulders'],0),
 ex('chest-press','Machine Chest Press','chestPress','machine','Chest',['Triceps','Shoulders'],0),
 ex('pushup','Push-Up','chestPress','bodyweight','Chest',['Triceps','Shoulders'],0),
 ex('incline-db','Incline Dumbbell Press','chestAccessory','dumbbell','Chest',['Triceps','Shoulders'],0),
 ex('chest-fly','Cable Fly','chestAccessory','cable','Chest',[],0),
 ex('ohp','Overhead Press','verticalPress','barbell','Shoulders',['Triceps'],1),
 ex('db-shoulder','Dumbbell Shoulder Press','verticalPress','dumbbell','Shoulders',['Triceps'],0),
 ex('chest-row','Chest-Supported Row','row','dumbbell','Back',['Biceps'],0),
 ex('cable-row','Seated Cable Row','row','cable','Back',['Biceps'],0),
 ex('db-row','One-Arm Dumbbell Row','row','dumbbell','Back',['Biceps'],1),
 ex('pull-down','Lat Pulldown','verticalPull','cable','Back',['Biceps'],0),
 ex('pull-up','Pull-Up','verticalPull','bodyweight','Back',['Biceps'],0),
 ex('lateral-raise','Dumbbell Lateral Raise','lateral','dumbbell','Shoulders',[],0),
 ex('cable-lateral','Cable Lateral Raise','lateral','cable','Shoulders',[],0),
 ex('rear-delt','Cable Rear Delt Fly','rearDelts','cable','Shoulders',[],0),
 ex('db-rear-delt','Dumbbell Rear Delt Fly','rearDelts','dumbbell','Shoulders',[],0),
 ex('db-curl','Dumbbell Curl','biceps','dumbbell','Biceps',[],0),
 ex('cable-curl','Cable Curl','biceps','cable','Biceps',[],0),
 ex('pushdown','Triceps Pushdown','triceps','cable','Triceps',[],0),
 ex('overhead-extension','Dumbbell Overhead Triceps Extension','triceps','dumbbell','Triceps',[],0),
 ex('standing-calf','Standing Calf Raise','calves','machine','Calves',[],0),
 ex('db-calf','Dumbbell Calf Raise','calves','dumbbell','Calves',[],0),
 ex('plank','Plank','core','bodyweight','Core',[],0),
 ex('pallof','Pallof Press','core','cable','Core',[],0)
]);
const TEMPLATES={
 bodybuilding:{
 3:[['Full Body A','quad','chestPress','row','hamCurl','lateral','core'],['Full Body B','hinge','verticalPress','verticalPull','quadIsolation','triceps','calves'],['Full Body C','singleLeg','chestAccessory','row','hamCurl','biceps','rearDelts']],
 4:[['Upper A','chestPress','row','verticalPull','chestAccessory','lateral','triceps','biceps'],['Lower A','quad','hamCurl','glutes','calves','core'],['Upper B','verticalPress','verticalPull','chestPress','row','rearDelts','biceps','triceps'],['Lower B','singleLeg','hinge','quadIsolation','calves','core']],
 5:[['Upper','chestPress','row','verticalPull','lateral','biceps','triceps'],['Lower','quad','hamCurl','glutes','calves','core'],['Push','chestPress','verticalPress','chestAccessory','lateral','triceps'],['Pull','row','verticalPull','rearDelts','biceps'],['Legs','singleLeg','hamCurl','quadIsolation','calves','core']],
 6:[['Push A','chestPress','verticalPress','chestAccessory','lateral','triceps'],['Pull A','row','verticalPull','rearDelts','biceps','core'],['Legs A','quad','hamCurl','glutes','calves'],['Push B','chestPress','chestAccessory','verticalPress','lateral','triceps'],['Pull B','verticalPull','row','rearDelts','biceps','core'],['Legs B','singleLeg','hinge','quadIsolation','calves']]
 },
 powerlifting:{
 3:[['Squat Focus','squat','benchSecondary','row','hamCurl','core'],['Bench Focus','bench','verticalPull','chestAccessory','triceps','rearDelts'],['Deadlift Focus','deadlift','singleLeg','row','calves','core']],
 4:[['Squat Focus','squat','row','hamCurl','core'],['Bench Focus','bench','squatSecondary','verticalPull','triceps'],['Deadlift Focus','deadlift','quadIsolation','row','core'],['Upper Volume','benchSecondary','verticalPull','lateral','triceps','biceps']],
 5:[['Squat Focus','squat','row','hamCurl','core'],['Bench Focus','bench','verticalPull','triceps'],['Deadlift Focus','deadlift','quadIsolation','core'],['Bench Volume','benchSecondary','row','lateral','biceps'],['Lower Support','squatSecondary','hamCurl','calves','core']],
 6:[['Squat Focus','squat','row','hamCurl'],['Bench Focus','bench','verticalPull','triceps'],['Deadlift Focus','deadlift','core','rearDelts'],['Upper Volume','benchSecondary','row','lateral','biceps'],['Lower Technique','squatSecondary','hamCurl','calves'],['Upper Support','chestPress','verticalPull','triceps','core']]
 },
 powerbuilding:{
 3:[['Squat + Upper','squat','benchSecondary','row','lateral','core'],['Bench + Back','bench','verticalPull','chestAccessory','biceps','triceps'],['Deadlift + Legs','deadlift','singleLeg','hamCurl','calves','core']],
 4:[['Squat + Legs','squat','hamCurl','calves','core'],['Bench + Back','bench','row','verticalPull','triceps','lateral'],['Deadlift + Posterior','deadlift','quadIsolation','glutes','core'],['Upper Hypertrophy','chestPress','verticalPull','rearDelts','biceps','triceps']],
 5:[['Squat + Legs','squat','hamCurl','calves'],['Bench + Back','bench','row','triceps','lateral'],['Deadlift','deadlift','quadIsolation','core'],['Upper Hypertrophy','chestPress','verticalPull','rearDelts','biceps'],['Lower Support','singleLeg','hamCurl','glutes','calves']],
 6:[['Squat Focus','squat','hamCurl','core'],['Bench Focus','bench','row','triceps'],['Deadlift Focus','deadlift','quadIsolation','core'],['Upper Volume','chestPress','verticalPull','lateral','biceps'],['Lower Hypertrophy','singleLeg','hamCurl','glutes','calves'],['Upper Accessories','chestAccessory','row','rearDelts','triceps']]
 }
};
const within=(v,min,max,def)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):def};
const equipmentAllowed=new Set(['barbell','dumbbell','machine','cable','bodyweight']);
const modes=new Set(['bodybuilding','powerlifting','powerbuilding']);
function profileOptions(input={}){
 const goal=modes.has(input.goal)?input.goal:'bodybuilding';
 const days=Math.round(within(input.days,3,6,4));
 const minutes=Math.round(within(input.minutes,35,110,70));
 const experience=['beginner','intermediate','advanced'].includes(input.experience)?input.experience:'intermediate';
 const equipments=(Array.isArray(input.equipment)?input.equipment:['barbell','dumbbell','machine','cable','bodyweight']).filter(e=>equipmentAllowed.has(e));
 return {goal,days,minutes,experience,equipment:[...new Set(equipments)],weeks:Math.round(within(input.weeks,4,12,8)),priority:MUSCLES.includes(input.priority)?input.priority:'Balanced',readiness:input.readiness||'normal'};
}
function preferred(pattern,p){
 const candidates=EXERCISES.filter(e=>e.pattern===pattern&&p.equipment.includes(e.equipment));
 const preferredOrder={quad:['leg-press','hack-squat','goblet-squat'],hamCurl:['seated-curl','lying-curl','sliding-curl'],
  row:['chest-row','cable-row','db-row'],chestPress:['dumbbell-bench','chest-press','pushup'],
  verticalPull:['pull-down','pull-up'],chestAccessory:['incline-db','chest-fly'],
  singleLeg:['split-squat','body-split-squat'],core:['pallof','plank']};
 const order=preferredOrder[pattern]||[];
 return candidates.sort((a,b)=>(order.indexOf(a.id)<0?999:order.indexOf(a.id))-(order.indexOf(b.id)<0?999:order.indexOf(b.id)))[0]||null;
}
function prescription(exercise,pattern,p,dayName){
 const main=['squat','bench','deadlift','squatSecondary','benchSecondary'].includes(pattern);
 const priority=p.priority===exercise.primary;
 const beginner=p.experience==='beginner';
 let sets=main?(beginner?2:3):priority?3:2;
 if(!main&&p.goal==='bodybuilding'&&p.experience==='advanced'&&priority)sets=3;
 if(main&&p.goal==='powerbuilding'&&pattern==='benchSecondary')sets=2;
 const low=main?((pattern==='squatSecondary'||pattern==='benchSecondary')?5:3):exercise.kind==='main'?6:exercise.primary==='Calves'||exercise.primary==='Shoulders'?10:8;
 const high=main?((pattern==='squatSecondary'||pattern==='benchSecondary')?8:6):exercise.kind==='main'?10:exercise.primary==='Calves'||exercise.primary==='Shoulders'?20:15;
 const rir=main?3:beginner?3:(exercise.axial>=2?3:2);
 const rest=main?210:exercise.kind==='main'?150:exercise.axial>=2?150:90;
 const rationale=main?'Lift-specific heavier practice is prioritised for strength (ACSM2026).':
  exercise.axial>=2?'Posterior-chain stimulus with additional axial fatigue; keep recovery under review.':
  'Supporting muscle exposure with controlled loading and recoverable effort.';
 return {id:exercise.id,name:exercise.name,pattern,primary:exercise.primary,primaryGroups:exercise.primaryGroups,secondary:exercise.secondary,
  equipment:exercise.equipment,axial:exercise.axial,sets,repsMin:low,repsMax:high,rir,restSeconds:rest,
  estimatedMinutes:Math.ceil(sets*(rest/60+0.8)),evidence:main?['ACSM2026','AUTOREG2025']:['ACSM2026','PELLAND2026','ROBINSON2024'],
  reason:rationale+(priority?' Extra attention to selected muscle priority.':'')};
}
function sessionLimit(minutes){return Math.max(8,Math.floor(minutes/4.2));}
function planSession(raw,p,index){
 const [name,...patterns]=raw;
 const used=new Set(),chosen=[],warnings=[];
 let seconds=0,hardHinge=false;
 for(const pattern of patterns){
  let found=preferred(pattern,p);
  if(!found){warnings.push('No suitable '+pattern+' option with selected equipment.');continue;}
  if(used.has(found.id))continue;
  if(hardHinge&&found.axial>=2&&pattern==='hinge'){warnings.push('Skipped a second demanding hinge on deadlift day.');continue;}
  if(pattern==='deadlift')hardHinge=true;
  const item=prescription(found,pattern,p,name);
  if(seconds+item.estimatedMinutes*60>p.minutes*60&&chosen.length>=3&&!['squat','bench','deadlift'].includes(pattern)){
   warnings.push('Removed '+found.name+' to fit the session-time budget.');
   continue;
  }
  used.add(found.id);chosen.push(item);seconds+=item.estimatedMinutes*60;
 }
 return {id:'day-'+(index+1),name,order:index+1,exercises:chosen,estimatedMinutes:Math.ceil(seconds/60),warnings};
}
function exposure(sessions){
 const per=Object.fromEntries(MUSCLES.map(m=>[m,{direct:0,indirect:0,effective:0,days:0}]));
 for(const day of sessions){
  const seen=new Set();
  for(const x of day.exercises){
   const direct=new Set(x.primaryGroups||[x.primary]);
   for(const m of direct){per[m].direct+=x.sets;seen.add(m);}
   for(const m of x.secondary){if(!direct.has(m)){per[m].indirect+=x.sets*.5;seen.add(m);}}
  }
  for(const m of seen)per[m].days++;
 }
 for(const m of MUSCLES)per[m].effective=Number((per[m].direct+per[m].indirect).toFixed(1));
 return per;
}
function audit(plan){
 const errors=[],warnings=[];
 const p=plan.profile,days=plan.sessions;
 if(p.goal!=='bodybuilding'&&!p.equipment.includes('barbell'))errors.push('A barbell is required for specific squat/bench/deadlift programming.');
 for(const day of days){
  if(day.exercises.length===0)errors.push(day.name+': no eligible exercises.');
  for(const message of day.warnings)warnings.push(day.name+': '+message);
  if(day.estimatedMinutes>p.minutes)warnings.push(day.name+': estimated duration exceeds available minutes.');
  const highAxial=day.exercises.filter(x=>x.axial>=2);
  if(highAxial.length>1)warnings.push(day.name+': multiple high-axial-load movements warrant review.');
  if(day.exercises.some(x=>x.pattern==='deadlift')&&day.exercises.some(x=>x.pattern==='hinge'))
   errors.push(day.name+': heavy hinge overlap on deadlift day.');
  const names=day.exercises.map(x=>x.id);
  if(new Set(names).size!==names.length)errors.push(day.name+': duplicate exercises.');
 }
 if(p.goal!=='bodybuilding'){
  for(const name of ['squat','bench','deadlift'])if(!days.some(d=>d.exercises.some(e=>e.pattern===name)))
   errors.push('Missing essential '+name+' competition lift.');
 }
 for(const [m,v] of Object.entries(plan.exposure)){
  if(v.effective>=22)warnings.push(m+': high weekly fractional set exposure ('+v.effective+'); review recovery and individual response.');
  if(v.effective>0&&v.days===1&&p.days>=4)warnings.push(m+': workload is concentrated in one session; consider redistribution.');
 }
 for(let i=1;i<days.length;i++){
  const prev=days[i-1].exercises.some(x=>x.pattern==='deadlift'||x.pattern==='squat');
  const next=days[i].exercises.some(x=>x.pattern==='deadlift'||x.pattern==='squat');
  if(prev&&next)warnings.push('Days '+i+' and '+(i+1)+' contain demanding main lifts; schedule adequate recovery.');
 }
 if(p.goal==='bodybuilding'&&days.some(d=>d.exercises.length<3))warnings.push('Some sessions have fewer than three exercises due to equipment or time constraints.');
 return {errors:[...new Set(errors)],warnings:[...new Set(warnings)],passed:errors.length===0,checks:['Equipment eligibility','Specificity for the selected goal','Direct and indirect weekly exposure','Consecutive heavy-lift distribution','Same-day hinge overlap','Estimated session duration']};
}
function generate(input={}){
 const p=profileOptions(input);
 const dayPlan=TEMPLATES[p.goal][p.days];
 // All Phase 2 generation paths share the same working-set allocator.
 const initial=dayPlan.map((day,index)=>planSession(day,p,index));
 const evaluated=root.SXVolumeIntelligence?.rebalancePlan?.({sessions:initial},{
   goal:p.goal,experience:p.experience,priority:p.priority
 });
 const sessions=(evaluated?.sessions||initial).map(day=>{
   const exercises=day.exercises.map(e=>({...e,
     estimatedMinutes:Math.ceil(e.sets*(e.restSeconds/60+0.8))
   }));
   return {...day,exercises,estimatedMinutes:exercises.reduce((n,e)=>n+e.estimatedMinutes,0)};
 });
 const plan={version:VERSION,id:'sx-science-'+[p.goal,p.days,p.experience,p.minutes,p.priority].join('-').toLowerCase().replace(/[^a-z0-9-]/g,''),
  preview:true,readOnly:true,profile:p,weeks:p.weeks,sessions,exposure:exposure(sessions),
  methodology:['Load and rep targets are starting points, not fixed scientific optima.',
   'Use completed working sets and RPE/RIR to decide subsequent loads; never increase from missing evidence.',
   'Review recovery, pain, adherence and plateaus before automatically increasing weekly sets.',
   'No automatic deload week: adjust training stress when performance and recovery indicate a need.',
   'Main-lift specificity is prioritised in strength modes; accessory choices favour lower axial overlap where practical.'],
  evidenceIds:EVIDENCE.map(e=>e.id)};
 plan.audit=audit(plan);
 return plan;
}
function adjustFromHistory(plan,exerciseId,history=[],readiness={}){
 const item=plan?.sessions?.flatMap(d=>d.exercises||[]).find(e=>e.id===exerciseId);
 if(!item)return {status:'unavailable',reason:'Exercise was not found in the preview.',suggestedKg:null,readOnly:true};
 const rows=(Array.isArray(history)?history:[]).filter(r=>r&&r.saved===true&&r.programmeId===plan.id&&r.exerciseId===item.id)
  .slice(-2).map(r=>({sets:(Array.isArray(r.sets)?r.sets:[]).filter(s=>s.done===true&&!/warm.?up/i.test(String(s.type||''))&&Number(s.weight)>0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0),date:r.date||''}));
 const last=rows[rows.length-1];
 if(readiness.pain===true)return {status:'review',suggestedKg:null,readOnly:true,reason:'Pain reported: do not automatically progress loading. Seek appropriate professional assessment if needed.'};
 if(!last||last.sets.length<item.sets)return {status:'hold',suggestedKg:null,readOnly:true,reason:'Not enough completed, linked working sets for a load decision.'};
 const sets=last.sets.slice(0,item.sets),weight=Number(sets[0].weight);
 if(!sets.every(s=>Math.abs(Number(s.weight)-weight)<.01))return {status:'hold',suggestedKg:null,readOnly:true,reason:'Working sets used different loads. Keep the current prescription until comparable evidence is available.'};
 const allRpe=sets.every(s=>Number(s.rpe)>=6&&Number(s.rpe)<=10);
 if(!allRpe)return {status:'hold',suggestedKg:weight,readOnly:true,reason:'Effort evidence (RPE) is missing or invalid; avoid automatic load changes.'};
 if(readiness.low===true)return {status:'review',suggestedKg:weight,readOnly:true,reason:'Low readiness reported. Review recovery and training stress before progressing.'};
 const hard=sets.some(s=>Number(s.rpe)>=9.5||Number(s.reps)<item.repsMin);
 const prev=rows.length>=2?rows[0]:null;
 const priorHard=!!prev&&prev.sets.length>=item.sets&&prev.sets.some(s=>Number(s.rpe)>=9.5||Number(s.reps)<item.repsMin);
 if(hard&&priorHard){
  const reduced=Math.max(0,Math.round((weight*.975)*2)/2);
  return {status:'reduce-review',suggestedKg:reduced,readOnly:true,reason:'Two difficult linked sessions: consider a small reduction and examine recovery; coach/athlete approval required.'};
 }
 if(sets.every(s=>Number(s.reps)>=item.repsMax&&Number(s.rpe)<=10-item.rir+.5)){
  const small=['biceps','triceps','lateral','rearDelts','calves'].includes(item.pattern);
  return {status:'increase-review',suggestedKg:Math.round((weight+(small?1:2.5))*2)/2,readOnly:true,
   reason:'Upper rep targets met at the planned effort. A small increase can be considered, subject to technique and recovery.'};
 }
 return {status:'hold',suggestedKg:weight,readOnly:true,reason:'Continue at the current load while building reps and maintaining the desired effort.'};
}
const API=Object.freeze({VERSION,EVIDENCE,MUSCLES,EXERCISES,TEMPLATES,profileOptions,generate,audit,exposure,adjustFromHistory});
root.SXScientificEngine=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/science/volume-intelligence.js */
if(!window.SXVolumeIntelligence){
/* Spartan Intelligence shared working-set and programme-volume policy v0.2.
 * No storage writes. The 2026 ACSM and Pelland et al. reviews justify weekly
 * volume and diminishing returns, NOT universal precise set prescriptions.
 * All starting bands and per-exercise caps below are auditable coaching
 * heuristics awaiting individual calibration and validation.
 */
(function(root){
'use strict';
const VERSION='0.2.0';
const SCI=root.SXScientificEngine||null;
const MUSCLES=SCI?.MUSCLES||['Chest','Back','Shoulders','Quads','Hamstrings','Glutes','Calves','Biceps','Triceps','Core'];
const EVIDENCE=['ACSM2026','PELLAND2026','ROBINSON2024'];
const n=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const safeCount=x=>Array.isArray(x)?x.length:(Number.isFinite(Number(x))?clamp(Math.round(Number(x)),0,20):0);
const catalogue=SCI?.EXERCISES||[];
const aliases={
 'is olateralrow':'chest-row','isolateralrow':'chest-row','isolateralrowmachine':'chest-row',
 'rear delt reverse fly':'rear-delt','reardeltreversefly':'rear-delt',
 'seatedcalfraise':'standing-calf','cablecurl':'cable-curl',
 'tricepspushdownbar':'pushdown','tricepspushdownrope':'pushdown',
 'hangingkneeraise':'plank','romanian deadlift':'romanian-deadlift',
 'legextension':'leg-extension','seatedlegcurl':'seated-curl','lyinglegcurl':'lying-curl',
 'inclinedumbbellpress':'incline-db','dumbbellrow':'db-row',
 'lateralraise':'lateral-raise','benchpress':'barbell-bench',
 'backsquat':'barbell-squat','squat':'barbell-squat','deadlift':'conventional-deadlift',
 'conventionaldeadlift':'conventional-deadlift','barbelldeadlift':'conventional-deadlift','conventionalbarbelldeadlift':'conventional-deadlift','pauseddeadlift':'conventional-deadlift','overheadpress':'ohp'
};
function classify(name){
 const key=n(name);if(!key)return null;
 let match=catalogue.find(e=>n(e.name)===key||n(e.id)===key);
 if(!match){const id=aliases[key];if(id)match=catalogue.find(e=>e.id===id);}
 if(match)return {name:String(name),primary:match.primary,primaryGroups:[...(match.primaryGroups||[match.primary])],secondary:match.secondary.slice(),axial:match.axial,pattern:match.pattern,main:match.kind==='main'};
 if(/triceps?|pushdown|skullcrusher/.test(key))return {name,primary:'Triceps',secondary:[],axial:0,pattern:'triceps',main:false};
 if(/latpulldown|row|pullup|chinup/.test(key))return {name,primary:'Back',secondary:['Biceps'],axial:0,pattern:'row',main:false};
 if(/shoulderpress|militarypress/.test(key))return {name,primary:'Shoulders',secondary:['Triceps'],axial:1,pattern:'verticalPress',main:false};
 if(/rear.?delt|reversefly|reversepecdeck|lateralraise|facepull/.test(key))return {name,primary:'Shoulders',secondary:[],axial:0,pattern:'lateral',main:false};
 if(/legcurl|nordic/.test(key))return {name,primary:'Hamstrings',secondary:[],axial:0,pattern:'hamCurl',main:false};
 if(/rdl|backextension/.test(key))return {name,primary:'Hamstrings',secondary:['Glutes'],axial:2,pattern:'hinge',main:false};
 if(/legpress|hack|legextension|lunge/.test(key))return {name,primary:'Quads',secondary:['Glutes'],axial:1,pattern:'quad',main:false};
 if(/calf/.test(key))return {name,primary:'Calves',secondary:[],axial:0,pattern:'calves',main:false};
 if(/curl/.test(key))return {name,primary:'Biceps',secondary:[],axial:0,pattern:'biceps',main:false};
 if(/pallof|plank|crunch|knee.?raise|ab.?wheel/.test(key))return {name,primary:'Core',secondary:[],axial:0,pattern:'core',main:false};
 if(/chest|fly|pec/.test(key))return {name,primary:'Chest',secondary:[],axial:0,pattern:'chestAccessory',main:false};
 return null;
}
const blank=()=>Object.fromEntries(MUSCLES.map(m=>[m,{direct:0,indirect:0,effective:0,days:0}]));
function countExposure(days){
 const out=blank();
 for(const day of Array.isArray(days)?days:[]){
  const seen=new Set();
  for(const exercise of day?.exercises||[]){
   const info=classify(exercise?.name);
   const count=safeCount(exercise?.sets);
   if(!info||!count)continue;
   const direct=new Set(info.primaryGroups||[info.primary]);
   for(const muscle of direct){out[muscle].direct+=count;seen.add(muscle);}
   for(const muscle of info.secondary)if(!direct.has(muscle)){out[muscle].indirect+=count*.5;seen.add(muscle);}
  }
  for(const muscle of seen)out[muscle].days++;
 }
 for(const v of Object.values(out))v.effective=Number((v.direct+v.indirect).toFixed(1));
 return out;
}
const BANDS=Object.freeze({
 bodybuilding:{beginner:[6,10],intermediate:[8,14],advanced:[10,16]},
 powerbuilding:{beginner:[5,9],intermediate:[7,12],advanced:[8,14]},
 powerlifting:{beginner:[3,7],intermediate:[4,9],advanced:[5,11]}
});
function bandFor(muscle,opt={}){
 const goal=BANDS[opt.goal]?opt.goal:'bodybuilding';
 const experience=BANDS[goal][opt.experience]?opt.experience:'intermediate';
 const band=BANDS[goal][experience].slice();
 if(opt.priority===muscle){band[0]+=2;band[1]+=2;}
 if(muscle==='Core'||muscle==='Calves')band[0]=Math.max(2,band[0]-2);
 return {min:band[0],max:band[1],goal,experience,source:'ACSM2026 · PELLAND2026',status:'starting-range',note:'Coaching starting range, not a biological optimum.'};
}
function recommendWorkingSets(options={}){
 const info=classify(options.name);
 const main=options.main===true||info?.main&&options.keepMain===true;
 const existing=clamp(Math.round(Number(options.existingSets)||3),1,8);
 if(main)return {sets:existing,minimum:existing,maximum:existing,reason:'The selected strength system owns main-lift working sets. Intelligence does not override its progression.',status:'main-preserved',evidence:['ACSM2026']};
 if(!info)return {sets:existing,minimum:1,maximum:8,reason:'Muscle assignment is uncertain; retain the current prescription for review.',status:'unknown-exercise',evidence:[]};
 const b=bandFor(info.primary,options);
 const effective=clamp(Number(options.weeklyExposure)||0,0,100);
 const remaining=clamp(Math.round(Number(options.remainingSlots)||1),1,10);
 const deficit=b.min-effective;
 const highFatigue=options.highFatigue===true||info.axial>=2&&options.afterHeavyLift===true;
 let sets=deficit<=0?2:Math.ceil(deficit/remaining);
 sets=clamp(sets,2,4);
 if(info.axial>=2)sets=Math.min(sets,3);
 if(highFatigue||options.lowReadiness===true)sets=Math.min(sets,2);
 if(options.recoveryWeek===true)sets=Math.min(sets,1);
 if(options.lowReadiness===true&&options.recoveryWeek!==true)sets=Math.min(sets,2);
 const reason=options.recoveryWeek===true?'Recovery week: reduce accessory working sets while preserving planned main-lift progression.':
   highFatigue?'Limit additional axial or overlapping fatigue after demanding compound work.':
   deficit<=0?'This muscle already has substantial planned weekly exposure; avoid reflexively adding sets.':
   'Distribute the remaining weekly muscle exposure across eligible sessions; reassess against actual progress.';
 return {sets,minimum:options.recoveryWeek?1:2,maximum:4,weeklyEffectiveBefore:effective,
  targetRange:[b.min,b.max],muscle:info.primary,reason,
  status:sets===existing?'hold':sets>existing?'consider-more':'consider-less',
  evidence:EVIDENCE.slice(),confidence:'heuristic'};
}
function rebalancePlan(input,opt={}){
 const original=input?.sessions;
 if(!Array.isArray(original))return input;
 const goal=['bodybuilding','powerbuilding','powerlifting'].includes(opt.goal)?opt.goal:'bodybuilding';
 const experience=['beginner','intermediate','advanced'].includes(opt.experience)?opt.experience:'intermediate';
 const sessions=original.map(s=>({...s,exercises:(s.exercises||[]).map(e=>({...e}))}));
 const all=sessions.flatMap((day,i)=>(day.exercises||[]).map((e,j)=>({day:i,slot:j,info:classify(e.name),exercise:e})));
 const initial=countExposure(sessions);
 // Reserve main working sets as authored: never alter 5/3/1, AscensionX or
 // athlete-selected main prescriptions through this function.
 const priorities=all.filter(x=>x.info&&!x.info.main&&x.exercise.lockedSets!==true);
 for(const obj of priorities){
  const {exercise,info,day}=obj;
  const current=countExposure(sessions);
  const slots=priorities.filter(x=>x.info?.primary===info.primary&&
   (x.day>day||(x.day===day&&x.slot>=obj.slot))).length||1;
  const other=current[info.primary].effective-safeCount(exercise.sets);
  const sameDayHeavy=sessions[day].exercises.some(e=>e!==exercise&&['Back Squat','Deadlift'].includes(e.name));
  const suggestion=recommendWorkingSets({name:exercise.name,goal,experience,priority:opt.priority,
   weeklyExposure:Math.max(0,other),remainingSlots:slots,existingSets:exercise.sets,
   afterHeavyLift:sameDayHeavy,lowReadiness:opt.lowReadiness===true,recoveryWeek:opt.recoveryWeek===true});
  // Do not edit user-authored existing plans; caller must opt-in with a new draft.
  exercise.sets=suggestion.sets;
  exercise.sxVolumeReason=suggestion.reason;
  exercise.sxVolumePolicy=VERSION;
 }
 return {...input,sessions,volumeIntelligence:{version:VERSION,applied:'new-draft-only',initial,final:countExposure(sessions),
  method:'heuristic fractional weekly exposure with strength main-lift preservation'}};
}
function readJSON(storage,key,fallback){try{const raw=storage?.getItem?.(key);if(!raw||raw.length>8000000)return fallback;return JSON.parse(raw)}catch(_){return fallback}}
function pending531Week(c,lift){
 const done=new Set((c.completedSessions?.[lift]||(c.lift===lift?c.completedWeeks:[])||[]).map(Number));
 for(let n=1;n<=Number(c.weeks||4);n++)if(!done.has(n))return n;
 return null;
}
function next531Plan(c,lift,week){
 const blocks=c.liftPlans?.[lift]?.cycles||(c.lift===lift?c.cycles:[])||[];
 const record=blocks.flatMap(b=>b.weeks||[]).find(w=>Number(w.number)===week);
 if(!record)return null;
 return {exercise:lift,week,workingSets:Array.isArray(record.sets)?record.sets.length:0,
  bbbSets:record.bbb?safeCount(record.bbb.sets):0,bigButBoring:!!record.bbb,
  deload:/deload/i.test(record.name||'')||week%4===0};
}
function analyseSources(storage){
 const rows=[];
 const saved531=readJSON(storage,'spartanx_531_saved_cycles_v1',[]);
 if(Array.isArray(saved531)){
  for(const c of saved531.slice(-30)){
   const lifts=(Array.isArray(c.exercises)&&c.exercises.length?c.exercises:[c.lift]).filter(Boolean);
   const active=lifts.map(lift=>next531Plan(c,lift,pending531Week(c,lift))).filter(x=>x&&x.week!==null);
   if(active.length)rows.push({type:'531',name:c.name||'5/3/1 cycle',id:c.id,focus:'powerlifting',
    main:active,notes:'Main sets and optional BBB work are reserved; assistance should account for these loads.'});
  }
 }
 const asc=readJSON(storage,'ascensionx_strength_v1',null);
 if(asc?.cycle&&Array.isArray(asc.cycle.exercises)){
  const cycle=asc.cycle;
  const lifts=cycle.exercises.filter(x=>typeof x==='string');
  if(lifts.length)rows.push({type:'ascension',name:'AscensionX',id:cycle.created,focus:'powerlifting',
   main:lifts.map(lift=>({exercise:lift,week:Number(cycle.weeks?.[lift]||cycle.currentWeek||1),workingSets:null,bbbSets:0})),
   notes:'Main-lift set counts are owned by AscensionX; no assumed set totals are added.'});
 }
 const plans=readJSON(storage,'sx_bodybuilding_programmes_v1',null);
 if(plans?.programmes&&Array.isArray(plans.programmes)){
  const p=plans.programmes.find(x=>x.id===plans.activeId)||plans.programmes[0];
  if(p)rows.push({type:'bespoke',name:p.name||'Bespoke programme',id:p.id,
   focus:p.kind==='hybrid'?'powerbuilding':'bodybuilding',
   sessions:Array.isArray(p.sessions)?p.sessions:[],
   notes:'Saved bespoke plan: report existing working sets without replacing athlete edits.'});
 }
 return rows;
}
function mainWeekExposure(sources){
 const days=[];
 for(const row of sources)if(row.type==='531'){
  for(const m of row.main||[]){
   // Standard 5/3/1 three working sets and BBB five sets count once here.
   // Warm-ups are excluded and different lifts are not confused.
   days.push({exercises:[{name:m.exercise,sets:(m.workingSets||0)+(m.bbbSets||0)}]});
  }
 }else if(row.type==='bespoke')days.push(...(row.sessions||[]));
 return countExposure(days);
}
function recentCompleted(storage,now=Date.now()){
 const raw=readJSON(storage,'spartx_db',null);
 const recent=[];
 const cutoff=Number(now)-7*86400000;
 for(const session of Array.isArray(raw?.sessions)?raw.sessions.slice(-2000):[]){
  const when=Date.parse(session?.date||session?.savedAt||session?.createdAt||'');
  if(!Number.isFinite(when)||when<cutoff||when>Number(now)+86400000)continue;
  const exercises=[];
  for(const e of session.exercises||[]){
   const valid=(Array.isArray(e.sets)?e.sets:[]).filter(s=>
    s?.done===true&&!/^(w|warm.?up|cardio)$/i.test(String(s.type||''))&&
    Number(s.reps)>0&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0);
   if(valid.length)exercises.push({name:e.name,sets:valid.length});
  }
  if(exercises.length)recent.push({name:session.name,exercises});
 }
 return {sessions:recent.length,exposure:countExposure(recent),from:'saved completed working sets in last seven days'};
}
function adviseFor531(source,exposure,opt={}){
 const focus='powerlifting';
 const suggestions=[];
 const choices={'Back Squat':['Seated Leg Curl','Pallof Press'],'Bench Press':['Chest-Supported Row','Triceps Pushdown'],'Deadlift':['Lat Pulldown','Pallof Press'],'Overhead Press':['Dumbbell Lateral Raise','Dumbbell Curl']};
 for(const main of source.main||[]){
  if(main.deload){suggestions.push({lift:main.exercise,name:'Assistance',sets:0,reason:'5/3/1 deload week: reduce supplemental work; existing main cycle stays unchanged.'});continue;}
  const candidates=choices[main.exercise]||[];
  for(const name of candidates){
   const info=classify(name);if(!info)continue;
   const current=exposure[info.primary]?.effective||0;
   const suggestion=recommendWorkingSets({name,goal:focus,experience:opt.experience||'intermediate',
    weeklyExposure:current,remainingSlots:2,afterHeavyLift:main.exercise==='Deadlift'});
   suggestions.push({lift:main.exercise,name,sets:suggestion.sets,reason:suggestion.reason});
  }
 }
 return suggestions;
}
function report(storage,opt={}){
 const sources=analyseSources(storage);
 const planned=mainWeekExposure(sources);
 const recorded=recentCompleted(storage,opt.now||Date.now());
 const bbb=sources.filter(s=>s.type==='531').flatMap(s=>s.main).filter(m=>m.bigButBoring).length;
 const warnings=[];
 if(sources.some(s=>s.type==='ascension')&&sources.some(s=>s.type==='531'))
  warnings.push('Both AscensionX and 5/3/1 cycles are saved. Check that competing heavy-lift days are not double-programmed.');
 if(sources.some(s=>s.type==='ascension'))warnings.push('AscensionX planned main-set totals are not inferred; session-level totals are provisional.');
 if(bbb)warnings.push('5/3/1 BBB contributes five additional working sets on its own lift; do not treat it as a warm-up.');
 const suggestions=sources.filter(s=>s.type==='531').flatMap(s=>adviseFor531(s,planned,opt));
 return {version:VERSION,readOnly:true,sources,planned,recorded,bbbLiftCount:bbb,warnings,suggestions,
  evidence:EVIDENCE,limitations:'Planned source summaries are incomplete if sessions are stored in isolated browsers; no automatic workout edits.'};
}
const API=Object.freeze({VERSION,EVIDENCE,BANDS,classify,bandFor,countExposure,recommendWorkingSets,rebalancePlan,
 readJSON,pending531Week,next531Plan,analyseSources,mainWeekExposure,recentCompleted,adviseFor531,report});
root.SXVolumeIntelligence=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/ascension/selection-quality.js */
if(!window.SXAscensionSelection){
/* Shared AscensionX six-week exercise selection.
 * Assistance ONLY: it never replaces classic top sets, back-downs, weeks or completed logs.
 * Deterministic choices preserve useful exercise continuity within a block.
 */
(function(root){
 'use strict';
 const QUAD_2=Object.freeze(['Bulgarian Split Squat','Leg Extension']);
 const BENCH=Object.freeze({
  strength:Object.freeze(['Iso-Lateral Row','Machine Chest Press','Triceps Pushdown (Bar)','Rear Delt Reverse Fly']),
  balanced:Object.freeze(['Iso-Lateral Row','Machine Chest Press','Rear Delt Reverse Fly','Triceps Pushdown (Bar)']),
  hypertrophy:Object.freeze(['Seated Cable Row','Machine Chest Press','Rear Delt Reverse Fly','Triceps Pushdown (Bar)'])
 });
 const FOUR_DAY=Object.freeze(['Pause Squat','Bench Press','Seated Cable Row',
  'Lateral Raise','Dumbbell Curl','Triceps Pushdown (Bar)']);
 function squat(week,quad){
  if(!Number.isInteger(Number(week))||week<1||week>5)return [];
  // Rotate to a less demanding isolation choice during the existing heavy weeks.
  return [quad==='Leg Press'?'Leg Press':'Hack Squat',week>=4?QUAD_2[1]:QUAD_2[0],
   '45° Back Extension','Cable Crunch'];
 }
 function bench(focus,week){
  const result=Array.from(BENCH[focus]||BENCH.strength);
  if((!focus||focus==='strength')&&Number(week)>=1&&Number(week)<=3)result[1]='Incline Dumbbell Press';
  return result;
 }
 function fourth({days,lifts,role,week,fatigue}={}){
  if(Number(days)!==4||!Array.isArray(lifts)||lifts.join('|')!==
   'Back Squat|Bench Press|Deadlift'||role!=='upper'||Number(week)>=6)return null;
  // If recent heavy leg sets warn of fatigue, do not add a second squat exposure.
  return (fatigue?.lower?FOUR_DAY.slice(1):FOUR_DAY).slice();
 }
 root.SXAscensionSelection=Object.freeze({squat,bench,fourth});
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/ascension/adaptive-set-guidance.js */
if(!window.SXAdaptiveSetGuidance){
/* Continuous adaptive loading: completed evidence, editable future prescriptions, fixed strength plans protected. */
(function(root){
 'use strict';
 const number=v=>v==null||v===''?NaN:Number(v);
 const working=s=>s&&/^(?:working set|working|backdown set|b)$/i.test(String(s.type||'Working Set').trim());
 const valid=s=>working(s)&&s.done===true&&number(s.weight)>=0&&Number.isInteger(number(s.reps))&&number(s.reps)>0&&number(s.rpe)>=6&&number(s.rpe)<=10;
 // Only the actual programmed main lifts belong to cycle Intelligence.
 const mainLift=name=>/^(?:(?:barbell )?(?:back )?squat|(?:barbell )?bench(?: press)?|(?:(?:conventional|sumo|barbell) )?deadlift|(?:standing |barbell )?overhead press|ohp|military press)(?:\s*[·-]\s*bbb)?$/i.test(String(name||'').trim());
 // Confirmed rules override the agreed 5 kg plate-loaded default.
 // Unknown cable, stack and dumbbell increments stay advisory.
 function loadRule(name,ex=null,storage=root.localStorage){
  const key=String(name||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const checked=rule=>{
   const step=number(rule?.step),offset=number(rule?.offset??0);
   return step>0&&step<=100&&offset>=0&&offset<step?{step,offset}:null;
  };
  const configured=root.SXAscensionAdaptive?.equipmentRules?.(storage)?.[key];
  if(configured){
   if(String(configured.equipmentId||'')!==String(ex?.equipmentId||''))return null;
   return checked(configured);
  }
  const metadata=ex?.sxAdaptiveTarget||ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport||ex?.bodybuildingLink||ex?.programmeLink||ex?.programLink||{};
  const explicit=ex?.incrementKg??metadata.incrementKg;
  if(explicit!=null)return checked({step:explicit,offset:ex?.incrementOffsetKg??metadata.incrementOffsetKg??0});
  const type=String(ex?.equipmentType||metadata.equipmentType||ex?.equipment||metadata.equipment||'').toLowerCase();
  if(/(?:stack|selector|cable|dumbbell|band)/.test(type))return null;
  if(/^(?:pause(?:d)? squat|tempo squat|paused deadlift|tempo deadlift|paused bench press|close-grip bench press|paused overhead press)$/i.test(String(name||'').trim()))return {step:2.5,offset:0};
  if(!ex?.equipmentId&&(/^(?:leg press|hack squat|machine hack squat|plate.loaded leg press|plate.loaded hack squat)$/i.test(String(name||'').trim())||/plate[ -]?loaded/.test(type)))return {step:5,offset:0};
  return null;
 }
 function context(ex){
  if(!ex||ex.ascensionLink||/static.?hold|isometric/i.test(String(ex.name||'')))return null;
  const notes=String(ex.notes||'');
  const legacy=/AscensionX (?:Adaptive Programming|Adaptive Substitute|Upper Assistance)/i.test(notes);
  const link=ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport||ex.bodybuildingLink||ex.programmeLink||ex.programLink||ex.sxAdaptiveTarget;
  const programmed=!!link||legacy||/(?:SpartanX cycle:|Imported from (?:AscensionX|5\/3\/1|SpartanX Tools)|BBB supplemental work|Bodybuilding ·|Powerbuilding support ·)/i.test(notes);
  if(mainLift(ex.name)&&programmed)return null;
  const range=notes.match(/(?:\b\d+\s*[×x]\s*)?(\d+)(?:\s*[–—-]\s*(\d+))?\s+reps\b/i);
  const week=number(link?.week??ex.sxUserAddedCycle?.week??notes.match(/\bWeek\s+(\d+)\b/i)?.[1]);
  const rawMin=number(link?.repsMin??range?.[1]),rawMax=number(link?.repsMax??range?.[2]??range?.[1]);
  const bounded=Number.isInteger(rawMin)&&Number.isInteger(rawMax)&&rawMin>=1&&rawMax>=rawMin;
  const noteTarget=number(notes.match(/(?:Target RPE|RPE target)\s*[:=]?\s*(\d+(?:\.\d+)?)/i)?.[1]);
  const target=number(link?.targetRpe??(link?.targetRir!=null?10-number(link.targetRir):link?.rir!=null?10-number(link.rir):noteTarget));
  const hasTarget=Number.isFinite(target)&&target>=6&&target<=9;
  const weakPoint=link?.weakPointAdaptive===true&&link?.weakPointTechnique===true&&week>=1&&week<=3&&/^(?:pause(?:d)? squat|tempo squat|paused deadlift|tempo deadlift|paused bench press|close-grip bench press|paused overhead press|bulgarian split squat)$/i.test(String(ex.name||''));
  return {week,min:bounded?rawMin:null,max:bounded?rawMax:null,target:hasTarget?target:null,sets:Array.isArray(ex.sets)?ex.sets:[],
   prescribed:number(link?.prescribedReps),weakPoint,loadRule:loadRule(ex.name,ex),fixed:!!link?.fixedDeadliftRdl||!!link?.deloadSupport||(!weakPoint&&(!!link?.weakPointTechnique||number(link?.trainingMaxPercent)>0)),
   technical:!weakPoint&&/^(?:bench press|pause squat|paused squat|tempo squat|paused deadlift|tempo deadlift|paused bench press|close-grip bench press|paused overhead press)$/i.test(String(ex.name||'')),
   recovery:!!link?.deloadSupport||(!Number.isFinite(week)&&/\b(?:deload|recovery week|taper)\b/i.test(notes))||(!link&&!legacy&&/\b(?:deload|recovery week|taper)\b/i.test(notes))||(legacy&&week===6)||((ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport||ex.sxUserAddedCycle)&&week===6)||(ex.bodybuildingLink&&[5,8].includes(week))||link?.adaptive===false};
 }
 function at(ctx,index,reference){
  const {sets,min,max,target,prescribed,fixed,technical,recovery}=ctx;
  const s=sets[index];if(!valid(s))return null;
  const weight=number(s.weight),reps=number(s.reps),rpe=number(s.rpe);
  const nextIndex=sets.findIndex((x,j)=>j>index&&working(x)&&x.done!==true);
  const next=nextIndex>=0?sets[nextIndex]:null;
  const nextReps=number(next?.reps);
  // Compare against the actual programmed rep target, not automatically the
  // upper end of its permitted range. Fixed RDLs keep their exact 8 reps.
  const goal=min!==null?(Number.isInteger(prescribed)&&prescribed>=min&&prescribed<=max?prescribed:
   Number.isInteger(nextReps)&&nextReps>=min&&nextReps<=max?nextReps:min):null;
  const previous=typeof reference==='function'?reference(s,index):null;
  const oldRpe=number(previous?.rpe);
  const comparable=Number.isFinite(oldRpe)&&oldRpe>=6&&oldRpe<=10&&number(previous?.weight).toFixed(1)===weight.toFixed(1)&&number(previous?.reps)===reps;
  const improved=comparable&&rpe<oldRpe;
  const show=(field,direction,title,detail,tone=direction==='up'?'positive':'negative')=>({index,nextIndex,field,direction,title,detail,tone,weight,reps,rpe,target,previousRpe:comparable?oldRpe:null});
  // Without an explicit prescription, compare performance only. Do not invent
  // an RPE or rep target or infer that an increase is appropriate.
  if(target===null||recovery){
   if(!comparable||rpe===oldRpe)return null;
   const reason=recovery?' Recovery prescription: do not increase load.':' No explicit RPE target is recorded; this is a performance comparison only.';
   return show('rpe','down',improved?'RPE improved — maintain load':'RPE increased — review effort',
    'Same '+weight+' kg × '+reps+' at RPE '+rpe+' versus previous '+oldRpe+'. '+(improved?'Effort improved by ':'Effort increased by ')+Math.abs(rpe-oldRpe).toFixed(1)+' RPE.'+reason+' No values are changed automatically.',improved?'positive':'negative');
  }
  if(improved&&rpe>=target&&rpe<9.5)return show('rpe','down','RPE improved — maintain load',
   'Same '+weight+' kg × '+reps+' at RPE '+rpe+' versus previous '+oldRpe+'. Effort improved by '+(oldRpe-rpe).toFixed(1)+' RPE. '+(rpe>target?'Target '+target+' has not yet been reached. Keep this load and reps while consolidating.':'Target '+target+' reached. Maintain the load until effort is below target before considering an increase.')+' No values are changed automatically.','positive');
  if(rpe>target)return show('rpe','down','Consolidate effort',
   'Completed '+weight+' kg × '+reps+' at RPE '+rpe+' against target '+target+
   '. Retain this load and repetition target as a progression reference until RPE is at or below target. Do not force repetitions through pain or excessive fatigue.'+
   (rpe>=9||reps<min?' Stop or adjust the set if technique or safety deteriorates.':''));
  if(rpe>=target||(min!==null&&reps<min))return null;
  if(goal===null)return improved?show('rpe','down','RPE improved — maintain load','Effort improved at the same load and repetitions. No prescribed repetition target is available; maintain the load or set a rep target before progressing.','positive'):null;
  if(reps>=goal&&weight>0)return show('weight','up','Consider increasing weight',
   'Completed '+weight+' kg × '+reps+' at RPE '+rpe+' (target '+target+'). Consider the next available increment only if technique and recovery permit.'+
   (fixed?' Fixed prescription remains unchanged.':technical?' Keep secondary technical work controlled; do not chase heavy sets.':ctx.weakPoint&&ctx.loadRule?' Working-week weak-point strength uses bounded automatic progression.':'')+
   (fixed||technical||!ctx.loadRule?' Choose the next available weight yourself. No values are changed automatically.':' Review the next set’s editable working weight.'));
  if(reps>=goal)return improved?show('rpe','down','RPE improved — maintain effort','Same bodyweight exercise and repetitions felt easier. No external weight increase is prescribed.','positive'):null;
  return show('reps','up','Consider increasing repetitions',
   'Consider reaching the prescribed '+goal+' reps at the current load if technique and effort permit. No values are changed automatically.');
 }
 function advise(ex,reference){
  const ctx=context(ex);if(!ctx)return null;
  let index=-1;for(let i=0;i<ctx.sets.length;i++)if(valid(ctx.sets[i]))index=i;
  return index<0?null:at(ctx,index,reference);
 }
 function indicators(ex,reference){
  const ctx=context(ex);if(!ctx)return [];
  return ctx.sets.flatMap((s,index)=>{const a=at(ctx,index,reference);return a?[a]:[]});
 }
 // One calculation shared by live adjustments and future prescriptions.
 // These are conservative editable targets, not verified equipment increments.
 function increaseKg(name,weight,reps,rpe,min,max,target,{late=false,ceiling=Infinity,step=0,offset=0}={}){
  if(!(weight>0&&reps>=min&&rpe>=6&&rpe<target&&target<=9))return weight;
  const gap=target-rpe,large=/^(?:leg press|hack squat|machine hack squat|plate.loaded leg press|plate.loaded hack squat)$/i.test(String(name).trim());
  if(reps<max&&gap<1.5)return weight;
  // Effort determines the size of the proposed increase; the equipment
  // increment only determines which loads can actually be selected.
  // Large leg machines: +2.5%, +5%, +7.5% for 0.5/1/1.5 RPE below target,
  // capped at 9%. Other lifts keep a more conservative effort response.
  // These are bounded coaching heuristics, not exact RPE predictions.
  let pct=large?Math.min(.09,.05*gap):gap<=.5?.05*gap:gap<=1?.025+.03*(gap-.5):Math.min(.05,.04+.01*(gap-1));
  if(late)pct=Math.min(pct,.035);
  const maxKg=Math.min(ceiling,weight*(large&&!late?1.10:late?1.05:1.06));
  const increment=step>0?step:loadRule(name)?.step;
  if(!increment)return weight;
  const raw=weight*(1+pct);
  let next=offset+Math.round((raw-offset)/increment)*increment;
  if(next>maxKg+1e-7)next=offset+Math.floor((maxKg-offset)/increment+1e-8)*increment;
  return next>weight?Math.round(next*1000)/1000:weight;
 }
 function eligible(ex,ctx){
  return !!ctx&&!ctx.fixed&&!ctx.technical&&!ctx.recovery&&!mainLift(ex.name)&&
   !/static.?hold|isometric/i.test(String(ex.name||''))&&!root.SpartanXCardio?.isCardio(ex.name);
 }
 function initManual(ex){
  if(!ex||ex.sxAdaptiveTarget||ex.ascensionLink||ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport||ex.bodybuildingLink||ex.programmeLink||ex.programLink)return;
  if(!eligible(ex,context(ex)))return;
  const sets=ex.sets||[],first=sets.find(s=>working(s)&&number(s.reps)>0);
  if(!first)return;
  const reps=number(first.reps);
  if(!Number.isInteger(reps))return;
  ex.sxAdaptiveTarget={repsMin:reps,repsMax:reps,targetRpe:8};
 }
 function adjustNext(ex,index){
  // Recalculate every remaining untouched working set from the latest
  // completed set, not only the immediately following row.
  let ctx=context(ex);
  if(!eligible(ex,ctx))return false;
  const s=ex.sets[index];
  if(!s)return false;
  if(valid(s)&&ctx.target===null){initManual(ex);ctx=context(ex);}
  if(!ctx.loadRule)return false; // Advisory arrow only; never invent a machine increment.
  if(ex.sets.slice(index+1).some(x=>working(x)&&x.done))return false;
  const weight=number(s.weight),reps=number(s.reps),rpe=number(s.rpe);
  const candidates=ex.sets.slice(index+1).filter(next=>working(next)&&!next.done&&(next.rpe===''||next.rpe==null));
  let changed=false;
  // Restore the immediately previous prescription if a logged set is undone
  // or its corrected effort invalidates the increase. Never touch overrides.
  const restore=next=>{
   const old=next.sxAdaptiveFrom;
   if(old?.index!==index||number(next.weight)!==old.to||next.sxManualWeight)return;
   next.weight=old.original;
   if(old.previous)next.sxAdaptiveFrom=old.previous;else delete next.sxAdaptiveFrom;
   changed=true;
  };
  if(!valid(s)||ctx.target===null||ctx.min===null||reps<ctx.min||rpe>=9.5){
   candidates.forEach(restore);return changed;
  }
  const first=ex.sets.find(valid),base=number(first?.weight);
  if(!(base>0&&weight>0))return false;
  const rule=ctx.loadRule;
  const to=increaseKg(ex.name,weight,reps,rpe,ctx.min,ctx.max,ctx.target,{
   late:ctx.week===4||ctx.week===5,
   ceiling:ctx.weakPoint?Math.min(base*1.10,weight*1.05):base*1.2,
   step:rule.step,
   offset:rule.offset});
  for(const next of candidates){
   const old=next.sxAdaptiveFrom,current=number(next.weight);
   if(old&&current!==old.to)continue;
   // Entering the same baseline for the planned sets is not a lock.
   // Preserve a deliberately different manual weight or explicit override.
   if(next.sxManualWeight&&(next.sxAdaptiveOverride||Math.abs(current-weight)>.001))continue;
   if(old?.index===index){
    if(to===current)continue;
    if(to===number(old.original)){restore(next);continue;}
   }
   // Preserve an already higher planned load with no adaptive source;
   // otherwise carry the latest working prescription through pending rows.
   if(!old&&Number.isFinite(current)&&current>to)continue;
   if(to===current)continue;
   // At target, carry the last successfully used load only to comparable
   // or previously auto-filled rows; no automatic upward progression.
   const original=old?.index===index?old.original:next.weight;
   const previous=old?.index===index?old.previous:old;
   next.weight=String(to);
   if((next.reps===''||next.reps==null)&&ctx.min!==null)next.reps=String(ctx.min);
   delete next.sxManualWeight;
   next.sxAdaptiveFrom={index,original,to,...(previous?{previous}: {})};
   changed=true;
  }
  return changed;
 }
 function sessionLoad(name,sets,{min,max,target,count,late=false,step=null,offset=0}){
  const completed=(sets||[]).filter(s=>working(s)&&s.done===true&&number(s.weight)>0&&number(s.reps)>0);
  if(!completed.length)return null;
  const successful=completed.filter(s=>valid(s)&&number(s.reps)>=min&&number(s.rpe)<=Math.min(9,target+.5));
  if(!successful.length){
   // Above-target but completed controlled work is a hold, never an automatic reduction.
   const last=completed.at(-1),w=number(last.weight),r=number(last.reps),p=number(last.rpe);
   if(completed.every(s=>number(s.weight)===w)&&valid(last)&&r>=min&&p<=9)return {weight:w,previousKg:w,reps:r,rpe:p,sets:completed.length,increased:false};
   return null;
  }
  const last=completed.at(-1),anchor=successful.at(-1);
  const weight=number(anchor.weight),reps=number(anchor.reps),rpe=number(anchor.rpe);
  const same=completed.every(s=>number(s.weight)===weight);
  // Carry forward a successful final ramp load exactly; never double advance
  // from the last set, or use an unsuccessful / unlogged heavy attempt.
  let next=weight,increaseSuggested=false;
  if(last===anchor&&same&&completed.length>=count&&completed.every(s=>valid(s)&&number(s.reps)>=min&&number(s.rpe)<target)){
   const low=Math.min(...completed.map(s=>number(s.reps))),effort=Math.max(...completed.map(s=>number(s.rpe)));
   const rule=step>0?{step,offset}:step===null?loadRule(name):null;
   if(rule)next=increaseKg(name,weight,low,effort,min,max,target,{late,step:rule.step,offset:rule.offset});
   else increaseSuggested=effort<target&&(low>=max||target-effort>=1.5);
  }
  return {weight:next,previousKg:weight,reps,rpe,sets:successful.length,increased:next>weight,increaseSuggested};
 }
 function recoveryExercise(ex,session){
  const link=ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport||ex?.sxUserAddedCycle;
  const main=(session?.exercises||[]).find(e=>e.ascensionLink)?.ascensionLink;
  return !!(link?.deloadSupport||link?.weakPointTechnique||Number(link?.week)===6||Number(main?.week)===6||
   Number(session?.cycleWeek)===4||[5,8].includes(Number(ex?.bodybuildingLink?.week??session?.bodybuildingLink?.week))||/\\b(?:deload|recovery week)\\b/i.test(String(ex?.notes||'')));
 }
 function seedManual(ex,history){
  if(!eligible(ex,context(ex)))return false;
  const matches=(history||[]).filter(s=>Number.isFinite(Date.parse(s.date))).slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  let previous=null;
  for(const session of matches){
   previous=(session.exercises||[]).find(e=>String(e.name).trim().toLowerCase()===String(ex.name).trim().toLowerCase()&&String(e.equipmentId||'')===String(ex.equipmentId||'')&&!recoveryExercise(e,session)&&!e.ascensionLink&&(e.sets||[]).some(valid));
   if(previous)break;
  }
  if(!previous)return false;
  const last=previous.sets.filter(s=>valid(s)&&number(s.weight)>0&&number(s.rpe)<=8.5).at(-1);
  if(!last)return false;
  const prior=context(previous);
  const first=ex.sets.find(s=>working(s)&&number(s.reps)>0),reps=number(first?.reps??last.reps);
  if(!(reps>0))return false;
  // An explicit routine target inside the prior range does not invalidate a
  // successful lower-end set. Inherit that range and effort; a changed target
  // outside it is a different prescription and must be evaluated separately.
  const inherit=prior?.min!=null&&prior?.max!=null&&(!first||(reps>=prior.min&&reps<=prior.max));
  const min=inherit?prior.min:reps,max=inherit?prior.max:reps,target=inherit&&prior.target!=null?prior.target:8;
  const count=ex.sets.filter(working).length;
  const rule=loadRule(ex.name,ex);
  const result=sessionLoad(ex.name,previous.sets,{min,max,target,count,step:rule?.step||0,offset:rule?.offset||0});
  if(!result)return false;
  ex.sxAdaptiveTarget={repsMin:min,repsMax:max,targetRpe:target};
  for(const s of ex.sets)if(working(s)&&!s.done){s.weight=String(result.weight);if(!number(s.reps))s.reps=String(Math.max(min,Math.min(max,result.reps)));}
  return true;
 }
 root.SXAdaptiveSetGuidance=Object.freeze({advise,indicators,loadRule,increaseKg,adjustNext,sessionLoad,recoveryExercise,seedManual});
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/ascension/load-guard.js */
if(!window.SXAscensionLoadGuard){
/* AscensionX main-lift load reconciliation.
 * Workouts imported into SpartanX are immutable history. This calculator
 * compares the latest completed cycle-linked lift to TODAY's calculated
 * template, and prevents a sudden leap when the former is lighter.
 * No cycle training maxes, saved sessions or workout weeks are mutated.
 */
(function(global){
 'use strict';
 const value=x=>Number(x);
 const round=(n,step)=>Math.round(n/step)*step;
 const capDown=(n,step)=>Math.floor((n+1e-7)/step)*step;
 const valid=x=>Number.isFinite(value(x))&&value(x)>0;
 function fromLogs(lift,week,id,logs){
  const items=(Array.isArray(logs)?logs:[])
   .filter(x=>x?.cycleId===id&&x.lift===lift&&
     Number.isInteger(Number(x.week))&&Number(x.week)<week&&
     Number(x.week)>=1&&x.setsComplete===true&&valid(x.topWeight));
  items.sort((a,b)=>Number(a.week)-Number(b.week)||
    (Date.parse(a.date)||0)-(Date.parse(b.date)||0));
  const last=items[items.length-1];
  if(!last)return null;
  const other=(last.sets||[]).slice(1).map(x=>value(x.weight)).filter(valid);
  return {week:Number(last.week),top:value(last.topWeight),
   back:other.length?Math.min(...other):null,from:'AscensionX'};
 }
 function fromSpartan(lift,week,id,sessions){
  const matches=[];
  for(const session of Array.isArray(sessions)?sessions.slice(-500):[]){
   for(const ex of Array.isArray(session?.exercises)?session.exercises:[]){
    const link=ex?.ascensionLink;
    if(link?.cycleId!==id||link.lift!==lift||!Number.isInteger(Number(link.week))||
       Number(link.week)<1||Number(link.week)>=week||!Array.isArray(link.plannedSets))continue;
    const working=(ex.sets||[]).filter(set=>set?.type==='Working Set');
    if(working.length!==link.plannedSets.length||!working.length||
      !working.every((set,i)=>set.done===true&&valid(set.weight)&&
        Number(set.reps)>=Number(link.plannedSets[i].reps)&&
        Number(set.weight)>=Number(link.plannedSets[i].weight)-0.01))continue;
    const other=working.slice(1).map(set=>value(set.weight)).filter(valid);
    matches.push({week:Number(link.week),top:value(working[0].weight),
      back:other.length?Math.min(...other):null,from:'SpartanX',
      when:Date.parse(session.date)||0});
   }
  }
  matches.sort((a,b)=>a.week-b.week||a.when-b.when);
  return matches[matches.length-1]||null;
 }
 function reconcile(input){
  const {lift,week,trainingMax,rounding=2.5,plan,cycleId,logs,sessions}=input||{};
  const w=Number(week),step=Number(rounding),tm=Number(trainingMax);
  if(!Array.isArray(plan)||!Number.isInteger(w)||w<1||w>plan.length||
     !Number.isFinite(tm)||tm<=0||!Number.isFinite(step)||step<=0)return null;
  const p=plan[w-1];
  const nominalTop=round(tm*p.topPct/100,step);
  const nominalBack=p.backPct==null?null:round(tm*p.backPct/100,step);
  const result={topLoad:nominalTop,backLoad:nominalBack,nominalTop,nominalBack,
   adjusted:false,sourceWeek:null,sourceTop:null,sourceBack:null,projected:false,
   changeKg:0};
  if(w===1||p.deload||!cycleId)return result;
  const history=fromLogs(lift,w,cycleId,logs);
  const source=history||fromSpartan(lift,w,cycleId,
   typeof sessions==='function'?sessions():sessions);
  if(!source)return result;
  const previousPlan=plan[source.week-1];
  if(!previousPlan||previousPlan.deload)return result;
  const previousNominal=round(tm*previousPlan.topPct/100,step);
  const discrepancy=previousNominal-source.top;
  // A normal successful programme increment should not be rewritten.
  // Require a material mismatch (at least one rounding increment).
  if(discrepancy<step-1e-7)return result;
  const maxPerWeek=/^(?:Bench Press|Overhead Press)$/.test(lift)?2.5:5;
  const delta=w-source.week;
  const topCap=capDown(source.top+maxPerWeek*delta,step);
  if(topCap>=nominalTop)return result;
  const nextTop=Math.max(step,topCap);
  const byRatio=nominalBack===null?null:
    round(nextTop*p.backPct/p.topPct,step);
  const backCap=source.back===null?Infinity:
    capDown(source.back+maxPerWeek*delta,step);
  const nextBack=byRatio===null?null:
    Math.max(step,Math.min(nominalBack,byRatio,backCap,nextTop));
  return {...result,topLoad:nextTop,backLoad:nextBack,adjusted:true,
   sourceWeek:source.week,sourceTop:source.top,sourceBack:source.back,
   projected:delta>1,changeKg:nextTop-source.top,
   currentPreviousNominal:previousNominal};
 }
 global.SXAscensionLoadGuard=Object.freeze({reconcile});
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/ascension/workout-prescription.js */
if(!window.SXAscensionPrescription){
/* Shared AscensionX → SpartanX workout prescription.
 * Both the AscensionX programme page and native SpartanX Continue popup
 * call this single import builder. It does not mutate athlete records.
 * Plans and the recovery bridge are derived from the existing cycle state.
 */
(function(global){
 'use strict';
 const PLAN=[
 {week:1,name:'Volume foundation',topPct:72.5,topReps:6,backPct:67.5,backSets:3,backReps:6,rpe:7},
 {week:2,name:'Volume progression',topPct:77.5,topReps:5,backPct:72.5,backSets:4,backReps:5,rpe:7},
 {week:3,name:'Strength development',topPct:82.5,topReps:4,backPct:77.5,backSets:4,backReps:4,rpe:7.5},
 {week:4,name:'Intensification',topPct:87.5,topReps:3,backPct:82.5,backSets:3,backReps:3,rpe:8},
 {week:5,name:'Heavy strength',topPct:92.5,topReps:2,backPct:87.5,backSets:3,backReps:2,rpe:8.5},
 {week:6,name:'Deload & consolidate',topPct:60,topReps:5,backPct:null,backSets:0,backReps:0,rpe:6,deload:true}
];
 const LIFTS=['Back Squat','Bench Press','Deadlift','Overhead Press'];
 // A new lift joins the calendar, not the intensity already reached by
 // existing lifts. Preserve the common Week 6 deload and cap introductory work.
 function planFor(cycle,lift){
  const legacy=cycle?.compoundTransition,join=Number.isInteger(cycle?.compoundJoins?.[lift])?{version:1,lift,startWeek:cycle.compoundJoins[lift]}:legacy;
  if(join?.version!==1||lift!==join.lift||!Number.isInteger(join.startWeek)||join.startWeek<2||join.startWeek>5)return PLAN;
  return PLAN.map(p=>{
   if(p.week<join.startWeek||p.deload)return p;
   const substituted=(cycle.substitutedDays||[]).filter(d=>d.lift===lift&&d.week>=join.startWeek&&d.week<p.week).length;
   const index=Math.max(0,Math.min(2,p.week-join.startWeek-substituted)),base=PLAN[index];
   return {...base,week:p.week,name:(lift==='Overhead Press'?'OHP':lift)+' introduction · '+(index+1),backSets:2,rpe:Math.min(7.5,base.rpe)};
  });
 }
 function liftStartWeek(cycle,lift){const j=cycle?.compoundTransition;return Number.isInteger(cycle?.compoundJoins?.[lift])?cycle.compoundJoins[lift]:j?.version===1&&j.lift===lift?j.startWeek:1;}

 const key='ascensionx_strength_v1';
 const round=(n,step)=>Math.round(n/step)*step;
 // Repair a stale per-lift pointer only when a completed, cycle-linked log
 // already proves the next week. Preserve all logged sets, RPE and training maxes.
 function reconcileCompletedWeeks(state){
  const c=state?.cycle;
  if(!c?.created||!Array.isArray(state.logs))return state;
  const lifts=(Array.isArray(c.exercises)?c.exercises:LIFTS).filter(x=>LIFTS.includes(x));
  const logs=activeLogs(state);
  const weeks={...(c.weeks||{})};
  let changed=false;
  for(const lift of lifts){
   const current=Math.min(6,Math.max(1,Number(weeks[lift]||c.currentWeek)||1));
   const completed=Math.max(0,...logs.filter(x=>x.lift===lift&&x.setsComplete===true&&
    Number.isInteger(Number(x.week))&&Number(x.week)>=1&&Number(x.week)<=5)
    .map(x=>Number(x.week)));
   const next=Math.min(6,completed+1);
   if(next>current){weeks[lift]=next;changed=true;}
  }
  return changed?{...state,cycle:{...c,weeks}}:state;
 }
 // A completed SpartanX workout is the durable source of truth when the
 // cross-page completion queue was consumed by an older broken app version.
 // Only same-cycle, explicitly linked, fully prescribed sets may be recovered.
 // Day completion is a separate evidence channel. It never creates a
 // main-lift log, never transfers substitute loads, and never alters a TM.
 function substitutedDays(state,storage=global.localStorage){
  const c=state?.cycle,start=Date.parse(c?.created||'');
  if(!Number.isFinite(start)||c.compoundTransition?.version!==1)return [];
  const allowed=new Set(c.exercises||[]),found=new Map();
  for(const session of sessions(storage)){
   if(session.id==null||String(session.id)===c.compoundTransition.weekOneExtension?.sessionId||!Number.isFinite(Date.parse(session.date))||Date.parse(session.date)<start)continue;
   for(const ex of session.exercises||[]){
    const l=ex.sxPrimarySubstitution,week=Number(l?.week),count=Number(l?.plannedSets),reps=Number(l?.repsMin);
    if(l?.version!==1||l.cycleId!==c.created||l.lift!==c.compoundTransition.lift||l.lift!=='Overhead Press'||ex.name!=='Smith Machine Shoulder Press'||!allowed.has(l.lift)||l.exercise!==ex.name||l.lift===ex.name||ex.ascensionLink||
     !Number.isInteger(week)||week<liftStartWeek(c,l.lift)||week>5||!Number.isInteger(count)||count!==3||!Number.isInteger(reps)||reps<1||reps>20)continue;
    const work=(ex.sets||[]).filter(z=>z?.done===true&&/^(?:Working Set|Backdown Set|B)$/i.test(z.type||'')&&Number.isFinite(Number(z.weight))&&Number(z.weight)>0&&Number.isInteger(Number(z.reps))&&Number(z.reps)>=reps);
    if(work.length<count)continue;
    found.set(l.lift+'|'+week,{lift:l.lift,week,exercise:ex.name,sessionId:String(session.id)});
   }
  }
  return [...found.values()];
 }
 // Explicit athlete-approved calendar correction. The original workout is
 // immutable: its session ID is attributed to Week 1 only, never strength.
 function weekOneExtensionCandidates(state,storage=global.localStorage){
  const c=state?.cycle,j=c?.compoundTransition;
  if(j?.version!==1||j.startWeek!==2||j.priorSupportCompletedThrough!==1||j.weekOneExtension||
     c.exercises?.join('|')!==LIFTS.join('|')||state.draft)return [];
  try{if(JSON.parse(storage.getItem('spartx_draft_v1')||'null')?.sessionActive)return [];}catch(_){return [];}
  const main=LIFTS.slice(0,3),logs=activeLogs(state);
  if(!main.every(l=>Number(c.weeks?.[l])===2&&logs.some(z=>z.lift===l&&Number(z.week)===1&&z.setsComplete===true))||
     logs.some(z=>Number(z.week)>=2||z.lift==='Overhead Press')||![2,3].includes(Number(c.weeks?.['Overhead Press'])))return [];
  const saved=sessions(storage);
  if(saved.some(s=>(s.exercises||[]).some(e=>e.ascensionLink?.cycleId===c.created&&Number(e.ascensionLink.week)>=2)))return [];
  const validSet=z=>z?.done===true&&/^(?:Working Set|Backdown Set|B)$/i.test(z.type||'Working Set')&&Number.isFinite(Number(z.weight))&&Number(z.weight)>0&&Number.isInteger(Number(z.reps))&&Number(z.reps)>0;
  return saved.filter(s=>s.id!=null&&Number.isFinite(Date.parse(s.date))&&Date.parse(s.date)>=Date.parse(c.created)&&
   !(s.exercises||[]).some(e=>e.ascensionLink||e.sxPowerbuildingSupport||e.programmeLink||e.bodybuildingLink||
    (e.sxStrengthSizeCompanion&&(e.sxStrengthSizeCompanion.cycleId!==c.created||e.sxStrengthSizeCompanion.lift!=='Overhead Press'||Number(e.sxStrengthSizeCompanion.week)!==2)))&&
   (s.exercises||[]).some(e=>e.name==='Smith Machine Shoulder Press'&&(e.sets||[]).filter(validSet).length>=3&&
    (!e.sxPrimarySubstitution||(e.sxPrimarySubstitution.cycleId===c.created&&e.sxPrimarySubstitution.lift==='Overhead Press'&&Number(e.sxPrimarySubstitution.week)===2))))
   .filter(s=>!saved.some(other=>String(other.id)!==String(s.id)&&(other.exercises||[]).some(e=>e.sxPrimarySubstitution?.cycleId===c.created&&Number(e.sxPrimarySubstitution.week)>=2)))
   .filter(s=>Number(c.weeks?.['Overhead Press'])===2||substitutedDays(state,storage).some(d=>d.week===2&&d.sessionId===String(s.id)))
   .map(s=>({sessionId:String(s.id),name:String(s.name||'Smith Machine Shoulder Press'),date:s.date}));
 }
 function previewWeekOneExtension(state,sessionId,storage=global.localStorage){
  const chosen=weekOneExtensionCandidates(state,storage).find(s=>s.sessionId===String(sessionId));
  if(!chosen)return {valid:false,message:'No eligible saved Smith OHP session before Week 2 training. No changes made.'};
  const c=state.cycle,extension={sessionId:chosen.sessionId,week:1,day:5,lift:'Overhead Press',exercise:'Smith Machine Shoulder Press'};
  const next={...state,cycle:{...c,weeks:{...c.weeks,'Overhead Press':2},currentWeek:2,
   compoundTransition:{...c.compoundTransition,weekOneExtension:extension},
   substitutedDays:(c.substitutedDays||[]).filter(d=>d.sessionId!==chosen.sessionId)}};
  return {valid:true,state:next,extension};
 }
 function applyWeekOneExtension(sessionId,storage=global.localStorage){
  try{
   const state=JSON.parse(storage.getItem(key)||'null'),preview=previewWeekOneExtension(state,sessionId,storage);
   if(!preview.valid)return preview;
   storage.setItem(key,JSON.stringify(preview.state));return preview;
  }catch(_){return {valid:false,message:'Unable to save calendar correction. No workout history was changed.'};}
 }
 // Recover a legacy or incomplete SBD -> OHP calendar transition. This is
 // explicitly confirmed by the athlete, never a fabricated completed lift.
 function weekTwoAlignment(state,storage=global.localStorage){
  const c=state?.cycle,j=c?.compoundTransition;
  if(!c?.created||c.exercises?.length!==4||!LIFTS.every(l=>c.exercises.includes(l))||
     Number(c.weeks?.['Overhead Press'])!==1||state.draft||
     (j&&(j.version!==1||j.lift!=='Overhead Press'||j.startWeek!==2||j.weekOneExtension)))return null;
  try{if(JSON.parse(storage.getItem('spartx_draft_v1')||'null')?.sessionActive)return null;}catch(_){return null;}
  const main=LIFTS.slice(0,3),logs=activeLogs(state),prefs=global.SXAscensionAdaptive?.read(c.created,storage);
  if(!prefs?.enabled||![4,5].includes(prefs.days)||prefs.scheduleChange||
     !Number.isFinite(Number(state.profile?.max?.['Overhead Press']))||Number(state.profile.max['Overhead Press'])<=0||
     !main.every(l=>Number(c.weeks?.[l])===2&&logs.some(z=>z.lift===l&&Number(z.week)===1&&z.setsComplete===true))||
     logs.some(z=>Number(z.week)>=2||z.lift==='Overhead Press'))return null;
  const saved=sessions(storage);
  if(saved.some(s=>(s.exercises||[]).some(e=>
    (e.ascensionLink?.cycleId===c.created&&(Number(e.ascensionLink.week)>=2||e.ascensionLink.lift==='Overhead Press'))||
    (e.sxPowerbuildingSupport?.cycleId===c.created&&Number(e.sxPowerbuildingSupport.week)>=2)||
    (e.sxPrimarySubstitution?.cycleId===c.created&&Number(e.sxPrimarySubstitution.week)>=2))))return null;
  const validSet=z=>z?.done===true&&/^(?:Working Set|Backdown Set|B)$/i.test(z.type||'Working Set')&&Number.isFinite(Number(z.weight))&&Number(z.weight)>0&&Number.isInteger(Number(z.reps))&&Number(z.reps)>0;
  const candidates=saved.filter(s=>s.id!=null&&Date.parse(s.date)>=Date.parse(c.created)&&
    !(s.exercises||[]).some(e=>e.ascensionLink||e.sxPowerbuildingSupport||e.programmeLink||e.bodybuildingLink||
      (e.sxPrimarySubstitution&&(e.sxPrimarySubstitution.cycleId!==c.created||e.sxPrimarySubstitution.lift!=='Overhead Press'||Number(e.sxPrimarySubstitution.week)!==1))||
      (e.sxStrengthSizeCompanion&&(e.sxStrengthSizeCompanion.cycleId!==c.created||e.sxStrengthSizeCompanion.lift!=='Overhead Press'||Number(e.sxStrengthSizeCompanion.week)!==1)))&&
    (s.exercises||[]).some(e=>e.name==='Smith Machine Shoulder Press'&&(e.sets||[]).filter(validSet).length>=3))
    .map(s=>({sessionId:String(s.id),name:String(s.name||'Smith Machine Shoulder Press'),date:s.date}));
  return {candidates};
 }
 function previewWeekTwoAlignment(state,sessionId,storage=global.localStorage){
  const eligible=weekTwoAlignment(state,storage);
  if(!eligible)return {valid:false,message:'This calendar cannot be safely aligned. Finish any active draft and review cycle history.'};
  const chosen=sessionId?eligible.candidates.find(s=>s.sessionId===String(sessionId)):null;
  if(sessionId&&!chosen)return {valid:false,message:'Choose an eligible saved Smith press workout or align Week 2 without attribution.'};
  const c=state.cycle,transition={...(c.compoundTransition||{}),version:1,lift:'Overhead Press',startWeek:2,days:5,priorSupportCompletedThrough:1,calendarAlignment:'athlete-confirmed'};
  if(chosen)transition.weekOneExtension={sessionId:chosen.sessionId,week:1,day:5,lift:'Overhead Press',exercise:'Smith Machine Shoulder Press'};
  const next={...state,cycle:{...c,exercises:[...LIFTS],weeks:{...c.weeks,'Overhead Press':2},currentWeek:2,compoundTransition:transition}};
  const scratch={getItem:k=>k===key?JSON.stringify(next):storage.getItem(k)};
  const layout=global.SXAscensionAdaptive?.schedule(null,scratch);
  if(!layout?.valid||layout.slots.length!==5||layout.slots.some(s=>s.week!==2)||layout.slots[0]?.lift!=='Back Squat'||layout.slots[3]?.lift!=='Overhead Press'||layout.slots[4]?.kind!=='support')return {valid:false,message:'Unable to verify the five-day Week 2 schedule.'};
  return {valid:true,state:next,extension:transition.weekOneExtension||null};
 }
 function applyWeekTwoAlignment(sessionId,storage=global.localStorage){
  try{const state=JSON.parse(storage.getItem(key)||'null'),preview=previewWeekTwoAlignment(state,sessionId,storage);
   if(preview.valid)storage.setItem(key,JSON.stringify(preview.state));return preview;
  }catch(_){return {valid:false,message:'Unable to save calendar alignment. No workout history was changed.'};}
 }
 function reconcileSubstitutedDays(state,storage=global.localStorage){
  const c=state?.cycle;if(!c?.created)return state;
  const days=substitutedDays(state,storage),weeks={...(c.weeks||{})};
  let changed=false;
  for(const lift of c.exercises||[]){
   let w=Math.max(1,Number(weeks[lift]||c.currentWeek)||1);
   while(w<6&&days.some(d=>d.lift===lift&&d.week===w)){w++;changed=true;}
   if(w!==Number(weeks[lift]||c.currentWeek||1))weeks[lift]=w;
  }
  const prior=JSON.stringify(c.substitutedDays||[]);
  if(!changed&&prior===JSON.stringify(days))return state;
  return {...state,cycle:{...c,weeks,substitutedDays:days}};
 }
 function reconcileSavedSpartanSessions(state,storage=global.localStorage){
  const cycle=state?.cycle;
  if(!cycle?.created||!Array.isArray(state.logs))return state;
  const start=Date.parse(cycle.created);
  if(!Number.isFinite(start))return state;
  const allowed=new Set((Array.isArray(cycle.exercises)?cycle.exercises:LIFTS).filter(x=>LIFTS.includes(x)));
  const saved=sessions(storage);
  if(!saved.length)return reconcileCompletedWeeks(state);
  const logs=state.logs.slice();
  let changed=false;
  for(const session of saved.slice().reverse()){
   if(!Array.isArray(session?.exercises)||session.id==null)continue;
   const date=Date.parse(session.date||'');
   if(!Number.isFinite(date)||date<start)continue;
   for(const exercise of session.exercises){
    const link=exercise?.ascensionLink;
    if(!link||link.cycleId!==cycle.created||link.lift!==exercise.name||!allowed.has(link.lift))continue;
    const week=Number(link.week);
    if(!Number.isInteger(week)||week<1||week>PLAN.length)continue;
    if(week<liftStartWeek(cycle,link.lift))continue;
    const plan=planFor(cycle,link.lift)[week-1],required=plan.deload?3:1+plan.backSets;
    const prescribed=Array.isArray(link.plannedSets)?link.plannedSets:[];
    const completed=(Array.isArray(exercise.sets)?exercise.sets:[]).filter(x=>
     ['Working Set','Backdown Set','B'].includes(x?.type));
    if(prescribed.length!==required||completed.length!==required||
     completed.some((set,i)=>set.done!==true||
      !Number.isFinite(Number(set.weight))||Number(set.weight)<=0||
      !Number.isInteger(Number(set.reps))||
      Number(set.reps)<(plan.deload?5:i===0?plan.topReps:plan.backReps)||
      !Number.isFinite(Number(prescribed[i]?.weight))||Number(prescribed[i].weight)<=0||
      !Number.isFinite(Number(prescribed[i]?.reps))||
      Number(set.weight)+0.01<Number(prescribed[i].weight)||
      Number(set.reps)<Number(prescribed[i].reps)))continue;
    const isThisLog=log=>log?.lift===link.lift&&Number(log.week)===week&&
     (log.cycleId===cycle.created||
      (!log.cycleId&&Number.isFinite(Date.parse(log.date||''))&&Date.parse(log.date)>=start));
    if(logs.some(log=>isThisLog(log)&&log.setsComplete===true))continue;
    const sets=completed.map((set,i)=>({
     label:plan.deload?'Deload '+(i+1):i===0?'Top set':'Back-off '+i,
     weight:Number(set.weight),reps:Number(set.reps),
     rpe:set.rpe==null||set.rpe===''?null:Number(set.rpe),done:true
    }));
    const scores=sets.map(x=>x.rpe).filter(x=>x!==null&&Number.isFinite(x));
    const avgRpe=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null;
    const existingIndex=logs.findIndex(isThisLog);
    const prior=existingIndex<0?null:logs[existingIndex];
    const recovered={...prior,id:prior?.id??(Number.isFinite(Number(session.id))?Number(session.id):date),
     date:session.date,source:'SpartanX',sourceSessionId:String(session.id),
     cycleId:cycle.created,lift:link.lift,week,sets,topWeight:sets[0].weight,
     topReps:sets[0].reps,volume:sets.reduce((sum,x)=>sum+x.weight*x.reps,0),
     notes:prior?.notes||'Recovered from completed SpartanX workout',
     avgRpe,success:avgRpe===null||avgRpe<=plan.rpe,setsComplete:true};
    if(existingIndex>=0)logs[existingIndex]=recovered;
    else logs.push(recovered);
    changed=true;
   }
  }
  return reconcileSubstitutedDays(reconcileCompletedWeeks(changed?{...state,logs}:state),storage);
 }
 function read(storage=global.localStorage){
  try{
   const state=JSON.parse(storage.getItem(key)||'null');
   if(!state?.cycle?.created||!Array.isArray(state.logs)||!state.profile?.max)return null;
   if(!Number.isFinite(Date.parse(state.cycle.created)))return null;
   const reconciled=reconcileSavedSpartanSessions(state,storage);
   if(reconciled!==state)try{storage.setItem(key,JSON.stringify(reconciled))}catch(_){}
   return reconciled;
  }catch(_){return null}
 }
 function activeLogs(state){
  const id=state?.cycle?.created,start=Date.parse(id||'');
  return (state?.logs||[]).filter(x=>x?.cycleId?
   x.cycleId===id:Number.isFinite(Date.parse(x?.date||''))&&
   Number.isFinite(start)&&Date.parse(x.date)>=start);
 }
 function sessions(storage){
  try{
   const raw=storage.getItem('spartx_db');
   if(!raw||raw.length>8000000)return [];
   const saved=JSON.parse(raw);
   return Array.isArray(saved?.sessions)?saved.sessions:[];
  }catch(_){return []}
 }
 // Warm-ups track the actual (including recovery-adjusted) working weight.
 // Four low-rep ramps for volume/deload; an extra submaximal single bridges
 // large jumps in the heavy weeks. All rounding is in the athlete's units.
 const WARMUP_VERSION=425;
 function bridgeSingle(lift,week,top,last,step){
  if(!LIFTS.includes(lift)||week<4||week>5||!(top>0)||!(step>0)||!(last>0))return null;
  const gap=top-last;
  if(gap<Math.max(3*step,top*.13))return null;
  const ratio=(lift==='Bench Press'||lift==='Overhead Press') ? .93 : .915;
  const next=Math.min(round(top*ratio,step),top-step);
  return next>last&&next<top?{weight:next,reps:1}:null;
 }
 function warmupPlan(lift,week,top,step=2.5,oneRM=null){
  if(!LIFTS.includes(lift)||!Number.isInteger(week)||week<1||week>6||!Number.isFinite(top)||top<=0||!Number.isFinite(step)||step<=0)return [];
  // A first loaded set at ~37.5% of the athlete's actual 1RM is a coaching
  // starting point, NOT a minimum that may override a light working set.
  // No separate empty-bar/movement pattern set is added.
  const max=Number(oneRM),known=Number.isFinite(max)&&max>0;
  const ratios=week===6?[.42,.58,.70,.82]:[.43,.61,.72,.82];
  const floor=known&&week!==6?Math.min(top*.60,max*.375):0;
  const start=Math.max(top*ratios[0],floor);
  // Spread the remaining warm-ups across the available interval. Keep
  // the heavier phase bridge and the lower-stress deload calculation.
  const fractions=[0,.30,.50,.70];
  const result=[];
  ratios.forEach((ratio,i)=>{
   const desired=known&&week!==6?Math.max(top*ratio,start+(top-start)*fractions[i]):top*ratio;
   const weight=Math.min(round(desired,step),top-step);
   if(weight>0&&weight<top&&weight>(result.at(-1)?.weight||0))result.push({weight,reps:[5,3,2,1][i]});
  });
  const bridge=bridgeSingle(lift,week,top,result.at(-1)?.weight,step);
  if(bridge)result.push(bridge);
  return result;
 }
 // Upgrade only an ACTIVE linked draft, adding one bridge single before the
 // first working set. Preserve every existing set object and any entered data.
 // Never add a warm-up after working sets have started or to a historical edit.
 function upgradeActiveWarmups(exercise,cycleId,step=2.5,oneRM=null){
  const link=exercise?.ascensionLink,sets=exercise?.sets;
  if(!cycleId||link?.cycleId!==cycleId||link.lift!==exercise.name||
   Number(link.warmupVersion)>=WARMUP_VERSION||!Array.isArray(sets))return false;
  const warm=s=>/^(?:W|Warm[ -]?up)$/i.test(String(s?.type||''));
  const index=sets.findIndex(s=>!warm(s));
  if(index<1||sets.slice(index).some(s=>warm(s)||s?.done===true||s?.rpe!=null&&s.rpe!==''))return false;
  const first=sets[index],last=sets[index-1];
  if(!['Working Set','Backdown Set','B'].includes(first.type))return false;
  // Preserve a deliberately customised warm-up sequence; only bridge an
  // ascending existing ramp, never delete or overwrite any earlier row.
  const prefix=sets.slice(0,index);
  if(prefix.some((s,i)=>!Number.isFinite(Number(s.weight))||Number(s.weight)<=0||
   i>0&&Number(s.weight)<=Number(prefix[i-1].weight)))return false;
  // Only replace an untouched, precisely recognised previous-version
  // prescription. Completed, manually modified, or partial warm-ups stay
  // intact. The original bridge migration can still append a missing single.
  const untouched=prefix.every(s=>s.done===false&&(s.rpe==null||s.rpe===''));
  const week=Number(link.week),top=Number(first.weight);
  if(untouched&&Number(link.warmupVersion)===424&&Number(oneRM)>0){
   const old=warmupPlan(link.lift,week,top,step);
   const matches=old.length===prefix.length&&old.every((s,i)=>s.weight===Number(prefix[i].weight)&&s.reps===Number(prefix[i].reps));
   if(matches){
    const next=warmupPlan(link.lift,week,top,step,oneRM);
    if(next.length!==old.length||next.some((s,i)=>s.weight!==old[i]?.weight||s.reps!==old[i]?.reps)){
     sets.splice(0,index,...next.map(s=>({weight:String(s.weight),reps:String(s.reps),rpe:'',type:'Warm-up',done:false})));
     link.warmupVersion=WARMUP_VERSION;return true;
    }
    return false;
   }
  }
  const next=bridgeSingle(link.lift,week,top,Number(last.weight),step);
  if(!next)return false;
  sets.splice(index,0,{weight:String(next.weight),reps:'1',rpe:'',type:'Warm-up',done:false});
  link.warmupVersion=WARMUP_VERSION;
  return true;
 }
 function build(state,lift,storage=global.localStorage){
  const c=state?.cycle,p=state?.profile;
  if(!c?.created||!p||!LIFTS.includes(lift))return null;
  const lifts=Array.isArray(c.exercises)?c.exercises.filter(x=>LIFTS.includes(x)):LIFTS;
  if(!lifts.includes(lift))return null;
  const week=Math.min(6,Math.max(1,Number(c.weeks?.[lift]||c.currentWeek||1)));
  const template=planFor(c,lift),basePlan=template[week-1],step=Number(p.rounding)||2.5;
  if(week<liftStartWeek(c,lift))return null;
  const plan=basePlan;
  const approved=Number(c.trainingMaxes?.[lift]);
  const tm=round(approved>0?approved:(Number(p.max[lift])||0)*(Number(p.tmPct)||95)/100,step);
  if(!(tm>0))return null;
  const topNormal=round(tm*plan.topPct/100,step);
  const backNormal=plan.backPct===null?null:round(tm*plan.backPct/100,step);
  const safe=global.SXAscensionLoadGuard?.reconcile({
   lift,week,trainingMax:tm,rounding:step,plan:template,
   cycleId:c.created,logs:activeLogs(state),sessions:sessions(storage)
  });
  const top=safe?.topLoad??topNormal,back=safe?.backLoad??backNormal;
  const warmupSets=warmupPlan(lift,week,top,step,Number(p.max[lift]));
  const sets=plan.deload?Array.from({length:3},()=>({weight:top,reps:plan.topReps})):
   [{weight:top,reps:plan.topReps},...Array.from({length:plan.backSets},()=>
    ({weight:back,reps:plan.backReps}))];
  const liftTitle=({'Back Squat':'Squats','Bench Press':'Bench Press',
   'Deadlift':'Deadlifts','Overhead Press':'Overhead Press'})[lift]||lift;
  const cycleTitle=String(c.title||c.name||'').trim().slice(0,75)||liftTitle+' (current week)';
  return {source:'AscensionX',cycleId:c.created,cycleTitle,exercise:lift,
   week,weekLabel:plan.name,tm,targetRpe:plan.rpe,warmupSets,sets,warmupVersion:WARMUP_VERSION,warmupStep:step,warmupOneRM:Number(p.max[lift])||null,
   recoveryBridge:safe?.adjusted?{
    fromWeek:safe.sourceWeek,previousTop:safe.sourceTop,
    nominalTop:safe.nominalTop,adjustedTop:top
   }:null};
 }
 global.SXAscensionPrescription=Object.freeze({PLAN,LIFTS,planFor,liftStartWeek,WARMUP_VERSION,warmupPlan,upgradeActiveWarmups,read,build,reconcileCompletedWeeks,reconcileSavedSpartanSessions,substitutedDays,reconcileSubstitutedDays,weekOneExtensionCandidates,previewWeekOneExtension,applyWeekOneExtension,weekTwoAlignment,previewWeekTwoAlignment,applyWeekTwoAlignment});
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/ascension/cycle-intelligence.js */
if(!window.SXAscensionCycleIntelligence){
/* Spartan Intelligence · AscensionX cycle check-in and approved next-cycle accessory dose.
 * Pure evaluation. Current workouts / historical logs are never rewritten.
 * Conservative coaching heuristics; no claim of a validated personal SFR score.
 */
(function(root){
 'use strict';
 const VERSION='1.0.0',KEY='sx_ascension_cycle_intelligence_v1';
 const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const finite=x=>Number.isFinite(Number(x))?Number(x):null;
 const effort=x=>x!==null&&x!==undefined&&x!==''&&finite(x)>=6&&finite(x)<=10?Number(x):null;
 const between=(n,min,max)=>Math.max(min,Math.min(max,n));
 const shortName=name=>String(name||'').slice(0,100);
 const parseJSON=(storage,key,fallback)=>{try{
  const raw=storage?.getItem?.(key);
  return raw&&raw.length<1000000?JSON.parse(raw):fallback;
 }catch(_){return fallback}};
 const cycleLogs=(cycle,logs)=>{
  const start=Date.parse(cycle?.created||'');
  return (Array.isArray(logs)?logs:[]).filter(log=>log?.cycleId?
   log.cycleId===cycle?.created:Number.isFinite(start)&&
   (Date.parse(log?.date||'')||0)>=start);
 };
 function latest(logs,lift,week){
  return logs.filter(x=>x?.lift===lift&&Number(x.week)===week)
   .sort((a,b)=>(Date.parse(b.date||'')||0)-(Date.parse(a.date||'')||0))[0]||null;
 }
 function mainWeeks(cycle,logs,plan){
  const lifts=(Array.isArray(cycle?.exercises)?cycle.exercises:[]).filter(x=>typeof x==='string');
  const matched=cycleLogs(cycle,logs);
  const weeks=Array.from({length:6},(_,index)=>{
   const week=index+1;
   const matches=lifts.map(lift=>{
    const record=latest(matched,lift,week);
    const rpe=effort(record?.sets?.[0]?.rpe)??effort(record?.avgRpe);
    const target=Number(plan?.[index]?.rpe)||8;
    return {lift,done:record?.setsComplete===true,logged:!!record,
     high:rpe!==null&&(rpe>=9.5||rpe>target+.75),
     rpe,plannedRpe:target};
   });
   return {week,done:matches.filter(x=>x.done).length,total:lifts.length,
    high:matches.filter(x=>x.high).length,
    logged:matches.filter(x=>x.logged).length,
    rpeKnown:matches.filter(x=>x.rpe!==null).length};
  });
  const assessed=weeks.slice(0,5);
  return {weeks,lifts:lifts.length,completed:assessed.reduce((a,w)=>a+w.done,0),
   possible:5*lifts.length,highEffort:assessed.reduce((a,w)=>a+w.high,0),
   rpeKnown:assessed.reduce((a,w)=>a+w.rpeKnown,0)};
 }
 function accessoryLogs(cycleId,sessions){
  const grouped=new Map();
  if(!cycleId)return grouped;
  for(const session of (Array.isArray(sessions)?sessions:[]).slice(-1500)){
   const timestamp=Date.parse(session?.date||session?.savedAt||'');
   const date=Number.isFinite(timestamp)?new Date(timestamp).toISOString().slice(0,10):null;
   if(!date)continue;
   const exercises=Array.isArray(session?.exercises)?session.exercises:[];
   const linkedSession=exercises.some(e=>e.ascensionLink?.cycleId===cycleId);
   for(const ex of exercises){
    const link=ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport;
    const direct=link?.cycleId===cycleId;
    const contextual=!link&&!ex.ascensionLink&&linkedSession&&!['Back Squat','Bench Press','Deadlift','Overhead Press'].includes(ex.name);
    if((!direct&&!contextual)||!ex?.name)continue;
    const sets=(Array.isArray(ex.sets)?ex.sets:[]).filter(s=>
     s?.done===true&&!/^(w|warm.?up|cardio)$/i.test(String(s.type||''))&&
     Number(s.reps)>0&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0);
    if(!sets.length)continue;
    const rpes=sets.map(s=>effort(s.rpe)).filter(x=>x!==null);
    // Advice needs every completed set's RPE: missing effort is not a low RPE.
    const avg=rpes.length===sets.length?rpes.reduce((a,b)=>a+b,0)/rpes.length:null;
    const key=norm(ex.name);
    if(!key)continue;
    const prior=grouped.get(key)||{name:shortName(ex.name),records:[]};
    const id=String(session?.id??date)+'|'+date;
    const best=sets.reduce((a,b)=>!a||Number(b.weight)>Number(a.weight)||(Number(b.weight)===Number(a.weight)&&Number(b.reps)>Number(a.reps))?b:a,null);
    prior.records.push({id,date,sets:sets.length,avgRpe:avg,contextual,weight:Number(best.weight),bestReps:Number(best.reps),
     reps:sets.reduce((a,x)=>a+Number(x.reps),0)/sets.length});
    grouped.set(key,prior);
   }
  }
  return grouped;
 }
 function accessorySuggestions(cycleId,sessions){
  const grouped=accessoryLogs(cycleId,sessions),proposals=[];
  for(const [key,data] of grouped){
   const unique=[...new Map(data.records.map(x=>[x.id,x])).values()]
    .sort((a,b)=>a.date.localeCompare(b.date)).slice(-5);
   const valid=unique.filter(x=>x.avgRpe!==null&&!x.contextual);
   if(valid.length<3)continue;
   const last=valid.slice(-3);
   // Only consistent, comparable signals trigger a dose proposal:
   // all three sessions clearly high effort, at least three working sets.
   const overworked=last.every(r=>r.avgRpe>=9)&&last.every(r=>r.sets>=3);
   if(!overworked)continue;
   proposals.push({key,name:data.name,delta:-1,confidence:'cautious',
    sessions:last.length,reason:'High RPE in 3 logged sessions; consider one fewer working set.',
    note:'Not proof that volume caused fatigue. Review technique, sleep and performance.'});
  }
  return proposals.slice(0,6);
 }
 // Athlete-reported limitations are observations, not inferred diagnoses.
 // One conservative technique replacement per lift; no extra working sets.
 const TECHNIQUE={
  'Back Squat':[
   ['out-of-hole','Out of the hole','Pause Squat','Pause at consistent depth; drive hips and chest together.'],
   ['hips-first','Hips rise before chest','Tempo Squat','Controlled descent and coordinated ascent; maintain quad tension.'],
   ['midrange','Stalls above parallel','Pause Squat','Maintain position through the ascent.'],
   ['bracing','Bracing or torso position','Tempo Squat','Reset brace before each rep.'],
   ['depth','Inconsistent depth or knee tracking','Pause Squat','Use consistent depth and controlled knee tracking.']],
  'Bench Press':[
   ['off-chest','Off the chest','Paused Bench Press','Maintain tension through a controlled pause.'],
   ['midrange','Mid-range stall','Paused Bench Press','Practise a consistent touch point and press path.'],
   ['lockout','Lockout','Close-Grip Bench Press','Use a comfortable narrower grip and controlled elbow extension.'],
   ['bar-path','Bar path or touch point','Paused Bench Press','Practise a repeatable touch point.'],
   ['stability','Upper-back tightness or leg drive','Paused Bench Press','Maintain a stable setup and continuous leg drive.']],
  'Deadlift':[
   ['off-floor','Breaking from the floor','Paused Deadlift','Pause just off the floor while maintaining tension.'],
   ['below-knee','Below the knee','Paused Deadlift','Pause below the knee with the bar close.'],
   ['above-knee','Above the knee or lockout','Tempo Deadlift','Maintain position and finish with controlled hip extension.'],
   ['grip','Grip gives way',null,'Practise secure grip on existing sets; no extra pulling volume.'],
   ['position','Bracing, hips rising or bar drift','Paused Deadlift','Take slack out and maintain the brace and bar position.']],
  'Overhead Press':[
   ['start','Breaking from shoulders','Paused Overhead Press','Pause at the start and press without leg drive.'],
   ['midrange','Mid-range or bar path','Paused Overhead Press','Keep a consistent press path and brace.'],
   ['lockout','Lockout or stability','Paused Overhead Press','Finish under control without leaning back.']]
 };
 function normaliseAssessment(raw,lifts){
  const out={};
  for(const lift of lifts||[]){
   if(!TECHNIQUE[lift])continue;
   const selected=Array.isArray(raw?.[lift])?raw[lift]:[];
   const ids=[...new Set(selected.filter(id=>id==='none'||id==='unsure'||TECHNIQUE[lift].some(x=>x[0]===id)))];
   out[lift]=ids.includes('none')?['none']:ids.includes('unsure')?['unsure']:ids.slice(0,3);
  }
  return out;
 }
 function techniqueChoice(lift,assessment,recovery='normal',week=1){
  const ids=normaliseAssessment(assessment,[lift])[lift]||[];
  const matches=TECHNIQUE[lift]?.filter(x=>ids.includes(x[0]))||[];
  if(!matches.length)return null;
  const choice=matches.find(x=>x[2])||matches[0];
  let selected=choice,unilateral=false;
  const w=Number(week),loading=w>=1&&w<=3&&recovery!=='limited';
  // Rotate deliberately around the diagnosed limitation, not simply to make
  // workouts different. A single bench/deadlift priority stays consistent;
  // multiple distinct selected priorities may alternate compatible variants.
  if(loading&&choice[2]){
   if(lift==='Back Squat'){
    const ids=new Set(matches.map(x=>x[0]));
    if(w===2){
     selected=choice[2]==='Tempo Squat'?
      ['position','Position under load','Pause Squat','Pause at depth; maintain knee and torso position before driving up.']:
      ['position','Controlled descent','Tempo Squat','Control the descent and maintain the brace and quad tension.'];
    }else if(w===3&&['hips-first','out-of-hole','midrange','depth'].some(id=>ids.has(id))){
     selected=['unilateral','Unilateral strength and control','Bulgarian Split Squat','Perform 8 controlled reps per side, matching depth and control; let the weaker side set the load.'];
     unilateral=true;
    }
   }else{
    const distinct=matches.filter((x,i,a)=>x[2]&&a.findIndex(y=>y[2]===x[2])===i);
    if(distinct.length>1)selected=distinct[(w-1)%distinct.length];
   }
  }
  const name=selected[2],working=!!name&&recovery!=='limited';
  return {name,labels:matches.map(x=>x[1]),cue:selected[3],working,unilateral,
   sets:2,reps:unilateral?8:3,tmPercent:unilateral?null:lift==='Deadlift'?40:50,targetRpe:loading?[7,7.5,8][w-1]:6,
   replacement:lift==='Back Squat'?'Leg Extension or Bulgarian Split Squat':lift==='Bench Press'?'Chest press assistance':lift==='Deadlift'?'Seated Leg Curl':'Lateral Raise'};
 }
 // An already-created successor may be assessed without creating another
 // cycle, changing its training max or modifying any saved workout.
 function unstartedCycle(state,storage=root.localStorage){
  const c=state?.cycle,start=Date.parse(c?.created||'');
  if(!Number.isFinite(start)||!Array.isArray(c.exercises)||!c.exercises.length||state.draft)return false;
  if(Number(c.currentWeek||1)!==1||c.exercises.some(l=>Number(c.weeks?.[l]||1)!==1))return false;
  if(cycleLogs(c,state.logs).length)return false;
  try{
   const draft=JSON.parse(storage.getItem('spartx_draft_v1')||'null');
   if(draft?.sessionActive||draft?.editingSessionId!=null)return false;
   const history=JSON.parse(storage.getItem('spartx_db')||'{}');
   if((history.sessions||[]).some(s=>(s.exercises||[]).some(e=>[e.ascensionLink,e.sxPowerbuildingSupport,e.sxStrengthSizeCompanion].some(link=>link?.cycleId===c.created))))return false;
  }catch(_){return false}
  return true;
 }
 // A successor is reviewed against its predecessor, never against empty Week 1.
 function predecessor(state){
  const c=state?.cycle,stop=Date.parse(c?.created||'');
  if(!Number.isFinite(stop))return null;
  const logs=(state.logs||[]).filter(l=>l?.cycleId!==c.created&&Date.parse(l?.date||'')<stop);
  let id=c.previousCycleId||c.optimisation?.previousCycleId;
  if(!id){
   const candidates=[...new Set(logs.filter(l=>l.cycleId&&Number(l.week)===6&&l.setsComplete===true).map(l=>l.cycleId))].filter(x=>Number.isFinite(Date.parse(x))&&Date.parse(x)<stop).sort().reverse();
   id=candidates.find(x=>c.exercises.every(lift=>logs.some(l=>l.cycleId===x&&l.lift===lift&&Number(l.week)===6&&l.setsComplete===true)));
  }
  if(!id||!Number.isFinite(Date.parse(id))||Date.parse(id)>=stop)return null;
  // Untagged logs must fall inside the preceding cycle interval.
  const matching=logs.filter(l=>l.cycleId?l.cycleId===id:Date.parse(l.date||'')>=Date.parse(id));
  return {cycle:{created:id,exercises:c.exercises.slice()},logs:matching};
 }
 function previousTrainingMax(state,prior,lift,sessions){
  if(!prior)return null;
  const stored=Number(state.cycle.optimisation?.baselineTrainingMaxes?.[lift]);
  if(state.cycle.optimisation?.previousCycleId===prior.cycle.created&&stored>0&&Number.isFinite(stored))return stored;
  const evidence=[];
  for(const s of sessions||[])for(const ex of s.exercises||[]){
   const link=ex.ascensionLink;
   if(link?.cycleId!==prior.cycle.created||link.lift!==lift||ex.name!==lift)continue;
   const value=Number(link.importedTm);
   if(value>0&&Number.isFinite(value))evidence.push({value,date:Date.parse(s.date||'')||0,week:Number(link.week)||0});
  }
  for(const log of prior.logs||[]){
   const value=Number(log.trainingMax??log.importedTm);
   if(log.lift===lift&&value>0&&Number.isFinite(value))evidence.push({value,date:Date.parse(log.date||'')||0,week:Number(log.week)||0});
  }
  evidence.sort((a,b)=>b.week-a.week||b.date-a.date);
  return evidence[0]?.value??null;
 }
 function tmDecision({current,baseline,item,choices,step,previousApproval}){
  const round=n=>Math.round(n/step)*step;
  const base=baseline??current;
  const options=choices.map(x=>({value:round(base+x.delta),label:x.label,delta:x.delta})).filter(x=>x.value>0);
  if(!options.some(x=>x.value===current))options.push({value:current,label:'Retain current TM',delta:current-base});
  const recommended=options.find(x=>x.delta===(item.delta===null?choices.find(x=>x.delta<0)?.delta:item.delta))?.value??current;
  // Absolute values prevent a second increase when the same review is reopened.
  const selected=options.some(x=>x.value===previousApproval)?previousApproval:baseline===null?current:recommended;
  return {base,baseline,options,selected,recommended};
 }
 function needsSuccessorReview(state,storage=root.localStorage){
  const c=state?.cycle;
  return (!c?.optimisation||c.optimisation.reviewVersion!==2)&&unstartedCycle(state,storage)&&
   (!!c.previousCycleId||(state.logs||[]).some(log=>Number(log?.week)===6&&log?.setsComplete===true&&
    (log.cycleId?log.cycleId!==c.created:Date.parse(log.date||'')<Date.parse(c.created))));
 }
 function approvedTechnique(cycleId,lift,storage=root.localStorage,week=1){
  let cycle;try{cycle=JSON.parse(storage.getItem('ascensionx_strength_v1')||'null')?.cycle}catch(_){return null}
  if(cycle?.created!==cycleId||!cycle.optimisation)return null;
  return techniqueChoice(lift,cycle.optimisation.stickingPoints,cycle.optimisation.recovery,week);
 }
 function strengthDevelopment(cycle,logs){
  const matched=cycleLogs(cycle,logs);
  return (cycle?.exercises||[]).map(lift=>{
   const rows=Array.from({length:5},(_,i)=>{
    const log=latest(matched,lift,i+1),w=Number(log?.topWeight),r=Number(log?.topReps);
    return log?.setsComplete===true&&w>0&&Number.isFinite(w)&&Number.isInteger(r)&&r>=1&&r<=10?
     {week:i+1,weight:w,reps:r,estimate:w*(r===1?1:1+r/30)}:null;
   }).filter(Boolean);
   return {lift,first:rows[0]||null,last:rows.at(-1)||null,observations:rows.length};
  });
 }
 function assistancePerformance(cycleId,sessions){
  return [...accessoryLogs(cycleId,sessions).values()].map(x=>{
   const rows=[...new Map(x.records.map(r=>[r.id,r])).values()].sort((a,b)=>a.date.localeCompare(b.date));
   const known=rows.filter(r=>r.avgRpe!==null);
   return {name:x.name,sessions:rows.length,sets:rows.reduce((n,r)=>n+r.sets,0),avgRpe:known.length?known.reduce((n,r)=>n+r.avgRpe,0)/known.length:null,first:rows[0],last:rows.at(-1),contextual:rows.some(r=>r.contextual)};
  });
 }
 function evaluate(cycle,logs,spartanSessions,plan){
  const weekly=mainWeeks(cycle,logs,plan);
  const suggestions=accessorySuggestions(cycle?.created,spartanSessions);
  return {version:VERSION,cycleId:cycle?.created||null,readOnly:true,
   weekly,suggestions,strength:strengthDevelopment(cycle,logs),assistance:assistancePerformance(cycle?.created,spartanSessions),
   summary:weekly.possible?
    weekly.completed+'/'+weekly.possible+' loading sessions complete · '+
    weekly.highEffort+' high-effort flags':'No active main-lift sessions',
   note:weekly.rpeKnown<weekly.completed?'Some completed sessions have no valid RPE.':'RPE is a subjective effort indicator, not a full recovery assessment.'};
 }
 function approvedFor(cycleId,storage=root.localStorage){
  if(!cycleId||typeof cycleId!=='string')return {};
  const state=parseJSON(storage,KEY,{});
  const row=state?.[cycleId];
  if(!row||row.version!==VERSION||!row.adjustments||typeof row.adjustments!=='object')return {};
  return row.adjustments;
 }
 function adjustment(cycleId,exerciseName,storage=root.localStorage){
  const key=norm(exerciseName);
  const delta=approvedFor(cycleId,storage)[key];
  return delta===-1||delta===1?delta:0;
 }
 function saveApproved(newCycleId,previousCycleId,approved=[],storage=root.localStorage){
  if(typeof newCycleId!=='string'||!Number.isFinite(Date.parse(newCycleId))||
    typeof previousCycleId!=='string')return false;
  const existing=parseJSON(storage,KEY,{});
  const state=existing&&typeof existing==='object'&&!Array.isArray(existing)?existing:{};
  const adjustments={};
  for(const item of (Array.isArray(approved)?approved:[]).slice(0,6)){
   const key=norm(item?.name);
   if(key&&key.length<=100&&(item.delta===-1||item.delta===1))adjustments[key]=item.delta;
  }
  state[newCycleId]={version:VERSION,previousCycleId,approvedAt:new Date().toISOString(),adjustments};
  const entries=Object.keys(state).sort();
  while(entries.length>25)delete state[entries.shift()];
  try{storage.setItem(KEY,JSON.stringify(state));return true}catch(_){return false}
 }
 root.SXAscensionCycleIntelligence=Object.freeze({
  VERSION,KEY,TECHNIQUE,normaliseAssessment,techniqueChoice,predecessor,previousTrainingMax,tmDecision,unstartedCycle,needsSuccessorReview,approvedTechnique,strengthDevelopment,assistancePerformance,mainWeeks,accessoryLogs,accessorySuggestions,evaluate,approvedFor,adjustment,saveApproved
 });
 if(typeof module!=='undefined'&&module.exports)module.exports=root.SXAscensionCycleIntelligence;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/ascension/adaptive-programming.js */
if(!window.SXAscensionAdaptive){
/* AscensionX Adaptive Programming — performance-led loading
 * Six-week, cycle-scoped supporting programme. Main lift prescriptions are never changed.
 * Deterministic training-dose heuristics, not medical recovery predictions.
 */
(function(global){
 'use strict';
 const KEY='sx_ascension_adaptive_v1',CYCLE_KEY='ascensionx_strength_v1';
 const LIFTS=['Back Squat','Bench Press','Deadlift','Overhead Press'];
 const DAYS={3:['MON','WED','SAT'],4:['MON','TUE','THU','SAT'],5:['MON','TUE','THU','SAT','SUN']};
 const LIB={
  'Back Squat':[
   {name:'Leg Extension',sets:4,min:10,max:15,rir:3,rest:90,muscles:'quadriceps',cost:1},
   {name:'Seated Leg Curl',sets:4,min:10,max:15,rir:3,rest:90,muscles:'hamstrings',cost:1},
   {name:'45° Back Extension',sets:4,min:10,max:15,rir:2,rest:90,muscles:'glutes and spinal erectors',cost:1,cue:'Controlled hip hinge and neutral spine; avoid hyperextension.'},
   {name:'Standing Calf Raise',sets:4,min:10,max:20,rir:3,rest:75,muscles:'calves',cost:1},
   {name:'Pallof Press',sets:4,min:10,max:15,rir:3,rest:75,muscles:'trunk',cost:1}
  ],
  'Bench Press':[
   {name:'Iso-Lateral Row',sets:4,min:8,max:12,rir:3,rest:120,muscles:'upper back',cost:1},
   {name:'Triceps Pushdown (Bar)',sets:4,min:10,max:15,rir:3,rest:75,muscles:'triceps',cost:1},
   {name:'Hanging Knee Raise',sets:4,min:10,max:15,rir:2,rest:90,muscles:'abdominals and hip flexors',cost:1,cue:'Lift the pelvis without swinging.'},
   {name:'Rear Delt Reverse Fly',sets:4,min:12,max:20,rir:3,rest:75,muscles:'shoulder stabilisers',cost:1},
   {name:'Lat Pulldown',sets:4,min:8,max:12,rir:3,rest:105,muscles:'lats',cost:1}
  ],
  'Deadlift':[
   {name:'Lat Pulldown',sets:4,min:8,max:12,rir:3,rest:105,muscles:'lats',cost:1},
   {name:'Romanian Deadlift',sets:3,min:8,max:8,rir:3,rest:150,muscles:'hamstrings and glutes',cost:2,cue:'A controlled hinge directly after deadlifts. Stop at target RPE 7; reduce weight if needed.'},
   {name:'Seated Leg Curl',sets:4,min:10,max:15,rir:3,rest:90,muscles:'hamstrings',cost:1},
   {name:'Pallof Press',sets:4,min:10,max:15,rir:3,rest:75,muscles:'trunk',cost:1},
   {name:'Seated Calf Raise',sets:4,min:12,max:20,rir:3,rest:75,muscles:'calves',cost:1}
  ],
  'Overhead Press':[
   {name:'Dumbbell Row',sets:4,min:8,max:12,rir:3,rest:105,muscles:'upper back',cost:1},
   {name:'Lateral Raise',sets:4,min:12,max:20,rir:3,rest:75,muscles:'delts',cost:1},
   {name:'Triceps Pushdown (Bar)',sets:4,min:10,max:15,rir:3,rest:75,muscles:'triceps',cost:1},
   {name:'Dumbbell Curl',sets:4,min:10,max:15,rir:3,rest:75,muscles:'biceps',cost:1}
  ]
 };
 // Coach-prescribed accessories are reserved before optional movements fill a day.
 const PINNED={'Back Squat':'45° Back Extension','Bench Press':'Hanging Knee Raise'};
 const FOURTH={
  strength:[
   {name:'Machine Chest Press',sets:4,min:8,max:12,rir:3,rest:105,muscles:'chest',cost:1},
   {name:'Iso-Lateral Row',sets:4,min:8,max:12,rir:3,rest:105,muscles:'upper back',cost:1},
   {name:'Lateral Raise',sets:4,min:12,max:20,rir:3,rest:75,muscles:'delts',cost:1},
   {name:'Dumbbell Curl',sets:4,min:10,max:15,rir:3,rest:75,muscles:'biceps',cost:1}
  ],
  balanced:[
   {name:'Machine Chest Press',sets:4,min:8,max:12,rir:2,rest:105,muscles:'chest',cost:1},
   {name:'Iso-Lateral Row',sets:4,min:8,max:12,rir:2,rest:105,muscles:'upper back',cost:1},
   {name:'Lateral Raise',sets:4,min:12,max:20,rir:2,rest:75,muscles:'delts',cost:1},
   {name:'Dumbbell Curl',sets:4,min:10,max:15,rir:2,rest:75,muscles:'biceps',cost:1}
  ],
  hypertrophy:[
   {name:'Machine Chest Press',sets:4,min:8,max:12,rir:2,rest:105,muscles:'chest',cost:1},
   {name:'Seated Cable Row',sets:4,min:10,max:15,rir:2,rest:105,muscles:'upper back',cost:1},
   {name:'Lateral Raise',sets:4,min:12,max:20,rir:2,rest:75,muscles:'delts',cost:1},
   {name:'Dumbbell Curl',sets:4,min:10,max:15,rir:2,rest:75,muscles:'biceps',cost:1}
  ]
 };
 // A different priority must change the actual exercise prescription,
 // not merely the select label or RIR text. These are conservative, editable
 // starting choices; the shared Spartan Intelligence policy doses working sets.
 const LOOKUP=[...Object.values(LIB).flat(),...Object.values(FOURTH).flat()];
 const ADDITIONAL={
  // Technical bench volume for Upper Assistance: separate from the
  // AscensionX main-lift top-set/back-down prescription.
  'Bench Press':{name:'Bench Press',sets:3,min:8,max:10,rir:3,rest:150,
   muscles:'chest and triceps',cost:1,
   cue:'Controlled, repeatable bench technique. No maximal or grinding reps; leave at least three reps in reserve.'},
  'Incline Dumbbell Press':{name:'Incline Dumbbell Press',sets:4,min:8,max:12,rir:3,rest:120,muscles:'chest',cost:1},
  'Leg Press':{name:'Leg Press',sets:4,min:10,max:15,rir:3,rest:120,muscles:'quadriceps',cost:2},
  'Hack Squat':{name:'Hack Squat',sets:3,min:8,max:10,rir:2,rest:150,muscles:'quadriceps and glutes',cost:2,
   cue:'Controlled deep knee bend with a stable torso; use the machine range that feels comfortable.'},
  'Hammer Curl':{name:'Hammer Curl',sets:3,min:10,max:15,rir:3,rest:75,muscles:'brachialis, biceps and forearms',cost:1},
  'Lying Leg Curl':{name:'Lying Leg Curl',sets:3,min:10,max:15,rir:3,rest:90,muscles:'hamstrings',cost:1},
  'Neutral-Grip Lat Pulldown':{name:'Neutral-Grip Lat Pulldown',sets:3,min:8,max:12,rir:3,rest:105,muscles:'lats and elbow flexors',cost:1},
  'Chest-Supported Row':{name:'Chest-Supported Row',sets:3,min:8,max:12,rir:3,rest:105,muscles:'upper back',cost:1},
  'Smith Machine Shoulder Press':{name:'Smith Machine Shoulder Press',sets:3,min:8,max:12,rir:3,rest:120,muscles:'delts and triceps',cost:2},
  'Cable Curl':{name:'Cable Curl',sets:4,min:10,max:15,rir:3,rest:75,muscles:'biceps',cost:1},
  'Cable Crossover':{name:'Cable Crossover',sets:2,min:12,max:15,rir:4,rest:75,muscles:'chest',cost:1,cue:'Use light controlled resistance in a comfortable pain-free range. Skip or substitute if shoulder symptoms occur.'},
  'Bulgarian Split Squat':{name:'Bulgarian Split Squat',sets:3,min:8,max:10,rir:3,rest:120,
   muscles:'quadriceps and glutes',cost:2,
   cue:'Controlled unilateral knee-dominant work for quad and hip development. Each side counts as one set.'},
  'Cable Crunch':{name:'Cable Crunch',sets:3,min:12,max:15,rir:3,rest:75,
   muscles:'abdominals',cost:1,cue:'Direct trunk training without hanging from an irritated shoulder.'},
  'Pause Squat':{name:'Pause Squat',sets:3,min:4,max:4,rir:4,rest:180,
   muscles:'quadriceps, glutes and trunk',cost:2,
   cue:'Submaximal, controlled pause squat for technique. Do not treat these as competition top sets.'}
 };
 const itemFor=name=>{
  const found=LOOKUP.find(x=>x.name===name)||ADDITIONAL[name];
  if(!found)throw Error('Missing adaptive assistance specification: '+name);
  return {...found};
 };
 const pickItems=names=>names.map(itemFor);
 const FOCUS_LIFTS={
  // Strength: modest support for the main lifts. Deadlift-day exercise order
  // is handled separately by its dedicated adaptive prescription.
  strength:{
   'Back Squat':['Leg Extension','Seated Leg Curl','45° Back Extension','Standing Calf Raise','Pallof Press'],
   'Bench Press':['Iso-Lateral Row','Machine Chest Press','Triceps Pushdown (Bar)','Rear Delt Reverse Fly'],
   'Deadlift':['Lat Pulldown','Seated Leg Curl','Pallof Press','Seated Calf Raise'],
   'Overhead Press':['Dumbbell Row','Lateral Raise','Triceps Pushdown (Bar)','Dumbbell Curl']
  },
  balanced:{
   'Back Squat':['Seated Leg Curl','Leg Extension','Standing Calf Raise','Pallof Press'],
   'Bench Press':['Iso-Lateral Row','Incline Dumbbell Press','Triceps Pushdown (Bar)','Rear Delt Reverse Fly'],
   'Deadlift':['Seated Leg Curl','Lat Pulldown','Pallof Press','Seated Calf Raise'],
   'Overhead Press':['Dumbbell Row','Lateral Raise','Dumbbell Curl','Triceps Pushdown (Bar)']
  },
  hypertrophy:{
   'Back Squat':['Leg Extension','Seated Leg Curl','Standing Calf Raise','Pallof Press'],
   'Bench Press':['Machine Chest Press','Seated Cable Row','Rear Delt Reverse Fly','Triceps Pushdown (Bar)'],
   'Deadlift':['Seated Leg Curl','Rear Delt Reverse Fly','Lat Pulldown','Seated Calf Raise'],
   'Overhead Press':['Lateral Raise','Dumbbell Row','Triceps Pushdown (Bar)','Dumbbell Curl']
  }
 };
 const SUPPORT_ROLES={
  // Explicit Upper, Lower and Balanced templates are selected by the
  // coverage/recovery planner, never by a fixed Day 4 index.
  strength:{
   upper:['Bench Press','Iso-Lateral Row','Lateral Raise','Triceps Pushdown (Bar)','Dumbbell Curl'],
   lower:['Leg Extension','Seated Leg Curl','Seated Calf Raise','Pallof Press'],
   balanced:['Rear Delt Reverse Fly','Seated Leg Curl','Seated Calf Raise','Pallof Press'],
   recovery:['Rear Delt Reverse Fly','Seated Calf Raise','Pallof Press']
  },
  balanced:{
   upper:['Bench Press','Iso-Lateral Row','Rear Delt Reverse Fly','Triceps Pushdown (Bar)','Dumbbell Curl'],
   lower:['Leg Extension','Seated Leg Curl','Seated Calf Raise','Pallof Press'],
   balanced:['Rear Delt Reverse Fly','Seated Leg Curl','Seated Calf Raise','Pallof Press'],
   recovery:['Rear Delt Reverse Fly','Seated Calf Raise','Pallof Press']
  },
  hypertrophy:{
   upper:['Bench Press','Seated Cable Row','Lateral Raise','Triceps Pushdown (Bar)','Dumbbell Curl'],
   lower:['Leg Extension','Seated Leg Curl','Seated Calf Raise','Pallof Press'],
   balanced:['Rear Delt Reverse Fly','Seated Leg Curl','Seated Calf Raise','Pallof Press'],
   recovery:['Rear Delt Reverse Fly','Seated Calf Raise','Pallof Press']
  }
 };
 const FOCUS_EXPLANATIONS={
  strength:'Prioritises specific squat, bench and deadlift performance; assistance is deliberately restrained.',
  balanced:'Balances strength practice with upper-body and lower-body hypertrophy at recoverable volume.',
  hypertrophy:'Prioritises additional muscle stimulus through lower-fatigue accessories while main strength work stays fixed.'
 };
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 function activeCycle(storage=global.localStorage){
  try{
   const x=JSON.parse(storage.getItem(CYCLE_KEY)||'null'),c=x?.cycle;
   if(!c||typeof c.created!=='string'||!Number.isFinite(Date.parse(c.created)))return null;
   const lifts=(Array.isArray(c.exercises)?c.exercises:[]).filter(l=>LIFTS.includes(l));
   return lifts.length?{id:c.created,lifts,weeks:c.weeks||{},currentWeek:c.currentWeek||1,logs:x.logs||[],corePolicyVersion:c.corePolicyVersion||null,compoundTransition:c.compoundTransition||null,compoundReconfiguration:c.compoundReconfiguration||null}:null;
  }catch(_){return null}
 }
 function read(id,storage=global.localStorage){
  const initial={cycleId:id||null,enabled:false,focus:'strength',days:4};
  if(!id)return initial;
  try{
   const raw=storage.getItem(KEY);
   if(!raw||raw.length>30000)return initial;
   const p=JSON.parse(raw)?.[id]||{};
   return {cycleId:id,enabled:p.enabled===true,
    focus:['strength','balanced','hypertrophy'].includes(p.focus)?p.focus:'strength',
    days:activeCycle(storage)?.id===id&&activeCycle(storage)?.compoundReconfiguration?.version===1&&(!p.scheduleChange||p.scheduleChange.effectiveWeek<activeCycle(storage).compoundReconfiguration.effectiveWeek)?activeCycle(storage).compoundReconfiguration.days:p.scheduleChange?.version===1&&[3,4,5].includes(Number(p.days))?Number(p.days):activeCycle(storage)?.id===id&&activeCycle(storage)?.compoundTransition?.version===1?5:[3,4,5].includes(Number(p.days))?Number(p.days):4,
    ...(p.scheduleChange?.version===1?{scheduleChange:p.scheduleChange}:{})};
  }catch(_){return initial}
 }
 // A transition is stored in the cycle itself, atomically with the lift list
 // and week pointers. The preview never writes to athlete storage.
 const fiveDaySBD=(c,prefs)=>prefs.days===5&&c?.compoundReconfiguration?.version===1&&c?.lifts?.join('|')==='Back Squat|Bench Press|Deadlift';
 const transitionDays=(c,prefs)=>fiveDaySBD(c,prefs)?['MON','TUE','WED','FRI','SAT']:c?.compoundTransition?.version===1&&prefs.days===5?['MON','TUE','WED','THU','SAT']:(DAYS[prefs.days]||[]);
 function previewAddOHP(state,storage=global.localStorage){
  const c=state?.cycle,old=activeCycle(storage);
  const fail=message=>({valid:false,message});
  if(!c?.created||old?.id!==c.created||old.lifts.join('|')!=='Back Squat|Bench Press|Deadlift'||c.compoundTransition)return fail('Requires an active three-lift SBD cycle.');
  const prefs=read(c.created,storage);
  if(!prefs.enabled||prefs.days!==4)return fail('Requires the original four-day adaptive programme.');
  if(state.draft)return fail('Finish or discard the active AscensionX workout first.');
  try{const draft=JSON.parse(storage.getItem('spartx_draft_v1')||'null');if(draft?.sessionActive)return fail('Finish or discard the active SpartanX workout first.');}catch(_){return fail('Cannot verify workout draft state.');}
  const weeks=old.lifts.map(l=>weekFor(old,l)),week=weeks[0];
  if(week<2||week>5||!weeks.every(w=>w===week))return fail('All three lifts must be at the same next working week (Week 2–5).');
  const prior=week-1,logs=Array.isArray(state.logs)?state.logs:[];
  const linked=l=>l.cycleId===c.created||(!l.cycleId&&Date.parse(l.date)>=Date.parse(c.created));
  if(!old.lifts.every(lift=>logs.some(l=>linked(l)&&l.lift===lift&&Number(l.week)===prior&&l.setsComplete===true)))return fail('Previous primary workouts must be completed.');
  if(logs.some(l=>linked(l)&&(l.lift==='Overhead Press'||Number(l.week)>=week)))return fail('The next week has already started or OHP has prior cycle history.');
  const expected=supportExercises(old,prefs,3,prior,storage);
  if(!expected.length||!completedSupportDay(old,'SAT',prior,expected,storage))return fail('The previous support session must be completed and linked to the original cycle.');
  const max=Number(state.profile?.max?.['Overhead Press']);
  if(!Number.isFinite(max)||max<=0)return fail('Enter a valid OHP 1RM first.');
  const next={...c,exercises:[...old.lifts,'Overhead Press'],weeks:{...c.weeks,'Overhead Press':week},currentWeek:week,
   compoundTransition:{version:1,lift:'Overhead Press',startWeek:week,days:5,priorSupportCompletedThrough:prior}};
  // Retain original cycle ID, all training maxes, optimization and logs.
  const draftState={...state,cycle:next};
  const scratch={getItem:key=>key===CYCLE_KEY?JSON.stringify(draftState):key===KEY?JSON.stringify({[c.created]:{...prefs,days:5}}):storage.getItem(key)};
  const layout=schedule(null,scratch),P=global.SXAscensionPrescription;
  if(!layout.valid||!P?.build)return fail('Unable to create a verified five-day preview.');
  const prescriptions=Object.fromEntries(next.exercises.map(lift=>[lift,P.build(draftState,lift,scratch)]));
  if(Object.values(prescriptions).some(x=>!x))return fail('Unable to resolve all four prescriptions.');
  for(const lift of old.lifts){const before=P.build(state,lift,storage);if(JSON.stringify(before)!==JSON.stringify(prescriptions[lift]))return fail('Existing primary prescription would change.');}
  const support=layout.slots.find(slot=>slot.kind==='support');
  const squat=support?.exercises.some(e=>/^(?:Pause Squat|Back Squat|Tempo Squat)$/.test(e.name));
  const bench=support?.exercises.some(e=>/^(?:Bench Press|Close-Grip Bench Press|Paused Bench Press)$/.test(e.name));
  if(!squat||!bench)return fail('CORE recovery review cannot preserve both secondary exposures. Review the next week before adding OHP.');
  return {valid:true,week,cycle:next,layout,prescriptions,message:'Five-day transition at Week '+week+' · existing main prescriptions unchanged · OHP introductory loading · secondary squat and bench retained.'};
 }
 // General active-cycle compound change. A verified boundary is the first
 // safe release; midweek transitions and re-entry with prior lift history
 // require a separate transition planner. No completed records are rewritten.
 function previewCompoundChange(state,chosen,storage=global.localStorage){
  const c=state?.cycle,old=activeCycle(storage),fail=message=>({valid:false,message});
  if(!c?.created||old?.id!==c.created||!Array.isArray(chosen)||!chosen.length||chosen.some(l=>!LIFTS.includes(l))||new Set(chosen).size!==chosen.length)return fail('Select valid compounds.');
  const lifts=LIFTS.filter(l=>chosen.includes(l)),prefs=read(c.created,storage),P=global.SXAscensionPrescription;
  if(!prefs.enabled||!P?.build)return fail('Enable adaptive programming to safely rebalance an active cycle.');
  if(lifts.join('|')===old.lifts.join('|'))return fail('No compound changes selected.');
  if(state.draft)return fail('Finish the active workout before changing compounds.');
  let sessions;try{
   if(JSON.parse(storage.getItem('spartx_draft_v1')||'null')?.sessionActive)return fail('Finish the active workout before changing compounds.');
   sessions=JSON.parse(storage.getItem('spartx_db')||'{}').sessions||[];
  }catch(_){return fail('Unable to verify workout history.');}
  const weeks=old.lifts.map(l=>weekFor(old,l)),week=weeks[0],logs=state.logs||[],linked=z=>z.cycleId===c.created||(!z.cycleId&&Date.parse(z.date)>=Date.parse(c.created));
  if(week>=6||!weeks.every(w=>w===week)||pendingSupportDay(old,storage))return fail('Finish this training week, including assistance, before changing compounds.');
  if(logs.some(z=>linked(z)&&Number(z.week)>=week)||sessions.some(s=>(s.exercises||[]).some(e=>[e.ascensionLink,e.sxPrimarySubstitution,e.sxPowerbuildingSupport,e.sxStrengthSizeCompanion].some(z=>z?.cycleId===c.created&&Number(z.week)>=week))))return fail('The current week already contains completed training. Change compounds at the next verified boundary.');
  const substitutes=P.substitutedDays?.(state,storage)||[];
  if(week>1&&!old.lifts.every(l=>week-1<P.liftStartWeek(c,l)||logs.some(z=>linked(z)&&z.lift===l&&Number(z.week)===week-1&&z.setsComplete===true)||substitutes.some(z=>z.lift===l&&z.week===week-1)))return fail('Previous primary training must be complete.');
  const added=lifts.filter(l=>!old.lifts.includes(l)),removed=old.lifts.filter(l=>!lifts.includes(l));
  if(added.some(l=>!(Number(state.profile?.max?.[l])>0)))return fail('Enter a valid 1RM for each added compound.');
  if(added.some(l=>logs.some(z=>linked(z)&&z.lift===l)||c.compoundReconfiguration?.retired?.includes(l)||c.compoundTransition?.lift===l))return fail('Reintroducing a previously trained compound requires a next-cycle review.');
  const days=Math.max(prefs.days,lifts.length),joins={...(c.compoundJoins||{})};
  for(const l of added)joins[l]=week;
  const next={...c,exercises:lifts,weeks:{...c.weeks,...Object.fromEntries(added.map(l=>[l,week]))},currentWeek:week,compoundJoins:joins,
   compoundReconfiguration:{version:1,effectiveWeek:week,days,retired:[...new Set([...(c.compoundReconfiguration?.retired||[]),...removed])],added,removed}};
  const proposed={...state,cycle:next};
  const scratch={getItem:k=>k===CYCLE_KEY?JSON.stringify(proposed):storage.getItem(k)};
  const layout=schedule(null,scratch);
  if(!layout.valid||layout.slots.length!==days||layout.slots.some(s=>s.week!==week))return fail('Unable to verify revised training schedule.');
  for(const l of lifts){
   const after=P.build(proposed,l,scratch);
   if(!after||old.lifts.includes(l)&&JSON.stringify(P.build(state,l,storage))!==JSON.stringify(after))return fail('Retained primary prescription would change.');
  }
  return {valid:true,week,cycle:next,layout,message:'Rebalance from Week '+week+' · '+days+' training days · '+(added.length?'Add '+added.join(', ')+' · ':'')+(removed.length?'Remove '+removed.join(', ')+' · ':'')+'retained primary progression and completed history unchanged.'};
 }
 // A day-count change takes effect only at a verified week boundary.
 // Preview the actual adaptive planner against isolated storage first.
 function previewDayCountChange(days,storage=global.localStorage){
  const c=activeCycle(storage),prefs=c&&read(c.id,storage),fail=message=>({valid:false,message});
  days=Number(days);
  if(!c||!prefs.enabled||!DAYS[days]||days<c.lifts.length||days===prefs.days)return fail('Choose a different day count that accommodates every selected primary lift.');
  let state,all;
  try{state=JSON.parse(storage.getItem(CYCLE_KEY)||'null');all=JSON.parse(storage.getItem(KEY)||'{}');
   if(state?.draft||JSON.parse(storage.getItem('spartx_draft_v1')||'null')?.sessionActive)return fail('Finish the active workout before changing training days.');
  }catch(_){return fail('Unable to verify the saved programme.');}
  const weeks=c.lifts.map(l=>weekFor(c,l)),week=weeks[0];
  if(week>=6||!weeks.every(w=>w===week)||pendingSupportDay(c,storage))return fail('Finish this training week, including its support sessions, before changing training days.');
  const linked=z=>z.cycleId===c.id||(!z.cycleId&&Date.parse(z.date)>=Date.parse(c.id));
  if((c.logs||[]).some(z=>linked(z)&&Number(z.week)>=week))return fail('This training week has already started.');
  const P=global.SXAscensionPrescription;
  if(week>1&&!c.lifts.every(l=>week-1<(P?.liftStartWeek?.(state.cycle,l)||1)||(c.logs||[]).some(z=>linked(z)&&z.lift===l&&Number(z.week)===week-1&&z.setsComplete===true)||P?.substitutedDays?.(state,storage)?.some(z=>z.lift===l&&z.week===week-1)))return fail('Previous primary training must be complete.');
  try{const sessions=JSON.parse(storage.getItem('spartx_db')||'{}').sessions||[];
   if(sessions.some(s=>(s.exercises||[]).some(e=>[e.ascensionLink,e.sxPrimarySubstitution,e.sxPowerbuildingSupport,e.sxStrengthSizeCompanion].some(z=>z?.cycleId===c.id&&Number(z.week)>=week))))return fail('This training week already contains a saved session.');
  }catch(_){return fail('Unable to verify saved training.');}
  const change={version:1,effectiveWeek:week,previousDays:prefs.days};
  const next={...all,[c.id]:{...prefs,days,scheduleChange:change}};
  const scratch={getItem:k=>k===KEY?JSON.stringify(next):storage.getItem(k)};
  const layout=schedule(null,scratch);
  if(!layout.valid||layout.slots.length!==days||!P?.build)return fail('Unable to validate the revised training layout.');
  for(const lift of c.lifts)if(JSON.stringify(P.build(state,lift,storage))!==JSON.stringify(P.build(state,lift,scratch)))return fail('Existing primary prescription would change.');
  return {valid:true,week,layout,preferences:next,message:'Rebalance from Week '+week+' · '+days+' days · existing primary progression and completed history retained.'};
 }
 function applyDayCountChange(days,storage=global.localStorage){
  const result=previewDayCountChange(days,storage);
  if(result.valid)try{storage.setItem(KEY,JSON.stringify(result.preferences));}catch(_){return {valid:false,message:'Unable to save revised schedule.'};}
  return result;
 }
 function enabled(id,storage=global.localStorage){
  const c=id||activeCycle(storage)?.id;
  return !!c&&read(c,storage).enabled;
 }
 function save(update,storage=global.localStorage){
  const c=activeCycle(storage);if(!c)return null;
  let all={};
  try{const raw=storage.getItem(KEY);if(raw&&raw.length<30000){const x=JSON.parse(raw);if(x&&typeof x==='object'&&!Array.isArray(x))all=x}}catch(_){}
  const old=read(c.id,storage);
  all[c.id]={enabled:update.enabled===undefined?old.enabled:update.enabled===true,
   focus:['strength','balanced','hypertrophy'].includes(update.focus)?update.focus:old.focus,
   days:[3,4,5].includes(Number(update.days))?Number(update.days):old.days,
   ...(old.scheduleChange?{scheduleChange:old.scheduleChange}:{})};
  const keys=Object.keys(all);while(keys.length>25)delete all[keys.shift()];
  storage.setItem(KEY,JSON.stringify(all));
  return read(c.id,storage);
 }
 // All saved workout history is eligible, not only the current cycle or a
 // particular slice of the session array. Exact exercise/equipment identity
 // matters; competition bench is never a secondary-bench loading reference.
 const EQUIPMENT_KEY='sx_ascension_equipment_v1';
 function equipmentRules(storage=global.localStorage){
  try{const rules=JSON.parse(storage.getItem(EQUIPMENT_KEY)||'{}');return rules&&typeof rules==='object'&&!Array.isArray(rules)?rules:{}}catch(_){return {}}
 }
 function setEquipment(name,rule,storage=global.localStorage){
  const key=norm(name);if(!key)throw Error('Exercise required');
  const rules=equipmentRules(storage);
  if(rule==null){delete rules[key]}else{
   const step=Number(rule.step),offset=Number(rule.offset??0);
   if(!Number.isFinite(step)||step<=0||step>100||!Number.isFinite(offset)||offset<0||offset>=step)throw Error('Invalid increment or offset');
   rules[key]={step,offset,equipmentId:String(rule.equipmentId||'')};
  }
  storage.setItem(EQUIPMENT_KEY,JSON.stringify(rules));return rules[key]||null;
 }
 function exerciseHistory(name,cycleId,week,storage, equipmentId='',allowTechnique=false){
  try{
   const sessions=JSON.parse(storage.getItem('spartx_db')||'{}')?.sessions;
   if(!Array.isArray(sessions))return [];
   const records=[];
   for(const session of sessions){
    const when=Date.parse(session?.date);
    if(!Number.isFinite(when))continue;
    const setsByEquipment=new Map();
    for(const exercise of Array.isArray(session.exercises)?session.exercises:[]){
     if(norm(exercise?.name)!==norm(name))continue;
     const link=exercise.sxStrengthSizeCompanion||exercise.sxPowerbuildingSupport;
     const parent=(session.exercises||[]).find(e=>e.ascensionLink)?.ascensionLink;
     if(link?.deloadSupport||Number(link?.week)===6||Number(parent?.week)===6||Number(session.cycleWeek)===4||[5,8].includes(Number(exercise.bodybuildingLink?.week??session.bodybuildingLink?.week))||/\b(?:deload|recovery week)\b/i.test(String(exercise.notes||'').replace(/Week 6 uses light technique work/gi,'')))continue;
     if(!allowTechnique&&(link?.weakPointTechnique||global.SXAdaptiveSetGuidance?.recoveryExercise(exercise,session)))continue;
     if(cycleId&&link?.cycleId===cycleId&&Number(link.week)>=week)continue;
     if(['Bench Press','Back Squat'].includes(name)&&(!link||exercise.ascensionLink))continue;
     const equipment=String(exercise.equipmentId||'');
     if(equipmentId&&equipment!==equipmentId)continue;
     const sets=(Array.isArray(exercise.sets)?exercise.sets:[]).filter(s=>s?.done===true&&
      !/^(?:w\d*|warm[ -]?up(?: set)?|failure(?: set)?|f)$/i.test(String(s.type||''))&&
      Number.isFinite(Number(s.weight))&&Number(s.weight)>0&&
      Number.isInteger(Number(s.reps))&&Number(s.reps)>0);
     if(sets.length)setsByEquipment.set(equipment,[...(setsByEquipment.get(equipment)||[]),...sets]);
    }
    for(const [equipment,sets] of setsByEquipment)records.push({when,sets,equipment});
   }
   records.sort((a,b)=>b.when-a.when);
   if(!records.length)return [];
   // Do not blend distinct known machines, even when their exercise names match.
   const chosen=equipmentId||records[0].equipment;
   return records.filter(r=>r.equipment===chosen);
  }catch(_){return []}
 }
 function recommend(ex,cycleId,week,storage=global.localStorage){
  const min=Number(ex.min),max=Number(ex.max),count=Number(ex.sets)||3;
  const target=clamp(Number(ex.targetRpe)||(10-Number(ex.rir||3)),6,9);
  const rule=equipmentRules(storage)[norm(ex.name)];
  const history=exerciseHistory(ex.name,cycleId,week,storage,String(ex.equipmentId||rule?.equipmentId||''));
  const manual=(reason,evidence=null)=>({targetReps:min,suggestedKg:null,reason,confidence:'low',evidence});
  if(!history.length)return manual('No comparable completed weighted sets. Choose starting weight, or progress bodyweight repetitions, and log actual RPE.');
  const records=history.slice(0,5),last=records[0];
  // Repeated working load, with the final/lowest rep set as conservative anchor.
  const weights=last.sets.map(s=>Number(s.weight)),base=Math.min(...weights);
  const comparable=last.sets.filter(s=>Number(s.weight)===base);
  const full=comparable.length>=count,same=weights.every(w=>w===base);
  const validRpe=s=>s.rpe!==''&&s.rpe!=null&&Number.isFinite(Number(s.rpe))&&Number(s.rpe)>=6&&Number(s.rpe)<=10;
  const known=comparable.every(validRpe),low=Math.min(...comparable.map(s=>Number(s.reps)));
  const effort=known?Math.max(...comparable.map(s=>Number(s.rpe))):null;
  const observed=[...new Set(history.flatMap(r=>r.sets.map(s=>Number(s.weight))))].sort((a,b)=>a-b);
  // An observed weight is known to have been used, but its spacing is not
  // assumed to be the machine increment. Never extrapolate an unconfirmed ladder.
  const resolved=global.SXAdaptiveSetGuidance?.loadRule?.(ex.name,{...ex,equipmentId:String(ex.equipmentId||rule?.equipmentId||last.equipment||'')},storage);
  const explicit=Number(global.SXAdaptiveSetGuidance?.loadRule?resolved?.step:ex.incrementKg||rule?.step),offset=Number(resolved?.offset??rule?.offset??0);
  const confirmed=Number.isFinite(explicit)&&explicit>0&&explicit<=100&&offset>=0&&offset<explicit;
  const round=n=>Math.round(n*10000)/10000;
  const previousLoad=confirmed?round(offset+(Math.ceil((base-offset)/explicit-1e-8)-1)*explicit):observed.filter(w=>w<base).at(-1);
  const nextLoad=confirmed?round(offset+(Math.floor((base-offset)/explicit+1e-8)+1)*explicit):observed.find(w=>w>base);
  const equipmentSource=confirmed?'confirmed increment '+explicit+' kg':'previously logged loads only';
  const evidence={sessions:records.length,totalSessions:history.length,sets:comparable.length,previousKg:base,previousReps:low,previousRpe:effort,date:new Date(last.when).toISOString(),equipmentSource};
  const continuous=global.SXAdaptiveSetGuidance;
  // Ordinary assistance progresses throughout the loading phase. Fixed TM
  // work and recovery retain their own original prescription.
  if(continuous&&week<6&&!ex.tmPercent&&!ex.fixedDeadliftRdl&&!ex.weakPointTechnique&&!ex.deloadSupport&&
     !/^(?:bench press|pause squat|paused squat|tempo squat|paused deadlift|tempo deadlift|paused bench press|close-grip bench press|paused overhead press)$/i.test(ex.name)){
   const next=continuous.sessionLoad(ex.name,last.sets,{min,max,target,count,late:week>=4,step:confirmed?explicit:0,offset:confirmed?offset:0});
   if(next)return {suggestedKg:next.weight,targetReps:clamp(next.reps,min,max),confidence:'moderate',
    evidence:{...evidence,previousKg:next.previousKg,previousReps:next.reps,previousRpe:next.rpe,sets:next.sets},
    reason:next.increased?'Earned increase from last loading session.':next.increaseSuggested?'Progression earned: choose the next available equipment weight if technique and RPE permit.':'Retain latest successful working load; reassess RPE.'};
   if(known&&(effort>=9.5||low<min))return manual('No successful working load at the prescribed effort. Review load and recovery before progressing.',evidence);
  }
  const prefix='Last comparable performance: '+comparable.length+' × '+base+' kg × '+low+' reps'+(known?' (highest RPE '+effort+')':' (RPE incomplete)')+'. ';
  const out=(kg,reps,reason)=>({suggestedKg:kg,targetReps:clamp(Math.floor(reps),min,max),reason:prefix+reason,confidence:known&&full&&same?'moderate':'low',evidence});
  const down=reason=>Number.isFinite(previousLoad)&&previousLoad>0&&previousLoad>=base*.8?
   out(previousLoad,min,reason+' Reduce to the next confirmed or observed lower load; reassess RPE.'):
   {...manual(prefix+reason+' Select a lower available weight; no suitable lower load is verified.',evidence)};
  // When the athlete moves up within a session, retain the successful new
  // working-load reference instead of averaging it back down to the first set.
  // A high-effort or missed-rep set is not evidence of consolidation.
  const latest=last.sets.at(-1),newKg=Number(latest?.weight);
  const newSets=last.sets.filter(s=>Number(s.weight)===newKg);
  if(!same&&newKg>base&&newSets.length&&newSets.every(s=>validRpe(s)&&Number(s.reps)>=min&&Number(s.rpe)<=Math.min(8.5,target+1.5))){
   const newReps=Math.min(...newSets.map(s=>Number(s.reps)));
   const newRpe=Math.max(...newSets.map(s=>Number(s.rpe)));
   return {suggestedKg:newKg,targetReps:clamp(newReps,min,max),reason:'Athlete-selected '+newKg+' kg achieved '+newReps+' reps at RPE '+newRpe+'. Consolidate at this load until effort improves; no additional increase advised.',confidence:'low',evidence:{...evidence,previousKg:newKg,previousReps:newReps,previousRpe:newRpe,sets:newSets.length}};
  }
  // A rep at the same weight is a rough RIR-based estimate, not a measured RPE.
  // Never convert machine performance into a barbell 1RM.
  if(known&&(effort>=9.5||low<min))return down('Previous effort was too high or minimum reps were missed.');
  if(!known){
   if(low<min)return down('Minimum reps were missed, and RPE is missing.');
   return out(base,low,'Hold established load; no increase without complete RPE.');
  }
  // Above-target but controlled completed reps are a consolidation target,
  // not a reason to automatically lower the load or repetition target.
  if(known&&effort>target&&effort<=8.5&&low>=min)return out(base,low,'Consolidate this weight and repetition target until RPE is at or below '+target+'. No further increase advised.');
  const achievable=low+Math.floor(target-effort);
  if(achievable<min)return down('Estimated reps at the target RPE fall below the prescribed range.');
  if(!same||!full)return out(base,Math.min(low,achievable),'Mixed-load or incomplete exposure; no automatic increase.');
  const earned=week<=3&&records.length>=2&&records.slice(0,2).every(r=>r.sets.length>=count&&
   r.sets.every(s=>Number(s.weight)===base&&Number(s.reps)>=max&&validRpe(s)&&Number(s.rpe)<=target-1));
  if(earned&&Number.isFinite(nextLoad)&&nextLoad>base&&nextLoad<=base*1.10){
   // Conservative estimate of reps at the new load; cap the assumed rep
   // capacity to limit extrapolation at high-rep machine exercises.
   const capacity=base*(1+Math.min(20,low+10-effort)/30);
   const atNew=Math.floor(30*(capacity/nextLoad-1)-(10-target));
   if(atNew>=min)return out(nextLoad,Math.min(max,atNew),'Two full controlled exposures earned an available load increase ('+equipmentSource+'). Estimated reps; adjust to target RPE.');
  }
  return out(base,achievable,earned?'Maintain the established load or select the next available gym weight if the target RPE permits; no fixed increment required.':'Retain established load and adjust reps to target effort; no blanket taper reduction.');
 }
 function latestSquatAccessoryHistory(name,storage=global.localStorage){
  return exerciseHistory(name,null,Infinity,storage)[0]||null;
 }
 function recommendSquatAccessory(item,week,storage){
  return recommend(item,activeCycle(storage)?.id,week,storage);
 }
 // Intelligent exercise selection for an already-active classic cycle:
 // preserve the quad-priority slot, but select the familiar machine using
 // actual completed exercise history. Never infer machine kg from squat max.
 function preferredQuadAccessory(storage=global.localStorage){
  const hack=latestSquatAccessoryHistory('Hack Squat',storage);
  const press=latestSquatAccessoryHistory('Leg Press',storage);
  if(!press)return 'Hack Squat';
  if(!hack)return 'Leg Press';
  return press.when>hack.when?'Leg Press':'Hack Squat';
 }
 function currentTrainingMax(lift,storage=global.localStorage){
  try{
   const x=JSON.parse(storage.getItem(CYCLE_KEY)||'null');
   if(!x?.cycle?.created||!x?.profile?.max)return null;
   const step=Number(x.profile.rounding)||2.5;
   const approved=Number(x.cycle.trainingMaxes?.[lift]);
   const oneRm=Number(x.profile.max[lift]);
   const pct=Number(x.profile.tmPct)||95;
   const tm=approved>0?approved:oneRm>0?oneRm*pct/100:0;
   return tm>0&&Number.isFinite(tm)?Math.round(tm/step)*step:null;
  }catch(_){return null}
 }
 function secondaryBenchSuggestion(week,storage=global.localStorage){
  const tm=currentTrainingMax('Bench Press',storage);
  if(!tm)return null;
  // A technique/volume prescription, not a second classic top set.
  const fraction=week<=3?.65:week===4?.60:.55;
  return Math.max(2.5,Math.round(tm*fraction/2.5)*2.5);
 }
 // Resolve the same parent training max used by the compound importer.
 function supportTrainingMax(lift,storage=global.localStorage){
  try{
   const state=JSON.parse(storage.getItem(CYCLE_KEY)||'null'),p=state?.profile,c=state?.cycle;
   if(!p||!c?.created||!LIFTS.includes(lift))return null;
   const approved=Number(c.trainingMaxes?.[lift]),step=Number(p.rounding)||2.5;
   const raw=approved>0?approved:(Number(p.max?.[lift])||0)*(Number(p.tmPct)||95)/100;
   return raw>0?Math.round(raw/step)*step:null;
  }catch(_){return null;}
 }
 // Working-week variations have their own performance history. Estimate a
 // controlled triple at the prescribed RPE from recent comparable sets;
 // never infer ability from the competition lift or use recovery exposures.
 function techniqueLoad(ex,cycleId,week,storage=global.localStorage){
  const history=exerciseHistory(ex.name,cycleId,week,storage,String(ex.equipmentId||''),true);
  const target=Number(ex.targetRpe)||6,reps=Number(ex.targetReps||ex.min)||3;
  const now=Date.now();
  for(const record of history){
   if(now-record.when>180*86400000)continue;
   const valid=record.sets.filter(s=>Number(s.reps)>=2&&Number(s.reps)<=10&&s.rpe!==null&&s.rpe!==''&&Number(s.rpe)>=6&&Number(s.rpe)<=9);
   if(!valid.length)continue;
   // Use the final valid working set; avoid one-off maximal attempts.
   const last=valid.at(-1),weight=Number(last.weight),doneReps=Number(last.reps),rpe=Number(last.rpe);
   // RIR-adjusted Epley estimate is approximate. Limit extrapolation to a
   // 5% increase over the observed load, round down, and keep the RPE ceiling.
   const capacity=weight*(1+(doneReps+10-rpe)/30);
   const estimated=capacity/(1+(reps+10-target)/30);
   const cautious=recentMainFatigue(activeCycle(storage),storage)[['Bench Press','Overhead Press'].includes(ex.sourceLift)?'upper':'lower'];
   const final=record.sets.at(-1),mixed=record.sets.some(s=>Number(s.weight)!==weight);
   // A successful ramp becomes the next starting load; do not double advance.
   // A homogeneous, fully completed low-effort exposure may earn a new increment.
   const rule=ex.unilateral?global.SXAdaptiveSetGuidance?.loadRule?.(ex.name,ex):{step:2.5,offset:0};
   const step=rule?.step||0;
   let proposed=estimated;
   if(doneReps===reps&&rpe<=target+.5&&!cautious){
    proposed=weight;
    if(step>0&&!mixed&&final===last&&valid.length>=Number(ex.sets)&&valid.every(s=>Number(s.reps)>=reps&&Number(s.rpe)<target)){
     const effort=Math.max(...valid.map(s=>Number(s.rpe)));
     proposed=global.SXAdaptiveSetGuidance?.increaseKg(ex.name,weight,reps,effort,reps,reps,target,{ceiling:weight*1.05,step})??weight;
    }
   }
   // Do not increase after a failed or unlogged final attempt.
   if(final!==last)proposed=Math.min(proposed,weight);
   const cap=weight*(cautious?1:1.05),kg=step>0?(rule?.offset||0)+Math.floor((Math.min(proposed,cap)*(cautious?.95:1)-(rule?.offset||0))/step+1e-8)*step:weight;
   if(!step&&(cautious||rpe>target+.5||doneReps<reps))return null;
   if(!(kg>0))continue;
   return {suggestedKg:kg,confidence:'moderate',evidence:{previousKg:weight,previousReps:doneReps,previousRpe:rpe,date:new Date(record.when).toISOString(),sets:valid.length},loadSource:'variation-history'};
  }
  return null;
 }
 function supportLoad(ex,tm){
  if(ex?.weakPointTechnique&&!ex?.deloadSupport&&Number(ex.suggestedKg)>0)return Number(ex.suggestedKg);
  const pct=Number(ex?.tmPercent),base=Number(tm);
  return pct>0&&base>0?Math.round(base*pct/100/2.5)*2.5:null;
 }
 function formatPrescription(ex,{showRpe=true,formatWeight=value=>Number(value)+' kg'}={}){
  const imported=Array.isArray(ex?.sets),first=imported?ex.sets[0]||{}:{},meta=ex?.sxStrengthSizeCompanion||{};
  const count=imported?ex.sets.length:Math.max(0,Number(ex?.sets)||0);
  const min=Number(meta.repsMin??ex?.min??ex?.targetReps??first.reps)||0;
  const max=Number(meta.repsMax??ex?.max??min)||min;
  const value=imported?first.weight:ex?.tmPercent?supportLoad(ex,supportTrainingMax(ex.sourceLift)):ex?.suggestedKg;
  const load=Number(value)>0?String(formatWeight(Number(value))).replace(/\s*(kg|lbs)$/i,' $1'):ex?.tmPercent?ex.tmPercent+'% TM':'choose load';
  const range=min===max?String(min):min+' - '+max;
  return String(ex?.name||'Exercise')+' · '+count+' × '+load+' - '+range+
   (showRpe?' · RPE '+(meta.targetRpe??ex?.targetRpe??(10-Number(ex?.rir||3))):'');
 }

 // Squat strength is the priority: a knee-dominant compound immediately after
 // the barbell squat, followed by rectus-femoris, posterior-chain and core work.
 // If hanging aggravates a shoulder, substitute Cable Crunch without touching the main lift.
 // During Weeks 4–5 sets/intensity taper; Week 6 technical assistance is selected separately.
 function squatAdaptivePlan(week,storage=global.localStorage){
  if(week>=6)return [];
  const quad=preferredQuadAccessory(storage);
  const selection=global.SXAscensionSelection?.squat?.(week,quad);
  const prescriptions=selection?.length?selection.map(name=>{
   const quadMachine=name==='Hack Squat'||name==='Leg Press';
   const singleLeg=name==='Bulgarian Split Squat';
   const extension=name==='Leg Extension';
   return {name,sets:3,min:quadMachine||singleLeg?8:extension||name==='Cable Crunch'?12:10,
    max:quadMachine||singleLeg?10:extension||name==='Cable Crunch'?15:12,
    targetRpe:name==='45° Back Extension'||name==='Cable Crunch'?7:
     week<=3?8:week===4?7:6.5};
  }):[
   {name:quad,sets:3,min:8,max:10,targetRpe:week<=3?8:week===4?7:6.5},
   {name:'Leg Extension',sets:3,min:12,max:15,targetRpe:week<=3?8:7},
   {name:'45° Back Extension',sets:3,min:10,max:12,targetRpe:7},
   {name:'Hanging Knee Raise',sets:3,min:10,max:15,targetRpe:7}
  ];
  return prescriptions.map(spec=>{
   const base=itemFor(spec.name);
   const item={...base,...spec,rir:10-spec.targetRpe,sourceLift:'Back Squat',week};
   const loading=recommendSquatAccessory(item,week,storage);
   // The squad-specific exercise order and three-set baseline are fixed
   // coach rules, but review the dose against the same central evidence
   // advisory used by other AscensionX support exercises.
   const V=global.SXVolumeIntelligence;
   const group=V?.classify?.(item.name);
   const prior=V?.countExposure?.([{exercises:[{name:'Back Squat',sets:3}]}]);
   const weekly=group?prior?.[group.primary]?.effective||0:0;
   const advisory=V?.recommendWorkingSets?.({
    name:item.name,goal:'powerlifting',experience:'intermediate',
    weeklyExposure:weekly,remainingSlots:2,existingSets:item.sets,
    afterHeavyLift:item.name==='45° Back Extension'
   });
   return {...item,...loading,reason:(item.name==='Hanging Knee Raise'?
    'Controlled trunk flexion, raise the pelvis without swinging. If hanging irritates a shoulder, swap for Cable Crunch. ':item.name==='Bulgarian Split Squat'?
    'Unilateral quad development without a second heavy barbell squat. ':item.name==='Cable Crunch'?
    'Trunk strength without requiring a painful overhead hang. ':'')+loading.reason+' '+
    (base.cue||'Contribute useful support volume without another heavy barbell squat.')+
    (advisory?' Spartan Intelligence: '+advisory.reason+
     ' Current cycle set allocation is a reviewable coach prescription.':'')};
  });
 }
 function dose(item,week,focus,main,cycleId,storage){
  // RDLs are a fixed Deadlift-day prescription, not a generic adaptive
  // exercise. Their sets, reps and target RPE must not drift with heuristics.
  if(item.name==='Romanian Deadlift')return null;
  // Keep useful low-fatigue accessories during heavy weeks. Week 6 is the
  // ordinary-accessory recovery week; Week 5 isn't a blanket one-set week.
  const factor=[0,1,1,1,.75,.75,0][week]||0;
  const isSupportDay=main==='Support';
  const added=focus==='hypertrophy'&&!isSupportDay&&main!=='Deadlift'?1:0;
  const V=global.SXVolumeIntelligence;
  const cycle=activeCycle(storage);
  // Main-lift exposure is an internal planning proxy, not a claim about
  // AscensionX's real prescription or the athlete's completed working sets.
  const mainProxy=V&&cycle?V.countExposure((cycle.lifts||[]).map(lift=>({
    exercises:[{name:lift,sets:3}]
  }))):null;
  const info=V?.classify?.(item.name);
  const existingWeekly=info?mainProxy?.[info.primary]?.effective||0:0;
  const advisory=V?.recommendWorkingSets?.({
    name:item.name,goal:focus==='strength'?'powerlifting':focus==='hypertrophy'?'bodybuilding':'powerbuilding',
    experience:'intermediate',weeklyExposure:existingWeekly,remainingSlots:2,
    existingSets:item.sets+added,afterHeavyLift:main==='Deadlift'||item.cost>1
  });
  // A previous arithmetic blend with the advisory often reduced three-set
  // prescriptions to two. Four is now the preferred normal-week allocation
  // for low-fatigue support; higher-axial-fatigue work stays more conservative.
  const baseline=item.cost>=2?Math.min(3,item.sets+added):Math.min(4,item.sets+added);
  // Only athlete-approved next-cycle accessory changes are applied.
  // Never edit main-lift loading, current-cycle history or taper weeks.
  const approvedDelta=week<=3&&cycleId&&activeCycle(storage)?.id===cycleId?
   global.SXAscensionCycleIntelligence?.adjustment?.(cycleId,item.name,storage)||0:0;
  const adjustedBaseline=clamp(baseline+approvedDelta,item.cost>=2?2:1,4);
  let sets=isSupportDay&&week<=3?adjustedBaseline:Math.round(adjustedBaseline*factor);
  // More demanding accessories receive a steeper taper than low-fatigue
  // rows, calves, core and isolation movements.
  if(week>=4&&item.cost>=2)sets=Math.min(sets,1);
  if(main==='Deadlift'&&week>=4)sets=Math.min(sets,2);
  if(week===6)sets=0;
  if(sets<1)return null;
  const rir=clamp(week>=4?Math.max(item.rir,3)+(item.cost>=2?1:0):Math.max(item.rir,focus==='strength'?3:2),2,4);
  const ex={...item,sets,rir,targetRpe:10-rir,sourceLift:main,week};
  const rec=recommend(ex,cycleId,week,storage);
  return {...ex,...rec,reason:rec.reason+' '+(item.cue||'Supports '+item.muscles+' without additional heavy spinal loading.')+
    (advisory?' Spartan Intelligence: '+advisory.reason+' The set allocation is a reviewable heuristic.':'')+
    (approvedDelta?' Approved next-cycle set adjustment: '+(approvedDelta>0?'+':'')+approvedDelta+'.':'')};
 }
 // Single selection function shared by draft preview and live cycle plans.
 const DELOAD_VARIANTS={
 'Bench Press':[['Paused Bench Press',4,50,'Pause on the chest and press smoothly.'],['Close-Grip Bench Press',5,50,'Use a comfortable narrower grip.']],
 'Deadlift':[['Paused Deadlift',3,45,'Pause just off the floor, maintaining the brace.'],['Romanian Deadlift',5,40,'Controlled hinge in a comfortable range.'],['Tempo Deadlift',3,40,'Control the pull and lowering.']],
 'Back Squat':[['Pause Squat',3,50,'Pause at depth; drive hips and chest together.'],['Tempo Squat',3,45,'Control the descent and maintain the brace.']],
 'Overhead Press':[['Paused Overhead Press',4,45,'Pause at the start; no leg drive.']]
 };
 function deloadSupport(lift,week,focus,cycleId,storage,requestedName=null){
  const variants=DELOAD_VARIANTS[lift]||[];
  const choice=requestedName?variants.find(v=>norm(v[0])===norm(requestedName)):
    variants[focus==='hypertrophy'&&['Bench Press','Deadlift'].includes(lift)?1:0];
  if(!choice)return [];
  const [name,reps,pct,cue]=choice,c=activeCycle(storage);
  const fatigue=c&&c.id===cycleId?recentMainFatigue(c,storage):{};
  const cautious=!!fatigue[['Bench Press','Overhead Press'].includes(lift)?'upper':'lower'];
  const tmPercent=cautious?Math.min(pct,40):pct;
  return [{name,sets:cautious?1:2,min:reps,max:reps,targetReps:reps,rir:4,targetRpe:6,
   rest:150,cost:2,tmPercent,deloadSupport:true,sourceLift:lift,week,
   reason:'Deload technique support · '+tmPercent+'% of parent lift training max · RPE 6 ceiling. '+cue+
   (cautious?' Recent high-effort flag: reduced to one easy set.':'')+
   ' Reduce or skip if recovery is poor or the movement causes pain. No load progression.'}];
 }
 function rawBaseLiftPlan(lift,week,focus,cycleId,storage=global.localStorage){
  const w=Number(week);
  if(!LIFTS.includes(lift)||!Number.isInteger(w)||w<1||w>6)return [];
  if(w===6)return deloadSupport(lift,w,focus,cycleId,storage);
  const chosen=FOCUS_LIFTS[focus]||FOCUS_LIFTS.strength;
  // A requested, fixed RDL block takes first position after the main Deadlift,
  // in every working week. Week 6 uses a separate technical recovery
  // rule. The training max for the actual session is supplied on import.
  const fixedRdl=lift==='Deadlift'&&w<6?{
   ...itemFor('Romanian Deadlift'),sets:3,min:8,max:8,rir:3,targetRpe:7,
   targetReps:8,tmPercent:45,sourceLift:lift,week:w,
   reason:'3 × 8 at target RPE 7, using 45% of the current deadlift training max. Adjust load down if RPE exceeds 7.'
  }:null;
  // Deadlift-day Adaptive Support has a fixed exercise ORDER, independent
  // of the strength/balanced/hypertrophy focus. The final two accessories
  // retain Adaptive Programming's dose and RPE recommendation rules.
  // Reserve their three-set normal-week baseline before applying taper logic.
  if(lift==='Deadlift'){
   if(!fixedRdl)return [];
   const tail=['Lat Pulldown','Seated Leg Curl'].map(name=>
    dose(itemFor(name),w,focus,lift,cycleId,storage)).filter(Boolean)
    .map(ex=>({...ex,sets:3,
     // Maintain accessory volume through loading weeks; lower effort in taper.
     targetRpe:w<=3?7:w===4?6.5:6,rir:w<=3?3:w===4?3.5:4})).map(ex=>({...ex,...recommend(ex,cycleId,w,storage)}));
   return [fixedRdl,...tail];
  }
  if(lift==='Back Squat')return squatAdaptivePlan(w,storage);
  const chosenNames=lift==='Bench Press'&&global.SXAscensionSelection?.bench?
   global.SXAscensionSelection.bench(focus,w):(lift==='Bench Press'&&focus==='strength'&&w<=3?['Iso-Lateral Row','Incline Dumbbell Press','Triceps Pushdown (Bar)','Rear Delt Reverse Fly']:(chosen[lift]||FOCUS_LIFTS.strength[lift]));
  const candidates=pickItems(chosenNames)
   .filter(item=>item.name!=='Romanian Deadlift');
  const cap=16;
  const maxExercises=4;
  const prescribed=candidates.map(item=>{
   const chest=lift==='Bench Press'&&focus==='strength'&&['Incline Dumbbell Press','Machine Chest Press'].includes(item.name);
   if(!chest)return dose(item,w,focus,lift,cycleId,storage);
   const ex=dose({...item,min:8,max:w>=3?10:12,rir:3,cue:'Direct chest development to support bench strength; use a comfortable range and do not press through shoulder pain.'},w,focus,lift,cycleId,storage);
   if(!ex)return null;
   const adjusted={...ex,sets:3,targetRpe:7,rir:3};
   return {...adjusted,...recommend(adjusted,cycleId,w,storage),reason:'Direct chest assistance for bench strength. '+recommend(adjusted,cycleId,w,storage).reason};
  }).filter(Boolean);
  const pinnedName=focus==='strength'?PINNED[lift]:null;
  const pinnedSets=prescribed.find(ex=>ex.name===pinnedName)?.sets||0;
  let count=fixedRdl?.sets||0,pinnedSelected=false;
  const selected=fixedRdl?[fixedRdl]:[];
  for(const ex of prescribed){
   if(selected.length>=maxExercises)break;
   const isPinned=ex.name===pinnedName;
   const reserved=!isPinned&&!pinnedSelected?pinnedSets:0;
   if(count+ex.sets+reserved>cap)continue;
   selected.push(ex);count+=ex.sets;
   if(isPinned)pinnedSelected=true;
  }
  return selected;
 }
 function rawLiftPlan(lift,week,focus,cycleId,storage=global.localStorage){
  const base=rawBaseLiftPlan(lift,week,focus,cycleId,storage);
  const chosen=global.SXAscensionCycleIntelligence?.approvedTechnique?.(cycleId,lift,storage,Number(week));
  if(!chosen)return base;
  if(!chosen.name){
   if(lift==='Deadlift'&&base[0]?.name==='Romanian Deadlift')base[0]={...base[0],reason:base[0].reason+' '+chosen.cue};
   return base;
  }
  if(Number(week)===6){
   return deloadSupport(lift,week,focus,cycleId,storage,chosen.name).map(ex=>({...ex,reason:ex.reason+' Athlete-reported priority: '+chosen.labels.join(', ')+'. '+chosen.cue}));
  }
  if(!chosen.working||Number(week)>3)return base;
  const replacements=lift==='Back Squat'?['Leg Extension','Bulgarian Split Squat']:lift==='Bench Press'?['Incline Dumbbell Press','Machine Chest Press']:lift==='Deadlift'?['Seated Leg Curl']:['Lateral Raise'];
  const existing=base.findIndex(ex=>ex.name===chosen.name);
  const i=existing>=0?existing:base.findIndex(ex=>replacements.includes(ex.name));
  if(i<0)return base;
  const targetRpe=chosen.targetRpe;
  const technique={name:chosen.name,sets:Math.min(base[i].sets,chosen.sets),min:chosen.reps,max:chosen.reps,targetReps:chosen.reps,
   rir:10-targetRpe,targetRpe,rest:150,cost:2,tmPercent:chosen.tmPercent,sourceLift:lift,week:Number(week),weakPointTechnique:true,weakPointAdaptive:true,unilateral:chosen.unilateral===true,replacedExercise:base[i].name,
   reason:'Approved next-cycle technique priority: '+chosen.labels.join(', ')+'. Replaces '+base[i].name+'; weekly coverage check restores any missing dedicated stimulus. '+chosen.cue+' Stop or adjust if technique deteriorates, pain occurs or the target effort is exceeded.'};
  const loading=techniqueLoad(technique,cycleId,Number(week),storage);
  if(loading)Object.assign(technique,loading,{reason:technique.reason+' Load estimated from the latest comparable variation performance.'});
  else technique.loadSource=technique.unilateral?'choose-load':'parent-tm-fallback';
  return base.map((ex,j)=>j===i?technique:ex);
 }
 function plan(lift,week,opts={},storage=global.localStorage){
  const c=activeCycle(storage),w=Number(week);
  if(!c||!c.lifts.includes(lift)||!Number.isInteger(w)||w<1||w>6)return [];
  const prefs=read(c.id,storage);
  if(!prefs.enabled)return [];
  return buildLiftPlan(lift,w,prefs.focus,c.id,storage);
 }
 function weekFor(c,lift){return clamp(Number(c.weeks?.[lift]||c.currentWeek||1),1,6)}
 // Interpret completed main-lift RPE as a conservative fatigue warning.
 // This is not a recovery guarantee and never changes the barbell prescription.
 function recentMainFatigue(c,storage=global.localStorage){
  const result={upper:false,lower:false};
  if(!c?.id)return result;
  try{
   const raw=storage.getItem('spartx_db');
   if(!raw||raw.length>12000000)return result;
   const sessions=JSON.parse(raw)?.sessions;
   if(!Array.isArray(sessions))return result;
   const cutoff=Date.now()-10*86400000;
   for(const session of sessions.slice(0,150)){
    const timestamp=Date.parse(session?.date);
    if(!Number.isFinite(timestamp)||timestamp<cutoff||timestamp>Date.now()+86400000)continue;
    for(const ex of Array.isArray(session.exercises)?session.exercises:[]){
     const link=ex?.ascensionLink;
     if(link?.cycleId!==c.id)continue;
     const hardSets=(ex.sets||[]).filter(set=>set?.done===true&&
      String(set.type||'Working Set')==='Working Set'&&
      set.rpe!==''&&set.rpe!==null&&Number(set.rpe)>=9);
     // One RPE 9 top set is common during strength weeks. Treat two hard
     // sets, or one RPE 9.5+ set, as a stronger signal to protect recovery.
     const strained=hardSets.length>=2||hardSets.some(set=>Number(set.rpe)>=9.5);
     if(strained){
      if(['Back Squat','Deadlift'].includes(link.lift))result.lower=true;
      if(['Bench Press','Overhead Press'].includes(link.lift))result.upper=true;
     }
    }
   }
  }catch(_){}
  return result;
 }
 // The support planner fills the least-served movement region first, based
 // on selected compounds, day count and support days already allocated.
 // A day only 24h before the next compound must avoid stressing that region.
 function supportProfile(c,prefs,index,week,storage=global.localStorage){
  const days=transitionDays(c,prefs);
  const shortNext=days[index]==='SUN'&&days[0]==='MON';
  const firstLift=c.lifts[0];
  const nextGroup=['Back Squat','Deadlift'].includes(firstLift)?'lower':'upper';
  const fatigue=recentMainFatigue(c,storage);
  let upper=(c.lifts.includes('Bench Press')?3:0)+(c.lifts.includes('Overhead Press')?3:0);
  let lower=(c.lifts.includes('Back Squat')?3:0)+(c.lifts.includes('Deadlift')?3:0);
  let previous=null,role='balanced';
  for(let slot=c.lifts.length;slot<=index;slot++){
   role=lower-upper>=1.5?'upper':upper-lower>=1.5?'lower':'balanced';
   if(previous===role)role='balanced';
   if(fatigue[role])role='balanced';
   if(shortNext&&slot===index&&role===nextGroup)role='balanced';
   if(slot<index){
    if(role==='upper')upper+=3;
    else if(role==='lower')lower+=3;
    else {upper+=1.5;lower+=1.5}
    previous=role;
   }
  }
  // A late support day deliberately uses only easy, low-axial-fatigue
  // exercises. Do not programme a hack squat/leg press or second heavy hinge.
  const guarded=shortNext||index>c.lifts.length||fatigue.upper||fatigue.lower||c.compoundTransition?.version===1;
  return {role,guarded,shortNext,fatigue};
 }
 function rawSupportExercises(c,prefs,index,week,storage=global.localStorage){
  if(week>=6||!c?.lifts||index<c.lifts.length)return [];
  const profile=supportProfile(c,prefs,index,week,storage);
  const roles=SUPPORT_ROLES[prefs.focus]||SUPPORT_ROLES.strength;
  let names=profile.shortNext&&profile.role==='balanced'?roles.recovery:
   roles[profile.role]||roles.balanced;
  // The standard SBD four-day cycle has a low-RPE secondary squat/bench
  // exposure and direct pulling, delts and arm work. This never changes
  // the three competition-lift prescriptions or already logged sessions.
  const selected=global.SXAscensionSelection?.fourth?.({
   days:prefs.days,lifts:c.lifts,role:profile.role,week,fatigue:profile.fatigue
  });
  if(selected?.length)names=selected;
  if(c.compoundTransition?.version===1&&week>=c.compoundTransition.startWeek&&prefs.days===5){
   // Keep the established secondary exposures, reduce arm isolation and
   // keep the original recovery guard. Monday follows Saturday by 48h.
   names=[...(!profile.fatigue.lower?['Pause Squat']:[]),...(!profile.fatigue.upper?['Bench Press']:[]),'Seated Cable Row','Dumbbell Curl'];
  }
  if(fiveDaySBD(c,prefs)){
   names=index===c.lifts.length?
    [...(!profile.fatigue.lower?['Pause Squat']:[]),...(!profile.fatigue.upper?['Bench Press']:[]),'Dumbbell Curl']:
    [...(!profile.fatigue.upper?['Smith Machine Shoulder Press']:[]),'Neutral-Grip Lat Pulldown','Chest-Supported Row','Lateral Raise','Hammer Curl'];
  }
  // In five-day programmes Saturday and Sunday are consecutive. Do not
  // prescribe the same accessories on both days. Fill with low-fatigue
  // alternatives, maintaining the last-day two-set recovery cap.
  if(prefs.days===5&&index>c.lifts.length&&!fiveDaySBD(c,prefs)){
   const previous=new Set(rawSupportExercises(c,prefs,index-1,week,storage).map(ex=>norm(ex.name)));
   const distinct=names.filter(name=>!previous.has(norm(name)));
   const backup=['Rear Delt Reverse Fly','Seated Calf Raise','Pallof Press',
    'Dumbbell Curl','Triceps Pushdown (Bar)','Lateral Raise','Seated Leg Curl'];
   for(const name of backup){
    if(distinct.length>=3)break;
    if(!previous.has(norm(name))&&!distinct.some(item=>norm(item)===norm(name)))distinct.push(name);
   }
   names=distinct;
  }
  return pickItems(names).map(item=>dose(item,week,prefs.focus,'Support',c.id||null,storage))
   .filter(Boolean).map(item=>{
    const group=['Leg Extension','Seated Leg Curl','Seated Calf Raise','Standing Calf Raise'].includes(item.name)?
     'lower':'upper';
    const core=item.name==='Pallof Press'||item.name==='Hanging Knee Raise';
    const stressed=!core&&profile.fatigue[group];
    // Four-day plans keep three working sets in Weeks 1–5.
    // Reduce target effort rather than silently deleting volume.
    // Five-day plans may use two sets for close-together support sessions.
    const sets=prefs.days===4?3:
     Math.max(1,Math.min(3,item.sets,profile.guarded||stressed?2:3));
    const directArms=item.name==='Dumbbell Curl'||item.name==='Triceps Pushdown (Bar)';
    const supportBench=item.name==='Bench Press';
    const supportSquat=item.name==='Pause Squat';
    const easyRir=week>=4||profile.shortNext||stressed||(fiveDaySBD(c,prefs)&&index===4&&item.name==='Smith Machine Shoulder Press')?4:3;
    // Bench assistance is controlled technique/volume work, never a second
    // heavy top-set day. Three working sets in a four-day plan; RPE 7 in
    // normal weeks, easing to RPE 6 when recovery is limited.
    const rir=supportSquat?4:
     directArms||supportBench?easyRir:Math.max(item.rir,easyRir);
    // dose() ran before the final day-specific RPE adjustment. Recalculate
    // the accessory recommendation using the actual prescribed effort.
    const final={...item,sets,rir:Math.min(4,rir),targetRpe:Math.max(6,10-rir),supportRole:profile.role,
     ...(directArms?{min:10,max:15,targetReps:10}:{}),
     reason:item.reason+' Low-fatigue '+profile.role+' assistance, adjusted to selected compounds and recent main-lift effort.'};
    if(supportSquat){
     const tm=currentTrainingMax('Back Squat',storage);
     const pct=week<=3?.60:week===4?.55:.50;
     final.suggestedKg=tm===null?null:Math.max(2.5,Math.round(tm*pct/2.5)*2.5);
     final.targetReps=4;
     final.reason+=' Low-RPE squat practice only; do not grind reps or alter main-lift progression.';
    }else if(supportBench){
     const benchKg=secondaryBenchSuggestion(week,storage);
     const previous=Number(item.suggestedKg)>0?Number(item.suggestedKg):null;
     final.suggestedKg=benchKg===null?null:previous===null?benchKg:Math.min(benchKg,previous);
     final.reason+=' Secondary bench volume at an appropriately low share of the CURRENT AscensionX training max.';
    }else{
     const updated=recommend(final,c.id,week,storage);
     final.suggestedKg=updated.suggestedKg;
     final.targetReps=updated.targetReps; final.evidence=updated.evidence; final.confidence=updated.confidence;
     final.reason+=' '+updated.reason;
    }
    return final;
   });
 }
 // Weekly volume guidance is calculated on the complete selected microcycle,
 // including secondary days and actual classic main-lift working-set counts.
 // It is a planning heuristic, not a measured hypertrophy dose.
 // A substitution is a new exercise, not a transfer of the old movement's
 // load, reps, effort or fixed training-max prescription.
 // Initial release: only the tested OHP transition and exact Smith press.
 function primarySubstitute(exercise,name,storage=global.localStorage){
  const link=exercise?.ascensionLink||exercise?.sxPrimarySubstitution,c=activeCycle(storage),week=Number(link?.week);
  if(c?.compoundTransition?.version!==1||link?.cycleId!==c.id||link?.lift!=='Overhead Press'||
     name!=='Smith Machine Shoulder Press'||week!==weekFor(c,'Overhead Press')||week>=6)return null;
  const plan=prescribeSubstitution(exercise,name,week,{plannedSets:3,targetRpe:7},c.id,storage);
  return plan?{...plan,sets:3,targetRpe:7,rir:3}:null;
 }
 function substitutePrescription(exercise,name,storage=global.localStorage){
  const link=exercise?.sxStrengthSizeCompanion||exercise?.sxPowerbuildingSupport;
  const cycle=activeCycle(storage),week=Number(link?.week);
  if(exercise?.ascensionLink||!link||link.adaptive===false||cycle?.id!==link.cycleId||
     !enabled(cycle.id,storage)||!Number.isInteger(week)||week<1||week>6)return null;
  if(week===6){
   if(!link.deloadSupport)return null;
   const item=deloadSupport(link.lift,week,read(cycle.id,storage).focus,cycle.id,storage,name)[0];
   if(!item)return null;
   const tm=Number(link.trainingMaxKg);
   return {...item,suggestedKg:tm>0?Math.round(tm*item.tmPercent/100/2.5)*2.5:null};
  }
  return prescribeSubstitution(exercise,name,week,link,cycle.id,storage);
 }
 // The original movement-specific prescription is now directly reusable
 // by all CORE programmes, not restricted to a classic-cycle storage link.
 function prescribeSubstitution(exercise,name,week,link={},cycleId=null,storage=global.localStorage){
  const key=norm(name);
  if(!key||/static|isometric|hold|plank|carry/.test(key)||!Number.isInteger(week)||week<1||week>5)return null;
  const V=global.SXVolumeIntelligence;
  const info=V?.classify?.(name);
  const originalInfo=V?.classify?.(exercise.name);
  let spec=null;
  try{spec=itemFor(name)}catch(_){}
  // Explicit movement families take precedence over loose name matching.
  // Reverse flys target posterior deltoids, not the chest.
  if(/reardelt|reversefly|reversepecdeck|facepull|lateralraise/.test(key))
   spec={min:12,max:20,rest:75,cost:1,rir:2};
  else if(/triceps?|pushdown|skullcrusher|biceps|curl/.test(key)&&!/legcurl|singlelegcurl/.test(key))
   spec={min:10,max:15,rest:75,cost:1,rir:2};
  else if(/legextension|legcurl|singlelegcurl/.test(key))spec={min:10,max:15,rest:90,cost:1,rir:2};
  else if(/calf/.test(key))spec={min:10,max:20,rest:75,cost:1,rir:2};
  else if(/cablekickback/.test(key))spec={min:12,max:15,rest:75,cost:1,rir:2};
  else if(/chestfly|dumbbellfly|inclinedumbbellfly|cablecrossover|cablefly/.test(key))
   spec={min:12,max:15,rest:90,cost:1,rir:2};
  else if(/deadlift|rdl|goodmorning|backsquat|frontsquat|pausesquat|temposquat|boxsquat|safetybarsquat|smithmachinesquat/.test(key))
   spec={min:6,max:8,rest:150,cost:2,rir:3};
  else if(/hack|legpress|split squat|splitsquat|lunge|hipthrust|glutebridge/.test(key))
   spec={min:8,max:12,rest:120,cost:2,rir:3};
  else if(/crunch|knee.?raise|legraise|situp|abwheel|pallof/.test(key))
   spec={min:10,max:15,rest:75,cost:1,rir:3};
  else if(/press|pushup|dip|pulldown|row|pullup|chinup/.test(key))
   spec={min:8,max:12,rest:120,cost:1,rir:3};
  else if(!spec&&info){
   const isolated=['quadIsolation','hamCurl','biceps','triceps','calves','core','lateral','rearDelts','chestAccessory'].includes(info.pattern);
   spec={min:isolated?10:8,max:isolated?15:12,rest:isolated?75:120,cost:info.axial>=2?2:1,rir:3};
  }
  if(!spec)return null;
  const previous=Number(link.plannedSets);
  const baseline=Number.isInteger(previous)&&previous>=2&&previous<=4?previous:3;
  const sets=spec.cost>=2?Math.min(baseline,week>=4?2:3):baseline;
  const priorTarget=Number(link.targetRpe??(10-Number(link.targetRir??link.rir)));
  const targetRpe=week>=4?Math.min(7,Number.isFinite(priorTarget)&&priorTarget>=6?priorTarget:7):
   Math.min(8,10-Number(spec.rir||3),Number.isFinite(priorTarget)&&priorTarget>=6?Math.max(7,priorTarget):8);
  const item={name,sets,min:spec.min,max:spec.max,rir:10-targetRpe,targetRpe,rest:spec.rest||90,cost:spec.cost||1};
  const rec=recommend(item,cycleId,week,storage);
  return {...item,...rec,reason:'Substitute-specific prescription; '+(info&&originalInfo&&info.primary!==originalInfo.primary?'Different primary muscle from original; review weekly coverage. ':'')+rec.reason};
 }
 // Dedicated pattern exposure is distinct from compound and fractional
 // indirect volume. Two sets is a conservative floor, not an optimal dose.
 const COVERAGE_RULES=[
  {lift:'Back Squat',key:'knee-extension',muscle:'Quads',name:'Leg Extension',match:/^(?:legextension|singlelegextension|machinelegextension)$/},
  {lift:'Deadlift',key:'knee-flexion',muscle:'Hamstrings',name:'Seated Leg Curl',match:/^(?:seatedlegcurl|lyinglegcurl|standinglegcurl|legcurl|pronelegcurl|nordiccurl|nordichamstringcurl)$/},
  {lift:'Bench Press',key:'chest-adduction',muscle:'Chest',name:'Cable Crossover',match:/^(?:cablecrossover|cablechestfly|cablefly|singlearmcablefly|pecdeck|machinechestfly|chestfly|dumbbellfly|inclinedumbbellfly|flatdumbbellfly)$/},
  {lift:'Overhead Press',key:'lateral-delt',muscle:'Shoulders',name:'Lateral Raise',match:/^(?:lateralraise|dumbbelllateralraise|cablelateralraise|machinelateralraise|singlearmcablelateralraise)$/}
 ];
 function coverageAudit(slots,lifts,week){
  const all=(slots||[]).flatMap(slot=>(slot.exercises||[]).map(e=>({slot,e})));
  const checks=COVERAGE_RULES.filter(r=>lifts.includes(r.lift)).map(r=>{
   const matches=all.filter(({e})=>!e.weakPointTechnique&&!e.deloadSupport&&r.match.test(norm(e.name)));
   const sets=matches.reduce((n,{e})=>n+Math.max(0,Number(e.sets)||0),0);
   return {key:r.key,muscle:r.muscle,pattern:r.key,minimum:Number(week)===6?0:2,sets,
    exercises:matches.map(({slot,e})=>({name:e.name,sets:e.sets,lift:slot.lift||'Support'})),
    status:Number(week)===6?'deload':sets>=2?'covered':'gap'};
  });
  const V=global.SXVolumeIntelligence,main=global.SXAscensionPrescription?.PLAN?.[Number(week)-1];
  const exposure=V&&main?V.countExposure(slots.map(slot=>({exercises:[
    ...(slot.lift?[{name:slot.lift,sets:main.deload?3:1+main.backSets}]:[]),...slot.exercises]}))):null;
  return {checks,exposure,complete:checks.every(r=>r.status!=='gap'),method:'Two-set dedicated pattern floor in loading weeks; normal restoration aims for three, reduced for recovery. Not an optimal-volume claim.'};
 }
 function repairMuscularCoverage(slots,c,prefs,week,storage){
  if(week>=6||week<1)return slots;
  // Existing unreviewed programmes and logged sessions stay untouched.
  let cycle;
  try{cycle=JSON.parse(storage.getItem(CYCLE_KEY)||'null')?.cycle}catch(_){return slots}
  if(cycle?.created!==c.id||!cycle.optimisation)return slots;
  const fatigue=recentMainFatigue(c,storage),limited=cycle.optimisation.recovery==='limited';
  for(const rule of COVERAGE_RULES.filter(r=>c.lifts.includes(r.lift))){
   const check=coverageAudit(slots,c.lifts,week).checks.find(x=>x.key===rule.key);
   if(!check||check.status!=='gap')continue;
   const host=slots.find(slot=>slot.lift===rule.lift);
   if(!host)continue;
   const region=['Back Squat','Deadlift'].includes(rule.lift)?'lower':'upper';
   const cautious=limited||fatigue[region]||week>=4;
   const replaced=host.exercises.find(e=>e.weakPointTechnique);
   const approved=global.SXAscensionCycleIntelligence?.adjustment?.(c.id,rule.name,storage)||0;
   const target=cautious||approved<0||rule.key==='chest-adduction'?2:3;
   const existing=slots.flatMap(slot=>slot.exercises).find(e=>!e.weakPointTechnique&&rule.match.test(norm(e.name)));
   if(existing){
    if(check.sets<2&&Number(existing.sets)>0){
     existing.sets+=2-check.sets;
     existing.coveragePattern=rule.key;
     const rec=recommend(existing,c.id,week,storage);
     Object.assign(existing,rec,{reason:rec.reason+' Dedicated coverage: preserve two planned sets.'});
    }
    continue;
   }
   const base=dose(itemFor(rule.name),week,prefs.focus,rule.lift,c.id,storage);
   if(!base)continue;
   const targetRpe=cautious||rule.key==='chest-adduction'?6:7;
   const ex={...base,sets:target,min:rule.key==='chest-adduction'?12:base.min,
    targetRpe,rir:10-targetRpe,coveragePattern:rule.key,coverageRestored:true};
   const rec=recommend(ex,c.id,week,storage);
   Object.assign(ex,rec,{reason:rec.reason+' Muscular coverage: '+rule.muscle+' needs dedicated '+rule.key+' work; compound and technical sets do not replace this pattern. '+(base.cue||'Use controlled repetitions.')+(cautious?' Recovery-limited two-set dose.':'')});
   const swap=rule.key==='knee-extension'&&!replaced?host.exercises.findIndex(e=>e.name==='Bulgarian Split Squat'):-1;
   if(swap>=0){ex.reason+=' Replaces Bulgarian Split Squat rather than adding volume.';host.exercises.splice(swap,1,ex);}
   else{ex.reason+=' Restores missing dedicated exposure; at most one coverage exercise per primary lift.';host.exercises.push(ex);}
  }
  return slots;
 }
 // Same Week 1 planner as the live importer, but a read-through storage
 // overlay means preview never writes actual training data.
 function previewOptimisation(source,options={},storage=global.localStorage){
  const I=global.SXAscensionCycleIntelligence,c=source?.cycle;
  if(!c?.created||!I)return null;
  const values=new Map(),scratch={getItem:key=>values.has(key)?values.get(key):storage.getItem(key),setItem:(key,value)=>values.set(key,String(value))};
  const id=options.inPlace?c.created:new Date(Math.max(Date.now(),Date.parse(c.created)+1)).toISOString();
  const oldPrefs=read(c.created,storage),lifts=c.exercises.slice();
  const cycle={...c,created:id,currentWeek:1,weeks:Object.fromEntries(lifts.map(l=>[l,1])),
   trainingMaxes:{...c.trainingMaxes,...options.trainingMaxes},optimisation:{stickingPoints:options.stickingPoints,recovery:options.recovery}};
  scratch.setItem(CYCLE_KEY,JSON.stringify({...source,cycle,draft:null}));
  save({enabled:true,focus:oldPrefs.focus||'strength',days:Math.max(lifts.length,oldPrefs.days||4)},scratch);
  const previous=options.inPlace?(c.previousCycleId||c.optimisation?.previousCycleId||c.created):c.created;
  I.saveApproved(id,previous,options.approvedAssistance||[],scratch);
  const active=activeCycle(scratch),prefs=read(id,scratch),slots=weeklyVolumePlan(active,prefs,1,scratch);
  return {slots,coverage:coverageAudit(slots,lifts,1)};
 }

 // Shared decision contract. A hard-invalid candidate is never accepted.
 // Preserve a valid existing structure on near ties; invalid candidates
 // remain visible for diagnostics, not as prescriptions.
 function rankArchitectureCandidates(candidates,options={}){
  const entries=(Array.isArray(candidates)?candidates:[]).filter(x=>x&&typeof x.id==='string'&&Number.isFinite(x.penalty)).map((x,index)=>({...x,issues:Array.isArray(x.issues)?x.issues.slice():[],index}));
  const ranked=entries.slice().sort((x,y)=>x.issues.length-y.issues.length||x.penalty-y.penalty||x.index-y.index);
  const valid=ranked.filter(x=>!x.issues.length&&x.eligible!==false);
  const top=valid[0]||null,prior=valid.find(x=>x.id===options.previousId);
  const margin=Math.max(0,Number(options.absoluteMargin)||0,Math.abs(top?.penalty||0)*Math.max(0,Number(options.relativeMargin)||0));
  const retained=!!(top&&prior&&prior.id!==top.id&&prior.penalty-top.penalty<=margin);
  return {winner:retained?prior:top,diagnostic:ranked[0]||null,ranked,retained,margin,heuristic:true};
 }
 // Equipment stations are not the same as equipment classes: do not
 // assume all machines, cables or barbells share a physical station.
 function architectureStation(e){
  if(e.stationId)return String(e.stationId);
  const k=norm(e.name);
  if(/^(?:barbellbenchpress|benchpress|pausedbenchpress|closegripbenchpress|spotopress|pinbenchpress)$/.test(k))return 'barbell-bench';
  if(/^(?:backsquat|squat|highbarsquat|lowbarsquat|pausesquat|pausedsquat|pausedbacksquat|temposquat|frontsquat|boxsquat|safetybarsquat)$/.test(k))return 'squat-rack';
  if(/^(?:deadlift|conventionaldeadlift|pauseddeadlift|tempodeadlift|deficitdeadlift|blockdeadlift|romaniandeadlift)$/.test(k))return 'barbell-pull';
  return k?'exercise:'+k:null;
 }
 function architectureFamily(e){
  if(e.unilateral)return null;
  const station=architectureStation({...e,stationId:null});
  if(station==='barbell-bench')return 'Bench Press';
  if(station==='squat-rack')return 'Back Squat';
  if(station==='barbell-pull'&&!/romanian/i.test(e.name))return 'Deadlift';
  if(/^(?:overheadpress|ohp|pausedoverheadpress)$/.test(norm(e.name)))return 'Overhead Press';
  return null;
 }
 function architectureTransitions(exercises){
  let changes=0,prev=null;for(const e of exercises||[]){const station=architectureStation(e);if(station&&prev&&station!==prev)changes++;if(station)prev=station;}return changes;
 }
 // Stable priority sort, then bounded equal-tier equipment grouping. The
 // caller supplies its methodology's priorities; pinned prescriptions are
 // immutable boundaries. Never change exercise objects or set data.
 function sequenceArchitecture(exercises,tier=()=>0){
  const input=Array.isArray(exercises)?exercises:[],result=[];
  let group=[];
  const flush=()=>{
   const sorted=group.map((e,i)=>({e,i})).sort((x,y)=>tier(x.e)-tier(y.e)||x.i-y.i).map(x=>x.e);
   for(let i=0;i<sorted.length-1;i++){
    const key=architectureStation(sorted[i]);if(!key)continue;
    const j=sorted.findIndex((e,n)=>n>i+1&&tier(e)===tier(sorted[i])&&architectureStation(e)===key);
    if(j<0)continue;const trial=sorted.slice();trial.splice(i+1,0,trial.splice(j,1)[0]);
    if(architectureTransitions(trial)<architectureTransitions(sorted))sorted.splice(0,sorted.length,...trial);
   }
   result.push(...sorted);group=[];
  };
  for(const e of input){if(e.locked||e.protectedPrescription||e.tmPercent===45){flush();result.push(e);}else group.push(e);}
  flush();return result;
 }
 // Common weekly architecture audit: actual distinct-day exposure and
 // session workload. Missing profile evidence is not a zero-fatigue claim.
 function auditArchitecture(sessions,options={}){
  const required=[...new Set(options.requiredLifts||[])],issues=[],days=[];
  const count=e=>Array.isArray(e.sets)?e.sets.filter(s=>!/^warm[\s-]*up$|^w$/i.test(String(s.type||''))).length:Math.max(0,Number(e.sets)||0);
  for(const [i,day] of (sessions||[]).entries()){
   const items=day.exercises||[],families={};
   for(const e of items){const family=architectureFamily(e);if(family)families[family]=(families[family]||0)+1;}
   if(options.maxVariations)for(const [family,n] of Object.entries(families))if(n>options.maxVariations)issues.push('Day '+(i+1)+': '+family+' variation limit');
   if(!items.length&&!options.allowEmpty)issues.push('Day '+(i+1)+': empty session');
   const sets=items.reduce((n,e)=>n+count(e),0);
   if(Number.isFinite(options.maxSets)&&sets>options.maxSets)issues.push('Day '+(i+1)+': session set limit');
   days.push({day:i+1,sets,families,transitions:architectureTransitions(items)});
  }
  const exposure=required.map(lift=>({lift,days:days.filter(d=>d.families[lift]).map(d=>d.day)}));
  for(const e of exposure)if(!e.days.length)issues.push('Missing '+e.lift+' exposure');
  const mean=days.length?days.reduce((n,d)=>n+d.sets,0)/days.length:0;
  return {days,exposure,issues,transitions:days.reduce((n,d)=>n+d.transitions,0),workloadVariance:days.reduce((n,d)=>n+(d.sets-mean)**2,0),heuristic:true};
 }
 // A stable, evidence-labelled architecture choice. Athlete-approved weak
 // points are review inputs, not proof of stagnation. Retain the established
 // squat exposure when priorities conflict or evidence is absent.
 function supportArchitecture(opt,c,hasSquat,hasPull){
  const selected=lift=>Array.isArray(opt?.stickingPoints?.[lift])&&opt.stickingPoints[lift].some(x=>x&&x!=='none');
  const squatPriority=selected('Back Squat'),pullPriority=selected('Deadlift');
  const candidates=[
   {lift:'Back Squat',eligible:hasSquat,score:2+(squatPriority?3:0),reason:'Established secondary squat exposure; '+(squatPriority?'approved squat technical priority.':'continuity preferred when evidence is incomplete.')},
   {lift:'Deadlift',eligible:hasPull&&pullPriority,score:pullPriority?3:0,reason:'Approved deadlift technical priority; no additional heavy primary work.'}
  ];
  const ranked=rankArchitectureCandidates(candidates.map(x=>({...x,id:x.lift,penalty:-x.score})));const winner=ranked.winner;
  return {winner:winner?.lift||null,candidates,heuristic:true,reason:winner?.reason||'No eligible technical support slot.'};
 }
 // Stable priority ordering: preserve the original order within each tier.
 // Only explicitly prescribed barbell technique and secondary work moves;
 // unilateral assistance is not treated as a competition-lift variation.
 function sequenceTechnical(slots){
  const tier=e=>e.coordinatedSecondary||e.weakPointTechnique&&!e.unilateral&&/^(?:pause|paused|tempo|closegrip|back|front|box|safetybar|deficit|block|pin|spoto|bench|deadlift|overhead)/.test(norm(e.name))?0:1;
  for(const slot of slots)slot.exercises=sequenceArchitecture(slot.exercises,tier);
  return slots;
 }
 // Coordinated Exposure Programming: whole-week, read-only assistance
 // allocation. Never changes primary prescriptions or saved workouts.
 function coordinateExposures(slots,c,prefs,week,storage){
  if(week<1||week>=6||!c?.id)return slots;
  let saved;try{saved=JSON.parse(storage.getItem(CYCLE_KEY)||'null')}catch(_){return slots}
  const opt=saved?.cycle?.created===c.id?saved.cycle.optimisation:null;
  if(!opt)return slots;
  const fatigue=recentMainFatigue(c,storage),limited=opt.recovery==='limited';
  const index=c.lifts.length,first=slots[index],profile=first?supportProfile(c,prefs,index,week,storage):null;
  const squat=slots.find(s=>s.lift==='Back Squat'),bench=slots.find(s=>s.lift==='Bench Press'),dead=slots.find(s=>s.lift==='Deadlift');
  const technique=slot=>slot?.exercises.find(e=>e.weakPointTechnique&&e.weakPointAdaptive);
  const squatTech=technique(squat),benchTech=technique(bench),deadTech=technique(dead);
  let sessions=[];try{sessions=JSON.parse(storage.getItem('spartx_db')||'{}').sessions||[]}catch(_){}
  if(!Array.isArray(sessions))sessions=[];
  const completed=ex=>(ex.sets||[]).some(z=>z.done===true&&Number(z.reps)>0&&!/^(?:w|warm[\s-]*up|cardio)$/i.test(String(z.type||'')));
  const linkedWeek=(ex,session)=>{
   const links=[ex.sxStrengthSizeCompanion,ex.sxPowerbuildingSupport,ex.ascensionLink,...(session.exercises||[]).map(e=>e.ascensionLink)].filter(Boolean);
   return links.some(l=>l.cycleId===c.id&&Number(l.week)===week);
  };
  // RDL is a strength assistance hinge, not necessarily competition technique.
  // Both RDL and competition variants consume the weekly extra hinge budget.
  const extraHinge=name=>/^(?:romaniandeadlift|stifflegdeadlift|pauseddeadlift|tempodeadlift|deficitdeadlift|blockdeadlift|rackpull|pausedromaniandeadlift|goodmorning)$/.test(norm(name));
  const loggedHinges=sessions.flatMap(s=>(s.exercises||[]).filter(e=>linkedWeek(e,s)&&completed(e)&&extraHinge(e.name)).map(e=>e.name));
  const loggedRdl=loggedHinges.some(n=>norm(n)==='romaniandeadlift');
  const loggedTechnical=loggedHinges.some(n=>norm(n)!=='romaniandeadlift');
  const mainDone=sessions.some(s=>(s.exercises||[]).some(e=>norm(e.name)==='deadlift'&&e.ascensionLink?.lift==='Deadlift'&&linkedWeek(e,s)&&completed(e)))||
   (c.logs||[]).some(l=>l.cycleId===c.id&&l.lift==='Deadlift'&&Number(l.week)===week&&l.setsComplete===true);
  const hingeBudget={loggedHinges,loggedRdl,loggedTechnical,mainDone,policy:'RDL and technical pulling share the extra hinge budget. Never add another optional technical pull after an extra technical hinge has been logged.'};
  const performed=(lift,name)=>sessions.some(s=>(s.exercises||[]).some(ex=>{
   const link=ex.sxStrengthSizeCompanion,parent=(s.exercises||[]).find(e=>e.ascensionLink)?.ascensionLink;
   return norm(ex.name)===norm(name)&&completed(ex)&&
    ((link?.cycleId===c.id&&Number(link.week)===week&&link.lift===lift)||
     (parent?.cycleId===c.id&&Number(parent.week)===week&&parent.lift===lift));
  }));
  const makeSecondary=(old,name,lift,{sets,reps,max=reps,target=6,fraction})=>{
   const tm=currentTrainingMax(lift,storage),cap=tm>0?Math.max(2.5,Math.floor(tm*fraction/2.5)*2.5):null;
   const item={...old,name,sets,min:reps,max,targetReps:reps,targetRpe:target,rir:10-target,sourceLift:lift,
    tmPercent:null,weakPointTechnique:true,weakPointAdaptive:false,coordinatedSecondary:true,cost:2,
    reason:'Coordinated secondary exposure · '+lift+' · controlled effort; no additional heavy primary work.'};
   const history=techniqueLoad(item,c.id,week,storage);
   item.suggestedKg=history?.suggestedKg>0?(cap==null?history.suggestedKg:Math.min(cap,history.suggestedKg)):cap;
   item.loadSource=history?.suggestedKg>0?'variation-history-capped':'parent-tm-fallback';
   item.evidence=history?.evidence||null;return item;
  };
  const squatPattern=e=>/^(?:Pause Squat|Paused Squat|Back Squat|Tempo Squat)$/i.test(e.name);
  const canRotate=Boolean(deadTech&&/deadlift/i.test(deadTech.name)&&week===2&&!limited&&!fatigue.lower&&!mainDone&&!loggedHinges.length);
  const optionalPull=Boolean(!fiveDaySBD(c,prefs)&&c.compoundTransition?.version!==1&&deadTech&&/deadlift/i.test(deadTech.name)&&!canRotate&&!loggedTechnical&&loggedHinges.length<2&&week!==2);
  const architecture=supportArchitecture(opt,c,Boolean(first?.exercises.some(squatPattern)),optionalPull);
  architecture.hingeBudget={...hingeBudget,primaryRotation:canRotate};
  if(loggedTechnical||loggedHinges.length>=2)architecture.reason+=' Weekly hinge budget already used by '+loggedHinges.join(' + ')+'. No additional secondary deadlift.';
  if(canRotate)architecture.reason+=' Approved technical deadlift replaces the RDL slot this week; no secondary deadlift.';
  // Main deadlift + fixed RDL already use the two hinge slots. Restore the
  // direct leg curl and allocate a weak-point pull to a recovered support day.
  if(deadTech&&/deadlift/i.test(deadTech.name)){
   const curl=rawBaseLiftPlan('Deadlift',week,prefs.focus,c.id,storage).find(e=>e.name==='Seated Leg Curl');
   const at=dead.exercises.indexOf(deadTech);
   if(curl)dead.exercises.splice(at,1,{...curl,reason:curl.reason+' Direct hamstring work retained.'});
   else dead.exercises.splice(at,1);
   if(canRotate){
    const rdl=dead.exercises.findIndex(e=>norm(e.name)==='romaniandeadlift');
    if(rdl>=0)dead.exercises.splice(rdl,1,{...deadTech,sets:Math.min(2,deadTech.sets),targetRpe:7,rir:3,reason:deadTech.reason+' Week 2: replaces RDL rather than adding another hinge. No additional technical deadlift on support day.',architectureDecision:{...architecture,winner:'Deadlift',reason:'Primary technical deadlift replaces RDL; direct knee flexion retained.'}});
   }
   const done=performed('Deadlift',deadTech.name);
   let moved=false;
   if(optionalPull&&first&&!limited&&!fatigue.lower&&!profile.shortNext&&!done){
    const i=first.exercises.findIndex(squatPattern);
    const ex=makeSecondary(deadTech,deadTech.name,'Deadlift',{sets:Math.min(2,deadTech.sets),reps:deadTech.targetReps||3,target:6,fraction:.40});
    ex.reason+=' '+deadTech.reason+' Moved from primary deadlift day; fixed RDL and leg curl retained.';
    if(i>=0&&architecture.winner==='Deadlift'){ex.architectureDecision=architecture;ex.reason+=' '+architecture.reason;first.exercises.splice(i,1,ex);moved=true;}
    else if(i<0&&architecture.winner==='Deadlift'&&first.exercises.length<=5){ex.architectureDecision=architecture;first.exercises.unshift(ex);moved=true;}
   }
   if(!moved&&!canRotate){
    const cue=global.SXAscensionCycleIntelligence?.approvedTechnique?.(c.id,'Deadlift',storage,week)?.cue;
    dead.exercises[0].reason+=' Technical exposure '+(done?'already recorded this week.':(architecture.winner==='Back Squat'?'deferred: secondary squat exposure retained after comparing approved technical priorities.':'deferred: no suitable recovered support slot.'))+(cue?' Primary deadlift technique cue: '+cue:'');
   }
  }
  if(first){
   const si=first.exercises.findIndex(squatPattern);
   if(si>=0){
    first.exercises[si].architectureDecision=architecture;
    if(limited||fatigue.lower||profile.shortNext)first.exercises.splice(si,1);
    else if(squatTech||week>=4){
     const paused=Boolean(squatTech&&/pause/i.test(squatTech.name))||performed('Back Squat','Pause Squat');
     const name=week>=4||paused?'Back Squat':'Pause Squat';
     first.exercises[si]=makeSecondary(first.exercises[si],name,'Back Squat',{sets:week>=4?2:Math.min(3,first.exercises[si].sets),reps:4,target:6,fraction:week<=3?.60:week===4?.55:.50});
    }
   }
   const retained=first.exercises.find(squatPattern);
   if(retained&&architecture.winner==='Back Squat'){retained.architectureDecision=architecture;retained.reason+=' '+architecture.reason;}
   const bi=first.exercises.findIndex(e=>e.name==='Bench Press');
   if(bi>=0){
    if(limited||fatigue.upper)first.exercises.splice(bi,1);
    else if(benchTech||week>=4){
     const paused=Boolean(benchTech&&/paused bench/i.test(benchTech.name))||performed('Bench Press','Paused Bench Press');
     const name=week<=3&&paused?'Close-Grip Bench Press':'Bench Press';
     first.exercises[bi]=makeSecondary(first.exercises[bi],name,'Bench Press',{sets:week>=4?2:Math.min(3,first.exercises[bi].sets),reps:week>=4?5:6,max:week>=4?5:8,target:week<=3?7:6,fraction:week<=3?(name==='Close-Grip Bench Press'?.60:.65):week===4?.60:.55});
    }
   }
  }
  return slots;
 }
 // Shared discipline-specific dose policy. Actual, comparable exposure is required;
 // no automatic primary, technical, fixed-RDL or recovery prescriptions are changed.
 function methodologyDose(spec={},observations=[],options={}){
  const count=Number(spec.sets),target=Number(spec.targetRpe),reps=Number(spec.min),goal=options.goal;
  const hold=reason=>({sets:count,delta:0,reason,status:'hold'});
  if(!['powerlifting','bodybuilding','powerbuilding'].includes(goal)||!Number.isInteger(count)||count<2||
     !Number.isFinite(target)||target<6||target>9||!Number.isInteger(reps)||reps<1||
     options.protected||options.recovery||options.locked)return hold('Protected or insufficient prescription.');
  const recent=observations.slice(0,3);
  const comparable=recent.filter(o=>Array.isArray(o.sets)&&o.sets.length===count&&o.sets.every(s=>
    s&&s.done!==false&&s.weight!==''&&Number(s.weight)>0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&
    s.rpe!==''&&s.rpe!=null&&Number(s.rpe)>=6&&Number(s.rpe)<=10));
  const hard=o=>o.sets.some(s=>Number(s.reps)<reps||Number(s.rpe)>=Math.min(9.5,target+1.5));
  const controlled=o=>o.sets.every(s=>Number(s.reps)>=reps&&Number(s.rpe)<=target+.25);
  const equalDose=(a,b)=>a.sets.every((s,i)=>Number(s.weight)===Number(b.sets[i].weight));
  const pair=comparable.length>=2&&comparable[0]===recent[0]&&comparable[1]===recent[1];
  const early=!options.intensification;
  if(pair&&hard(recent[0])&&hard(recent[1])&&count>2&&(options.highFatigue||options.intensification||options.effective-1>=options.floor))
   return {sets:count-1,delta:-1,status:'recovery',reason:'Two difficult complete exposures; trial one fewer assistance set within coverage limits.'};
  const stable=comparable.length===3&&recent.every(controlled)&&recent.every(o=>equalDose(o,recent[0]))&&
   recent.every(o=>o.sets.every((s,i)=>Number(s.reps)===Number(recent[0].sets[i].reps)))&&
   Math.abs(recent[0].sets.reduce((n,s)=>n+Number(s.rpe),0)-recent[2].sets.reduce((n,s)=>n+Number(s.rpe),0))/count<.5;
  const room=Number.isFinite(options.effective)&&Number.isFinite(options.floor)&&Number.isFinite(options.ceiling)&&
    options.effective<options.floor&&options.effective+1<=options.ceiling&&count<4&&Number(options.cost)<2;
  if(room&&!options.highFatigue&&options.allowIncrease!==false){
   if(goal==='powerlifting'&&early&&pair&&recent.slice(0,2).every(controlled))
    return {sets:count+1,delta:1,status:'coverage',reason:'Low assistance coverage with two controlled exposures; trial one low-fatigue set.'};
   if(goal!=='powerlifting'&&early&&stable)
    return {sets:count+1,delta:1,status:'hypertrophy-trial',reason:'Three stable comparable exposures and low stimulus estimate; trial one set, then reassess.'};
  }
  return hold('Maintain dose; progress load or repetitions first and collect comparable evidence.');
 }
 // A circular microcycle recovery gate. Planned day distances are not
 // measured biological recovery. Use only comparable, completed prior
 // same-cycle support work to adapt secondary loading.
 function secondaryRecoveryDose(e,c,week,lift,day,storage){
  const squat=lift==='Back Squat',reps=squat?3:5;
  const low=squat?(week<=3?55:50):(week<=3?60:55),high=squat?60:65;
  const tm=currentTrainingMax(lift,storage),kg=p=>tm>0?Math.floor(tm*p/100/2.5+1e-8)*2.5:null;
  const cap=kg(high),floor=kg(low);
  let records=[];
  try{
   const sessions=JSON.parse(storage.getItem('spartx_db')||'{}').sessions||[];
   records=sessions.flatMap(s=>(s.exercises||[]).flatMap(ex=>{
    const link=ex.sxPowerbuildingSupport;
    if(norm(ex.name)!==norm(e.name)||link?.cycleId!==c.id||link.day!==day||
       !Number.isInteger(Number(link.week))||Number(link.week)<(c.compoundReconfiguration?.effectiveWeek??c.compoundTransition?.startWeek??1)||Number(link.week)>=week||
       link.deloadSupport||String(ex.equipmentId||'')!==String(e.equipmentId||''))return [];
    const work=(ex.sets||[]).filter(z=>!/^(?:w\d*|warm[ -]?up(?: set)?|cardio)$/i.test(String(z.type||'')));
    const planned=Number(link.plannedSets);
    const valid=work.filter(z=>z.done===true&&Number(z.weight)>0&&Number(z.reps)>0&&z.rpe!==''&&z.rpe!=null&&Number(z.rpe)>=6&&Number(z.rpe)<=10);
    if(!Number.isInteger(planned)||planned<1||valid.length!==work.length||valid.length<planned||!Number.isFinite(Date.parse(s.date)))return [];
    return [{week:Number(link.week),when:Date.parse(s.date),sets:valid}];
   })).sort((a,b)=>b.week-a.week||b.when-a.when);
  }catch(_){}
  const last=records[0];let load=floor,sets=2,status='starting-range';
  if(last&&cap>0){
   const base=Math.min(...last.sets.map(z=>Number(z.weight))),effort=Math.max(...last.sets.map(z=>Number(z.rpe)));
   const drift=Number(last.sets.at(-1).rpe)-Number(last.sets[0].rpe);
   const comparable=last.sets.every(z=>Number(z.weight)===base&&Number(z.reps)===reps);
   const missed=last.sets.some(z=>Number(z.reps)<reps);
   if(effort>=8.5||missed||drift>=2){
    load=Math.floor(base*.90/2.5)*2.5;sets=1;status='reduce-fatigue';
   }else if(effort>6.5||drift>=1){
    load=Math.floor(base*.95/2.5)*2.5;status='reduce-effort';
   }else if(comparable&&last.sets.length>=2&&effort<=6&&drift<=.5){
    const prior=records.find(r=>r.week<last.week);
    const repeated=prior?.sets.length>=2&&prior.sets.every(z=>Number(z.weight)===base&&Number(z.reps)===reps&&Number(z.rpe)<=6);
    load=base+(repeated?2.5:0);status=repeated?'controlled-progression':'maintain-controlled';
   }else{
    load=Math.min(base,floor);status='hold-insufficient-evidence';
   }
   load=Math.min(cap,load);
  }
  // Never force the lower end of a starting range when logged effort
  // indicates that a lighter load is needed. Ranges are not minimums.
  return {sets,load:load>0?load:null,reps,low,high,status,evidenceWeek:last?.week??null};
 }
 function protectTransitionRecovery(slots,c,prefs,week,storage){
  if(week>=6||prefs.days!==5||(!fiveDaySBD(c,prefs)&&(c?.compoundTransition?.version!==1||week<c.compoundTransition.startWeek||c.lifts.length!==4)))return slots;
  const days=transitionDays(c,prefs),calendar=['MON','TUE','WED','THU','FRI','SAT','SUN'];
  const gap=(a,b)=>((calendar.indexOf(b)-calendar.indexOf(a)+7)%7)*24;
  const fatigue=recentMainFatigue(c,storage);
  let limited=false;try{limited=JSON.parse(storage.getItem(CYCLE_KEY)||'null')?.cycle?.optimisation?.recovery==='limited'}catch(_){}
  for(let i=c.lifts.length;i<slots.length;i++){
   const slot=slots[i],day=days[i];
   slot.exercises=slot.exercises.flatMap(e=>{
    const name=norm(e.name),squat=/^(?:back|pause|paused|tempo|front|box|safetybar)squat$/.test(name),
     bench=/^(?:benchpress|pausedbenchpress|closegripbenchpress|spotopress|pinbenchpress)$/.test(name);
    const hinge=/^(?:deadlift|romaniandeadlift|stifflegdeadlift|pauseddeadlift|tempodeadlift|deficitdeadlift|blockdeadlift|rackpull|pausedromaniandeadlift|goodmorning)$/.test(name);
    if(hinge)return [];
    if(!squat&&!bench)return [e];
    const lift=squat?'Back Squat':'Bench Press',region=squat?'lower':'upper',targetDay=days[c.lifts.indexOf(lift)];
    const nextHours=gap(day,targetDay),previousPressHours=bench&&c.lifts.includes('Overhead Press')?gap(days[c.lifts.indexOf('Overhead Press')],day):null,
     previousPullHours=squat?gap(days[c.lifts.indexOf('Deadlift')],day):null;
    if(limited||fatigue[region]||nextHours<=24)return [];
    const dose=secondaryRecoveryDose(e,c,week,lift,day,storage);
    return [{...e,sets:Math.min(dose.sets,e.sets),min:dose.reps,max:dose.reps,targetReps:dose.reps,targetRpe:6,rir:4,
     suggestedKg:dose.load,tmPercent:null,weakPointTechnique:true,weakPointAdaptive:false,coordinatedSecondary:true,
     recoveryGuard:{version:2,nextHours,previousPressHours,previousPullHours,capPercent:dose.high,startingPercent:dose.low,status:dose.status,evidenceWeek:dose.evidenceWeek,planned:true},
     reason:e.reason+' Cross-week recovery: '+nextHours+'h planned until next '+lift+
      '. '+dose.status+'; maximum two sets at target RPE 6, '+dose.low+'–'+dose.high+'% TM starting range. Lower load or skip if needed.'}];
   });
  }
  return slots;
 }
 // Dedicated calf coverage is not inferred from squat or deadlift.
 // Add only the missing low-fatigue dose. Vary repeated knee flexion
 // across days without replacing the fixed deadlift-day prescription.
 // Diversify duplicated pulling/curl assistance without adding working sets
 // or overwriting an athlete's established variation. No writes to history.
 function varyRepeatedAssistance(slots,c,prefs,week,storage){
  if(week<1||week>=6||!c?.id||prefs.days<3)return slots;
  let saved,history;
  try{saved=JSON.parse(storage.getItem(CYCLE_KEY)||'null')?.cycle;history=JSON.parse(storage.getItem('spartx_db')||'{}').sessions||[];}catch(_){return slots;}
  if(saved?.created!==c.id||!saved.optimisation||!Array.isArray(history))return slots;
  const pairs=[['Lat Pulldown','Neutral-Grip Lat Pulldown'],['Dumbbell Curl','Hammer Curl'],['Cable Curl','Hammer Curl'],['Barbell Curl','Hammer Curl']];
  const performed=(slot,name)=>history.some(s=>(s.exercises||[]).some(e=>{
   const link=e.sxStrengthSizeCompanion||e.sxPowerbuildingSupport;
   const parent=(s.exercises||[]).find(x=>x.ascensionLink)?.ascensionLink;
   return norm(e.name)===norm(name)&&(link?.cycleId===c.id||parent?.cycleId===c.id)&&
    (slot.lift?(link?.sourceLift||parent?.lift)===slot.lift:!parent)&&
    (e.sets||[]).some(x=>x.done===true&&Number(x.reps)>0&&!/^(?:w|warm[\s-]*up)$/i.test(String(x.type||'')));
  }));
  for(const [name,alt] of pairs){
   const rel=global.SXExerciseIntelligence?.complementaryVariant?.(name,alt);
   if(!rel||slots.some(s=>s.exercises.some(e=>e.name===alt)))continue;
   const entries=slots.flatMap(slot=>slot.exercises.map((e,i)=>({slot,e,i})).filter(x=>x.e.name===name));
   if(entries.length<2)continue;
   const chosen=entries.slice(1).find(({slot,e})=>!e.weakPointTechnique&&!e.coordinatedSecondary&&!e.protectedPrescription&&!e.equipmentId&&!performed(slot,name));
   if(!chosen)continue;
   const {slot,e,i}=chosen,base=dose(itemFor(alt),week,prefs.focus,slot.lift,c.id,storage);
   if(!base)continue;
   const replacement={...base,sets:e.sets,targetRpe:e.targetRpe,rir:e.rir,reason:base.reason+' Complementary weekly variation: '+rel.reason+'. Original exercise retained elsewhere.'};
   Object.assign(replacement,recommend(replacement,c.id,week,storage));slot.exercises[i]=replacement;
  }
  return slots;
 }
 function fiveDayCoverage(slots,c,prefs,week,storage){
  if(week<1||week>=6||prefs.days!==5||!c.lifts.includes('Back Squat')||
     (!fiveDaySBD(c,prefs)&&c.compoundTransition?.version!==1))return slots;
  const squat=slots.find(s=>s.lift==='Back Squat'),dead=slots.find(s=>s.lift==='Deadlift');
  if(!squat)return slots;
  const all=slots.flatMap(s=>s.exercises),calf=e=>/^(?:standing|seated)calfraise$/.test(norm(e.name));
  if(!all.some(calf)){
   const base=dose(itemFor('Standing Calf Raise'),week,prefs.focus,'Back Squat',c.id,storage);
   if(base){const ex={...base,sets:2,min:10,max:15,targetReps:10,targetRpe:7,rir:3,reason:base.reason+' Dedicated calf coverage; no additional axial loading.'};
    Object.assign(ex,recommend(ex,c.id,week,storage));squat.exercises.push(ex);}
  }
  if(dead?.exercises.some(e=>e.name==='Seated Leg Curl')){
   const at=squat.exercises.findIndex(e=>e.name==='Seated Leg Curl'&&!e.weakPointTechnique);
   if(at>=0){
    const old=squat.exercises[at],base=dose(itemFor('Lying Leg Curl'),week,prefs.focus,'Back Squat',c.id,storage);
    if(base){const ex={...base,sets:old.sets,targetRpe:old.targetRpe,rir:old.rir,reason:base.reason+' Complementary knee-flexion variation; retains seated curls on deadlift day.'};Object.assign(ex,recommend(ex,c.id,week,storage));squat.exercises[at]=ex;}
   }
  }
  return slots;
 }
 function weeklyVolumePlan(c,prefs,week,storage=global.localStorage,context=null){
  const w=Number(week),lifts=c?.lifts||[];
  const slots=lifts.map(lift=>({lift,exercises:rawLiftPlan(lift,w,prefs.focus,c.id,storage)}));
  if(c.compoundTransition?.version===1&&w>=c.compoundTransition.startWeek){
   const ohp=slots.find(slot=>slot.lift==='Overhead Press');
   if(ohp)ohp.exercises=ohp.exercises.filter(e=>!/triceps|pushdown|shoulder press/i.test(e.name));
  }
  for(let i=lifts.length;i<prefs.days;i++)slots.push({lift:null,exercises:rawSupportExercises(c,prefs,i,w,storage)});
  coordinateExposures(slots,c,prefs,w,storage);
  const V=global.SXVolumeIntelligence;
  const primary=context?.primaryCounts?{backSets:0}:global.SXAscensionPrescription?.PLAN?.[w-1];
  if(!V||!primary||w<1||w>=6)return sequenceTechnical(varyRepeatedAssistance(protectTransitionRecovery(fiveDayCoverage(repairMuscularCoverage(slots,c,prefs,w,storage),c,prefs,w,storage),c,prefs,w,storage),c,prefs,w,storage));
  const goal=prefs.focus==='hypertrophy'?'bodybuilding':prefs.focus==='balanced'?'powerbuilding':'powerlifting';
  const count=primary.deload?3:1+primary.backSets;
  const fatigue=recentMainFatigue(c,storage);
  const protectedSet=(e,slot)=>e.coordinatedSecondary===true||e.weakPointTechnique===true||e.tmPercent===45||e.name==='Romanian Deadlift'||
    (slot.lift===null&&['Bench Press','Pause Squat'].includes(e.name));
  // Preserve technical prescriptions, fixed RDLs, recovery-limited five-day
  // support and athlete-approved next-cycle overrides. Normal baseline is 3.
  const entries=slots.flatMap(slot=>slot.exercises.map(e=>({slot,e,info:V.classify(e.name)})));
  for(const {slot,e} of entries){
   if(protectedSet(e,slot))continue;
   const approved=w<=3&&c.id?global.SXAscensionCycleIntelligence?.adjustment?.(c.id,e.name,storage)||0:0;
   const guarded=slot.lift===null&&prefs.days===5&&e.sets<=2;
   e.sets=approved?clamp(3+approved,2,4):guarded?Math.min(2,e.sets):w>=4&&e.cost>=2?2:3;
  }
  const exposure=()=>V.countExposure(slots.map(slot=>({exercises:[
    ...(slot.lift?[{name:slot.lift,sets:context?.primaryCounts?.[slot.lift]??(c.compoundTransition?.version===1&&slot.lift===c.compoundTransition.lift&&w>=c.compoundTransition.startWeek?3:count)}]:[]),...slot.exercises]})));
  for(const {slot,e,info} of entries){
   if(!info||protectedSet(e,slot))continue;
   const approved=w<=3&&c.id?global.SXAscensionCycleIntelligence?.adjustment?.(c.id,e.name,storage)||0:0;
   if(approved||slot.lift===null&&prefs.days===5&&e.sets<=2)continue;
   const band=V.bandFor(info.primary,{goal,experience:'intermediate'});
   const effective=exposure()[info.primary]?.effective??0;
   const region=['Quads','Glutes','Hamstrings','Calves'].includes(info.primary)?'lower':'upper';
   const rule=equipmentRules(storage)[norm(e.name)];
   const records=exerciseHistory(e.name,c.id,w,storage,String(rule?.equipmentId||'')).slice(0,2);
   const full=records.length===2&&records.every(r=>r.sets.length>=3&&r.sets.every(s=>
    s.rpe!==''&&s.rpe!=null&&Number(s.rpe)>=6&&Number(s.rpe)<=10));
   const low=full&&records.every(r=>r.sets.every(s=>Number(s.reps)>=e.min&&Number(s.rpe)<=Number(e.targetRpe)+.5));
   const hard=full&&records.every(r=>r.sets.some(s=>Number(s.rpe)>=Math.max(9,Number(e.targetRpe)+1.5)));
   const insufficient=effective<band.min;
   const baseline=e.sets;
   if(c.corePolicyVersion==='1.0'){
    const history=exerciseHistory(e.name,c.id,w,storage,String(rule?.equipmentId||'')).slice(0,3);
    const decision=methodologyDose(e,history,{goal:'powerlifting',cost:e.cost,effective,floor:band.min,ceiling:band.max,highFatigue:!!fatigue[region],intensification:w>=4});
    e.sets=decision.sets;e.methodologyDecision=decision;
   }else{
    if(hard&&(fatigue[region]||effective>=band.min||w>=4))e.sets=2;
    else if(w<=3&&e.cost<2&&e.sets===3&&insufficient&&low&&!fatigue[region])e.sets=4;
   }
   const why=e.methodologyDecision?.reason||(e.sets>baseline?'Below weekly starting range with two controlled prior exposures; add one low-fatigue set.':
    e.sets<baseline?'Repeated high effort plus fatigue or sufficient exposure; reduce accessory sets.':
    'Keep the normal assistance allocation; no automatic extra set without evidence.');
   e.volumeEvidence={muscle:info.primary,weeklyEffective:effective,targetRange:[band.min,band.max],previousExposures:records.length,controlled:low,highEffort:hard};
   const rec=recommend(e,c.id,w,storage);
   Object.assign(e,rec,{reason:e.reason+' Weekly volume: '+why+' Planned '+info.primary+' exposure '+effective+' effective sets (heuristic range '+band.min+'–'+band.max+').'});
  }
  return sequenceTechnical(varyRepeatedAssistance(protectTransitionRecovery(fiveDayCoverage(repairMuscularCoverage(slots,c,prefs,w,storage),c,prefs,w,storage),c,prefs,w,storage),c,prefs,w,storage));
 }
 // CORE inherits the actual tested planner. Its phase is mapped explicitly
 // onto a classic assistance effort tier; the classic cycle is never read
 // or written. Main-lift counts/TMs are supplied by the caller.
 function coreSupportPlan(input={},history=[],equipment={}){
  const lifts=Array.isArray(input.lifts)?LIFTS.filter(l=>input.lifts.includes(l)):['Back Squat','Bench Press','Deadlift'];
  const w=Number(input.effortWeek),days=Number(input.days);
  if(!Number.isInteger(w)||w<1||w>6||![3,4,5].includes(days)||!lifts.length||lifts.length>days||lifts.some(l=>!(Number(input.tms?.[l])>0)))throw Error('Invalid CORE assistance context.');
  const id='2000-01-01T00:00:00.000Z';
  const aliases={'midpoint':'midrange','midrange':'midrange','torso':'bracing','knees':'depth','bar-path':'bar-path','tightness':'stability','leg-drive':'stability','touch-point':'bar-path','off-floor':'off-floor','lockout':'above-knee','back-position':'position','tension':'position','hips-first':'position','bar-drift':'position'};
  const stickingPoints={};
  for(const lift of lifts){
   const raw=input.weakPoints?.[lift],ids=Array.isArray(raw)?raw:raw?[raw]:[];
   const catalogue=global.SXAscensionCycleIntelligence?.TECHNIQUE?.[lift]||[];
   stickingPoints[lift]=ids.map(v=>catalogue.some(x=>x[0]===v)?v:aliases[v]||v).filter(v=>catalogue.some(x=>x[0]===v));
   if(lift==='Deadlift'&&ids.includes('knees'))stickingPoints[lift]=['below-knee'];
   if(lift==='Back Squat'&&ids.includes('hips-first'))stickingPoints[lift]=['hips-first'];
   if(lift==='Back Squat'&&ids.includes('midpoint'))stickingPoints[lift]=['midrange'];
  }
  // Strip future/current CORE exposures, recovery sessions, and uncompleted
  // rows before original history/recommendation functions see the data.
  const sessions=(Array.isArray(history)?history:[]).map(s=>({...s,exercises:(s.exercises||[]).flatMap(ex=>{
   const l=ex.programmeLink;
   if(l?.system==='adaptive-block'){
    if(l.recovery||l.programmeId===input.programmeId&&Number(l.week)>=Number(input.week)||norm(l.exerciseName)!==norm(ex.name))return [];
    const copy={...ex,sets:(ex.sets||[]).filter(z=>z.done===true)};
    if(l.programmeId===input.programmeId&&l.role==='primary'){
     copy.ascensionLink={cycleId:id,lift:l.lift,week:0};
     copy.sets=copy.sets.map(z=>/^(?:top set|backdown set)$/i.test(z.type||'')?{...z,type:'Working Set'}:z);
    }else if(l.role==='secondary')copy.sxStrengthSizeCompanion={cycleId:id,week:0,weakPointTechnique:true};
    return [copy];
   }
   return [ex];
  })})).filter(s=>s.exercises.length);
  const state={profile:{max:{...input.tms},rounding:2.5},cycle:{created:id,exercises:lifts,trainingMaxes:{...input.tms},weeks:Object.fromEntries(lifts.map(l=>[l,w])),currentWeek:w,optimisation:{stickingPoints,recovery:input.lowReadiness?'limited':'normal'}},logs:[]};
  const prefs={enabled:true,focus:input.goal==='powerbuilding'?'balanced':'strength',days};
  const values=new Map([[CYCLE_KEY,JSON.stringify(state)],[KEY,JSON.stringify({[id]:prefs})],['spartx_db',JSON.stringify({sessions})],[EQUIPMENT_KEY,JSON.stringify(equipment||{})]]);
  const scratch={getItem:key=>values.get(key)??null};
  const c=activeCycle(scratch);
  const slots=weeklyVolumePlan(c,prefs,w,scratch,{primaryCounts:input.primaryCounts||{}});
  return {slots,coverage:coverageAudit(slots,lifts,w),source:'AscensionX adaptive programming',effortWeek:w};
 }
 function buildLiftPlan(lift,week,focus,cycleId,storage=global.localStorage,context=null){
  const active=context||activeCycle(storage);
  if(!active?.lifts?.includes(lift)||active.id!==cycleId)return rawLiftPlan(lift,week,focus,cycleId,storage);
  const prefs={...read(active.id,storage),focus,...(context?.prefs||{})};
  return weeklyVolumePlan(active,prefs,week,storage).find(s=>s.lift===lift)?.exercises||[];
 }
 // Report the actual weekly planner; count distinct sessions, not variations.
 function architectureReport(week=null,storage=global.localStorage){
  const c=activeCycle(storage);if(!c)return null;
  const prefs=read(c.id,storage);if(!prefs.enabled||prefs.days<c.lifts.length)return null;
  const w=week==null?(pendingSupportDay(c,storage)?.week||Math.min(...c.lifts.map(l=>weekFor(c,l)))):Number(week);
  if(!Number.isInteger(w)||w<1||w>6)return null;
  const slots=weeklyVolumePlan(c,prefs,w,storage),coverage=coverageAudit(slots,c.lifts,w);
  // v501 did not persist its architecture decisions. Explain that rule
  // from today's approved settings, without claiming to replay old recovery.
  const approved=w<=3&&c.lifts.includes('Deadlift')?global.SXAscensionCycleIntelligence?.approvedTechnique?.(c.id,'Deadlift',storage,w):null;
  const legacyRule=approved?.working&&/deadlift/i.test(approved.name||'')&&prefs.days>c.lifts.length?{
   exercise:approved.name,labels:approved.labels||[],
   reason:'v501 prioritised an approved deadlift technical variation on the first available recovered support day. It moved the variation off primary deadlift day to protect the fixed Romanian deadlift and seated leg curl, replacing an existing secondary squat when present. It did not compare the benefit of retaining squat frequency.',
   caveat:'Reconstructed from current approved settings. The original decision and recovery state were not recorded; this is not a historical audit.'
  }:null;
  const family=e=>{
   if(e.unilateral)return null;const k=norm(e.name);
   if(/^(?:back|pause|paused|tempo|front|box|safetybar)squat$/.test(k))return 'Back Squat';
   if(/^(?:benchpress|pausedbenchpress|closegripbenchpress|spotopress|pinbenchpress)$/.test(k))return 'Bench Press';
   if(/^(?:deadlift|pauseddeadlift|tempodeadlift|deficitdeadlift|blockdeadlift)$/.test(k))return 'Deadlift';
   if(/^(?:overheadpress|pausedoverheadpress)$/.test(k))return 'Overhead Press';
   return null;
  };
  const days=slots.map((s,index)=>({day:index+1,primary:s.lift||null,exercises:[...(s.lift?[{name:s.lift}]:[]),...s.exercises].map(e=>({name:e.name,family:family(e),sets:e.sets??null,technical:!!(e.weakPointTechnique||e.coordinatedSecondary)}))}));
  const exposure=c.lifts.map(lift=>({lift,days:days.filter(d=>d.exercises.some(e=>e.family===lift||d.primary===lift)).map(d=>d.day)}));
  const decisions=slots.flatMap((s,index)=>s.exercises.flatMap(e=>e.architectureDecision?[{day:index+1,exercise:e.name,...e.architectureDecision}]:[]));
  const audit=auditArchitecture(days.map(d=>({exercises:d.exercises})),{requiredLifts:c.lifts,maxVariations:2,allowEmpty:w===6});
  const issues=audit.issues.slice();
  for(const row of coverage.checks)if(row.status==='gap')issues.push('Dedicated '+row.pattern+' coverage below planning floor.');
  return {version:'architecture-v502',week:w,cycleId:c.id,days,exposure,decisions,coverage:coverage.checks,issues,legacyRule,transitions:audit.transitions,recovery:recentMainFatigue(c,storage),heuristic:true,readOnly:true};
 }
 function supportExercises(c,prefs,index,week,storage=global.localStorage){
  return weeklyVolumePlan(c,prefs,week,storage)[index]?.exercises||[];
 }
 function supportTitle(c,prefs,index,week,storage=global.localStorage){
  const profile=supportProfile(c,prefs,index,week,storage);
  const planned=weeklyVolumePlan(c,prefs,week,storage)[index]?.exercises||[];
  let reviewed=false;
  try{const cycle=JSON.parse(storage.getItem(CYCLE_KEY)||'null')?.cycle;reviewed=cycle?.created===c.id&&!!cycle.optimisation}catch(_){}
  if((reviewed||c.compoundTransition?.version===1||fiveDaySBD(c,prefs))&&week<6){
   if(fiveDaySBD(c,prefs)&&index===4)return 'Upper Body Assistance - Week '+week;
   const names=[];
   if(planned.some(e=>/^(?:Pause Squat|Back Squat|Tempo Squat)$/.test(e.name)))names.push('Squat');
   if(planned.some(e=>/^(?:Paused Deadlift|Tempo Deadlift)$/.test(e.name)))names.push('Deadlift');
   if(planned.some(e=>/^(?:Bench Press|Close-Grip Bench Press|Paused Bench Press)$/.test(e.name)))names.push('Bench');
   if(names.length)return 'Secondary '+names.join(' & ')+(names.length===1?' & Assistance':'')+' - Week '+week;
   return profile.role.charAt(0).toUpperCase()+profile.role.slice(1)+' Assistance - Week '+week;
  }
  const selected=global.SXAscensionSelection?.fourth?.({
   days:prefs.days,lifts:c.lifts,role:profile.role,week,fatigue:profile.fatigue
  });
  if(selected?.includes('Pause Squat')&&selected.includes('Bench Press'))
   return 'Secondary Squat & Bench - Week '+week;
  const role=profile.role;
  return role.charAt(0).toUpperCase()+role.slice(1)+' Assistance - Week '+week;
 }
 const SUPPORT_CONFIRM_KEY='sx_ascension_support_confirm_v1';
 function supportCandidates(c,day,week,storage=global.localStorage){
  try{
   const sessions=JSON.parse(storage.getItem('spartx_db')||'{}')?.sessions;
   if(!Array.isArray(sessions))return [];
   return sessions.filter(s=>{
    if(s?.id==null||!Number.isFinite(Date.parse(s.date))||Date.parse(s.date)<Date.parse(c.id))return false;
    const ex=s.exercises||[];
    if(!ex.some(e=>(e.sets||[]).some(z=>z.done===true&&!/^(w|warm.?up|cardio)$/i.test(String(z.type||''))&&Number.isFinite(Number(z.weight))&&Number(z.weight)>=0&&Number.isInteger(Number(z.reps))&&Number(z.reps)>0)))return false;
    const links=ex.map(e=>e.sxPowerbuildingSupport).filter(Boolean);
    if(links.length)return links.every(l=>l.cycleId===c.id&&Number(l.week)===week&&String(l.day).toUpperCase()===day);
    if(ex.some(e=>e.ascensionLink||e.bodybuildingLink||e.sxStrengthSizeCompanion)||read(c.id,storage).days!==4||day!=='SAT')return false;
    const name=String(s.name||'').trim().replace(/[–—·]/g,'-');
    return new RegExp('^(?:(?:Upper|Lower|Balanced|Adaptive) Assistance|Secondary Squat & Bench|Secondary Bench & Assistance|Secondary Squat & Assistance)\\s*-\\s*Week\\s+'+week+'}
/* AscensionX2/engine.js */
if(!window.SX2Engine){
/* AscensionX 2.0 — independent PR-first development engine.
 * This file never reads, writes, imports or changes classic AscensionX data.
 * Percentages, workload and fatigue rules are provisional coaching heuristics.
 */
(function(root){
'use strict';
const VERSION='2.0-dev.3';
const LIFTS=['Back Squat','Bench Press','Deadlift'];
const DAYS=['Squat','Bench Press','Deadlift','Secondary Squat & Bench','Upper Assistance'];
const round=(n,step=2.5)=>Math.max(step,Math.round(n/step)*step);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const number=(v,lo,hi,name)=>{const n=Number(v);if(v===''||v==null||!Number.isFinite(n)||n<lo||n>hi)throw Error(name+' must be between '+lo+' and '+hi+'.');return n;};
const entry=(pct,reps,backPct,backSets,backReps,rpe,phase)=>({pct,reps,backPct,backSets,backReps,rpe,phase});
const CONFIG={
 4:[entry(.75,5,.68,3,5,7,'Foundation'),entry(.84,3,.76,3,3,7.5,'Strength'),entry(.91,1,.80,2,2,8,'Peak practice'),entry(0,0,0,0,0,0,'Assessment')],
 8:[entry(.74,5,.68,3,5,7,'Volume'),entry(.78,5,.72,3,5,7.5,'Volume'),entry(.82,4,.75,3,4,7.5,'Build'),entry(.60,5,.55,0,5,6,'Deload'),entry(.85,3,.78,3,3,8,'Strength'),entry(.88,2,.81,2,3,8,'Strength'),entry(.93,1,.82,2,2,8,'Peak practice'),entry(0,0,0,0,0,0,'Assessment')],
 12:[entry(.74,5,.67,3,5,7,'Volume'),entry(.775,5,.70,3,5,7.5,'Volume'),entry(.80,4,.73,3,4,7.5,'Volume'),entry(.60,5,.55,0,5,6,'Deload'),entry(.825,4,.76,3,4,7.5,'Build'),entry(.85,3,.79,3,3,8,'Strength'),entry(.875,3,.81,2,3,8,'Strength'),entry(.65,3,.60,0,3,6,'Recovery'),entry(.90,2,.84,2,2,8,'Intensification'),entry(.94,1,.86,2,2,8,'Heavy singles'),entry(.78,2,.70,1,2,6.5,'Taper'),entry(0,0,0,0,0,0,'Assessment')]
};
function normalize(raw){
 if(!raw||typeof raw!=='object')throw Error('Enter the athlete details.');
 const weeks=number(raw.weeks,4,12,'Cycle length');if(!CONFIG[weeks])throw Error('Choose 4, 8 or 12 weeks.');
 const days=number(raw.days,3,5,'Training days');if(!Number.isInteger(days))throw Error('Training days must be whole.');
 const maxes={},goals={};for(const lift of LIFTS){
  maxes[lift]=number(raw.maxes&&raw.maxes[lift],30,500,lift+' 1RM');
  goals[lift]=number(raw.goals&&raw.goals[lift],30,550,lift+' goal');
  if(goals[lift]<=maxes[lift])throw Error(lift+' PR goal must exceed your recorded 1RM.');
 }
 const step=number(raw.step==null?2.5:raw.step,0.5,5,'Plate increment');
 const weekMinutes=number(raw.minutes==null?105:raw.minutes,45,180,'Session minutes');
 const sleep=number(raw.sleep==null?7:raw.sleep,3,12,'Average sleep');
 const recovery=['good','normal','limited'].includes(raw.recovery)?raw.recovery:'normal';
 const equipment=['full','basic'].includes(raw.equipment)?raw.equipment:'full';
 const choices={
  'Back Squat':['out-of-hole','hips-first','torso','knees','depth'],
  'Bench Press':['off-chest','midpoint','lockout','bar-path','tightness'],
  'Deadlift':['off-floor','knees','lockout','back-position','tension']
 };
 const weakPoints={};for(const lift of LIFTS){
  weakPoints[lift]=(Array.isArray(raw.weakPoints&&raw.weakPoints[lift])?raw.weakPoints[lift]:[])
   .filter((v,i,a)=>choices[lift].includes(v)&&a.indexOf(v)===i);
 }
 const optional=(value,min,max,label)=>value==null||value===''?null:number(value,min,max,label);
 const choice=(value,values,fallback)=>values.includes(value)?value:fallback;
 const age=optional(raw.age,18,90,'Age');
 const bodyweight=optional(raw.bodyweight,30,350,'Bodyweight');
 const height=optional(raw.height,100,250,'Height');
 const experience=choice(raw.experience,['beginner','intermediate','advanced'],'intermediate');
 const job=choice(raw.job,['low','moderate','high'],'moderate');
 const nutrition=choice(raw.nutrition,['deficit','maintenance','surplus'],'maintenance');
 const activity=choice(raw.activity,['low','moderate','high'],'low');
 const focus=choice(raw.focus,['strength','balanced'],'strength');
 const allowed=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 const availability=Array.isArray(raw.availability)?allowed.filter(x=>raw.availability.includes(x)):[];
 const trainingDays=Array.isArray(raw.trainingDays)?raw.trainingDays.filter(x=>allowed.includes(x)):[];
 if(trainingDays.length&&
   (trainingDays.length!==days||new Set(trainingDays).size!==days||trainingDays.some(x=>!availability.includes(x))))
  throw Error('Training-day schedule must use '+days+' distinct available days.');
 return {weeks,days,maxes,goals,step,minutes:weekMinutes,sleep,recovery,equipment,weakPoints,
  age,bodyweight,height,experience,job,nutrition,activity,focus,availability,trainingDays};
}
function makeSet(type,kg,reps,rpe){return {type,kg,reps,rpe};}
function main(lift,p,cfg,week){
 const max=p.maxes[lift],step=p.step;
 const phase=cfg.phase;
 const pct=lift==='Deadlift'&&['Volume','Build'].includes(phase)?cfg.pct-.015:cfg.pct;
 const mainKg=round(max*pct,step);
 const backKg=round(max*cfg.backPct,step);
 const warm=[.40,.55,.70,.85].map((ratio,i)=>makeSet('warmup',round(mainKg*ratio,step),[5,3,2,1][i]))
  .filter((x,i,arr)=>x.kg<mainKg&&(i===0||x.kg>arr[i-1].kg));
 const sets=[...warm,makeSet('top',mainKg,cfg.reps,cfg.rpe),
  ...Array.from({length:cfg.backSets},()=>makeSet('backdown',Math.min(mainKg,backKg),cfg.backReps,Math.min(cfg.rpe,7.5)))];
 return {name:lift,role:'primary',sets,rest:240,
  rationale:'Competition-lift practice, phase-specific loading and top-set RPE used for review.'};
}
function support(name,sets,reps,rpe,reason){
 return {name,role:'accessory',sets:Array.from({length:sets},()=>makeSet('work',null,reps,rpe)),rest:90,rationale:reason};
}
function variant(name,kg,sets,reps){
 return {name,role:'secondary',sets:Array.from({length:sets},()=>makeSet('work',kg,reps,7)),rest:180,rationale:'Submaximal technical exposure; stop or adjust if the movement causes discomfort.'};
}
function addDay(label,items){return {name:label,exercises:items};}
function workload(cfg,p){
 const recovering=['Deload','Recovery','Taper','Assessment'].includes(cfg.phase);
 // A high-activity job, high training-adjacent activity, or calorie deficit
 // warrants a conservative initial assistance dose. Normal recovery does not
 // lose sets solely because the athlete has a moderately physical job.
 const lower=p.recovery==='limited'||p.sleep<6||p.job==='high'||
  p.activity==='high'||p.nutrition==='deficit'||p.experience==='beginner';
 return recovering?1:lower?2:3;
}
function weekPlan(p,index){
 const w=index+1,cfg=CONFIG[p.weeks][index],phase=cfg.phase;
 if(phase==='Assessment'){
  const attempts={};
  for(const lift of LIFTS){
   const max=p.maxes[lift],goal=p.goals[lift],step=p.step;
   const opener=round(max*.92,step),second=round(max*.99,step);
   const third=Math.max(second+step,Math.min(goal,round(max*1.035,step)));
   attempts[lift]={opener,second,third,goal,previousMax:max};
  }
  return {week:w,phase,assessment:true,attempts,
   explanation:'Optional PR assessment, not an automatic maximum test. Attempt selection depends on warm-ups, bar speed, technique and readiness.',
   sessions:[addDay('Test or submaximal assessment',LIFTS.map(lift=>({
    name:lift,role:'assessment',
    sets:[makeSet('opener',attempts[lift].opener,1,7.5),makeSet('second',attempts[lift].second,1,8.5),makeSet('candidate',attempts[lift].third,1,null)],
    rest:300,rationale:'Candidate attempts only; never automatically attempt the third lift.'
   })))]};
 }
 const n=workload(cfg,p),lean=['Deload','Recovery','Taper'].includes(phase);
 const squat=main('Back Squat',p,cfg,w);
 const bench=main('Bench Press',p,cfg,w);
 const deadlift=main('Deadlift',p,cfg,w);
 const squatWeak=p.weakPoints['Back Squat'];
 const benchWeak=p.weakPoints['Bench Press'];
 const quad=p.equipment==='full'?(squatWeak.includes('out-of-hole')?'Leg Press':'Hack Squat'):'Bulgarian Split Squat';
 const chest=p.equipment==='full'?
  (p.focus==='balanced'?'Incline Dumbbell Press':'Machine Chest Press'):
  'Neutral-Grip Dumbbell Press';
 const core=p.equipment==='full'?'Cable Crunch':'Dead Bug';
 const arm=p.equipment==='full'?'Triceps Pushdown':'Dumbbell Triceps Extension';
 const rows=p.equipment==='full'?'Chest-Supported Row':'Dumbbell Row';
 const lat=p.equipment==='full'?'Lat Pulldown':'Pull-Up';
 const days=[
  addDay('Day 1 · Squat',[
   squat,
   support(quad,n,8,8,'Knee-dominant quad assistance with manageable axial demand.'),
   ...(lean?[]:[support(w<=3?'Bulgarian Split Squat':'Leg Extension',n,10,7.5,'Single-leg or quad capacity; reduces near peaking.')]),
   support('45° Back Extension',n,10,7,'Posterior-chain trunk endurance.'),
   support(core,n,12,7.5,'Trunk stability without shoulder-loaded hanging.')
  ]),
  addDay('Day 2 · Bench Press',[
   bench,support(chest,n,8,8,'Chest hypertrophy without excessive barbell specificity.'),
   support(rows,n,10,8,'Horizontal pulling and scapular control.'),
   support(arm,n,10,8,benchWeak.includes('lockout')?'Elbow-extension work complements lockout practice.':'Triceps capacity.'),
   support('Reverse Pec Deck',n,12,8,'Rear-delt and upper-back coverage.')
  ]),
  addDay('Day 3 · Deadlift',[
   deadlift,
   ...(!lean&&w<=7?[support('Romanian Deadlift',p.recovery==='limited'?2:3,8,7,'Hip-hinge practice after deadlifts, moderated for fatigue.')]:[]),
   support(lat,n,10,8,'Vertical pulling.'),
   support(p.equipment==='full'?'Seated Leg Curl':'Sliding Leg Curl',n,10,8,'Knee flexion and hamstring coverage.')
  ])
 ];
 if(p.days>=4){
  const fatigue=lean||w>=9;
  const secondaryReps=fatigue?3:w<=3?5:w<=7?4:3;
  const secondaryCount=fatigue?2:3;
  const pause=round(p.maxes['Back Squat']*(fatigue ? 0.55 : w<=3 ? 0.63 : w<=7 ? 0.68 : 0.70),p.step);
  const close=round(p.maxes['Bench Press']*(fatigue ? 0.55 : w<=3 ? 0.65 : w<=7 ? 0.71 : 0.73),p.step);
  days.push(addDay('Day 4 · Secondary Squat & Bench',[
   variant(squatWeak.includes('hips-first')?'Tempo Squat':'Paused Back Squat',pause,secondaryCount,secondaryReps),
   variant('Close-Grip Bench Press',close,secondaryCount,secondaryReps),
   support(p.equipment==='full'?'Seated Cable Row':'Dumbbell Row',n,10,8,'Back volume.'),
   support('Dumbbell Lateral Raise',n,12,8,'Deltoid coverage.'),
   support('Dumbbell Curl',n,10,8,'Elbow flexors.'),
   support(arm,n,10,8,'Triceps assistance.')
  ]));
 }else{
  // Three-day athletes get modest secondary exposures without another day.
  days[1].exercises.push(variant('Paused Back Squat',round(p.maxes['Back Squat']*.55,p.step),lean?1:2,4));
  days[2].exercises.push(variant('Close-Grip Bench Press',round(p.maxes['Bench Press']*.60,p.step),lean?1:2,5));
 }
 if(p.days===5){
  days.push(addDay('Day 5 · Upper Assistance',[
   support(rows,n,10,8,'Upper back.'),
   support(chest,lean?1:2,10,7,'Low-stress pressing.'),
   support('Dumbbell Curl',n,10,8,'Biceps.'),
   support(arm,n,10,8,'Triceps.')
  ]));
 }
 if(lean)for(const d of days)d.exercises=d.exercises.filter(e=>e.role!=='accessory'||['45° Back Extension','Cable Crunch','Dead Bug','Chest-Supported Row','Dumbbell Row','Lat Pulldown','Pull-Up'].includes(e.name));
 if(p.trainingDays?.length===days.length)
  days.forEach((session,index)=>{session.day=p.trainingDays[index];});
 const warnings=[];
 for(const d of days){
  const names=d.exercises.map(e=>e.name);
  if(new Set(names).size!==names.length)warnings.push('Check repeated exercise in '+d.name);
  // Keep session-length heuristics visible. Do not silently delete primary lifts.
  const estimate=d.exercises.reduce((m,e)=>m+3+e.sets.reduce((time,set)=>time+(set.type==='warmup'?2.5:e.role==='primary'?5:e.role==='secondary'?4:3),0),5);
  d.estimatedMinutes=Math.round(estimate);
  if(estimate>p.minutes)warnings.push(d.name+' could exceed '+p.minutes+' minutes; consider assistance reductions.');
 }
 return {week:w,phase,assessment:false,sessions:days,warnings};
}
function generate(raw){
 const profile=normalize(raw);
 const weeks=Array.from({length:profile.weeks},(_,i)=>weekPlan(profile,i));
 const warnings=[...new Set(weeks.flatMap(w=>w.warnings||[]))];
 if(profile.sleep<6)warnings.unshift('Limited sleep: reduce working-set effort and consider a lower-volume split.');
 if(profile.goals['Back Squat']>profile.maxes['Back Squat']*1.07)warnings.push('Squat PR goal is ambitious; programme does not guarantee this increase.');
 return {version:VERSION,profile,weeks,
  warnings,method:'PR-first powerlifting, phase-based loading, top-set RPE review, fatigue safeguards and optional testing.',
  disclaimers:['Percentages and set counts are starting coaching heuristics, not personalised guarantees.',
   'Optional PR attempts require fresh readiness and technique review.'],
  independent:true};
}
/* Revise the current development cycle without touching logged training.
 * Completed/logged weeks keep their original prescriptions. Future weeks
 * are regenerated deliberately, while the cycle identity is preserved.
 */
function revise(active,input){
 if(!active?.plan?.independent||!Array.isArray(active.plan.weeks)||!Array.isArray(active.logs))
  throw Error('An active standalone 2.0 cycle is required.');
 const old=active.plan.profile;
 const next=generate(input),p=next.profile;
 const cutoff=active.logs.reduce((highest,log)=>{
  const week=Number(log?.week);
  return Number.isInteger(week)&&week>=1&&week<=old.weeks?Math.max(highest,week):highest;
 },0);
 if(cutoff&&(p.weeks!==old.weeks||p.days!==old.days))
  throw Error('Cycle length and training-day count are locked once sessions are logged. Start a new cycle to change them.');
 const oldWeeks=active.plan.weeks;
 if(cutoff>0)for(let i=0;i<Math.min(cutoff,next.weeks.length);i++)next.weeks[i]=oldWeeks[i];
 return {plan:next,preservedThrough:cutoff};
}
function reviewTop(planned,actual,step=2.5){
 if(!planned||!actual||!Number.isFinite(+actual.kg)||+actual.kg<=0||!Number.isInteger(+actual.reps)||
   !Number.isFinite(+actual.rpe)||+actual.rpe<6||+actual.rpe>10)return {status:'insufficient',delta:0,reason:'Enter a valid top-set load, reps and RPE to review the next exposure.'};
 const target=planned.sets.find(s=>s.type==='top');
 if(!target)return {status:'assessment',delta:0,reason:'Test-week attempts are athlete-controlled.'};
 if(+actual.reps<target.reps||+actual.rpe>=9.5)
  return {status:'reduce-review',delta:-step,reason:'Missed reps or very high effort. Consider reducing upcoming load after reviewing technique and recovery.'};
 if(+actual.reps>=target.reps&&+actual.rpe<=target.rpe-1)
  return {status:'increase-candidate',delta:step,reason:'Work was easier than target. Consider a small upward adjustment after confirming repeated performance.'};
 return {status:'on-target',delta:0,reason:'On target. Continue the phase plan unless recovery suggests otherwise.'};
}
root.SX2Engine=Object.freeze({VERSION,LIFTS,DAYS,CONFIG,normalize,generate,revise,reviewTop,round});
if(typeof module!=='undefined'&&module.exports)module.exports=root.SX2Engine;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/exercise-intelligence.js */
if(!window.SXExerciseIntelligence){
/* CORE Exercise Intelligence v0.5 foundation. Anatomy and training
 * relationships are curated classifications; numerical scores are ordinal
 * coaching heuristics, NOT measured fatigue, safety or hypertrophy outcomes. */
(function(root){
'use strict';
const VERSION='0.5.0-exercise';
const EVIDENCE=Object.freeze({
 acsm:{type:'overview of reviews',url:'https://pubmed.ncbi.nlm.nih.gov/41843416/',scope:'General resistance training programming and elastic resistance; not exercise-specific scores.'},
 elastic:{type:'systematic review',url:'https://pubmed.ncbi.nlm.nih.gov/30815258/',scope:'Elastic versus conventional resistance strength outcomes.'},
 cuff:{type:'clinical exercise reference',url:'https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-and-shoulder-conditioning-program/',scope:'Shoulder internal and external rotation anatomy and conditioning; not a diagnosis or rehabilitation prescription.'},
 rows:{type:'biomechanical study',url:'https://pubmed.ncbi.nlm.nih.gov/19197209/',scope:'Lumbar loading differences among the row variations tested.'},
 curls:{type:'longitudinal study',url:'https://pubmed.ncbi.nlm.nih.gov/33009197/',scope:'Seated versus prone leg curls, not universal exercise superiority.'},
 length:{type:'review',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12951042/',scope:'Muscle length and exercise selection including knee flexion and elbow extension.'},
 rp:{type:'coaching guidance',url:'https://help.rpstrength.com/hc/en-us/articles/43549578923415-Exercise-Order',scope:'Exercise order by priority and stimulus-to-fatigue ratio.'},
 nippard:{type:'coaching guidance',url:'https://jeffnippard.com/blogs/news/how-to-get-your-gains-back-after-a-training-break',scope:'Exercise selection and fatigue trade-offs in return-to-training context.'},
 wolf:{type:'coaching guidance',url:'https://wolfcoaching.com/articles/best-exercises',scope:'Individual exercise suitability for hypertrophy.'},
 teo:{type:'coaching guidance',url:'https://ganbarumethod.com/blogs/hybrid-bodybuilding/strength-training-with-mobility',scope:'Integrating warm-ups, movement selection and mobility with resistance training.'}
});
const BAND=['Band Pull-Apart','Band External Rotation','Band Internal Rotation','Band Face Pull','Band Lateral Raise','Band Lateral Walk','Band Pallof Press','Band Row','Band Chest Press','Band Biceps Curl','Band Triceps Pushdown','Band Good Morning','Band Glute Bridge','Band Squat'];
const normal=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const registry=new Map();
const families=new Map();
const split=s=>s?s.split('|'):[];
// Each family: pattern, primary, secondary, joint actions, local/systemic/axial/stability
// scores 1–5, specificity by lift, target hypertrophy suitability, equipment, evidence.
function add(names,pattern,primary,secondary,joints,scores,specificity,hypertrophy,equipment,refs=[],notes=''){
 const family={pattern,primary:split(primary),secondary:split(secondary),jointActions:split(joints),fatigue:{local:scores[0],systemic:scores[1],axial:scores[2],stabilisation:scores[3]},specificity:{squat:specificity[0],bench:specificity[1],deadlift:specificity[2],overheadPress:specificity[3]},hypertrophySuitability:hypertrophy,equipment,evidence:['acsm',...refs],notes,confidence:{anatomy:'curated anatomical classification',ratings:'provisional heuristic'}};
 for(const name of split(names)){const key=normal(name);if(registry.has(key))throw Error('Duplicate profile '+name);registry.set(key,Object.freeze({...family,name}));}
 families.set(pattern,family);
}
add('Back Squat|Pause Squat|Tempo Squat|Box Squat|Safety Bar Squat','squat','Quadriceps|Gluteus maximus|Adductor magnus','Spinal erectors|Abdominal stabilisers','Knee extension|Hip extension|Ankle plantarflexion', [5,5,5,5],[5,0,2,0],4,'barbell',[],'Direct knee-flexion work is still needed; variations differ in specificity.');
add('Front Squat','squat','Quadriceps|Gluteus maximus','Upper back|Spinal erectors|Core','Knee extension|Hip extension|Ankle plantarflexion',[5,4,4,5],[3,0,2,0],4,'barbell');
add('Goblet Squat','squat','Quadriceps|Gluteus maximus','Core|Upper back','Knee extension|Hip extension|Ankle plantarflexion',[4,3,2,3],[2,0,1,0],4,'dumbbell');
add('Smith Machine Squat|Hack Squat','squat','Quadriceps|Gluteus maximus','Adductors','Knee extension|Hip extension|Ankle plantarflexion',[5,3,3,2],[2,0,1,0],5,'machine',[],'External support reduces balance demands; spinal compression is not zero.');
add('Leg Press|Single-Leg Leg Press','squat','Quadriceps|Gluteus maximus','Adductors','Knee extension|Hip extension',[5,3,1,1],[2,0,1,0],5,'machine');
add('Leg Extension|Single-Leg Leg Extension','knee-extension','Quadriceps','','Knee extension',[4,1,1,1],[1,0,0,0],5,'machine');
add('Bulgarian Split Squat|Reverse Lunge|Walking Lunge|Step-Up','single-leg','Quadriceps|Gluteus maximus','Adductors|Gluteus medius|Core','Knee extension|Hip extension|Hip stabilisation',[4,3,2,4],[2,0,1,0],5,'variable');
add('Single-Leg Romanian Deadlift','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Gluteus medius|Grip','Hip extension|Trunk stabilisation',[4,3,2,5],[1,0,3,0],4,'variable');
add('Romanian Deadlift|Stiff-Leg Deadlift','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Grip|Upper back','Hip extension|Trunk stabilisation',[5,4,4,4],[2,0,4,0],5,'barbell', ['length'],'Hip-extension stimulus does not replace knee flexion.');
add('45° Back Extension','hinge','Gluteus maximus|Spinal erectors','Hamstrings','Hip extension|Trunk extension or stabilisation',[4,2,2,2],[1,0,2,0],4,'bodyweight or loaded');
add('Deadlift|Conventional Deadlift|Paused Deadlift|Tempo Deadlift|Deficit Deadlift','deadlift','Gluteus maximus|Hamstrings|Quadriceps','Spinal erectors|Grip|Trapezius|Core','Hip extension|Knee extension|Trunk stabilisation',[5,5,5,5],[2,0,5,0],3,'barbell');
add('Sumo Deadlift','deadlift','Gluteus maximus|Adductor magnus|Quadriceps','Hamstrings|Spinal erectors|Grip|Core','Hip extension|Knee extension|Trunk stabilisation',[5,5,4,4],[2,0,5,0],3,'barbell');
add('Trap Bar Deadlift','deadlift','Quadriceps|Gluteus maximus','Hamstrings|Spinal erectors|Grip|Core','Hip extension|Knee extension|Trunk stabilisation',[5,4,4,4],[3,0,3,0],4,'trap bar');
add('Hip Thrust|Single-Leg Hip Thrust|Glute Bridge','hip-extension','Gluteus maximus','Hamstrings|Core','Hip extension',[4,2,1,2],[1,0,2,0],5,'variable');
add('Cable Kickback','hip-extension','Gluteus maximus','Core|Hamstrings','Hip extension',[3,1,1,2],[0,0,1,0],4,'cable');
add('Lying Leg Curl|Single-Leg Curl','knee-flexion','Hamstrings','Gastrocnemius','Knee flexion',[4,1,1,1],[1,0,1,0],5,'machine',['curls']);
add('Seated Leg Curl','knee-flexion','Hamstrings','Gastrocnemius','Knee flexion',[4,1,1,1],[1,0,1,0],5,'machine',['curls','length'],'Hip flexion lengthens the biarticular hamstrings; longer-length benefits are exercise-specific.');
add('Standing Calf Raise','calf','Gastrocnemius|Soleus','','Ankle plantarflexion',[4,1,2,2],[0,0,0,0],5,'variable');
add('Seated Calf Raise','calf','Soleus','Gastrocnemius','Ankle plantarflexion',[4,1,1,1],[0,0,0,0],4,'machine');
add('Bench Press|Paused Bench Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Scapular stabilisers','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,5,0,2],4,'barbell');
add('Bench Press Static Hold','press-isometric','Triceps|Anterior deltoid','Pectoralis major|Upper back','Elbow and shoulder isometric stabilisation',[3,3,1,4],[0,3,0,1],1,'barbell',[],'Timed hold, not a dynamic bench press repetition or 1RM.');
add('Close-Grip Bench Press','horizontal-press','Triceps|Pectoralis major','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,4,0,2],4,'barbell');
add('Incline Barbell Bench Press','incline-press','Clavicular pectoralis major|Anterior deltoid|Triceps','Scapular stabilisers','Shoulder flexion and horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,3],5,'barbell');
add('Decline Bench Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,1],4,'barbell');
add('Dumbbell Chest Press|Flat Dumbbell Press|Decline Dumbbell Press|Single-Arm Dumbbell Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Scapular stabilisers','Shoulder horizontal adduction|Elbow extension',[4,3,1,4],[0,3,0,1],5,'dumbbell');
add('Incline Dumbbell Chest Press|Incline Dumbbell Press','incline-press','Clavicular pectoralis major|Anterior deltoid|Triceps','Scapular stabilisers','Shoulder flexion and horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,2],5,'dumbbell');
add('Machine Chest Press|Single-Arm Machine Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,2,1,1],[0,2,0,1],5,'machine');
add('Push-Up|Close-Grip Push-Up','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Serratus anterior|Core','Shoulder horizontal adduction|Elbow extension',[3,2,1,3],[0,2,0,1],4,'bodyweight');
add('Weighted Dip|Bench Dip','dip','Triceps|Pectoralis major','Anterior deltoid','Shoulder extension and flexion|Elbow extension',[4,3,1,3],[0,2,0,1],4,'bodyweight or loaded',[],'Shoulder extension tolerance varies; do not force uncomfortable depth.');
add('Chest Fly|Dumbbell Fly|Incline Dumbbell Fly','chest-fly','Pectoralis major','Anterior deltoid','Shoulder horizontal adduction',[4,1,1,3],[0,1,0,0],4,'variable');
add('Machine Chest Fly','chest-fly','Pectoralis major','Anterior deltoid','Shoulder horizontal adduction',[4,1,1,1],[0,1,0,0],5,'machine');
add('Cable Crossover|Single-Arm Cable Fly','chest-fly','Pectoralis major','Anterior deltoid|Core','Shoulder horizontal adduction',[4,1,1,2],[0,1,0,0],5,'cable');
add('Overhead Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius|Core','Shoulder elevation|Elbow extension',[4,3,3,4],[0,2,0,5],4,'barbell');
add('Seated Barbell Shoulder Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius','Shoulder elevation|Elbow extension',[4,3,2,3],[0,2,0,4],4,'barbell');
add('Seated Dumbbell Shoulder Press|Single-Arm Dumbbell Shoulder Press|Arnold Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius','Shoulder elevation|Elbow extension',[4,3,2,3],[0,2,0,3],5,'dumbbell');
add('Smith Machine Shoulder Press|Machine Shoulder Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid','Shoulder elevation|Elbow extension',[4,2,1,1],[0,2,0,2],5,'machine');
add('Lateral Raise|Dumbbell Lateral Raise|Single-Arm Dumbbell Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,2],[0,0,0,1],5,'dumbbell');
add('Cable Lateral Raise|Single-Arm Cable Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,2],[0,0,0,1],5,'cable');
add('Machine Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,1],[0,0,0,1],5,'machine');
add('Rear Delt Fly','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,2,2],[0,1,0,0],4,'variable');
add('Cable Rear Delt Fly|Single-Arm Cable Rear Delt Fly','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,1,2],[0,1,0,0],5,'cable');
add('Iso Rear Delt Fly|Rear Delt Reverse Fly|Reverse Pec Deck','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,1,1],[0,1,0,0],5,'machine');
add('Face Pull','face-pull','Posterior deltoid|Middle trapezius|Rhomboids','External rotators|Biceps','Shoulder horizontal abduction|Scapular retraction|External rotation',[3,1,1,2],[0,1,0,0],4,'cable');
add('Upright Row','upright-row','Lateral deltoid|Upper trapezius','Biceps','Shoulder abduction|Elbow flexion',[4,2,2,2],[0,0,0,1],4,'variable');
add('Barbell Row|Pendlay Row','row','Latissimus dorsi|Rhomboids|Middle trapezius','Biceps|Posterior deltoid|Spinal erectors|Grip','Shoulder extension|Elbow flexion|Trunk stabilisation',[4,4,4,4],[1,1,2,0],4,'barbell',['rows']);
add('Dumbbell Row|Single-Arm Dumbbell Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid|Grip|Core','Shoulder extension|Elbow flexion|Trunk stabilisation',[4,3,2,3],[0,1,1,0],5,'dumbbell',[],'Support and trunk position influence fatigue.');
add('Chest-Supported Row|Machine High Row|Single-Arm Machine Row|Iso-Lateral Row','row','Latissimus dorsi|Rhomboids|Middle trapezius','Biceps|Posterior deltoid|Grip','Shoulder extension|Scapular retraction|Elbow flexion',[4,2,1,1],[0,1,1,0],5,'machine',[],'Assumes chest support where provided.');
add('Single-Arm Cable Row|Seated Cable Row|Wide-Grip Seated Cable Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid|Core','Shoulder extension|Scapular retraction|Elbow flexion',[4,2,2,2],[0,1,1,0],5,'cable');
add('Lat Pulldown|Neutral-Grip Lat Pulldown|Close-Grip Lat Pulldown|Single-Arm Lat Pulldown','vertical-pull','Latissimus dorsi|Teres major','Biceps|Upper back|Grip','Shoulder adduction and extension|Elbow flexion',[4,2,1,2],[0,1,1,0],5,'cable');
add('Pull-Up|Chin-Up|Assisted Pull-Up','vertical-pull','Latissimus dorsi|Biceps','Teres major|Upper back|Grip|Core','Shoulder adduction and extension|Elbow flexion',[4,3,1,3],[0,1,1,0],5,'bodyweight or assisted');
add('Straight-Arm Pulldown','shoulder-extension','Latissimus dorsi|Teres major','Triceps long head|Core','Shoulder extension',[4,1,1,2],[0,0,0,0],4,'cable');
add('Barbell Curl|EZ-Bar Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis|Grip','Elbow flexion',[4,1,1,2],[0,0,0,0],5,'barbell');
add('Dumbbell Curl|Alternating Dumbbell Curl|Concentration Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis|Grip','Elbow flexion|Forearm supination',[4,1,1,2],[0,0,0,0],5,'dumbbell');
add('Hammer Curl|Cross-Body Hammer Curl','elbow-flexion','Brachialis|Brachioradialis|Biceps brachii','Grip','Elbow flexion',[4,1,1,2],[0,0,0,0],5,'dumbbell');
add('Machine Preacher Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'machine');
add('Preacher Curl|Single-Arm Preacher Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'variable');
add('Single-Arm Cable Curl|Cable Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'cable');
add('Machine Tricep Extension','elbow-extension','Triceps','','Elbow extension',[4,1,1,1],[0,1,0,1],5,'machine');
add('Triceps Pushdown|Triceps Pushdown (Bar)|Triceps Pushdown (Rope)|Single-Arm Triceps Pushdown','elbow-extension','Triceps','','Elbow extension',[4,1,1,1],[0,1,0,1],5,'cable');
add('Overhead Triceps Extension|Single-Arm Overhead Triceps Extension','overhead-elbow-extension','Triceps long head|Triceps lateral and medial heads','Shoulder stabilisers','Elbow extension|Sustained shoulder flexion',[4,1,1,2],[0,1,0,1],5,'variable',['length']);
add('Skull Crusher|Dumbbell Skull Crusher','elbow-extension','Triceps','Shoulder stabilisers','Elbow extension',[4,1,1,2],[0,1,0,1],5,'variable');
add('Ab Wheel','anti-extension','Rectus abdominis|Obliques','Lats|Shoulders','Trunk anti-extension|Shoulder flexion',[4,2,1,4],[1,0,1,0],4,'ab wheel');
add('Cable Crunch','trunk-flexion','Rectus abdominis','Obliques','Trunk flexion',[4,1,1,1],[0,0,0,0],5,'cable');
add('Decline Sit-Up','trunk-flexion','Rectus abdominis|Hip flexors','Obliques','Trunk flexion|Hip flexion',[4,2,1,2],[0,0,0,0],4,'bodyweight or loaded');
add('Hanging Knee Raise|Hanging Leg Raise','hip-flexion','Hip flexors|Rectus abdominis','Grip|Shoulder stabilisers','Hip flexion|Posterior pelvic tilt',[4,2,1,4],[0,0,0,0],4,'bodyweight');
add('Plank','anti-extension','Rectus abdominis|Obliques','Glutes|Shoulder stabilisers','Trunk anti-extension',[3,1,1,3],[1,0,1,0],3,'bodyweight');
add('Side Plank','anti-lateral-flexion','Obliques|Quadratus lumborum','Gluteus medius|Shoulder stabilisers','Trunk anti-lateral-flexion',[3,1,1,3],[1,0,1,0],3,'bodyweight');
add('Pallof Press','anti-rotation','Obliques|Trunk stabilisers','Shoulders','Trunk anti-rotation',[3,1,1,2],[1,0,1,0],3,'cable');
add('Single-Arm Farmer Carry|Farmer Carry','carry','Grip|Trapezius|Trunk stabilisers','Glutes|Calves','Trunk stabilisation|Grip isometric',[4,3,4,4],[1,0,2,0],3,'dumbbell');
add('Band Pull-Apart','rear-delt','Posterior deltoid|Rhomboids|Middle trapezius','External rotators','Shoulder horizontal abduction|Scapular retraction',[3,1,1,1],[0,1,0,0],3,'band',['elastic']);
add('Band External Rotation','external-rotation','Infraspinatus|Teres minor','Posterior deltoid','Shoulder external rotation',[3,1,1,1],[0,0,0,0],3,'band',['elastic','cuff']);
add('Band Internal Rotation','internal-rotation','Subscapularis','Pectoralis major|Latissimus dorsi|Anterior deltoid','Shoulder internal rotation',[3,1,1,1],[0,0,0,0],3,'band',['elastic','cuff']);
add('Band Face Pull','face-pull','Posterior deltoid|Rhomboids|Middle trapezius','External rotators|Biceps','Shoulder horizontal abduction|Scapular retraction|External rotation',[3,1,1,2],[0,1,0,0],3,'band',['elastic']);
add('Band Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[3,1,1,2],[0,0,0,0],4,'band',['elastic']);
add('Band Lateral Walk','hip-abduction','Gluteus medius|Gluteus minimus','Tensor fasciae latae|Core','Hip abduction|Hip stabilisation',[3,1,1,2],[0,0,0,0],3,'band',['elastic']);
add('Band Pallof Press','anti-rotation','Obliques|Trunk stabilisers','Shoulders','Trunk anti-rotation',[3,1,1,2],[0,0,0,0],3,'band',['elastic']);
add('Band Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid','Shoulder extension|Elbow flexion',[3,1,1,2],[0,1,0,0],4,'band',['elastic']);
add('Band Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[3,1,1,2],[0,1,0,0],4,'band',['elastic']);
add('Band Biceps Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[3,1,1,1],[0,0,0,0],4,'band',['elastic']);
add('Band Triceps Pushdown','elbow-extension','Triceps','','Elbow extension',[3,1,1,1],[0,1,0,0],4,'band',['elastic']);
add('Band Good Morning','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Core','Hip extension|Trunk stabilisation',[3,2,2,3],[1,0,1,0],3,'band',['elastic']);
add('Band Glute Bridge','hip-extension','Gluteus maximus','Hamstrings|Core','Hip extension',[3,1,1,1],[0,0,1,0],4,'band',['elastic']);
add('Band Squat','squat','Quadriceps|Gluteus maximus','Adductors|Core','Knee extension|Hip extension',[3,2,2,2],[1,0,0,0],3,'band',['elastic']);
const aliases={machinebicepcurl:'Machine Preacher Curl',machinebicepscurl:'Machine Preacher Curl',lifefitnessbicepcurl:'Machine Preacher Curl',lifefitnessbicepscurl:'Machine Preacher Curl',machinetricepsextension:'Machine Tricep Extension',lifefitnesstricepextension:'Machine Tricep Extension',lifefitnesstricepsextension:'Machine Tricep Extension',squat:'Back Squat',pausedbacksquat:'Pause Squat',pausedsquat:'Pause Squat',calfraise:'Standing Calf Raise',backextension:'45° Back Extension',dumbbellshoulderpress:'Seated Dumbbell Shoulder Press',chestsupportedrow:'Chest-Supported Row',tricepspushdown:'Triceps Pushdown (Bar)'};
function get(name){return registry.get(normal(name))||registry.get(normal(aliases[normal(name)]))||null;}
function isBand(name){return get(name)?.equipment==='band';}
function register(profile){
 // New movements must supply a reviewed complete profile; never fabricate one.
 if(!profile?.name||!profile.pattern||!Array.isArray(profile.primary)||!profile.primary.length||!Array.isArray(profile.secondary)||!Array.isArray(profile.jointActions)||!profile.jointActions.length||!profile.equipment||!profile.confidence||!Array.isArray(profile.evidence)||!profile.evidence.length||profile.evidence.some(id=>!EVIDENCE[id])||!['local','systemic','axial','stabilisation'].every(k=>Number.isInteger(profile.fatigue?.[k])&&profile.fatigue[k]>=1&&profile.fatigue[k]<=5)||!['squat','bench','deadlift','overheadPress'].every(k=>Number.isInteger(profile.specificity?.[k])&&profile.specificity[k]>=0&&profile.specificity[k]<=5)||!Number.isInteger(profile.hypertrophySuitability)||profile.hypertrophySuitability<1||profile.hypertrophySuitability>5)throw Error('Incomplete exercise intelligence profile.');
 const key=normal(profile.name);if(registry.has(key))throw Error('Profile already exists.');
 registry.set(key,Object.freeze(JSON.parse(JSON.stringify(profile))));return get(profile.name);
}

// Complementary variants share a movement objective, but are not identical
// performance measures. These rationales are anatomy/coaching heuristics.
const complementaryPairs=Object.freeze([
 ['Seated Leg Curl','Lying Leg Curl','Different hip position during knee flexion'],
 ['Dumbbell Curl','Preacher Curl','Different upper-arm support and position'],
 ['Dumbbell Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Preacher Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Cable Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Lat Pulldown','Neutral-Grip Lat Pulldown','Different grip during vertical pulling']
]);
function complementaryVariant(name,alternative){
 const x=get(name),y=get(alternative);
 if(!x||!y||x.pattern!==y.pattern)return null;
 const pair=complementaryPairs.find(([a,b])=>normal(a)===normal(x.name)&&normal(b)===normal(y.name)||normal(b)===normal(x.name)&&normal(a)===normal(y.name));
 if(!pair)return null;
 return {from:x.name,to:y.name,reason:pair[2],samePattern:true,independentProgression:true,heuristic:true};
}

function relationship(a,b){
 const x=get(a),y=get(b);if(!x||!y)return {known:false};
 const shared=x.primary.filter(m=>y.primary.includes(m));
 const patternOverlap=x.pattern===y.pattern,axialOverlap=Math.min(x.fatigue.axial,y.fatigue.axial)>=3;
 const complementary=(x.pattern==='hinge'||x.pattern==='deadlift'||x.pattern==='squat')&&y.pattern==='knee-flexion'||(y.pattern==='hinge'||y.pattern==='deadlift'||y.pattern==='squat')&&x.pattern==='knee-flexion';
 return {known:true,sharedPrimary:shared,patternOverlap,axialOverlap,complementary,review:!complementary&&(axialOverlap||patternOverlap&&shared.length>0),note:complementary?'Hip and knee demands are complementary.':axialOverlap?'Review combined trunk/spinal demand.':patternOverlap?'Review duplication, volume and purpose.':'No obvious pattern duplication; evaluate dose and individual response.'};
}
function audit(sessions=[],options={}){
 const issues=[],unknown=new Set(),demand=[];
 const working=e=>Array.isArray(e.sets)?e.sets.filter(s=>!/^warm[\s-]*up$/i.test(s.type||'')).length:Math.max(0,Number(e.sets)||0);
 for(const day of sessions){
  const entries=(day.exercises||[]).map(e=>({e,p:get(e.name),sets:working(e)})).filter(x=>x.sets>0);
  const total={day:day.name||day.title||day.id,axial:0,systemic:0,local:{}};
  for(const x of entries){if(!x.p){unknown.add(x.e.name);continue;}const effort=Number(x.e.targetRpe)||8,scale=Math.max(.4,Math.min(1.2,(effort-4)/4));const dose=x.sets*scale;total.axial+=x.p.fatigue.axial*dose;total.systemic+=x.p.fatigue.systemic*dose;for(const m of x.p.primary)total.local[m]=(total.local[m]||0)+dose*x.p.fatigue.local;}
  for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
   const a=entries[i],b=entries[j],rel=relationship(a.e.name,b.e.name);
   if(!rel.known||!rel.review||a.sets+b.sets<5)continue;
   issues.push({day:total.day,exercises:[a.e.name,b.e.name],code:rel.axialOverlap?'axial-overlap':'pattern-overlap',message:rel.note,advisory:true});
  }
  demand.push(total);
 }
 const days=options.trainingDays||[],dow={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6},known=days.length===demand.length&&days.every(d=>Object.hasOwn(dow,d))&&new Set(days).size===days.length;
 if(known&&!options.recovery)for(let i=0;i<demand.length;i++)for(let j=0;j<demand.length;j++)if((dow[days[j]]-dow[days[i]]+7)%7===1&&demand[i].axial>=15&&demand[j].axial>=15)issues.push({code:'adjacent-axial',day:demand[i].day+' / '+demand[j].day,message:'Review adjacent demanding trunk workloads.',advisory:true});
 return {version:VERSION,goal:options.goal||'unspecified',issues,unknown:[...unknown],demand,scheduleKnown:known,heuristic:true};
}
const api=Object.freeze({VERSION,EVIDENCE,coachingPrinciples:Object.freeze(['rp','nippard','wolf','teo']),BAND:Object.freeze(BAND),get,isBand,register,relationship,complementaryVariant,audit,list:()=>[...registry.values()],coverage:names=>({missing:names.filter(n=>!get(n)),covered:names.filter(n=>!!get(n)).length})});
root.SXExerciseIntelligence=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/programme-optimisation.js */
if(!window.SXCoreOptimisation){
/* CORE 0.5: evidence-linked, bounded candidate correction. Pure, deterministic.
 * Ordinal scores and starting ranges are heuristics, not physiological measurements.
 * No active/completed prescriptions or mandatory strength lifts are modified. */
(function(root){
'use strict';
const VERSION='0.5.0',I=root.SXExerciseIntelligence||(typeof require==='function'?require('./exercise-intelligence.js'):null);
if(!I)throw Error('Exercise Intelligence required');
const EVIDENCE=Object.freeze({
 ACSM:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/41843416/',claim:'Progressive resistance training; heavier loading favours strength; sufficient volume supports hypertrophy.'},
 DOSE:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/41343037/',claim:'Volume response has diminishing returns; indirect sets matter.'},
 ORDER:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/32077380/',claim:'Strength gains tend to favour exercises placed earlier.'},
 MACHINE:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/37582807/',claim:'Machine and free weight hypertrophy are comparable on average; strength is specific.'},
 VARIATION:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/35438660/',claim:'Purposeful rather than random exercise variation.'},
 EFFORT:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/38970765/',claim:'Exploratory meta-regression: proximity to failure may affect hypertrophy and strength differently.'},
 CURL:{grade:'B',url:'https://doi.org/10.1249/MSS.0000000000002523',claim:'Seated curls outperformed prone curls for biarticular hamstring growth in one trial.'},
 TRICEPS:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/35819335/',claim:'Overhead elbow extension outperformed neutral arm position in one trial.'},
 GLUTES:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/37877099/',claim:'Squats and hip thrusts produced similar glute growth but distinct thigh and strength adaptations in the study.'},
 RECOVERY:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/30779596/',claim:'Similar recovery time course after tested squat, bench and deadlift protocols.'},
 FAILURE:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/28965198/',claim:'Training to failure may increase recovery demand relative to nonfailure protocols.'},
 ROW:{grade:'C',url:'https://pubmed.ncbi.nlm.nih.gov/19197209/',claim:'Lumbar loading differs across the tested rowing variants.'},
 OREB:{grade:'D',url:'https://www.youtube.com/watch?v=tjC6ilWMEMM',claim:'Coaching guidance on exercise sequencing, structural balance and redundancy.'},
 RP:{grade:'D',url:I.EVIDENCE.rp.url,claim:'Coaching framework for exercise priority and stimulus-to-fatigue tradeoffs.'},
 NIPPARD:{grade:'D',url:I.EVIDENCE.nippard.url,claim:'Coaching perspective on exercise selection and fatigue.'},
 WOLF:{grade:'D',url:I.EVIDENCE.wolf.url,claim:'Coaching perspective on individual exercise suitability.'},
 TEO:{grade:'D',url:I.EVIDENCE.teo.url,claim:'Coaching perspective on movement selection and preparation.'},
 HEURISTIC:{grade:'E',url:null,claim:'Engine-specific scoring weights, volume bands and correction limits are not validated physiological constants.'}
});
const norm=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const finite=v=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(Number(v));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const copy=o=>JSON.parse(JSON.stringify(o));
const groups=['Chest','Back','Quads','Hamstrings','Glutes','Front delts','Side delts','Rear delts','Biceps','Triceps','Calves','Core'];
const targets={bodybuilding:{Chest:[8,16],Back:[8,16],Quads:[8,16],Hamstrings:[6,12],Glutes:[5,12],'Front delts':[3,10],'Side delts':[4,12],'Rear delts':[4,12],Biceps:[4,12],Triceps:[4,12],Calves:[4,10],Core:[4,10]},powerbuilding:{Chest:[7,14],Back:[8,15],Quads:[6,13],Hamstrings:[5,11],Glutes:[4,11],'Front delts':[3,8],'Side delts':[4,10],'Rear delts':[4,10],Biceps:[4,10],Triceps:[4,10],Calves:[3,9],Core:[3,9]},powerlifting:{Chest:[4,12],Back:[5,12],Quads:[4,11],Hamstrings:[4,10],Glutes:[3,10],'Front delts':[2,8],'Side delts':[2,8],'Rear delts':[2,8],Biceps:[2,8],Triceps:[3,9],Calves:[2,8],Core:[3,8]}};
function band(g,goal,experience,priority=null){const bounds=(targets[goal]||targets.powerbuilding)[g];if(!bounds)return null;const [lo,hi]=bounds;const f=experience==='beginner'?.7:experience==='advanced'?1.1:experience==='experienced'?1.03:1;const extra=goal==='bodybuilding'&&g===priority?2:0;return {min:Math.max(2,Math.round(lo*f))+extra,max:Math.max(3,Math.round(hi*f))+extra};}
function evidenceFor(name){const p=I.get(name);if(!p)return null;const refs=['ACSM','MACHINE','VARIATION','HEURISTIC'];if(p.pattern==='knee-flexion')refs.push('CURL');if(['elbow-extension','overhead-elbow-extension'].includes(p.pattern))refs.push('TRICEPS');if(['squat','hip-extension'].includes(p.pattern))refs.push('GLUTES');if(p.pattern==='row')refs.push('ROW');return {name:p.name,anatomy:{grade:'C',status:'curated; exercise-level source review incomplete'},ratings:{grade:'E',status:'ordinal coaching heuristics'},claims:refs.map(id=>({id,...EVIDENCE[id]}))};}
const isWarm=s=>/^(warm[\s-]*up|w)$/i.test(String(s?.type||''));
const valid=s=>s&&!isWarm(s)&&s.done!==false&&finite(s.weight)&&Number(s.weight)>0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&finite(s.rpe)&&Number(s.rpe)>=6&&Number(s.rpe)<=10;
function athleteResponse(logs=[],opts={}){
 const records=new Map(),until=finite(opts.beforeWeek)?Number(opts.beforeWeek):Infinity;
 for(const l of logs){if(l.skipped||l.week===12||Number(l.week)>=until||!Number.isFinite(Date.parse(l.completedAt||l.date||'')))continue;
  for(const e of l.exercises||[]){if(e.compound||e.calibration||e.phase==='Recovery & review'||!finite(e.targetRpe)||!finite(e.targetReps)||!Number.isInteger(e.sets)||e.sets<1)continue;
   const a=(e.actual||[]).filter(valid);if(a.length!==e.sets)continue;
   const kg=Number(a[0].weight);if(!a.every(s=>Number(s.weight)===kg))continue;
   const reps=a.reduce((v,s)=>v+Number(s.reps),0)/a.length,rpe=a.reduce((v,s)=>v+Number(s.rpe),0)/a.length;
   const key=[norm(e.name),e.equipmentId||'',e.sets].join('|');const date=Date.parse(l.completedAt||l.date);const row={key,date,week:l.week,kg,reps,rpe,count:e.sets,target:Number(e.targetRpe),goal:Number(e.targetReps),hard:a.some(s=>Number(s.reps)<Number(e.targetReps)||Number(s.rpe)>Number(e.targetRpe)+1),name:e.name};
   const id=key+'|'+String(l.id??date);const prev=records.get(id);if(!prev||prev.date<date)records.set(id,row);
  }
 }
 const byExercise={};for(const r of records.values())(byExercise[r.key]??=[]).push(r);
 const results={};for(const [k,rs] of Object.entries(byExercise)){const recent=rs.sort((a,b)=>a.date-b.date).slice(-3);if(recent.length<3)continue;
  const [a,b,c]=recent;const comparable=recent.every(r=>r.kg===a.kg&&r.goal===a.goal&&Math.abs(r.target-a.target)<=.5);
  if(!comparable)continue;
  const hard=b.hard&&c.hard;const improving=c.reps>a.reps+.25||c.rpe<a.rpe-.5;const stable=Math.abs(c.reps-a.reps)<=.25&&Math.abs(b.reps-a.reps)<=.25&&recent.every(r=>!r.hard&&r.rpe<=r.target);
  results[k]={observations:3,status:hard?'repeated-difficulty':improving?'improving':stable?'stable-tolerated':'uncertain',confidence:'limited comparable history',lastWeek:c.week};
 }
 return {observations:records.size,byExercise:results};
}
function dose(ex,profile,max){
 const reps=finite(ex.targetReps)?Number(ex.targetReps):parseInt(ex.reps,10)||8;
 const rpe=finite(ex.targetRpe)?Number(ex.targetRpe):8;
 const relative=finite(ex.weight)&&Number(max)>0?clamp(Number(ex.weight)/Number(max),.2,1.1):null;
 const effort=clamp(.55+(rpe-6)*.17,.4,1.3);
 const axial=profile.fatigue.axial*ex.sets*effort*(relative===null?1:clamp(.65+relative*.55,.75,1.25));
 const systemic=profile.fatigue.systemic*ex.sets*effort*clamp(.8+reps/40,.85,1.35);
 return {axial,systemic,effort,relative,reps};
}
function measure(sessions,options){
 const {role,profile=I.get,goal,experience,trainingDays=[],lifts={}}=options,coverage=Object.fromEntries(groups.map(g=>[g,{direct:0,indirect:0,effective:0}]));
 let score=0;const issues=[],days=[];
 for(const s of sessions){let axial=0,systemic=0;const local={},items=s.exercises||[];
  for(const e of items){const p=profile(e.name),r=role(e.name);if(coverage[r.m]){coverage[r.m].direct+=e.sets;local[r.m]=(local[r.m]||0)+e.sets;}
   for(const [g,v] of Object.entries(r.secondary||{}))if(coverage[g]){coverage[g].indirect+=v*e.sets;local[g]=(local[g]||0)+v*e.sets;}
   if(!p)continue;const cost=dose(e,p,lifts[e.name]?.max);axial+=cost.axial;systemic+=cost.systemic;
  }
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j],rel=I.relationship(a.name,b.name);if(!rel.known||rel.complementary)continue;
   if(rel.axialOverlap&&a.sets+b.sets>=5){const penalty=1.7*Math.min(a.sets,b.sets);score+=penalty;issues.push({code:'axial-overlap',day:s.id,exercises:[a.name,b.name],penalty,evidence:['ROW','OREB','HEURISTIC']});}
   if(rel.patternOverlap&&rel.sharedPrimary.length&&a.sets+b.sets>6){const penalty=(a.sets+b.sets-6)*.7;score+=penalty;issues.push({code:'redundant-pattern',day:s.id,exercises:[a.name,b.name],penalty,evidence:['VARIATION','OREB','HEURISTIC']});}
  }
  days.push({id:s.id,axial,systemic,local});
 }
 for(const g of groups){const v=coverage[g];v.effective=v.direct+v.indirect;const b=band(g,goal,experience,options.priority);v.range=b;const low=Math.max(0,b.min-v.effective),high=Math.max(0,v.effective-b.max);
  if(low){const penalty=low**2*(goal==='bodybuilding'?(options.priority===g?1.65:1.1):.8);score+=penalty;issues.push({code:'low-stimulus',muscle:g,penalty,evidence:['DOSE','HEURISTIC']});}
  if(high){const penalty=high**2*.8;score+=penalty;issues.push({code:'high-workload',muscle:g,penalty,evidence:['DOSE','HEURISTIC']});}
 }
 const dow={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6};
 if(trainingDays.length===days.length&&new Set(trainingDays).size===days.length&&trainingDays.every(x=>Object.hasOwn(dow,x)))for(let i=0;i<days.length;i++)for(let j=0;j<days.length;j++)if((dow[trainingDays[j]]-dow[trainingDays[i]]+7)%7===1){
  const a=days[i],b=days[j];const penalty=Math.max(0,Math.min(a.axial,b.axial)-16)*.6; if(penalty){score+=penalty;issues.push({code:'adjacent-axial',days:[a.id,b.id],penalty,evidence:['RECOVERY','HEURISTIC']});}
  for(const g of groups){const overlap=Math.min(a.local[g]||0,b.local[g]||0);score+=Math.max(0,overlap-3)**2*.35;}
 }
 const patterns=sessions.flatMap(s=>s.exercises).map(e=>I.get(e.name)?.pattern);
 if(!patterns.includes('knee-flexion')){score+=25;issues.push({code:'missing-knee-flexion',penalty:25,evidence:['CURL','GLUTES']});}
 return {score,coverage,issues,days,heuristic:true};
}
function optimisePowerWeek(sessions,options={}){
 const {role,cap,goal='powerbuilding',experience='intermediate',week=1,start=0,lockedId,logs=[],lifts={},allowedNames=[],prescribe}=options;
 if(typeof role!=='function'||typeof prescribe!=='function'||!Number.isFinite(cap)||week===12||options.recovery)return {sessions,changes:[],skipped:true};
 const o={...options,goal,experience},original=copy(sessions),work=copy(sessions),before=measure(original,o),changes=[];
 const response=athleteResponse(logs,{beforeWeek:week});
 const eligible=s=>s.id>=start&&s.id!==lockedId;
 const protect=e=>e.compound||e.protectedPrescription||e.calibration;
 const total=s=>s.exercises.reduce((a,e)=>a+e.sets,0);
 const directFloor=Object.fromEntries(groups.map(g=>[g,Math.min(before.coverage[g].direct,g==='Side delts'||g==='Rear delts'||g==='Hamstrings'||g==='Calves'||g==='Core'?2:1)]));
 const legal=plan=>plan.every(s=>total(s)<=cap&&s.exercises.length&&new Set(s.exercises.map(e=>norm(e.name))).size===s.exercises.length);
 const floorOk=m=>groups.every(g=>m.coverage[g].direct>=directFloor[g]);
 let current=before;const touched=new Set(),changedMuscle=new Set();
 const alternatives={'Barbell Row':'Chest-Supported Row','Pendlay Row':'Chest-Supported Row','Single-Arm Dumbbell Row':'Chest-Supported Row','Lying Leg Curl':'Seated Leg Curl','Dumbbell Shoulder Press':'Machine Shoulder Press','Triceps Pushdown':'Overhead Triceps Extension'};
 const comparableHistory=name=>logs.some(l=>!l.skipped&&(l.exercises||[]).some(e=>norm(e.name)===norm(name)&&(e.actual||[]).some(valid)));
 // A bounded local search. No automatic reduction of productive work simply to erase an advisory.
 for(let iteration=0;iteration<4;iteration++){
  let best=null;
  function tryCandidate(si,ei,replacement,kind,reason,refs,bonus=0){
   const s=work[si],e=s.exercises[ei],key=s.id+'|'+norm(e.name),g=role(e.name).m;
   if(touched.has(key)||changedMuscle.has(g)||!eligible(s)||protect(e))return;
   const trial=copy(work);trial[si].exercises[ei]=replacement;
   if(!legal(trial))return;
   const m=measure(trial,o);if(!floorOk(m))return;
   // No correction may worsen the aggregate objective merely to receive a preference bonus.
   const gain=current.score-m.score;
   if(gain<-.00001||gain+bonus<.05)return;
   const rank=gain+bonus;
   if(!best||rank>best.rank+1e-8)best={si,ei,replacement,kind,reason,refs,rank,m,key,g,before:e};
  }
  for(let si=0;si<work.length;si++){const s=work[si];if(!eligible(s))continue;
   for(let ei=0;ei<s.exercises.length;ei++){const e=s.exercises[ei];if(protect(e)||!I.get(e.name))continue;
    const g=role(e.name).m,v=current.coverage[g];if(!v)continue;
    const k=[norm(e.name),e.equipmentId||'',e.sets].join('|'),r=response.byExercise[k];
    const alt=alternatives[e.name];
    if(alt&&allowedNames.includes(alt)&&!s.exercises.some(x=>x.name===alt)&&!comparableHistory(e.name)){
     const seated=e.name==='Lying Leg Curl',hasSeated=work.some(d=>d.exercises.some(x=>x.name==='Seated Leg Curl'));
     const axial=current.issues.some(x=>x.code==='axial-overlap'&&x.day===s.id&&x.exercises.includes(e.name));
     const overhead=e.name==='Triceps Pushdown'&&goal!=='powerlifting'&&experience!=='beginner'&&!work.some(d=>d.exercises.some(x=>x.name==='Overhead Triceps Extension'));
     if((seated&&!hasSeated&&goal!=='powerlifting')||axial||overhead){
      const fresh=prescribe({...e,name:alt,weight:null},week,logs);
      tryCandidate(si,ei,fresh,'substitution',seated?'Prefer seated knee flexion where suitable; retain variation when already covered.':overhead?'Include overhead elbow extension where suitable; preserve established alternatives.':'Retain movement stimulus with lower unsupported trunk demand.',seated?['CURL','VARIATION']:overhead?['TRICEPS','VARIATION']:['ROW','MACHINE','OREB'],seated||overhead?.25:0);
     }
    }
    if(e.sets>2&&v.effective>v.range.max&&r?.status!=='improving')tryCandidate(si,ei,{...e,sets:e.sets-1},'volume-reduce','Reduce an above-range accessory dose while retaining direct coverage.',['DOSE','HEURISTIC']);
    if(e.sets>2&&r?.status==='repeated-difficulty'&&r.lastWeek===week-1&&v.effective-1>=v.range.min)tryCandidate(si,ei,{...e,sets:e.sets-1},'response-reduce','Three comparable observations; two recent difficult exposures. Trial one fewer set.',['FAILURE','HEURISTIC'],.3);
    if(e.sets<4&&v.effective<v.range.min&&total(s)<cap&&r?.status!=='repeated-difficulty'&&I.get(e.name).fatigue.axial<=2&&r?.status!=='improving'){
     // Cold-start correction fills clear coverage gaps within existing session budget.
     if(!logs.length||r?.status==='stable-tolerated')tryCandidate(si,ei,{...e,sets:e.sets+1},'volume-add','Address low estimated stimulus within the existing session budget.',['DOSE','HEURISTIC']);
    }
   }
  }
  if(!best)break;
  const e=best.replacement;work[best.si].exercises[best.ei]={...e,adaptiveReason:[e.adaptiveReason,best.reason].filter(Boolean).join(' '),coreOptimisation:{version:VERSION,reason:best.reason,evidence:best.refs}};
  changes.push({day:work[best.si].id,kind:best.kind,from:best.before.name,to:e.name,setsBefore:best.before.sets,setsAfter:e.sets,reason:best.reason,evidence:best.refs});
  touched.add(best.key);changedMuscle.add(best.g);current=best.m;
 }
 return {sessions:work,changes,before:before.score,after:current.score,remaining:current.issues,coverage:current.coverage,response,heuristic:true};
}
const api=Object.freeze({VERSION,EVIDENCE,evidenceFor,band,athleteResponse,dose,measure,optimisePowerWeek});
root.SXCoreOptimisation=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/programming-engine.js */
if(!window.SXCore){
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
 methodology,responseProfile,phaseDecision,fatigueAudit,compoundSupportAudit,restAdvice,restTrend,profile,workingCount,assessTop,auditWeek,techniqueOptions,techniquePriorities,selectTechnique,inheritedSupport,inheritedCoverage,inheritedLoadAdvice,recommendAssistance,substituteAssistance,warmup,athleteModel,reviewBlock,volumeDecision,optimiseWeek});root.SXCore=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* AscensionX2/next-engine.js */
if(!window.SXNextEngine){
/* Independent next-generation programme preview. No storage or live workout writes.
 * Uses SX2Engine for technique-informed exercise selection and scheduling;
 * primary lifts use explicit TM-based phase tables. */
(function(root){
'use strict';
const base=root.SX2Engine||(typeof require==='function'?require('./engine.js'):null);
const core=root.SXCore||(typeof require==='function'?require('../assets/core/programming-engine.js'):null);
const LIFTS=base.LIFTS;
const priorities=core.techniquePriorities;

const E=(phase,pct,reps,backPct,backSets,backReps,rpe)=>({phase,pct,reps,backPct,backSets,backReps,rpe});
const P={
 4:[E('Foundation',.85,5,.75,3,5,7),E('Strength',.90,3,.80,3,3,7.5),E('Intensification',.95,1,.85,3,2,8),E('Deload',.60,5,.55,2,5,6)],
 8:[E('Accumulation',.80,5,.70,3,5,7),E('Accumulation',.85,5,.75,3,5,7.5),E('Build',.90,4,.78,3,4,8),E('Deload',.60,5,.55,2,5,6),E('Strength',.925,3,.82,3,3,8),E('Intensification',.975,2,.85,2,3,8),E('Peak practice',1,1,.82,2,2,8),E('Assessment',.90,1,.65,1,2,7)],
 12:[E('Accumulation',.775,5,.68,3,5,7),E('Accumulation',.825,5,.72,3,5,7),E('Accumulation',.85,5,.75,3,5,7.5),E('Deload',.60,5,.55,2,5,6),E('Build',.875,4,.78,3,4,7.5),E('Strength',.925,3,.82,3,3,8),E('Strength',.95,3,.83,3,3,8),E('Recovery',.65,3,.60,1,3,6),E('Intensification',.975,2,.85,2,2,8),E('Heavy singles',1.025,1,.85,2,2,8),E('Taper',.85,1,.65,1,2,6.5),E('Assessment',.90,1,.65,1,2,7)]
};
const B={
 4:[E('Accumulation',.775,6,.68,3,8,7),E('Development',.825,5,.72,3,7,7.5),E('Rep strength',.875,4,.75,3,6,8),E('Deload',.60,6,.55,1,6,6)],
 8:[E('Accumulation',.75,8,.65,3,8,7),E('Accumulation',.775,7,.68,3,8,7),E('Build',.825,6,.72,3,8,7.5),E('Deload',.60,6,.55,1,6,6),E('Strength & size',.85,5,.75,3,6,8),E('Strength & size',.875,5,.77,3,6,8),E('Rep strength',.90,4,.78,3,6,8),E('Rep assessment',.875,5,.70,1,6,8)],
 12:[E('Accumulation',.75,8,.65,3,8,7),E('Accumulation',.775,8,.68,3,8,7),E('Accumulation',.80,7,.70,3,8,7.5),E('Deload',.60,6,.55,1,6,6),E('Build',.825,6,.72,3,8,7.5),E('Strength & size',.85,6,.75,3,7,8),E('Strength & size',.875,5,.77,3,6,8),E('Recovery',.65,6,.55,1,6,6),E('Rep strength',.875,5,.77,3,6,8),E('Rep strength',.90,4,.78,3,6,8),E('Taper',.75,5,.65,1,6,6),E('Rep assessment',.875,5,.70,1,6,8)]
};
const isLean=phase=>/Deload|Recovery|Taper|Assessment/i.test(phase);
const round=(n,step)=>Math.max(step,Math.round(n/step)*step);
const support=(name,n,reps,rpe,reason)=>({name,role:'accessory',rest:90,rationale:reason,sets:Array.from({length:n},()=>({type:'work',kg:null,reps,rpe}))});
function generate(raw){
 const discipline=raw.discipline;
 if(!['powerlifting','powerbuilding'].includes(discipline))throw Error('Choose a training discipline.');
 const tmRatio=Number(raw.tmRatio??.9);
 if(![.85,.9,.925].includes(tmRatio))throw Error('Choose a conservative training max ratio.');
 const pb=discipline==='powerbuilding';
 const techniquePriorities=priorities(raw);
 const plan=base.generate({...raw,focus:pb?'balanced':'strength'}),p=plan.profile,step=p.step;
 const tables=(pb?B:P)[p.weeks];
 const tm=Object.fromEntries(LIFTS.map(l=>[l,round(p.maxes[l]*tmRatio,step)]));
 const low=p.sleep<6||p.recovery==='limited'||p.job==='high'||p.activity==='high'||p.nutrition==='deficit'||p.experience==='beginner';
 const weeks=tables.map((cfg,i)=>{
  const lean=isLean(cfg.phase),assessment=/Assessment/i.test(cfg.phase);
  // Reuse full normal session template for assessment and the four-week deload,
  // since the former standalone engine returned a one-day test instead.
  const template=plan.weeks[i].assessment?plan.weeks[Math.max(0,i-1)]:plan.weeks[i];
  const sessions=JSON.parse(JSON.stringify(template.sessions));
  const count=lean?1:low?2:3;
  for(const d of sessions){
   for(const ex of d.exercises){
    if(ex.role==='primary'){
     const lift=ex.name,scale=low&&!lean?.96:1,dead=lift==='Deadlift'&&!lean?.985:1;
     const top=round(tm[lift]*cfg.pct*scale*dead,step),back=round(tm[lift]*cfg.backPct*scale*dead,step);
     const warm=[.40,.55,.70,.85].map((r,k)=>({type:'warmup',kg:round(top*r,step),reps:[5,3,2,1][k],rpe:null})).filter((s,k,a)=>s.kg<top&&(k===0||s.kg>a[k-1].kg));
     const rpe=low?Math.min(cfg.rpe,7):cfg.rpe;
     ex.sets=[...warm,{type:'top',kg:top,reps:cfg.reps,rpe},...Array.from({length:Math.max(1,cfg.backSets-(low&&!lean?1:0))},()=>({type:'backdown',kg:Math.min(top,back),reps:cfg.backReps,rpe:Math.min(rpe,7.5)}))];
     ex.rationale=assessment?(pb?'Submaximal comparable rep assessment; do not force a PB.':'Readiness check; any maximum attempt is optional and separately athlete-controlled.'):'TM-based phase prescription. Reduce the load if the RPE ceiling is exceeded.';
    }else if(ex.role==='secondary'){
     const ref=/squat/i.test(ex.name)?'Back Squat':'Bench Press';
     ex.sets=Array.from({length:lean?1:low?2:3},()=>({type:'work',kg:round(tm[ref]*(lean?.55:pb?.68:.72),step),reps:lean?3:pb?6:4,rpe:lean?6:7}));
    }else{
     ex.sets=Array.from({length:count},()=>({...ex.sets[0],rpe:lean?6:Math.min(ex.sets[0].rpe||8,low?7:8)}));
     if(/Romanian Deadlift/i.test(ex.name)){ex.sets=Array.from({length:count},()=>({type:'work',kg:round(tm.Deadlift*.45,step),reps:8,rpe:lean?6:7}));}
    }
   }
   // Apply selected squat/bench variations to existing secondary slots. Deadlift
   // technique replaces the optional back-extension slot on squat day; no extra
   // heavy pulling is added to deadlift day or to recovery phases.
   for(const priority of techniquePriorities){
    const selected=priority.items[0],cue=priority.items.map(x=>x[3]).join(' ');
    const main=d.exercises.find(e=>e.role==='primary'&&e.name===priority.lift);
    if(main)main.rationale+=' Technique focus: '+cue;
    if(lean)continue;
    if(priority.lift==='Deadlift'){
     if(selected[2]==='Romanian Deadlift'){
      const rdl=d.exercises.find(e=>/Romanian Deadlift/i.test(e.name));
      if(rdl)rdl.rationale+=' '+cue;
     }else if(selected[2]&&!low&&/Squat$/.test(d.name)){
      const idx=d.exercises.findIndex(e=>/Back Extension/.test(e.name));
      if(idx>=0)d.exercises[idx]={name:selected[2],role:'secondary',rest:180,rationale:'Low-fatigue technique practice. '+cue,sets:Array.from({length:2},()=>({type:'work',kg:round(tm.Deadlift*.55,step),reps:3,rpe:6}))};
     }
    }else{
     const variation=d.exercises.find(e=>e.role==='secondary'&&(priority.lift==='Back Squat'?/squat/i.test(e.name):/bench/i.test(e.name)));
     if(variation&&selected[2]){variation.name=selected[2];variation.rationale='Submaximal technique practice. '+cue;}
    }
   }
   if(lean)d.exercises=d.exercises.filter(e=>e.role==='primary'||e.role==='secondary'||/Row|Pulldown|Pull-Up|Leg Curl|Crunch|Dead Bug/.test(e.name)).slice(0,4);
   if(pb&&!lean){
    const add=(name,reps,reason)=>{if(!d.exercises.some(e=>e.name===name))d.exercises.push(support(name,count,reps,low?7:8,reason))};
    if(/Squat$/.test(d.name))add('Standing Calf Raise',12,'Direct calf development.');
    if(/Bench Press$/.test(d.name)){add('Dumbbell Lateral Raise',12,'Direct lateral-delt development.');if(p.equipment==='full')add('Cable Fly',12,'Additional chest hypertrophy.');}
    if(/Deadlift$/.test(d.name)){add('Dumbbell Curl',10,'Direct elbow-flexor development.');}
   }
   // Estimated duration is advisory. Preserve the big lifts; remove the last
   // optional isolation slots first if the available session time is short.
   const duration=()=>Math.round(5+d.exercises.reduce((m,e)=>m+3+e.sets.reduce((t,s)=>t+(s.type==='warmup'?2.5:e.role==='primary'?5:e.role==='secondary'?4:3),0),0));
   while(duration()>p.minutes){let k=d.exercises.findLastIndex((e,j)=>e.role==='accessory'&&j>=3);if(k<0)break;d.exercises.splice(k,1);}
   d.estimatedMinutes=duration();
  }
  return {week:i+1,phase:cfg.phase,assessment,sessions,topPercent:cfg.pct,coreAudit:core.optimiseWeek(sessions,[],{goal:discipline,experience:p.experience,lowReadiness:low,recovery:lean,assessment,trainingDays:p.trainingDays,enabled:false}).audit};
 });
 return {discipline,profile:p,trainingMaxes:tm,weeks,lowReadiness:low,techniquePriorities,independent:true,preview:true};
}
function advice(target,actual,step=2.5){
 const result=core.assessTop(target,actual,{excessRpe:10});
 if(!result.valid)return {status:'insufficient',delta:0};
 if(result.hard)return {status:'reduce-review',delta:0};
 if(+actual.rpe>target.rpe)return {status:'consolidate',delta:0};
 if(+actual.reps>=target.reps&&+actual.rpe<target.rpe)return {status:'increase-candidate',delta:step};
 return {status:'on-target',delta:0};
}
const api=Object.freeze({generate,advice,LIFTS});root.SXNextEngine=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/power-programming.js */
if(!window.SXPowerProgramme){
/* CORE optional-lift powerbuilding methodology — extracted from the existing POWER v0.20 source.
 * No browser storage, DOM, UI state or application persistence. Uses the same native
 * AscensionX loading, exercise selection, prescription and validation runtime. */
(function(root){
'use strict';
const sharedCORE=root.SXCore;
if(!sharedCORE)throw Error('CORE must load before its powerbuilding methodology');
const LIFTS=['Squat','Deadlift','Bench Press','Overhead Press'];
const META={
'Squat':{m:'Quads',s:['Glutes','Core'],type:'compound',pattern:'lower'},'Deadlift':{m:'Posterior chain',s:['Glutes','Hamstrings','Back','Core'],type:'compound',pattern:'hinge'},'Bench Press':{m:'Chest',s:['Triceps','Shoulders'],type:'compound',pattern:'push'},'Overhead Press':{m:'Shoulders',s:['Triceps'],type:'compound',pattern:'push'},
'Leg Press':{m:'Quads',s:['Glutes']},'Leg Extension':{m:'Quads',s:[]},'Seated Leg Curl':{m:'Hamstrings',s:[]},'Lying Leg Curl':{m:'Hamstrings',s:[]},'Hip Thrust':{m:'Glutes',s:['Hamstrings']},'Calf Raise':{m:'Calves',s:[]},'Cable Crunch':{m:'Core',s:[]},'Chest-Supported Row':{m:'Back',s:['Biceps']},'Lat Pulldown':{m:'Back',s:['Biceps']},'Machine Chest Press':{m:'Chest',s:['Triceps','Shoulders']},'Incline Dumbbell Press':{m:'Chest',s:['Triceps','Shoulders']},'Machine Chest Fly':{m:'Chest',s:[]},'Machine Shoulder Press':{m:'Shoulders',s:['Triceps']},'Lateral Raise':{m:'Shoulders',s:[]},'Reverse Pec Deck':{m:'Shoulders',s:['Back']},'Triceps Pushdown':{m:'Triceps',s:[]},'Overhead Triceps Extension':{m:'Triceps',s:[]},'Dumbbell Curl':{m:'Biceps',s:[]},'Preacher Curl':{m:'Biceps',s:[]},'Back Extension':{m:'Posterior chain',s:['Glutes','Hamstrings']},'Dumbbell Shoulder Press':{m:'Shoulders',s:['Triceps']},'Cable Lateral Raise':{m:'Shoulders',s:[]},'Cable Curl':{m:'Biceps',s:[]},'Hammer Curl':{m:'Biceps',s:[]},'Neutral-Grip Lat Pulldown':{m:'Back',s:['Biceps']},'Single-Arm Dumbbell Row':{m:'Back',s:['Biceps']}};
const E=(name,sets=3)=>({name,sets});
const U1=[E('Machine Chest Press'),E('Chest-Supported Row'),E('Lat Pulldown'),E('Lateral Raise'),E('Triceps Pushdown'),E('Dumbbell Curl')];
const U2=[E('Incline Dumbbell Press'),E('Chest-Supported Row'),E('Machine Chest Fly'),E('Lat Pulldown'),E('Machine Shoulder Press'),E('Reverse Pec Deck'),E('Overhead Triceps Extension'),E('Preacher Curl')];
const L1=[E('Leg Press'),E('Leg Extension'),E('Seated Leg Curl'),E('Hip Thrust'),E('Calf Raise'),E('Cable Crunch')];
const L2=[E('Leg Press'),E('Lying Leg Curl'),E('Hip Thrust'),E('Leg Extension'),E('Calf Raise'),E('Cable Crunch')];
const PUSH=[E('Machine Chest Press'),E('Machine Chest Fly'),E('Machine Shoulder Press'),E('Lateral Raise'),E('Triceps Pushdown')];
const PUSH2=[E('Incline Dumbbell Press'),E('Machine Chest Fly'),E('Machine Shoulder Press'),E('Lateral Raise'),E('Overhead Triceps Extension')];
const PULL=[E('Chest-Supported Row'),E('Lat Pulldown'),E('Reverse Pec Deck'),E('Dumbbell Curl')];
const PULL2=[E('Chest-Supported Row'),E('Lat Pulldown'),E('Reverse Pec Deck'),E('Preacher Curl')];
const clone=x=>JSON.parse(JSON.stringify(x));
const round=x=>Math.max(0,Math.round(x/2.5)*2.5);const floor=x=>Math.max(0,Math.floor(x/2.5)*2.5);const epley=(w,r)=>r===1?w:w*(1+r/30);const f=x=>Number.isFinite(x)?Number(x.toFixed(1)):'—';
const makeConfig=()=>({days:4,split:'upper',experience:'intermediate',splitWeeks:{},splitSchema:4,lifts:Object.fromEntries(LIFTS.map(n=>[n,{active:n==='Bench Press',max:null,source:null,added:0,history:[]}]))});
function defaultTemplates(days){let t;if(days===3)t=[['Full Body A',[E('Leg Press'),E('Machine Chest Press'),E('Chest-Supported Row'),E('Seated Leg Curl'),E('Lateral Raise'),E('Triceps Pushdown'),E('Calf Raise')]],['Full Body B',[E('Hip Thrust'),E('Machine Shoulder Press'),E('Lat Pulldown'),E('Leg Extension'),E('Dumbbell Curl'),E('Machine Chest Fly'),E('Cable Crunch')]],['Full Body C',[E('Leg Press'),E('Incline Dumbbell Press'),E('Chest-Supported Row'),E('Lying Leg Curl'),E('Reverse Pec Deck'),E('Preacher Curl'),E('Overhead Triceps Extension'),E('Calf Raise')]]];if(days===4)t=[['Upper A',U1],['Lower A',L1],['Upper B',U2],['Lower B',L2]];if(days===5)t=[['Upper',U1],['Lower A',L1],['Push',PUSH2],['Pull',PULL],['Lower B',L2]];if(days===6)t=[['Push A',PUSH],['Pull A',PULL],['Legs A',L1],['Push B',PUSH2],['Pull B',PULL2],['Legs B',L2]];return clone(t);}
function defaultPositions(days){return days===3?{'Bench Press':[0,2],'Squat':[0],'Deadlift':[2],'Overhead Press':[1]}:days===4?{'Bench Press':[0,2],'Squat':[1],'Deadlift':[3],'Overhead Press':[2]}:days===5?{'Bench Press':[0,2],'Squat':[1],'Deadlift':[4],'Overhead Press':[2]}:{'Bench Press':[0,3],'Squat':[2],'Deadlift':[5],'Overhead Press':[3]};}

const splitNames={full:'Full Body',upper:'Upper/Lower',ppl:'Push/Pull/Legs (PPL)'};
function splitOptions(days){return ['full','upper','ppl'];}
function preferredSplit(days){return days===3?'full':days===6?'ppl':'upper';}
function supportedSplit(value,days){return splitOptions(days).includes(value)?value:preferredSplit(days);}
function splitAt(config,week){return config.splitWeeks?.[week]||config.split||supportedSplit(config.splits?.[Math.min(2,Math.floor((week-1)/4))],config.days);}
// POWER scheduling adapter for CORE: movement-pattern split with lower-body work on both halves.
const PP_PUSH_A=[E('Machine Chest Press'),E('Leg Press'),E('Machine Shoulder Press'),E('Lateral Raise'),E('Triceps Pushdown'),E('Calf Raise'),E('Cable Crunch',2)];
const PP_PUSH_B=[E('Incline Dumbbell Press'),E('Leg Press'),E('Leg Extension'),E('Machine Chest Fly'),E('Lateral Raise'),E('Overhead Triceps Extension'),E('Calf Raise'),E('Cable Crunch',2)];
const PP_PULL_A=[E('Chest-Supported Row'),E('Lat Pulldown'),E('Hip Thrust'),E('Seated Leg Curl'),E('Reverse Pec Deck'),E('Dumbbell Curl')];
const PP_PULL_B=[E('Lat Pulldown'),E('Chest-Supported Row'),E('Hip Thrust'),E('Lying Leg Curl'),E('Reverse Pec Deck'),E('Preacher Curl')];
// Suggested calendar spacing; users still choose the actual days they train.
function plannedOffsets(days){return ({3:[0,2,5],4:[0,2,4,5],5:[0,1,3,4,5],6:[0,1,2,3,4,5]})[days];}
function suggestedDay(days,index){return ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][plannedOffsets(days)[index]];}
function pushPullLayout(config,week){
 const days=config.days,odd=days%2===1,startsPull=odd&&week%2===0,t=[],push=[],pull=[];
 for(let d=0;d<days;d++){
  const isPush=(d%2===0)!==startsPull,list=isPush?push:pull,variant=list.length%2;
  let base=clone(isPush?(variant?PP_PUSH_B:PP_PUSH_A):(variant?PP_PULL_B:PP_PULL_A));
  // Single weekly exposure must still include both shoulder press and knee extension patterns.
  if(days===3&&((startsPull&&isPush)||(!startsPull&&!isPush))){if(isPush)base.push(E('Leg Extension',2));}
  if(days>=5)base=base.map(x=>({...x,sets:Math.min(2,x.sets)}));
  list.push(d);t.push([`${isPush?'Push':'Pull'} ${String.fromCharCode(65+list.length-1)}`,base]);
 }
 const offsets=plannedOffsets(days),squatDay=offsets[push[0]],gap=d=>{const delta=Math.abs(offsets[d]-squatDay);return Math.min(delta,7-delta)};const dead=config.lifts.Squat.active&&config.lifts.Deadlift.active?pull.slice().sort((a,b)=>gap(b)-gap(a)||a-b).slice(0,1):pull.slice(0,1);const pos={'Bench Press':push.slice(0,2),'Squat':push.slice(0,1),'Deadlift':dead,'Overhead Press':push.length>1?[push[1]]:push.slice(0,1)};
 return {t,pos};
}
function legacyLayout(config,week,split){const days=config.days;if(split==='pp')return pushPullLayout(config,week);if(split==='auto'||split==='full'&&days===3)return {t:defaultTemplates(days),pos:defaultPositions(days)};
let t,pos;const upper=(a)=>[a?'Upper B':'Upper A',a?U2:U1],lower=(a)=>[a?'Lower B':'Lower A',a?L2:L1];
if(split==='upper'){
 if(days===4)return {t:defaultTemplates(4),pos:defaultPositions(4)};
 if(days===5){t=[upper(false),lower(false),upper(true),lower(true),['Full Body C',defaultTemplates(3)[2][1].map(x=>({...x,sets:2}))]];pos={'Bench Press':[0,2],'Squat':[1],'Deadlift':[3],'Overhead Press':[2]};}
 if(days===6){t=[upper(false),lower(false),upper(true),lower(true),['Upper C',U1],['Lower C',L2]].map(([n,a])=>[n,a.map(x=>({...x,sets:2}))]);pos={'Bench Press':[0,4],'Squat':[1],'Deadlift':[3],'Overhead Press':[2]};}
} else if(split==='ppl'){
 if(days===3){t=[['Push',PUSH],['Pull',PULL],['Legs',L1]];pos={'Bench Press':[0],'Squat':[2],'Deadlift':[1],'Overhead Press':[0]};}
 if(days===4){t=[['Push',PUSH],['Pull',PULL],['Legs',L1],['Full Body',[E('Incline Dumbbell Press'),E('Leg Press'),E('Lat Pulldown'),E('Lying Leg Curl'),E('Lateral Raise'),E('Calf Raise'),E('Cable Crunch')]]];pos={'Bench Press':[0,3],'Squat':[2],'Deadlift':[1],'Overhead Press':[0]};}
 if(days===5){t=[['Push',PUSH],['Pull',PULL],['Legs',L1],upper(true),lower(true)];pos={'Bench Press':[0,3],'Squat':[2],'Deadlift':[4],'Overhead Press':[3]};}
 if(days===6)return {t:defaultTemplates(6),pos:defaultPositions(6)};
}return t?{t:clone(t),pos}:{t:defaultTemplates(days),pos:defaultPositions(days)};}
// Each selectable split preserves its named structure at every frequency.
const FULL_VARIANTS=[
 ['Leg Press','Hip Thrust','Seated Leg Curl','Machine Chest Press','Chest-Supported Row','Lateral Raise','Triceps Pushdown','Calf Raise','Cable Crunch'],
 ['Leg Press','Hip Thrust','Lying Leg Curl','Incline Dumbbell Press','Lat Pulldown','Reverse Pec Deck','Dumbbell Curl','Calf Raise','Cable Crunch'],
 ['Leg Press','Hip Thrust','Seated Leg Curl','Machine Chest Press','Chest-Supported Row','Machine Shoulder Press','Lateral Raise','Preacher Curl','Overhead Triceps Extension']
];
function baseLayout(config,week){const days=config.days,split=splitAt(config,week);if(split.startsWith('legacy:'))return legacyLayout(config,week,split.slice(7));
 const t=[],pos={'Bench Press':[],'Squat':[],'Deadlift':[],'Overhead Press':[]};
 const offsets=plannedOffsets(days),distance=(a,b)=>{const n=Math.abs(offsets[a]-offsets[b]);return Math.min(n,7-n);};
 const apart=(slots,from)=>slots.slice().sort((a,b)=>distance(b,from)-distance(a,from)||b-a)[0];
 if(split==='full'){
  for(let d=0;d<days;d++){const names=FULL_VARIANTS[d%3];const base=names.map((n,i)=>E(n,days>=5&&i>=5?1:days>=5&&n==='Hip Thrust'?1:2));t.push(['Full Body '+String.fromCharCode(65+d),base]);}
  pos['Bench Press']=[0,Math.floor(days/2)+1].filter(d=>d<days);pos.Squat=[0];pos.Deadlift=[apart(Array.from({length:days},(_,i)=>i).slice(1),0)];pos['Overhead Press']=[1];return {t,pos};
 }
 // Restart a rotation at a new block when the split changes; otherwise keep it continuous.
 let beginning=week;while(beginning>1&&splitAt(config,beginning-1)===split)beginning--;
 const sequence=split==='upper'?['Upper','Lower']:['Push','Pull','Legs'];const groups=Object.fromEntries(sequence.map(n=>[n,[]]));
 for(let d=0;d<days;d++){
  const absolute=(week-beginning)*days+d,kind=sequence[absolute%sequence.length],occ=Math.floor(absolute/sequence.length),variant=occ%2;
  let base;
  if(kind==='Upper'){base=clone(variant?U2:U1);for(const n of ['Lateral Raise','Reverse Pec Deck'])if(!base.some(x=>x.name===n))base.push(E(n,2));}
  else if(kind==='Lower'||kind==='Legs')base=clone(variant?L2:L1);
  else if(kind==='Push')base=clone(variant?PUSH2:PUSH);
  else base=clone(variant?PULL2:PULL);
  if(days>=5)base=base.map(x=>({...x,sets:Math.min(2,x.sets)}));
  groups[kind].push(d);t.push([kind+' '+String.fromCharCode(65+variant),base]);
 }
 const push=groups.Upper||groups.Push,legs=groups.Lower||groups.Legs;
 pos['Bench Press']=push.slice(0,2);pos.Squat=legs.slice(0,1);pos['Overhead Press']=[push[1]??push[0]];
 // Prefer a distinct lower day for deadlifts. In PPL with a single leg day, use the pull day furthest from squats.
 if(split==='upper')pos.Deadlift=[legs.length>1?apart(legs.slice(1),legs[0]):legs[0]];
 else pos.Deadlift=[legs.length>1?apart(legs.slice(1),legs[0]):apart(groups.Pull,legs[0])];
 return {t,pos};
}

// CORE scheduling adapter: select compatible compound slots using relative effort and recovery.
function layout(config,week){
 const out=baseLayout(config,week),{t,pos}=out,days=config.days,offset=plannedOffsets(days);
 if(splitAt(config,week).startsWith('legacy:'))return out;
 const active=n=>config.lifts[n]?.active;
 const dist=(a,b)=>{const d=Math.abs(offset[a]-offset[b]);return Math.min(d,7-d);};
 const upper=t.map(([n],i)=>/^(Upper|Push|Full Body)/.test(n)?i:-1).filter(i=>i>=0);
 const lower=t.map(([n],i)=>/^(Lower|Legs|Full Body)/.test(n)?i:-1).filter(i=>i>=0);
 const pull=t.map(([n],i)=>/^Pull/.test(n)?i:-1).filter(i=>i>=0);
 const choose=(slots,score)=>slots.slice().sort((a,b)=>score(a)-score(b)||a-b)[0];
 if(active('Squat')&&active('Deadlift')){
   let best=null;for(const a of lower)for(const b of [...lower,...pull]){const d=dist(a,b);const score=(a===b?30:0)+(d<2?12:0)-d*2+(pull.includes(b)?1:0);if(!best||score<best.score)best={a,b,score};}
   if(best){pos.Squat=[best.a];pos.Deadlift=[best.b];}
 }else if(active('Deadlift')){const slots=lower.length?lower:pull; if(slots.length)pos.Deadlift=[choose(slots,i=>active('Bench Press')&&pos['Bench Press'].includes(i)?2:0)];}
 if(active('Overhead Press')&&active('Bench Press')&&upper.length>1){const first=pos['Bench Press'][0];const oh=choose(upper.filter(i=>i!==first),i=>(pos['Bench Press'].includes(i)?2:0)-dist(i,first));pos['Overhead Press']=[oh];}
 // Avoid duplicating demanding hip-extension assistance on a deadlift day. Preserve direct curls and glute work elsewhere.
 if(active('Deadlift'))for(const i of pos.Deadlift){if(i==null||!t[i])continue;const other=t.some(([,a],j)=>j!==i&&a.some(x=>x.name==='Hip Thrust'));if(other)t[i][1]=t[i][1].filter(x=>x.name!=='Hip Thrust'&&x.name!=='Back Extension');}
 return out;
}
// Rank complete candidate programmes, not just split labels. Weights are heuristics, not validated physiological scores.
function scoreCandidate(plan,cfg,start){
 const level=levelKey(cfg.experience),begin=Math.max(1,Math.ceil(start/cfg.days)+1),offset=plannedOffsets(cfg.days);let score=0;
 const active=LIFTS.filter(n=>cfg.lifts[n].active),targets={Chest:8,Back:10,Quads:8,Hamstrings:6,Glutes:5,'Front delts':3,'Side delts':4,'Rear delts':4,Biceps:4,Triceps:4,Calves:4,Core:4};
 const scale=level==='beginner'?.75:level==='advanced'?1.15:level==='experienced'?1.05:1;
 const upcoming=plan.filter(s=>s.id>=start&&s.week!==12);const stress=[];
 for(const s of upcoming){const a=programmeAudit([s]);const loads={...a.direct};for(const [m,v] of Object.entries(a.indirect))loads[m]=(loads[m]||0)+v*.65;
  const mains=s.exercises.filter(e=>e.compound);const axial=mains.filter(e=>['Squat','Deadlift'].includes(e.name));let demand=0;
  for(const e of mains){const max=cfg.lifts[e.name].max;const intensity=max&&e.weight?e.weight/max:.65;const cost=e.name==='Deadlift'?1.45:e.name==='Squat'?1.3:1;demand+=e.sets*cost*(intensity**2)*(1+(e.targetRpe-6)*.14);}
  score+=Math.max(0,mains.length-1)*1.5+Math.max(0,axial.length-1)*25+Math.max(0,demand-4)**2*2;
  score+=Math.max(0,a.sets[0]-sessionCap(cfg.days,cfg)*.88)**2*.3;
  stress.push({day:(s.week-1)*7+offset[s.day-1],loads,axial:axial.length,mains:mains.map(e=>e.name),demand});
 }
 for(let w=begin;w<=11;w++){const sessions=plan.filter(s=>s.week===w);const a=programmeAudit(sessions);const mean=a.sets.reduce((x,y)=>x+y,0)/sessions.length;
  score+=a.sets.reduce((v,x)=>v+(x-mean)**2,0)*.13;
  for(const [m,target] of Object.entries(targets)){const direct=a.direct[m]||0,weighted=direct+(a.indirect[m]||0)*.6;const prioritised=cfg.corePolicyVersion==='1.0'&&cfg.goal==='bodybuilding'&&cfg.musclePriority===m;const band=cfg.corePolicyVersion==='1.0'?sharedCORE.optimisation.band(m,cfg.goal,level,prioritised?m:null):null;const goal=band?band.min:target*scale+(prioritised?2:0);const ceiling=band?band.max:goal*1.65;score+=Math.max(0,goal-weighted)**2*(prioritised?1:.5)+Math.max(0,weighted-ceiling)**2*.65;}
  for(const n of active){if((w-1)*cfg.days<cfg.lifts[n].added)continue;const count=sessions.filter(s=>s.exercises.some(e=>e.name===n&&e.compound)).length;const strength=cfg.corePolicyVersion==='1.0'&&cfg.goal!=='bodybuilding';const target=n==='Bench Press'&&cfg.days>=4&&(cfg.corePolicyVersion!=='1.0'||strength)?2:1;score+=Math.max(0,target-count)**2*(cfg.corePolicyVersion==='1.0'&&cfg.goal==='bodybuilding'?6:12);}
 }
 for(let i=1;i<stress.length;i++){const prev=stress[i-1],now=stress[i];if(now.day-prev.day>1)continue; if(prev.axial&&now.axial)score+=18;for(const m of Object.keys(now.loads))score+=Math.max(0,Math.min(now.loads[m],prev.loads[m]||0)-1.5)**2*1.15;for(const n of now.mains)if(prev.mains.includes(n))score+=5;}
 // Mild structural preferences break near ties; athlete performance and actual workload dominate.
 if(cfg.corePolicyVersion==='1.0'){
  const policy=sharedCORE.methodology(cfg.goal);
  if(policy){
   const report=sharedCORE.fatigueAudit(upcoming.map(s=>({title:s.title,exercises:s.exercises.map(e=>({...e,name:sharedName(e.name)}))})),{dayOffsets:upcoming.map(s=>(s.week-1)*7+offset[s.day-1])});
   score+=policy.overlap*report.penalty;
   // Review support-muscle exposure within each complete future week.
   // This is a small tie-break cost, not an instruction to add volume.
   if(cfg.goal!=='bodybuilding')for(let w=begin;w<=11;w++){
    const complete=upcoming.filter(x=>x.week===w);if(complete.length!==cfg.days)continue;
    const support=sharedCORE.compoundSupportAudit(complete.map(x=>({id:x.id,exercises:x.exercises.map(e=>({...e,name:sharedName(e.name)}))})));
    score+=Math.min(4,support.penalty)*.25*policy.specificity;
   }
   for(const s of upcoming)for(const e of s.exercises)if(e.compound&&!e.calibration){const reps=parseInt(e.reps,10);if(cfg.goal==='bodybuilding'&&reps<6)score+=(6-reps)*policy.coverage;}
  }
 }
 const preference=cfg.days===3?'full':cfg.days===4?'upper':cfg.days===6?'ppl':'upper';if(cfg.split!==preference)score+=3;
 return score;
}
function chooseProgramme(config,logs=[],start=0,old=[],locked=null){
 const candidates=splitOptions(config.days).map(split=>{const c=clone(config);c.split=split;const plan=generate(c,logs,start,old,locked);const issues=validatePlan(plan,c,start);
 // Reject any candidate that rewrites the exact protected past or locked
 // session, regardless of its heuristic score.
 for(const fixed of old.filter(x=>x.id<start)){
  const retained=plan.find(x=>x.id===fixed.id);
  if(!retained||JSON.stringify(retained)!==JSON.stringify(fixed))issues.push('Protected session changed: '+fixed.id);
 }
 if(locked){const retained=plan.find(x=>x.id===locked.id);if(!retained||JSON.stringify(retained)!==JSON.stringify(locked))issues.push('Locked session changed: '+locked.id);}
 const disciplineScore=c.coreOptimisation==='0.5.0'?plan.filter(d=>d.day===1&&d.id>=start).reduce((v,d)=>v+(d.sharedCore?.optimisation?.after||0),0):0;return {split,plan,issues,score:scoreCandidate(plan,c,start)+disciplineScore};});
 const learned=config.adaptivePeriodisation==='1.1'&&config.goal==='bodybuilding'?config.athleteArchitectureEvidence:null;
 const previousId=start>0?config.split:learned?.split||null;
 const decision=sharedCORE.architecture.rank(candidates.map(c=>({...c,id:c.split,penalty:c.score})),{previousId,absoluteMargin:1,relativeMargin:.05});
 const prior=candidates.find(c=>c.split===(previousId||config.split)),retain=decision.retained;
 const best=decision.winner||decision.diagnostic;
 if(!best)throw Error('No programme architecture candidates');
 config.split=best.split;config.splitSchema=4;config.optimisation={method:'CORE candidate scheduling',score:Number(best.score.toFixed(2)),evaluated:candidates.length,architecture:{selected:best.split,previous:prior?.split||null,reason:best.issues.length?'No valid candidate; review validation errors.':retain?(learned&&start===0?'Retain observed productive prior structure within the candidate margin.':'Existing viable structure retained; estimated improvement is marginal.'):'Lowest heuristic penalty among candidates with the fewest validation issues.',heuristic:true,candidates:candidates.map(c=>({split:c.split,score:Number(c.score.toFixed(2)),issues:c.issues.slice()}))}};
 return best;
}

// Persist achieved loads, not suggestions; use comparable primary/secondary exposures.
function previousExercise(logs,name,secondary){return logs.slice().reverse().filter(l=>l.week!==12&&!l.skipped).flatMap(l=>(l.exercises||[]).filter(e=>e.name===name&&(!e.compound||!!e.secondary===!!secondary)&&e.actual?.length).map(e=>({e,week:l.week}))).find(v=>v.e.actual.some(a=>validActual(a)));}
const ROLE={
 'Squat':{tier:0,m:'Quads',secondary:{Glutes:.5,Core:.25}},'Deadlift':{tier:0,m:'Posterior chain',secondary:{Glutes:.5,Hamstrings:.5,Back:.25,Core:.25}},'Bench Press':{tier:0,m:'Chest',secondary:{Triceps:.5,'Front delts':.5}},'Overhead Press':{tier:0,m:'Front delts',secondary:{Triceps:.5,'Side delts':.25}},
 'Leg Press':{tier:1,m:'Quads',secondary:{Glutes:.5}},'Hip Thrust':{tier:1,m:'Glutes',secondary:{}},'Chest-Supported Row':{tier:1,m:'Back',secondary:{Biceps:.5,'Rear delts':.5}},'Lat Pulldown':{tier:1,m:'Back',secondary:{Biceps:.5}},'Machine Chest Press':{tier:1,m:'Chest',secondary:{Triceps:.5,'Front delts':.5}},'Incline Dumbbell Press':{tier:1,m:'Chest',secondary:{Triceps:.5,'Front delts':.5}},'Machine Shoulder Press':{tier:1,m:'Front delts',secondary:{Triceps:.5,'Side delts':.25}},'Back Extension':{tier:1,m:'Posterior chain',secondary:{Glutes:.5,Hamstrings:.5}},
 'Lateral Raise':{tier:2,m:'Side delts',secondary:{}},'Reverse Pec Deck':{tier:2,m:'Rear delts',secondary:{}},'Leg Extension':{tier:2,m:'Quads',secondary:{}},'Seated Leg Curl':{tier:2,m:'Hamstrings',secondary:{}},'Lying Leg Curl':{tier:2,m:'Hamstrings',secondary:{}},'Machine Chest Fly':{tier:2,m:'Chest',secondary:{}},'Triceps Pushdown':{tier:3,m:'Triceps',secondary:{}},'Overhead Triceps Extension':{tier:3,m:'Triceps',secondary:{}},'Dumbbell Curl':{tier:3,m:'Biceps',secondary:{}},'Preacher Curl':{tier:3,m:'Biceps',secondary:{}},'Calf Raise':{tier:3,m:'Calves',secondary:{}},'Cable Crunch':{tier:3,m:'Core',secondary:{}},'Dumbbell Shoulder Press':{tier:1,m:'Front delts',secondary:{Triceps:.5,'Side delts':.25}},'Cable Lateral Raise':{tier:2,m:'Side delts',secondary:{}},'Cable Curl':{tier:3,m:'Biceps',secondary:{}},'Hammer Curl':{tier:3,m:'Biceps',secondary:{}},'Neutral-Grip Lat Pulldown':{tier:1,m:'Back',secondary:{Biceps:.5}},'Single-Arm Dumbbell Row':{tier:1,m:'Back',secondary:{Biceps:.5,'Rear delts':.5}}
};
const role=n=>ROLE[n]||{tier:3,m:META[n]?.m||'Other',secondary:{}};
const EXPERIENCE={beginner:{label:'Beginner',description:'Learning technique and building a consistent training base.',caps:[18,16,16,16],mainSets:2,pctShift:-.05,rpe:[6.5,7,7.5],reps:[8,8,6],assistRpe:[6.5,7,7.5]},intermediate:{label:'Intermediate',description:'Consistent lifting experience; ready for structured progression.',caps:[21,18,18,18],mainSets:3,pctShift:0,rpe:[7,7.5,8],reps:[8,6,4],assistRpe:[8,8,8]},experienced:{label:'Experienced',description:'Established technique and tolerance for progressive strength and hypertrophy work.',caps:[22,20,19,19],mainSets:3,pctShift:.015,rpe:[7,7.5,8.5],reps:[8,6,4],assistRpe:[7.5,8,8.5]},advanced:{label:'Advanced',description:'Well-developed technique and training history; more demanding, controlled programming.',caps:[24,22,20,20],mainSets:3,pctShift:.045,rpe:[7.5,8,8.5],reps:[6,5,3],assistRpe:[8,8,8.5]}};
function levelKey(v){return Object.hasOwn(EXPERIENCE,v)?v:'intermediate';}
function levelProfile(config){return EXPERIENCE[levelKey(config?.experience)];}
function sessionCap(days,config){return levelProfile(config).caps[days-3];}
function levelExercises(base,config,week,day,title){const variantB=title.endsWith(" B")||title.endsWith(" D")||title.endsWith(" F");const level=levelKey(config.experience),frequency=config.days;const beginner={'Incline Dumbbell Press':'Machine Chest Press','Lying Leg Curl':'Seated Leg Curl','Preacher Curl':'Dumbbell Curl','Overhead Triceps Extension':'Triceps Pushdown'};const out=[];for(const original of base){let x={...original};if(level==='beginner'){x.name=beginner[x.name]||x.name;x.sets=Math.min(x.sets,2);if(frequency>=5&&role(x.name).tier>=2)x.sets=1;}else if(level==='experienced'||level==='advanced'){if(variantB&&x.name==='Chest-Supported Row')x.name='Single-Arm Dumbbell Row';if(x.name==='Machine Chest Press'&&variantB)x.name='Incline Dumbbell Press';if(level==='advanced'&&variantB){const variant={'Machine Shoulder Press':'Dumbbell Shoulder Press','Lateral Raise':'Cable Lateral Raise','Dumbbell Curl':'Cable Curl'};x.name=variant[x.name]||x.name;}}if(!out.some(y=>y.name===x.name))out.push(x);}return out;}

function exposure(sessions){const direct={},indirect={};for(const s of sessions)for(const x of s.exercises){const r=role(x.name),n=x.sets;direct[r.m]=(direct[r.m]||0)+n;for(const [m,f] of Object.entries(r.secondary))indirect[m]=(indirect[m]||0)+n*f;}return {direct,indirect};}
// Reduce redundant assistance first, preserving exercises and all main-lift prescriptions.
// The cap is a conservative starting heuristic, not a physiological recovery threshold.
function optimiseWeek(sessions,config,start,locked){
 const eligible=sessions.filter(s=>s.id>=start&&s.id!==locked?.id);
 for(const s of eligible){
  const cap=sessionCap(config.days,config);let total=s.exercises.reduce((a,x)=>a+x.sets,0);
  while(total>cap){const {direct,indirect}=exposure(sessions);const score=x=>(direct[role(x.name).m]||0)+(indirect[role(x.name).m]||0)*.5+role(x.name).tier*.25;let options=s.exercises.filter(x=>!x.compound&&x.sets>2);if(!options.length)options=s.exercises.filter(x=>!x.compound&&x.sets>1&&sessions.some(other=>other.id!==s.id&&other.exercises.some(y=>role(y.name).m===role(x.name).m)));options=options.map(x=>({x,score:score(x)})).sort((a,b)=>b.score-a.score);
   if(!options.length)break;options[0].x.sets--;total--;
  }
 }
}
function programmeAudit(sessions){const {direct,indirect}=exposure(sessions);return {direct,indirect,sets:sessions.map(s=>s.exercises.reduce((a,x)=>a+x.sets,0))};}

// POWER extensions to the native CORE functions. Only saved, comparable working sets
// can change training dose. No cross-athlete data or physiological fatigue estimates.
const COREExperience=Object.freeze({
 profile:levelProfile,
 select(base,config,week,day,title,logs){
  const level=levelKey(config.experience),out=levelExercises(base,config,week,day,title);
  // Preserve familiar movements for beginners, and retain successful exercise history
  // rather than rotating merely because the athlete is experienced.
  const variants={'Single-Arm Dumbbell Row':'Chest-Supported Row','Incline Dumbbell Press':'Machine Chest Press','Dumbbell Shoulder Press':'Machine Shoulder Press','Cable Lateral Raise':'Lateral Raise','Cable Curl':'Dumbbell Curl'};
  return out.map(x=>{const original=variants[x.name];if(!original)return x;
   const saved=logs.filter(l=>l.completedAt);const own=previousExercise(saved,x.name,false),prior=previousExercise(saved,original,false);
   if(prior&&!own&&prior.e.actual.length&&level!=='beginner')return {...x,name:original};
   return x;
  }).filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i);
 },
 prescribe(x,config,week){
  if(x.calibration||week===12)return x;
  const level=levelKey(config.experience);
  if(config.corePolicyVersion==='1.0'&&config.goal==='bodybuilding'){
   const oldReps=parseInt(x.reps,10),reps=Math.max(6,Math.min(12,oldReps+(x.secondary?2:0)));
   const weight=x.weight>0&&reps>oldReps?Math.max(2.5,Math.min(x.weight,round(x.weight*(1+oldReps/30)/(1+reps/30)))):x.weight;
   return {...x,reps:String(reps),weight,targetRpe:Math.min(x.targetRpe,8.5),trainingIntent:'Hypertrophy-first compound exposure'};
  }
  // Advanced primary/secondary exposures have different rep and effort purposes;
  // beginner prescriptions remain simple and technique-focused.
  if(level==='beginner')return {...x,trainingIntent:'Technique and repeatable working sets'};
  if(x.secondary){if(level==='advanced'||level==='experienced'){const oldReps=parseInt(x.reps,10),newReps=Math.max(oldReps,8);const weight=x.weight>0&&newReps>oldReps?Math.max(2.5,round(x.weight*(1+oldReps/30)/(1+newReps/30))):x.weight;return {...x,reps:String(newReps),weight,targetRpe:Math.min(x.targetRpe,7),trainingIntent:'Moderate-load hypertrophy and technique exposure'};}return {...x,trainingIntent:'Lower-load repetition practice'};}
  return {...x,trainingIntent:level==='advanced'?'Strength-focused, evidence-led progression':'Progressive strength development'};
 }
});
const COREIndividualResponse=Object.freeze({
 records(logs,name,secondary,experience){
  const out=[];
  for(const l of logs.slice().sort((a,b)=>a.id-b.id)){
   if(l.skipped||l.week===12||!l.completedAt)continue; // never use a draft for volume changes
   for(const e of l.exercises||[]){
    if(e.name!==name||e.calibration||e.compound&&!!e.secondary!==!!secondary||e.experience&&experience&&e.experience!==experience)continue;
    const rows=(e.actual||[]).filter(validActual),goal=e.targetReps??parseInt(e.reps,10),target=Number(e.targetRpe),count=Number(e.sets);
    if(!Number.isFinite(goal)||!Number.isFinite(target)||!Number.isInteger(count)||count<1)continue;
    const full=rows.length>=count,known=full&&rows.every(hasRpe),miss=rows.some(a=>a.reps<goal);
    const high=known&&(rows.filter(a=>a.rpe>target+.5||a.rpe>=9.5).length>=Math.ceil(rows.length/2)||rows.some(a=>a.rpe>=9.5));
    const mean=known?rows.reduce((v,a)=>v+Number(a.rpe),0)/rows.length:null;
    const same=rows.length>0&&rows.every(a=>Number(a.weight)===Number(rows[0].weight));
    out.push({id:l.id,week:l.week,full,known,miss,high,mean,count,goal,target,weight:same?Number(rows[0].weight):null,reps:rows.length?Math.min(...rows.map(a=>Number(a.reps))):null,lastWeight:rows.length?Number(rows.at(-1).weight):null,peak:rows.length?Math.max(...rows.map(a=>Number(a.weight))):null,decision:e.coreDecision||null});
   }
  }
  return out.slice(-5);
 },
 assess(records){
  const last=records.at(-1),two=records.slice(-2),three=records.slice(-3);
  if(!last)return {kind:'learning',reason:'Establishing a performance baseline.',exposures:0};
  // A skipped or partial session is not a failed exercise; absent RPE is unknown.
  const bad=r=>r.full&&(r.miss||r.high);
  if(two.length===2&&two.every(bad)&&two[0].count===two[1].count)return {kind:'recovery',reason:'Two full exposures with missed targets or repeatedly high effort at the same set dose.',exposures:2,last,severe:two.every(r=>r.miss||r.known&&r.mean>=9.5)};
  const comparable=three.length===3&&three.every(r=>r.full&&r.known&&!r.miss&&!r.high&&r.weight!==null&&r.weight===last.weight&&r.reps===last.reps&&r.goal===last.goal&&r.count===last.count&&Math.abs(r.target-last.target)<.01);
  const plateau=comparable&&three.every(r=>r.mean>=r.target-.5&&r.mean<=r.target+.25)&&Math.abs(three[0].mean-last.mean)<.5;
  if(plateau)return {kind:'plateau',reason:'Three complete comparable exposures without improvement in load, reps or effort.',exposures:3,last};
  if(!last.full||!last.known)return {kind:'learning',reason:'Incomplete sets or RPE; no automatic volume increase.',exposures:records.length,last};
  if(last.miss||last.high)return {kind:'hold',reason:'Recent effort or missed repetitions: consolidate before increasing training demand.',exposures:records.length,last};
  return {kind:'progress',reason:'Controlled performance; retain the effective dose and use native load/repetition progression.',exposures:records.length,last};
 }
});
const COREStimulusFatigue=Object.freeze({
 apply(sessions,config,logs,start,locked){
  const eligible=sessions.filter(s=>s.id>=start&&s.id!==locked?.id&&s.week!==12);
  if(!eligible.length||!logs.length)return;
  const level=levelKey(config.experience),audit=exposure(sessions),nativeWarnings=new Set(CORE.accessoryReview(logs).map(r=>r.name));
  const targets={Chest:8,Back:10,Quads:8,Hamstrings:6,Glutes:5,'Front delts':3,'Side delts':4,'Rear delts':4,Biceps:4,Triceps:4,Calves:4,Core:4};
  let added=0;const addedMuscles=new Set();
  for(const s of eligible)for(const x of s.exercises){
   if(x.calibration)continue;
   const evidence=COREIndividualResponse.records(logs,x.name,x.secondary,level),response=COREIndividualResponse.assess(evidence),last=response.last;
   if(!last)continue;
   const muscle=role(x.name).m,min=x.compound?2:1;
   const discipline=config.corePolicyVersion==='1.0'&&config.goal==='bodybuilding'&&!x.compound;
   const exact=discipline?logs.slice().reverse().filter(l=>!l.skipped&&l.week<s.week&&l.week!==12&&l.completedAt).flatMap(l=>(l.exercises||[]).filter(e=>e.name===x.name&&!e.compound&&String(e.equipmentId||'')===String(x.equipmentId||'')&&e.sets===x.sets&&Number(e.targetReps)===Number(x.targetReps)&&Math.abs(Number(e.targetRpe)-x.targetRpe)<=.5).map(e=>({sets:e.actual||[]}))).slice(0,3):[];
   const band=discipline&&sharedCORE.optimisation.band(muscle,config.goal,level,config.musclePriority);
   const dose=band&&sharedCORE.assistance.methodologyDose({...x,min:x.targetReps},exact,{goal:'bodybuilding',cost:sharedCORE.profile(sharedName(x.name))?.axial??2,effective:(audit.direct[muscle]||0)+(audit.indirect[muscle]||0)*.5,floor:band.min,ceiling:band.max,intensification:s.week>=11,highFatigue:nativeWarnings.has(x.name)});
   const nativeRecovery=!x.compound&&nativeWarnings.has(x.name)&&last.full&&last.known&&last.mean>=9;
   if((discipline?dose?.delta===-1:response.kind==='recovery')||nativeRecovery){
    const before=x.sets,priorWeight=x.weight;
    x.sets=Math.max(min,Math.min(x.sets,Math.max(min,last.count-1)));
    if(x.compound&&response.severe&&x.weight>0&&last.lastWeight>0){const anchor=Math.min(x.weight,last.lastWeight);x.weight=Math.max(2.5,floor(anchor*.95));}
    else if(x.compound&&x.weight>0&&last.lastWeight>0)x.weight=Math.min(x.weight,last.lastWeight);
    if(!x.compound&&x.targetReps>parseInt(x.reps,10))x.targetReps=Math.max(parseInt(x.reps,10),x.targetReps-1);
    x.coreDecision={kind:'recovery',reason:(nativeRecovery?'Native CORE high-effort review. ':response.reason+' ')+(before>x.sets?'Reduce planned dose by one set where possible. ':'Hold dose; review effort. ')+(x.compound&&x.weight<priorWeight?'Conservative load reduction.':'Consolidate; no automatic equipment increment.'),anchor:last.id};
   }else if(last.decision?.kind==='recovery'&&!(evidence.slice(-2).length===2&&evidence.slice(-2).every(r=>r.full&&r.known&&!r.miss&&!r.high))){
    x.sets=Math.min(x.sets,last.count);if(x.compound&&last.lastWeight>0&&x.weight>0)x.weight=Math.min(x.weight,last.lastWeight);
    x.coreDecision={kind:'recovery',reason:'Maintain reduced training dose until two controlled exposures are recorded.',anchor:last.id};
   }else if(last.decision?.kind==='volume'&&!x.compound&&last.full&&last.known&&!last.miss&&!last.high&&s.week<=10&&last.count===x.sets+1&&added<1&&!addedMuscles.has(muscle)&&s.exercises.reduce((n,e)=>n+e.sets,0)<sessionCap(config.days,config)&&(audit.direct[muscle]||0)+(audit.indirect[muscle]||0)*.5<(discipline?(band?.min??targets[muscle]??4):(targets[muscle]||4))){
    x.sets++;added++;addedMuscles.add(muscle);audit.direct[muscle]=(audit.direct[muscle]||0)+1;
    x.coreDecision={kind:'volume',reason:'Additional set tolerated at target effort. Retain the trial dose; do not increase it again without new evidence.',anchor:last.id};
   }else if((discipline?dose?.delta===1:response.kind==='plateau')&&!x.compound&&level!=='beginner'&&s.week<=10&&added<1&&!addedMuscles.has(muscle)&&!nativeRecovery&&last.decision?.kind!=='volume'&&x.sets>=last.count&&x.sets<4&&s.exercises.reduce((n,e)=>n+e.sets,0)<sessionCap(config.days,config)&&(audit.direct[muscle]||0)+(audit.indirect[muscle]||0)*.5<(discipline?(band?.min??targets[muscle]??4):(targets[muscle]||4))){
    x.sets++;added++;addedMuscles.add(muscle);audit.direct[muscle]=(audit.direct[muscle]||0)+1;
    x.coreDecision={kind:'volume',reason:discipline?dose.reason:'Three controlled plateau exposures and low estimated muscle exposure: trial one additional assistance set; reassess recovery.',anchor:last.id};
   }else if(response.kind==='hold'||response.kind==='plateau'){
    if(x.compound&&last.lastWeight>0&&x.weight>0&&response.kind==='hold')x.weight=Math.min(x.weight,last.lastWeight);
    x.coreDecision={kind:response.kind,reason:response.reason,anchor:last.id};
   }
  }
 }
});
const CORE=Object.freeze({name:'CORE',version:sharedCORE.VERSION,powerAdapterVersion:'0.20',experience:COREExperience,response:COREIndividualResponse,stimulusFatigue:COREStimulusFatigue,source:'AscensionX',native:sharedCORE.loading,selection:sharedCORE.selection,review:sharedCORE.athleteFeedback,engine:sharedCORE,
 accessoryReview(logs){const cycle='power-active-cycle';return this.review.accessorySuggestions(cycle,logs.filter(l=>!l.skipped&&l.week!==12).map(l=>({id:l.id,date:l.completedAt,exercises:(l.exercises||[]).filter(e=>!e.compound).map(e=>({name:e.name,sxPowerbuildingSupport:{cycleId:cycle},sets:(e.actual||[]).map(a=>({...a,done:true,type:'Working Set'}))}))})));},
 session(e){const rows=(e.actual||[]).filter(validActual).map(a=>({...a,done:true,type:'Working Set'}));const min=e.targetReps??parseInt(e.reps,10);if(!rows.length||!min)return null;const count=e.sets,target=e.targetRpe;
  return this.native.sessionLoad(e.name,rows,{min,max:min,target,count,step:e.compound?2.5:0,late:e.phase==='Intensification'});},
 next(e,a,week,base){const w=Number(a.weight),r=hasRpe(a)?Number(a.rpe):null,reps=Number(a.reps),target=e.targetReps??parseInt(e.reps,10);if(!e.compound||week===12||e.coreDecision?.kind==='recovery'||r===null||r>=e.targetRpe||reps<target)return w;
  const ceiling=Math.min(base*1.20,w*1.10);const native=this.native.increaseKg(e.name,w,reps,r,target,target,e.targetRpe,{step:2.5,late:e.phase==='Intensification',ceiling});
  // POWER low-load main-lift adapter: allow a single 2.5 kg increment only if <=10%, and <=20% above starting load. Native assistance policy remains unchanged.
  return native>w?native:(r<=e.targetRpe-1&&e.phase!=='Intensification'&&w+2.5<=ceiling+1e-7?w+2.5:w);},
 order(base,main,week){const aliases={'Seated Cable Row':'Chest-Supported Row','Rear Delt Reverse Fly':'Reverse Pec Deck','Triceps Pushdown (Bar)':'Triceps Pushdown'};const preferred=main.some(x=>x.name==='Bench Press')?this.selection.bench('hypertrophy',Math.min(5,week)).map(n=>aliases[n]||n):[];const priority=n=>{const i=preferred.indexOf(n);return i<0?100:i;};return base.slice().sort((a,b)=>role(a.name).tier-role(b.name).tier||priority(a.name)-priority(b.name));}
});
const sharedName=name=>({'Squat':'Back Squat','Chest-Supported Row':'Chest Supported Row','Triceps Pushdown':'Triceps Pushdown (Bar)','Reverse Pec Deck':'Rear Delt Reverse Fly','Calf Raise':'Standing Calf Raise','Back Extension':'45° Back Extension'}[name]||name);
function sharedHistory(logs){return (logs||[]).filter(l=>!l.skipped&&l.week!==12&&Number.isFinite(Date.parse(l.completedAt||l.date||''))).map(l=>({id:l.id,date:l.completedAt||l.date,exercises:(l.exercises||[]).filter(e=>!e.compound).map(e=>({name:sharedName(e.name),equipmentId:e.equipmentId||'',sets:(e.actual||[]).filter(validActual).map(a=>({...a,done:true,type:'Working Set'}))}))}));}
function sharedWeekAudit(sessions,config,week){const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];const trainingDays=plannedOffsets(config.days).map(i=>days[i]);return sharedCORE.auditWeek(sessions.map(s=>({name:s.title,exercises:s.exercises.map(e=>({name:sharedName(e.name),sets:e.sets,targetRpe:e.targetRpe,role:e.compound?(e.secondary?'secondary':'primary'):'assistance'}))})),{goal:config.coreOptimisation==='0.5.0'?config.goal||'powerbuilding':'powerbuilding',experience:levelKey(config.experience)==='experienced'?'intermediate':levelKey(config.experience),recovery:week===12,trainingDays});}
function reviewProgrammeBlock(logs=[],beforeWeek=13){
 const programmeId='power-current';
 const history=(logs||[]).filter(l=>!l.skipped&&l.week!==12&&Number(l.week)<beforeWeek&&Number.isFinite(Date.parse(l.completedAt||l.date||''))).map(l=>({date:l.completedAt||l.date,exercises:(l.exercises||[]).filter(e=>!e.calibration).map(e=>({name:sharedName(e.name),equipmentId:e.equipmentId||'',programmeLink:{system:'adaptive-block',programmeId,week:Number(l.week),dayId:String(l.day||0),exerciseName:sharedName(e.name),role:e.compound?(e.secondary?'secondary':'primary'):'assistance',plannedSets:e.sets,repsMin:Number(e.targetReps??parseInt(e.reps,10)),targetRpe:e.targetRpe},sets:(e.actual||[]).map(s=>({...s,done:true,type:'Working Set'}))}))}));
 return sharedCORE.reviewBlock(history,{programmeId,beforeWeek});
}
function loadEvidence(e){const rows=(e.actual||[]).filter(validActual),min=e.targetReps??parseInt(e.reps,10),target=e.targetRpe;if(!rows.length)return null;const native=CORE.session(e);if(!native)return null;return {weight:native.weight,achieved:native.previousKg,reps:native.reps,allEasy:native.increased||!!native.increaseSuggested,hold:!native.increased,effort:native.rpe,core:true};}
function compoundCarry(x,logs,week){if(x.calibration||week===12)return x;const prior=previousExercise(logs,x.name,x.secondary);if(!prior)return x;const old=prior.e;if(old.calibration)return x;if(old.experience&&old.experience!==x.experience&&x.targetRpe<old.targetRpe)return x;const actual=(old.actual||[]).filter(validActual),last=actual.at(-1);const ev=loadEvidence(old);if(!ev){if(!last)return x;const target=old.targetReps??parseInt(old.reps,10);return {...x,weight:Math.max(2.5,round(Math.min(x.weight||last.weight,last.weight))),adaptiveReference:last.weight,adaptiveReason:last.reps<target?'Missed repetitions: no automatic increase':'No confirmed effort-based progression'};}const oldReps=parseInt(old.reps,10),newReps=parseInt(x.reps,10);if(!oldReps||!newReps)return x;let weight=ev.weight; // phase change keeps the performance reference but adjusts for rep demand.
 if(newReps!==oldReps){const ratio=(1+oldReps/30)/(1+newReps/30);weight=round(weight*ratio);weight=Math.min(weight,ev.achieved+5);}
 // Never force a jump on a hold. Future rows are provisional and refreshed after each exposure.
 return {...x,nominalWeight:x.weight,weight:Math.max(2.5,round(weight)),adaptiveReference:ev.achieved,adaptiveReason:ev.allEasy?'All sets below target':'Carry successful session load'};}

const replacements={'Bench Press':['Machine Chest Press','Incline Dumbbell Press'],'Squat':['Leg Press'],'Deadlift':['Hip Thrust','Back Extension'],'Overhead Press':['Machine Shoulder Press','Dumbbell Shoulder Press']};
function globalPhase(w){return w<=4?'Foundation':w<=8?'Development':w<=11?'Intensification':'Recovery & review';}
function liftPrescription(name,profile,week,slot,config){const elapsed=Math.max(0,slot-profile.added),startWeek=Math.floor(profile.added/config.days)+1,age=Math.max(1,week-startWeek+1);const remain=13-startWeek;const known=profile.max>0;const calibration=!known;let phase=age<=3?'Foundation':age<=7?'Development':'Intensification';if(week===12)phase='Recovery & review';if(remain<=5&&week<12)phase=age<=2?'Foundation':'Development';const secondary=name==='Bench Press'&&slot%config.days===layout(config,week).pos[name][1];let reps=phase==='Foundation'?8:phase==='Development'?6:phase==='Intensification'?4:6;let rpe=phase==='Foundation'?7:phase==='Development'?7.5:phase==='Intensification'?8:6;let pct=phase==='Foundation'?.72+Math.min(age-1,2)*.015:phase==='Development'?.80+Math.min(age-4,3)*.012:phase==='Intensification'?.88+Math.min(Math.max(age-8,0),2)*.01:.65;const level=levelProfile(config),stage=phase==='Foundation'?0:phase==='Development'?1:2;if(week!==12){reps=level.reps[stage];rpe=level.rpe[stage];pct+=level.pctShift;}if(secondary){reps=Math.min(10,reps+2);pct-=.08;rpe=Math.min(rpe,7);}let tm=known?floor(profile.max*.9):null;if(known&&tm<=0)tm=profile.max*.9;const weight=known?Math.max(2.5,round(tm*pct)):null;return {name,sets:week===12?2:level.mainSets,reps:calibration?'3–5':String(reps),targetRpe:calibration?Math.min(7,rpe):rpe,weight:calibration?null:weight,phase:calibration?'Calibration':phase,calibration,secondary,compound:true,age,tm,experience:levelKey(config.experience)};}
function accessoryPrescription(ex,week,logs,config=makeConfig()){const sets=week===12?Math.min(2,ex.sets):ex.sets;const isolation=role(ex.name).tier>=2;const level=levelProfile(config),stage=week<=4?0:week<=8?1:2,effort=week===12?6:level.assistRpe[stage];const specialised=isolation&&['experienced','advanced'].includes(levelKey(config.experience))&&['Side delts','Rear delts','Calves'].includes(role(ex.name).m);const min=specialised?12:isolation?10:8,max=specialised?20:isolation?15:12;let weight=null,targetReps=min,adaptiveReason='';const prior=previousExercise(logs,ex.name,false);if(prior){const prev=prior.e,a=prev.actual.filter(validActual),ev=loadEvidence(prev),last=a.at(-1);weight=ev?.achieved??(prev.weight>0?prev.weight:(a.find(v=>v.reps>=min&&(!hasRpe(v)||v.rpe<=9))?.weight??null));const atLoad=a.filter(v=>v.weight===weight&&hasRpe(v));const previousGoal=prev.targetReps??parseInt(prev.reps,10);targetReps=Math.max(min,Math.min(max,previousGoal));if(week!==12&&atLoad.length&&a.length>=prev.sets&&atLoad.length===a.length&&atLoad.every(v=>v.reps>=targetReps&&v.rpe<=effort)){if(targetReps<max){targetReps=Math.min(max,Math.max(targetReps+1,Math.min(...atLoad.map(v=>v.reps))));adaptiveReason='Progress repetitions';}else if(atLoad.every(v=>v.rpe<=effort)){adaptiveReason='Use next available equipment increment if appropriate';}}if(week===12){targetReps=min;if(weight)weight=Number((weight*.85).toFixed(1));}}if(week!==12){const advice=sharedCORE.recommendAssistance({name:sharedName(ex.name),equipmentId:ex.equipmentId||'',sets,min,max,targetRpe:effort},sharedHistory(logs),{effortWeek:week<=4?Math.min(3,week):week<=8?4:5});if(advice.evidence||Number(advice.suggestedKg)>0){weight=Number(advice.suggestedKg)>0?Number(advice.suggestedKg):null;targetReps=Math.max(min,Math.min(max,Number(advice.targetReps)||min));adaptiveReason=advice.reason||'CORE native load prescription';}}return {...ex,sets,reps:`${min}–${max}`,targetReps,targetRpe:effort,weight,adaptiveReason,compound:false,phase:'Hypertrophy',experience:levelKey(config.experience)};}

// Evaluate logged programming interventions against their recorded anchor.
// Outcomes are associations; changing set count changes the workload and
// does not prove improvement in strength or muscle size.
function decisionOutcomes(logs=[],beforeWeek=13){
 const rows=(Array.isArray(logs)?logs:[]).filter(l=>!l.skipped&&Number.isInteger(Number(l.week))&&Number(l.week)<beforeWeek&&Number(l.week)!==12&&l.id!=null&&Number.isFinite(Date.parse(l.completedAt||'')));
 const ids=new Map();for(const l of rows)ids.set(String(l.id),(ids.get(String(l.id))||0)+1);
 const unique=rows.filter(l=>ids.get(String(l.id))===1).sort((a,b)=>Date.parse(a.completedAt)-Date.parse(b.completedAt)),lookup=new Map(unique.map(l=>[String(l.id),l]));
 const summary=e=>{
  if(!e||e.calibration||!Number.isInteger(e.sets)||e.sets<1||!Number.isFinite(Number(e.targetRpe))||Number(e.targetRpe)<6||Number(e.targetRpe)>10)return null;
  const target=Number(e.targetReps??parseInt(e.reps,10)),actual=e.actual||[];
  if(!Number.isInteger(target)||target<1||actual.length!==e.sets||actual.some(a=>!validActual(a)||!hasRpe(a)||a.done===false))return null;
  return {actual,target,effort:Number(e.targetRpe),sets:e.sets,controlled:actual.every(a=>Number(a.reps)>=target&&Number(a.rpe)<=Number(e.targetRpe)+.25)};
 };
 const matching=(a,b)=>a.name===b.name&&!!a.compound===!!b.compound&&!!a.secondary===!!b.secondary&&String(a.equipmentId||'')===String(b.equipmentId||'')&&String(a.experience||'')===String(b.experience||'');
 const outcomes=[];
 for(const l of unique)for(const e of l.exercises||[]){
  const d=e.coreDecision;if(!d||!['recovery','volume','hold','plateau','phase-recovery'].includes(d.kind)||d.anchor==null)continue;
  const anchor=lookup.get(String(d.anchor));
  if(!anchor||Date.parse(anchor.completedAt)>=Date.parse(l.completedAt)||Number(anchor.week)>=Number(l.week)||String(anchor.day)!==String(l.day))continue;
  const matches=(anchor.exercises||[]).filter(a=>matching(a,e)),a=matches.length===1?summary(matches[0]):null,b=summary(e);
  if(!a||!b||a.target!==b.target||Math.abs(a.effort-b.effort)>.5)continue;
  const count=Math.min(a.sets,b.sets),pairs=a.actual.slice(0,count).map((x,i)=>[x,b.actual[i]]);
  if(!count||pairs.some(([x,y])=>Number(x.weight)!==Number(y.weight)||Number(x.reps)!==Number(y.reps)))continue;
  const delta=pairs.reduce((sum,[x,y])=>sum+Number(y.rpe)-Number(x.rpe),0)/count;
  outcomes.push({exercise:e.name,equipment:e.equipmentId||'',kind:d.kind,anchorId:anchor.id,sessionId:l.id,week:Number(l.week),beforeSets:a.sets,afterSets:b.sets,matchedSets:count,rpeChange:Math.round(delta*100)/100,controlled:b.controlled,status:b.controlled&&delta<=-.5?'favourable-effort-association':delta>=.5||!b.controlled?'review':'neutral',causal:false});
 }
 return {outcomes,observations:outcomes.length,readOnly:true,causal:false};
}
// Use the same completed-history evidence as CORE phaseDecision. Only
// apply to the immediately following untouched week, not every future week.
function phaseAdjustment(sessions,config,logs,start,locked,week){
 const base={action:'maintain',changes:[],reason:'No eligible complete recent weeks.'};
 if(config.corePolicyVersion!=='1.0'||!['bodybuilding','powerbuilding'].includes(config.goal)||week<3||week>=12||sessions.length!==config.days||sessions.some(s=>s.id<start||s.id===locked?.id))return base;
 const past=(logs||[]).filter(l=>!l.skipped&&l.id!=null&&Number.isFinite(Date.parse(l.completedAt||'')));
 if(past.some(l=>Number(l.week)>=week))return base;
 const recent=past.filter(l=>[week-1,week-2].includes(Number(l.week)));
 const complete=[week-1,week-2].every(w=>{
  const rows=recent.filter(l=>Number(l.week)===w);
  return rows.length===config.days&&new Set(rows.map(l=>String(l.id))).size===rows.length&&new Set(rows.map(l=>Number(l.day))).size===config.days&&rows.every(l=>Number(l.day)>=1&&Number(l.day)<=config.days&&(l.exercises||[]).length>0&&(l.exercises||[]).every(e=>!e.calibration&&Number.isInteger(e.sets)&&e.sets>0&&(e.actual||[]).length===e.sets&&(e.actual||[]).every(a=>validActual(a)&&hasRpe(a)&&a.done!==false)));
 });
 if(!complete)return base;
 const programmeId='power-current',history=recent.map(l=>({date:l.completedAt,exercises:l.exercises.map(e=>({name:sharedName(e.name),equipmentId:e.equipmentId||'',programmeLink:{system:'adaptive-block',programmeId,week:Number(l.week),dayId:String(l.day),exerciseName:sharedName(e.name),role:e.compound?(e.secondary?'secondary':'primary'):'assistance',plannedSets:e.sets,repsMin:Number(e.targetReps??parseInt(e.reps,10)),targetRpe:e.targetRpe,goal:config.goal},sets:e.actual.map(a=>({...a,done:true,type:'Working Set'}))}))}));
 const model=sharedCORE.responseProfile(history,{programmeId,beforeWeek:week,goal:config.goal});
 const phase=sharedCORE.phaseDecision(model,{programmeId,week,goal:config.goal,completeWeeks:true,phase:globalPhase(week)});
 if(!['local-recovery','recovery-week','review-strength-phase'].includes(phase.action))return {...base,reason:phase.reason};
 const flagged=new Set(phase.flags),coverage=exposure(sessions).direct,changes=[];
 // Preserve compound progression and existing recovery adjustments. Reduce
 // only a flagged assistance dose; leave direct coverage and session identity.
 for(const s of sessions)for(const e of s.exercises){
  if(changes.length>=2||e.compound||e.protectedPrescription||e.calibration||e.coreDecision?.kind==='recovery'||e.coreDecision?.kind==='phase-recovery'||e.sets<3||!flagged.has(sharedName(e.name)))continue;
  const muscle=role(e.name).m,band=sharedCORE.optimisation.band(muscle,config.goal,levelKey(config.experience),config.musclePriority);
  if(!band||coverage[muscle]-1<Math.max(2,Math.min(band.min,coverage[muscle])))continue;
  const anchor=recent.find(l=>Number(l.week)===week-1&&Number(l.day)===s.day&&(l.exercises||[]).some(x=>x.name===e.name&&!x.compound&&String(x.equipmentId||'')===String(e.equipmentId||'')&&x.sets===e.sets));
  if(!anchor)continue;
  const before=e.sets;e.sets--;coverage[muscle]--;
  e.coreDecision={kind:'phase-recovery',anchor:anchor.id,reason:'Two completed weeks indicate repeated difficulty; trial one fewer assistance set, preserving direct coverage and primary progression.'};
  changes.push({day:s.id,exercise:e.name,beforeSets:before,afterSets:e.sets,anchor:anchor.id});
 }
 return {action:phase.action,changes,reason:phase.reason,advisory:changes.length===0,heuristic:true};
}
// Vary redundant assistance across the week, not randomly over time.
// The original movement stays in the programme; established logged
// exercise slots are preserved, and unknown equipment is never inferred.
function complementaryVariation(sessions,config,logs,start,locked,week){
 if(config.corePolicyVersion!=='1.0'||!['bodybuilding','powerbuilding'].includes(config.goal)||levelKey(config.experience)==='beginner'||week===12)return [];
 const pairs=[['Seated Leg Curl','Lying Leg Curl'],['Lying Leg Curl','Seated Leg Curl'],['Dumbbell Curl','Preacher Curl'],['Preacher Curl','Dumbbell Curl'],['Lat Pulldown','Neutral-Grip Lat Pulldown'],['Dumbbell Curl','Hammer Curl'],['Preacher Curl','Hammer Curl'],['Cable Curl','Hammer Curl']];
 const changes=[];
 for(const [name,alt] of pairs){
  const relationship=sharedCORE.exerciseIntelligence.complementaryVariant(name,alt);
  if(!relationship||!META[alt]||config.excludedExercises?.includes(alt))continue;
  // Keep the previous two-variant curl policy; add neutral-grip work only
  // when at least three curl exposures make a third variant worthwhile.
  if(alt==='Hammer Curl'&&sessions.flatMap(s=>s.exercises).filter(e=>['Dumbbell Curl','Preacher Curl','Cable Curl','Hammer Curl'].includes(e.name)).length<3)continue;
  if(sessions.some(s=>s.exercises.some(e=>e.name===alt)))continue;
  const slots=sessions.flatMap(s=>s.exercises.filter(e=>e.name===name&&!e.compound).map(e=>({s,e})));
  if(slots.length<2)continue;
  const candidate=slots.slice(1).find(({s,e})=>s.id>=start&&s.id!==locked?.id&&!e.protectedPrescription&&!e.equipmentId&&!e.coreDecision&&!(logs||[]).some(l=>!l.skipped&&Number(l.week)<week&&Number(l.day)===s.day&&(l.exercises||[]).some(x=>x.name===name&&x.actual?.length)));
  if(!candidate)continue;
  const {s,e}=candidate;
  // Both alternatives are already supported by the POWER exercise library.
  // Do not carry the old movement's load or performance baseline.
  const replacement=accessoryPrescription({name:alt,sets:e.sets},week,(logs||[]).filter(l=>Number(l.week)<week),config);
  s.exercises[s.exercises.indexOf(e)]={...replacement,variationReason:'Complementary weekly movement; original exercise retained. '+relationship.reason};
  changes.push({day:s.id,from:name,to:alt});
 }
 return changes;
}

function generate(config,logs=[],start=0,old=[],locked=null){const out=[];for(let slot=0;slot<12*config.days;slot++){if(slot<start){const fixed=old.find(x=>x.id===slot);if(fixed)out.push(clone(fixed));continue;}if(locked&&locked.id===slot){out.push(clone(locked));continue;}const week=Math.floor(slot/config.days)+1,day=slot%config.days;const {t,pos}=layout(config,week);let [title,base]=clone(t[day]);base=CORE.experience.select(base,config,week,day,title,logs);let main=[];for(const name of LIFTS){const p=config.lifts[name];if(!p.active||slot<p.added||!pos[name].includes(day))continue;main.push(compoundCarry(CORE.experience.prescribe(liftPrescription(name,p,week,slot,config),config,week),logs,week));const idx=base.findIndex(x=>replacements[name].includes(x.name));if(idx>=0){if(name==='Deadlift'){base[idx].sets=Math.max(1,base[idx].sets-2);}else{base.splice(idx,1);}}}
// When squat and deadlift are present, preserve direct curls, extensions, calves and glute work. Main lifts precede assistance.
main.sort((a,b)=>Number(!!a.secondary)-Number(!!b.secondary));const exs=[...main,...CORE.order(base,main,week).map(x=>accessoryPrescription(x,week,logs,config))];out.push({id:slot,week,day:day+1,title,phase:globalPhase(week),exercises:exs});}for(let w=1;w<=12;w++){const sessions=out.filter(s=>s.week===w);optimiseWeek(sessions,config,start,locked);CORE.stimulusFatigue.apply(sessions,config,logs,start,locked);let correction=null;
 if(config.coreOptimisation==='0.5.0'&&sharedCORE.optimisation&&w!==12){
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  correction=sharedCORE.optimisation.optimisePowerWeek(sessions,{role,cap:sessionCap(config.days,config),goal:config.goal,priority:config.corePolicyVersion==='1.0'?config.musclePriority:null,experience:levelKey(config.experience),week:w,start,lockedId:locked?.id,logs,lifts:config.lifts,trainingDays:plannedOffsets(config.days).map(i=>days[i]),allowedNames:Object.keys(META),prescribe:(ex,week,history)=>accessoryPrescription({name:ex.name,sets:ex.sets},week,history,config)});
  if(!correction.skipped)for(const session of sessions)if(session.id>=start&&session.id!==locked?.id){const changed=correction.sessions.find(x=>x.id===session.id);if(changed)session.exercises=changed.exercises;}
 }
 const variations=complementaryVariation(sessions,config,logs,start,locked,w);
 const phase=phaseAdjustment(sessions,config,logs,start,locked,w);
 const outcomes=decisionOutcomes(logs,w);
 const audit=sharedWeekAudit(sessions,config,w);for(const session of sessions)if(session.id>=start&&session.id!==locked?.id)session.sharedCore={version:sharedCORE.VERSION,warnings:audit.warnings.map(x=>x.message),scheduleKnown:audit.scheduleKnown,phaseAdjustment:phase,variationChanges:variations.filter(x=>x.day===session.id),decisionFeedback:{observations:outcomes.observations,outcomes:outcomes.outcomes.slice(-10),causal:false},...(correction&&!correction.skipped?{optimisation:{version:sharedCORE.optimisation.VERSION,before:correction.before,after:correction.after,changes:correction.changes.filter(x=>x.day===session.id),remaining:correction.remaining.map(x=>({code:x.code,muscle:x.muscle,day:x.day,exercises:x.exercises,evidence:x.evidence})),responseObservations:correction.response.observations}}:{})};}return out;}
function coverage(week,plan=[]){const c={};for(const s of plan.filter(x=>x.week===week)){for(const x of s.exercises){const m=META[x.name];if(!m)continue;c[m.m]=(c[m.m]||0)+x.sets;}}return c;}
function validatePlan(plan,config,start){const problems=[];if(plan.length!==12*config.days)problems.push('Session count mismatch');for(const s of plan.filter(x=>x.id>=start)){if(!s.exercises.length)problems.push('Empty session');if(s.exercises.some(x=>x.compound&&!config.lifts[x.name].active))problems.push('Inactive lift in future plan');if(s.exercises.some((x,i)=>i>0&&role(x.name).tier<role(s.exercises[i-1].name).tier))problems.push(`Week ${s.week} day ${s.day}: exercise order`);if(s.exercises.reduce((a,x)=>a+x.sets,0)>sessionCap(config.days,config))problems.push(`Week ${s.week} day ${s.day}: session workload`);}for(let w=Math.ceil(start/config.days)+1;w<=12;w++){const c=coverage(w,plan);for(const m of ['Chest','Back','Quads','Hamstrings','Glutes','Shoulders','Biceps','Triceps','Calves','Core'])if(!c[m])problems.push(`Week ${w}: missing ${m} exposure`);const a=programmeAudit(plan.filter(s=>s.week===w));for(const m of ['Side delts','Rear delts'])if(!a.direct[m])problems.push(`Week ${w}: missing direct ${m} exposure`);}return [...new Set(problems)];}
function hasRpe(a){return a.rpe!==null&&a.rpe!==undefined&&a.rpe!==''&&Number.isFinite(Number(a.rpe))&&Number(a.rpe)>=6&&Number(a.rpe)<=10;}
function validActual(a){return Number(a.weight)>0&&Number(a.reps)>=1&&Number.isInteger(Number(a.reps))&&Number(a.weight)<=1000&&Number(a.reps)<=100;}
root.SXPowerProgramme=Object.freeze({LIFTS,META,E,U1,U2,L1,L2,PUSH,PUSH2,PULL,PULL2,clone,round,floor,epley,f,makeConfig,defaultTemplates,defaultPositions,splitNames,splitOptions,preferredSplit,supportedSplit,splitAt,plannedOffsets,suggestedDay,pushPullLayout,legacyLayout,baseLayout,layout,scoreCandidate,chooseProgramme,previousExercise,ROLE,role,EXPERIENCE,levelKey,levelProfile,sessionCap,levelExercises,exposure,optimiseWeek,programmeAudit,COREExperience,COREIndividualResponse,COREStimulusFatigue,CORE,sharedName,sharedHistory,sharedWeekAudit,reviewProgrammeBlock,decisionOutcomes,phaseAdjustment,complementaryVariation,loadEvidence,compoundCarry,replacements,globalPhase,liftPrescription,accessoryPrescription,generate,coverage,validatePlan,hasRpe,validActual});
})(typeof window!=='undefined'?window:globalThis);
}
,'i').test(name);
   }).map(s=>({id:String(s.id),name:String(s.name||'Assistance workout'),date:s.date,sets:(s.exercises||[]).reduce((n,e)=>n+(e.sets||[]).filter(z=>z.done===true).length,0)}));
  }catch(_){return []}
 }
 function confirmSavedSupport(id,storage=global.localStorage){
  const c=activeCycle(storage),p=c&&pendingSupportDay(c,storage);
  if(!p||!supportCandidates(c,p.day,p.week,storage).some(s=>s.id===String(id)))return false;
  let data={};try{data=JSON.parse(storage.getItem(SUPPORT_CONFIRM_KEY)||'{}')||{}}catch(_){}
  if(typeof data!=='object'||Array.isArray(data))data={};
  data[c.id+'|'+p.week+'|'+p.day]=String(id);
  storage.setItem(SUPPORT_CONFIRM_KEY,JSON.stringify(data));return true;
 }
 function completedSupportDay(c,day,week,expected,storage){
  try{const id=JSON.parse(storage.getItem(SUPPORT_CONFIRM_KEY)||'{}')[c.id+'|'+week+'|'+day];if(typeof id==='string'&&supportCandidates(c,day,week,storage).some(s=>s.id===id))return true;}catch(_){}
  // Only saved, completed exercises for this exact cycle/week/day count.
  // Partial support workouts must not make the next suggested day disappear.
  try{
   const raw=storage.getItem('spartx_db');
   if(!raw||raw.length>12000000)return false;
   const sessions=JSON.parse(raw)?.sessions;
   if(!Array.isArray(sessions))return false;
   return sessions.some(session=>{
    const exercises=(session?.exercises||[]).filter(ex=>{
     const link=ex?.sxPowerbuildingSupport;
     return link?.cycleId===c.id&&Number(link.week)===week&&String(link.day).toUpperCase()===day;
    });
    const valid=ex=>(ex.sets||[]).filter(set=>set?.done===true&&
      !/^(w|warm.?up|cardio)$/i.test(String(set.type||''))&&
      Number.isFinite(Number(set.weight))&&Number(set.weight)>=0&&
      Number.isInteger(Number(set.reps))&&Number(set.reps)>0).length;
    // Prefer the number of exercises and sets prescribed WHEN this workout
    // was started. A later engine upgrade must not invalidate saved training.
    const originalCount=Number(exercises[0]?.sxPowerbuildingSupport?.plannedExerciseCount);
    if(exercises.length&&Number.isInteger(originalCount)&&originalCount>0){
      return exercises.length>=originalCount&&exercises.every(ex=>{
       const original=Number(ex.sxPowerbuildingSupport?.plannedSets);
       return Number.isInteger(original)&&original>0&&valid(ex)>=original;
      });
    }
    // Grandfather legacy Week 5 workouts generated by the old blanket
    // one-set rule; they may have contained only two supporting exercises.
    if(week===5&&exercises.length>=2&&exercises.every(ex=>
      (ex.sets||[]).length===1&&valid(ex)===1))return true;
    return expected.length>0&&expected.every(target=>exercises.some(ex=>
     norm(ex.name)===norm(target.name)&&valid(ex)>=target.sets));
   });
  }catch(_){return false}
 }
 function pendingSupportDay(cycleArg,storage=global.localStorage){
  const c=cycleArg||activeCycle(storage);
  if(!c||!c.lifts?.length)return null;
  const prefs=read(c.id,storage),days=transitionDays(c,prefs);
  if(!prefs.enabled||prefs.days<=c.lifts.length||prefs.days<c.lifts.length)return null;
  const start=Date.parse(c.id);
  const logs=Array.isArray(c.logs)?c.logs:[];
  // The 4th day belongs to the week JUST completed by all main lifts.
  // The next main lift's week counter has already advanced by this point.
  let completedWeek=0;
  for(let week=5;week>=1;week--){
   if(c.compoundReconfiguration?.version===1&&week<c.compoundReconfiguration.effectiveWeek||c.compoundTransition?.version===1&&week<c.compoundTransition.startWeek||prefs.scheduleChange?.version===1&&week<prefs.scheduleChange.effectiveWeek)continue;
   const substitutes=global.SXAscensionPrescription?.substitutedDays?.({cycle:{created:c.id,exercises:c.lifts,compoundTransition:c.compoundTransition}},storage)||[];
   if(c.lifts.every(lift=>substitutes.some(d=>d.lift===lift&&d.week===week)||logs.some(log=>
    log?.lift===lift&&Number(log.week)===week&&log.setsComplete===true&&
    (log.cycleId?log.cycleId===c.id:
     Number.isFinite(Date.parse(log.date))&&Date.parse(log.date)>=start)))){
    completedWeek=week;break;
   }
  }
  if(!completedWeek||c.lifts.some(lift=>weekFor(c,lift)<=completedWeek))return null;
  for(let index=c.lifts.length;index<days.length;index++){
   const day=days[index];
   const exercises=supportExercises(c,prefs,index,completedWeek,storage);
   if(!exercises.length)continue;
   if(!completedSupportDay(c,day,completedWeek,exercises,storage))
    return {day,index,kind:'support',week:completedWeek,
     title:supportTitle(c,prefs,index,completedWeek,storage),role:supportProfile(c,prefs,index,completedWeek,storage).role,exercises};
  }
  return null;
 }
 function schedule(cycleArg,storage=global.localStorage){
  const c=cycleArg||activeCycle(storage);
  if(!c)return {valid:false,message:'No active AscensionX cycle.',slots:[]};
  const prefs=read(c.id,storage),count=prefs.days;
  if(count<c.lifts.length)return {valid:false,message:'Choose at least as many days as selected compound lifts.',slots:[]};
  const pending=pendingSupportDay(c,storage);
  // Support gets its *own* completed week; compound prescriptions keep
  // their independently advancing current weeks.
  // The latest lift must not force a premature Week 5 taper on support
  // when another lift is still at Week 4 (or earlier).
  const week=pending?.week||Math.min(...c.lifts.map(l=>weekFor(c,l)));
  const slots=transitionDays(c,prefs).map((day,index)=>{
   const lift=c.lifts[index];
   if(lift)return {day,kind:'ascension',lift,week:weekFor(c,lift),
    title:lift+' · AscensionX · Week '+weekFor(c,lift),exercises:plan(lift,weekFor(c,lift),{},storage)};
   return {day,kind:'support',title:supportTitle(c,prefs,index,week,storage),
    week,lift:null,role:supportProfile(c,prefs,index,week,storage).role,
    exercises:supportExercises(c,prefs,index,week,storage)};
  });
  return {valid:true,message:'Suggested layout, not guaranteed recovery. Main sets stay owned by AscensionX; reschedule around sleep, soreness and performance.',week,slots};
 }
 // Keep the next unfinished assistance session available to select even
 // before the primary lifts are complete. Only pendingSupportDay determines
 // automatic Continue order. Manual scheduling never changes main counters.
 function selectableSupportDay(cycleArg,storage=global.localStorage){
  const c=cycleArg||activeCycle(storage);
  if(!c||!read(c.id,storage).enabled)return null;
  const pending=pendingSupportDay(c,storage);
  if(pending)return {...pending,ready:true};
  const layout=schedule(c,storage);
  if(!layout.valid)return null;
  const slot=layout.slots.find(x=>x.kind==='support'&&x.week<6&&x.exercises?.length&&
    !completedSupportDay(c,x.day,x.week,x.exercises,storage));
  return slot?{...slot,ready:false}:null;
 }
 // This is the SAME planner used by the new-cycle editor. Previously it
 // rendered LIB[lift].slice(0,3) and FOURTH[..].slice(...), so changing
 // priority only changed a label, and day five repeated day four.
 function previewSchedule(selectedLifts,settings={},cycleArg=null,storage=global.localStorage){
  const lifts=(Array.isArray(selectedLifts)?selectedLifts:[]).filter(x=>LIFTS.includes(x));
  const focus=FOCUS_LIFTS[settings.focus]?settings.focus:'strength';
  const count=Math.round(Number(settings.days)||4);
  if(!DAYS[count]||count<lifts.length)return {valid:false,slots:[],
   message:'Choose at least as many days as selected compound lifts.'};
  const match=!!cycleArg&&lifts.length===cycleArg.lifts.length&&
   lifts.every(lift=>cycleArg.lifts.includes(lift));
  const lastWeek=cycleArg?Math.min(...lifts.map(lift=>
   cycleArg.lifts.includes(lift)?weekFor(cycleArg,lift):1)):1;
  const prefs={...settings,focus,days:count};
  const pending=match&&settings.enabled?pendingSupportDay(cycleArg,storage)?.week:null;
  const supportWeek=pending||lastWeek;
  const holder={id:match?cycleArg.id:null,lifts};
  const slots=DAYS[count].map((day,index)=>{
   const lift=lifts[index];
   if(lift){
    const inCycle=!!cycleArg&&cycleArg.lifts.includes(lift);
    const week=inCycle?weekFor(cycleArg,lift):1;
    return {day,kind:'ascension',lift,week,title:lift+' · Week '+week,
     exercises:match&&settings.enabled?plan(lift,week,{},storage):
      buildLiftPlan(lift,week,focus,holder.id,storage,{...holder,prefs})};
   }
   const week=supportWeek;
   return {day,kind:'support',lift:null,week,
    title:supportTitle(holder,prefs,index,week,storage),
    role:supportProfile(holder,prefs,index,week,storage).role,
    exercises:supportExercises(holder,prefs,index,week,storage)};
  });
  return {valid:true,focus,week:supportWeek,slots};
 }
 // A new cycle has no stable ID yet: keep the builder's choices in memory
 // and commit them ONLY after the athlete confirms creating that cycle.
 const DEFAULT_DRAFT=()=>({enabled:false,focus:'strength',days:4});
 let draft=DEFAULT_DRAFT();
 function selectedDraftLifts(){
  if(!global.document)return [];
  return [...global.document.querySelectorAll('#cycleExerciseOptions input[type="checkbox"]:checked')]
   .map(input=>input.value).filter(lift=>LIFTS.includes(lift));
 }
 function previewEnabled(){
  const active=activeCycle();
  return active?read(active.id).enabled:draft.enabled;
 }
 function beginEditor(){
  if(!activeCycle())draft=DEFAULT_DRAFT();
  refreshEditor();
 }
 function discardDraft(){
  if(!activeCycle())draft=DEFAULT_DRAFT();
 }
 function commitDraft(){
  const current=activeCycle();
  if(!current||!draft.enabled)return null;
  const configured={...draft};
  draft=DEFAULT_DRAFT();
  return save(configured);
 }
 function refreshEditor(){
  const card=global.document?.getElementById('sxAscAdaptiveCard');
  if(card&&typeof card.sxRender==='function')card.sxRender();
 }
 function mountEditor(){
  if(!global.document)return;
  const anchor=document.getElementById('sxCycleLiftSection');
  if(!anchor||document.getElementById('sxAscAdaptiveCard'))return;
  const card=document.createElement('section');
  card.id='sxAscAdaptiveCard';card.className='card sx-cycle-setup-section';
  card.setAttribute('aria-label','Adaptive Programming settings');
  card.innerHTML=[
   '<div class="sx-adaptive-head">',
    '<div><div class="eyebrow">03 · INTELLIGENT ASSISTANCE</div><h3>Adaptive Programming</h3></div>',
    '<label class="sx-adaptive-switch" for="sxAscAdaptiveEnabled">',
     '<input id="sxAscAdaptiveEnabled" type="checkbox" role="switch">',
     '<span class="sx-adaptive-track" aria-hidden="true"></span>',
     '<span class="sx-adaptive-state" id="sxAscAdaptiveToggleLabel">OFF</span>',
    '</label>',
   '</div>',
   '<p class="sx-adaptive-intro">Build complete training days around your AscensionX lifts. Supporting exercises are selected to develop weak points and muscle size without unnecessary heavy overlap.</p>',
   '<div id="sxAscAdaptiveOptions" hidden>',
    '<div class="sx-adaptive-fields">',
     '<div class="field"><label for="sxAscAdaptiveFocus">TRAINING PRIORITY</label><select id="sxAscAdaptiveFocus">',
      '<option value="strength">Maximum Compound Strength · Powerlifting</option>',
      '<option value="balanced">Balanced Powerbuilding · Strength + Size</option>',
      '<option value="hypertrophy">Hypertrophy + Strength · Size First</option>',
     '</select></div>',
     '<div class="field"><label for="sxAscAdaptiveDays">DAYS PER WEEK</label><select id="sxAscAdaptiveDays">',
      '<option value="3">3 days</option><option value="4">4 days</option><option value="5">5 days</option>',
     '</select></div>',
    '</div>',
    '<details id="sxAscAdaptivePlanDetails" class="sx-adaptive-details" open>',
     '<summary>YOUR TRAINING DAYS <span aria-hidden="true">⌄</span></summary>',
     '<div id="sxAscAdaptivePreview" class="sx-adaptive-preview"></div>',
    '</details>',
   '</div>',
   '<p id="sxAscAdaptiveStatus" class="sx-adaptive-status" role="status" aria-live="polite"></p>'
  ].join('');
  anchor.insertAdjacentElement('afterend',card);
  function render(){
   const current=activeCycle(), selected=selectedDraftLifts();
   const pref=current?read(current.id):draft;
   const enabledBox=document.getElementById('sxAscAdaptiveEnabled');
   const requiredDays=Math.max(3,Math.min(5,selected.length));
   const daysPicker=document.getElementById('sxAscAdaptiveDays');
   enabledBox.checked=pref.enabled;
   document.getElementById('sxAscAdaptiveToggleLabel').textContent=pref.enabled?'ON':'OFF';
   document.getElementById('sxAscAdaptiveFocus').value=pref.focus;
   [...daysPicker.options].forEach(option=>{option.disabled=Number(option.value)<selected.length});
   // Selecting an extra main lift never corrupts an existing saved programme.
   // Temporarily preview a valid layout; persist changes only on a user action.
   const addingOHP=current?.lifts.join('|')==='Back Squat|Bench Press|Deadlift'&&!current.compoundTransition&&pref.days===4&&selected.includes('Overhead Press')&&selected.length===4;
   const previewDays=addingOHP?5:Math.max(requiredDays,pref.days);
   daysPicker.value=String(previewDays);
   document.getElementById('sxAscAdaptiveOptions').hidden=!pref.enabled;
   const status=document.getElementById('sxAscAdaptiveStatus');
   const preview=document.getElementById('sxAscAdaptivePreview');
   if(!pref.enabled){
    status.textContent='OFF · Manual assistance options remain available below.';
    preview.replaceChildren();return;
   }
   const waiting=!current;
   const incompatible=previewDays!==pref.days;
   status.textContent=waiting?'Settings will be saved when you create this cycle.':
     incompatible?'Select '+previewDays+' training days for '+selected.length+' primary lifts.':
     'Enabled for this cycle · changes to these controls save automatically.';
   preview.replaceChildren();
   const previewSettings={...pref,days:previewDays};
   const transition=addingOHP?previewAddOHP(JSON.parse(global.localStorage.getItem(CYCLE_KEY)||'null'),global.localStorage):null;
   const same=current&&selected.join('|')===current.lifts.join('|')&&!incompatible;
   const change=current&&!same&&!addingOHP&&selected.length&&selected.join('|')!==current.lifts.join('|')?previewCompoundChange(JSON.parse(global.localStorage.getItem(CYCLE_KEY)||'null'),selected,global.localStorage):null;
   const built=transition?(transition.valid?transition.layout:transition):change?(change.valid?change.layout:change):same?schedule(current):previewSchedule(selected,previewSettings,null);
   if(!built.valid){
    const error=document.createElement('p');
    error.textContent=built.message;preview.appendChild(error);return;
   }
   for(const slot of built.slots){
    const box=document.createElement('div');
    box.className='sx-adaptive-preview-day';
    const heading=document.createElement('strong');
    heading.textContent=slot.title;
    box.appendChild(heading);
    const details=document.createElement('div');
    details.className='sx-adaptive-preview-exercises';
    if(!slot.exercises.length){
     const line=document.createElement('div');
     line.textContent='No accessories · recovery week';
     details.appendChild(line);
    }else for(const ex of slot.exercises){
     const line=document.createElement('div');
     line.className='sx-adaptive-preview-exercise';
     const headline=document.createElement('strong');
     headline.className='sx-adaptive-exercise-name';
     headline.textContent=ex.name;
     const prescription=document.createElement('span');
     prescription.className='sx-adaptive-exercise-dose';
     prescription.textContent=formatPrescription(ex).split(' · ').slice(1).join(' - ');
     line.append(headline,prescription);
     // Only surface a verified numerical increase from comparable performance.
     const previous=Number(ex.evidence?.previousKg),next=Number(ex.suggestedKg);
     if(!ex.tmPercent&&ex.confidence==='moderate'&&previous>0&&next>previous&&next<=previous*1.10){
      const context=document.createElement('small');
      context.className='sx-adaptive-exercise-why';
      context.textContent='Consider increasing weight by '+Number(((next/previous-1)*100).toFixed(1))+'%.';
      line.appendChild(context);
     }
     details.appendChild(line);
    }
    box.appendChild(details);
    preview.appendChild(box);
   }
  }
  card.sxRender=render;
  card.addEventListener('change',event=>{
   const id=event.target.id,current=activeCycle();
   const update=id==='sxAscAdaptiveEnabled'?{enabled:event.target.checked}:
     id==='sxAscAdaptiveFocus'?{focus:event.target.value}:
     id==='sxAscAdaptiveDays'?{days:Number(event.target.value)}:null;
   if(!update)return;
   if(id==='sxAscAdaptiveDays'&&Number(event.target.value)<selectedDraftLifts().length){render();return}
   if(current?.lifts.join('|')==='Back Squat|Bench Press|Deadlift'&&selectedDraftLifts().includes('Overhead Press')){render();return;}
   if(current){
    try{
     if(id==='sxAscAdaptiveDays'&&update.days!==read(current.id).days){
      const result=previewDayCountChange(update.days);
      if(!result.valid){render();document.getElementById('sxAscAdaptiveStatus').textContent=result.message;return;}
      if(!global.confirm(result.message+'\n\n'+result.layout.slots.map(s=>s.day+' · '+s.title).join('\n'))){render();return;}
      const applied=applyDayCountChange(update.days);
      if(!applied.valid){render();document.getElementById('sxAscAdaptiveStatus').textContent=applied.message;return;}
     }else save(update);
    }catch(_){
     const status=document.getElementById('sxAscAdaptiveStatus');
     status.textContent='Could not save the setting. Try again.';return;
    }
   }else draft={...draft,...update};
   render();
   if(typeof global.renderCycleLoads==='function')global.renderCycleLoads();
   if(typeof global.renderSXCycleManageLiveSnapshot==='function')
    global.renderSXCycleManageLiveSnapshot();
  });
  const dialog=document.getElementById('cycleEditorBackdrop');
  if(dialog&&typeof MutationObserver==='function')
   new MutationObserver(()=>{if(dialog.classList.contains('open'))render()})
    .observe(dialog,{attributes:true,attributeFilter:['class']});
  render();
 }
 // Verified same-origin message from the embedded AscensionX Continue Training dialog.
 // Only the host can create the support workout; no historical workout is ever modified.
 global.addEventListener?.('message',event=>{
  if(event?.data?.type!=='spartx:ascensionAdaptiveSupport')return;
  // SpartanX mounts the AscensionX iframe inside an *open shadow root*
  // (#sxAscensionPortalHost). document.getElementById cannot see it there.
  // Resolve the actual frame before checking the trusted message source.
  const host=global.document?.getElementById('sxAscensionPortalHost');
  const frame=host?.shadowRoot?.getElementById('ascensionXEmbedFrame')||
   global.document?.getElementById('ascensionXEmbedFrame');
  if(!frame||event.origin!==global.location.origin||event.source!==frame.contentWindow)return;
  const payload=event.data.payload||{},c=activeCycle();
  let success=false,message='Unable to load the selected adaptive training day.';
  if(c&&read(c.id).enabled&&payload.cycleId===c.id){
   const approved=schedule(c),slot=approved.slots?.find(x=>x.kind==='support'&&x.day===payload.day&&x.title===payload.name);
   if(approved.valid&&slot&&slot.week===Number(payload.week)&&typeof global.SpartanXStartPowerbuildingSupportSession==='function'){
    try{
     success=global.SpartanXStartPowerbuildingSupportSession({
      cycleId:c.id,week:approved.week,day:slot.day,name:slot.title,exercises:slot.exercises
     })===true;
    }catch(_){}
   }
  }
  try{frame.contentWindow.postMessage({
   type:'spartx:ascensionImportResult',requestId:event.data.requestId,success,message
  },global.location.origin)}catch(_){}
  // The visible Workout Continue popup must close on success or show a retry message.
  try{global.dispatchEvent(new global.CustomEvent('spartx:ascensionAdaptiveSupportResult',
    {detail:{success,message}}))}catch(_){}
 });
 global.SXAscensionAdaptive=Object.freeze({KEY,previewAddOHP,previewCompoundChange,previewDayCountChange,applyDayCountChange,primarySubstitute,LIB,FOURTH,FOCUS_LIFTS,SUPPORT_ROLES,activeCycle,read,enabled,save,plan,previewSchedule,schedule,pendingSupportDay,selectableSupportDay,supportCandidates,confirmSavedSupport,recommend,equipmentRules,setEquipment,formatPrescription,supportLoad,supportTrainingMax,techniqueLoad,substitutePrescription,prescribeSubstitution,weeklyVolumePlan,coverageAudit,architectureReport,rankArchitectureCandidates,sequenceArchitecture,auditArchitecture,architectureFamily,coreSupportPlan,methodologyDose,previewOptimisation,beginEditor,discardDraft,commitDraft,previewEnabled,refreshEditor});
 if(global.document?.readyState==='loading')global.document.addEventListener('DOMContentLoaded',mountEditor,{once:true});
 else mountEditor();
})(typeof window!=='undefined'?window:globalThis);
}
/* AscensionX2/engine.js */
if(!window.SX2Engine){
/* AscensionX 2.0 — independent PR-first development engine.
 * This file never reads, writes, imports or changes classic AscensionX data.
 * Percentages, workload and fatigue rules are provisional coaching heuristics.
 */
(function(root){
'use strict';
const VERSION='2.0-dev.3';
const LIFTS=['Back Squat','Bench Press','Deadlift'];
const DAYS=['Squat','Bench Press','Deadlift','Secondary Squat & Bench','Upper Assistance'];
const round=(n,step=2.5)=>Math.max(step,Math.round(n/step)*step);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const number=(v,lo,hi,name)=>{const n=Number(v);if(v===''||v==null||!Number.isFinite(n)||n<lo||n>hi)throw Error(name+' must be between '+lo+' and '+hi+'.');return n;};
const entry=(pct,reps,backPct,backSets,backReps,rpe,phase)=>({pct,reps,backPct,backSets,backReps,rpe,phase});
const CONFIG={
 4:[entry(.75,5,.68,3,5,7,'Foundation'),entry(.84,3,.76,3,3,7.5,'Strength'),entry(.91,1,.80,2,2,8,'Peak practice'),entry(0,0,0,0,0,0,'Assessment')],
 8:[entry(.74,5,.68,3,5,7,'Volume'),entry(.78,5,.72,3,5,7.5,'Volume'),entry(.82,4,.75,3,4,7.5,'Build'),entry(.60,5,.55,0,5,6,'Deload'),entry(.85,3,.78,3,3,8,'Strength'),entry(.88,2,.81,2,3,8,'Strength'),entry(.93,1,.82,2,2,8,'Peak practice'),entry(0,0,0,0,0,0,'Assessment')],
 12:[entry(.74,5,.67,3,5,7,'Volume'),entry(.775,5,.70,3,5,7.5,'Volume'),entry(.80,4,.73,3,4,7.5,'Volume'),entry(.60,5,.55,0,5,6,'Deload'),entry(.825,4,.76,3,4,7.5,'Build'),entry(.85,3,.79,3,3,8,'Strength'),entry(.875,3,.81,2,3,8,'Strength'),entry(.65,3,.60,0,3,6,'Recovery'),entry(.90,2,.84,2,2,8,'Intensification'),entry(.94,1,.86,2,2,8,'Heavy singles'),entry(.78,2,.70,1,2,6.5,'Taper'),entry(0,0,0,0,0,0,'Assessment')]
};
function normalize(raw){
 if(!raw||typeof raw!=='object')throw Error('Enter the athlete details.');
 const weeks=number(raw.weeks,4,12,'Cycle length');if(!CONFIG[weeks])throw Error('Choose 4, 8 or 12 weeks.');
 const days=number(raw.days,3,5,'Training days');if(!Number.isInteger(days))throw Error('Training days must be whole.');
 const maxes={},goals={};for(const lift of LIFTS){
  maxes[lift]=number(raw.maxes&&raw.maxes[lift],30,500,lift+' 1RM');
  goals[lift]=number(raw.goals&&raw.goals[lift],30,550,lift+' goal');
  if(goals[lift]<=maxes[lift])throw Error(lift+' PR goal must exceed your recorded 1RM.');
 }
 const step=number(raw.step==null?2.5:raw.step,0.5,5,'Plate increment');
 const weekMinutes=number(raw.minutes==null?105:raw.minutes,45,180,'Session minutes');
 const sleep=number(raw.sleep==null?7:raw.sleep,3,12,'Average sleep');
 const recovery=['good','normal','limited'].includes(raw.recovery)?raw.recovery:'normal';
 const equipment=['full','basic'].includes(raw.equipment)?raw.equipment:'full';
 const choices={
  'Back Squat':['out-of-hole','hips-first','torso','knees','depth'],
  'Bench Press':['off-chest','midpoint','lockout','bar-path','tightness'],
  'Deadlift':['off-floor','knees','lockout','back-position','tension']
 };
 const weakPoints={};for(const lift of LIFTS){
  weakPoints[lift]=(Array.isArray(raw.weakPoints&&raw.weakPoints[lift])?raw.weakPoints[lift]:[])
   .filter((v,i,a)=>choices[lift].includes(v)&&a.indexOf(v)===i);
 }
 const optional=(value,min,max,label)=>value==null||value===''?null:number(value,min,max,label);
 const choice=(value,values,fallback)=>values.includes(value)?value:fallback;
 const age=optional(raw.age,18,90,'Age');
 const bodyweight=optional(raw.bodyweight,30,350,'Bodyweight');
 const height=optional(raw.height,100,250,'Height');
 const experience=choice(raw.experience,['beginner','intermediate','advanced'],'intermediate');
 const job=choice(raw.job,['low','moderate','high'],'moderate');
 const nutrition=choice(raw.nutrition,['deficit','maintenance','surplus'],'maintenance');
 const activity=choice(raw.activity,['low','moderate','high'],'low');
 const focus=choice(raw.focus,['strength','balanced'],'strength');
 const allowed=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 const availability=Array.isArray(raw.availability)?allowed.filter(x=>raw.availability.includes(x)):[];
 const trainingDays=Array.isArray(raw.trainingDays)?raw.trainingDays.filter(x=>allowed.includes(x)):[];
 if(trainingDays.length&&
   (trainingDays.length!==days||new Set(trainingDays).size!==days||trainingDays.some(x=>!availability.includes(x))))
  throw Error('Training-day schedule must use '+days+' distinct available days.');
 return {weeks,days,maxes,goals,step,minutes:weekMinutes,sleep,recovery,equipment,weakPoints,
  age,bodyweight,height,experience,job,nutrition,activity,focus,availability,trainingDays};
}
function makeSet(type,kg,reps,rpe){return {type,kg,reps,rpe};}
function main(lift,p,cfg,week){
 const max=p.maxes[lift],step=p.step;
 const phase=cfg.phase;
 const pct=lift==='Deadlift'&&['Volume','Build'].includes(phase)?cfg.pct-.015:cfg.pct;
 const mainKg=round(max*pct,step);
 const backKg=round(max*cfg.backPct,step);
 const warm=[.40,.55,.70,.85].map((ratio,i)=>makeSet('warmup',round(mainKg*ratio,step),[5,3,2,1][i]))
  .filter((x,i,arr)=>x.kg<mainKg&&(i===0||x.kg>arr[i-1].kg));
 const sets=[...warm,makeSet('top',mainKg,cfg.reps,cfg.rpe),
  ...Array.from({length:cfg.backSets},()=>makeSet('backdown',Math.min(mainKg,backKg),cfg.backReps,Math.min(cfg.rpe,7.5)))];
 return {name:lift,role:'primary',sets,rest:240,
  rationale:'Competition-lift practice, phase-specific loading and top-set RPE used for review.'};
}
function support(name,sets,reps,rpe,reason){
 return {name,role:'accessory',sets:Array.from({length:sets},()=>makeSet('work',null,reps,rpe)),rest:90,rationale:reason};
}
function variant(name,kg,sets,reps){
 return {name,role:'secondary',sets:Array.from({length:sets},()=>makeSet('work',kg,reps,7)),rest:180,rationale:'Submaximal technical exposure; stop or adjust if the movement causes discomfort.'};
}
function addDay(label,items){return {name:label,exercises:items};}
function workload(cfg,p){
 const recovering=['Deload','Recovery','Taper','Assessment'].includes(cfg.phase);
 // A high-activity job, high training-adjacent activity, or calorie deficit
 // warrants a conservative initial assistance dose. Normal recovery does not
 // lose sets solely because the athlete has a moderately physical job.
 const lower=p.recovery==='limited'||p.sleep<6||p.job==='high'||
  p.activity==='high'||p.nutrition==='deficit'||p.experience==='beginner';
 return recovering?1:lower?2:3;
}
function weekPlan(p,index){
 const w=index+1,cfg=CONFIG[p.weeks][index],phase=cfg.phase;
 if(phase==='Assessment'){
  const attempts={};
  for(const lift of LIFTS){
   const max=p.maxes[lift],goal=p.goals[lift],step=p.step;
   const opener=round(max*.92,step),second=round(max*.99,step);
   const third=Math.max(second+step,Math.min(goal,round(max*1.035,step)));
   attempts[lift]={opener,second,third,goal,previousMax:max};
  }
  return {week:w,phase,assessment:true,attempts,
   explanation:'Optional PR assessment, not an automatic maximum test. Attempt selection depends on warm-ups, bar speed, technique and readiness.',
   sessions:[addDay('Test or submaximal assessment',LIFTS.map(lift=>({
    name:lift,role:'assessment',
    sets:[makeSet('opener',attempts[lift].opener,1,7.5),makeSet('second',attempts[lift].second,1,8.5),makeSet('candidate',attempts[lift].third,1,null)],
    rest:300,rationale:'Candidate attempts only; never automatically attempt the third lift.'
   })))]};
 }
 const n=workload(cfg,p),lean=['Deload','Recovery','Taper'].includes(phase);
 const squat=main('Back Squat',p,cfg,w);
 const bench=main('Bench Press',p,cfg,w);
 const deadlift=main('Deadlift',p,cfg,w);
 const squatWeak=p.weakPoints['Back Squat'];
 const benchWeak=p.weakPoints['Bench Press'];
 const quad=p.equipment==='full'?(squatWeak.includes('out-of-hole')?'Leg Press':'Hack Squat'):'Bulgarian Split Squat';
 const chest=p.equipment==='full'?
  (p.focus==='balanced'?'Incline Dumbbell Press':'Machine Chest Press'):
  'Neutral-Grip Dumbbell Press';
 const core=p.equipment==='full'?'Cable Crunch':'Dead Bug';
 const arm=p.equipment==='full'?'Triceps Pushdown':'Dumbbell Triceps Extension';
 const rows=p.equipment==='full'?'Chest-Supported Row':'Dumbbell Row';
 const lat=p.equipment==='full'?'Lat Pulldown':'Pull-Up';
 const days=[
  addDay('Day 1 · Squat',[
   squat,
   support(quad,n,8,8,'Knee-dominant quad assistance with manageable axial demand.'),
   ...(lean?[]:[support(w<=3?'Bulgarian Split Squat':'Leg Extension',n,10,7.5,'Single-leg or quad capacity; reduces near peaking.')]),
   support('45° Back Extension',n,10,7,'Posterior-chain trunk endurance.'),
   support(core,n,12,7.5,'Trunk stability without shoulder-loaded hanging.')
  ]),
  addDay('Day 2 · Bench Press',[
   bench,support(chest,n,8,8,'Chest hypertrophy without excessive barbell specificity.'),
   support(rows,n,10,8,'Horizontal pulling and scapular control.'),
   support(arm,n,10,8,benchWeak.includes('lockout')?'Elbow-extension work complements lockout practice.':'Triceps capacity.'),
   support('Reverse Pec Deck',n,12,8,'Rear-delt and upper-back coverage.')
  ]),
  addDay('Day 3 · Deadlift',[
   deadlift,
   ...(!lean&&w<=7?[support('Romanian Deadlift',p.recovery==='limited'?2:3,8,7,'Hip-hinge practice after deadlifts, moderated for fatigue.')]:[]),
   support(lat,n,10,8,'Vertical pulling.'),
   support(p.equipment==='full'?'Seated Leg Curl':'Sliding Leg Curl',n,10,8,'Knee flexion and hamstring coverage.')
  ])
 ];
 if(p.days>=4){
  const fatigue=lean||w>=9;
  const secondaryReps=fatigue?3:w<=3?5:w<=7?4:3;
  const secondaryCount=fatigue?2:3;
  const pause=round(p.maxes['Back Squat']*(fatigue ? 0.55 : w<=3 ? 0.63 : w<=7 ? 0.68 : 0.70),p.step);
  const close=round(p.maxes['Bench Press']*(fatigue ? 0.55 : w<=3 ? 0.65 : w<=7 ? 0.71 : 0.73),p.step);
  days.push(addDay('Day 4 · Secondary Squat & Bench',[
   variant(squatWeak.includes('hips-first')?'Tempo Squat':'Paused Back Squat',pause,secondaryCount,secondaryReps),
   variant('Close-Grip Bench Press',close,secondaryCount,secondaryReps),
   support(p.equipment==='full'?'Seated Cable Row':'Dumbbell Row',n,10,8,'Back volume.'),
   support('Dumbbell Lateral Raise',n,12,8,'Deltoid coverage.'),
   support('Dumbbell Curl',n,10,8,'Elbow flexors.'),
   support(arm,n,10,8,'Triceps assistance.')
  ]));
 }else{
  // Three-day athletes get modest secondary exposures without another day.
  days[1].exercises.push(variant('Paused Back Squat',round(p.maxes['Back Squat']*.55,p.step),lean?1:2,4));
  days[2].exercises.push(variant('Close-Grip Bench Press',round(p.maxes['Bench Press']*.60,p.step),lean?1:2,5));
 }
 if(p.days===5){
  days.push(addDay('Day 5 · Upper Assistance',[
   support(rows,n,10,8,'Upper back.'),
   support(chest,lean?1:2,10,7,'Low-stress pressing.'),
   support('Dumbbell Curl',n,10,8,'Biceps.'),
   support(arm,n,10,8,'Triceps.')
  ]));
 }
 if(lean)for(const d of days)d.exercises=d.exercises.filter(e=>e.role!=='accessory'||['45° Back Extension','Cable Crunch','Dead Bug','Chest-Supported Row','Dumbbell Row','Lat Pulldown','Pull-Up'].includes(e.name));
 if(p.trainingDays?.length===days.length)
  days.forEach((session,index)=>{session.day=p.trainingDays[index];});
 const warnings=[];
 for(const d of days){
  const names=d.exercises.map(e=>e.name);
  if(new Set(names).size!==names.length)warnings.push('Check repeated exercise in '+d.name);
  // Keep session-length heuristics visible. Do not silently delete primary lifts.
  const estimate=d.exercises.reduce((m,e)=>m+3+e.sets.reduce((time,set)=>time+(set.type==='warmup'?2.5:e.role==='primary'?5:e.role==='secondary'?4:3),0),5);
  d.estimatedMinutes=Math.round(estimate);
  if(estimate>p.minutes)warnings.push(d.name+' could exceed '+p.minutes+' minutes; consider assistance reductions.');
 }
 return {week:w,phase,assessment:false,sessions:days,warnings};
}
function generate(raw){
 const profile=normalize(raw);
 const weeks=Array.from({length:profile.weeks},(_,i)=>weekPlan(profile,i));
 const warnings=[...new Set(weeks.flatMap(w=>w.warnings||[]))];
 if(profile.sleep<6)warnings.unshift('Limited sleep: reduce working-set effort and consider a lower-volume split.');
 if(profile.goals['Back Squat']>profile.maxes['Back Squat']*1.07)warnings.push('Squat PR goal is ambitious; programme does not guarantee this increase.');
 return {version:VERSION,profile,weeks,
  warnings,method:'PR-first powerlifting, phase-based loading, top-set RPE review, fatigue safeguards and optional testing.',
  disclaimers:['Percentages and set counts are starting coaching heuristics, not personalised guarantees.',
   'Optional PR attempts require fresh readiness and technique review.'],
  independent:true};
}
/* Revise the current development cycle without touching logged training.
 * Completed/logged weeks keep their original prescriptions. Future weeks
 * are regenerated deliberately, while the cycle identity is preserved.
 */
function revise(active,input){
 if(!active?.plan?.independent||!Array.isArray(active.plan.weeks)||!Array.isArray(active.logs))
  throw Error('An active standalone 2.0 cycle is required.');
 const old=active.plan.profile;
 const next=generate(input),p=next.profile;
 const cutoff=active.logs.reduce((highest,log)=>{
  const week=Number(log?.week);
  return Number.isInteger(week)&&week>=1&&week<=old.weeks?Math.max(highest,week):highest;
 },0);
 if(cutoff&&(p.weeks!==old.weeks||p.days!==old.days))
  throw Error('Cycle length and training-day count are locked once sessions are logged. Start a new cycle to change them.');
 const oldWeeks=active.plan.weeks;
 if(cutoff>0)for(let i=0;i<Math.min(cutoff,next.weeks.length);i++)next.weeks[i]=oldWeeks[i];
 return {plan:next,preservedThrough:cutoff};
}
function reviewTop(planned,actual,step=2.5){
 if(!planned||!actual||!Number.isFinite(+actual.kg)||+actual.kg<=0||!Number.isInteger(+actual.reps)||
   !Number.isFinite(+actual.rpe)||+actual.rpe<6||+actual.rpe>10)return {status:'insufficient',delta:0,reason:'Enter a valid top-set load, reps and RPE to review the next exposure.'};
 const target=planned.sets.find(s=>s.type==='top');
 if(!target)return {status:'assessment',delta:0,reason:'Test-week attempts are athlete-controlled.'};
 if(+actual.reps<target.reps||+actual.rpe>=9.5)
  return {status:'reduce-review',delta:-step,reason:'Missed reps or very high effort. Consider reducing upcoming load after reviewing technique and recovery.'};
 if(+actual.reps>=target.reps&&+actual.rpe<=target.rpe-1)
  return {status:'increase-candidate',delta:step,reason:'Work was easier than target. Consider a small upward adjustment after confirming repeated performance.'};
 return {status:'on-target',delta:0,reason:'On target. Continue the phase plan unless recovery suggests otherwise.'};
}
root.SX2Engine=Object.freeze({VERSION,LIFTS,DAYS,CONFIG,normalize,generate,revise,reviewTop,round});
if(typeof module!=='undefined'&&module.exports)module.exports=root.SX2Engine;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/exercise-intelligence.js */
if(!window.SXExerciseIntelligence){
/* CORE Exercise Intelligence v0.5 foundation. Anatomy and training
 * relationships are curated classifications; numerical scores are ordinal
 * coaching heuristics, NOT measured fatigue, safety or hypertrophy outcomes. */
(function(root){
'use strict';
const VERSION='0.5.0-exercise';
const EVIDENCE=Object.freeze({
 acsm:{type:'overview of reviews',url:'https://pubmed.ncbi.nlm.nih.gov/41843416/',scope:'General resistance training programming and elastic resistance; not exercise-specific scores.'},
 elastic:{type:'systematic review',url:'https://pubmed.ncbi.nlm.nih.gov/30815258/',scope:'Elastic versus conventional resistance strength outcomes.'},
 cuff:{type:'clinical exercise reference',url:'https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-and-shoulder-conditioning-program/',scope:'Shoulder internal and external rotation anatomy and conditioning; not a diagnosis or rehabilitation prescription.'},
 rows:{type:'biomechanical study',url:'https://pubmed.ncbi.nlm.nih.gov/19197209/',scope:'Lumbar loading differences among the row variations tested.'},
 curls:{type:'longitudinal study',url:'https://pubmed.ncbi.nlm.nih.gov/33009197/',scope:'Seated versus prone leg curls, not universal exercise superiority.'},
 length:{type:'review',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12951042/',scope:'Muscle length and exercise selection including knee flexion and elbow extension.'},
 rp:{type:'coaching guidance',url:'https://help.rpstrength.com/hc/en-us/articles/43549578923415-Exercise-Order',scope:'Exercise order by priority and stimulus-to-fatigue ratio.'},
 nippard:{type:'coaching guidance',url:'https://jeffnippard.com/blogs/news/how-to-get-your-gains-back-after-a-training-break',scope:'Exercise selection and fatigue trade-offs in return-to-training context.'},
 wolf:{type:'coaching guidance',url:'https://wolfcoaching.com/articles/best-exercises',scope:'Individual exercise suitability for hypertrophy.'},
 teo:{type:'coaching guidance',url:'https://ganbarumethod.com/blogs/hybrid-bodybuilding/strength-training-with-mobility',scope:'Integrating warm-ups, movement selection and mobility with resistance training.'}
});
const BAND=['Band Pull-Apart','Band External Rotation','Band Internal Rotation','Band Face Pull','Band Lateral Raise','Band Lateral Walk','Band Pallof Press','Band Row','Band Chest Press','Band Biceps Curl','Band Triceps Pushdown','Band Good Morning','Band Glute Bridge','Band Squat'];
const normal=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const registry=new Map();
const families=new Map();
const split=s=>s?s.split('|'):[];
// Each family: pattern, primary, secondary, joint actions, local/systemic/axial/stability
// scores 1–5, specificity by lift, target hypertrophy suitability, equipment, evidence.
function add(names,pattern,primary,secondary,joints,scores,specificity,hypertrophy,equipment,refs=[],notes=''){
 const family={pattern,primary:split(primary),secondary:split(secondary),jointActions:split(joints),fatigue:{local:scores[0],systemic:scores[1],axial:scores[2],stabilisation:scores[3]},specificity:{squat:specificity[0],bench:specificity[1],deadlift:specificity[2],overheadPress:specificity[3]},hypertrophySuitability:hypertrophy,equipment,evidence:['acsm',...refs],notes,confidence:{anatomy:'curated anatomical classification',ratings:'provisional heuristic'}};
 for(const name of split(names)){const key=normal(name);if(registry.has(key))throw Error('Duplicate profile '+name);registry.set(key,Object.freeze({...family,name}));}
 families.set(pattern,family);
}
add('Back Squat|Pause Squat|Tempo Squat|Box Squat|Safety Bar Squat','squat','Quadriceps|Gluteus maximus|Adductor magnus','Spinal erectors|Abdominal stabilisers','Knee extension|Hip extension|Ankle plantarflexion', [5,5,5,5],[5,0,2,0],4,'barbell',[],'Direct knee-flexion work is still needed; variations differ in specificity.');
add('Front Squat','squat','Quadriceps|Gluteus maximus','Upper back|Spinal erectors|Core','Knee extension|Hip extension|Ankle plantarflexion',[5,4,4,5],[3,0,2,0],4,'barbell');
add('Goblet Squat','squat','Quadriceps|Gluteus maximus','Core|Upper back','Knee extension|Hip extension|Ankle plantarflexion',[4,3,2,3],[2,0,1,0],4,'dumbbell');
add('Smith Machine Squat|Hack Squat','squat','Quadriceps|Gluteus maximus','Adductors','Knee extension|Hip extension|Ankle plantarflexion',[5,3,3,2],[2,0,1,0],5,'machine',[],'External support reduces balance demands; spinal compression is not zero.');
add('Leg Press|Single-Leg Leg Press','squat','Quadriceps|Gluteus maximus','Adductors','Knee extension|Hip extension',[5,3,1,1],[2,0,1,0],5,'machine');
add('Leg Extension|Single-Leg Leg Extension','knee-extension','Quadriceps','','Knee extension',[4,1,1,1],[1,0,0,0],5,'machine');
add('Bulgarian Split Squat|Reverse Lunge|Walking Lunge|Step-Up','single-leg','Quadriceps|Gluteus maximus','Adductors|Gluteus medius|Core','Knee extension|Hip extension|Hip stabilisation',[4,3,2,4],[2,0,1,0],5,'variable');
add('Single-Leg Romanian Deadlift','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Gluteus medius|Grip','Hip extension|Trunk stabilisation',[4,3,2,5],[1,0,3,0],4,'variable');
add('Romanian Deadlift|Stiff-Leg Deadlift','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Grip|Upper back','Hip extension|Trunk stabilisation',[5,4,4,4],[2,0,4,0],5,'barbell', ['length'],'Hip-extension stimulus does not replace knee flexion.');
add('45° Back Extension','hinge','Gluteus maximus|Spinal erectors','Hamstrings','Hip extension|Trunk extension or stabilisation',[4,2,2,2],[1,0,2,0],4,'bodyweight or loaded');
add('Deadlift|Conventional Deadlift|Paused Deadlift|Tempo Deadlift|Deficit Deadlift','deadlift','Gluteus maximus|Hamstrings|Quadriceps','Spinal erectors|Grip|Trapezius|Core','Hip extension|Knee extension|Trunk stabilisation',[5,5,5,5],[2,0,5,0],3,'barbell');
add('Sumo Deadlift','deadlift','Gluteus maximus|Adductor magnus|Quadriceps','Hamstrings|Spinal erectors|Grip|Core','Hip extension|Knee extension|Trunk stabilisation',[5,5,4,4],[2,0,5,0],3,'barbell');
add('Trap Bar Deadlift','deadlift','Quadriceps|Gluteus maximus','Hamstrings|Spinal erectors|Grip|Core','Hip extension|Knee extension|Trunk stabilisation',[5,4,4,4],[3,0,3,0],4,'trap bar');
add('Hip Thrust|Single-Leg Hip Thrust|Glute Bridge','hip-extension','Gluteus maximus','Hamstrings|Core','Hip extension',[4,2,1,2],[1,0,2,0],5,'variable');
add('Cable Kickback','hip-extension','Gluteus maximus','Core|Hamstrings','Hip extension',[3,1,1,2],[0,0,1,0],4,'cable');
add('Lying Leg Curl|Single-Leg Curl','knee-flexion','Hamstrings','Gastrocnemius','Knee flexion',[4,1,1,1],[1,0,1,0],5,'machine',['curls']);
add('Seated Leg Curl','knee-flexion','Hamstrings','Gastrocnemius','Knee flexion',[4,1,1,1],[1,0,1,0],5,'machine',['curls','length'],'Hip flexion lengthens the biarticular hamstrings; longer-length benefits are exercise-specific.');
add('Standing Calf Raise','calf','Gastrocnemius|Soleus','','Ankle plantarflexion',[4,1,2,2],[0,0,0,0],5,'variable');
add('Seated Calf Raise','calf','Soleus','Gastrocnemius','Ankle plantarflexion',[4,1,1,1],[0,0,0,0],4,'machine');
add('Bench Press|Paused Bench Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Scapular stabilisers','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,5,0,2],4,'barbell');
add('Bench Press Static Hold','press-isometric','Triceps|Anterior deltoid','Pectoralis major|Upper back','Elbow and shoulder isometric stabilisation',[3,3,1,4],[0,3,0,1],1,'barbell',[],'Timed hold, not a dynamic bench press repetition or 1RM.');
add('Close-Grip Bench Press','horizontal-press','Triceps|Pectoralis major','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,4,0,2],4,'barbell');
add('Incline Barbell Bench Press','incline-press','Clavicular pectoralis major|Anterior deltoid|Triceps','Scapular stabilisers','Shoulder flexion and horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,3],5,'barbell');
add('Decline Bench Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,1],4,'barbell');
add('Dumbbell Chest Press|Flat Dumbbell Press|Decline Dumbbell Press|Single-Arm Dumbbell Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Scapular stabilisers','Shoulder horizontal adduction|Elbow extension',[4,3,1,4],[0,3,0,1],5,'dumbbell');
add('Incline Dumbbell Chest Press|Incline Dumbbell Press','incline-press','Clavicular pectoralis major|Anterior deltoid|Triceps','Scapular stabilisers','Shoulder flexion and horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,2],5,'dumbbell');
add('Machine Chest Press|Single-Arm Machine Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,2,1,1],[0,2,0,1],5,'machine');
add('Push-Up|Close-Grip Push-Up','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Serratus anterior|Core','Shoulder horizontal adduction|Elbow extension',[3,2,1,3],[0,2,0,1],4,'bodyweight');
add('Weighted Dip|Bench Dip','dip','Triceps|Pectoralis major','Anterior deltoid','Shoulder extension and flexion|Elbow extension',[4,3,1,3],[0,2,0,1],4,'bodyweight or loaded',[],'Shoulder extension tolerance varies; do not force uncomfortable depth.');
add('Chest Fly|Dumbbell Fly|Incline Dumbbell Fly','chest-fly','Pectoralis major','Anterior deltoid','Shoulder horizontal adduction',[4,1,1,3],[0,1,0,0],4,'variable');
add('Machine Chest Fly','chest-fly','Pectoralis major','Anterior deltoid','Shoulder horizontal adduction',[4,1,1,1],[0,1,0,0],5,'machine');
add('Cable Crossover|Single-Arm Cable Fly','chest-fly','Pectoralis major','Anterior deltoid|Core','Shoulder horizontal adduction',[4,1,1,2],[0,1,0,0],5,'cable');
add('Overhead Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius|Core','Shoulder elevation|Elbow extension',[4,3,3,4],[0,2,0,5],4,'barbell');
add('Seated Barbell Shoulder Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius','Shoulder elevation|Elbow extension',[4,3,2,3],[0,2,0,4],4,'barbell');
add('Seated Dumbbell Shoulder Press|Single-Arm Dumbbell Shoulder Press|Arnold Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius','Shoulder elevation|Elbow extension',[4,3,2,3],[0,2,0,3],5,'dumbbell');
add('Smith Machine Shoulder Press|Machine Shoulder Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid','Shoulder elevation|Elbow extension',[4,2,1,1],[0,2,0,2],5,'machine');
add('Lateral Raise|Dumbbell Lateral Raise|Single-Arm Dumbbell Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,2],[0,0,0,1],5,'dumbbell');
add('Cable Lateral Raise|Single-Arm Cable Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,2],[0,0,0,1],5,'cable');
add('Machine Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,1],[0,0,0,1],5,'machine');
add('Rear Delt Fly','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,2,2],[0,1,0,0],4,'variable');
add('Cable Rear Delt Fly|Single-Arm Cable Rear Delt Fly','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,1,2],[0,1,0,0],5,'cable');
add('Iso Rear Delt Fly|Rear Delt Reverse Fly|Reverse Pec Deck','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,1,1],[0,1,0,0],5,'machine');
add('Face Pull','face-pull','Posterior deltoid|Middle trapezius|Rhomboids','External rotators|Biceps','Shoulder horizontal abduction|Scapular retraction|External rotation',[3,1,1,2],[0,1,0,0],4,'cable');
add('Upright Row','upright-row','Lateral deltoid|Upper trapezius','Biceps','Shoulder abduction|Elbow flexion',[4,2,2,2],[0,0,0,1],4,'variable');
add('Barbell Row|Pendlay Row','row','Latissimus dorsi|Rhomboids|Middle trapezius','Biceps|Posterior deltoid|Spinal erectors|Grip','Shoulder extension|Elbow flexion|Trunk stabilisation',[4,4,4,4],[1,1,2,0],4,'barbell',['rows']);
add('Dumbbell Row|Single-Arm Dumbbell Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid|Grip|Core','Shoulder extension|Elbow flexion|Trunk stabilisation',[4,3,2,3],[0,1,1,0],5,'dumbbell',[],'Support and trunk position influence fatigue.');
add('Chest-Supported Row|Machine High Row|Single-Arm Machine Row|Iso-Lateral Row','row','Latissimus dorsi|Rhomboids|Middle trapezius','Biceps|Posterior deltoid|Grip','Shoulder extension|Scapular retraction|Elbow flexion',[4,2,1,1],[0,1,1,0],5,'machine',[],'Assumes chest support where provided.');
add('Single-Arm Cable Row|Seated Cable Row|Wide-Grip Seated Cable Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid|Core','Shoulder extension|Scapular retraction|Elbow flexion',[4,2,2,2],[0,1,1,0],5,'cable');
add('Lat Pulldown|Neutral-Grip Lat Pulldown|Close-Grip Lat Pulldown|Single-Arm Lat Pulldown','vertical-pull','Latissimus dorsi|Teres major','Biceps|Upper back|Grip','Shoulder adduction and extension|Elbow flexion',[4,2,1,2],[0,1,1,0],5,'cable');
add('Pull-Up|Chin-Up|Assisted Pull-Up','vertical-pull','Latissimus dorsi|Biceps','Teres major|Upper back|Grip|Core','Shoulder adduction and extension|Elbow flexion',[4,3,1,3],[0,1,1,0],5,'bodyweight or assisted');
add('Straight-Arm Pulldown','shoulder-extension','Latissimus dorsi|Teres major','Triceps long head|Core','Shoulder extension',[4,1,1,2],[0,0,0,0],4,'cable');
add('Barbell Curl|EZ-Bar Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis|Grip','Elbow flexion',[4,1,1,2],[0,0,0,0],5,'barbell');
add('Dumbbell Curl|Alternating Dumbbell Curl|Concentration Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis|Grip','Elbow flexion|Forearm supination',[4,1,1,2],[0,0,0,0],5,'dumbbell');
add('Hammer Curl|Cross-Body Hammer Curl','elbow-flexion','Brachialis|Brachioradialis|Biceps brachii','Grip','Elbow flexion',[4,1,1,2],[0,0,0,0],5,'dumbbell');
add('Machine Preacher Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'machine');
add('Preacher Curl|Single-Arm Preacher Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'variable');
add('Single-Arm Cable Curl|Cable Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'cable');
add('Machine Tricep Extension','elbow-extension','Triceps','','Elbow extension',[4,1,1,1],[0,1,0,1],5,'machine');
add('Triceps Pushdown|Triceps Pushdown (Bar)|Triceps Pushdown (Rope)|Single-Arm Triceps Pushdown','elbow-extension','Triceps','','Elbow extension',[4,1,1,1],[0,1,0,1],5,'cable');
add('Overhead Triceps Extension|Single-Arm Overhead Triceps Extension','overhead-elbow-extension','Triceps long head|Triceps lateral and medial heads','Shoulder stabilisers','Elbow extension|Sustained shoulder flexion',[4,1,1,2],[0,1,0,1],5,'variable',['length']);
add('Skull Crusher|Dumbbell Skull Crusher','elbow-extension','Triceps','Shoulder stabilisers','Elbow extension',[4,1,1,2],[0,1,0,1],5,'variable');
add('Ab Wheel','anti-extension','Rectus abdominis|Obliques','Lats|Shoulders','Trunk anti-extension|Shoulder flexion',[4,2,1,4],[1,0,1,0],4,'ab wheel');
add('Cable Crunch','trunk-flexion','Rectus abdominis','Obliques','Trunk flexion',[4,1,1,1],[0,0,0,0],5,'cable');
add('Decline Sit-Up','trunk-flexion','Rectus abdominis|Hip flexors','Obliques','Trunk flexion|Hip flexion',[4,2,1,2],[0,0,0,0],4,'bodyweight or loaded');
add('Hanging Knee Raise|Hanging Leg Raise','hip-flexion','Hip flexors|Rectus abdominis','Grip|Shoulder stabilisers','Hip flexion|Posterior pelvic tilt',[4,2,1,4],[0,0,0,0],4,'bodyweight');
add('Plank','anti-extension','Rectus abdominis|Obliques','Glutes|Shoulder stabilisers','Trunk anti-extension',[3,1,1,3],[1,0,1,0],3,'bodyweight');
add('Side Plank','anti-lateral-flexion','Obliques|Quadratus lumborum','Gluteus medius|Shoulder stabilisers','Trunk anti-lateral-flexion',[3,1,1,3],[1,0,1,0],3,'bodyweight');
add('Pallof Press','anti-rotation','Obliques|Trunk stabilisers','Shoulders','Trunk anti-rotation',[3,1,1,2],[1,0,1,0],3,'cable');
add('Single-Arm Farmer Carry|Farmer Carry','carry','Grip|Trapezius|Trunk stabilisers','Glutes|Calves','Trunk stabilisation|Grip isometric',[4,3,4,4],[1,0,2,0],3,'dumbbell');
add('Band Pull-Apart','rear-delt','Posterior deltoid|Rhomboids|Middle trapezius','External rotators','Shoulder horizontal abduction|Scapular retraction',[3,1,1,1],[0,1,0,0],3,'band',['elastic']);
add('Band External Rotation','external-rotation','Infraspinatus|Teres minor','Posterior deltoid','Shoulder external rotation',[3,1,1,1],[0,0,0,0],3,'band',['elastic','cuff']);
add('Band Internal Rotation','internal-rotation','Subscapularis','Pectoralis major|Latissimus dorsi|Anterior deltoid','Shoulder internal rotation',[3,1,1,1],[0,0,0,0],3,'band',['elastic','cuff']);
add('Band Face Pull','face-pull','Posterior deltoid|Rhomboids|Middle trapezius','External rotators|Biceps','Shoulder horizontal abduction|Scapular retraction|External rotation',[3,1,1,2],[0,1,0,0],3,'band',['elastic']);
add('Band Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[3,1,1,2],[0,0,0,0],4,'band',['elastic']);
add('Band Lateral Walk','hip-abduction','Gluteus medius|Gluteus minimus','Tensor fasciae latae|Core','Hip abduction|Hip stabilisation',[3,1,1,2],[0,0,0,0],3,'band',['elastic']);
add('Band Pallof Press','anti-rotation','Obliques|Trunk stabilisers','Shoulders','Trunk anti-rotation',[3,1,1,2],[0,0,0,0],3,'band',['elastic']);
add('Band Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid','Shoulder extension|Elbow flexion',[3,1,1,2],[0,1,0,0],4,'band',['elastic']);
add('Band Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[3,1,1,2],[0,1,0,0],4,'band',['elastic']);
add('Band Biceps Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[3,1,1,1],[0,0,0,0],4,'band',['elastic']);
add('Band Triceps Pushdown','elbow-extension','Triceps','','Elbow extension',[3,1,1,1],[0,1,0,0],4,'band',['elastic']);
add('Band Good Morning','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Core','Hip extension|Trunk stabilisation',[3,2,2,3],[1,0,1,0],3,'band',['elastic']);
add('Band Glute Bridge','hip-extension','Gluteus maximus','Hamstrings|Core','Hip extension',[3,1,1,1],[0,0,1,0],4,'band',['elastic']);
add('Band Squat','squat','Quadriceps|Gluteus maximus','Adductors|Core','Knee extension|Hip extension',[3,2,2,2],[1,0,0,0],3,'band',['elastic']);
const aliases={machinebicepcurl:'Machine Preacher Curl',machinebicepscurl:'Machine Preacher Curl',lifefitnessbicepcurl:'Machine Preacher Curl',lifefitnessbicepscurl:'Machine Preacher Curl',machinetricepsextension:'Machine Tricep Extension',lifefitnesstricepextension:'Machine Tricep Extension',lifefitnesstricepsextension:'Machine Tricep Extension',squat:'Back Squat',pausedbacksquat:'Pause Squat',pausedsquat:'Pause Squat',calfraise:'Standing Calf Raise',backextension:'45° Back Extension',dumbbellshoulderpress:'Seated Dumbbell Shoulder Press',chestsupportedrow:'Chest-Supported Row',tricepspushdown:'Triceps Pushdown (Bar)'};
function get(name){return registry.get(normal(name))||registry.get(normal(aliases[normal(name)]))||null;}
function isBand(name){return get(name)?.equipment==='band';}
function register(profile){
 // New movements must supply a reviewed complete profile; never fabricate one.
 if(!profile?.name||!profile.pattern||!Array.isArray(profile.primary)||!profile.primary.length||!Array.isArray(profile.secondary)||!Array.isArray(profile.jointActions)||!profile.jointActions.length||!profile.equipment||!profile.confidence||!Array.isArray(profile.evidence)||!profile.evidence.length||profile.evidence.some(id=>!EVIDENCE[id])||!['local','systemic','axial','stabilisation'].every(k=>Number.isInteger(profile.fatigue?.[k])&&profile.fatigue[k]>=1&&profile.fatigue[k]<=5)||!['squat','bench','deadlift','overheadPress'].every(k=>Number.isInteger(profile.specificity?.[k])&&profile.specificity[k]>=0&&profile.specificity[k]<=5)||!Number.isInteger(profile.hypertrophySuitability)||profile.hypertrophySuitability<1||profile.hypertrophySuitability>5)throw Error('Incomplete exercise intelligence profile.');
 const key=normal(profile.name);if(registry.has(key))throw Error('Profile already exists.');
 registry.set(key,Object.freeze(JSON.parse(JSON.stringify(profile))));return get(profile.name);
}

// Complementary variants share a movement objective, but are not identical
// performance measures. These rationales are anatomy/coaching heuristics.
const complementaryPairs=Object.freeze([
 ['Seated Leg Curl','Lying Leg Curl','Different hip position during knee flexion'],
 ['Dumbbell Curl','Preacher Curl','Different upper-arm support and position'],
 ['Dumbbell Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Preacher Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Cable Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Lat Pulldown','Neutral-Grip Lat Pulldown','Different grip during vertical pulling']
]);
function complementaryVariant(name,alternative){
 const x=get(name),y=get(alternative);
 if(!x||!y||x.pattern!==y.pattern)return null;
 const pair=complementaryPairs.find(([a,b])=>normal(a)===normal(x.name)&&normal(b)===normal(y.name)||normal(b)===normal(x.name)&&normal(a)===normal(y.name));
 if(!pair)return null;
 return {from:x.name,to:y.name,reason:pair[2],samePattern:true,independentProgression:true,heuristic:true};
}

function relationship(a,b){
 const x=get(a),y=get(b);if(!x||!y)return {known:false};
 const shared=x.primary.filter(m=>y.primary.includes(m));
 const patternOverlap=x.pattern===y.pattern,axialOverlap=Math.min(x.fatigue.axial,y.fatigue.axial)>=3;
 const complementary=(x.pattern==='hinge'||x.pattern==='deadlift'||x.pattern==='squat')&&y.pattern==='knee-flexion'||(y.pattern==='hinge'||y.pattern==='deadlift'||y.pattern==='squat')&&x.pattern==='knee-flexion';
 return {known:true,sharedPrimary:shared,patternOverlap,axialOverlap,complementary,review:!complementary&&(axialOverlap||patternOverlap&&shared.length>0),note:complementary?'Hip and knee demands are complementary.':axialOverlap?'Review combined trunk/spinal demand.':patternOverlap?'Review duplication, volume and purpose.':'No obvious pattern duplication; evaluate dose and individual response.'};
}
function audit(sessions=[],options={}){
 const issues=[],unknown=new Set(),demand=[];
 const working=e=>Array.isArray(e.sets)?e.sets.filter(s=>!/^warm[\s-]*up$/i.test(s.type||'')).length:Math.max(0,Number(e.sets)||0);
 for(const day of sessions){
  const entries=(day.exercises||[]).map(e=>({e,p:get(e.name),sets:working(e)})).filter(x=>x.sets>0);
  const total={day:day.name||day.title||day.id,axial:0,systemic:0,local:{}};
  for(const x of entries){if(!x.p){unknown.add(x.e.name);continue;}const effort=Number(x.e.targetRpe)||8,scale=Math.max(.4,Math.min(1.2,(effort-4)/4));const dose=x.sets*scale;total.axial+=x.p.fatigue.axial*dose;total.systemic+=x.p.fatigue.systemic*dose;for(const m of x.p.primary)total.local[m]=(total.local[m]||0)+dose*x.p.fatigue.local;}
  for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
   const a=entries[i],b=entries[j],rel=relationship(a.e.name,b.e.name);
   if(!rel.known||!rel.review||a.sets+b.sets<5)continue;
   issues.push({day:total.day,exercises:[a.e.name,b.e.name],code:rel.axialOverlap?'axial-overlap':'pattern-overlap',message:rel.note,advisory:true});
  }
  demand.push(total);
 }
 const days=options.trainingDays||[],dow={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6},known=days.length===demand.length&&days.every(d=>Object.hasOwn(dow,d))&&new Set(days).size===days.length;
 if(known&&!options.recovery)for(let i=0;i<demand.length;i++)for(let j=0;j<demand.length;j++)if((dow[days[j]]-dow[days[i]]+7)%7===1&&demand[i].axial>=15&&demand[j].axial>=15)issues.push({code:'adjacent-axial',day:demand[i].day+' / '+demand[j].day,message:'Review adjacent demanding trunk workloads.',advisory:true});
 return {version:VERSION,goal:options.goal||'unspecified',issues,unknown:[...unknown],demand,scheduleKnown:known,heuristic:true};
}
const api=Object.freeze({VERSION,EVIDENCE,coachingPrinciples:Object.freeze(['rp','nippard','wolf','teo']),BAND:Object.freeze(BAND),get,isBand,register,relationship,complementaryVariant,audit,list:()=>[...registry.values()],coverage:names=>({missing:names.filter(n=>!get(n)),covered:names.filter(n=>!!get(n)).length})});
root.SXExerciseIntelligence=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/programme-optimisation.js */
if(!window.SXCoreOptimisation){
/* CORE 0.5: evidence-linked, bounded candidate correction. Pure, deterministic.
 * Ordinal scores and starting ranges are heuristics, not physiological measurements.
 * No active/completed prescriptions or mandatory strength lifts are modified. */
(function(root){
'use strict';
const VERSION='0.5.0',I=root.SXExerciseIntelligence||(typeof require==='function'?require('./exercise-intelligence.js'):null);
if(!I)throw Error('Exercise Intelligence required');
const EVIDENCE=Object.freeze({
 ACSM:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/41843416/',claim:'Progressive resistance training; heavier loading favours strength; sufficient volume supports hypertrophy.'},
 DOSE:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/41343037/',claim:'Volume response has diminishing returns; indirect sets matter.'},
 ORDER:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/32077380/',claim:'Strength gains tend to favour exercises placed earlier.'},
 MACHINE:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/37582807/',claim:'Machine and free weight hypertrophy are comparable on average; strength is specific.'},
 VARIATION:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/35438660/',claim:'Purposeful rather than random exercise variation.'},
 EFFORT:{grade:'A',url:'https://pubmed.ncbi.nlm.nih.gov/38970765/',claim:'Exploratory meta-regression: proximity to failure may affect hypertrophy and strength differently.'},
 CURL:{grade:'B',url:'https://doi.org/10.1249/MSS.0000000000002523',claim:'Seated curls outperformed prone curls for biarticular hamstring growth in one trial.'},
 TRICEPS:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/35819335/',claim:'Overhead elbow extension outperformed neutral arm position in one trial.'},
 GLUTES:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/37877099/',claim:'Squats and hip thrusts produced similar glute growth but distinct thigh and strength adaptations in the study.'},
 RECOVERY:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/30779596/',claim:'Similar recovery time course after tested squat, bench and deadlift protocols.'},
 FAILURE:{grade:'B',url:'https://pubmed.ncbi.nlm.nih.gov/28965198/',claim:'Training to failure may increase recovery demand relative to nonfailure protocols.'},
 ROW:{grade:'C',url:'https://pubmed.ncbi.nlm.nih.gov/19197209/',claim:'Lumbar loading differs across the tested rowing variants.'},
 OREB:{grade:'D',url:'https://www.youtube.com/watch?v=tjC6ilWMEMM',claim:'Coaching guidance on exercise sequencing, structural balance and redundancy.'},
 RP:{grade:'D',url:I.EVIDENCE.rp.url,claim:'Coaching framework for exercise priority and stimulus-to-fatigue tradeoffs.'},
 NIPPARD:{grade:'D',url:I.EVIDENCE.nippard.url,claim:'Coaching perspective on exercise selection and fatigue.'},
 WOLF:{grade:'D',url:I.EVIDENCE.wolf.url,claim:'Coaching perspective on individual exercise suitability.'},
 TEO:{grade:'D',url:I.EVIDENCE.teo.url,claim:'Coaching perspective on movement selection and preparation.'},
 HEURISTIC:{grade:'E',url:null,claim:'Engine-specific scoring weights, volume bands and correction limits are not validated physiological constants.'}
});
const norm=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const finite=v=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(Number(v));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const copy=o=>JSON.parse(JSON.stringify(o));
const groups=['Chest','Back','Quads','Hamstrings','Glutes','Front delts','Side delts','Rear delts','Biceps','Triceps','Calves','Core'];
const targets={bodybuilding:{Chest:[8,16],Back:[8,16],Quads:[8,16],Hamstrings:[6,12],Glutes:[5,12],'Front delts':[3,10],'Side delts':[4,12],'Rear delts':[4,12],Biceps:[4,12],Triceps:[4,12],Calves:[4,10],Core:[4,10]},powerbuilding:{Chest:[7,14],Back:[8,15],Quads:[6,13],Hamstrings:[5,11],Glutes:[4,11],'Front delts':[3,8],'Side delts':[4,10],'Rear delts':[4,10],Biceps:[4,10],Triceps:[4,10],Calves:[3,9],Core:[3,9]},powerlifting:{Chest:[4,12],Back:[5,12],Quads:[4,11],Hamstrings:[4,10],Glutes:[3,10],'Front delts':[2,8],'Side delts':[2,8],'Rear delts':[2,8],Biceps:[2,8],Triceps:[3,9],Calves:[2,8],Core:[3,8]}};
function band(g,goal,experience,priority=null){const bounds=(targets[goal]||targets.powerbuilding)[g];if(!bounds)return null;const [lo,hi]=bounds;const f=experience==='beginner'?.7:experience==='advanced'?1.1:experience==='experienced'?1.03:1;const extra=goal==='bodybuilding'&&g===priority?2:0;return {min:Math.max(2,Math.round(lo*f))+extra,max:Math.max(3,Math.round(hi*f))+extra};}
function evidenceFor(name){const p=I.get(name);if(!p)return null;const refs=['ACSM','MACHINE','VARIATION','HEURISTIC'];if(p.pattern==='knee-flexion')refs.push('CURL');if(['elbow-extension','overhead-elbow-extension'].includes(p.pattern))refs.push('TRICEPS');if(['squat','hip-extension'].includes(p.pattern))refs.push('GLUTES');if(p.pattern==='row')refs.push('ROW');return {name:p.name,anatomy:{grade:'C',status:'curated; exercise-level source review incomplete'},ratings:{grade:'E',status:'ordinal coaching heuristics'},claims:refs.map(id=>({id,...EVIDENCE[id]}))};}
const isWarm=s=>/^(warm[\s-]*up|w)$/i.test(String(s?.type||''));
const valid=s=>s&&!isWarm(s)&&s.done!==false&&finite(s.weight)&&Number(s.weight)>0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&finite(s.rpe)&&Number(s.rpe)>=6&&Number(s.rpe)<=10;
function athleteResponse(logs=[],opts={}){
 const records=new Map(),until=finite(opts.beforeWeek)?Number(opts.beforeWeek):Infinity;
 for(const l of logs){if(l.skipped||l.week===12||Number(l.week)>=until||!Number.isFinite(Date.parse(l.completedAt||l.date||'')))continue;
  for(const e of l.exercises||[]){if(e.compound||e.calibration||e.phase==='Recovery & review'||!finite(e.targetRpe)||!finite(e.targetReps)||!Number.isInteger(e.sets)||e.sets<1)continue;
   const a=(e.actual||[]).filter(valid);if(a.length!==e.sets)continue;
   const kg=Number(a[0].weight);if(!a.every(s=>Number(s.weight)===kg))continue;
   const reps=a.reduce((v,s)=>v+Number(s.reps),0)/a.length,rpe=a.reduce((v,s)=>v+Number(s.rpe),0)/a.length;
   const key=[norm(e.name),e.equipmentId||'',e.sets].join('|');const date=Date.parse(l.completedAt||l.date);const row={key,date,week:l.week,kg,reps,rpe,count:e.sets,target:Number(e.targetRpe),goal:Number(e.targetReps),hard:a.some(s=>Number(s.reps)<Number(e.targetReps)||Number(s.rpe)>Number(e.targetRpe)+1),name:e.name};
   const id=key+'|'+String(l.id??date);const prev=records.get(id);if(!prev||prev.date<date)records.set(id,row);
  }
 }
 const byExercise={};for(const r of records.values())(byExercise[r.key]??=[]).push(r);
 const results={};for(const [k,rs] of Object.entries(byExercise)){const recent=rs.sort((a,b)=>a.date-b.date).slice(-3);if(recent.length<3)continue;
  const [a,b,c]=recent;const comparable=recent.every(r=>r.kg===a.kg&&r.goal===a.goal&&Math.abs(r.target-a.target)<=.5);
  if(!comparable)continue;
  const hard=b.hard&&c.hard;const improving=c.reps>a.reps+.25||c.rpe<a.rpe-.5;const stable=Math.abs(c.reps-a.reps)<=.25&&Math.abs(b.reps-a.reps)<=.25&&recent.every(r=>!r.hard&&r.rpe<=r.target);
  results[k]={observations:3,status:hard?'repeated-difficulty':improving?'improving':stable?'stable-tolerated':'uncertain',confidence:'limited comparable history',lastWeek:c.week};
 }
 return {observations:records.size,byExercise:results};
}
function dose(ex,profile,max){
 const reps=finite(ex.targetReps)?Number(ex.targetReps):parseInt(ex.reps,10)||8;
 const rpe=finite(ex.targetRpe)?Number(ex.targetRpe):8;
 const relative=finite(ex.weight)&&Number(max)>0?clamp(Number(ex.weight)/Number(max),.2,1.1):null;
 const effort=clamp(.55+(rpe-6)*.17,.4,1.3);
 const axial=profile.fatigue.axial*ex.sets*effort*(relative===null?1:clamp(.65+relative*.55,.75,1.25));
 const systemic=profile.fatigue.systemic*ex.sets*effort*clamp(.8+reps/40,.85,1.35);
 return {axial,systemic,effort,relative,reps};
}
function measure(sessions,options){
 const {role,profile=I.get,goal,experience,trainingDays=[],lifts={}}=options,coverage=Object.fromEntries(groups.map(g=>[g,{direct:0,indirect:0,effective:0}]));
 let score=0;const issues=[],days=[];
 for(const s of sessions){let axial=0,systemic=0;const local={},items=s.exercises||[];
  for(const e of items){const p=profile(e.name),r=role(e.name);if(coverage[r.m]){coverage[r.m].direct+=e.sets;local[r.m]=(local[r.m]||0)+e.sets;}
   for(const [g,v] of Object.entries(r.secondary||{}))if(coverage[g]){coverage[g].indirect+=v*e.sets;local[g]=(local[g]||0)+v*e.sets;}
   if(!p)continue;const cost=dose(e,p,lifts[e.name]?.max);axial+=cost.axial;systemic+=cost.systemic;
  }
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j],rel=I.relationship(a.name,b.name);if(!rel.known||rel.complementary)continue;
   if(rel.axialOverlap&&a.sets+b.sets>=5){const penalty=1.7*Math.min(a.sets,b.sets);score+=penalty;issues.push({code:'axial-overlap',day:s.id,exercises:[a.name,b.name],penalty,evidence:['ROW','OREB','HEURISTIC']});}
   if(rel.patternOverlap&&rel.sharedPrimary.length&&a.sets+b.sets>6){const penalty=(a.sets+b.sets-6)*.7;score+=penalty;issues.push({code:'redundant-pattern',day:s.id,exercises:[a.name,b.name],penalty,evidence:['VARIATION','OREB','HEURISTIC']});}
  }
  days.push({id:s.id,axial,systemic,local});
 }
 for(const g of groups){const v=coverage[g];v.effective=v.direct+v.indirect;const b=band(g,goal,experience,options.priority);v.range=b;const low=Math.max(0,b.min-v.effective),high=Math.max(0,v.effective-b.max);
  if(low){const penalty=low**2*(goal==='bodybuilding'?(options.priority===g?1.65:1.1):.8);score+=penalty;issues.push({code:'low-stimulus',muscle:g,penalty,evidence:['DOSE','HEURISTIC']});}
  if(high){const penalty=high**2*.8;score+=penalty;issues.push({code:'high-workload',muscle:g,penalty,evidence:['DOSE','HEURISTIC']});}
 }
 const dow={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6};
 if(trainingDays.length===days.length&&new Set(trainingDays).size===days.length&&trainingDays.every(x=>Object.hasOwn(dow,x)))for(let i=0;i<days.length;i++)for(let j=0;j<days.length;j++)if((dow[trainingDays[j]]-dow[trainingDays[i]]+7)%7===1){
  const a=days[i],b=days[j];const penalty=Math.max(0,Math.min(a.axial,b.axial)-16)*.6; if(penalty){score+=penalty;issues.push({code:'adjacent-axial',days:[a.id,b.id],penalty,evidence:['RECOVERY','HEURISTIC']});}
  for(const g of groups){const overlap=Math.min(a.local[g]||0,b.local[g]||0);score+=Math.max(0,overlap-3)**2*.35;}
 }
 const patterns=sessions.flatMap(s=>s.exercises).map(e=>I.get(e.name)?.pattern);
 if(!patterns.includes('knee-flexion')){score+=25;issues.push({code:'missing-knee-flexion',penalty:25,evidence:['CURL','GLUTES']});}
 return {score,coverage,issues,days,heuristic:true};
}
function optimisePowerWeek(sessions,options={}){
 const {role,cap,goal='powerbuilding',experience='intermediate',week=1,start=0,lockedId,logs=[],lifts={},allowedNames=[],prescribe}=options;
 if(typeof role!=='function'||typeof prescribe!=='function'||!Number.isFinite(cap)||week===12||options.recovery)return {sessions,changes:[],skipped:true};
 const o={...options,goal,experience},original=copy(sessions),work=copy(sessions),before=measure(original,o),changes=[];
 const response=athleteResponse(logs,{beforeWeek:week});
 const eligible=s=>s.id>=start&&s.id!==lockedId;
 const protect=e=>e.compound||e.protectedPrescription||e.calibration;
 const total=s=>s.exercises.reduce((a,e)=>a+e.sets,0);
 const directFloor=Object.fromEntries(groups.map(g=>[g,Math.min(before.coverage[g].direct,g==='Side delts'||g==='Rear delts'||g==='Hamstrings'||g==='Calves'||g==='Core'?2:1)]));
 const legal=plan=>plan.every(s=>total(s)<=cap&&s.exercises.length&&new Set(s.exercises.map(e=>norm(e.name))).size===s.exercises.length);
 const floorOk=m=>groups.every(g=>m.coverage[g].direct>=directFloor[g]);
 let current=before;const touched=new Set(),changedMuscle=new Set();
 const alternatives={'Barbell Row':'Chest-Supported Row','Pendlay Row':'Chest-Supported Row','Single-Arm Dumbbell Row':'Chest-Supported Row','Lying Leg Curl':'Seated Leg Curl','Dumbbell Shoulder Press':'Machine Shoulder Press','Triceps Pushdown':'Overhead Triceps Extension'};
 const comparableHistory=name=>logs.some(l=>!l.skipped&&(l.exercises||[]).some(e=>norm(e.name)===norm(name)&&(e.actual||[]).some(valid)));
 // A bounded local search. No automatic reduction of productive work simply to erase an advisory.
 for(let iteration=0;iteration<4;iteration++){
  let best=null;
  function tryCandidate(si,ei,replacement,kind,reason,refs,bonus=0){
   const s=work[si],e=s.exercises[ei],key=s.id+'|'+norm(e.name),g=role(e.name).m;
   if(touched.has(key)||changedMuscle.has(g)||!eligible(s)||protect(e))return;
   const trial=copy(work);trial[si].exercises[ei]=replacement;
   if(!legal(trial))return;
   const m=measure(trial,o);if(!floorOk(m))return;
   // No correction may worsen the aggregate objective merely to receive a preference bonus.
   const gain=current.score-m.score;
   if(gain<-.00001||gain+bonus<.05)return;
   const rank=gain+bonus;
   if(!best||rank>best.rank+1e-8)best={si,ei,replacement,kind,reason,refs,rank,m,key,g,before:e};
  }
  for(let si=0;si<work.length;si++){const s=work[si];if(!eligible(s))continue;
   for(let ei=0;ei<s.exercises.length;ei++){const e=s.exercises[ei];if(protect(e)||!I.get(e.name))continue;
    const g=role(e.name).m,v=current.coverage[g];if(!v)continue;
    const k=[norm(e.name),e.equipmentId||'',e.sets].join('|'),r=response.byExercise[k];
    const alt=alternatives[e.name];
    if(alt&&allowedNames.includes(alt)&&!s.exercises.some(x=>x.name===alt)&&!comparableHistory(e.name)){
     const seated=e.name==='Lying Leg Curl',hasSeated=work.some(d=>d.exercises.some(x=>x.name==='Seated Leg Curl'));
     const axial=current.issues.some(x=>x.code==='axial-overlap'&&x.day===s.id&&x.exercises.includes(e.name));
     const overhead=e.name==='Triceps Pushdown'&&goal!=='powerlifting'&&experience!=='beginner'&&!work.some(d=>d.exercises.some(x=>x.name==='Overhead Triceps Extension'));
     if((seated&&!hasSeated&&goal!=='powerlifting')||axial||overhead){
      const fresh=prescribe({...e,name:alt,weight:null},week,logs);
      tryCandidate(si,ei,fresh,'substitution',seated?'Prefer seated knee flexion where suitable; retain variation when already covered.':overhead?'Include overhead elbow extension where suitable; preserve established alternatives.':'Retain movement stimulus with lower unsupported trunk demand.',seated?['CURL','VARIATION']:overhead?['TRICEPS','VARIATION']:['ROW','MACHINE','OREB'],seated||overhead?.25:0);
     }
    }
    if(e.sets>2&&v.effective>v.range.max&&r?.status!=='improving')tryCandidate(si,ei,{...e,sets:e.sets-1},'volume-reduce','Reduce an above-range accessory dose while retaining direct coverage.',['DOSE','HEURISTIC']);
    if(e.sets>2&&r?.status==='repeated-difficulty'&&r.lastWeek===week-1&&v.effective-1>=v.range.min)tryCandidate(si,ei,{...e,sets:e.sets-1},'response-reduce','Three comparable observations; two recent difficult exposures. Trial one fewer set.',['FAILURE','HEURISTIC'],.3);
    if(e.sets<4&&v.effective<v.range.min&&total(s)<cap&&r?.status!=='repeated-difficulty'&&I.get(e.name).fatigue.axial<=2&&r?.status!=='improving'){
     // Cold-start correction fills clear coverage gaps within existing session budget.
     if(!logs.length||r?.status==='stable-tolerated')tryCandidate(si,ei,{...e,sets:e.sets+1},'volume-add','Address low estimated stimulus within the existing session budget.',['DOSE','HEURISTIC']);
    }
   }
  }
  if(!best)break;
  const e=best.replacement;work[best.si].exercises[best.ei]={...e,adaptiveReason:[e.adaptiveReason,best.reason].filter(Boolean).join(' '),coreOptimisation:{version:VERSION,reason:best.reason,evidence:best.refs}};
  changes.push({day:work[best.si].id,kind:best.kind,from:best.before.name,to:e.name,setsBefore:best.before.sets,setsAfter:e.sets,reason:best.reason,evidence:best.refs});
  touched.add(best.key);changedMuscle.add(best.g);current=best.m;
 }
 return {sessions:work,changes,before:before.score,after:current.score,remaining:current.issues,coverage:current.coverage,response,heuristic:true};
}
const api=Object.freeze({VERSION,EVIDENCE,evidenceFor,band,athleteResponse,dose,measure,optimisePowerWeek});
root.SXCoreOptimisation=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/programming-engine.js */
if(!window.SXCore){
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
 methodology,responseProfile,phaseDecision,fatigueAudit,compoundSupportAudit,restAdvice,restTrend,profile,workingCount,assessTop,auditWeek,techniqueOptions,techniquePriorities,selectTechnique,inheritedSupport,inheritedCoverage,inheritedLoadAdvice,recommendAssistance,substituteAssistance,warmup,athleteModel,reviewBlock,volumeDecision,optimiseWeek});root.SXCore=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* AscensionX2/next-engine.js */
if(!window.SXNextEngine){
/* Independent next-generation programme preview. No storage or live workout writes.
 * Uses SX2Engine for technique-informed exercise selection and scheduling;
 * primary lifts use explicit TM-based phase tables. */
(function(root){
'use strict';
const base=root.SX2Engine||(typeof require==='function'?require('./engine.js'):null);
const core=root.SXCore||(typeof require==='function'?require('../assets/core/programming-engine.js'):null);
const LIFTS=base.LIFTS;
const priorities=core.techniquePriorities;

const E=(phase,pct,reps,backPct,backSets,backReps,rpe)=>({phase,pct,reps,backPct,backSets,backReps,rpe});
const P={
 4:[E('Foundation',.85,5,.75,3,5,7),E('Strength',.90,3,.80,3,3,7.5),E('Intensification',.95,1,.85,3,2,8),E('Deload',.60,5,.55,2,5,6)],
 8:[E('Accumulation',.80,5,.70,3,5,7),E('Accumulation',.85,5,.75,3,5,7.5),E('Build',.90,4,.78,3,4,8),E('Deload',.60,5,.55,2,5,6),E('Strength',.925,3,.82,3,3,8),E('Intensification',.975,2,.85,2,3,8),E('Peak practice',1,1,.82,2,2,8),E('Assessment',.90,1,.65,1,2,7)],
 12:[E('Accumulation',.775,5,.68,3,5,7),E('Accumulation',.825,5,.72,3,5,7),E('Accumulation',.85,5,.75,3,5,7.5),E('Deload',.60,5,.55,2,5,6),E('Build',.875,4,.78,3,4,7.5),E('Strength',.925,3,.82,3,3,8),E('Strength',.95,3,.83,3,3,8),E('Recovery',.65,3,.60,1,3,6),E('Intensification',.975,2,.85,2,2,8),E('Heavy singles',1.025,1,.85,2,2,8),E('Taper',.85,1,.65,1,2,6.5),E('Assessment',.90,1,.65,1,2,7)]
};
const B={
 4:[E('Accumulation',.775,6,.68,3,8,7),E('Development',.825,5,.72,3,7,7.5),E('Rep strength',.875,4,.75,3,6,8),E('Deload',.60,6,.55,1,6,6)],
 8:[E('Accumulation',.75,8,.65,3,8,7),E('Accumulation',.775,7,.68,3,8,7),E('Build',.825,6,.72,3,8,7.5),E('Deload',.60,6,.55,1,6,6),E('Strength & size',.85,5,.75,3,6,8),E('Strength & size',.875,5,.77,3,6,8),E('Rep strength',.90,4,.78,3,6,8),E('Rep assessment',.875,5,.70,1,6,8)],
 12:[E('Accumulation',.75,8,.65,3,8,7),E('Accumulation',.775,8,.68,3,8,7),E('Accumulation',.80,7,.70,3,8,7.5),E('Deload',.60,6,.55,1,6,6),E('Build',.825,6,.72,3,8,7.5),E('Strength & size',.85,6,.75,3,7,8),E('Strength & size',.875,5,.77,3,6,8),E('Recovery',.65,6,.55,1,6,6),E('Rep strength',.875,5,.77,3,6,8),E('Rep strength',.90,4,.78,3,6,8),E('Taper',.75,5,.65,1,6,6),E('Rep assessment',.875,5,.70,1,6,8)]
};
const isLean=phase=>/Deload|Recovery|Taper|Assessment/i.test(phase);
const round=(n,step)=>Math.max(step,Math.round(n/step)*step);
const support=(name,n,reps,rpe,reason)=>({name,role:'accessory',rest:90,rationale:reason,sets:Array.from({length:n},()=>({type:'work',kg:null,reps,rpe}))});
function generate(raw){
 const discipline=raw.discipline;
 if(!['powerlifting','powerbuilding'].includes(discipline))throw Error('Choose a training discipline.');
 const tmRatio=Number(raw.tmRatio??.9);
 if(![.85,.9,.925].includes(tmRatio))throw Error('Choose a conservative training max ratio.');
 const pb=discipline==='powerbuilding';
 const techniquePriorities=priorities(raw);
 const plan=base.generate({...raw,focus:pb?'balanced':'strength'}),p=plan.profile,step=p.step;
 const tables=(pb?B:P)[p.weeks];
 const tm=Object.fromEntries(LIFTS.map(l=>[l,round(p.maxes[l]*tmRatio,step)]));
 const low=p.sleep<6||p.recovery==='limited'||p.job==='high'||p.activity==='high'||p.nutrition==='deficit'||p.experience==='beginner';
 const weeks=tables.map((cfg,i)=>{
  const lean=isLean(cfg.phase),assessment=/Assessment/i.test(cfg.phase);
  // Reuse full normal session template for assessment and the four-week deload,
  // since the former standalone engine returned a one-day test instead.
  const template=plan.weeks[i].assessment?plan.weeks[Math.max(0,i-1)]:plan.weeks[i];
  const sessions=JSON.parse(JSON.stringify(template.sessions));
  const count=lean?1:low?2:3;
  for(const d of sessions){
   for(const ex of d.exercises){
    if(ex.role==='primary'){
     const lift=ex.name,scale=low&&!lean?.96:1,dead=lift==='Deadlift'&&!lean?.985:1;
     const top=round(tm[lift]*cfg.pct*scale*dead,step),back=round(tm[lift]*cfg.backPct*scale*dead,step);
     const warm=[.40,.55,.70,.85].map((r,k)=>({type:'warmup',kg:round(top*r,step),reps:[5,3,2,1][k],rpe:null})).filter((s,k,a)=>s.kg<top&&(k===0||s.kg>a[k-1].kg));
     const rpe=low?Math.min(cfg.rpe,7):cfg.rpe;
     ex.sets=[...warm,{type:'top',kg:top,reps:cfg.reps,rpe},...Array.from({length:Math.max(1,cfg.backSets-(low&&!lean?1:0))},()=>({type:'backdown',kg:Math.min(top,back),reps:cfg.backReps,rpe:Math.min(rpe,7.5)}))];
     ex.rationale=assessment?(pb?'Submaximal comparable rep assessment; do not force a PB.':'Readiness check; any maximum attempt is optional and separately athlete-controlled.'):'TM-based phase prescription. Reduce the load if the RPE ceiling is exceeded.';
    }else if(ex.role==='secondary'){
     const ref=/squat/i.test(ex.name)?'Back Squat':'Bench Press';
     ex.sets=Array.from({length:lean?1:low?2:3},()=>({type:'work',kg:round(tm[ref]*(lean?.55:pb?.68:.72),step),reps:lean?3:pb?6:4,rpe:lean?6:7}));
    }else{
     ex.sets=Array.from({length:count},()=>({...ex.sets[0],rpe:lean?6:Math.min(ex.sets[0].rpe||8,low?7:8)}));
     if(/Romanian Deadlift/i.test(ex.name)){ex.sets=Array.from({length:count},()=>({type:'work',kg:round(tm.Deadlift*.45,step),reps:8,rpe:lean?6:7}));}
    }
   }
   // Apply selected squat/bench variations to existing secondary slots. Deadlift
   // technique replaces the optional back-extension slot on squat day; no extra
   // heavy pulling is added to deadlift day or to recovery phases.
   for(const priority of techniquePriorities){
    const selected=priority.items[0],cue=priority.items.map(x=>x[3]).join(' ');
    const main=d.exercises.find(e=>e.role==='primary'&&e.name===priority.lift);
    if(main)main.rationale+=' Technique focus: '+cue;
    if(lean)continue;
    if(priority.lift==='Deadlift'){
     if(selected[2]==='Romanian Deadlift'){
      const rdl=d.exercises.find(e=>/Romanian Deadlift/i.test(e.name));
      if(rdl)rdl.rationale+=' '+cue;
     }else if(selected[2]&&!low&&/Squat$/.test(d.name)){
      const idx=d.exercises.findIndex(e=>/Back Extension/.test(e.name));
      if(idx>=0)d.exercises[idx]={name:selected[2],role:'secondary',rest:180,rationale:'Low-fatigue technique practice. '+cue,sets:Array.from({length:2},()=>({type:'work',kg:round(tm.Deadlift*.55,step),reps:3,rpe:6}))};
     }
    }else{
     const variation=d.exercises.find(e=>e.role==='secondary'&&(priority.lift==='Back Squat'?/squat/i.test(e.name):/bench/i.test(e.name)));
     if(variation&&selected[2]){variation.name=selected[2];variation.rationale='Submaximal technique practice. '+cue;}
    }
   }
   if(lean)d.exercises=d.exercises.filter(e=>e.role==='primary'||e.role==='secondary'||/Row|Pulldown|Pull-Up|Leg Curl|Crunch|Dead Bug/.test(e.name)).slice(0,4);
   if(pb&&!lean){
    const add=(name,reps,reason)=>{if(!d.exercises.some(e=>e.name===name))d.exercises.push(support(name,count,reps,low?7:8,reason))};
    if(/Squat$/.test(d.name))add('Standing Calf Raise',12,'Direct calf development.');
    if(/Bench Press$/.test(d.name)){add('Dumbbell Lateral Raise',12,'Direct lateral-delt development.');if(p.equipment==='full')add('Cable Fly',12,'Additional chest hypertrophy.');}
    if(/Deadlift$/.test(d.name)){add('Dumbbell Curl',10,'Direct elbow-flexor development.');}
   }
   // Estimated duration is advisory. Preserve the big lifts; remove the last
   // optional isolation slots first if the available session time is short.
   const duration=()=>Math.round(5+d.exercises.reduce((m,e)=>m+3+e.sets.reduce((t,s)=>t+(s.type==='warmup'?2.5:e.role==='primary'?5:e.role==='secondary'?4:3),0),0));
   while(duration()>p.minutes){let k=d.exercises.findLastIndex((e,j)=>e.role==='accessory'&&j>=3);if(k<0)break;d.exercises.splice(k,1);}
   d.estimatedMinutes=duration();
  }
  return {week:i+1,phase:cfg.phase,assessment,sessions,topPercent:cfg.pct,coreAudit:core.optimiseWeek(sessions,[],{goal:discipline,experience:p.experience,lowReadiness:low,recovery:lean,assessment,trainingDays:p.trainingDays,enabled:false}).audit};
 });
 return {discipline,profile:p,trainingMaxes:tm,weeks,lowReadiness:low,techniquePriorities,independent:true,preview:true};
}
function advice(target,actual,step=2.5){
 const result=core.assessTop(target,actual,{excessRpe:10});
 if(!result.valid)return {status:'insufficient',delta:0};
 if(result.hard)return {status:'reduce-review',delta:0};
 if(+actual.rpe>target.rpe)return {status:'consolidate',delta:0};
 if(+actual.reps>=target.reps&&+actual.rpe<target.rpe)return {status:'increase-candidate',delta:step};
 return {status:'on-target',delta:0};
}
const api=Object.freeze({generate,advice,LIFTS});root.SXNextEngine=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
}
/* assets/core/power-programming.js */
if(!window.SXPowerProgramme){
/* CORE optional-lift powerbuilding methodology — extracted from the existing POWER v0.20 source.
 * No browser storage, DOM, UI state or application persistence. Uses the same native
 * AscensionX loading, exercise selection, prescription and validation runtime. */
(function(root){
'use strict';
const sharedCORE=root.SXCore;
if(!sharedCORE)throw Error('CORE must load before its powerbuilding methodology');
const LIFTS=['Squat','Deadlift','Bench Press','Overhead Press'];
const META={
'Squat':{m:'Quads',s:['Glutes','Core'],type:'compound',pattern:'lower'},'Deadlift':{m:'Posterior chain',s:['Glutes','Hamstrings','Back','Core'],type:'compound',pattern:'hinge'},'Bench Press':{m:'Chest',s:['Triceps','Shoulders'],type:'compound',pattern:'push'},'Overhead Press':{m:'Shoulders',s:['Triceps'],type:'compound',pattern:'push'},
'Leg Press':{m:'Quads',s:['Glutes']},'Leg Extension':{m:'Quads',s:[]},'Seated Leg Curl':{m:'Hamstrings',s:[]},'Lying Leg Curl':{m:'Hamstrings',s:[]},'Hip Thrust':{m:'Glutes',s:['Hamstrings']},'Calf Raise':{m:'Calves',s:[]},'Cable Crunch':{m:'Core',s:[]},'Chest-Supported Row':{m:'Back',s:['Biceps']},'Lat Pulldown':{m:'Back',s:['Biceps']},'Machine Chest Press':{m:'Chest',s:['Triceps','Shoulders']},'Incline Dumbbell Press':{m:'Chest',s:['Triceps','Shoulders']},'Machine Chest Fly':{m:'Chest',s:[]},'Machine Shoulder Press':{m:'Shoulders',s:['Triceps']},'Lateral Raise':{m:'Shoulders',s:[]},'Reverse Pec Deck':{m:'Shoulders',s:['Back']},'Triceps Pushdown':{m:'Triceps',s:[]},'Overhead Triceps Extension':{m:'Triceps',s:[]},'Dumbbell Curl':{m:'Biceps',s:[]},'Preacher Curl':{m:'Biceps',s:[]},'Back Extension':{m:'Posterior chain',s:['Glutes','Hamstrings']},'Dumbbell Shoulder Press':{m:'Shoulders',s:['Triceps']},'Cable Lateral Raise':{m:'Shoulders',s:[]},'Cable Curl':{m:'Biceps',s:[]},'Hammer Curl':{m:'Biceps',s:[]},'Neutral-Grip Lat Pulldown':{m:'Back',s:['Biceps']},'Single-Arm Dumbbell Row':{m:'Back',s:['Biceps']}};
const E=(name,sets=3)=>({name,sets});
const U1=[E('Machine Chest Press'),E('Chest-Supported Row'),E('Lat Pulldown'),E('Lateral Raise'),E('Triceps Pushdown'),E('Dumbbell Curl')];
const U2=[E('Incline Dumbbell Press'),E('Chest-Supported Row'),E('Machine Chest Fly'),E('Lat Pulldown'),E('Machine Shoulder Press'),E('Reverse Pec Deck'),E('Overhead Triceps Extension'),E('Preacher Curl')];
const L1=[E('Leg Press'),E('Leg Extension'),E('Seated Leg Curl'),E('Hip Thrust'),E('Calf Raise'),E('Cable Crunch')];
const L2=[E('Leg Press'),E('Lying Leg Curl'),E('Hip Thrust'),E('Leg Extension'),E('Calf Raise'),E('Cable Crunch')];
const PUSH=[E('Machine Chest Press'),E('Machine Chest Fly'),E('Machine Shoulder Press'),E('Lateral Raise'),E('Triceps Pushdown')];
const PUSH2=[E('Incline Dumbbell Press'),E('Machine Chest Fly'),E('Machine Shoulder Press'),E('Lateral Raise'),E('Overhead Triceps Extension')];
const PULL=[E('Chest-Supported Row'),E('Lat Pulldown'),E('Reverse Pec Deck'),E('Dumbbell Curl')];
const PULL2=[E('Chest-Supported Row'),E('Lat Pulldown'),E('Reverse Pec Deck'),E('Preacher Curl')];
const clone=x=>JSON.parse(JSON.stringify(x));
const round=x=>Math.max(0,Math.round(x/2.5)*2.5);const floor=x=>Math.max(0,Math.floor(x/2.5)*2.5);const epley=(w,r)=>r===1?w:w*(1+r/30);const f=x=>Number.isFinite(x)?Number(x.toFixed(1)):'—';
const makeConfig=()=>({days:4,split:'upper',experience:'intermediate',splitWeeks:{},splitSchema:4,lifts:Object.fromEntries(LIFTS.map(n=>[n,{active:n==='Bench Press',max:null,source:null,added:0,history:[]}]))});
function defaultTemplates(days){let t;if(days===3)t=[['Full Body A',[E('Leg Press'),E('Machine Chest Press'),E('Chest-Supported Row'),E('Seated Leg Curl'),E('Lateral Raise'),E('Triceps Pushdown'),E('Calf Raise')]],['Full Body B',[E('Hip Thrust'),E('Machine Shoulder Press'),E('Lat Pulldown'),E('Leg Extension'),E('Dumbbell Curl'),E('Machine Chest Fly'),E('Cable Crunch')]],['Full Body C',[E('Leg Press'),E('Incline Dumbbell Press'),E('Chest-Supported Row'),E('Lying Leg Curl'),E('Reverse Pec Deck'),E('Preacher Curl'),E('Overhead Triceps Extension'),E('Calf Raise')]]];if(days===4)t=[['Upper A',U1],['Lower A',L1],['Upper B',U2],['Lower B',L2]];if(days===5)t=[['Upper',U1],['Lower A',L1],['Push',PUSH2],['Pull',PULL],['Lower B',L2]];if(days===6)t=[['Push A',PUSH],['Pull A',PULL],['Legs A',L1],['Push B',PUSH2],['Pull B',PULL2],['Legs B',L2]];return clone(t);}
function defaultPositions(days){return days===3?{'Bench Press':[0,2],'Squat':[0],'Deadlift':[2],'Overhead Press':[1]}:days===4?{'Bench Press':[0,2],'Squat':[1],'Deadlift':[3],'Overhead Press':[2]}:days===5?{'Bench Press':[0,2],'Squat':[1],'Deadlift':[4],'Overhead Press':[2]}:{'Bench Press':[0,3],'Squat':[2],'Deadlift':[5],'Overhead Press':[3]};}

const splitNames={full:'Full Body',upper:'Upper/Lower',ppl:'Push/Pull/Legs (PPL)'};
function splitOptions(days){return ['full','upper','ppl'];}
function preferredSplit(days){return days===3?'full':days===6?'ppl':'upper';}
function supportedSplit(value,days){return splitOptions(days).includes(value)?value:preferredSplit(days);}
function splitAt(config,week){return config.splitWeeks?.[week]||config.split||supportedSplit(config.splits?.[Math.min(2,Math.floor((week-1)/4))],config.days);}
// POWER scheduling adapter for CORE: movement-pattern split with lower-body work on both halves.
const PP_PUSH_A=[E('Machine Chest Press'),E('Leg Press'),E('Machine Shoulder Press'),E('Lateral Raise'),E('Triceps Pushdown'),E('Calf Raise'),E('Cable Crunch',2)];
const PP_PUSH_B=[E('Incline Dumbbell Press'),E('Leg Press'),E('Leg Extension'),E('Machine Chest Fly'),E('Lateral Raise'),E('Overhead Triceps Extension'),E('Calf Raise'),E('Cable Crunch',2)];
const PP_PULL_A=[E('Chest-Supported Row'),E('Lat Pulldown'),E('Hip Thrust'),E('Seated Leg Curl'),E('Reverse Pec Deck'),E('Dumbbell Curl')];
const PP_PULL_B=[E('Lat Pulldown'),E('Chest-Supported Row'),E('Hip Thrust'),E('Lying Leg Curl'),E('Reverse Pec Deck'),E('Preacher Curl')];
// Suggested calendar spacing; users still choose the actual days they train.
function plannedOffsets(days){return ({3:[0,2,5],4:[0,2,4,5],5:[0,1,3,4,5],6:[0,1,2,3,4,5]})[days];}
function suggestedDay(days,index){return ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][plannedOffsets(days)[index]];}
function pushPullLayout(config,week){
 const days=config.days,odd=days%2===1,startsPull=odd&&week%2===0,t=[],push=[],pull=[];
 for(let d=0;d<days;d++){
  const isPush=(d%2===0)!==startsPull,list=isPush?push:pull,variant=list.length%2;
  let base=clone(isPush?(variant?PP_PUSH_B:PP_PUSH_A):(variant?PP_PULL_B:PP_PULL_A));
  // Single weekly exposure must still include both shoulder press and knee extension patterns.
  if(days===3&&((startsPull&&isPush)||(!startsPull&&!isPush))){if(isPush)base.push(E('Leg Extension',2));}
  if(days>=5)base=base.map(x=>({...x,sets:Math.min(2,x.sets)}));
  list.push(d);t.push([`${isPush?'Push':'Pull'} ${String.fromCharCode(65+list.length-1)}`,base]);
 }
 const offsets=plannedOffsets(days),squatDay=offsets[push[0]],gap=d=>{const delta=Math.abs(offsets[d]-squatDay);return Math.min(delta,7-delta)};const dead=config.lifts.Squat.active&&config.lifts.Deadlift.active?pull.slice().sort((a,b)=>gap(b)-gap(a)||a-b).slice(0,1):pull.slice(0,1);const pos={'Bench Press':push.slice(0,2),'Squat':push.slice(0,1),'Deadlift':dead,'Overhead Press':push.length>1?[push[1]]:push.slice(0,1)};
 return {t,pos};
}
function legacyLayout(config,week,split){const days=config.days;if(split==='pp')return pushPullLayout(config,week);if(split==='auto'||split==='full'&&days===3)return {t:defaultTemplates(days),pos:defaultPositions(days)};
let t,pos;const upper=(a)=>[a?'Upper B':'Upper A',a?U2:U1],lower=(a)=>[a?'Lower B':'Lower A',a?L2:L1];
if(split==='upper'){
 if(days===4)return {t:defaultTemplates(4),pos:defaultPositions(4)};
 if(days===5){t=[upper(false),lower(false),upper(true),lower(true),['Full Body C',defaultTemplates(3)[2][1].map(x=>({...x,sets:2}))]];pos={'Bench Press':[0,2],'Squat':[1],'Deadlift':[3],'Overhead Press':[2]};}
 if(days===6){t=[upper(false),lower(false),upper(true),lower(true),['Upper C',U1],['Lower C',L2]].map(([n,a])=>[n,a.map(x=>({...x,sets:2}))]);pos={'Bench Press':[0,4],'Squat':[1],'Deadlift':[3],'Overhead Press':[2]};}
} else if(split==='ppl'){
 if(days===3){t=[['Push',PUSH],['Pull',PULL],['Legs',L1]];pos={'Bench Press':[0],'Squat':[2],'Deadlift':[1],'Overhead Press':[0]};}
 if(days===4){t=[['Push',PUSH],['Pull',PULL],['Legs',L1],['Full Body',[E('Incline Dumbbell Press'),E('Leg Press'),E('Lat Pulldown'),E('Lying Leg Curl'),E('Lateral Raise'),E('Calf Raise'),E('Cable Crunch')]]];pos={'Bench Press':[0,3],'Squat':[2],'Deadlift':[1],'Overhead Press':[0]};}
 if(days===5){t=[['Push',PUSH],['Pull',PULL],['Legs',L1],upper(true),lower(true)];pos={'Bench Press':[0,3],'Squat':[2],'Deadlift':[4],'Overhead Press':[3]};}
 if(days===6)return {t:defaultTemplates(6),pos:defaultPositions(6)};
}return t?{t:clone(t),pos}:{t:defaultTemplates(days),pos:defaultPositions(days)};}
// Each selectable split preserves its named structure at every frequency.
const FULL_VARIANTS=[
 ['Leg Press','Hip Thrust','Seated Leg Curl','Machine Chest Press','Chest-Supported Row','Lateral Raise','Triceps Pushdown','Calf Raise','Cable Crunch'],
 ['Leg Press','Hip Thrust','Lying Leg Curl','Incline Dumbbell Press','Lat Pulldown','Reverse Pec Deck','Dumbbell Curl','Calf Raise','Cable Crunch'],
 ['Leg Press','Hip Thrust','Seated Leg Curl','Machine Chest Press','Chest-Supported Row','Machine Shoulder Press','Lateral Raise','Preacher Curl','Overhead Triceps Extension']
];
function baseLayout(config,week){const days=config.days,split=splitAt(config,week);if(split.startsWith('legacy:'))return legacyLayout(config,week,split.slice(7));
 const t=[],pos={'Bench Press':[],'Squat':[],'Deadlift':[],'Overhead Press':[]};
 const offsets=plannedOffsets(days),distance=(a,b)=>{const n=Math.abs(offsets[a]-offsets[b]);return Math.min(n,7-n);};
 const apart=(slots,from)=>slots.slice().sort((a,b)=>distance(b,from)-distance(a,from)||b-a)[0];
 if(split==='full'){
  for(let d=0;d<days;d++){const names=FULL_VARIANTS[d%3];const base=names.map((n,i)=>E(n,days>=5&&i>=5?1:days>=5&&n==='Hip Thrust'?1:2));t.push(['Full Body '+String.fromCharCode(65+d),base]);}
  pos['Bench Press']=[0,Math.floor(days/2)+1].filter(d=>d<days);pos.Squat=[0];pos.Deadlift=[apart(Array.from({length:days},(_,i)=>i).slice(1),0)];pos['Overhead Press']=[1];return {t,pos};
 }
 // Restart a rotation at a new block when the split changes; otherwise keep it continuous.
 let beginning=week;while(beginning>1&&splitAt(config,beginning-1)===split)beginning--;
 const sequence=split==='upper'?['Upper','Lower']:['Push','Pull','Legs'];const groups=Object.fromEntries(sequence.map(n=>[n,[]]));
 for(let d=0;d<days;d++){
  const absolute=(week-beginning)*days+d,kind=sequence[absolute%sequence.length],occ=Math.floor(absolute/sequence.length),variant=occ%2;
  let base;
  if(kind==='Upper'){base=clone(variant?U2:U1);for(const n of ['Lateral Raise','Reverse Pec Deck'])if(!base.some(x=>x.name===n))base.push(E(n,2));}
  else if(kind==='Lower'||kind==='Legs')base=clone(variant?L2:L1);
  else if(kind==='Push')base=clone(variant?PUSH2:PUSH);
  else base=clone(variant?PULL2:PULL);
  if(days>=5)base=base.map(x=>({...x,sets:Math.min(2,x.sets)}));
  groups[kind].push(d);t.push([kind+' '+String.fromCharCode(65+variant),base]);
 }
 const push=groups.Upper||groups.Push,legs=groups.Lower||groups.Legs;
 pos['Bench Press']=push.slice(0,2);pos.Squat=legs.slice(0,1);pos['Overhead Press']=[push[1]??push[0]];
 // Prefer a distinct lower day for deadlifts. In PPL with a single leg day, use the pull day furthest from squats.
 if(split==='upper')pos.Deadlift=[legs.length>1?apart(legs.slice(1),legs[0]):legs[0]];
 else pos.Deadlift=[legs.length>1?apart(legs.slice(1),legs[0]):apart(groups.Pull,legs[0])];
 return {t,pos};
}

// CORE scheduling adapter: select compatible compound slots using relative effort and recovery.
function layout(config,week){
 const out=baseLayout(config,week),{t,pos}=out,days=config.days,offset=plannedOffsets(days);
 if(splitAt(config,week).startsWith('legacy:'))return out;
 const active=n=>config.lifts[n]?.active;
 const dist=(a,b)=>{const d=Math.abs(offset[a]-offset[b]);return Math.min(d,7-d);};
 const upper=t.map(([n],i)=>/^(Upper|Push|Full Body)/.test(n)?i:-1).filter(i=>i>=0);
 const lower=t.map(([n],i)=>/^(Lower|Legs|Full Body)/.test(n)?i:-1).filter(i=>i>=0);
 const pull=t.map(([n],i)=>/^Pull/.test(n)?i:-1).filter(i=>i>=0);
 const choose=(slots,score)=>slots.slice().sort((a,b)=>score(a)-score(b)||a-b)[0];
 if(active('Squat')&&active('Deadlift')){
   let best=null;for(const a of lower)for(const b of [...lower,...pull]){const d=dist(a,b);const score=(a===b?30:0)+(d<2?12:0)-d*2+(pull.includes(b)?1:0);if(!best||score<best.score)best={a,b,score};}
   if(best){pos.Squat=[best.a];pos.Deadlift=[best.b];}
 }else if(active('Deadlift')){const slots=lower.length?lower:pull; if(slots.length)pos.Deadlift=[choose(slots,i=>active('Bench Press')&&pos['Bench Press'].includes(i)?2:0)];}
 if(active('Overhead Press')&&active('Bench Press')&&upper.length>1){const first=pos['Bench Press'][0];const oh=choose(upper.filter(i=>i!==first),i=>(pos['Bench Press'].includes(i)?2:0)-dist(i,first));pos['Overhead Press']=[oh];}
 // Avoid duplicating demanding hip-extension assistance on a deadlift day. Preserve direct curls and glute work elsewhere.
 if(active('Deadlift'))for(const i of pos.Deadlift){if(i==null||!t[i])continue;const other=t.some(([,a],j)=>j!==i&&a.some(x=>x.name==='Hip Thrust'));if(other)t[i][1]=t[i][1].filter(x=>x.name!=='Hip Thrust'&&x.name!=='Back Extension');}
 return out;
}
// Rank complete candidate programmes, not just split labels. Weights are heuristics, not validated physiological scores.
function scoreCandidate(plan,cfg,start){
 const level=levelKey(cfg.experience),begin=Math.max(1,Math.ceil(start/cfg.days)+1),offset=plannedOffsets(cfg.days);let score=0;
 const active=LIFTS.filter(n=>cfg.lifts[n].active),targets={Chest:8,Back:10,Quads:8,Hamstrings:6,Glutes:5,'Front delts':3,'Side delts':4,'Rear delts':4,Biceps:4,Triceps:4,Calves:4,Core:4};
 const scale=level==='beginner'?.75:level==='advanced'?1.15:level==='experienced'?1.05:1;
 const upcoming=plan.filter(s=>s.id>=start&&s.week!==12);const stress=[];
 for(const s of upcoming){const a=programmeAudit([s]);const loads={...a.direct};for(const [m,v] of Object.entries(a.indirect))loads[m]=(loads[m]||0)+v*.65;
  const mains=s.exercises.filter(e=>e.compound);const axial=mains.filter(e=>['Squat','Deadlift'].includes(e.name));let demand=0;
  for(const e of mains){const max=cfg.lifts[e.name].max;const intensity=max&&e.weight?e.weight/max:.65;const cost=e.name==='Deadlift'?1.45:e.name==='Squat'?1.3:1;demand+=e.sets*cost*(intensity**2)*(1+(e.targetRpe-6)*.14);}
  score+=Math.max(0,mains.length-1)*1.5+Math.max(0,axial.length-1)*25+Math.max(0,demand-4)**2*2;
  score+=Math.max(0,a.sets[0]-sessionCap(cfg.days,cfg)*.88)**2*.3;
  stress.push({day:(s.week-1)*7+offset[s.day-1],loads,axial:axial.length,mains:mains.map(e=>e.name),demand});
 }
 for(let w=begin;w<=11;w++){const sessions=plan.filter(s=>s.week===w);const a=programmeAudit(sessions);const mean=a.sets.reduce((x,y)=>x+y,0)/sessions.length;
  score+=a.sets.reduce((v,x)=>v+(x-mean)**2,0)*.13;
  for(const [m,target] of Object.entries(targets)){const direct=a.direct[m]||0,weighted=direct+(a.indirect[m]||0)*.6;const prioritised=cfg.corePolicyVersion==='1.0'&&cfg.goal==='bodybuilding'&&cfg.musclePriority===m;const band=cfg.corePolicyVersion==='1.0'?sharedCORE.optimisation.band(m,cfg.goal,level,prioritised?m:null):null;const goal=band?band.min:target*scale+(prioritised?2:0);const ceiling=band?band.max:goal*1.65;score+=Math.max(0,goal-weighted)**2*(prioritised?1:.5)+Math.max(0,weighted-ceiling)**2*.65;}
  for(const n of active){if((w-1)*cfg.days<cfg.lifts[n].added)continue;const count=sessions.filter(s=>s.exercises.some(e=>e.name===n&&e.compound)).length;const strength=cfg.corePolicyVersion==='1.0'&&cfg.goal!=='bodybuilding';const target=n==='Bench Press'&&cfg.days>=4&&(cfg.corePolicyVersion!=='1.0'||strength)?2:1;score+=Math.max(0,target-count)**2*(cfg.corePolicyVersion==='1.0'&&cfg.goal==='bodybuilding'?6:12);}
 }
 for(let i=1;i<stress.length;i++){const prev=stress[i-1],now=stress[i];if(now.day-prev.day>1)continue; if(prev.axial&&now.axial)score+=18;for(const m of Object.keys(now.loads))score+=Math.max(0,Math.min(now.loads[m],prev.loads[m]||0)-1.5)**2*1.15;for(const n of now.mains)if(prev.mains.includes(n))score+=5;}
 // Mild structural preferences break near ties; athlete performance and actual workload dominate.
 if(cfg.corePolicyVersion==='1.0'){
  const policy=sharedCORE.methodology(cfg.goal);
  if(policy){
   const report=sharedCORE.fatigueAudit(upcoming.map(s=>({title:s.title,exercises:s.exercises.map(e=>({...e,name:sharedName(e.name)}))})),{dayOffsets:upcoming.map(s=>(s.week-1)*7+offset[s.day-1])});
   score+=policy.overlap*report.penalty;
   // Review support-muscle exposure within each complete future week.
   // This is a small tie-break cost, not an instruction to add volume.
   if(cfg.goal!=='bodybuilding')for(let w=begin;w<=11;w++){
    const complete=upcoming.filter(x=>x.week===w);if(complete.length!==cfg.days)continue;
    const support=sharedCORE.compoundSupportAudit(complete.map(x=>({id:x.id,exercises:x.exercises.map(e=>({...e,name:sharedName(e.name)}))})));
    score+=Math.min(4,support.penalty)*.25*policy.specificity;
   }
   for(const s of upcoming)for(const e of s.exercises)if(e.compound&&!e.calibration){const reps=parseInt(e.reps,10);if(cfg.goal==='bodybuilding'&&reps<6)score+=(6-reps)*policy.coverage;}
  }
 }
 const preference=cfg.days===3?'full':cfg.days===4?'upper':cfg.days===6?'ppl':'upper';if(cfg.split!==preference)score+=3;
 return score;
}
function chooseProgramme(config,logs=[],start=0,old=[],locked=null){
 const candidates=splitOptions(config.days).map(split=>{const c=clone(config);c.split=split;const plan=generate(c,logs,start,old,locked);const issues=validatePlan(plan,c,start);
 // Reject any candidate that rewrites the exact protected past or locked
 // session, regardless of its heuristic score.
 for(const fixed of old.filter(x=>x.id<start)){
  const retained=plan.find(x=>x.id===fixed.id);
  if(!retained||JSON.stringify(retained)!==JSON.stringify(fixed))issues.push('Protected session changed: '+fixed.id);
 }
 if(locked){const retained=plan.find(x=>x.id===locked.id);if(!retained||JSON.stringify(retained)!==JSON.stringify(locked))issues.push('Locked session changed: '+locked.id);}
 const disciplineScore=c.coreOptimisation==='0.5.0'?plan.filter(d=>d.day===1&&d.id>=start).reduce((v,d)=>v+(d.sharedCore?.optimisation?.after||0),0):0;return {split,plan,issues,score:scoreCandidate(plan,c,start)+disciplineScore};});
 const learned=config.adaptivePeriodisation==='1.1'&&config.goal==='bodybuilding'?config.athleteArchitectureEvidence:null;
 const previousId=start>0?config.split:learned?.split||null;
 const decision=sharedCORE.architecture.rank(candidates.map(c=>({...c,id:c.split,penalty:c.score})),{previousId,absoluteMargin:1,relativeMargin:.05});
 const prior=candidates.find(c=>c.split===(previousId||config.split)),retain=decision.retained;
 const best=decision.winner||decision.diagnostic;
 if(!best)throw Error('No programme architecture candidates');
 config.split=best.split;config.splitSchema=4;config.optimisation={method:'CORE candidate scheduling',score:Number(best.score.toFixed(2)),evaluated:candidates.length,architecture:{selected:best.split,previous:prior?.split||null,reason:best.issues.length?'No valid candidate; review validation errors.':retain?(learned&&start===0?'Retain observed productive prior structure within the candidate margin.':'Existing viable structure retained; estimated improvement is marginal.'):'Lowest heuristic penalty among candidates with the fewest validation issues.',heuristic:true,candidates:candidates.map(c=>({split:c.split,score:Number(c.score.toFixed(2)),issues:c.issues.slice()}))}};
 return best;
}

// Persist achieved loads, not suggestions; use comparable primary/secondary exposures.
function previousExercise(logs,name,secondary){return logs.slice().reverse().filter(l=>l.week!==12&&!l.skipped).flatMap(l=>(l.exercises||[]).filter(e=>e.name===name&&(!e.compound||!!e.secondary===!!secondary)&&e.actual?.length).map(e=>({e,week:l.week}))).find(v=>v.e.actual.some(a=>validActual(a)));}
const ROLE={
 'Squat':{tier:0,m:'Quads',secondary:{Glutes:.5,Core:.25}},'Deadlift':{tier:0,m:'Posterior chain',secondary:{Glutes:.5,Hamstrings:.5,Back:.25,Core:.25}},'Bench Press':{tier:0,m:'Chest',secondary:{Triceps:.5,'Front delts':.5}},'Overhead Press':{tier:0,m:'Front delts',secondary:{Triceps:.5,'Side delts':.25}},
 'Leg Press':{tier:1,m:'Quads',secondary:{Glutes:.5}},'Hip Thrust':{tier:1,m:'Glutes',secondary:{}},'Chest-Supported Row':{tier:1,m:'Back',secondary:{Biceps:.5,'Rear delts':.5}},'Lat Pulldown':{tier:1,m:'Back',secondary:{Biceps:.5}},'Machine Chest Press':{tier:1,m:'Chest',secondary:{Triceps:.5,'Front delts':.5}},'Incline Dumbbell Press':{tier:1,m:'Chest',secondary:{Triceps:.5,'Front delts':.5}},'Machine Shoulder Press':{tier:1,m:'Front delts',secondary:{Triceps:.5,'Side delts':.25}},'Back Extension':{tier:1,m:'Posterior chain',secondary:{Glutes:.5,Hamstrings:.5}},
 'Lateral Raise':{tier:2,m:'Side delts',secondary:{}},'Reverse Pec Deck':{tier:2,m:'Rear delts',secondary:{}},'Leg Extension':{tier:2,m:'Quads',secondary:{}},'Seated Leg Curl':{tier:2,m:'Hamstrings',secondary:{}},'Lying Leg Curl':{tier:2,m:'Hamstrings',secondary:{}},'Machine Chest Fly':{tier:2,m:'Chest',secondary:{}},'Triceps Pushdown':{tier:3,m:'Triceps',secondary:{}},'Overhead Triceps Extension':{tier:3,m:'Triceps',secondary:{}},'Dumbbell Curl':{tier:3,m:'Biceps',secondary:{}},'Preacher Curl':{tier:3,m:'Biceps',secondary:{}},'Calf Raise':{tier:3,m:'Calves',secondary:{}},'Cable Crunch':{tier:3,m:'Core',secondary:{}},'Dumbbell Shoulder Press':{tier:1,m:'Front delts',secondary:{Triceps:.5,'Side delts':.25}},'Cable Lateral Raise':{tier:2,m:'Side delts',secondary:{}},'Cable Curl':{tier:3,m:'Biceps',secondary:{}},'Hammer Curl':{tier:3,m:'Biceps',secondary:{}},'Neutral-Grip Lat Pulldown':{tier:1,m:'Back',secondary:{Biceps:.5}},'Single-Arm Dumbbell Row':{tier:1,m:'Back',secondary:{Biceps:.5,'Rear delts':.5}}
};
const role=n=>ROLE[n]||{tier:3,m:META[n]?.m||'Other',secondary:{}};
const EXPERIENCE={beginner:{label:'Beginner',description:'Learning technique and building a consistent training base.',caps:[18,16,16,16],mainSets:2,pctShift:-.05,rpe:[6.5,7,7.5],reps:[8,8,6],assistRpe:[6.5,7,7.5]},intermediate:{label:'Intermediate',description:'Consistent lifting experience; ready for structured progression.',caps:[21,18,18,18],mainSets:3,pctShift:0,rpe:[7,7.5,8],reps:[8,6,4],assistRpe:[8,8,8]},experienced:{label:'Experienced',description:'Established technique and tolerance for progressive strength and hypertrophy work.',caps:[22,20,19,19],mainSets:3,pctShift:.015,rpe:[7,7.5,8.5],reps:[8,6,4],assistRpe:[7.5,8,8.5]},advanced:{label:'Advanced',description:'Well-developed technique and training history; more demanding, controlled programming.',caps:[24,22,20,20],mainSets:3,pctShift:.045,rpe:[7.5,8,8.5],reps:[6,5,3],assistRpe:[8,8,8.5]}};
function levelKey(v){return Object.hasOwn(EXPERIENCE,v)?v:'intermediate';}
function levelProfile(config){return EXPERIENCE[levelKey(config?.experience)];}
function sessionCap(days,config){return levelProfile(config).caps[days-3];}
function levelExercises(base,config,week,day,title){const variantB=title.endsWith(" B")||title.endsWith(" D")||title.endsWith(" F");const level=levelKey(config.experience),frequency=config.days;const beginner={'Incline Dumbbell Press':'Machine Chest Press','Lying Leg Curl':'Seated Leg Curl','Preacher Curl':'Dumbbell Curl','Overhead Triceps Extension':'Triceps Pushdown'};const out=[];for(const original of base){let x={...original};if(level==='beginner'){x.name=beginner[x.name]||x.name;x.sets=Math.min(x.sets,2);if(frequency>=5&&role(x.name).tier>=2)x.sets=1;}else if(level==='experienced'||level==='advanced'){if(variantB&&x.name==='Chest-Supported Row')x.name='Single-Arm Dumbbell Row';if(x.name==='Machine Chest Press'&&variantB)x.name='Incline Dumbbell Press';if(level==='advanced'&&variantB){const variant={'Machine Shoulder Press':'Dumbbell Shoulder Press','Lateral Raise':'Cable Lateral Raise','Dumbbell Curl':'Cable Curl'};x.name=variant[x.name]||x.name;}}if(!out.some(y=>y.name===x.name))out.push(x);}return out;}

function exposure(sessions){const direct={},indirect={};for(const s of sessions)for(const x of s.exercises){const r=role(x.name),n=x.sets;direct[r.m]=(direct[r.m]||0)+n;for(const [m,f] of Object.entries(r.secondary))indirect[m]=(indirect[m]||0)+n*f;}return {direct,indirect};}
// Reduce redundant assistance first, preserving exercises and all main-lift prescriptions.
// The cap is a conservative starting heuristic, not a physiological recovery threshold.
function optimiseWeek(sessions,config,start,locked){
 const eligible=sessions.filter(s=>s.id>=start&&s.id!==locked?.id);
 for(const s of eligible){
  const cap=sessionCap(config.days,config);let total=s.exercises.reduce((a,x)=>a+x.sets,0);
  while(total>cap){const {direct,indirect}=exposure(sessions);const score=x=>(direct[role(x.name).m]||0)+(indirect[role(x.name).m]||0)*.5+role(x.name).tier*.25;let options=s.exercises.filter(x=>!x.compound&&x.sets>2);if(!options.length)options=s.exercises.filter(x=>!x.compound&&x.sets>1&&sessions.some(other=>other.id!==s.id&&other.exercises.some(y=>role(y.name).m===role(x.name).m)));options=options.map(x=>({x,score:score(x)})).sort((a,b)=>b.score-a.score);
   if(!options.length)break;options[0].x.sets--;total--;
  }
 }
}
function programmeAudit(sessions){const {direct,indirect}=exposure(sessions);return {direct,indirect,sets:sessions.map(s=>s.exercises.reduce((a,x)=>a+x.sets,0))};}

// POWER extensions to the native CORE functions. Only saved, comparable working sets
// can change training dose. No cross-athlete data or physiological fatigue estimates.
const COREExperience=Object.freeze({
 profile:levelProfile,
 select(base,config,week,day,title,logs){
  const level=levelKey(config.experience),out=levelExercises(base,config,week,day,title);
  // Preserve familiar movements for beginners, and retain successful exercise history
  // rather than rotating merely because the athlete is experienced.
  const variants={'Single-Arm Dumbbell Row':'Chest-Supported Row','Incline Dumbbell Press':'Machine Chest Press','Dumbbell Shoulder Press':'Machine Shoulder Press','Cable Lateral Raise':'Lateral Raise','Cable Curl':'Dumbbell Curl'};
  return out.map(x=>{const original=variants[x.name];if(!original)return x;
   const saved=logs.filter(l=>l.completedAt);const own=previousExercise(saved,x.name,false),prior=previousExercise(saved,original,false);
   if(prior&&!own&&prior.e.actual.length&&level!=='beginner')return {...x,name:original};
   return x;
  }).filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i);
 },
 prescribe(x,config,week){
  if(x.calibration||week===12)return x;
  const level=levelKey(config.experience);
  if(config.corePolicyVersion==='1.0'&&config.goal==='bodybuilding'){
   const oldReps=parseInt(x.reps,10),reps=Math.max(6,Math.min(12,oldReps+(x.secondary?2:0)));
   const weight=x.weight>0&&reps>oldReps?Math.max(2.5,Math.min(x.weight,round(x.weight*(1+oldReps/30)/(1+reps/30)))):x.weight;
   return {...x,reps:String(reps),weight,targetRpe:Math.min(x.targetRpe,8.5),trainingIntent:'Hypertrophy-first compound exposure'};
  }
  // Advanced primary/secondary exposures have different rep and effort purposes;
  // beginner prescriptions remain simple and technique-focused.
  if(level==='beginner')return {...x,trainingIntent:'Technique and repeatable working sets'};
  if(x.secondary){if(level==='advanced'||level==='experienced'){const oldReps=parseInt(x.reps,10),newReps=Math.max(oldReps,8);const weight=x.weight>0&&newReps>oldReps?Math.max(2.5,round(x.weight*(1+oldReps/30)/(1+newReps/30))):x.weight;return {...x,reps:String(newReps),weight,targetRpe:Math.min(x.targetRpe,7),trainingIntent:'Moderate-load hypertrophy and technique exposure'};}return {...x,trainingIntent:'Lower-load repetition practice'};}
  return {...x,trainingIntent:level==='advanced'?'Strength-focused, evidence-led progression':'Progressive strength development'};
 }
});
const COREIndividualResponse=Object.freeze({
 records(logs,name,secondary,experience){
  const out=[];
  for(const l of logs.slice().sort((a,b)=>a.id-b.id)){
   if(l.skipped||l.week===12||!l.completedAt)continue; // never use a draft for volume changes
   for(const e of l.exercises||[]){
    if(e.name!==name||e.calibration||e.compound&&!!e.secondary!==!!secondary||e.experience&&experience&&e.experience!==experience)continue;
    const rows=(e.actual||[]).filter(validActual),goal=e.targetReps??parseInt(e.reps,10),target=Number(e.targetRpe),count=Number(e.sets);
    if(!Number.isFinite(goal)||!Number.isFinite(target)||!Number.isInteger(count)||count<1)continue;
    const full=rows.length>=count,known=full&&rows.every(hasRpe),miss=rows.some(a=>a.reps<goal);
    const high=known&&(rows.filter(a=>a.rpe>target+.5||a.rpe>=9.5).length>=Math.ceil(rows.length/2)||rows.some(a=>a.rpe>=9.5));
    const mean=known?rows.reduce((v,a)=>v+Number(a.rpe),0)/rows.length:null;
    const same=rows.length>0&&rows.every(a=>Number(a.weight)===Number(rows[0].weight));
    out.push({id:l.id,week:l.week,full,known,miss,high,mean,count,goal,target,weight:same?Number(rows[0].weight):null,reps:rows.length?Math.min(...rows.map(a=>Number(a.reps))):null,lastWeight:rows.length?Number(rows.at(-1).weight):null,peak:rows.length?Math.max(...rows.map(a=>Number(a.weight))):null,decision:e.coreDecision||null});
   }
  }
  return out.slice(-5);
 },
 assess(records){
  const last=records.at(-1),two=records.slice(-2),three=records.slice(-3);
  if(!last)return {kind:'learning',reason:'Establishing a performance baseline.',exposures:0};
  // A skipped or partial session is not a failed exercise; absent RPE is unknown.
  const bad=r=>r.full&&(r.miss||r.high);
  if(two.length===2&&two.every(bad)&&two[0].count===two[1].count)return {kind:'recovery',reason:'Two full exposures with missed targets or repeatedly high effort at the same set dose.',exposures:2,last,severe:two.every(r=>r.miss||r.known&&r.mean>=9.5)};
  const comparable=three.length===3&&three.every(r=>r.full&&r.known&&!r.miss&&!r.high&&r.weight!==null&&r.weight===last.weight&&r.reps===last.reps&&r.goal===last.goal&&r.count===last.count&&Math.abs(r.target-last.target)<.01);
  const plateau=comparable&&three.every(r=>r.mean>=r.target-.5&&r.mean<=r.target+.25)&&Math.abs(three[0].mean-last.mean)<.5;
  if(plateau)return {kind:'plateau',reason:'Three complete comparable exposures without improvement in load, reps or effort.',exposures:3,last};
  if(!last.full||!last.known)return {kind:'learning',reason:'Incomplete sets or RPE; no automatic volume increase.',exposures:records.length,last};
  if(last.miss||last.high)return {kind:'hold',reason:'Recent effort or missed repetitions: consolidate before increasing training demand.',exposures:records.length,last};
  return {kind:'progress',reason:'Controlled performance; retain the effective dose and use native load/repetition progression.',exposures:records.length,last};
 }
});
const COREStimulusFatigue=Object.freeze({
 apply(sessions,config,logs,start,locked){
  const eligible=sessions.filter(s=>s.id>=start&&s.id!==locked?.id&&s.week!==12);
  if(!eligible.length||!logs.length)return;
  const level=levelKey(config.experience),audit=exposure(sessions),nativeWarnings=new Set(CORE.accessoryReview(logs).map(r=>r.name));
  const targets={Chest:8,Back:10,Quads:8,Hamstrings:6,Glutes:5,'Front delts':3,'Side delts':4,'Rear delts':4,Biceps:4,Triceps:4,Calves:4,Core:4};
  let added=0;const addedMuscles=new Set();
  for(const s of eligible)for(const x of s.exercises){
   if(x.calibration)continue;
   const evidence=COREIndividualResponse.records(logs,x.name,x.secondary,level),response=COREIndividualResponse.assess(evidence),last=response.last;
   if(!last)continue;
   const muscle=role(x.name).m,min=x.compound?2:1;
   const discipline=config.corePolicyVersion==='1.0'&&config.goal==='bodybuilding'&&!x.compound;
   const exact=discipline?logs.slice().reverse().filter(l=>!l.skipped&&l.week<s.week&&l.week!==12&&l.completedAt).flatMap(l=>(l.exercises||[]).filter(e=>e.name===x.name&&!e.compound&&String(e.equipmentId||'')===String(x.equipmentId||'')&&e.sets===x.sets&&Number(e.targetReps)===Number(x.targetReps)&&Math.abs(Number(e.targetRpe)-x.targetRpe)<=.5).map(e=>({sets:e.actual||[]}))).slice(0,3):[];
   const band=discipline&&sharedCORE.optimisation.band(muscle,config.goal,level,config.musclePriority);
   const dose=band&&sharedCORE.assistance.methodologyDose({...x,min:x.targetReps},exact,{goal:'bodybuilding',cost:sharedCORE.profile(sharedName(x.name))?.axial??2,effective:(audit.direct[muscle]||0)+(audit.indirect[muscle]||0)*.5,floor:band.min,ceiling:band.max,intensification:s.week>=11,highFatigue:nativeWarnings.has(x.name)});
   const nativeRecovery=!x.compound&&nativeWarnings.has(x.name)&&last.full&&last.known&&last.mean>=9;
   if((discipline?dose?.delta===-1:response.kind==='recovery')||nativeRecovery){
    const before=x.sets,priorWeight=x.weight;
    x.sets=Math.max(min,Math.min(x.sets,Math.max(min,last.count-1)));
    if(x.compound&&response.severe&&x.weight>0&&last.lastWeight>0){const anchor=Math.min(x.weight,last.lastWeight);x.weight=Math.max(2.5,floor(anchor*.95));}
    else if(x.compound&&x.weight>0&&last.lastWeight>0)x.weight=Math.min(x.weight,last.lastWeight);
    if(!x.compound&&x.targetReps>parseInt(x.reps,10))x.targetReps=Math.max(parseInt(x.reps,10),x.targetReps-1);
    x.coreDecision={kind:'recovery',reason:(nativeRecovery?'Native CORE high-effort review. ':response.reason+' ')+(before>x.sets?'Reduce planned dose by one set where possible. ':'Hold dose; review effort. ')+(x.compound&&x.weight<priorWeight?'Conservative load reduction.':'Consolidate; no automatic equipment increment.'),anchor:last.id};
   }else if(last.decision?.kind==='recovery'&&!(evidence.slice(-2).length===2&&evidence.slice(-2).every(r=>r.full&&r.known&&!r.miss&&!r.high))){
    x.sets=Math.min(x.sets,last.count);if(x.compound&&last.lastWeight>0&&x.weight>0)x.weight=Math.min(x.weight,last.lastWeight);
    x.coreDecision={kind:'recovery',reason:'Maintain reduced training dose until two controlled exposures are recorded.',anchor:last.id};
   }else if(last.decision?.kind==='volume'&&!x.compound&&last.full&&last.known&&!last.miss&&!last.high&&s.week<=10&&last.count===x.sets+1&&added<1&&!addedMuscles.has(muscle)&&s.exercises.reduce((n,e)=>n+e.sets,0)<sessionCap(config.days,config)&&(audit.direct[muscle]||0)+(audit.indirect[muscle]||0)*.5<(discipline?(band?.min??targets[muscle]??4):(targets[muscle]||4))){
    x.sets++;added++;addedMuscles.add(muscle);audit.direct[muscle]=(audit.direct[muscle]||0)+1;
    x.coreDecision={kind:'volume',reason:'Additional set tolerated at target effort. Retain the trial dose; do not increase it again without new evidence.',anchor:last.id};
   }else if((discipline?dose?.delta===1:response.kind==='plateau')&&!x.compound&&level!=='beginner'&&s.week<=10&&added<1&&!addedMuscles.has(muscle)&&!nativeRecovery&&last.decision?.kind!=='volume'&&x.sets>=last.count&&x.sets<4&&s.exercises.reduce((n,e)=>n+e.sets,0)<sessionCap(config.days,config)&&(audit.direct[muscle]||0)+(audit.indirect[muscle]||0)*.5<(discipline?(band?.min??targets[muscle]??4):(targets[muscle]||4))){
    x.sets++;added++;addedMuscles.add(muscle);audit.direct[muscle]=(audit.direct[muscle]||0)+1;
    x.coreDecision={kind:'volume',reason:discipline?dose.reason:'Three controlled plateau exposures and low estimated muscle exposure: trial one additional assistance set; reassess recovery.',anchor:last.id};
   }else if(response.kind==='hold'||response.kind==='plateau'){
    if(x.compound&&last.lastWeight>0&&x.weight>0&&response.kind==='hold')x.weight=Math.min(x.weight,last.lastWeight);
    x.coreDecision={kind:response.kind,reason:response.reason,anchor:last.id};
   }
  }
 }
});
const CORE=Object.freeze({name:'CORE',version:sharedCORE.VERSION,powerAdapterVersion:'0.20',experience:COREExperience,response:COREIndividualResponse,stimulusFatigue:COREStimulusFatigue,source:'AscensionX',native:sharedCORE.loading,selection:sharedCORE.selection,review:sharedCORE.athleteFeedback,engine:sharedCORE,
 accessoryReview(logs){const cycle='power-active-cycle';return this.review.accessorySuggestions(cycle,logs.filter(l=>!l.skipped&&l.week!==12).map(l=>({id:l.id,date:l.completedAt,exercises:(l.exercises||[]).filter(e=>!e.compound).map(e=>({name:e.name,sxPowerbuildingSupport:{cycleId:cycle},sets:(e.actual||[]).map(a=>({...a,done:true,type:'Working Set'}))}))})));},
 session(e){const rows=(e.actual||[]).filter(validActual).map(a=>({...a,done:true,type:'Working Set'}));const min=e.targetReps??parseInt(e.reps,10);if(!rows.length||!min)return null;const count=e.sets,target=e.targetRpe;
  return this.native.sessionLoad(e.name,rows,{min,max:min,target,count,step:e.compound?2.5:0,late:e.phase==='Intensification'});},
 next(e,a,week,base){const w=Number(a.weight),r=hasRpe(a)?Number(a.rpe):null,reps=Number(a.reps),target=e.targetReps??parseInt(e.reps,10);if(!e.compound||week===12||e.coreDecision?.kind==='recovery'||r===null||r>=e.targetRpe||reps<target)return w;
  const ceiling=Math.min(base*1.20,w*1.10);const native=this.native.increaseKg(e.name,w,reps,r,target,target,e.targetRpe,{step:2.5,late:e.phase==='Intensification',ceiling});
  // POWER low-load main-lift adapter: allow a single 2.5 kg increment only if <=10%, and <=20% above starting load. Native assistance policy remains unchanged.
  return native>w?native:(r<=e.targetRpe-1&&e.phase!=='Intensification'&&w+2.5<=ceiling+1e-7?w+2.5:w);},
 order(base,main,week){const aliases={'Seated Cable Row':'Chest-Supported Row','Rear Delt Reverse Fly':'Reverse Pec Deck','Triceps Pushdown (Bar)':'Triceps Pushdown'};const preferred=main.some(x=>x.name==='Bench Press')?this.selection.bench('hypertrophy',Math.min(5,week)).map(n=>aliases[n]||n):[];const priority=n=>{const i=preferred.indexOf(n);return i<0?100:i;};return base.slice().sort((a,b)=>role(a.name).tier-role(b.name).tier||priority(a.name)-priority(b.name));}
});
const sharedName=name=>({'Squat':'Back Squat','Chest-Supported Row':'Chest Supported Row','Triceps Pushdown':'Triceps Pushdown (Bar)','Reverse Pec Deck':'Rear Delt Reverse Fly','Calf Raise':'Standing Calf Raise','Back Extension':'45° Back Extension'}[name]||name);
function sharedHistory(logs){return (logs||[]).filter(l=>!l.skipped&&l.week!==12&&Number.isFinite(Date.parse(l.completedAt||l.date||''))).map(l=>({id:l.id,date:l.completedAt||l.date,exercises:(l.exercises||[]).filter(e=>!e.compound).map(e=>({name:sharedName(e.name),equipmentId:e.equipmentId||'',sets:(e.actual||[]).filter(validActual).map(a=>({...a,done:true,type:'Working Set'}))}))}));}
function sharedWeekAudit(sessions,config,week){const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];const trainingDays=plannedOffsets(config.days).map(i=>days[i]);return sharedCORE.auditWeek(sessions.map(s=>({name:s.title,exercises:s.exercises.map(e=>({name:sharedName(e.name),sets:e.sets,targetRpe:e.targetRpe,role:e.compound?(e.secondary?'secondary':'primary'):'assistance'}))})),{goal:config.coreOptimisation==='0.5.0'?config.goal||'powerbuilding':'powerbuilding',experience:levelKey(config.experience)==='experienced'?'intermediate':levelKey(config.experience),recovery:week===12,trainingDays});}
function reviewProgrammeBlock(logs=[],beforeWeek=13){
 const programmeId='power-current';
 const history=(logs||[]).filter(l=>!l.skipped&&l.week!==12&&Number(l.week)<beforeWeek&&Number.isFinite(Date.parse(l.completedAt||l.date||''))).map(l=>({date:l.completedAt||l.date,exercises:(l.exercises||[]).filter(e=>!e.calibration).map(e=>({name:sharedName(e.name),equipmentId:e.equipmentId||'',programmeLink:{system:'adaptive-block',programmeId,week:Number(l.week),dayId:String(l.day||0),exerciseName:sharedName(e.name),role:e.compound?(e.secondary?'secondary':'primary'):'assistance',plannedSets:e.sets,repsMin:Number(e.targetReps??parseInt(e.reps,10)),targetRpe:e.targetRpe},sets:(e.actual||[]).map(s=>({...s,done:true,type:'Working Set'}))}))}));
 return sharedCORE.reviewBlock(history,{programmeId,beforeWeek});
}
function loadEvidence(e){const rows=(e.actual||[]).filter(validActual),min=e.targetReps??parseInt(e.reps,10),target=e.targetRpe;if(!rows.length)return null;const native=CORE.session(e);if(!native)return null;return {weight:native.weight,achieved:native.previousKg,reps:native.reps,allEasy:native.increased||!!native.increaseSuggested,hold:!native.increased,effort:native.rpe,core:true};}
function compoundCarry(x,logs,week){if(x.calibration||week===12)return x;const prior=previousExercise(logs,x.name,x.secondary);if(!prior)return x;const old=prior.e;if(old.calibration)return x;if(old.experience&&old.experience!==x.experience&&x.targetRpe<old.targetRpe)return x;const actual=(old.actual||[]).filter(validActual),last=actual.at(-1);const ev=loadEvidence(old);if(!ev){if(!last)return x;const target=old.targetReps??parseInt(old.reps,10);return {...x,weight:Math.max(2.5,round(Math.min(x.weight||last.weight,last.weight))),adaptiveReference:last.weight,adaptiveReason:last.reps<target?'Missed repetitions: no automatic increase':'No confirmed effort-based progression'};}const oldReps=parseInt(old.reps,10),newReps=parseInt(x.reps,10);if(!oldReps||!newReps)return x;let weight=ev.weight; // phase change keeps the performance reference but adjusts for rep demand.
 if(newReps!==oldReps){const ratio=(1+oldReps/30)/(1+newReps/30);weight=round(weight*ratio);weight=Math.min(weight,ev.achieved+5);}
 // Never force a jump on a hold. Future rows are provisional and refreshed after each exposure.
 return {...x,nominalWeight:x.weight,weight:Math.max(2.5,round(weight)),adaptiveReference:ev.achieved,adaptiveReason:ev.allEasy?'All sets below target':'Carry successful session load'};}

const replacements={'Bench Press':['Machine Chest Press','Incline Dumbbell Press'],'Squat':['Leg Press'],'Deadlift':['Hip Thrust','Back Extension'],'Overhead Press':['Machine Shoulder Press','Dumbbell Shoulder Press']};
function globalPhase(w){return w<=4?'Foundation':w<=8?'Development':w<=11?'Intensification':'Recovery & review';}
function liftPrescription(name,profile,week,slot,config){const elapsed=Math.max(0,slot-profile.added),startWeek=Math.floor(profile.added/config.days)+1,age=Math.max(1,week-startWeek+1);const remain=13-startWeek;const known=profile.max>0;const calibration=!known;let phase=age<=3?'Foundation':age<=7?'Development':'Intensification';if(week===12)phase='Recovery & review';if(remain<=5&&week<12)phase=age<=2?'Foundation':'Development';const secondary=name==='Bench Press'&&slot%config.days===layout(config,week).pos[name][1];let reps=phase==='Foundation'?8:phase==='Development'?6:phase==='Intensification'?4:6;let rpe=phase==='Foundation'?7:phase==='Development'?7.5:phase==='Intensification'?8:6;let pct=phase==='Foundation'?.72+Math.min(age-1,2)*.015:phase==='Development'?.80+Math.min(age-4,3)*.012:phase==='Intensification'?.88+Math.min(Math.max(age-8,0),2)*.01:.65;const level=levelProfile(config),stage=phase==='Foundation'?0:phase==='Development'?1:2;if(week!==12){reps=level.reps[stage];rpe=level.rpe[stage];pct+=level.pctShift;}if(secondary){reps=Math.min(10,reps+2);pct-=.08;rpe=Math.min(rpe,7);}let tm=known?floor(profile.max*.9):null;if(known&&tm<=0)tm=profile.max*.9;const weight=known?Math.max(2.5,round(tm*pct)):null;return {name,sets:week===12?2:level.mainSets,reps:calibration?'3–5':String(reps),targetRpe:calibration?Math.min(7,rpe):rpe,weight:calibration?null:weight,phase:calibration?'Calibration':phase,calibration,secondary,compound:true,age,tm,experience:levelKey(config.experience)};}
function accessoryPrescription(ex,week,logs,config=makeConfig()){const sets=week===12?Math.min(2,ex.sets):ex.sets;const isolation=role(ex.name).tier>=2;const level=levelProfile(config),stage=week<=4?0:week<=8?1:2,effort=week===12?6:level.assistRpe[stage];const specialised=isolation&&['experienced','advanced'].includes(levelKey(config.experience))&&['Side delts','Rear delts','Calves'].includes(role(ex.name).m);const min=specialised?12:isolation?10:8,max=specialised?20:isolation?15:12;let weight=null,targetReps=min,adaptiveReason='';const prior=previousExercise(logs,ex.name,false);if(prior){const prev=prior.e,a=prev.actual.filter(validActual),ev=loadEvidence(prev),last=a.at(-1);weight=ev?.achieved??(prev.weight>0?prev.weight:(a.find(v=>v.reps>=min&&(!hasRpe(v)||v.rpe<=9))?.weight??null));const atLoad=a.filter(v=>v.weight===weight&&hasRpe(v));const previousGoal=prev.targetReps??parseInt(prev.reps,10);targetReps=Math.max(min,Math.min(max,previousGoal));if(week!==12&&atLoad.length&&a.length>=prev.sets&&atLoad.length===a.length&&atLoad.every(v=>v.reps>=targetReps&&v.rpe<=effort)){if(targetReps<max){targetReps=Math.min(max,Math.max(targetReps+1,Math.min(...atLoad.map(v=>v.reps))));adaptiveReason='Progress repetitions';}else if(atLoad.every(v=>v.rpe<=effort)){adaptiveReason='Use next available equipment increment if appropriate';}}if(week===12){targetReps=min;if(weight)weight=Number((weight*.85).toFixed(1));}}if(week!==12){const advice=sharedCORE.recommendAssistance({name:sharedName(ex.name),equipmentId:ex.equipmentId||'',sets,min,max,targetRpe:effort},sharedHistory(logs),{effortWeek:week<=4?Math.min(3,week):week<=8?4:5});if(advice.evidence||Number(advice.suggestedKg)>0){weight=Number(advice.suggestedKg)>0?Number(advice.suggestedKg):null;targetReps=Math.max(min,Math.min(max,Number(advice.targetReps)||min));adaptiveReason=advice.reason||'CORE native load prescription';}}return {...ex,sets,reps:`${min}–${max}`,targetReps,targetRpe:effort,weight,adaptiveReason,compound:false,phase:'Hypertrophy',experience:levelKey(config.experience)};}

// Evaluate logged programming interventions against their recorded anchor.
// Outcomes are associations; changing set count changes the workload and
// does not prove improvement in strength or muscle size.
function decisionOutcomes(logs=[],beforeWeek=13){
 const rows=(Array.isArray(logs)?logs:[]).filter(l=>!l.skipped&&Number.isInteger(Number(l.week))&&Number(l.week)<beforeWeek&&Number(l.week)!==12&&l.id!=null&&Number.isFinite(Date.parse(l.completedAt||'')));
 const ids=new Map();for(const l of rows)ids.set(String(l.id),(ids.get(String(l.id))||0)+1);
 const unique=rows.filter(l=>ids.get(String(l.id))===1).sort((a,b)=>Date.parse(a.completedAt)-Date.parse(b.completedAt)),lookup=new Map(unique.map(l=>[String(l.id),l]));
 const summary=e=>{
  if(!e||e.calibration||!Number.isInteger(e.sets)||e.sets<1||!Number.isFinite(Number(e.targetRpe))||Number(e.targetRpe)<6||Number(e.targetRpe)>10)return null;
  const target=Number(e.targetReps??parseInt(e.reps,10)),actual=e.actual||[];
  if(!Number.isInteger(target)||target<1||actual.length!==e.sets||actual.some(a=>!validActual(a)||!hasRpe(a)||a.done===false))return null;
  return {actual,target,effort:Number(e.targetRpe),sets:e.sets,controlled:actual.every(a=>Number(a.reps)>=target&&Number(a.rpe)<=Number(e.targetRpe)+.25)};
 };
 const matching=(a,b)=>a.name===b.name&&!!a.compound===!!b.compound&&!!a.secondary===!!b.secondary&&String(a.equipmentId||'')===String(b.equipmentId||'')&&String(a.experience||'')===String(b.experience||'');
 const outcomes=[];
 for(const l of unique)for(const e of l.exercises||[]){
  const d=e.coreDecision;if(!d||!['recovery','volume','hold','plateau','phase-recovery'].includes(d.kind)||d.anchor==null)continue;
  const anchor=lookup.get(String(d.anchor));
  if(!anchor||Date.parse(anchor.completedAt)>=Date.parse(l.completedAt)||Number(anchor.week)>=Number(l.week)||String(anchor.day)!==String(l.day))continue;
  const matches=(anchor.exercises||[]).filter(a=>matching(a,e)),a=matches.length===1?summary(matches[0]):null,b=summary(e);
  if(!a||!b||a.target!==b.target||Math.abs(a.effort-b.effort)>.5)continue;
  const count=Math.min(a.sets,b.sets),pairs=a.actual.slice(0,count).map((x,i)=>[x,b.actual[i]]);
  if(!count||pairs.some(([x,y])=>Number(x.weight)!==Number(y.weight)||Number(x.reps)!==Number(y.reps)))continue;
  const delta=pairs.reduce((sum,[x,y])=>sum+Number(y.rpe)-Number(x.rpe),0)/count;
  outcomes.push({exercise:e.name,equipment:e.equipmentId||'',kind:d.kind,anchorId:anchor.id,sessionId:l.id,week:Number(l.week),beforeSets:a.sets,afterSets:b.sets,matchedSets:count,rpeChange:Math.round(delta*100)/100,controlled:b.controlled,status:b.controlled&&delta<=-.5?'favourable-effort-association':delta>=.5||!b.controlled?'review':'neutral',causal:false});
 }
 return {outcomes,observations:outcomes.length,readOnly:true,causal:false};
}
// Use the same completed-history evidence as CORE phaseDecision. Only
// apply to the immediately following untouched week, not every future week.
function phaseAdjustment(sessions,config,logs,start,locked,week){
 const base={action:'maintain',changes:[],reason:'No eligible complete recent weeks.'};
 if(config.corePolicyVersion!=='1.0'||!['bodybuilding','powerbuilding'].includes(config.goal)||week<3||week>=12||sessions.length!==config.days||sessions.some(s=>s.id<start||s.id===locked?.id))return base;
 const past=(logs||[]).filter(l=>!l.skipped&&l.id!=null&&Number.isFinite(Date.parse(l.completedAt||'')));
 if(past.some(l=>Number(l.week)>=week))return base;
 const recent=past.filter(l=>[week-1,week-2].includes(Number(l.week)));
 const complete=[week-1,week-2].every(w=>{
  const rows=recent.filter(l=>Number(l.week)===w);
  return rows.length===config.days&&new Set(rows.map(l=>String(l.id))).size===rows.length&&new Set(rows.map(l=>Number(l.day))).size===config.days&&rows.every(l=>Number(l.day)>=1&&Number(l.day)<=config.days&&(l.exercises||[]).length>0&&(l.exercises||[]).every(e=>!e.calibration&&Number.isInteger(e.sets)&&e.sets>0&&(e.actual||[]).length===e.sets&&(e.actual||[]).every(a=>validActual(a)&&hasRpe(a)&&a.done!==false)));
 });
 if(!complete)return base;
 const programmeId='power-current',history=recent.map(l=>({date:l.completedAt,exercises:l.exercises.map(e=>({name:sharedName(e.name),equipmentId:e.equipmentId||'',programmeLink:{system:'adaptive-block',programmeId,week:Number(l.week),dayId:String(l.day),exerciseName:sharedName(e.name),role:e.compound?(e.secondary?'secondary':'primary'):'assistance',plannedSets:e.sets,repsMin:Number(e.targetReps??parseInt(e.reps,10)),targetRpe:e.targetRpe,goal:config.goal},sets:e.actual.map(a=>({...a,done:true,type:'Working Set'}))}))}));
 const model=sharedCORE.responseProfile(history,{programmeId,beforeWeek:week,goal:config.goal});
 const phase=sharedCORE.phaseDecision(model,{programmeId,week,goal:config.goal,completeWeeks:true,phase:globalPhase(week)});
 if(!['local-recovery','recovery-week','review-strength-phase'].includes(phase.action))return {...base,reason:phase.reason};
 const flagged=new Set(phase.flags),coverage=exposure(sessions).direct,changes=[];
 // Preserve compound progression and existing recovery adjustments. Reduce
 // only a flagged assistance dose; leave direct coverage and session identity.
 for(const s of sessions)for(const e of s.exercises){
  if(changes.length>=2||e.compound||e.protectedPrescription||e.calibration||e.coreDecision?.kind==='recovery'||e.coreDecision?.kind==='phase-recovery'||e.sets<3||!flagged.has(sharedName(e.name)))continue;
  const muscle=role(e.name).m,band=sharedCORE.optimisation.band(muscle,config.goal,levelKey(config.experience),config.musclePriority);
  if(!band||coverage[muscle]-1<Math.max(2,Math.min(band.min,coverage[muscle])))continue;
  const anchor=recent.find(l=>Number(l.week)===week-1&&Number(l.day)===s.day&&(l.exercises||[]).some(x=>x.name===e.name&&!x.compound&&String(x.equipmentId||'')===String(e.equipmentId||'')&&x.sets===e.sets));
  if(!anchor)continue;
  const before=e.sets;e.sets--;coverage[muscle]--;
  e.coreDecision={kind:'phase-recovery',anchor:anchor.id,reason:'Two completed weeks indicate repeated difficulty; trial one fewer assistance set, preserving direct coverage and primary progression.'};
  changes.push({day:s.id,exercise:e.name,beforeSets:before,afterSets:e.sets,anchor:anchor.id});
 }
 return {action:phase.action,changes,reason:phase.reason,advisory:changes.length===0,heuristic:true};
}
// Vary redundant assistance across the week, not randomly over time.
// The original movement stays in the programme; established logged
// exercise slots are preserved, and unknown equipment is never inferred.
function complementaryVariation(sessions,config,logs,start,locked,week){
 if(config.corePolicyVersion!=='1.0'||!['bodybuilding','powerbuilding'].includes(config.goal)||levelKey(config.experience)==='beginner'||week===12)return [];
 const pairs=[['Seated Leg Curl','Lying Leg Curl'],['Lying Leg Curl','Seated Leg Curl'],['Dumbbell Curl','Preacher Curl'],['Preacher Curl','Dumbbell Curl'],['Lat Pulldown','Neutral-Grip Lat Pulldown'],['Dumbbell Curl','Hammer Curl'],['Preacher Curl','Hammer Curl'],['Cable Curl','Hammer Curl']];
 const changes=[];
 for(const [name,alt] of pairs){
  const relationship=sharedCORE.exerciseIntelligence.complementaryVariant(name,alt);
  if(!relationship||!META[alt]||config.excludedExercises?.includes(alt))continue;
  // Keep the previous two-variant curl policy; add neutral-grip work only
  // when at least three curl exposures make a third variant worthwhile.
  if(alt==='Hammer Curl'&&sessions.flatMap(s=>s.exercises).filter(e=>['Dumbbell Curl','Preacher Curl','Cable Curl','Hammer Curl'].includes(e.name)).length<3)continue;
  if(sessions.some(s=>s.exercises.some(e=>e.name===alt)))continue;
  const slots=sessions.flatMap(s=>s.exercises.filter(e=>e.name===name&&!e.compound).map(e=>({s,e})));
  if(slots.length<2)continue;
  const candidate=slots.slice(1).find(({s,e})=>s.id>=start&&s.id!==locked?.id&&!e.protectedPrescription&&!e.equipmentId&&!e.coreDecision&&!(logs||[]).some(l=>!l.skipped&&Number(l.week)<week&&Number(l.day)===s.day&&(l.exercises||[]).some(x=>x.name===name&&x.actual?.length)));
  if(!candidate)continue;
  const {s,e}=candidate;
  // Both alternatives are already supported by the POWER exercise library.
  // Do not carry the old movement's load or performance baseline.
  const replacement=accessoryPrescription({name:alt,sets:e.sets},week,(logs||[]).filter(l=>Number(l.week)<week),config);
  s.exercises[s.exercises.indexOf(e)]={...replacement,variationReason:'Complementary weekly movement; original exercise retained. '+relationship.reason};
  changes.push({day:s.id,from:name,to:alt});
 }
 return changes;
}

function generate(config,logs=[],start=0,old=[],locked=null){const out=[];for(let slot=0;slot<12*config.days;slot++){if(slot<start){const fixed=old.find(x=>x.id===slot);if(fixed)out.push(clone(fixed));continue;}if(locked&&locked.id===slot){out.push(clone(locked));continue;}const week=Math.floor(slot/config.days)+1,day=slot%config.days;const {t,pos}=layout(config,week);let [title,base]=clone(t[day]);base=CORE.experience.select(base,config,week,day,title,logs);let main=[];for(const name of LIFTS){const p=config.lifts[name];if(!p.active||slot<p.added||!pos[name].includes(day))continue;main.push(compoundCarry(CORE.experience.prescribe(liftPrescription(name,p,week,slot,config),config,week),logs,week));const idx=base.findIndex(x=>replacements[name].includes(x.name));if(idx>=0){if(name==='Deadlift'){base[idx].sets=Math.max(1,base[idx].sets-2);}else{base.splice(idx,1);}}}
// When squat and deadlift are present, preserve direct curls, extensions, calves and glute work. Main lifts precede assistance.
main.sort((a,b)=>Number(!!a.secondary)-Number(!!b.secondary));const exs=[...main,...CORE.order(base,main,week).map(x=>accessoryPrescription(x,week,logs,config))];out.push({id:slot,week,day:day+1,title,phase:globalPhase(week),exercises:exs});}for(let w=1;w<=12;w++){const sessions=out.filter(s=>s.week===w);optimiseWeek(sessions,config,start,locked);CORE.stimulusFatigue.apply(sessions,config,logs,start,locked);let correction=null;
 if(config.coreOptimisation==='0.5.0'&&sharedCORE.optimisation&&w!==12){
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  correction=sharedCORE.optimisation.optimisePowerWeek(sessions,{role,cap:sessionCap(config.days,config),goal:config.goal,priority:config.corePolicyVersion==='1.0'?config.musclePriority:null,experience:levelKey(config.experience),week:w,start,lockedId:locked?.id,logs,lifts:config.lifts,trainingDays:plannedOffsets(config.days).map(i=>days[i]),allowedNames:Object.keys(META),prescribe:(ex,week,history)=>accessoryPrescription({name:ex.name,sets:ex.sets},week,history,config)});
  if(!correction.skipped)for(const session of sessions)if(session.id>=start&&session.id!==locked?.id){const changed=correction.sessions.find(x=>x.id===session.id);if(changed)session.exercises=changed.exercises;}
 }
 const variations=complementaryVariation(sessions,config,logs,start,locked,w);
 const phase=phaseAdjustment(sessions,config,logs,start,locked,w);
 const outcomes=decisionOutcomes(logs,w);
 const audit=sharedWeekAudit(sessions,config,w);for(const session of sessions)if(session.id>=start&&session.id!==locked?.id)session.sharedCore={version:sharedCORE.VERSION,warnings:audit.warnings.map(x=>x.message),scheduleKnown:audit.scheduleKnown,phaseAdjustment:phase,variationChanges:variations.filter(x=>x.day===session.id),decisionFeedback:{observations:outcomes.observations,outcomes:outcomes.outcomes.slice(-10),causal:false},...(correction&&!correction.skipped?{optimisation:{version:sharedCORE.optimisation.VERSION,before:correction.before,after:correction.after,changes:correction.changes.filter(x=>x.day===session.id),remaining:correction.remaining.map(x=>({code:x.code,muscle:x.muscle,day:x.day,exercises:x.exercises,evidence:x.evidence})),responseObservations:correction.response.observations}}:{})};}return out;}
function coverage(week,plan=[]){const c={};for(const s of plan.filter(x=>x.week===week)){for(const x of s.exercises){const m=META[x.name];if(!m)continue;c[m.m]=(c[m.m]||0)+x.sets;}}return c;}
function validatePlan(plan,config,start){const problems=[];if(plan.length!==12*config.days)problems.push('Session count mismatch');for(const s of plan.filter(x=>x.id>=start)){if(!s.exercises.length)problems.push('Empty session');if(s.exercises.some(x=>x.compound&&!config.lifts[x.name].active))problems.push('Inactive lift in future plan');if(s.exercises.some((x,i)=>i>0&&role(x.name).tier<role(s.exercises[i-1].name).tier))problems.push(`Week ${s.week} day ${s.day}: exercise order`);if(s.exercises.reduce((a,x)=>a+x.sets,0)>sessionCap(config.days,config))problems.push(`Week ${s.week} day ${s.day}: session workload`);}for(let w=Math.ceil(start/config.days)+1;w<=12;w++){const c=coverage(w,plan);for(const m of ['Chest','Back','Quads','Hamstrings','Glutes','Shoulders','Biceps','Triceps','Calves','Core'])if(!c[m])problems.push(`Week ${w}: missing ${m} exposure`);const a=programmeAudit(plan.filter(s=>s.week===w));for(const m of ['Side delts','Rear delts'])if(!a.direct[m])problems.push(`Week ${w}: missing direct ${m} exposure`);}return [...new Set(problems)];}
function hasRpe(a){return a.rpe!==null&&a.rpe!==undefined&&a.rpe!==''&&Number.isFinite(Number(a.rpe))&&Number(a.rpe)>=6&&Number(a.rpe)<=10;}
function validActual(a){return Number(a.weight)>0&&Number(a.reps)>=1&&Number.isInteger(Number(a.reps))&&Number(a.weight)<=1000&&Number(a.reps)<=100;}
root.SXPowerProgramme=Object.freeze({LIFTS,META,E,U1,U2,L1,L2,PUSH,PUSH2,PULL,PULL2,clone,round,floor,epley,f,makeConfig,defaultTemplates,defaultPositions,splitNames,splitOptions,preferredSplit,supportedSplit,splitAt,plannedOffsets,suggestedDay,pushPullLayout,legacyLayout,baseLayout,layout,scoreCandidate,chooseProgramme,previousExercise,ROLE,role,EXPERIENCE,levelKey,levelProfile,sessionCap,levelExercises,exposure,optimiseWeek,programmeAudit,COREExperience,COREIndividualResponse,COREStimulusFatigue,CORE,sharedName,sharedHistory,sharedWeekAudit,reviewProgrammeBlock,decisionOutcomes,phaseAdjustment,complementaryVariation,loadEvidence,compoundCarry,replacements,globalPhase,liftPrescription,accessoryPrescription,generate,coverage,validatePlan,hasRpe,validActual});
})(typeof window!=='undefined'?window:globalThis);
}
