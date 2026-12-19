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
'Leg Press':{m:'Quads',s:['Glutes']},'Leg Extension':{m:'Quads',s:[]},'Seated Leg Curl':{m:'Hamstrings',s:[]},'Lying Leg Curl':{m:'Hamstrings',s:[]},'Hip Thrust':{m:'Glutes',s:['Hamstrings']},'Calf Raise':{m:'Calves',s:[]},'Cable Crunch':{m:'Core',s:[]},'Chest-Supported Row':{m:'Back',s:['Biceps']},'Lat Pulldown':{m:'Back',s:['Biceps']},'Machine Chest Press':{m:'Chest',s:['Triceps','Shoulders']},'Incline Dumbbell Press':{m:'Chest',s:['Triceps','Shoulders']},'Machine Chest Fly':{m:'Chest',s:[]},'Machine Shoulder Press':{m:'Shoulders',s:['Triceps']},'Lateral Raise':{m:'Shoulders',s:[]},'Reverse Pec Deck':{m:'Shoulders',s:['Back']},'Triceps Pushdown':{m:'Triceps',s:[]},'Overhead Triceps Extension':{m:'Triceps',s:[]},'Dumbbell Curl':{m:'Biceps',s:[]},'Preacher Curl':{m:'Biceps',s:[]},'Back Extension':{m:'Posterior chain',s:['Glutes','Hamstrings']},'Dumbbell Shoulder Press':{m:'Shoulders',s:['Triceps']},'Cable Lateral Raise':{m:'Shoulders',s:[]},'Cable Curl':{m:'Biceps',s:[]},'Hammer Curl':{m:'Biceps',s:[]},'Iso-Lateral Pulldown':{m:'Back',s:['Biceps']},'Neutral-Grip Lat Pulldown':{m:'Back',s:['Biceps']},'Single-Arm Dumbbell Row':{m:'Back',s:['Biceps']}};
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
function calendarOffsets(config){const d=config.trainingDays,all=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];return Array.isArray(d)&&d.length===config.days&&new Set(d).size===d.length&&d.every(x=>all.includes(x))?d.map(x=>all.indexOf(x)).sort((a,b)=>a-b):plannedOffsets(config.days);}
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
 const offsets=config.movementPolicy===1?calendarOffsets(config):plannedOffsets(days),distance=(a,b)=>{const n=Math.abs(offsets[a]-offsets[b]);return Math.min(n,7-n);};
 const apart=(slots,from)=>slots.slice().sort((a,b)=>distance(b,from)-distance(a,from)||b-a)[0];
 if(split==='full'){
  for(let d=0;d<days;d++){const highFrequency=config.movementPolicy===1&&days>=4;
   const varied=[
    ['Leg Press','Seated Leg Curl','Machine Chest Press','Chest-Supported Row','Lateral Raise','Triceps Pushdown','Calf Raise','Cable Crunch'],
    ['Hip Thrust','Leg Extension','Incline Dumbbell Press','Lat Pulldown','Reverse Pec Deck','Dumbbell Curl','Machine Shoulder Press','Calf Raise'],
    ['Leg Press','Lying Leg Curl','Machine Chest Press','Chest-Supported Row','Lateral Raise','Preacher Curl','Overhead Triceps Extension','Cable Crunch'],
    ['Hip Thrust','Leg Extension','Machine Chest Fly','Lat Pulldown','Machine Shoulder Press','Reverse Pec Deck','Hammer Curl','Calf Raise']
   ];
   const names=highFrequency?varied[((week-1)*days+d)%4]:FULL_VARIANTS[d%3];const base=names.map((n,i)=>E(n,days>=5&&i>=5?1:days>=5&&n==='Hip Thrust'?1:2));t.push(['Full Body '+String.fromCharCode(65+d),base]);}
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
 const out=baseLayout(config,week),{t,pos}=out,days=config.days,offset=config.movementPolicy===1?calendarOffsets(config):plannedOffsets(days);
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
 const level=levelKey(cfg.experience),begin=Math.max(1,Math.ceil(start/cfg.days)+1),offset=cfg.movementPolicy===1?calendarOffsets(cfg):plannedOffsets(cfg.days);let score=0;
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
   if(cfg.movementPolicy===1){
    const normalized=upcoming.map(s=>({exercises:s.exercises.map(e=>({...e,name:sharedName(e.name)}))}));
    const spaced=upcoming.map(s=>(s.week-1)*7+offset[s.day-1]);
    const movement=sharedCORE.movementDistribution(normalized,spaced);
    // With no selected calendar, also evaluate consecutive-day stress so the
    // candidate does not rely entirely on a hypothetical rest-day pattern.
    const conservative=cfg.trainingDays?.length===cfg.days?movement:sharedCORE.movementDistribution(normalized,upcoming.map(s=>(s.week-1)*7+s.day-1));
    score+=Math.max(movement.penalty,conservative.penalty)*2.5;
   }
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
 'Lateral Raise':{tier:2,m:'Side delts',secondary:{}},'Reverse Pec Deck':{tier:2,m:'Rear delts',secondary:{}},'Leg Extension':{tier:2,m:'Quads',secondary:{}},'Seated Leg Curl':{tier:2,m:'Hamstrings',secondary:{}},'Lying Leg Curl':{tier:2,m:'Hamstrings',secondary:{}},'Machine Chest Fly':{tier:2,m:'Chest',secondary:{}},'Triceps Pushdown':{tier:3,m:'Triceps',secondary:{}},'Overhead Triceps Extension':{tier:3,m:'Triceps',secondary:{}},'Dumbbell Curl':{tier:3,m:'Biceps',secondary:{}},'Preacher Curl':{tier:3,m:'Biceps',secondary:{}},'Calf Raise':{tier:3,m:'Calves',secondary:{}},'Cable Crunch':{tier:3,m:'Core',secondary:{}},'Dumbbell Shoulder Press':{tier:1,m:'Front delts',secondary:{Triceps:.5,'Side delts':.25}},'Cable Lateral Raise':{tier:2,m:'Side delts',secondary:{}},'Cable Curl':{tier:3,m:'Biceps',secondary:{}},'Hammer Curl':{tier:3,m:'Biceps',secondary:{}},'Iso-Lateral Pulldown':{tier:1,m:'Back',secondary:{Biceps:.5}},'Neutral-Grip Lat Pulldown':{tier:1,m:'Back',secondary:{Biceps:.5}},'Single-Arm Dumbbell Row':{tier:1,m:'Back',secondary:{Biceps:.5,'Rear delts':.5}}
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
function sharedWeekAudit(sessions,config,week){const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];const trainingDays=(config.movementPolicy===1?calendarOffsets(config):plannedOffsets(config.days)).map(i=>days[i]);return sharedCORE.auditWeek(sessions.map(s=>({name:s.title,exercises:s.exercises.map(e=>({name:sharedName(e.name),sets:e.sets,targetRpe:e.targetRpe,role:e.compound?(e.secondary?'secondary':'primary'):'assistance'}))})),{goal:config.coreOptimisation==='0.5.0'?config.goal||'powerbuilding':'powerbuilding',experience:levelKey(config.experience)==='experienced'?'intermediate':levelKey(config.experience),recovery:week===12,trainingDays});}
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
function accessoryPrescription(ex,week,logs,config=makeConfig()){const sets=week===12?Math.min(2,ex.sets):ex.sets;const isolation=role(ex.name).tier>=2;const level=levelProfile(config),stage=week<=4?0:week<=8?1:2,successorCaution=config.movementPolicy===1&&week<=2&&(config.successor?.responses||[]).some(r=>r.goal===config.goal&&r.role==='assistance'&&r.status==='repeated-difficulty'&&sharedName(ex.name)===sharedName(r.name)&&r.equipment),effort=week===12?6:Math.max(6,level.assistRpe[stage]-(successorCaution?.5:0));const specialised=isolation&&['experienced','advanced'].includes(levelKey(config.experience))&&['Side delts','Rear delts','Calves'].includes(role(ex.name).m);const min=specialised?12:isolation?10:8,max=specialised?20:isolation?15:12;let weight=null,targetReps=min,adaptiveReason=successorCaution?'Prior-cycle repeated difficulty: conservative initial effort, calibrate on current equipment.':'';const prior=previousExercise(logs,ex.name,false);if(prior){const prev=prior.e,a=prev.actual.filter(validActual),ev=loadEvidence(prev),last=a.at(-1);weight=ev?.achieved??(prev.weight>0?prev.weight:(a.find(v=>v.reps>=min&&(!hasRpe(v)||v.rpe<=9))?.weight??null));const atLoad=a.filter(v=>v.weight===weight&&hasRpe(v));const previousGoal=prev.targetReps??parseInt(prev.reps,10);targetReps=Math.max(min,Math.min(max,previousGoal));if(week!==12&&atLoad.length&&a.length>=prev.sets&&atLoad.length===a.length&&atLoad.every(v=>v.reps>=targetReps&&v.rpe<=effort)){if(targetReps<max){targetReps=Math.min(max,Math.max(targetReps+1,Math.min(...atLoad.map(v=>v.reps))));adaptiveReason='Progress repetitions';}else if(atLoad.every(v=>v.rpe<=effort)){adaptiveReason='Use next available equipment increment if appropriate';}}if(week===12){targetReps=min;if(weight)weight=Number((weight*.85).toFixed(1));}}if(week!==12){const advice=sharedCORE.recommendAssistance({name:sharedName(ex.name),equipmentId:ex.equipmentId||'',sets,min,max,targetRpe:effort},sharedHistory(logs),{effortWeek:week<=4?Math.min(3,week):week<=8?4:5});if(advice.evidence||Number(advice.suggestedKg)>0){weight=Number(advice.suggestedKg)>0?Number(advice.suggestedKg):null;targetReps=Math.max(min,Math.min(max,Number(advice.targetReps)||min));adaptiveReason=advice.reason||'CORE native load prescription';}}return {...ex,sets,reps:`${min}–${max}`,targetReps,targetRpe:effort,weight,adaptiveReason,compound:false,phase:'Hypertrophy',experience:levelKey(config.experience)};}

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
 const pairs=[['Seated Leg Curl','Lying Leg Curl'],['Lying Leg Curl','Seated Leg Curl'],['Dumbbell Curl','Preacher Curl'],['Preacher Curl','Dumbbell Curl'],['Lat Pulldown','Iso-Lateral Pulldown'],['Neutral-Grip Lat Pulldown','Iso-Lateral Pulldown'],['Lat Pulldown','Neutral-Grip Lat Pulldown'],['Dumbbell Curl','Hammer Curl'],['Preacher Curl','Hammer Curl'],['Cable Curl','Hammer Curl']];
 const changes=[];
 // Assess diversity before this pass. Adding a preacher curl must not
 // immediately justify a second curl substitution in the same week.
 const initialCurls=sessions.flatMap(s=>s.exercises).filter(e=>['Dumbbell Curl','Preacher Curl','Cable Curl','Hammer Curl'].includes(e.name));
 const curlVariants=new Set(initialCurls.map(e=>e.name));
 for(const [name,alt] of pairs){
  if(alt==='Iso-Lateral Pulldown'&&!(logs||[]).some(l=>!l.skipped&&Number(l.week)<week&&(l.exercises||[]).some(x=>x.name===alt&&x.actual?.length)))continue;
  const relationship=sharedCORE.exerciseIntelligence.complementaryVariant(name,alt);
  if(!relationship||!META[alt]||config.excludedExercises?.includes(alt))continue;
  // A third curl variation is eligible only when at least three curl
  // exposures and two distinct original variants already exist. One pass
  // cannot bootstrap its own justification for additional changes.
  if(alt==='Hammer Curl'&&(initialCurls.length<3||curlVariants.size<2))continue;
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

function generate(config,logs=[],start=0,old=[],locked=null){const out=[];for(let slot=0;slot<12*config.days;slot++){if(slot<start){const fixed=old.find(x=>x.id===slot);if(fixed)out.push(clone(fixed));continue;}if(locked&&locked.id===slot){out.push(clone(locked));continue;}const week=Math.floor(slot/config.days)+1,day=slot%config.days;const {t,pos}=layout(config,week);let [title,base]=clone(t[day]);base=CORE.experience.select(base,config,week,day,title,logs);
 if(config.movementPolicy===1){
  const excluded=new Set(config.excludedExercises||[]),preferred=config.preferredExercises||[];
  base=base.filter(x=>!excluded.has(x.name)).map(x=>{
   const from=sharedCORE.profile(sharedName(x.name));
   const replacement=preferred.find(n=>META[n]&&!excluded.has(n)&&!base.some(z=>z.name===n)&&role(n).m===role(x.name).m&&role(n).tier===role(x.name).tier&&sharedCORE.profile(sharedName(n))?.pattern===from?.pattern);
   return replacement?{...x,name:replacement}:x;
  }).filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i);
 }
 let main=[];for(const name of LIFTS){const p=config.lifts[name];if(!p.active||slot<p.added||!pos[name].includes(day))continue;main.push(compoundCarry(CORE.experience.prescribe(liftPrescription(name,p,week,slot,config),config,week),logs,week));const idx=base.findIndex(x=>replacements[name].includes(x.name));if(idx>=0){if(name==='Deadlift'){base[idx].sets=Math.max(1,base[idx].sets-2);}else{base.splice(idx,1);}}}
// When squat and deadlift are present, preserve direct curls, extensions, calves and glute work. Main lifts precede assistance.
main.sort((a,b)=>Number(!!a.secondary)-Number(!!b.secondary));const exs=[...main,...CORE.order(base,main,week).map(x=>accessoryPrescription(x,week,logs,config))];out.push({id:slot,week,day:day+1,title,phase:globalPhase(week),exercises:exs});}for(let w=1;w<=12;w++){const sessions=out.filter(s=>s.week===w);optimiseWeek(sessions,config,start,locked);CORE.stimulusFatigue.apply(sessions,config,logs,start,locked);let correction=null;
 if(config.coreOptimisation==='0.5.0'&&sharedCORE.optimisation&&w!==12){
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  correction=sharedCORE.optimisation.optimisePowerWeek(sessions,{role,cap:sessionCap(config.days,config),goal:config.goal,priority:config.corePolicyVersion==='1.0'?config.musclePriority:null,experience:levelKey(config.experience),week:w,start,lockedId:locked?.id,logs,lifts:config.lifts,trainingDays:(config.movementPolicy===1?calendarOffsets(config):plannedOffsets(config.days)).map(i=>days[i]),allowedNames:Object.keys(META).filter(n=>!config.excludedExercises?.includes(n)),prescribe:(ex,week,history)=>accessoryPrescription({name:ex.name,sets:ex.sets},week,history,config)});
  if(!correction.skipped)for(const session of sessions)if(session.id>=start&&session.id!==locked?.id){const changed=correction.sessions.find(x=>x.id===session.id);if(changed)session.exercises=changed.exercises;}
 }
 const variations=complementaryVariation(sessions,config,logs,start,locked,w);
 let distribution=null;
 if(config.movementPolicy===1&&w!==12){
  // Keep already observed slots stable and never touch past or locked work.
  distribution=sharedCORE.redistributeMovement(sessions,{offsets:calendarOffsets(config),locked:d=>d.id<start||d.id===locked?.id,sameTier:(a,b)=>role(a.name).tier===role(b.name).tier,protect:(d,e)=>logs.some(l=>!l.skipped&&l.week<w&&Number(l.day)===d.day&&(l.exercises||[]).some(x=>x.name===e.name&&x.actual?.length))});
  for(const d of sessions)if(d.id>=start&&d.id!==locked?.id){const copy=distribution.sessions.find(x=>x.id===d.id);if(copy)d.exercises=copy.exercises;}
 }

 const phase=phaseAdjustment(sessions,config,logs,start,locked,w);
 const outcomes=decisionOutcomes(logs,w);
 const audit=sharedWeekAudit(sessions,config,w);for(const session of sessions)if(session.id>=start&&session.id!==locked?.id)session.sharedCore={version:sharedCORE.VERSION,warnings:audit.warnings.map(x=>x.message),scheduleKnown:audit.scheduleKnown,phaseAdjustment:phase,variationChanges:variations.filter(x=>x.day===session.id),...(distribution?{movementDistribution:{before:distribution.before,after:distribution.after,changes:distribution.changes.filter(x=>x.fromDay===session.id||x.toDay===session.id),heuristic:true}}:{}),decisionFeedback:{observations:outcomes.observations,outcomes:outcomes.outcomes.slice(-10),causal:false},...(correction&&!correction.skipped?{optimisation:{version:sharedCORE.optimisation.VERSION,before:correction.before,after:correction.after,changes:correction.changes.filter(x=>x.day===session.id),remaining:correction.remaining.map(x=>({code:x.code,muscle:x.muscle,day:x.day,exercises:x.exercises,evidence:x.evidence})),responseObservations:correction.response.observations}}:{})};}return out;}
function coverage(week,plan=[]){const c={};for(const s of plan.filter(x=>x.week===week)){for(const x of s.exercises){const m=META[x.name];if(!m)continue;c[m.m]=(c[m.m]||0)+x.sets;}}return c;}
function validatePlan(plan,config,start){const problems=[];if(plan.length!==12*config.days)problems.push('Session count mismatch');for(const s of plan.filter(x=>x.id>=start)){if(!s.exercises.length)problems.push('Empty session');if(s.exercises.some(x=>x.compound&&!config.lifts[x.name].active))problems.push('Inactive lift in future plan');if(s.exercises.some((x,i)=>i>0&&role(x.name).tier<role(s.exercises[i-1].name).tier))problems.push(`Week ${s.week} day ${s.day}: exercise order`);if(s.exercises.reduce((a,x)=>a+x.sets,0)>sessionCap(config.days,config))problems.push(`Week ${s.week} day ${s.day}: session workload`);}for(let w=Math.ceil(start/config.days)+1;w<=12;w++){const c=coverage(w,plan);for(const m of ['Chest','Back','Quads','Hamstrings','Glutes','Shoulders','Biceps','Triceps','Calves','Core'])if(!c[m])problems.push(`Week ${w}: missing ${m} exposure`);const a=programmeAudit(plan.filter(s=>s.week===w));for(const m of ['Side delts','Rear delts'])if(!a.direct[m])problems.push(`Week ${w}: missing direct ${m} exposure`);}return [...new Set(problems)];}
function hasRpe(a){return a.rpe!==null&&a.rpe!==undefined&&a.rpe!==''&&Number.isFinite(Number(a.rpe))&&Number(a.rpe)>=6&&Number(a.rpe)<=10;}
function validActual(a){return Number(a.weight)>0&&Number(a.reps)>=1&&Number.isInteger(Number(a.reps))&&Number(a.weight)<=1000&&Number(a.reps)<=100;}
root.SXPowerProgramme=Object.freeze({LIFTS,META,E,U1,U2,L1,L2,PUSH,PUSH2,PULL,PULL2,clone,round,floor,epley,f,makeConfig,defaultTemplates,defaultPositions,splitNames,splitOptions,preferredSplit,supportedSplit,splitAt,plannedOffsets,calendarOffsets,suggestedDay,pushPullLayout,legacyLayout,baseLayout,layout,scoreCandidate,chooseProgramme,previousExercise,ROLE,role,EXPERIENCE,levelKey,levelProfile,sessionCap,levelExercises,exposure,optimiseWeek,programmeAudit,COREExperience,COREIndividualResponse,COREStimulusFatigue,CORE,sharedName,sharedHistory,sharedWeekAudit,reviewProgrammeBlock,decisionOutcomes,phaseAdjustment,complementaryVariation,loadEvidence,compoundCarry,replacements,globalPhase,liftPrescription,accessoryPrescription,generate,coverage,validatePlan,hasRpe,validActual});
})(typeof window!=='undefined'?window:globalThis);
