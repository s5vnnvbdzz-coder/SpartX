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
   return lifts.length?{id:c.created,lifts,weeks:c.weeks||{},currentWeek:c.currentWeek||1,logs:x.logs||[],corePolicyVersion:c.corePolicyVersion||null,compoundTransition:c.compoundTransition||null,compoundJoins:c.compoundJoins||{},compoundRejoins:c.compoundRejoins||{},compoundReconfiguration:c.compoundReconfiguration||null}:null;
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
    days:activeCycle(storage)?.id===id&&activeCycle(storage)?.compoundReconfiguration?.version===1&&(!p.scheduleChange||p.scheduleChange.effectiveWeek<activeCycle(storage).compoundReconfiguration.effectiveWeek||Number(p.scheduleChange.revision||0)<Number(activeCycle(storage).compoundReconfiguration.revision||0))?activeCycle(storage).compoundReconfiguration.days:p.scheduleChange?.version===1&&[3,4,5].includes(Number(p.days))?Number(p.days):activeCycle(storage)?.id===id&&activeCycle(storage)?.compoundTransition?.version===1?5:[3,4,5].includes(Number(p.days))?Number(p.days):4,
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
 // Rebalance an active cycle with independent primary week pointers.
 // Derive training-day credits from durable logs and saved sessions.
 function previewCompoundChange(state,chosen,storage=global.localStorage,requestedDays=null){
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
  const weeks=old.lifts.map(l=>weekFor(old,l)),week=pendingSupportDay(old,storage)?.week||Math.min(...weeks),logs=state.logs||[],linked=z=>z.cycleId===c.created||(!z.cycleId&&Date.parse(z.date)>=Date.parse(c.created));
  const added=lifts.filter(l=>!old.lifts.includes(l)),removed=old.lifts.filter(l=>!lifts.includes(l));
  if(added.some(l=>!(Number(state.profile?.max?.[l])>0)))return fail('Enter a valid 1RM for each added compound.');
  const days=requestedDays==null?Math.max(prefs.days,lifts.length):Number(requestedDays);
  if(!DAYS[days]||days<lifts.length)return fail('Choose enough training days for all selected compounds.');
  const joins={...(c.compoundJoins||{})},rejoins={...(c.compoundRejoins||{})},nextWeeks={...c.weeks};
  const exposure=weekDayCredits(old,week,storage);
  const retained=lifts.filter(l=>old.lifts.includes(l));
  let available=Math.max(0,days-exposure.primary.size-exposure.support.size-retained.filter(l=>!exposure.primary.has(l)&&weekFor(old,l)<=week).length);
  for(const l of added){
   const completed=logs.filter(z=>linked(z)&&z.lift===l&&z.setsComplete===true).map(z=>Number(z.week));
   const last=Math.max(0,...completed);
   // A day already performed (even if the lift was retired) consumes a day
   // but does not require a repeat. New work beyond the budget starts next week.
   const consumed=exposure.primary.has(l);
   const entry=Math.min(6,Math.max(week,last+1,consumed||available<=0?week+1:week));
   if(!consumed&&entry===week)available--;
   nextWeeks[l]=entry;
   const returning=last>0||c.compoundReconfiguration?.retired?.includes(l)||c.compoundTransition?.lift===l;
   if(returning){if(entry>last+1)rejoins[l]=[...new Set([...(rejoins[l]||[]),entry])].sort((a,b)=>a-b);}
   else joins[l]=entry;
  }
  const next={...c,exercises:lifts,weeks:nextWeeks,currentWeek:week,compoundJoins:joins,compoundRejoins:rejoins,
   compoundReconfiguration:{version:1,effectiveWeek:week,days,revision:Math.max(Number(c.compoundReconfiguration?.revision)||0,Number(prefs.scheduleChange?.revision)||0)+1,retired:[...new Set([...(c.compoundReconfiguration?.retired||[]),...removed])].filter(l=>!lifts.includes(l)),added,removed}};
  const proposed={...state,cycle:next};
  const scratch={getItem:k=>k===CYCLE_KEY?JSON.stringify(proposed):storage.getItem(k)};
  const layout=schedule(null,scratch);
  if(!layout.valid||layout.slots.length!==days)return fail('Unable to verify revised training schedule.');
  for(const l of lifts){
   const after=P.build(proposed,l,scratch);
   if(!after||old.lifts.includes(l)&&JSON.stringify(P.build(state,l,storage))!==JSON.stringify(after))return fail('Retained primary prescription would change.');
  }
  return {valid:true,week,cycle:next,layout,message:'Rebalance from Week '+week+' · '+days+' training days · '+(added.length?'Add '+added.join(', ')+' · ':'')+(removed.length?'Remove '+removed.join(', ')+' · ':'')+'retained primary progression and completed history unchanged.'};
 }
 // Day-count changes may occur midweek; derive consumed day credits
 // from original training evidence, independently of the revised calendar.
 function previewDayCountChange(days,storage=global.localStorage){
  const c=activeCycle(storage),prefs=c&&read(c.id,storage),fail=message=>({valid:false,message});
  days=Number(days);
  if(!c||!prefs.enabled||!DAYS[days]||days<c.lifts.length||days===prefs.days)return fail('Choose a different day count that accommodates every selected primary lift.');
  let state,all;
  try{state=JSON.parse(storage.getItem(CYCLE_KEY)||'null');all=JSON.parse(storage.getItem(KEY)||'{}');
   if(state?.draft||JSON.parse(storage.getItem('spartx_draft_v1')||'null')?.sessionActive)return fail('Finish the active workout before changing training days.');
  }catch(_){return fail('Unable to verify the saved programme.');}
  const weeks=c.lifts.map(l=>weekFor(c,l)),week=pendingSupportDay(c,storage)?.week||Math.min(...weeks);
  const P=global.SXAscensionPrescription;
  const change={version:1,effectiveWeek:week,previousDays:prefs.days,revision:Math.max(Number(c.compoundReconfiguration?.revision)||0,Number(prefs.scheduleChange?.revision)||0)+1};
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
 function exerciseHistory(name,cycleId,week,storage, equipmentId='',allowTechnique=false,includeCurrentWeek=false){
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
     if(cycleId&&link?.cycleId===cycleId&&(Number(link.week)>week||(!includeCurrentWeek&&Number(link.week)===week)))continue;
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
  const history=exerciseHistory(ex.name,cycleId,week,storage,String(ex.equipmentId||rule?.equipmentId||''),false,true);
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
  const down=reason=>!ex.tmPercent&&!ex.weakPointTechnique&&!ex.deloadSupport?out(base,min,reason+' Hold the reference load; athlete reviews effort, technique and recovery before the next set.'):Number.isFinite(previousLoad)&&previousLoad>0&&previousLoad>=base*.8?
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
  if(!c?.lifts?.includes('Overhead Press')||link?.cycleId!==c.id||link?.lift!=='Overhead Press'||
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
  const replan=replanEvidence(c,prefs,week,storage);
  for(const rule of COVERAGE_RULES.filter(r=>c.lifts.includes(r.lift))){
   const projected=replan?[...slots.map((slot,i)=>({...slot,exercises:replan.remaining(slot,i)})),{lift:null,exercises:replan.actual}]:slots;
   const check=coverageAudit(projected,c.lifts,week).checks.find(x=>x.key===rule.key);
   if(!check||check.status!=='gap')continue;
   const host=slots.find((slot,i)=>slot.lift===rule.lift&&!replan?.complete(slot,i));
   if(!host)continue;
   const region=['Back Squat','Deadlift'].includes(rule.lift)?'lower':'upper';
   const cautious=limited||fatigue[region]||week>=4;
   const replaced=host.exercises.find(e=>e.weakPointTechnique);
   const approved=global.SXAscensionCycleIntelligence?.adjustment?.(c.id,rule.name,storage)||0;
   const target=cautious||approved<0||rule.key==='chest-adduction'?2:3;
   const existing=slots.flatMap((slot,i)=>replan?.complete(slot,i)?[]:slot.exercises).find(e=>!e.weakPointTechnique&&rule.match.test(norm(e.name)));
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
 // For a reconfigured training week, combine actual logged work with
 // unperformed prescriptions instead of pretending the whole week is new.
 function replanEvidence(c,prefs,week,storage){
  const effective=Math.max(Number(c.compoundReconfiguration?.effectiveWeek)||0,Number(prefs.scheduleChange?.effectiveWeek)||0);
  if(!effective||week!==effective)return null;
  const credits=weekDayCredits(c,week,storage),covered=supportCredits(c,prefs,week,storage),days=transitionDays(c,prefs);
  const actual=[],actualBySlot=new Map();
  const linked=l=>l?.cycleId===c.id&&Number(l.week)===week;
  const valid=s=>s?.done===true&&!/^(?:w\\d*|warm.?up(?: set)?|cardio)$/i.test(String(s.type||''))&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number(s.reps)>0;
  try{
   for(const session of JSON.parse(storage.getItem('spartx_db')||'{}').sessions||[]){
    const exercises=session.exercises||[],keys=new Set();
    for(const ex of exercises){
     for(const l of [ex.ascensionLink,ex.sxPrimarySubstitution,ex.sxStrengthSizeCompanion])if(linked(l)&&LIFTS.includes(l.lift))keys.add(l.lift);
     if(linked(ex.sxPowerbuildingSupport))keys.add('support:'+ex.sxPowerbuildingSupport.day);
    }
    if(!keys.size)continue;
    for(const ex of exercises){
     const ls=[ex.ascensionLink,ex.sxPrimarySubstitution,ex.sxStrengthSizeCompanion,ex.sxPowerbuildingSupport].filter(Boolean);
     if(ls.length&&!ls.some(linked))continue;
     const n=(ex.sets||[]).filter(valid).length;if(!n)continue;
     const e={name:ex.name,sets:n,weakPointTechnique:!!(ex.sxStrengthSizeCompanion?.weakPointTechnique||ex.sxPowerbuildingSupport?.weakPointTechnique),deloadSupport:!!(ex.sxStrengthSizeCompanion?.deloadSupport||ex.sxPowerbuildingSupport?.deloadSupport)};
     actual.push(e);
     const primary=ls.find(l=>linked(l)&&LIFTS.includes(l.lift)),support=ex.sxPowerbuildingSupport;
     const key=primary?.lift||(linked(support)?'support:'+support.day:keys.size===1?[...keys][0]:null);
     if(key)actualBySlot.set(key,[...(actualBySlot.get(key)||[]),e]);
    }
   }
  }catch(_){}
  const key=(slot,i)=>slot.lift||'support:'+days[i];
  const complete=(slot,i)=>slot.lift?weekFor(c,slot.lift)>week||((c.logs||[]).some(z=>z.lift===slot.lift&&Number(z.week)===week&&z.setsComplete===true&&(z.cycleId?z.cycleId===c.id:Date.parse(z.date)>=Date.parse(c.id)))):covered.has(days[i])||credits.completedSupport.has(days[i]);
  const remaining=(slot,i)=>{
   if(complete(slot,i))return [];
   const logged=actualBySlot.get(key(slot,i))||[];
   return slot.exercises.map(e=>({...e,sets:Math.max(0,e.sets-logged.filter(x=>norm(x.name)===norm(e.name)).reduce((n,x)=>n+x.sets,0))})).filter(e=>e.sets>0);
  };
  return {actual,actualBySlot,complete,remaining,key};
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
  if(!V||!primary||w<1||w>=6)return sequenceTechnical(protectTransitionRecovery(fiveDayCoverage(repairMuscularCoverage(slots,c,prefs,w,storage),c,prefs,w,storage),c,prefs,w,storage));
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
  const replan=context?null:replanEvidence(c,prefs,w,storage);
  const exposure=()=>{
   const projected=slots.map((slot,i)=>{
    const mainCount=context?.primaryCounts?.[slot.lift]??(c.compoundTransition?.version===1&&slot.lift===c.compoundTransition.lift&&w>=c.compoundTransition.startWeek?3:count);
    const already=replan?.actualBySlot.get(replan.key(slot,i))||[];
    const primaryRemaining=slot.lift?(replan?.complete(slot,i)?(already.some(e=>norm(e.name)===norm(slot.lift))?0:mainCount):Math.max(0,mainCount-already.filter(e=>norm(e.name)===norm(slot.lift)).reduce((n,e)=>n+e.sets,0))):0;
    return {exercises:[...(primaryRemaining?[{name:slot.lift,sets:primaryRemaining}]:[]),...(replan?replan.remaining(slot,i):slot.exercises)]};
   });
   if(replan?.actual.length)projected.push({exercises:replan.actual});
   return V.countExposure(projected);
  };
  for(const {slot,e,info} of entries){
   if(!info||protectedSet(e,slot)||replan?.complete(slot,slots.indexOf(slot)))continue;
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
   if(replan&&effective>band.max&&e.sets>2&&e.cost<2){
    e.sets=2;e.methodologyDecision={status:'replan',sets:2,delta:2-baseline,reason:'Actual completed work plus remaining planned exposure exceeds the weekly starting range; cap nontechnical assistance at two sets.'};
   }else if(c.corePolicyVersion==='1.0'){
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
  return sequenceTechnical(protectTransitionRecovery(fiveDayCoverage(repairMuscularCoverage(slots,c,prefs,w,storage),c,prefs,w,storage),c,prefs,w,storage));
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
    return new RegExp('^(?:(?:Upper|Lower|Balanced|Adaptive) Assistance|Secondary Squat & Bench|Secondary Bench & Assistance|Secondary Squat & Assistance)\\s*-\\s*Week\\s+'+week+'$','i').test(name);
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
 // Count original training identities rather than today's calendar labels.
 // Partial saved work consumes recovery capacity; a retained primary still
 // needs its outstanding prescribed work, not a fabricated completion.
 function weekDayCredits(c,week,storage=global.localStorage){
  const primary=new Set(),support=new Set(),completedSupport=new Set(),start=Date.parse(c.id);
  const belongs=link=>link?.cycleId===c.id&&Number(link.week)===week;
  const working=s=>s?.done===true&&!/^(?:w\\d*|warm.?up(?: set)?|cardio)$/i.test(String(s.type||''))&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number(s.reps)>0;
  for(const log of c.logs||[])if(Number(log.week)===week&&LIFTS.includes(log.lift)&&(log.cycleId?log.cycleId===c.id:Date.parse(log.date)>=start)&&(log.setsComplete===true||(log.sets||[]).some(working)))primary.add(log.lift);
  try{
   const sessions=JSON.parse(storage.getItem('spartx_db')||'{}').sessions||[];
   for(const session of sessions)for(const ex of session.exercises||[]){
    if(!(ex.sets||[]).some(working))continue;
    for(const link of [ex.ascensionLink,ex.sxPrimarySubstitution,ex.sxStrengthSizeCompanion])if(belongs(link)&&LIFTS.includes(link.lift))primary.add(link.lift);
    const link=ex.sxPowerbuildingSupport;
    if(belongs(link)&&link.day)support.add(String(link.day).toUpperCase());
   }
   for(const day of support)if(completedSupportDay(c,day,week,[],storage))completedSupport.add(day);
   const confirmed=JSON.parse(storage.getItem(SUPPORT_CONFIRM_KEY)||'{}');
   for(const [key,id] of Object.entries(confirmed))if(key.startsWith(c.id+'|'+week+'|')&&sessions.some(s=>String(s.id)===String(id)&&(s.exercises||[]).some(e=>(e.sets||[]).some(working)))){
    const day=key.split('|').at(-1);support.add(day);completedSupport.add(day);
   }
  }catch(_){}
  return {primary,support,completedSupport};
 }
 function supportCredits(c,prefs,week,storage){
  const slots=transitionDays(c,prefs).slice(c.lifts.length),covered=new Set();
  const changed=(c.compoundReconfiguration?.version===1&&week>=c.compoundReconfiguration.effectiveWeek)||(prefs.scheduleChange?.version===1&&week>=prefs.scheduleChange.effectiveWeek);
  if(!changed)return covered;
  const actual=weekDayCredits(c,week,storage);
  // Keep same-day completed records first; map other historical days into
  // remaining support slots. A retired main day cannot be scheduled twice.
  for(const day of slots)if(actual.completedSupport.has(day))covered.add(day);
  // A finalized partial session on a matching day stays resumable; a
  // moved partial day still consumes a training day and recovery capacity.
  const displaced=[...actual.support].filter(day=>!slots.includes(day)).length;
  const retired=[...actual.primary].filter(l=>!c.lifts.includes(l)).length;
  let remaining=displaced+retired;
  for(const day of slots)if(remaining>0&&!covered.has(day)&&!actual.support.has(day)){covered.add(day);remaining--;}
  return covered;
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
   if(c.lifts.every(lift=>Math.max(Number(c.compoundJoins?.[lift])||1,...(c.compoundRejoins?.[lift]||[]).filter(w=>w<=week+1))>week||substitutes.some(d=>d.lift===lift&&d.week===week)||logs.some(log=>
    log?.lift===lift&&Number(log.week)===week&&log.setsComplete===true&&
    (log.cycleId?log.cycleId===c.id:
     Number.isFinite(Date.parse(log.date))&&Date.parse(log.date)>=start)))){
    completedWeek=week;break;
   }
  }
  if(!completedWeek||c.lifts.some(lift=>weekFor(c,lift)<=completedWeek))return null;
  const credits=supportCredits(c,prefs,completedWeek,storage);
  for(let index=c.lifts.length;index<days.length;index++){
   const day=days[index];if(credits.has(day))continue;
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
  const credits=supportCredits(c,prefs,week,storage);
  const slots=transitionDays(c,prefs).map((day,index)=>{
   const lift=c.lifts[index];
   if(lift)return {day,kind:'ascension',lift,week:weekFor(c,lift),
    title:lift+' · AscensionX · Week '+weekFor(c,lift),exercises:plan(lift,weekFor(c,lift),{},storage)};
   return {day,kind:'support',title:supportTitle(c,prefs,index,week,storage),
    completed:credits.has(day)||completedSupportDay(c,day,week,supportExercises(c,prefs,index,week,storage),storage),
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
  const slot=layout.slots.find(x=>x.kind==='support'&&!x.completed&&x.week<6&&x.exercises?.length&&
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
 let draft=DEFAULT_DRAFT(),pendingDays=null;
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
  pendingDays=null;
  if(!activeCycle())draft=DEFAULT_DRAFT();
  refreshEditor();
 }
 function discardDraft(){
  pendingDays=null;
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
   const previewDays=Math.max(requiredDays,pendingDays??(addingOHP?5:pref.days));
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
   const transition=addingOHP&&previewDays===5?previewAddOHP(JSON.parse(global.localStorage.getItem(CYCLE_KEY)||'null'),global.localStorage):null;
   const same=current&&selected.join('|')===current.lifts.join('|')&&!incompatible;
   const change=current&&!same&&selected.length&&selected.join('|')!==current.lifts.join('|')?previewCompoundChange(JSON.parse(global.localStorage.getItem(CYCLE_KEY)||'null'),selected,global.localStorage,previewDays):null;
   const built=transition?.valid?transition.layout:change?(change.valid?change.layout:change):same?schedule(current):previewSchedule(selected,previewSettings,null);
   if(!built.valid){
    const error=document.createElement('p');
    error.textContent=built.message;preview.appendChild(error);return;
   }
   for(const slot of built.slots){
    const box=document.createElement('div');
    box.className='sx-adaptive-preview-day';
    const heading=document.createElement('strong');
    heading.textContent=slot.title+(slot.completed?' · Already trained':'');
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
   if(current&&id==='sxAscAdaptiveDays'&&selectedDraftLifts().join('|')!==current.lifts.join('|')){pendingDays=update.days;render();return;}
   if(current&&id==='sxAscAdaptiveDays')pendingDays=null;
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
 global.SXAscensionAdaptive=Object.freeze({KEY,previewAddOHP,previewCompoundChange,previewDayCountChange,applyDayCountChange,weekDayCredits,primarySubstitute,LIB,FOURTH,FOCUS_LIFTS,SUPPORT_ROLES,activeCycle,read,enabled,save,plan,previewSchedule,schedule,pendingSupportDay,selectableSupportDay,supportCandidates,confirmSavedSupport,recommend,equipmentRules,setEquipment,formatPrescription,supportLoad,supportTrainingMax,techniqueLoad,substitutePrescription,prescribeSubstitution,weeklyVolumePlan,coverageAudit,architectureReport,rankArchitectureCandidates,sequenceArchitecture,auditArchitecture,architectureFamily,coreSupportPlan,methodologyDose,previewOptimisation,beginEditor,discardDraft,commitDraft,previewEnabled,refreshEditor,selectedDays:()=>Number(global.document?.getElementById('sxAscAdaptiveDays')?.value)||null});
 if(global.document?.readyState==='loading')global.document.addEventListener('DOMContentLoaded',mountEditor,{once:true});
 else mountEditor();
})(typeof window!=='undefined'?window:globalThis);
