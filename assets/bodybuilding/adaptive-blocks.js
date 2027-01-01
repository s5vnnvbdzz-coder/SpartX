/* Independent adaptive Powerlifting and Powerbuilding. Completed logger history is the source of truth. */
(function(root){
'use strict';
const core=root.SXCore||(typeof require==='function'?require('../core/programming-engine.js'):null);
const deviation=root.SXSessionDeviation||(typeof require==='function'?require('../core/session-deviation.js'):null);
const KEY='sx_adaptive_blocks_v1', LIFTS=['Back Squat','Bench Press','Deadlift'];
const PL=[
[72.5,6,67.5,3,6,7],[75,6,70,4,6,7],[77.5,5,72.5,4,5,7.5],[80,5,75,4,5,8],[77.5,4,70,2,4,7],
[82.5,4,75,3,4,7],[85,3,77.5,3,3,7.5],[87.5,3,80,3,3,8],[90,2,82.5,3,2,8],[92.5,1,85,2,2,8.5],
[92.5,1,82.5,2,2,8],[95,1,85,2,1,8.5],[72.5,2,65,1,2,6],[87.5,1,0,0,0,8]];
// Fixed twelve-week horizon. Recovery/taper and assessment never extend it.
const PL12=[[75,6,70,3,6,7],[77.5,5,72.5,4,5,7],[80,5,75,4,5,7.5],[70,5,65,2,5,6.5],[85,4,77.5,3,4,7.5],[87.5,3,80,3,3,8],[92.5,2,82.5,3,3,8],[90,2,77.5,2,3,7.5],[95,1,85,2,2,8],[100,1,87.5,2,2,8.5],[85,1,70,1,2,6.5],[87.5,1,0,0,0,7]];
// Phased methodology uses the athlete's confirmed 1RM, independently of the
// support training max. The last number is a hard top-set percentage ceiling.
// Existing saved programmes without the explicit version retain PL12.
const PL12_PHASED=[
 [75,4,65,4,6,7,80], [77.5,4,67.5,4,6,7,80], [79,3,70,4,5,7.5,80],
 [60,5,60,2,5,6,65],
 [82.5,3,72.5,4,4,7.5,87.5], [85,3,77.5,3,3,8,87.5], [87.5,2,80,3,3,8,87.5],
 [60,3,60,1,3,6,65],
 [89,2,80,2,3,8,92.5], [91.5,1,82.5,2,2,8.5,92.5],
 [77.5,1,60,1,2,6,80], [90,1,0,0,0,8,92.5]
];
// Revision 2 preserves the 80% accumulation ceiling while increasing the
// actual rounded back-down workload into Week 3. Revision 1 remains available
// for every historical/current week of an existing plan.
const PHASE_REVISION=2, PROGRESSION_POLICY=1;
const modern=p=>p?.periodisedVersion===1;
const revised=(p,w)=>p?.phaseRevision===PHASE_REVISION&&Number(p.phaseRevisionFromWeek)<=w;
// Independent version: do not change the effective date of the earlier volume
// or assessment revisions when introducing the adaptive intensity envelope.
const earningPolicy=(p,w)=>phased(p)&&p.progressionPolicy===PROGRESSION_POLICY&&Number(p.progressionPolicyFromWeek)<=w;
const phasedRow=(p,w)=>{
 const row=revised(p,w)&&w===3?[79,4,72.5,4,6,7.5,80]:PL12_PHASED[w-1];
 return w<=3&&earningPolicy(p,w)?[...row.slice(0,6),85]:row;
};
const phased=p=>modern(p)&&p.methodologyVersion===2&&p.oneRms&&p.lifts.every(l=>Number.isFinite(Number(p.oneRms[l]))&&Number(p.oneRms[l])>=25);
const selected=p=>modern(p)?p.lifts:LIFTS;
const allLifts=[...LIFTS,'Overhead Press'];
const roundFor=(p,n)=>modern(p)?Math.max(20,Math.round(n/5)*5):round(n);
const phaseFor=(p,w)=>phased(p)?(w<=3?'Accumulation':w===4?'Deload':w<=7?'Intensification':w===8?'Recovery':w<=10?'Peak preparation':w===11?'Taper':'Assessment'):modern(p)?(w<=4?'Volume':w<=8?'Intensification':w<=10?'Peak':w===11?'Taper':'Assessment'):phase(p.mode,w);
const recoveryFor=(p,w)=>modern(p)?(phased(p)?[4,8,11]:[4,11]).includes(w):recovery(p.mode,w);
const testFor=(p,w)=>p.mode==='powerlifting'&&w===p.weeks&&w===(modern(p)?12:14);
const PB=[
[70,6,65,3,8,7],[72.5,6,67.5,3,8,7],[75,6,70,3,6,7.5],[65,5,60,2,5,6],
[77.5,5,70,3,6,7],[80,4,72.5,3,6,7.5],[82.5,3,75,3,5,8],[70,4,65,2,5,6],
[82.5,4,75,3,6,7.5],[85,3,77.5,3,5,8],[87.5,2,77.5,2,5,8],[65,5,60,1,5,6]];
const round=n=>Math.max(20,Math.round(n/2.5)*2.5);
const num=v=>v==null||v===''?NaN:Number(v);
const norm=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const valid=s=>s?.done===true&&num(s.weight)>=0&&Number.isInteger(num(s.reps))&&num(s.reps)>0;
const validRpe=s=>valid(s)&&num(s.weight)>0&&num(s.rpe)>=6&&num(s.rpe)<=10;
const clone=x=>JSON.parse(JSON.stringify(x));
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
const phase=(mode,w)=>mode==='powerlifting'?(w<=5?'Volume':w<=10?'Intensification':w<=12?'Peak':w===13?'Taper':'Retest'):(w<=3?'Hypertrophy foundation':w===4?'Recovery':w<=7?'Strength & size':w===8?'Recovery':w<=11?'Hybrid progression':'Recovery & review');
const recovery=(mode,w)=>mode==='powerlifting'?[5,13].includes(w):[4,8,12].includes(w);
const a=(name,sets,min,max,rir=2)=>({name,sets,min,max,rir,rest:120});
const primary=(lift)=>({name:lift,role:'primary',lift});
const secondary=(lift,name)=>({name,role:'secondary',lift});
const upper=[a('Incline Dumbbell Press',3,8,12),a('Iso-Lateral Row',3,8,12),a('Lat Pulldown',3,8,12),a('Lateral Raise',3,12,20),a('Triceps Pushdown (Bar)',3,10,15),a('Dumbbell Curl',3,10,15)];
const lower=[a('Leg Press',3,8,12),a('Seated Leg Curl',3,10,15),a('Standing Calf Raise',3,10,15),a('Hanging Knee Raise',3,10,15,3)];
const posterior=[a('Lying Leg Curl',3,10,15),a('Lat Pulldown',3,8,12),a('45° Back Extension',2,10,15,3),a('Leg Extension',3,10,15)];
const choices={'Bench Press':['Paused Bench Press','Close-Grip Bench Press'],'Back Squat':['Pause Squat','Tempo Squat'],'Deadlift':['Paused Deadlift','Tempo Deadlift']};
// Generate a deterministic primary/support ordering using calendar separation.
 // Avoid consecutive heavy squat/deadlift and bench/OHP whenever the selected
 // weekday layout admits an alternative; keep ordinary lift order on ties.
 function arrangePeriodised(p,days){
  if(!p.movementPolicy||days.length!==p.days)return days;
  const week=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],offsets=p.trainingDays?.length===p.days?p.trainingDays.map(d=>week.indexOf(d)).sort((a,b)=>a-b):({3:[0,2,5],4:[0,2,4,5],5:[0,1,3,4,5]})[p.days];
  let best=days,bestScore=Infinity;
  const recurse=(out,remaining)=>{
   if(remaining.length){for(let i=0;i<remaining.length;i++)recurse([...out,remaining[i]],remaining.filter((_,j)=>j!==i));return;}
   let score=out.reduce((n,d,i)=>n+Math.abs(days.indexOf(d)-i)*.3,0);
   const position=n=>out.findIndex(d=>d.exercises.some(e=>e.lift===n));
   for(const [a,b,weight] of [['Back Squat','Deadlift',8],['Bench Press','Overhead Press',5]]){
    const x=position(a),y=position(b);if(x<0||y<0)continue;
    const gap=Math.abs(offsets[x]-offsets[y]),distance=Math.min(gap,7-gap);score+=weight*(distance<=1?3:distance===2?.5:0);
   }
   if(score<bestScore){bestScore=score;best=out;}
  };
  recurse([],days);return best;
 }
function template(p,w){
 p=settingsAt(p,w);
 const pb=p.mode==='powerbuilding',test=!pb&&w===14;
 if(modern(p)){
  const lifts=selected(p),ids={'Bench Press':'bench','Back Squat':'squat','Deadlift':'deadlift','Overhead Press':'ohp'};
  const days=lifts.map(l=>({id:ids[l],name:l+(testFor(p,w)?' Assessment':''),exercises:[primary(l)]}));
  if(testFor(p,w)||recoveryFor(p,w))return days;
  for(let i=days.length;i<p.days;i++)days.push({id:'support-'+(i+1),name:'Support '+(i-lifts.length+1),exercises:[]});
  return arrangePeriodised(p,days);
 }
 if(test)return ['Bench Press','Back Squat','Deadlift'].map((lift,i)=>({id:['bench','squat','deadlift'][i],name:lift+' Retest',exercises:[primary(lift)]}));
 const days=[
 {id:'bench',name:'Bench & Upper',exercises:[primary('Bench Press'),...upper.slice(0,3),upper[4]]},
 {id:'squat',name:'Squat & Lower',exercises:[primary('Back Squat'),...lower]},
 {id:'deadlift',name:'Deadlift & Posterior',exercises:[primary('Deadlift'),...posterior]}
 ];
 if(p.days===3){days[1].exercises.splice(1,0,secondary('Bench Press',p.technique['Bench Press']||'Paused Bench Press'));days[0].exercises.push(upper[3],upper[5]);}
 else{
 days.splice(2,0,{id:'upper',name:'Upper Assistance',exercises:[secondary('Bench Press',p.technique['Bench Press']||'Paused Bench Press'),upper[0],upper[1],upper[3],upper[4],upper[5]]});
 if(p.days===5)days.push({id:'lower',name:'Lower Assistance',exercises:[secondary('Back Squat',p.technique['Back Squat']||'Pause Squat'),a('Leg Extension',3,10,15),a('Seated Leg Curl',3,10,15),a('Seated Calf Raise',3,10,15),a('Hanging Knee Raise',2,10,15,3)]});
 }
 // Technique takes the place of nonessential assistance, not isolated prime-mover coverage.
 if(!pb&&w>=6&&w<=10){
 for(const day of days){const main=day.exercises[0];if(main.role==='primary'&&main.lift!=='Bench Press'&&p.technique[main.lift]&&!days.some(d=>d.exercises.some(e=>e.role==='secondary'&&e.lift===main.lift))){
 day.exercises.splice(1,0,secondary(main.lift,p.technique[main.lift]));if(main.lift==='Deadlift')day.exercises=day.exercises.filter(e=>e.name!=='45° Back Extension');
 }}
 }
 if(p.coreVersion>=3&&p.days>=4){const upperIndex=days.findIndex(d=>d.id==='upper'),deadIndex=days.findIndex(d=>d.id==='deadlift');if(upperIndex>=0&&upperIndex<deadIndex){const [u]=days.splice(upperIndex,1);days.splice(days.findIndex(d=>d.id==='deadlift')+1,0,u);}}
 return days.map(day=>({...day,exercises:day.exercises.filter(e=>e.role==='primary'||!p.excluded.includes(norm(e.name))).filter(e=>pb||w<11||e.role!=='secondary')}));
}
function create(o){
 if(o?.periodisedVersion===1){
  const lifts=allLifts.filter(l=>Array.isArray(o.lifts)&&o.lifts.includes(l));
  if(!lifts.length||![3,4,5].includes(Number(o.days))||lifts.length>Number(o.days))throw Error('Choose at least one compound and enough training days (3–5).');
  const oneRms={},newMethod=o.methodologyVersion===2;
  if(newMethod)for(const l of lifts){const n=num(o.oneRms?.[l]);if(!(n>=25&&n<=600))throw Error('Enter a valid current 1RM for '+l);oneRms[l]=n;}
  const tms={};for(const l of lifts){const n=newMethod&&o.tms?.[l]==null?Math.max(20,Math.round(oneRms[l]*.90/5)*5):num(o.tms?.[l]);if(!(n>=(newMethod?20:25)&&n<=600)||newMethod&&n>oneRms[l])throw Error('Enter a valid training max for '+l);tms[l]=n;}
  const weakPoints=Object.fromEntries(lifts.map(l=>[l,Array.isArray(o.weakPoints?.[l])?o.weakPoints[l].filter(x=>typeof x==='string'):typeof o.weakPoints?.[l]==='string'?[o.weakPoints[l]]:[]]));
  return {id:uid(),mode:'powerlifting',periodisedVersion:1,days:Number(o.days),weeks:12,lifts,tms,...(newMethod?{methodologyVersion:2,oneRms,phaseRevision:PHASE_REVISION,phaseRevisionFromWeek:1,progressionPolicy:PROGRESSION_POLICY,progressionPolicyFromWeek:1,...(o.feedbackVersion===1?{feedbackVersion:1}:{})}:{}),technique:{},weakPoints,trainingDays:Array.isArray(o.trainingDays)&&o.trainingDays.length===Number(o.days)&&new Set(o.trainingDays).size===Number(o.days)&&o.trainingDays.every(d=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].includes(d))?o.trainingDays.slice():[],experience:['beginner','intermediate','experienced','advanced'].includes(o.experience)?o.experience:'experienced',lowReadiness:o.readiness==='limited',coreVersion:5,movementPolicy:1,excluded:[...new Set((o.excluded||[]).map(norm))],paused:[...new Set((o.paused||[]).map(norm))],preferredExercises:[...new Set((o.preferred||[]).filter(n=>core.exerciseIntelligence.get(n)))],successor:o.successor?.version===1?o.successor:core.successorProfile(o.history||[],{experience:o.experience,preferred:o.preferred,excluded:o.excluded}),sourceCycleId:o.sourceCycleId||null,sourceCompleted:o.sourceCompleted||0,sourcePreferences:o.sourcePreferences||null,createdAt:new Date().toISOString()};
 }
 if(!['powerlifting','powerbuilding'].includes(o?.mode)||![3,4,5].includes(Number(o.days)))throw Error('Choose a training system and 3–5 days.');
 const tms={};for(const lift of LIFTS){const n=num(o.tms?.[lift]);if(!(n>=25&&n<=600))throw Error('Enter a valid training max for '+lift+'.');tms[lift]=round(n);}
 const technique={},weakPoints={};for(const lift of LIFTS){
 const selected=core.selectTechnique(lift,o.weakPoints?.[lift]);
 if(selected){weakPoints[lift]=selected.id;const mapped=selected.exercise==='Paused Back Squat'?'Pause Squat':selected.exercise;if(mapped&&choices[lift].includes(mapped))technique[lift]=mapped;}
 if(choices[lift].includes(o.technique?.[lift]))technique[lift]=o.technique[lift];
 }
 const trainingDays=Array.isArray(o.trainingDays)?o.trainingDays.filter(x=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].includes(x)):[];
 if(trainingDays.length&&(trainingDays.length!==Number(o.days)||new Set(trainingDays).size!==trainingDays.length))throw Error('Choose exactly '+Number(o.days)+' distinct training days, or leave the schedule unspecified.');
 return {id:uid(),mode:o.mode,days:Number(o.days),weeks:o.mode==='powerlifting'?14:12,tms,technique,weakPoints,trainingDays,experience:['beginner','intermediate','advanced'].includes(o.experience)?o.experience:'intermediate',lowReadiness:o.readiness==='limited',coreVersion:4,excluded:[],paused:[],createdAt:new Date().toISOString()};
}
function duplicateClassic(state,prefs={},history=[]){
 const c=state?.cycle,profile=state?.profile;
 if(!c?.created||!profile||!Array.isArray(c.exercises))throw Error('No active Classic AscensionX cycle found.');
 const lifts=allLifts.filter(l=>c.exercises.includes(l));
 const tms=Object.fromEntries(lifts.map(l=>[l,Number(c.trainingMaxes?.[l])||Math.round(Number(profile.max?.[l])*Number(profile.tmPct||95)/100/Number(profile.rounding||2.5))*Number(profile.rounding||2.5)]));
 const completed=new Set((state.logs||[]).filter(l=>l.cycleId===c.created&&l.setsComplete===true).map(l=>l.lift+'|'+l.week)).size;
 const experience=prefs.experience||c.optimisation?.experience||profile.experience||'experienced',days=Math.max(3,lifts.length,Math.min(5,Number(prefs.days)||4));
 const preferred=Array.isArray(prefs.preferredExercises)?prefs.preferredExercises:Array.isArray(c.optimisation?.preferredExercises)?c.optimisation.preferredExercises:[];
 const excluded=Array.isArray(prefs.excludedExercises)?prefs.excludedExercises:Array.isArray(c.optimisation?.excludedExercises)?c.optimisation.excludedExercises:[];
 const successor=core.successorProfile(history,{sourceCycleId:c.created,experience,preferred,excluded,now:prefs.now});
 const trainingDays=Array.isArray(prefs.trainingDays)?prefs.trainingDays:[];
 const oneRms=Object.fromEntries(lifts.map(l=>[l,Number(profile.max?.[l])]));
 if(prefs.methodologyVersion===2&&lifts.some(l=>!(oneRms[l]>=25&&oneRms[l]<=600)))throw Error('Confirm current 1RMs in Classic or create a new Periodised programme.');
 return create({periodisedVersion:1,...(prefs.methodologyVersion===2?{methodologyVersion:2,oneRms,...(prefs.feedbackVersion===1?{feedbackVersion:1}:{})}:{}),lifts,tms,days,experience,trainingDays,preferred,excluded,successor,weakPoints:c.optimisation?.stickingPoints||{},readiness:prefs.feedbackVersion===1?undefined:c.optimisation?.recovery,sourceCycleId:c.created,sourceCompleted:completed,sourcePreferences:{days:prefs.days||null,focus:prefs.focus||null,enabled:prefs.enabled===true,experience,trainingDays,preferred,excluded}});
}
function read(storage=root.localStorage){try{const s=JSON.parse(storage.getItem(KEY)||'null');if(s?.version===1&&Array.isArray(s.programmes))return s;}catch(_){}return {version:1,activeId:null,programmes:[]};}
function save(s,storage=root.localStorage){storage.setItem(KEY,JSON.stringify(s));return s;}
function active(s=read()){return s.programmes.find(p=>p.id===s.activeId)||null;}
// Single Periodised cycle management; never modify independent programmes or logger history.
const periodisedPlans=s=>(s?.programmes||[]).filter(p=>modern(p)&&p.mode==='powerlifting');
const hasDraft=(id,drafts=[])=>drafts.some(d=>d?.programmeId===id);
function addCycle(s,p){
 if(!modern(p)||p.mode!=='powerlifting')throw Error('Choose a Periodised cycle.');
 if(periodisedPlans(s).length)throw Error('A Periodised cycle already exists. Edit or delete it before creating another.');
 return {...s,programmes:[...s.programmes,p],activeId:p.id};
}
function deleteCycle(s,id,drafts=[]){
 if(!periodisedPlans(s).some(p=>p.id===id))throw Error('Cycle not found.');
 if(hasDraft(id,drafts))throw Error('Finish or discard this cycle’s active workout before deleting it.');
 return {...s,programmes:s.programmes.filter(p=>p.id!==id),activeId:s.activeId===id?null:s.activeId};
}
function resumeCycle(s,id,drafts=[]){
 if(!periodisedPlans(s).some(p=>p.id===id))throw Error('Cycle not found.');
 if(periodisedPlans(s).some(p=>p.id===s.activeId&&p.id!==id))throw Error('Delete the current cycle before resuming another.');
 if(drafts.some(d=>periodisedPlans(s).some(p=>p.id===d?.programmeId&&p.id!==id)))throw Error('Finish or discard the other cycle’s active workout.');
 return {...s,activeId:id};
}
function settingsAt(p,w){
 if(!modern(p)||p._settingsWeek===w)return p;
 const base=p._settingsSource||p,revisions=(base.settingsRevisions||[]).filter(r=>r.week>=2&&r.week<=w).slice().sort((a,b)=>a.week-b.week);
 if(!revisions.length)return {...base,_settingsWeek:w};
 let result=base,referenceFrom={};
 for(const r of revisions){
  const c=r.settings;
  for(const l of c.lifts)if(!result.lifts.includes(l)||result.tms[l]!==c.tms[l]||result.oneRms?.[l]!==c.oneRms?.[l])referenceFrom[l]=r.week;
  result={...result,...c};
 }
 return {...result,_settingsWeek:w,_settingsSource:base,_referenceFrom:referenceFrom};
}
function editWeek(p,history=[],drafts=[]){
 if(hasDraft(p.id,drafts))return null;
 const next=progress(p,history).next;if(!next)return null;
 const logged=history.flatMap(s=>(s.exercises||[]).map(e=>e.programmeLink)).filter(l=>l?.system==='adaptive-block'&&l.programmeId===p.id&&Number.isInteger(Number(l.week))).map(l=>Number(l.week));
 const week=Math.max(next.week,1+Math.max(0,...logged));
 return week<=p.weeks?week:null;
}
function editCycle(p,input,history=[],drafts=[]){
 const week=editWeek(p,history,drafts);
 if(!week)throw Error('Finish or discard the active workout, or delete the completed cycle.');
 const previous=settingsAt(p,week),legacy=p.methodologyVersion!==2;
 const lifts=allLifts.filter(l=>input.lifts?.includes(l));
 const tms=legacy?input.tms:Object.fromEntries(lifts.filter(l=>Number(input.oneRms?.[l])===previous.oneRms?.[l]).map(l=>[l,previous.tms[l]]));
 const validated=create({periodisedVersion:1,methodologyVersion:legacy?undefined:2,lifts,days:input.days,experience:input.experience,tms,oneRms:input.oneRms});
 const settings={lifts:validated.lifts,days:validated.days,experience:validated.experience,tms:validated.tms,trainingDays:[],...(!legacy?{oneRms:validated.oneRms}:{})};
 const plan=week===1?{...p,...settings,settingsRevisions:[]}:{...p,settingsRevisions:[...(p.settingsRevisions||[]).filter(r=>r.week<week),{week,settings}]};
 return {plan,week};
}
function matches(ex,planId,w,dayId,name){const l=ex?.programmeLink;return l?.system==='adaptive-block'&&l.programmeId===planId&&Number(l.week)===w&&l.dayId===dayId&&norm(ex.name)===norm(name)&&norm(l.exerciseName)===norm(name);}
function setsFor(ex){return (ex?.sets||[]).filter(s=>valid(s)&&!/^warm.?up$/i.test(s.type||''));}
function sessionComplete(session,p,w,day){
 const linked=(session.exercises||[]).filter(e=>e.programmeLink?.system==='adaptive-block'&&e.programmeLink.programmeId===p.id&&Number(e.programmeLink.week)===w&&e.programmeLink.dayId===day.id);
 if(!linked.length)return false;
 const meta=linked[0].programmeLink;
 // Snapshot the exact prescribed exercises at import; later exclusions cannot rewrite history.
 const expected=meta.expected;
 if(!Array.isArray(expected)||!expected.length||!expected.some(x=>x.role==='primary'||x.role==='secondary'||x.role==='assistance'))return false;
 const substituted=(e,x)=>e.programmeLink?.substitutionVersion===1&&e.programmeLink.substitutedFrom===x.name&&e.programmeLink.slotRole===x.role&&x.role!=='primary'&&e.programmeLink.role===x.role&&matches(e,p.id,w,day.id,e.name)&&Number.isInteger(e.programmeLink.plannedSets)&&e.programmeLink.plannedSets>=1&&e.programmeLink.plannedSets<=x.count;
 const completed=x=>linked.some(e=>matches(e,p.id,w,day.id,x.name)&&setsFor(e).length>=x.count||substituted(e,x)&&setsFor(e).length>=e.programmeLink.plannedSets);
 if(modern(p)&&p.mode==='powerlifting'){
  // A saved main-lift session advances when its prescribed primary work is
  // complete. Omitted optional assistance must not force the athlete to repeat
  // that exposure. Preserve exact historical slot and exercise identities.
  const primary=expected.filter(x=>x.role==='primary');
  if(primary.length)return primary.every(x=>completed(x)||phased(p)&&!recoveryFor(p,w)&&!testFor(p,w)&&linked.some(e=>matches(e,p.id,w,day.id,x.name)&&deviation?.analyseExercise(e,{programmeId:p.id,plan:p})?.modifiedComplete));
  // On support-only days require an actual logged support exposure, not just
  // an empty or warm-up-only save. Technique-led slots retain their prescribed
  // secondary working sets; other assistance is optional.
  const secondary=expected.filter(x=>x.role==='secondary');
  if(secondary.length)return secondary.every(completed);
  return expected.some(x=>x.role==='assistance'&&linked.some(e=>(matches(e,p.id,w,day.id,x.name)||substituted(e,x))&&setsFor(e).length>0));
 }
 return expected.every(completed);
}
function progress(p,history=[]){
 let total=0,completed=0,next=null;
 for(let w=1;w<=p.weeks;w++)for(const day of template(p,w)){
 total++;const done=history.some(s=>sessionComplete(s,p,w,day));if(done)completed++;else if(!next)next={week:w,day};
 }return {next,total,completed,finished:!next};
}
// Upgrade existing saved phased programmes once, from the next week only.
 // Neither the current/completed weeks nor active drafts are regenerated.
function upgradePhasePlans(s,history=[],drafts=[]){
 let changed=false;
 const programmes=(s.programmes||[]).map(p=>{
  if(!phased(p)||p.mode!=='powerlifting'||(p.phaseRevision===PHASE_REVISION&&p.progressionPolicy===PROGRESSION_POLICY))return p;
  const next=progress(p,history).next;
  if(!next)return p;
  const linkedWeeks=history.flatMap(x=>(x.exercises||[]).map(e=>e.programmeLink)).concat(drafts)
   .filter(l=>l?.system==='adaptive-block'&&l.programmeId===p.id&&Number.isInteger(Number(l.week))&&Number(l.week)>=1&&Number(l.week)<=p.weeks).map(l=>Number(l.week));
  const from=Math.max(next.week,...linkedWeeks,0)+1;
  if(from>p.weeks)return p;
  changed=true;return {...p,
   ...(p.phaseRevision===PHASE_REVISION?{}:{phaseRevision:PHASE_REVISION,phaseRevisionFromWeek:from}),
   ...(p.progressionPolicy===PROGRESSION_POLICY?{}:{progressionPolicy:PROGRESSION_POLICY,progressionPolicyFromWeek:from})};
 });
 return changed?{...s,programmes}:s;
}
function estimated(s){return num(s.weight)*(1+(Math.min(10,num(s.reps))+10-num(s.rpe))/30);}
function evidence(p,lift,history,before){
 const found=new Map();
 for(const s of history||[])for(const ex of s.exercises||[]){
 const l=ex.programmeLink,w=Number(l?.week);
 if(!(w>=1&&w<before)||l?.role!=='primary'||l.lift!==lift||!matches(ex,p.id,w,l.dayId,lift)||recoveryFor(p,w)||p.mode==='powerlifting'&&w>=(modern(p)?11:13))continue;
 // An unscheduled heavy single is strength-test evidence, not an ordinary
 // top-set response. Never reward or penalise mixed-dose testing as progression.
 if(phased(p)&&deviation?.analyseExercise(ex,{programmeId:p.id,plan:p})?.testLike)continue;
 const top=(ex.sets||[]).find(x=>/^top set$/i.test(x.type||''));
 if(!validRpe(top)||!(num(l.targetRpe)>=6&&num(l.targetRpe)<=9)||!(num(l.prescribedReps)>=1)||!(num(l.prescribedKg)>0))continue;
 // Require the actual primary exposure, not a substituted or duplicate workout.
 const work=setsFor(ex);if(work.length<Number(l.plannedSets)||Number(l.plannedSets)<1)continue;
 const record={week:w,top,reps:num(l.prescribedReps),kg:num(l.prescribedKg),target:num(l.targetRpe),estimate:estimated(top),date:Date.parse(s.date)||0};
 const prior=found.get(w);if(!prior||record.date>prior.date)found.set(w,record);
 }
 return [...found.values()].sort((a,b)=>a.week-b.week);
}
function trainingMax(p,lift,history,before){
 p=settingsAt(p,before);const referenceFrom=p._referenceFrom?.[lift]||1;
 const earnedReps=earningPolicy(p,before);
 let tm=p.tms[lift],prior=null,reason='Starting training max retained.',last=null;
 const source=p.movementPolicy===1&&referenceFrom===1?p.successor?.primary?.[lift]:null;
 // A user-confirmed TM is retained in storage. A recent, matched repeated
 // difficulty signal can lower the new cycle's working reference by one step.
 if(source?.repeatedDifficulty&&source.equipment&&source.sourceProgramme===p.sourceCycleId){
  tm=Math.max(roundFor(p,p.tms[lift]*.85),p.tms[lift]-5);reason='Successor start: recent comparable difficulty; one conservative 5 kg reference step, stored TM unchanged.';
 }

 for(const e of evidence(p,lift,history,before).filter(e=>e.week>=referenceFrom)){
 const reps=num(e.top.reps),rpe=num(e.top.rpe),load=num(e.top.weight);
 const hard=core.assessTop({reps:e.reps,rpe:e.target},{reps,rpe,kg:load}).hard;
 // Extra capacity at the prescribed effort is useful, not just lower RPE.
 // Require the matched primary dose and a meaningful estimate, never reward
 // extra reps purchased by exceeding the target. Legacy policies are unchanged.
 const extraAtTarget=earnedReps&&reps>=e.reps+1&&rpe<=e.target;
 const eligible=reps<=10&&load>=e.kg-0.01&&reps>=e.reps&&(rpe<=e.target-.5||extraAtTarget)&&e.estimate>=tm+2.5;
 const strong=eligible&&(core.assessTop({reps:e.reps,rpe:e.target},{reps,rpe,kg:load}).strong||(extraAtTarget&&reps>=e.reps+2));
 // A scheduled deload is not a missed strength exposure. A missing normal
 // training week still breaks the evidence streak.
 const consecutive=prior&&(prior.week===e.week-1||(earnedReps&&prior.week<e.week-1&&Array.from({length:e.week-prior.week-1},(_,i)=>prior.week+i+1).every(w=>recoveryFor(p,w))));
 const moderate=eligible&&prior?.eligible&&consecutive;
 if(hard){tm=Math.max(roundFor(p,p.tms[lift]*.85),tm-(modern(p)?5:2.5));reason='Difficult exposure: reduced training reference and review recovery.';}
 else if((strong||moderate)&&!(p.mode==='powerlifting'&&e.week>=(modern(p)?9:11))){tm=Math.min(tm+(modern(p)?5:2.5),roundFor(p,p.tms[lift]*1.10));reason='Earned conservative increase from '+(earnedReps?(strong?'extra reps at or below target effort.':'two consecutive positive in-range exposures.'):(strong?'extra reps at lower effort.':'two consecutive low-effort exposures.'));}
 else if(extraAtTarget&&eligible&&e.week<9)reason='Positive extra-rep exposure at target effort; retain reference pending repeat evidence.';
 else reason='Retain training reference; continue planned progression.';
 prior={eligible:eligible&&!hard,week:e.week};last=e;
 }
 return {tm,reason,last};
}
// Feedback is scoped to future weeks. Do not change an already-started week,
// erase historical sticking-point context or infer technique from RPE alone.
function feedbackWeek(p,history=[]){
 const next=progress(p,history).next;if(!next)return null;
 const recorded=history.flatMap(s=>(s.exercises||[]).map(e=>e.programmeLink)).filter(l=>l?.system==='adaptive-block'&&l.programmeId===p.id&&Number.isInteger(Number(l.week))&&Number(l.week)>=1&&Number(l.week)<=p.weeks).map(l=>Number(l.week));
 const w=Math.max(next.week,...recorded)+1;return w<=p.weeks?w:null;
}
function weaknessesFor(p,w){
 p=settingsAt(p,w);
 const points={...(p.weakPoints||{})};
 for(const change of (p.weakPointChanges||[]).slice().sort((a,b)=>a.week-b.week)){
  if(change.week<=w&&selected(p).includes(change.lift))points[change.lift]=change.ids.slice();
 }
 return points;
}
function setFeedback(p,history,input={}){
 if(!modern(p))throw Error('Feedback requires a Periodised programme.');
 const week=feedbackWeek(p,history);if(!week)throw Error('No future training week is available.');
 const next=clone(p);
 if(input.lift!==undefined){
  if(!selected(settingsAt(p,week)).includes(input.lift))throw Error('Choose a selected primary lift.');
  const options=core.techniqueOptions(input.lift);
  if(!options.length||!Array.isArray(input.ids)||input.ids.some(id=>!options.some(o=>o.id===id)))throw Error('Choose a recognised sticking point.');
  next.weakPointChanges=[...(next.weakPointChanges||[]).filter(x=>x.week!==week||x.lift!==input.lift),{week,lift:input.lift,ids:[...new Set(input.ids)]}];
 }else if(input.capacity==='reduced'||input.capacity==='normal'){
  next.capacityReports=[...(next.capacityReports||[]).filter(x=>x.week!==week),{week,capacity:input.capacity}];
 }else throw Error('Choose technique or capacity feedback.');
 return {plan:next,week};
}
// A review is stored on the selected cycle only. The athlete explicitly
// chooses whether its recognised technique hypothesis guides future assistance.
// This uses the existing feedback path, not the logger or primary load model.
function recordTechniqueReview(p,history,input,options={}){
 if(!modern(p)||p.mode!=='powerlifting')throw Error('Choose a Periodised powerlifting programme.');
 const api=root.SXAthleteObservations||(typeof require==='function'?require('../../intelligence/athlete-observations.js'):null);
 if(!api)throw Error('Technique evidence is unavailable; reload SpartanX.');
 const row=api.techniqueReview(input,{core,beforeMs:options.beforeMs});
 const next=progress(p,history).next;
 if(!selected(settingsAt(p,next?.week||p.weeks)).includes(row.lift))throw Error('Choose a lift in the current programme.');
 const stored=Array.isArray(p.techniqueReviews)?p.techniqueReviews:[];
 if(stored.some(x=>x.key===row.key))throw Error('This dated lift review is already saved.');
 let plan=clone(p),week=null;
 if(options.apply===true&&row.stickingPoints.length){
  if(hasDraft(p.id,options.drafts||[]))throw Error('Finish or discard the active workout before applying technique feedback. You can save the review without applying it.');
  const effective=feedbackWeek(p,history);
  if(!effective)throw Error('No future training week is available; save the review without applying it.');
  const existing=weaknessesFor(p,effective)[row.lift];
  const ids=[...new Set([...(Array.isArray(existing)?existing:existing?[existing]:[]),...row.stickingPoints])];
  const result=setFeedback(p,history,{lift:row.lift,ids});plan=result.plan;week=result.week;
 }
 plan.techniqueReviews=[...stored,{...row,appliedFromWeek:week}];
 return {plan,week,review:row};
}
// A repeated difficult prescribed-load exposure is a workload signal, not
// a measurement of sleep, injury or physiological readiness. Existing
// per-lift TM adjustments remain the primary loading response; automatic
// cross-lift feedback only holds/conservatively adjusts assistance.
function recoveryFeedback(p,w,history=[]){
 p=settingsAt(p,w);
 const report=(p.capacityReports||[]).find(x=>x.week===w);
 if(report?.capacity==='reduced')return {limited:true,primaryLimited:true,reason:'Athlete reported reduced training capacity for this week. Eligible assistance is capped at RPE 7.'};
 if(p.lowReadiness&&report?.capacity!=='normal')return {limited:true,primaryLimited:true,reason:'Saved conservative recovery setting.'};
 if(p.feedbackVersion!==1||!phased(p)||recoveryFor(p,w)||testFor(p,w))return {limited:false,primaryLimited:false,reason:'Planned progression; no new recovery adjustment.'};
 const prior=selected(p).flatMap(lift=>evidence(p,lift,history,w).filter(x=>x.week>=Math.max(w-2,p._referenceFrom?.[lift]||1)&&Math.abs(num(x.top.weight)-x.kg)<.01).map(x=>({lift,week:x.week,hard:core.assessTop({reps:x.reps,rpe:x.target},{reps:num(x.top.reps),rpe:num(x.top.rpe),kg:num(x.top.weight)}).hard})));
 const recent=prior.filter(x=>x.week===w-1&&x.hard);
 const repeated=recent.length>=2||recent.some(x=>prior.some(z=>z.lift===x.lift&&z.week===w-2&&z.hard));
 return {limited:repeated,primaryLimited:false,reason:repeated?'Repeated recent difficult prescribed-load exposures: eligible assistance capped at RPE 7; existing lift-specific loading adjustments retained.':'No repeated recent difficulty signal; continue planned progression.'};
}
function warmups(top,p,w,lift){
 if([4,5].includes(p?.coreVersion)&&lift)return core.warmup(lift,top,{effortWeek:p.mode==='powerlifting'?(w<=4?Math.min(w,3):w<=8?4:5):Math.min(3,(w-1)%4+1),recovery:recoveryFor(p,w),step:modern(p)?5:2.5,oneRM:phased(p)?p.oneRms[lift]:p.tms[lift]/.95}).filter(s=>s.weight>=20).map(s=>({...s,type:'Warm-up'}));
 const vals=[.45,.6,.75,.87].map(x=>Math.round(top*x/5)*5).filter(x=>x>=20&&x<top);
 return [...new Set(vals)].map((weight,i)=>({weight,reps:[5,3,2,1][i],type:'Warm-up'}));
}
function accessory(p,e,w,history){
 let kg=0,suggestion='',sets=e.sets,rir=e.rir;
 const pb=p.mode==='powerbuilding',rec=recoveryFor(p,w);
 if(rec){sets=Math.max(1,Math.ceil(sets*.5));rir=4;}
 else if(!pb&&w>=11){sets=1;rir=4;}
 else if(!pb&&w>=6){sets=Math.min(2,sets);rir=Math.max(2,rir);}
 else if(!pb){sets=Math.min(3,sets);rir=Math.max(3,rir);}
 const h=(history||[]).slice().sort((x,y)=>(Date.parse(y.date)||0)-(Date.parse(x.date)||0));
 for(const s of h){const old=(s.exercises||[]).find(x=>norm(x.name)===norm(e.name)&&!x.equipmentId&&!root.SXAdaptiveSetGuidance?.recoveryExercise?.(x,s)&&!(x.programmeLink?.system==='adaptive-block'&&(x.programmeLink.programmeId===p.id&&Number(x.programmeLink.week)>=w||x.programmeLink.recovery)));
 if(!old)continue;
 const done=setsFor(old).filter(validRpe);if(!done.length)continue;
 const good=done.filter(x=>num(x.reps)>=e.min&&num(x.rpe)<=8.5);if(!good.length)continue;
 const result=core.inheritedLoadAdvice(e.name,done,{min:e.min,max:e.max,target:10-rir,count:sets,late:rec||!pb&&w>=11});
 kg=rec||!pb&&w>=11?num(good.at(-1).weight):result?.weight??num(good.at(-1).weight);
 suggestion=rec||!pb&&w>=11?'Choose a lighter available weight if needed to stay at recovery RPE.':result?.increaseSuggested?'Consider the next available equipment weight.':'Retain the latest successful load.';break;}
 return {name:e.name,role:'assistance',targetRpe:10-rir,repsMin:e.min,repsMax:e.max,rest:e.rest||120,reason:suggestion||'Choose a comfortable starting load at target effort.',sets:Array.from({length:sets},()=>({weight:kg||'',reps:e.min,type:'Working Set'}))};
}
// Resolve rounded accumulation volume before delivering the prescription.
 // At lighter maxes, 5 kg rounding can flatten consecutive weeks. Add at
 // most two back-down reps to break ties when the reference is unchanged;
 // do not chase tonnage after a difficult exposure or recovery reduction.
function accumulationReps(p,w,ref,oneRM,back,baseReps){
 if(!revised(p,w)||w>3||w<2||back<=0)return baseReps;
 let previousVolume=0,reps=baseReps;
 for(let week=1;week<=w;week++){
  const row=phasedRow(p,week);const cap=Math.max(20,Math.floor(oneRM*row[6]/100/5)*5);
  const top=Math.min(cap,roundFor(p,ref*row[0]/100));
  const weight=week===w?back:Math.min(roundFor(p,ref*row[2]/100),top,Math.max(20,Math.floor(oneRM*.725/5)*5));
  reps=row[4];
  if(revised(p,week)&&week>1&&weight*reps<=previousVolume)reps=Math.min(8,Math.max(reps,Math.floor(previousVolume/weight)+1));
  previousVolume=weight*reps;
 }
 return reps;
}
function assessmentPolicy(p,lift,w,history,opening,targetRpe){
 if(!phased(p)||!revised(p,w)||!testFor(p,w))return null;
 const oneRM=Number(p.oneRms[lift]),floorStep=n=>Math.floor(n/2.5)*2.5;
 // Use only recent, genuinely logged primary exposures; deloads and taper
 // do not inflate a max estimate. An optional test needs two different
 // qualifying weeks and no recent hard/short-rep exposure.
 const prior=evidence(p,lift,history,w).filter(e=>e.week>=Math.max(5,p._referenceFrom?.[lift]||1)).slice(-2);
 const qualified=prior.length===2&&prior.every(e=>num(e.top.reps)>=e.reps&&num(e.top.rpe)<=e.target&&e.estimate>=oneRM*.95);
 const latest=prior.at(-1);
 const limited=!!(p.primaryLimited??p.lowReadiness)||targetRpe<8||!!(latest&&core.assessTop({reps:latest.reps,rpe:latest.target},{reps:num(latest.top.reps),rpe:num(latest.top.rpe),kg:num(latest.top.weight)}).hard);
 const maxLimit=qualified&&!limited&&p.experience!=='beginner'?floorStep(Math.min(oneRM*1.05,Math.max(...prior.map(e=>e.estimate))*1.025)):0;
 return {version:1,opening,oneRM,submaxLimit:Math.max(opening,floorStep(oneRM*.95)),targetRpe:Math.min(8,targetRpe),maxLimit:maxLimit>=oneRM?maxLimit:0,recoveryLimited:limited,maxAttempts:4};
}
function assessmentConfig(ex){
 const link=ex?.programmeLink,c=link?.assessment;
 if(link?.system!=='adaptive-block'||link.mode!=='powerlifting'||Number(link.week)!==12||link.role!=='primary'||norm(ex.name)!==norm(link.exerciseName)||c?.version!==1||!Number.isFinite(c.oneRM)||c.oneRM<=0)return null;
 return c;
}
function assessmentNext(ex){
 const c=assessmentConfig(ex);if(!c)return null;
 const maxMode=ex.sxAssessmentMaxTest===true&&c.maxLimit>=c.oneRM&&!c.recoveryLimited;
 const limit=maxMode?c.maxLimit:c.submaxLimit,target=maxMode?9:c.targetRpe;
 const result=(status,reason,extra={})=>({status,reason,maxMode,canMax:c.maxLimit>=c.oneRM&&!c.recoveryLimited,limit,target,...extra});
 if(ex.sxAssessmentStopped===true)return result('stop','Assessment stopped. Save the workout when ready.');
 const warm=s=>/^(?:w|warm[\s-]*up)$/i.test(String(s.type||''));
 const attempts=(ex.sets||[]).filter(s=>!warm(s));
 if(c.recoveryLimited)return result('stop','Recovery-limited assessment: opening single only.');
 if((ex.sets||[]).some(s=>warm(s)&&(s.failed===true||s.success===false||s.isFailed===true||s.done===true&&num(s.rpe)>=8)))return result('stop','Difficult warm-up. Do not increase the load.');
 if(!attempts.length||attempts.some((s,i)=>s.sxAssessmentAttempt!==i+1))return result('stop','Manual or removed attempt: no further automatic suggestion.');
 if(attempts.some(s=>s.failed===true||s.success===false||s.isFailed===true||s.done===true&&(!valid(s)||num(s.weight)<=0||num(s.reps)!==1||/failure/i.test(s.type||''))))return result('stop','Unsuccessful or non-single attempt. Stop the assessment.');
 if(attempts.some(s=>s.done!==true))return result('wait','Complete the current single and enter its RPE.');
 if(attempts.some(s=>s.rpe===''||s.rpe==null||!Number.isFinite(num(s.rpe))||num(s.rpe)<1||num(s.rpe)>10))return result('wait','Enter the completed single’s RPE.');
 if(attempts.some((s,i)=>i>0&&num(s.weight)<=num(attempts[i-1].weight)))return result('stop','Non-increasing attempt sequence. Finish the assessment.');
 if(attempts.length>=c.maxAttempts)return result('stop','Assessment attempt limit reached.');
 const last=attempts.at(-1),effort=num(last.rpe),kg=num(last.weight);
 if(attempts.some(s=>num(s.rpe)>=target))return result('stop','Target effort reached. Finish the assessment.');
 // Never exceed either the history-based ceiling or the estimate implied
 // by the latest completed single at the selected effort target.
 const byEffort=estimated({...last,rpe:Math.max(6,effort)})/(1+(1+10-target)/30);
 const step=effort<=7?5:2.5;
 const next=Math.floor(Math.min(kg+step,limit,byEffort)/2.5)*2.5;
 if(!Number.isFinite(next)||next<kg+2.5)return result('stop','No further increase is supported. Finish the assessment.');
 return result('ready','Optional next single at RPE '+target+'.',{weight:next,reps:1,attempt:attempts.length+1});
}
function prescribeBase(p,w,dayId,history=[]){
 if(!p||!Number.isInteger(w)||w<1||w>p.weeks)return null;
 const day=template(p,w).find(d=>d.id===dayId);if(!day)return null;
 const rec=recoveryFor(p,w),newMethod=phased(p),row=newMethod?phasedRow(p,w):(modern(p)?PL12:p.mode==='powerlifting'?PL:PB)[w-1];
 const exercises=day.exercises.map(e=>{
 if(!e.role)return accessory(p,e,w,history);
 const t=trainingMax(p,e.lift,history,w),tm=t.tm;
 const rawFocus=p.weakPoints?.[e.lift],focus=core.selectTechnique(e.lift,Array.isArray(rawFocus)?rawFocus[0]:rawFocus);
 if(e.role==='secondary'){
 const kg=round(tm*(rec ? .55 : p.mode==='powerbuilding' ? .65 : w<=5 ? .65 : .70));
 return {...e,targetRpe:rec?6:7,repsMin:rec?4:5,repsMax:rec?4:5,rest:180,reason:'Submaximal technique exposure; no primary TM feedback.',sets:[...warmups(kg,p,w,e.lift),...Array.from({length:rec?1:2},()=>({weight:kg,reps:rec?4:5,type:'Working Set'}))]};
 }
 const [pct,reps,bpct,baseCount,breps,baseRpe,phaseCap]=row;
 const count=newMethod&&e.lift==='Deadlift'&&[1,2,3,5].includes(w)?Math.max(1,baseCount-1):baseCount;
 const rpe=newMethod&&(p.primaryLimited??p.lowReadiness)?Math.min(baseRpe,7):baseRpe;
 const test=testFor(p,w);
 // Retest uses a conservative opening single; no automatic maximal attempt.
 const oneRM=newMethod?Number(p.oneRms[e.lift]):null;
 // The independent adaptive TM can conservatively adjust loading, but a
 // strong session cannot exceed the phase ceiling on the confirmed 1RM.
 const ref=newMethod?oneRM*Math.min(earningPolicy(p,w)&&(p.primaryLimited??p.lowReadiness)?1:1.10,tm/p.tms[e.lift])*((p.primaryLimited??p.lowReadiness)&&!rec ? .96 : 1):test?Math.min(tm,t.last?.estimate||tm):tm;
 const cap=newMethod?Math.max(20,Math.floor(oneRM*phaseCap/100/5)*5):Infinity;
 let kg=Math.min(cap,roundFor(p,ref*pct/100));
 // An unusually hard prior set must not lead to a larger upcoming load.
 if(t.last&&t.last.week===w-1&&(num(t.last.top.rpe)>t.last.target+1||num(t.last.top.reps)<t.last.reps))kg=Math.min(kg,roundFor(p,num(t.last.top.weight)*.975));
 const back=bpct?Math.min(roundFor(p,(newMethod?ref:tm)*bpct/100),kg,newMethod?Math.max(20,Math.floor(oneRM*(rec?65:w<=3?72.5:w<=7?80:85)/100/5)*5):Infinity):0;
 const backRpe=rec?6:Math.min(rpe,7.5);
 const hardPrior=t.last&&core.assessTop({reps:t.last.reps,rpe:t.last.target},{reps:num(t.last.top.reps),rpe:num(t.last.top.rpe),kg:num(t.last.top.weight)}).hard;
 const backReps=newMethod&&revised(p,w)&&w<=3?(hardPrior||p.primaryLimited?Math.min(breps,5):accumulationReps(p,w,ref,oneRM,back,breps)):breps;
 const assessment=newMethod?assessmentPolicy(p,e.lift,w,history,kg,rpe):null;
 return {...e,tm,...(assessment?{assessment}:{}),...(newMethod?{oneRM,topPercent:Number((kg/oneRM*100).toFixed(1)),backRpe}:{}),reason:t.reason+(newMethod?' '+phaseFor(p,w)+': top set for strength specificity; back-downs for phase-specific volume. RPE takes precedence over planned weight.':'')+(focus?' Technique focus: '+focus.cue:''),targetRpe:rpe,repsMin:reps,repsMax:reps,rest:assessment?240:180,prescribedKg:kg,prescribedReps:reps,
 sets:[...warmups(kg,p,w,e.lift),{weight:kg,reps,type:'Top Set',...(assessment?{sxAssessmentAttempt:1}:{})},...Array.from({length:count},()=>({weight:back,reps:backReps,type:'Backdown Set'}))]};
 });
 const blocked=exercises.some(e=>p.paused.includes(norm(e.lift||e.name))||p.paused.includes(norm(e.name))||e.role==='primary'&&p.excluded.includes(norm(e.name)));
 return {...day,week:w,phase:phaseFor(p,w),recovery:rec,blocked,exercises};
}
// The long-block methodology owns its main lifts. The original AscensionX
// planner owns assistance selection, loading, technique and coverage.
function calibrateSecondary(p,w,day,e,history){
 if(!modern(p)||e.role!=='secondary'||recoveryFor(p,w)||testFor(p,w))return e;
 const planned=e.sets.find(z=>z.type==='Working Set'),cap=num(planned?.weight);
 if(!(cap>0)||!e.lift)return e;
 const records=[];
 for(const s of history||[])for(const x of s.exercises||[]){
  const l=x.programmeLink,week=Number(l?.week);
  if(l?.system!=='adaptive-block'||l.programmeId!==p.id||l.role!=='secondary'||l.lift!==e.lift||l.dayId!==day.id||l.recovery||week<1||week>=w||recoveryFor(p,week)||x.equipmentId||norm(x.name)!==norm(e.name)||norm(l.exerciseName)!==norm(e.name))continue;
  const done=(x.sets||[]).filter(z=>z.done===true&&/^(?:working set|working)$/i.test(z.type||'Working Set'));
  const usable=done.filter(z=>validRpe(z)&&num(z.reps)>=2&&num(z.reps)<=10);
  if(usable.length)records.push({week,date:Date.parse(s.date)||0,done,usable});
 }
 records.sort((a,b)=>b.week-a.week||b.date-a.date);
 const prior=records[0];if(!prior)return e;
 const last=prior.usable.at(-1),weight=num(last.weight),reps=num(last.reps),rpe=num(last.rpe);
 const estimated=weight*(1+(reps+10-rpe)/30)/(1+(num(planned.reps)+10-e.targetRpe)/30);
 // The phase-specific planned secondary load is a ceiling, not a floor.
 // One hard/partial set cannot create a higher support or primary prescription.
 const controlled=r=>r&&r.done.length>=e.sets.filter(z=>z.type==='Working Set').length&&r.done.length===r.usable.length&&r.usable.every(z=>num(z.weight)===weight&&num(z.reps)>=num(planned.reps)&&num(z.rpe)<=e.targetRpe-.5);
 const earlier=records.find(r=>r.week<prior.week);
 const earned=controlled(prior)&&controlled(earlier)&&prior.week===w-1&&earlier.week===w-2;
 const next=Math.max(20,Math.floor(Math.min(cap,weight+(earned?5:0),estimated)/5)*5);
 const kg=prior.done.at(-1)===last?Math.min(cap,next):Math.min(cap,Math.floor(weight*.95/5)*5);
 if(!(kg>0))return e;
 return {...e,reason:e.reason+' CORE secondary calibration: week '+prior.week+' '+weight+' kg × '+reps+' @ RPE '+rpe+'; '+kg+' kg at target RPE '+e.targetRpe+(earned?' after two controlled exposures':'')+' (phase ceiling '+cap+' kg; no primary TM credit).',
  sets:e.sets.map(z=>z.type==='Working Set'?{...z,weight:kg}:z)};
}
function inheritAssistance(p,w,sessions,history){
 const pb=p.mode==='powerbuilding',rec=recoveryFor(p,w);
 if(![3,4,5].includes(p.coreVersion)||testFor(p,w)||!pb&&w>=11&&!rec)return {sessions,inherited:null};
 const effortWeek=rec?6:pb?((w-1)%4)+1:w<=4?Math.min(3,w):w<=8?4:5;
 const tms=Object.fromEntries(selected(p).map(l=>[l,trainingMax(p,l,history,w).tm]));
 const primaryCounts=Object.fromEntries(sessions.flatMap(d=>d.exercises.filter(e=>e.role==='primary').map(e=>[e.lift,core.workingCount(e)])));
 let equipment={};try{equipment=root.SXAscensionAdaptive?.equipmentRules?.(root.localStorage)||{}}catch(_){}
 const inherited=core.inheritedSupport({goal:p.mode,days:p.days,week:w,effortWeek,tms,...(modern(p)?{lifts:selected(p)}:{}),primaryCounts,programmeId:p.id,weakPoints:p.weakPoints,lowReadiness:p.lowReadiness},history,equipment);
 function convert(e,lift,day){
  const parent=e.sourceLift==='Support'?(/squat/i.test(e.name)?'Back Squat':/bench/i.test(e.name)?'Bench Press':null):lift;
  const technique=Boolean(e.weakPointTechnique||e.deloadSupport||e.name==='Bench Press'&&parent==='Bench Press'||e.name==='Pause Squat'&&parent==='Back Squat');
  const selected=e.tmPercent&&parent&&(!e.weakPointTechnique||e.deloadSupport||!(Number(e.suggestedKg)>0))?Math.round(tms[parent]*e.tmPercent/100/2.5)*2.5:Number(e.suggestedKg)>0?Number(e.suggestedKg):'';
  const count=phased(p)&&w>=9&&w<=10?Math.min(2,Math.max(1,Number(e.sets)||1)):Math.max(1,Number(e.sets)||1),reps=Number(e.targetReps||e.min)||8;
  const cautious=p.movementPolicy===1&&w<=2&&!technique&&!rec&&(p.successor?.responses||[]).some(r=>r.goal===p.mode&&r.role==='assistance'&&r.status==='repeated-difficulty'&&norm(r.name)===norm(e.name)&&r.equipment);
  const plannedTarget=Math.max(6,Math.min(phased(p)&&w>=9&&w<=10?7:10,(Number(e.targetRpe)||7)-(cautious?.5:0)));
  // Preserve the fixed RDL and all technique doses. Do not guess equipment
  // increments or reduce set count below inherited coverage requirements.
  const limited=p.adaptiveSupportLimit&&!technique&&e.name!=='Romanian Deadlift'&&!e.fixedDeadliftRdl&&!rec&&plannedTarget>7;
  const target=limited?7:plannedTarget;
  return {name:e.name,role:technique?'secondary':'assistance',...(technique&&parent?{lift:parent}:{}),targetRpe:target,repsMin:Number(e.min)||reps,repsMax:Number(e.max)||reps,rest:e.rest||120,reason:limited?'Recovery response: cap assistance effort at RPE 7; choose a suitable available load if needed.':cautious?'Prior-cycle repeated difficulty: conservative initial effort; calibrate on current equipment.':e.reason||'Inherited AscensionX assistance.',protectedPrescription:true,distributable:p.movementPolicy===1&&!technique&&e.name!=='Romanian Deadlift'&&!e.tmPercent&&!e.equipmentId,weakPointTechnique:!!e.weakPointTechnique,deloadSupport:!!e.deloadSupport,sets:Array.from({length:count},()=>({weight:selected,reps,type:'Working Set'}))};
 }
 let support=0;
 const mapped=sessions.map(d=>{
  const primary=d.exercises.find(e=>e.role==='primary'),lift=primary?.lift;
  const slot=lift?inherited.slots.find(s=>s.lift===lift):inherited.slots.filter(s=>!s.lift)[support++];
  if(!slot||rec&&!primary&&!modern(p))return d;
  let extra=slot.exercises.filter(e=>!p.excluded.includes(norm(e.name))).map(e=>convert(e,lift,d));
  if(p.movementPolicy===1){
   extra=extra.map(e=>{
    if(!e.distributable||!p.preferredExercises?.length)return e;
    const info=core.profile(e.name),detail=core.exerciseIntelligence.get(e.name);
    const candidate=p.preferredExercises.find(n=>!p.excluded.includes(norm(n))&&!slot.exercises.some(z=>norm(z.name)===norm(n))&&core.profile(n)?.primary===info?.primary&&core.exerciseIntelligence.get(n)?.pattern===detail?.pattern&&core.exerciseIntelligence.get(n)?.equipment===detail?.equipment);
    return candidate?{...e,name:candidate,sets:e.sets.map(z=>({...z,weight:''})),reason:'Athlete preferred equivalent movement; select load at target effort.'}:e;
   }).filter((e,i,a)=>a.findIndex(x=>norm(x.name)===norm(e.name))===i);
  }
  if(modern(p))extra=extra.filter(e=>!e.lift||selected(p).includes(e.lift)).map(e=>({...e,sets:e.sets.map(z=>({...z,weight:e.role==='secondary'&&Number(z.weight)>0?roundFor(p,Number(z.weight)):z.weight}))}));
  // Preserve a user-selected secondary bench in the three-day methodology
  // if the inherited plan has no equivalent exposure; avoid duplicate
  // variants and additional technique work in recovery.
  if(lift==='Back Squat'&&p.days===3&&!rec&&!extra.some(e=>e.lift==='Bench Press'))extra=[...d.exercises.filter(e=>e.role==='secondary'&&e.lift==='Bench Press'),...extra];
  // The original three-lift planner uses squat/bench/deadlift then support.
  // Keep additional support conservative where the actual dates are unknown.
  if(!primary&&!modern(p)){const schedule=p.trainingDays||[],dow={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6},i=sessions.indexOf(d);const closeLower=sessions.some((s,j)=>s.exercises.some(e=>e.role==='primary'&&['Back Squat','Deadlift'].includes(e.lift))&&[0,1,6].includes((dow[schedule[i]]-dow[schedule[j]]+7)%7));if(schedule.length!==sessions.length||closeLower||p.lowReadiness)extra=extra.filter(e=>e.lift!=='Back Squat');}
  if(!primary&&!extra.length){if(!modern(p))return d;extra=[accessory(p,a('Iso-Lateral Row',2,10,12,4),w,history),accessory(p,a('Seated Leg Curl',2,10,15,4),w,history)].filter(e=>!p.excluded.includes(norm(e.name)));}
  const exercises=[...d.exercises.filter(e=>e.role==='primary'),...extra.map(e=>calibrateSecondary(p,w,d,e,history))];
  const blocked=d.blocked||exercises.some(e=>p.paused.includes(norm(e.lift||e.name))||p.paused.includes(norm(e.name)));
  return {...d,exercises,blocked};
 });
 return {sessions:mapped,inherited:{source:inherited.source,effortWeek,coverage:modern(p)?inherited.coverage:core.inheritedCoverage(mapped,effortWeek)}};
}
// A high-effort unplanned test creates a bounded next-training-week support
// guard, not a diagnosis or a direct primary load/1RM change. A logged
// session and a fixed RDL or protected technical dose remain authoritative.
function deviationReview(p,history=[]){
 return phased(p)&&deviation?deviation.analyseHistory(history,{programmeId:p.id,plan:p}).filter(r=>r.kind!=='as-prescribed'):[];
}
function deviationGuard(p,w,sessions,history){
 const risks=phased(p)&&deviation?deviation.nextWeekRisk(history,p,w):[];
 const families=new Set(risks.map(r=>r.family));
 const changes=[];
 if(!families.size||recoveryFor(p,w)||testFor(p,w))return {sessions,risks,changes};
 const affected=e=>{
  if(e.lift&&families.has(deviation.family(e.lift)))return true;
  const info=core.profile(e.name),p=core.exerciseIntelligence.get(e.name);
  return families.has('lower')&&['Quads','Hamstrings','Glutes','Calves','Adductors'].includes(info?.primary)||
   families.has('press')&&(['Chest','Triceps'].includes(info?.primary)||/^(?:horizontal-press|incline-press|vertical-press|dip)$/.test(p?.pattern||''));
 };
 const mapped=sessions.map(d=>{
  if(d.blocked||history.some(s=>(s.exercises||[]).some(e=>e.programmeLink?.system==='adaptive-block'&&e.programmeLink.programmeId===p.id&&Number(e.programmeLink.week)===w&&e.programmeLink.dayId===d.id&&setsFor(e).length)))return d;
  return {...d,exercises:d.exercises.map(e=>{
   if(!affected(e))return e;
   const note='Recent high-effort unplanned singles: review recovery; do not chase another maximal effort.';
   if(e.role==='primary'||e.role==='secondary')return {...e,reason:e.reason+' '+note};
   if(e.role!=='assistance'||norm(e.name)==='romaniandeadlift'||e.weakPointTechnique||e.deloadSupport)return e;
   if(e.targetRpe>7)changes.push({day:d.id,name:e.name,fromRpe:e.targetRpe,toRpe:7});
   // Hold baseline set count for the affected movement; do not add volume
   // while recovery is uncertain. Load remains guided by the new target RPE.
   return {...e,targetRpe:Math.min(e.targetRpe,7),protectedPrescription:true,reason:e.reason+' '+note+' Hold baseline sets; assistance RPE capped at 7.'};
  })};
 });
 return {sessions:mapped,risks,changes};
}
function prescribeWeek(p,w,history=[]){
 p=settingsAt(p,w);
 const feedback=modern(p)?recoveryFeedback(p,w,history):null;
 // Only derive an ephemeral week-specific plan; stored prescriptions and
 // previously saved workout snapshots are never mutated.
 if(modern(p))p={...p,weakPoints:weaknessesFor(p,w),lowReadiness:feedback.limited,primaryLimited:feedback.primaryLimited,adaptiveSupportLimit:feedback.limited&&(p.feedbackVersion===1||(p.capacityReports||[]).some(x=>x.week===w&&x.capacity==='reduced'))};
 const baseline=template(p,w).map(d=>prescribeBase(p,w,d.id,history)).filter(Boolean);
 const {sessions,inherited}=inheritAssistance(p,w,baseline,history);
 const usable=modern(p)?sessions.map(d=>d.exercises.length?d:{...d,blocked:true}):sessions;
 let distributed={sessions:usable,before:0,after:0,changes:[]};
 if(p.movementPolicy===1&&!recoveryFor(p,w)&&!testFor(p,w)){
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],offsets=p.trainingDays?.length===p.days?p.trainingDays.map(d=>days.indexOf(d)).sort((a,b)=>a-b):({3:[0,2,5],4:[0,2,4,5],5:[0,1,3,4,5]})[p.days];
  // Never move an exercise out of an already saved session or an established
  // logged day slot. All completed history remains authoritative.
  distributed=core.redistributeMovement(usable,{offsets,locked:d=>history.some(s=>sessionComplete(s,p,w,d)),protect:(d,e)=>history.some(s=>(s.exercises||[]).some(x=>x.programmeLink?.programmeId===p.id&&x.programmeLink?.dayId===d.id&&norm(x.name)===norm(e.name)&&x.sets?.some(z=>z.done===true)))});
 }
 const guard=deviationGuard(p,w,distributed.sessions,history);
 const comparable=phased(p)&&deviation?deviation.comparableHistory(history,{programmeId:p.id,plan:p}):history;
 const result=core.optimiseWeek(guard.sessions,comparable,{goal:p.mode,programmeId:p.id,week:w,experience:p.experience,trainingDays:p.trainingDays,lowReadiness:p.lowReadiness,recovery:recoveryFor(p,w)||p.mode==='powerlifting'&&w>=11,assessment:testFor(p,w),enabled:[2,3,4,5].includes(p.coreVersion),allowIncrease:p.mode==='powerbuilding'||(phased(p)?w<=3:w<=4),maxSets:4});
 return {...result,inherited,recoveryFeedback:feedback,deviationGuard:{risks:guard.risks,changes:guard.changes},movementDistribution:{before:distributed.before,after:distributed.after,changes:distributed.changes,heuristic:true},blockReview:core.reviewBlock(comparable,{programmeId:p.id,beforeWeek:w,lowReadiness:p.lowReadiness}),architecture:core.architecture.audit(result.sessions,{requiredLifts:selected(p),maxVariations:2,allowEmpty:recoveryFor(p,w)})};
}
function prescribe(p,w,dayId,history=[]){
 if(!p||!Number.isInteger(w)||w<1||w>p.weeks)return null;
 return prescribeWeek(p,w,history).sessions.find(d=>d.id===dayId)||null;
}
function logger(p,day){
 if(!day||day.blocked)throw Error('This session contains a restricted movement. Review it before training.');
 if(!day.exercises.length)throw Error('No exercises prescribed; review the programme.');
 const expected=day.exercises.map(e=>({name:e.name,role:e.role,count:e.sets.filter(s=>s.type!=='Warm-up').length}));
 return day.exercises.map(e=>({name:e.name,rest:e.rest,notes:day.phase+' · Week '+day.week+' · '+(phased(p)&&e.role==='primary'?'Top set RPE '+e.targetRpe+(e.sets.some(s=>s.type==='Backdown Set')?' · Back-down RPE '+e.backRpe:''):e.repsMin+'–'+e.repsMax+' reps · Target RPE '+e.targetRpe)+' · '+e.reason,
 programmeLink:{system:'adaptive-block',programmeId:p.id,mode:p.mode,...(phased(p)?{goal:'powerlifting',periodisedVersion:1}:{}),dayId:day.id,week:day.week,exerciseName:e.name,role:e.role,lift:e.lift||null,expected,plannedSets:expected.find(x=>x.name===e.name).count,repsMin:e.repsMin,repsMax:e.repsMax,targetRpe:e.targetRpe,prescribedKg:e.prescribedKg,prescribedReps:e.prescribedReps,plannedWorkingSets:e.sets.filter(s=>s.type!=='Warm-up').map(s=>({weight:s.weight,reps:s.reps})),...(phased(p)&&e.role==='primary'&&e.oneRM?{referenceOneRM:e.oneRM}:{}),recovery:day.recovery,adaptive:e.role==='assistance'&&!day.recovery&&!(e.protectedPrescription&&e.name==='Romanian Deadlift'),protectedPrescription:e.protectedPrescription===true,...(e.assessment?{assessment:e.assessment}:{})},
 sets:e.sets.map(s=>({...s,weight:String(s.weight),reps:String(s.reps),rpe:'',done:false}))}));
}
root.SXAdaptiveBlocks=Object.freeze({KEY,LIFTS,choices,techniqueOptions:core.techniqueOptions,PL,PL12,PL12_PHASED,PB,allLifts,selected,phaseFor,create,duplicateClassic,read,save,active,periodisedPlans,addCycle,deleteCycle,resumeCycle,hasDraft,settingsAt,editWeek,editCycle,phase,template,progress,trainingMax,prescribe,prescribeWeek,logger,sessionComplete,feedbackWeek,weaknessesFor,setFeedback,recordTechniqueReview,recoveryFeedback,deviationReview,upgradePhasePlans,assessmentConfig,assessmentNext});
})(typeof window!=='undefined'?window:globalThis);

