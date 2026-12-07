/* Independent adaptive Powerlifting and Powerbuilding. Completed logger history is the source of truth. */
(function(root){
'use strict';
const core=root.SXCore||(typeof require==='function'?require('../core/programming-engine.js'):null);
const KEY='sx_adaptive_blocks_v1', LIFTS=['Back Squat','Bench Press','Deadlift'];
const PL=[
[72.5,6,67.5,3,6,7],[75,6,70,4,6,7],[77.5,5,72.5,4,5,7.5],[80,5,75,4,5,8],[77.5,4,70,2,4,7],
[82.5,4,75,3,4,7],[85,3,77.5,3,3,7.5],[87.5,3,80,3,3,8],[90,2,82.5,3,2,8],[92.5,1,85,2,2,8.5],
[92.5,1,82.5,2,2,8],[95,1,85,2,1,8.5],[72.5,2,65,1,2,6],[87.5,1,0,0,0,8]];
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
function template(p,w){
 const pb=p.mode==='powerbuilding',test=!pb&&w===14;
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
 return days.map(day=>({...day,exercises:day.exercises.filter(e=>e.role==='primary'||!p.excluded.includes(norm(e.name))).filter(e=>pb||w<11||e.role!=='secondary')}));
}
function create(o){
 if(!['powerlifting','powerbuilding'].includes(o?.mode)||![3,4,5].includes(Number(o.days)))throw Error('Choose a training system and 3–5 days.');
 const tms={};for(const lift of LIFTS){const n=num(o.tms?.[lift]);if(!(n>=25&&n<=600))throw Error('Enter a valid training max for '+lift+'.');tms[lift]=round(n);}
 const technique={},weakPoints={};for(const lift of LIFTS){
 const selected=core.selectTechnique(lift,o.weakPoints?.[lift]);
 if(selected){weakPoints[lift]=selected.id;const mapped=selected.exercise==='Paused Back Squat'?'Pause Squat':selected.exercise;if(mapped&&choices[lift].includes(mapped))technique[lift]=mapped;}
 if(choices[lift].includes(o.technique?.[lift]))technique[lift]=o.technique[lift];
 }
 const trainingDays=Array.isArray(o.trainingDays)?o.trainingDays.filter(x=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].includes(x)):[];
 if(trainingDays.length&&(trainingDays.length!==Number(o.days)||new Set(trainingDays).size!==trainingDays.length))throw Error('Choose exactly '+Number(o.days)+' distinct training days, or leave the schedule unspecified.');
 return {id:uid(),mode:o.mode,days:Number(o.days),weeks:o.mode==='powerlifting'?14:12,tms,technique,weakPoints,trainingDays,experience:['beginner','intermediate','advanced'].includes(o.experience)?o.experience:'intermediate',lowReadiness:o.readiness==='limited',coreVersion:2,excluded:[],paused:[],createdAt:new Date().toISOString()};
}
function read(storage=root.localStorage){try{const s=JSON.parse(storage.getItem(KEY)||'null');if(s?.version===1&&Array.isArray(s.programmes))return s;}catch(_){}return {version:1,activeId:null,programmes:[]};}
function save(s,storage=root.localStorage){storage.setItem(KEY,JSON.stringify(s));return s;}
function active(s=read()){return s.programmes.find(p=>p.id===s.activeId)||null;}
function matches(ex,planId,w,dayId,name){const l=ex?.programmeLink;return l?.system==='adaptive-block'&&l.programmeId===planId&&Number(l.week)===w&&l.dayId===dayId&&norm(ex.name)===norm(name)&&norm(l.exerciseName)===norm(name);}
function setsFor(ex){return (ex?.sets||[]).filter(s=>valid(s)&&!/^warm.?up$/i.test(s.type||''));}
function sessionComplete(session,p,w,day){
 const linked=(session.exercises||[]).filter(e=>e.programmeLink?.system==='adaptive-block'&&e.programmeLink.programmeId===p.id&&Number(e.programmeLink.week)===w&&e.programmeLink.dayId===day.id);
 if(!linked.length)return false;
 const meta=linked[0].programmeLink;
 // Snapshot the exact prescribed exercises at import; later exclusions cannot rewrite history.
 const expected=meta.expected;
 if(!Array.isArray(expected)||!expected.length||!expected.some(x=>x.role==='primary'||x.role==='secondary'||x.role==='assistance'))return false;
 return expected.every(x=>linked.some(e=>matches(e,p.id,w,day.id,x.name)&&setsFor(e).length>=x.count));
}
function progress(p,history=[]){
 let total=0,completed=0,next=null;
 for(let w=1;w<=p.weeks;w++)for(const day of template(p,w)){
 total++;const done=history.some(s=>sessionComplete(s,p,w,day));if(done)completed++;else if(!next)next={week:w,day};
 }return {next,total,completed,finished:!next};
}
function estimated(s){return num(s.weight)*(1+(Math.min(10,num(s.reps))+10-num(s.rpe))/30);}
function evidence(p,lift,history,before){
 const found=new Map();
 for(const s of history||[])for(const ex of s.exercises||[]){
 const l=ex.programmeLink,w=Number(l?.week);
 if(!(w>=1&&w<before)||l?.role!=='primary'||l.lift!==lift||!matches(ex,p.id,w,l.dayId,lift)||recovery(p.mode,w)||p.mode==='powerlifting'&&w>=13)continue;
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
 let tm=p.tms[lift],prior=null,reason='Starting training max retained.',last=null;
 for(const e of evidence(p,lift,history,before)){
 const reps=num(e.top.reps),rpe=num(e.top.rpe),load=num(e.top.weight);
 const hard=core.assessTop({reps:e.reps,rpe:e.target},{reps,rpe,kg:load}).hard;
 const eligible=reps<=10&&load>=e.kg-0.01&&reps>=e.reps&&rpe<=e.target-.5&&e.estimate>=tm+2.5;
 const strong=eligible&&core.assessTop({reps:e.reps,rpe:e.target},{reps,rpe,kg:load}).strong;
 const moderate=eligible&&prior?.eligible&&prior.week===e.week-1;
 if(hard){tm=Math.max(round(p.tms[lift]*.85),tm-2.5);reason='Difficult exposure: reduced training reference and review recovery.';}
 else if((strong||moderate)&&!(p.mode==='powerlifting'&&e.week>=11)){tm=Math.min(tm+2.5,round(p.tms[lift]*1.10));reason='Earned conservative increase from '+(strong?'extra reps at lower effort.':'two consecutive low-effort exposures.');}
 else reason='Retain training reference; continue planned progression.';
 prior={eligible:eligible&&!hard,week:e.week};last=e;
 }
 return {tm,reason,last};
}
function warmups(top){
 const vals=[.45,.6,.75,.87].map(x=>Math.round(top*x/5)*5).filter(x=>x>=20&&x<top);
 return [...new Set(vals)].map((weight,i)=>({weight,reps:[5,3,2,1][i],type:'Warm-up'}));
}
function accessory(p,e,w,history){
 let kg=0,suggestion='',sets=e.sets,rir=e.rir;
 const pb=p.mode==='powerbuilding',rec=recovery(p.mode,w);
 if(rec){sets=Math.max(1,Math.ceil(sets*.5));rir=4;}
 else if(!pb&&w>=11){sets=1;rir=4;}
 else if(!pb&&w>=6){sets=Math.min(2,sets);rir=Math.max(2,rir);}
 else if(!pb){sets=Math.min(3,sets);rir=Math.max(3,rir);}
 const h=(history||[]).slice().sort((x,y)=>(Date.parse(y.date)||0)-(Date.parse(x.date)||0));
 for(const s of h){const old=(s.exercises||[]).find(x=>norm(x.name)===norm(e.name)&&!x.equipmentId&&!root.SXAdaptiveSetGuidance?.recoveryExercise?.(x,s)&&!(x.programmeLink?.system==='adaptive-block'&&(x.programmeLink.programmeId===p.id&&Number(x.programmeLink.week)>=w||x.programmeLink.recovery)));
 if(!old)continue;
 const done=setsFor(old).filter(validRpe);if(!done.length)continue;
 const good=done.filter(x=>num(x.reps)>=e.min&&num(x.rpe)<=8.5);if(!good.length)continue;
 const result=root.SXAdaptiveSetGuidance?.sessionLoad?.(e.name,done,{min:e.min,max:e.max,target:10-rir,count:sets,late:rec||!pb&&w>=11});
 kg=rec||!pb&&w>=11?num(good.at(-1).weight):result?.weight??num(good.at(-1).weight);
 suggestion=rec||!pb&&w>=11?'Choose a lighter available weight if needed to stay at recovery RPE.':result?.increaseSuggested?'Consider the next available equipment weight.':'Retain the latest successful load.';break;}
 return {name:e.name,role:'assistance',targetRpe:10-rir,repsMin:e.min,repsMax:e.max,rest:e.rest||120,reason:suggestion||'Choose a comfortable starting load at target effort.',sets:Array.from({length:sets},()=>({weight:kg||'',reps:e.min,type:'Working Set'}))};
}
function prescribeBase(p,w,dayId,history=[]){
 if(!p||!Number.isInteger(w)||w<1||w>p.weeks)return null;
 const day=template(p,w).find(d=>d.id===dayId);if(!day)return null;
 const rec=recovery(p.mode,w),row=(p.mode==='powerlifting'?PL:PB)[w-1];
 const exercises=day.exercises.map(e=>{
 if(!e.role)return accessory(p,e,w,history);
 const t=trainingMax(p,e.lift,history,w),tm=t.tm;
 const focus=core.selectTechnique(e.lift,p.weakPoints?.[e.lift]);
 if(e.role==='secondary'){
 const kg=round(tm*(rec ? .55 : p.mode==='powerbuilding' ? .65 : w<=5 ? .65 : .70));
 return {...e,targetRpe:rec?6:7,repsMin:rec?4:5,repsMax:rec?4:5,rest:180,reason:'Submaximal technique exposure; no primary TM feedback.',sets:[...warmups(kg),...Array.from({length:rec?1:2},()=>({weight:kg,reps:rec?4:5,type:'Working Set'}))]};
 }
 const [pct,reps,bpct,count,breps,rpe]=row;
 const test=p.mode==='powerlifting'&&w===14;
 // Retest uses a conservative opening single; no automatic maximal attempt.
 const ref=test?Math.min(tm,t.last?.estimate||tm):tm;
 let kg=round(ref*pct/100);
 // An unusually hard prior set must not lead to a larger upcoming load.
 if(t.last&&t.last.week===w-1&&(num(t.last.top.rpe)>t.last.target+1||num(t.last.top.reps)<t.last.reps))kg=Math.min(kg,round(num(t.last.top.weight)*.975));
 const back=bpct?Math.min(round(tm*bpct/100),kg):0;
 return {...e,tm,reason:t.reason+(focus?' Technique focus: '+focus.cue:''),targetRpe:rpe,repsMin:reps,repsMax:reps,rest:180,prescribedKg:kg,prescribedReps:reps,
 sets:[...warmups(kg),{weight:kg,reps,type:'Top Set'},...Array.from({length:count},()=>({weight:back,reps:breps,type:'Backdown Set'}))]};
 });
 const blocked=exercises.some(e=>p.paused.includes(norm(e.lift||e.name))||p.paused.includes(norm(e.name))||e.role==='primary'&&p.excluded.includes(norm(e.name)));
 return {...day,week:w,phase:phase(p.mode,w),recovery:rec,blocked,exercises};
}
function prescribeWeek(p,w,history=[]){
 const sessions=template(p,w).map(d=>prescribeBase(p,w,d.id,history)).filter(Boolean);
 return core.optimiseWeek(sessions,history,{goal:p.mode,programmeId:p.id,week:w,experience:p.experience,trainingDays:p.trainingDays,lowReadiness:p.lowReadiness,recovery:recovery(p.mode,w)||p.mode==='powerlifting'&&w>=11,assessment:p.mode==='powerlifting'&&w===14,enabled:p.coreVersion===2,allowIncrease:p.mode==='powerbuilding'||w<=4,maxSets:4});
}
function prescribe(p,w,dayId,history=[]){
 if(!p||!Number.isInteger(w)||w<1||w>p.weeks)return null;
 return prescribeWeek(p,w,history).sessions.find(d=>d.id===dayId)||null;
}
function logger(p,day){
 if(!day||day.blocked)throw Error('This session contains a restricted movement. Review it before training.');
 const expected=day.exercises.map(e=>({name:e.name,role:e.role,count:e.sets.filter(s=>s.type!=='Warm-up').length}));
 return day.exercises.map(e=>({name:e.name,rest:e.rest,notes:day.phase+' · Week '+day.week+' · '+e.repsMin+'–'+e.repsMax+' reps · Target RPE '+e.targetRpe+' · '+e.reason,
 programmeLink:{system:'adaptive-block',programmeId:p.id,mode:p.mode,dayId:day.id,week:day.week,exerciseName:e.name,role:e.role,lift:e.lift||null,expected,plannedSets:expected.find(x=>x.name===e.name).count,repsMin:e.repsMin,repsMax:e.repsMax,targetRpe:e.targetRpe,prescribedKg:e.prescribedKg,prescribedReps:e.prescribedReps,recovery:day.recovery,adaptive:e.role==='assistance'&&!day.recovery},
 sets:e.sets.map(s=>({...s,weight:String(s.weight),reps:String(s.reps),rpe:'',done:false}))}));
}
root.SXAdaptiveBlocks=Object.freeze({KEY,LIFTS,choices,techniqueOptions:core.techniqueOptions,PL,PB,create,read,save,active,phase,template,progress,trainingMax,prescribe,prescribeWeek,logger,sessionComplete});
})(typeof window!=='undefined'?window:globalThis);
