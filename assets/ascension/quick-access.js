/* Active AscensionX cycle quick access on SpartanX's existing Workout page.
 * Reads the SAME local cycle record as embedded AscensionX: no duplicate planner,
 * no copied sets and no changes to standalone AscensionX behaviour.
 */
(function(){
'use strict';
const STORAGE_KEY='ascensionx_strength_v1';
const LIFTS=['Back Squat','Bench Press','Deadlift','Overhead Press'];
const SHORT={'Back Squat':'SQUAT','Bench Press':'BENCH','Deadlift':'DEADLIFT','Overhead Press':'OHP'};
const workout=document.getElementById('workout');
if(!workout||document.getElementById('sxAscensionQuickCard'))return;
const card=document.createElement('section');
card.id='sxAscensionQuickCard';
card.className='card sx-ascension-quick-card sx-programme-card sx-apex-programme';
card.setAttribute('aria-label','Active AscensionX cycle');
card.hidden=true;
card.innerHTML=`
 <div class="sx-programme-head">
  <div><div class="sx-programme-kicker">ASCENSIONX · POWERLIFTING</div><h2 class="sx-programme-title" id="sxAscensionTitle">AscensionX</h2></div>
  <div class="sx-programme-menu-wrap"><button type="button" class="sx-programme-menu-button" id="sxAscensionOptions" aria-label="AscensionX programme options" aria-expanded="false" aria-controls="sxAscensionOptionsMenu"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" width="19" height="19"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg></button>
   <div class="sx-programme-options" id="sxAscensionOptionsMenu" hidden><button type="button" id="sxAscensionView">VIEW CYCLE</button><button type="button" id="sxAscensionManage">MANAGE CYCLE</button><button type="button" id="sxAscensionOptimise">REVIEW / OPTIMISE CYCLE</button></div>
  </div>
 </div>
 <p class="sx-programme-meta"><span id="sxAscensionSummary">AscensionX · Powerlifting · Week 1 of 6</span> · <span class="sx-programme-next" id="sxAscensionNext">NEXT: Select lift</span></p>
 <div class="sx-programme-progressline"><span>Cycle progression</span><strong id="sxAscensionPercent">0%</strong></div>
 <div class="sx-programme-progress" role="progressbar" aria-label="AscensionX cycle progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="sxAscensionProgress"><span id="sxAscensionProgressFill"></span></div>
 <div id="sxWeekOneExtension" hidden style="padding:10px 0">
 <p class="sx-programme-meta" id="sxWeekOneExplanation">Completed your first OHP day as an extra Week 1 session? Select the saved workout to correct the calendar, without progressing barbell OHP.</p>
 <label for="sxWeekOneSession" id="sxWeekOneLabel">Saved workout</label><select id="sxWeekOneSession" style="width:100%;margin:6px 0"></select>
 <button type="button" id="sxWeekOneApply" class="sx-programme-continue">COUNT AS WEEK 1 · DAY 5</button>
 <p id="sxWeekOneStatus" role="status" class="sx-programme-meta"></p></div>
 <div class="sx-programme-footer"><button type="button" class="sx-programme-continue" id="sxAscensionContinue">Continue training</button></div>`;
const slot=document.getElementById('sxAscensionProgrammeSlot');
const startCard=workout.querySelector('.start-card');
if(slot)slot.prepend(card);
else if(startCard)startCard.before(card);
else workout.appendChild(card);
const byId=id=>document.getElementById(id);

/* First-party Continue dialog: SpartanX Workout stays underneath.
 * All barbell prescription calculations come from shared AscensionX import.
 * No iframe, second workout logger or navigation on Cancel/Load.
 */
let sxAscModal=null,sxAscOrigin=null;
let sxGoalReviewed=null,sxGoalAutoSkip=false;
function sxAscModalGet(){
 if(sxAscModal)return sxAscModal;
 const css=document.createElement('style');
 css.id='sxAscContinueNativeStyle';
 css.textContent=[
 '#sxAscContinueBackdrop[hidden]{display:none!important}',
 '#sxAscContinueBackdrop{position:fixed;inset:0;z-index:290000;display:flex;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px));background:#000b;backdrop-filter:blur(4px);overscroll-behavior:contain}',
 '#sxAscContinueDialog{width:min(100%,550px);max-height:100%;display:flex;flex-direction:column;overflow:hidden;border-radius:17px;border:1px solid var(--line);background:var(--panel);box-shadow:0 20px 70px #000c;color:var(--txt)}',
 '#sxAscContinueDialog .sx-asc-scroll{padding:18px;overflow-y:auto;min-height:0;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
 '#sxAscContinueDialog h2{font-size:20px;margin:8px 0 10px}',
 '#sxAscContinueDialog p{font-size:12px;color:var(--muted);line-height:1.5}',
 '#sxAscContinueDialog label{display:block;font-size:12px;color:var(--muted);margin:12px 0 5px}',
 '#sxAscContinueDialog select{width:100%;font-size:16px;min-height:45px;padding:9px;border:1px solid var(--line);border-radius:11px;background:var(--panel2);color:var(--txt)}',
 '#sxAscContinuePreview{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:11px;margin-top:12px;font-size:12px;line-height:1.55}',
 '#sxAscContinuePreview .sx-asc-heading{color:var(--lime);font-weight:850;font-size:10px;letter-spacing:.5px;margin:12px 0 4px}',
 '#sxAscContinuePreview .sx-asc-line{padding:3px 0;border-bottom:1px solid var(--line)}',
 '#sxAscContinueDialog .sx-asc-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 15px calc(13px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line)}',
 '#sxAscContinueDialog .sx-asc-actions button{width:100%;min-width:0;min-height:49px;font-weight:900;font-size:11px;border-radius:12px;padding:10px 7px}',
 '#sxAscContinueCancel{background:var(--panel2)!important;color:var(--txt)!important;border:1px solid var(--line)!important}',
 '#sxAscContinueLoad{background:color-mix(in srgb,var(--lime) 17%,var(--panel2))!important;color:var(--txt)!important;border:1px solid var(--lime)!important}',
 '#sxAscContinueError{color:#ff8990!important}'
 ].join('\n');
 document.head.appendChild(css);
 const overlay=document.createElement('div');
 overlay.id='sxAscContinueBackdrop';overlay.hidden=true;
 overlay.setAttribute('role','presentation');
 overlay.innerHTML='<section id="sxAscContinueDialog" role="dialog" aria-modal="true" aria-labelledby="sxAscContinueTitle">'+
 '<div class="sx-asc-scroll"><div class="eyebrow">ASCENSIONX × SPARTANX</div>'+
 '<h2 id="sxAscContinueTitle">Log this workout in SpartanX?</h2>'+
 '<p>Choose a training day. Its exact prescribed sets will load into SpartanX Workout.</p>'+
 '<button type="button" class="secondary" id="sxAscCalendarRepair" hidden>Correct Week 2 calendar</button><label for="sxAscContinueLift">Exercise</label><select id="sxAscContinueLift"></select>'+
 '<div id="sxAscContinuePreview" aria-live="polite"></div><div id="sxAscSupportRecovery" hidden></div>'+
 '<p>All sets start unchecked. Completing the prescribed working sets advances your AscensionX programme.</p>'+
 '<p id="sxAscContinueError" role="alert" hidden></p></div>'+
 '<div class="sx-asc-actions"><button type="button" id="sxAscContinueCancel">CANCEL</button>'+
 '<button type="button" id="sxAscContinueLoad">LOAD INTO SPARTANX</button></div></section>';
 document.body.appendChild(overlay);
 overlay.addEventListener('click',event=>{if(event.target===overlay)sxAscModalClose()});
 overlay.querySelector('#sxAscContinueCancel').addEventListener('click',sxAscModalClose);
 overlay.querySelector('#sxAscContinueLift').addEventListener('change',()=>{sxGoalReviewed=null;sxGoalAutoSkip=false;sxAscModalRender()});
 overlay.querySelector('#sxAscContinueLoad').addEventListener('click',sxAscModalLoad);
 overlay.querySelector('#sxAscCalendarRepair').addEventListener('click',()=>{sxAscModalClose();refresh();byId('sxWeekOneExtension').scrollIntoView({block:'center'});byId('sxWeekOneSession').focus({preventScroll:true});});
 overlay.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();sxAscModalClose()}
  if(event.key==='Tab'){
   const items=[...overlay.querySelectorAll('select,button')].filter(el=>!el.closest('[hidden]')&&!el.disabled);
   if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1).focus()}
   else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0].focus()}
  }
 });
 sxAscModal=overlay;return overlay;
}
function sxAscModalClose(){
 if(!sxAscModal||sxAscModal.hidden)return;
 sxGoalReviewed=null;sxGoalAutoSkip=false;sxAscModal.hidden=true;sxAscModal.setAttribute('aria-hidden','true');window.SXModalViewport?.refresh();
 if(sxAscOrigin?.isConnected)sxAscOrigin.focus({preventScroll:true});
 sxAscOrigin=null;
}
function sxAscModalMessage(message){
 const node=document.getElementById('sxAscContinueError');
 if(node){node.textContent=message;node.hidden=!message}
}
function sxAscModalLine(box,message,heading=false){
 const el=document.createElement('div');el.className=heading?'sx-asc-heading':'sx-asc-line';
 el.textContent=message;box.appendChild(el);
}
function sxAscModalRender(){
 const select=document.getElementById('sxAscContinueLift'),box=document.getElementById('sxAscContinuePreview');
 const state=window.SXAscensionPrescription?.read?.();
 if(!select||!box||!state)return;
 box.replaceChildren();sxAscModalMessage('');
 const load=byId('sxAscContinueLoad');if(load)load.disabled=false;
 const recovery=byId('sxAscSupportRecovery');if(recovery){recovery.replaceChildren();recovery.hidden=true;}
 const unit=state.profile.unit==='lbs'?'lbs':'kg';
 const weight=value=>Number(Number(value)*(unit==='lbs'?2.2046226218:1)).toLocaleString(undefined,{maximumFractionDigits:1})+' '+unit;
 if(select.value==='__ADAPTIVE_SUPPORT__'){
  const slot=window.SXAscensionAdaptive?.selectableSupportDay?.();
  const selected=select.selectedOptions[0];
  if(!slot||String(slot.week)!==selected?.dataset.week||slot.day!==selected?.dataset.day){if(load)load.disabled=true;sxAscModalMessage('This assistance session has changed. Reopen Continue.');return}
  sxAscModalLine(box,slot.title,true);
  if(!slot.ready)sxAscModalLine(box,'Upcoming assistance · You can preview or manually reschedule this session. The primary lifts remain the recommended next workout.');
  for(const ex of slot.exercises||[]){
   const rendered=window.SXAscensionAdaptive?.formatPrescription?.(ex,{showRpe:false,formatWeight:weight});
   sxAscModalLine(box,rendered||ex.name+' · '+ex.sets+' sets');
  }
  const api=window.SXAscensionAdaptive,c=api?.activeCycle?.();
  const candidates=c?api.supportCandidates?.(c,slot.day,slot.week)||[]:[];
  if(slot.ready&&recovery&&candidates.length){
   recovery.hidden=false;
   const label=document.createElement('p');label.textContent='Already completed this assistance day? Confirm your saved workout without logging it again.';recovery.appendChild(label);
   for(const saved of candidates){
    const b=document.createElement('button');b.type='button';b.className='secondary';b.style.cssText='display:block;width:100%;margin:8px 0;white-space:normal';b.textContent='Confirm saved: '+saved.name+' · '+new Date(saved.date).toLocaleDateString()+' · '+saved.sets+' logged sets';
    b.onclick=()=>{if(!confirm('Confirm that this saved workout completed '+slot.title+'? Your training history will not change.'))return;
     try{if(!api.confirmSavedSupport(saved.id)){sxAscModalMessage('Saved workout is no longer eligible. Reopen Continue.');return;}refresh();sxAscModalOpen();}catch(e){sxAscModalMessage('Unable to save completion: '+e.message);}
    };recovery.appendChild(b);
   }
  }
  return;
 }
 const baseline=window.SXAscensionPrescription?.build?.(state,select.value);
 if(!baseline){sxAscModalMessage('Could not calculate this workout. Check your programme.');return}
 const G=window.SXGoalIntelligence, P=window.SXAscensionPrescription;
 const fresh=window.spartanxCanReviewGoalSession?.()===true;
 const autonomous=G?.autonomousEnabled?.(localStorage,baseline.cycleId)===true;
 const autoDecision=autonomous?G.autonomousDecision(select.value,localStorage,baseline):null;
 let workout=baseline;
 if(sxGoalReviewed){
  const updated=fresh&&G?.revalidatePrescription?.(select.value,localStorage,baseline,sxGoalReviewed,P.warmupPlan);
  if(updated)workout=updated;
  else{sxGoalReviewed=null;sxGoalAutoSkip=true;sxAscModalMessage('The selected adaptation is no longer eligible. Standard prescription shown.');}
 }else if(fresh&&autonomous&&!sxGoalAutoSkip){
  const candidate=G.autonomousPrescription(select.value,localStorage,baseline,{ready:false,warmupPlan:P.warmupPlan});
  if(candidate){sxGoalReviewed=candidate;workout=candidate;}
 }
 sxAscModalLine(box,'WEEK '+workout.week+' · '+workout.weekLabel,true);
 if(workout.recoveryBridge)sxAscModalLine(box,'RECOVERY BRIDGE · Adjusted top set '+weight(workout.recoveryBridge.adjustedTop));
 sxAscModalLine(box,'WARM-UP · '+workout.warmupSets.length+' SETS',true);
 workout.warmupSets.forEach((set,i)=>sxAscModalLine(box,'W'+(i+1)+' · '+weight(set.weight)+' × '+set.reps));
 sxAscModalLine(box,'WORKING SETS · '+workout.sets.length,true);
 workout.sets.forEach((set,i)=>sxAscModalLine(box,
  (workout.week===6?'Deload Set '+(i+1):i===0?'Top Set':'Back Down '+i)+
  ' · '+weight(set.weight)+' × '+set.reps));
 const goal=window.SXGoalIntelligence?.fromStorage?.(select.value,localStorage,workout);
 if(goal){
  sxAscModalLine(box,'CORE · STRENGTH GOAL',true);
  sxAscModalLine(box,'Target '+weight(goal.goal)+(goal.current==null?'':' · Current entered 1RM '+weight(goal.current))+' · Session TM '+weight(workout.tm));
  sxAscModalLine(box,'Target RPE '+workout.targetRpe+' · '+goal.guidance);
  const milestone=goal.rows.find(x=>x.reps===workout.sets[0]?.reps);
  if(milestone?.target!=null)sxAscModalLine(box,'Goal-capacity milestone: '+weight(milestone.target)+' × '+milestone.reps+' @ RPE 8 (illustrative, not today’s prescription).');
  sxAscModalLine(box,'CORE · AUTONOMOUS MODE',true);
  sxAscModalLine(box,autonomous?'Enabled for this cycle. CORE selects eligible load adjustments; increases require readiness.':'Off · reviewed adaptations remain available.');
  if(fresh&&G?.setAutonomous){
   const toggle=document.createElement('button');toggle.type='button';toggle.className='secondary';
   toggle.textContent=autonomous?'DISABLE AUTONOMOUS GOAL PROGRAMMING':'ENABLE AUTONOMOUS GOAL PROGRAMMING';
   toggle.onclick=()=>{
    if(!autonomous&&!confirm('For this cycle only, allow CORE to select bounded load changes and restructure lighter strength-phase exposures using logged evidence. Working sets and reps may decrease; TM and scheduled deload remain unchanged. Increases require readiness. You can use the standard prescription at any time.'))return;
    if(!G.setAutonomous(localStorage,baseline.cycleId,!autonomous)){sxAscModalMessage('Unable to change autonomous mode.');return;}
    sxGoalReviewed=null;sxGoalAutoSkip=false;sxAscModalRender();
   };box.appendChild(toggle);
  }
  const decision=autoDecision||G?.nextFromStorage?.(select.value,localStorage,baseline);
  if(decision){
   sxAscModalLine(box,'CORE · NEXT SESSION REVIEW',true);
   sxAscModalLine(box,decision.reason+' · '+decision.observations+' eligible completed exposures.');
   if(decision.crossCycle){const c=decision.crossCycle;sxAscModalLine(box,'Prior-cycle evidence · '+c.cycles+' cycles · '+c.exposures+' comparable exposures · '+c.status.replaceAll('-',' ')+'.');}
   if(decision.reviewedOutcomes?.length){const last=decision.reviewedOutcomes.at(-1);sxAscModalLine(box,'Previous reviewed adaptation · W'+last.week+' · '+last.status.replaceAll('-',' ')+'.');}
   if(workout.goalAdaptation){
    const a=workout.goalAdaptation;
    sxAscModalLine(box,(a.autoApply?'Autonomous option selected: ':'Reviewed option selected: ')+weight(a.baselineTop)+' → '+weight(a.reviewedTop)+'. '+(a.kind==='autonomous-phase-recovery'?'Lighter strength-phase exposure; working loads and repetitions reduced, one back-down removed when eligible.':'Same repetitions and back-downs.')+' RPE target and TM unchanged.');
    const undo=document.createElement('button');undo.type='button';undo.className='secondary';undo.textContent='USE STANDARD PRESCRIPTION';undo.onclick=()=>{sxGoalReviewed=null;sxGoalAutoSkip=true;sxAscModalRender()};box.appendChild(undo);
   }else if(fresh&&decision.status==='readiness-review'){
    const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=autonomous?'CHECK READINESS':'REVIEW ADAPTIVE OPTION';
    button.onclick=()=>{
     if(!confirm('For this session only: are you recovered, pain-free for this lift, and ready to review a small load increase?'))return;
     const candidate=(autonomous?G.autonomousPrescription:G.reviewedPrescription)(select.value,localStorage,baseline,{ready:true,warmupPlan:P.warmupPlan});
     if(!candidate){sxAscModalMessage('No eligible increase within current capacity and rounding limits. Standard prescription retained.');return;}
     sxGoalReviewed=candidate;sxAscModalRender();
    };box.appendChild(button);
   }
  }
  sxAscModalLine(box,workout.goalAdaptation?'The working sets above are the reviewed prescription for this session only.':'Goal review does not change the standard working sets.');
 }
 if(window.SXAscensionAdaptive?.enabled?.(workout.cycleId)){
  // Use the EXACT importer that builds the active workout, not a generic
  // preview. For example, Deadlift RDL is 45% of the approved deadlift TM.
  const items=window.SXAscensionCompanion?.forImport?.(workout,[],localStorage)||[];
  if(items.length)sxAscModalLine(box,'ADAPTIVE SUPPORT',true);
  for(const ex of items){
   const rendered=window.SXAscensionAdaptive?.formatPrescription?.(ex,{showRpe:false,formatWeight:weight});
   sxAscModalLine(box,rendered||ex.name+' · '+(ex.sets||[]).length+' sets');
  }
 }else{
  sxAscModalLine(box,'Adaptive Support is OFF for this cycle. Enable it in Manage Cycle to include supporting exercises.');
 }
}
function sxAscModalOpen(preferred){
 sxGoalReviewed=null;sxGoalAutoSkip=false;
 const cycle=readCycle(),state=window.SXAscensionPrescription?.read?.();
 if(!cycle||!state)return false;
 const modal=sxAscModalGet(),select=modal.querySelector('#sxAscContinueLift');
 select.replaceChildren();
 modal.querySelector('#sxAscCalendarRepair').hidden=!window.SXAscensionPrescription?.weekTwoAlignment?.(state,localStorage);
 const lifts=(Array.isArray(state.cycle.exercises)?state.cycle.exercises:LIFTS)
  .filter((lift,i,arr)=>LIFTS.includes(lift)&&arr.indexOf(lift)===i);
 for(const lift of lifts){
  const option=document.createElement('option');option.value=lift;
  option.textContent=lift+' · Week '+(state.cycle.weeks?.[lift]||state.cycle.currentWeek||1);
  select.appendChild(option);
 }
 const pending=window.SXAscensionAdaptive?.pendingSupportDay?.();
 const assistance=window.SXAscensionAdaptive?.selectableSupportDay?.();
 if(assistance?.kind==='support'){
  const option=document.createElement('option');option.value='__ADAPTIVE_SUPPORT__';
  option.textContent=assistance.title;option.dataset.week=String(assistance.week);option.dataset.day=assistance.day;select.appendChild(option);
 }
 const selected=preferred&&[...select.options].some(o=>o.value===preferred)?preferred:
  pending?'__ADAPTIVE_SUPPORT__':cycle.upNext.lift;
 select.value=[...select.options].some(o=>o.value===selected)?selected:lifts[0];
 if(modal.hidden)sxAscOrigin=document.activeElement;
 modal.hidden=false;modal.setAttribute('aria-hidden','false');
 sxAscModalRender();window.SXModalViewport?.refresh();modal.querySelector('#sxAscContinueCancel').focus({preventScroll:true});
 return true;
}
function sxAscModalLoad(){
 const state=window.SXAscensionPrescription?.read?.(),select=document.getElementById('sxAscContinueLift');
 if(!state||!select){sxAscModalMessage('Active AscensionX cycle unavailable.');return}
 let loaded=false;
 if(select.value==='__ADAPTIVE_SUPPORT__'){
  const slot=window.SXAscensionAdaptive?.selectableSupportDay?.(),selected=select.selectedOptions[0];
  if(!slot||String(slot.week)!==selected?.dataset.week||slot.day!==selected?.dataset.day){sxAscModalMessage('This assistance session has changed. Reopen Continue.');return;}
  if(!slot.ready&&!confirm('Load '+slot.title+' before the remaining primary lifts? This changes workout order, not the primary lift progression.'))return;
  loaded=window.SpartanXStartAscensionAdaptiveSupportSession?.({
   cycleId:state.cycle.created,week:slot.week,day:slot.day,name:slot.title,allowEarly:!slot.ready
  })===true;
 }else{
  let workout=window.SXAscensionPrescription?.build?.(state,select.value);
  if(sxGoalReviewed){
   const G=window.SXGoalIntelligence,P=window.SXAscensionPrescription;
   const updated=window.spartanxCanReviewGoalSession?.()===true&&G?.revalidatePrescription?.(select.value,localStorage,workout,sxGoalReviewed,P.warmupPlan);
   if(!updated){sxGoalReviewed=null;sxGoalAutoSkip=true;sxAscModalRender();sxAscModalMessage('Training data changed. Review the refreshed prescription before loading.');return;}
   workout=updated;
  }
  loaded=!!workout&&window.spartanxImport531?.(workout)===true;
 }
 if(loaded){sxAscModalClose();return}
 sxAscModalMessage('Could not load the prescribed session. Your saved cycle has not been changed.');
}
window.spartanxOpenAscensionWorkoutPopup=sxAscModalOpen;

function readCycle(){
 // The shared prescription reader repairs stale per-lift week pointers from
 // qualifying completed logs before the Workout card and Continue can disagree.
 const state=window.SXAscensionPrescription?.read?.()||null;
 const cycle=state?.cycle;
 if(!cycle||typeof cycle.created!=='string'||!Number.isFinite(Date.parse(cycle.created)))return null;
 const lifts=(Array.isArray(cycle.exercises)?cycle.exercises:LIFTS).filter((lift,i,arr)=>LIFTS.includes(lift)&&arr.indexOf(lift)===i);
 if(!lifts.length)return null;
 const logs=(Array.isArray(state.logs)?state.logs:[]).filter(log=>{
  if(log?.cycleId)return log.cycleId===cycle.created;
  const time=Date.parse(log?.date||''),started=Date.parse(cycle.created);
  return Number.isFinite(time)&&time>=started;
 });
 const items=lifts.map(lift=>{
  const week=Math.max(1,Math.min(6,Math.round(Number(cycle.weeks?.[lift]||cycle.currentWeek)||1)));
  const doneWeek6=logs.some(x=>x.lift===lift&&Number(x.week)===6&&x.setsComplete===true);
  const completed=Math.max(doneWeek6?6:0,week-1,
   ...logs.filter(x=>x.lift===lift&&x.setsComplete===true).map(x=>Math.min(6,Math.max(0,Number(x.week)||0))));
  return {lift,week,completed,done:doneWeek6};
 });
 // Preserve the completed cycle until the athlete approves its successor.
 const complete=items.every(x=>x.done);
 const primaryNext=items.filter(x=>!x.done).sort((a,b)=>a.week-b.week||
  lifts.indexOf(a.lift)-lifts.indexOf(b.lift))[0];
 // Once all three main lifts complete a week, choose the pending fourth
 // Adaptive Support day before starting the following week's Squats.
 const support=window.SXAscensionAdaptive?.pendingSupportDay?.();
 const upNext=support?.kind==='support'?
  {kind:'support',lift:'__ADAPTIVE_SUPPORT__',week:support.week,
   day:support.day,title:support.title}:primaryNext;
 const percent=Math.min(100,Math.max(0,Math.round(items.reduce((sum,x)=>sum+x.completed,0)/(items.length*6)*100)));
 return {needsReview:window.SXAscensionCycleIntelligence?.needsSuccessorReview?.(state,localStorage)===true,created:cycle.created,title:String(cycle.title||cycle.name||'AscensionX').trim().slice(0,80)||'AscensionX',items,upNext,percent,complete};
}
function refresh(){
 const cycle=readCycle();
 if(!cycle){
  card.hidden=true;card.dataset.cycleId='';
  const empty=byId('sxAscensionEmpty');if(empty)empty.hidden=false;
  return;
 }
 const correction=byId('sxWeekOneExtension'),picker=byId('sxWeekOneSession'),api=window.SXAscensionPrescription;
 const state=api?.read(),alignment=api?.weekTwoAlignment?.(state,localStorage);
 const candidates=alignment?.candidates||api?.weekOneExtensionCandidates?.(state,localStorage)||[];
 correction.hidden=!alignment&&!candidates.length;
 correction.dataset.mode=alignment?'align':'extension';
 if(!correction.hidden){
  const previous=picker.value;picker.replaceChildren();
  byId('sxWeekOneExplanation').textContent=alignment?'Your SBD lifts are on Week 2 but OHP is on Week 1. Confirm Week 1 is finished and start all five days on Week 2. Optionally attach your completed Smith press workout to Week 1 Day 5.':'Completed your first OHP day as an extra Week 1 session? Select the saved workout to correct the calendar, without progressing barbell OHP.';
  byId('sxWeekOneLabel').textContent=alignment?'Saved workout (optional)':'Saved workout';
  const empty=document.createElement('option');empty.value='';empty.textContent=alignment?'Align Week 2 without attribution':'Choose the completed OHP workout';picker.appendChild(empty);
  for(const session of candidates){const option=document.createElement('option');option.value=session.sessionId;option.textContent=session.name+' · '+new Date(session.date).toLocaleString();picker.appendChild(option);}
  picker.value=candidates.some(s=>s.sessionId===previous)?previous:'';
  byId('sxWeekOneApply').textContent=alignment?'ALIGN ALL DAYS TO WEEK 2':'COUNT AS WEEK 1 · DAY 5';
  byId('sxWeekOneApply').disabled=!alignment&&!picker.value;
 }
 const {upNext,percent,complete,needsReview}=cycle;
 card.hidden=false;card.dataset.cycleId=cycle.created;
 const empty=byId('sxAscensionEmpty');if(empty)empty.hidden=true;
 byId('sxAscensionTitle').textContent=cycle.title;
 byId('sxAscensionSummary').textContent=complete?'AscensionX · Cycle complete · Deload complete':'AscensionX · Powerlifting · Week '+upNext.week+' of 6';
 byId('sxAscensionNext').textContent=complete?cycle.items.length+' of '+cycle.items.length+' deloads completed':upNext.kind==='support'?'NEXT: '+upNext.title:'NEXT: '+upNext.lift+' · Week '+upNext.week;
 byId('sxAscensionPercent').textContent=percent+'%';
 byId('sxAscensionProgressFill').style.width=percent+'%';
 byId('sxAscensionProgress').setAttribute('aria-valuenow',String(percent));
 byId('sxAscensionContinue').dataset.lift=complete?'':upNext.lift;
 byId('sxAscensionContinue').textContent=complete?'Review & optimise next cycle':needsReview?'Optimise cycle before training':'Continue training';
 byId('sxAscensionManage').hidden=complete;
 byId('sxAscensionManage').style.display=complete?'none':'';
}
function launch(mode,context='auto'){
 const state=readCycle();
 // Continue uses a native popup above the real Workout page.
 if(mode==='continue'&&state&&!state.complete&&!state.needsReview&&sxAscModalOpen(state.upNext?.lift))return true;
 if(typeof window.spartanxOpenEmbeddedAscensionX==='function'){
  // The linked cycle is read fresh from AscensionX state, not copied into a new planner.
  const destination=mode==='review'||(state?.complete&&mode!=='view')||(state?.needsReview&&mode==='continue')?'review':mode==='continue'&&state?'continue':mode==='manage'&&state?'manage':mode==='view'&&state?'view':'home';
  return window.spartanxOpenEmbeddedAscensionX(destination,destination==='continue'?state.upNext.lift:null,context)===true;
 }
 // The connection normally exists; gracefully retain access via Training Tools.
 if(typeof switchScreen==='function')switchScreen('tools');
 return false;
}
// Used by Active Session → Options. With a cycle: preview the next prescribed
// lift/week; without one: open the real AscensionX cycle setup.
window.spartanxQuickStartAscension=(context='auto')=>launch(readCycle()?'continue':'home',context);
byId('sxWeekOneSession').addEventListener('change',()=>{byId('sxWeekOneApply').disabled=byId('sxWeekOneExtension').dataset.mode!=='align'&&!byId('sxWeekOneSession').value;});
byId('sxWeekOneApply').addEventListener('click',()=>{
 const id=byId('sxWeekOneSession').value,align=byId('sxWeekOneExtension').dataset.mode==='align';
 if(!align&&!id)return;
 if(!confirm(align?'Confirm your original Week 1 training (including assistance) is finished. Start all five days on Week 2? '+(id?'The selected Smith press workout will be attributed to Week 1 Day 5. ':'No extra workout will be attributed. ')+'No barbell OHP strength credit will be added.':'Count this saved workout as Week 1 Day 5? Week 2 begins with squats; saved workout weights and barbell OHP strength remain unchanged.'))return;
 const result=align?window.SXAscensionPrescription?.applyWeekTwoAlignment?.(id,localStorage):window.SXAscensionPrescription?.applyWeekOneExtension?.(id,localStorage);
 if(!result?.valid){byId('sxWeekOneStatus').textContent=result?.message||'Unable to apply correction.';return;}
 window.dispatchEvent(new CustomEvent('spartx:ascensionCycleUpdated'));
});
byId('sxAscensionContinue').addEventListener('click',()=>launch('continue'));
byId('sxAscensionOptions').addEventListener('click',()=>{
 const menu=byId('sxAscensionOptionsMenu');
 menu.hidden=!menu.hidden;
 byId('sxAscensionOptions').setAttribute('aria-expanded',String(!menu.hidden));
});
byId('sxAscensionView').addEventListener('click',()=>{
 byId('sxAscensionOptionsMenu').hidden=true;
 byId('sxAscensionOptions').setAttribute('aria-expanded','false');
 launch('view','workout');
});
byId('sxAscensionOptimise').addEventListener('click',()=>{
 byId('sxAscensionOptionsMenu').hidden=true;
 byId('sxAscensionOptions').setAttribute('aria-expanded','false');
 launch('review','workout');
});
byId('sxAscensionManage').addEventListener('click',()=>{
 byId('sxAscensionOptionsMenu').hidden=true;
 byId('sxAscensionOptions').setAttribute('aria-expanded','false');
 launch('manage','workout');
});
window.addEventListener('spartx:ascensionCycleUpdated',refresh);
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY||e.key==='spartx_db'||e.key==='sx_ascension_support_confirm_v1'||e.key===null)refresh()});
window.addEventListener('pageshow',refresh);
// Adaptive Programming loads after this card. Refresh once the full page loads.
window.addEventListener('load',refresh);
window.addEventListener('focus',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
byId('trackerNav')?.addEventListener('click',()=>requestAnimationFrame(refresh));
window.spartanxRefreshAscensionQuickAccess=refresh;
refresh();
})();