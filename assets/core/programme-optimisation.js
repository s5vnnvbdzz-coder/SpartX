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
