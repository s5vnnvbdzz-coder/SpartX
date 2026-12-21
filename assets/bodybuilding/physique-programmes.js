/* AestheticX / HybridX: native SpartanX adapter to CORE's POWER methodology.
   Owns only new programme storage; the existing logger owns completed workouts. */
(function(root){
'use strict';
const core=root.SXCore,P=core?.powerProgramme;
if(!P)return;
const KEY='sx_physique_programmes_v1',modes=['aesthetic','hybrid'];
const names={aesthetic:'AestheticX',hybrid:'HybridX'};
const MUSCLE_PRIORITIES=['Balanced','Chest','Back','Quads','Hamstrings','Glutes','Front delts','Side delts','Rear delts','Biceps','Triceps','Calves','Core'];
const label=m=>names[m]||'Programme';
const canonical=n=>({'Squat':'Back Squat','Calf Raise':'Standing Calf Raise','Triceps Pushdown':'Triceps Pushdown (Bar)','Back Extension':'45° Back Extension','Dumbbell Shoulder Press':'Seated Dumbbell Shoulder Press'}[n]||n);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(storage=root.localStorage)=>{try{const s=JSON.parse(storage.getItem(KEY)||'null');if(s?.version===1&&Array.isArray(s.programmes)&&s.active)return s;}catch(_){}return {version:1,active:{},programmes:[]};};
const save=(s,storage=root.localStorage)=>{storage.setItem(KEY,JSON.stringify(s));return s;};
const active=(mode,s=read())=>s.programmes.find(p=>p.id===s.active[mode]&&p.mode===mode)||null;
const find=(id,s=read())=>s.programmes.find(p=>p.id===id)||null;
// Only retain an observed productive split when a completed comparable programme
// supports it and the shared architecture ranker finds it near the best candidate.
function priorArchitecture(config,programmes=[],history=[]){
 if(config.goal!=='bodybuilding'||!core.responseProfile)return null;
 const eligible=programmes.filter(p=>p?.mode==='aesthetic'&&p.days===config.days&&p.config?.experience===config.experience&&(p.config.musclePriority||'Balanced')===config.musclePriority&&P.splitOptions(config.days).includes(p.config.split)&&progress(p,history).finished).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
 for(const p of eligible){
  const linked=history.map(s=>({...s,exercises:(s.exercises||[]).filter(e=>e.programmeLink?.programmeId===p.id)}));
  const model=core.responseProfile(linked,{goal:'bodybuilding'});
  const evidence=model.exposures.filter(x=>x.known&&!x.recovery);
  const improving=model.exerciseResponses.filter(x=>x.status==='improving');
  if(evidence.length>=12&&improving.length>=2&&evidence.filter(x=>x.controlled).length/evidence.length>=.7&&model.exerciseResponses.filter(x=>x.status==='repeated-difficulty').length<=1)
   return {split:p.config.split,programmeId:p.id,observations:evidence.length,improving:improving.length,reason:'Completed comparable prior programme with controlled effort and improving exercise performance; retain only if still near the best valid candidate.'};
 }
 return null;
}
function create(o){
 if(!modes.includes(o.mode)||![3,4,5].includes(Number(o.days)))throw Error('Choose a programme and 3–5 days.');
 if(!['beginner','intermediate','experienced','advanced'].includes(o.experience))throw Error('Choose your training experience.');
 const config=P.makeConfig();config.days=Number(o.days);config.experience=o.experience;config.goal=o.mode==='aesthetic'?'bodybuilding':'powerbuilding';config.coreOptimisation='0.5.0';
 config.movementPolicy=1;
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];const schedule=Array.isArray(o.trainingDays)?o.trainingDays:[];
 if(schedule.length&&(schedule.length!==config.days||new Set(schedule).size!==schedule.length||schedule.some(d=>!days.includes(d))))throw Error('Choose exactly '+config.days+' distinct weekdays, or leave days unspecified.');
 config.trainingDays=days.filter(d=>schedule.includes(d));
 const validNames=Object.keys(P.META).filter(n=>!P.LIFTS.includes(n)),parse=v=>[...new Set((Array.isArray(v)?v:String(v||'').split(',')).map(n=>String(n).trim()).filter(Boolean).map(n=>{const found=validNames.find(x=>x.toLowerCase()===n.toLowerCase()||canonical(x).toLowerCase()===n.toLowerCase());if(!found)throw Error('Unknown assistance exercise: '+n);return found;}))];
 config.preferredExercises=parse(o.preferredExercises);config.excludedExercises=parse(o.excludedExercises);
 if(config.preferredExercises.some(n=>config.excludedExercises.includes(n)))throw Error('An exercise cannot be both preferred and excluded.');
 config.successor=core.successorProfile(o.history||[],{experience:o.experience,preferred:config.preferredExercises.map(canonical),excluded:config.excludedExercises.map(canonical)});

 if(o.mode==='hybrid')config.corePolicyVersion='1.0'; // Existing validated native future-assistance recovery policy; new programmes only.
 if(o.mode==='aesthetic'){config.corePolicyVersion='1.0';config.adaptivePeriodisation='1.1';config.musclePriority=MUSCLE_PRIORITIES.includes(o.priority)?o.priority:'Balanced';}
 for(const n of P.LIFTS){
  const enabled=o.mode==='hybrid'&&!!o.lifts?.[n]?.active;
  const max=Number(o.lifts?.[n]?.max);
  if(enabled&&(!Number.isFinite(max)||max<20||max>600))throw Error('Enter a valid 1RM in kg for '+canonical(n)+'.');
  config.lifts[n]={active:enabled,max:enabled?max:null,source:enabled?'athlete 1RM':null,added:0,history:[]};
 }
 if(o.mode==='hybrid'&&!P.LIFTS.some(n=>config.lifts[n].active))throw Error('Select at least one strength lift.');
 const prior=priorArchitecture(config,Array.isArray(o.previousProgrammes)?o.previousProgrammes:[],Array.isArray(o.history)?o.history:[]);
 if(prior)config.athleteArchitectureEvidence=prior;
 const selected=P.chooseProgramme(config);
 if(selected?.plan.some(d=>d.exercises.some(e=>config.excludedExercises.includes(e.name))))throw Error('CORE could not maintain all required muscle coverage with those exclusions. Review exercise preferences.');
 if(!selected||selected.issues.length)throw Error('CORE could not validate this configuration: '+(selected?.issues||[]).join('; '));
 return {id:'sxphys-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),mode:o.mode,days:config.days,weeks:12,config,baseline:selected.plan,createdAt:new Date().toISOString()};
}
const valid=s=>s?.done===true&&s.weight!==''&&Number(s.weight)>0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&!/^warm[\s-]*up$/i.test(s.type||'');
const same=(e,p,slot)=>{const l=e?.programmeLink;return l?.system==='adaptive-block'&&l.programmeId===p.id&&Number(l.slot)===slot;};
function decisionLink(value,slot){
 if(!value||!['recovery','volume','hold','plateau','phase-recovery'].includes(value.kind)||!Number.isInteger(value.anchor)||value.anchor<0||value.anchor>=slot)return null;
 return {kind:value.kind,anchor:value.anchor,reason:String(value.reason||'').slice(0,300)};
}
function record(p,slot,session){
 const linked=(session.exercises||[]).filter(e=>same(e,p,slot));
 const expected=linked[0]?.programmeLink?.expected;
 if(!Array.isArray(expected)||!expected.length||!expected.every(x=>linked.some(e=>e.name===x.name&&e.programmeLink.exerciseName===x.name&&(e.sets||[]).filter(valid).length>=x.count)))return null;
 return {id:slot,week:Math.floor(slot/p.days)+1,day:slot%p.days+1,completedAt:session.date,exercises:expected.map(x=>{
  const e=linked.find(e=>e.name===x.name&&e.programmeLink.exerciseName===x.name&&(e.sets||[]).filter(valid).length>=x.count),l=e.programmeLink;
  return {name:l.coreName,compound:l.role!=='assistance',secondary:l.role==='secondary',sets:l.plannedSets,reps:String(l.repsMin)+'–'+String(l.repsMax),targetReps:l.prescribedReps||l.repsMin,targetRpe:l.targetRpe,weight:l.prescribedKg||null,phase:l.phase,recovery:l.recovery===true,experience:p.config.experience,equipmentId:e.equipmentId||'',coreDecision:decisionLink(l.coreDecision,slot),actual:e.sets.filter(valid).map(s=>({weight:Number(s.weight),reps:Number(s.reps),rpe:s.rpe===''||s.rpe==null?null:Number(s.rpe)}))};
 })};
}
function records(p,history=[]){
 const result=new Map();
 for(const s of history)for(const slot of new Set((s.exercises||[]).filter(e=>e.programmeLink?.programmeId===p.id).map(e=>Number(e.programmeLink.slot)))){
  if(!Number.isInteger(slot)||slot<0||slot>=p.days*p.weeks)continue;
  const log=record(p,slot,s);if(log&&(!result.has(slot)||Date.parse(log.completedAt)>Date.parse(result.get(slot).completedAt)))result.set(slot,log);
 }
 return result;
}
function progress(p,history=[]){
 const logs=records(p,history),total=p.days*p.weeks;
 let slot=0;while(slot<total&&logs.has(slot))slot++;
 return {completed:logs.size,total,finished:slot===total,next:slot===total?null:{slot,week:Math.floor(slot/p.days)+1,dayId:'day-'+(slot%p.days+1)}};
}
function plan(p,history=[]){
 const g=progress(p,history),start=g.next?.slot??g.total;
 const saved=records(p,history),logs=[...saved.values()].filter(l=>l.id<start).sort((a,b)=>a.id-b.id);
 // Reduced-demand exposures advance the programme but never drive normal overload.
 const trainingLogs=p.config.adaptivePeriodisation==='1.1'?logs.map(l=>({...l,exercises:l.exercises.filter(e=>!e.recovery)})).filter(l=>l.exercises.length):logs;
 const rows=P.generate(P.clone(p.config),trainingLogs,start,p.baseline);
 if(p.mode==='hybrid'&&p.config.corePolicyVersion==='1.0'&&P.validatePlan(rows,p.config,start).length)return P.generate({...P.clone(p.config),corePolicyVersion:undefined},trainingLogs,start,p.baseline);
 // Shared evidence is derived from saved history only; never write to an active
 // cycle or infer outcomes from a planned exercise. Keep shadow-only for now.
 const layer=root.SXAthleteIntelligence;
 if(layer&&core.responseProfile){const snapshot=layer.build({core,programmes:[{id:p.id,goal:p.config.goal,logs:trainingLogs}],sessions:history,beforeMs:Date.now(),goal:p.config.goal});const summary=layer.summary(snapshot);for(const row of rows)if(row.id>=start&&row.sharedCore)row.sharedCore={...row.sharedCore,athleteEvidence:summary};}
 if(p.mode!=='aesthetic'||p.config.adaptivePeriodisation!=='1.1'||g.finished||!core.responseProfile)return rows;
 const w=g.next.week,first=(w-1)*p.days;
 const completeWeeks=w>=3&&Array.from({length:2*p.days},(_,i)=>first-2*p.days+i).every(id=>saved.has(id));
 const model=core.responseProfile(history,{goal:'bodybuilding',programmeId:p.id,beforeWeek:w});
 const decision=core.phaseDecision(model,{programmeId:p.id,goal:'bodybuilding',week:w,phase:P.globalPhase(w),completeWeeks,fixedRecovery:w===12});
 // Reconstruct the same decision throughout the week from prior-week data.
 // Never modify completed slots, the persisted baseline, or a running draft.
 return rows.map(day=>{
  if(day.week!==w||day.id<start||saved.has(day.id))return day;
  if(!['local-recovery','recovery-week'].includes(decision.action))return {...day,phaseDecision:decision};
  const full=decision.action==='recovery-week';
  return {...day,phase:full?'Adaptive recovery':day.phase,phaseDecision:decision,exercises:day.exercises.map(e=>{
   const info=core.profile(canonical(e.name));
   if(e.compound||e.calibration||e.protectedPrescription||!full&&!decision.muscles.includes(info?.primary))return e;
   const anchor=trainingLogs.slice().reverse().flatMap(l=>l.exercises.filter(x=>x.name===e.name&&String(x.equipmentId||'')===String(e.equipmentId||''))).find(x=>x.actual?.length);
   const known=anchor?.actual?.every(x=>Number(x.weight)>0)?Math.min(...anchor.actual.map(x=>Number(x.weight))):null;
   const load=Number(e.weight)>0?Math.min(Number(e.weight),known??Number(e.weight)):known;
   // Do not invent a machine increment; unknown load stays athlete-selected.
   return {...e,sets:Math.max(1,Math.ceil(e.sets*.6)),targetRpe:Math.min(6,e.targetRpe),weight:load==null?null:Number((load*.85).toFixed(1)),targetReps:parseInt(e.reps,10),phase:'Adaptive recovery',adaptiveRecovery:true,adaptiveReason:decision.reason};
  })};
 });
}
function prescribe(p,week,dayId,history=[]){
 const slot=(Number(week)-1)*p.days+Number(String(dayId).replace('day-',''))-1;
 if(!Number.isInteger(slot)||slot<0||slot>=p.days*p.weeks)return null;
 const row=plan(p,history).find(s=>s.id===slot);if(!row)return null;
 return {...row,id:'day-'+row.day,name:row.title,slot,recovery:row.week===12,blocked:false};
}
function logger(p,day){
 const expected=day.exercises.map(e=>({name:canonical(e.name),role:e.compound?(e.secondary?'secondary':'primary'):'assistance',count:e.sets}));
 return day.exercises.map((e,i)=>{
  const name=canonical(e.name),role=expected[i].role,range=String(e.reps).split(/[–-]/).map(Number),min=range[0],max=range[1]||min,reps=Number(e.targetReps)||min,weight=Number(e.weight)>0?Number(e.weight):'';
  const warm=e.compound&&weight>=40?core.warmup(name,weight,{effortWeek:Math.min(5,day.week),recovery:day.recovery,step:2.5,oneRM:p.config.lifts[e.name]?.max}).filter(s=>s.weight>=20&&s.weight<weight).map(s=>({weight:String(s.weight),reps:String(s.reps),rpe:'',type:'Warm-up',done:false})):[];
  return {name,rest:e.compound?180:120,notes:label(p.mode)+' · '+day.phase+' · Week '+day.week+' · '+e.reps+' reps · Target RPE '+e.targetRpe+' · '+(e.adaptiveReason||'Select a suitable load at target effort.'),programmeLink:{system:'adaptive-block',programmeId:p.id,mode:p.mode,slot:day.slot,dayId:day.id,week:day.week,exerciseName:name,coreName:e.name,role,lift:e.compound?name:null,expected,plannedSets:e.sets,repsMin:min,repsMax:max,targetRpe:e.targetRpe,prescribedKg:weight,prescribedReps:reps,phase:e.phase,coreDecision:decisionLink(e.coreDecision,day.slot),recovery:day.recovery||e.adaptiveRecovery===true,adaptive:role==='assistance'&&!day.recovery&&!e.adaptiveRecovery},sets:[...warm,...Array.from({length:e.sets},()=>({weight:String(weight),reps:String(reps),rpe:'',type:'Working Set',done:false}))]};
 });
}
root.SXPhysiqueProgrammes=Object.freeze({KEY,label,read,save,active,find,create,progress,plan,prescribe,logger,records,canonical,priorArchitecture});
if(typeof document==='undefined')return;
const main=document.querySelector('body > main'),slots={aesthetic:document.getElementById('sxAestheticProgrammeSlot'),hybrid:document.getElementById('sxHybridProgrammeSlot')};
if(!main||!slots.aesthetic||!slots.hybrid)return;
const screen=document.createElement('section');screen.id='sxPhysiqueProgrammeScreen';screen.className='screen sx-block-screen';main.appendChild(screen);
let mode='aesthetic',newPlan=false,week=1;
const history=()=>root.SpartanXAdaptiveBlockHistory?.()||[];
function refreshCards(){
 const s=read(),h=history();
 for(const m of modes){
  const p=active(m,s),g=p?progress(p,h):null,pct=g?Math.round(g.completed/g.total*100):0;
  const next=g?.next?p.baseline[g.next.slot]:null;
  const card=slots[m].querySelector('.sx-programme-card');
  card.classList.toggle('sx-programme-empty',!p);card.classList.toggle('sx-programme-complete',!!g?.finished);
  card.innerHTML='<div class="sx-programme-head"><div><div class="sx-programme-kicker">'+(m==='aesthetic'?'BODYBUILDING':'POWERBUILDING')+'</div><h3 class="sx-programme-title">'+label(m)+'</h3></div>'+(p?'<button type="button" class="sx-programme-menu-button" data-phys-open aria-label="Manage '+label(m)+'"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg></button>':'')+'</div><p class="sx-programme-meta">'+(p?g.finished?'Programme complete':'Week '+g.next.week+' of '+p.weeks:m==='aesthetic'?'Adaptive hypertrophy':'Strength &amp; hypertrophy')+'</p>'+(p?'<div class="sx-programme-progressline"><span>Cycle progression</span><strong>'+pct+'%</strong></div><div class="sx-programme-progress" role="progressbar" aria-label="Cycle progression" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><span style="width:'+pct+'%"></span></div>':'')+'<div class="sx-programme-footer"><span class="sx-programme-next">'+(next?'Next: '+esc(next.title):p?'Review your programme':'12-week CORE programme')+'</span><button type="button" class="sx-programme-continue" data-phys-open>'+(p?g.finished?'Review':'Continue':'Set up programme')+'</button></div>';
 }
}
function setup(){
 const saved=read().programmes.filter(p=>p.mode===mode);
 const lifts=mode==='hybrid'?'<fieldset><legend>Primary strength lifts</legend><p class="muted">Select at least one lift and enter its current tested or estimated 1RM. CORE decides the split and supporting exercises.</p>'+P.LIFTS.map(n=>'<label class="sx-block-check"><input name="lift" type="checkbox" value="'+esc(n)+'" '+(n==='Bench Press'?'checked':'')+'>'+esc(canonical(n))+'</label><label>1RM (kg) · '+esc(canonical(n))+'<input name="max-'+esc(n)+'" type="number" min="20" max="600" step="0.5" inputmode="decimal"></label>').join('')+'</fieldset>':'<p class="muted">No mandatory strength lifts or 1RM tests. CORE selects exercises and sets for muscular development.</p>';
 const priorities=mode==='aesthetic'?'<label>Muscle priority<select name="priority">'+MUSCLE_PRIORITIES.map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></label>':'';
 return '<article class="card"><div class="eyebrow">PROGRAMME SETUP</div><h2>Build your '+label(mode)+' programme</h2><form id="sxPhysiqueSetup"><label>Training days per week<select name="days"><option>3</option><option selected>4</option><option>5</option></select></label><label>Training experience<select name="experience"><option value="beginner">Beginner</option><option value="intermediate" selected>Intermediate</option><option value="experienced">Experienced</option><option value="advanced">Advanced</option></select></label><p class="muted">12 weeks · Full gym equipment assumed · CORE selects your training split automatically.</p><fieldset><legend>Training weekdays (optional)</legend>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>'<label class="sx-block-check"><input type="checkbox" name="training-day" value="'+d+'"> '+d+'</label>').join('')+'</fieldset><label>Preferred assistance (optional, comma separated)<input name="preferred" placeholder="Dumbbell Curl"></label><label>Exclude assistance (optional, comma separated)<input name="excluded" placeholder="Hip Thrust"></label>'+priorities+lifts+'<p class="muted">Choose movements that you can perform comfortably. This independent programme does not modify your other cycles; avoid stacking full training programmes.</p><button type="submit">CREATE PROGRAMME</button></form></article>'+(saved.length?'<article class="card"><h2>Saved programmes</h2>'+saved.map(p=>'<button type="button" class="secondary" data-phys-action="activate" data-id="'+esc(p.id)+'">'+esc(p.createdAt.slice(0,10))+' · '+p.days+' days · Resume</button>').join('')+'</article>':'');
}
function dashboard(p){
 const h=history(),g=progress(p,h),sessions=plan(p,h),next=g.next?sessions[g.next.slot]:null;
 const rows=sessions.filter(d=>d.week===week).map(d=>'<details class="sx-block-day" '+(next?.id===d.id?'open':'')+'><summary>'+esc(d.title)+'</summary>'+d.exercises.map(e=>'<div class="sx-block-ex"><strong>'+esc(canonical(e.name))+'</strong><span>'+e.sets+' × '+esc(e.reps)+(Number(e.weight)>0?' · '+e.weight+' kg':'')+' · RPE '+e.targetRpe+'</span><small>'+esc(e.adaptiveReason||e.phase)+'</small></div>').join('')+'</details>').join('');
 const warnings=[...new Set(sessions.filter(d=>d.week===week).flatMap(d=>d.sharedCore?.warnings||[]))];
 const phaseDecision=sessions.find(d=>d.week===week&&d.phaseDecision)?.phaseDecision;
 const response=p.config.adaptivePeriodisation==='1.1'?core.responseProfile(h,{goal:p.config.goal}):null;
 const responseDetails=response?'<details><summary>CORE athlete response · '+response.programmeCount+' programmes · '+response.observations+' exposures</summary><p class="muted">'+response.knownEffort+' with recorded effort. Comparable exercises are grouped by role, machine identity and prescription. Performance is not measured muscle growth.</p>'+response.exerciseResponses.filter(x=>x.observations>=3).slice(-8).map(x=>'<p class="muted">'+esc(x.name)+' · '+esc(x.status)+' · '+x.observations+' comparable exposures</p>').join('')+'</details>':'';
 const phaseDetails=phaseDecision?'<p class="muted">CORE phase review: '+esc(phaseDecision.action)+' · '+esc(phaseDecision.reason)+'</p>':'';
 const corrections=sessions.filter(d=>d.week===week).flatMap(d=>d.sharedCore?.optimisation?.changes||[]);
 const correctionDetails=corrections.length?'<details><summary>CORE optimisation decisions ('+corrections.length+')</summary>'+corrections.map(c=>'<p class="muted">'+esc(c.from+(c.from!==c.to?' → '+c.to:'')+' · '+c.setsBefore+' → '+c.setsAfter+' sets · '+c.reason)+'</p>').join('')+'</details>':'';
 return '<article class="card"><div class="eyebrow">ACTIVE PROGRAMME</div><h2>'+esc(g.finished?'Programme complete':next?.phase)+'</h2><p class="muted">'+g.completed+' / '+g.total+' sessions · '+p.days+' days per week · '+esc(P.splitNames[p.config.split]||p.config.split)+'</p>'+(next?'<button type="button" data-phys-action="start">START '+esc(next.title.toUpperCase())+' · WEEK '+next.week+'</button>':'<p>Review your logged training and performance before starting another cycle.</p>')+'</article><article class="card"><div class="eyebrow">CORE · PROGRAMME PREVIEW</div><h2>Week '+week+'</h2><div class="sx-block-timeline">'+Array.from({length:p.weeks},(_,i)=>'<button type="button" class="'+(week===i+1?'selected':'')+'" data-phys-action="week" data-week="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div><p class="muted">Future weights and reps are provisional. CORE uses linked completed workouts to adapt loading. Past previews show the original plan; actual results remain in Workout History.</p>' +phaseDetails+rows+responseDetails+correctionDetails+(warnings.length?'<details><summary>CORE workload review ('+warnings.length+')</summary>'+warnings.map(x=>'<p class="muted">'+esc(x)+'</p>').join('')+'</details>':'')+'</article><article class="card"><button type="button" class="secondary" data-phys-action="new">CREATE ANOTHER PROGRAMME</button><p class="muted">Current and previous plans remain saved.</p></article>';
}
function render(){
 const p=active(mode);
 screen.innerHTML='<header class="sx-block-header"><div><div class="eyebrow">CORE · '+(mode==='aesthetic'?'BODYBUILDING':'POWERBUILDING')+'</div><h1>'+label(mode)+'</h1><p class="muted">'+(mode==='aesthetic'?'Muscular development':'Compound strength &amp; muscular development')+'</p></div><button type="button" class="secondary" data-phys-action="back" aria-label="Back to workouts">←</button></header>'+(p&&!newPlan?dashboard(p):setup());
 refreshCards();
}
function open(m){mode=m;newPlan=false;const p=active(m);week=p?progress(p,history()).next?.week||p.weeks:1;render();root.spartanxNavigateScreen?.(screen.id,{instant:true});}
for(const m of modes)slots[m].addEventListener('click',e=>{if(e.target.closest('[data-phys-open]'))open(m);});
screen.addEventListener('submit',e=>{
 if(e.target.id!=='sxPhysiqueSetup')return;e.preventDefault();
 const f=new FormData(e.target),selected=f.getAll('lift');
 try{
  const p=create({mode,days:Number(f.get('days')),experience:f.get('experience'),trainingDays:f.getAll('training-day'),preferredExercises:f.get('preferred'),excludedExercises:f.get('excluded'),priority:f.get('priority'),previousProgrammes:read().programmes,history:history(),lifts:Object.fromEntries(P.LIFTS.map(n=>[n,{active:selected.includes(n),max:Number(f.get('max-'+n))}]))});
  const s=read();if(s.active[mode]&&!root.confirm('Replace the active '+label(mode)+' plan? The previous plan remains saved.'))return;
  s.programmes.push(p);s.active[mode]=p.id;save(s);newPlan=false;week=1;render();
 }catch(error){root.alert(error.message);}
});
screen.addEventListener('click',e=>{
 const b=e.target.closest('[data-phys-action]');if(!b)return;
 const action=b.dataset.physAction,p=active(mode);
 if(action==='back'){root.spartanxReturnToScreen?.('workout');return;}
 if(action==='new'){newPlan=true;render();return;}
 if(action==='activate'){const s=read(),old=find(b.dataset.id,s);if(old?.mode===mode){s.active[mode]=old.id;save(s);newPlan=false;week=progress(old,history()).next?.week||old.weeks;render();}return;}
 if(!p)return;
 if(action==='week'){week=Number(b.dataset.week);render();}
 if(action==='start'){const next=progress(p,history()).next;if(next)root.SpartanXStartAdaptiveBlockSession?.(p.id,next.week,next.dayId);}
});
root.addEventListener('spartx:adaptiveBlockSessionSaved',()=>{refreshCards();if(screen.classList.contains('active')){const p=active(mode);week=p?progress(p,history()).next?.week||p.weeks:1;render();}});
root.addEventListener('storage',()=>{if(screen.classList.contains('active'))render();else refreshCards();});
refreshCards();
})(typeof window!=='undefined'?window:globalThis);
