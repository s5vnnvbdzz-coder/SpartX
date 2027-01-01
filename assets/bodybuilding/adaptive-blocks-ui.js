(function(){
'use strict';
const M=window.SXAdaptiveBlocks,legacy=document.getElementById('sxBodybuildingProgrammeCard'),main=document.querySelector('body > main');
if(!M||!legacy||!main)return;
// Release gate: retain the engine and all saved plans, but do not mount
// either unfinished programme card or its setup screen in production.
const CORE_PROGRAMMES_RELEASED=true; // Only the new 12-week card is enabled on this development branch.
legacy.hidden=true;legacy.style.display='none';
if(!CORE_PROGRAMMES_RELEASED)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=m=>m==='powerlifting'?'AscensionX Periodised':'Powerbuilding';
const subtitle=m=>m==='powerlifting'?'12-week strength programme':'12 weeks · Hypertrophy / Strength & size / Hybrid';
const history=()=>window.SpartanXAdaptiveBlockHistory?.()||[];
const drafts=()=>window.SpartanXAdaptiveBlockDrafts?.()||[];
const readPlans=()=>{
 const original=M.read();
 if(typeof window.SpartanXAdaptiveBlockHistory!=='function'||typeof window.SpartanXAdaptiveBlockDrafts!=='function')return original;
 const upgraded=M.upgradePhasePlans(original,history(),drafts());
 if(upgraded!==original){try{M.save(upgraded);}catch(_){return original;}}
 return upgraded;
};
const current=(s=readPlans())=>M.periodisedPlans(s).find(p=>p.id===s.activeId)||null;
const action=(text,id,cls='',attrs='')=>'<button type="button" class="sx-block-action '+cls+'" data-action="'+id+'" '+attrs+'>'+text+'</button>';
let view='overview',editId=null,editorFromHub=false;

let mode='powerlifting',previewWeek=null;
const screen=document.createElement('section');screen.id='sxAdaptiveBlockScreen';screen.className='screen sx-block-screen';main.append(screen);
const cards={};
for(const m of ['powerlifting']){
 const card=document.createElement('section');card.className='card sx-programme-card sx-block-card';card.id=m==='powerlifting'?'sxAdaptivePowerliftingCard':'sxAdaptivePowerbuildingCard';
 const slot=document.createElement('div');slot.id='sxAscensionPeriodisedSlot';slot.dataset.trainingCategory='powerlifting';slot.append(card);legacy.before(slot);cards[m]=card;
 card.addEventListener('click',event=>{
  const menu=card.querySelector('.sx-programme-options'),toggle=card.querySelector('[data-block-menu]');
  if(event.target.closest('[data-block-menu]')){event.stopPropagation();const opening=menu.hidden;menu.hidden=!opening;toggle.setAttribute('aria-expanded',String(opening));return;}
  if(event.target.closest('[data-block-view]')){event.stopPropagation();menu.hidden=true;toggle.setAttribute('aria-expanded','false');open(m,'overview');return;}
  if(event.target.closest('[data-block-manage]')){event.stopPropagation();menu.hidden=true;toggle.setAttribute('aria-expanded','false');edit(current()?.id,true);return;}
  if(event.target.closest('[data-block-cleanup]')){event.stopPropagation();menu.hidden=true;toggle.setAttribute('aria-expanded','false');open(m,'cleanup');return;}
  if(event.target.closest('.sx-programme-options'))return;
  open(m);
 });
 card.addEventListener('keydown',event=>{if(event.key==='Escape'){const menu=card.querySelector('.sx-programme-options'),toggle=card.querySelector('[data-block-menu]');if(menu&&!menu.hidden){menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();event.stopPropagation();}}});
}
legacy.hidden=true;legacy.style.display='none';
document.addEventListener('click',event=>{for(const card of Object.values(cards)){const menu=card.querySelector('.sx-programme-options');if(menu&&!menu.hidden&&!card.contains(event.target)){menu.hidden=true;card.querySelector('[data-block-menu]')?.setAttribute('aria-expanded','false');}}});
function refreshCards(){
 const s=readPlans(),p=current(s),saved=M.periodisedPlans(s);
 for(const [m,card] of Object.entries(cards)){
 const g=p?.mode===m?M.progress(p,history()):null;
 const signature=JSON.stringify([p?.id,g?.completed,g?.total,g?.next?.week,g?.next?.day?.name,saved.length]);if(card.dataset.signature===signature)continue;card.dataset.signature=signature;
 card.classList.toggle('sx-programme-empty',!g);card.classList.toggle('sx-programme-complete',!!g?.finished);
 card.innerHTML='<div class="sx-programme-head"><div><div class="sx-programme-kicker">POWERLIFTING</div><h3 class="sx-programme-title">'+label(m)+'</h3></div>'+(g?'<div class="sx-programme-menu-wrap"><button type="button" class="sx-programme-menu-button" data-block-menu aria-label="AscensionX Periodised programme options" aria-expanded="false" aria-controls="sxBlockOptions"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg></button><div class="sx-programme-options" id="sxBlockOptions" hidden><button type="button" data-block-view>View cycle</button><button type="button" data-block-manage>Manage programme</button>'+(saved.length>1?'<button type="button" data-block-cleanup>Remove old cycles</button>':'')+'</div></div>':'')+'</div><p class="sx-programme-meta">'+(g?g.finished?'Programme complete':'Week '+g.next.week+' of 12':subtitle(m))+'</p>'+(g?'<div class="sx-programme-progressline"><span>Cycle progression</span><strong>'+Math.round(g.completed/g.total*100)+'%</strong></div><div class="sx-programme-progress"><span style="width:'+100*g.completed/g.total+'%"></span></div>':'')+'<div class="sx-programme-footer">'+(g?.next?'<span class="sx-programme-next">Next: '+esc(g.next.day.name)+'</span>':!g&&saved.length?'<span class="sx-programme-next">Resume or remove old cycles</span>':'')+'<button type="button" class="sx-programme-continue">'+(g?g.finished?'Review':'Continue':saved.length?'Manage programme':'Set up programme')+'</button></div>';
 }
}
function classicOneRms(){
 try{const state=JSON.parse(localStorage.getItem('ascensionx_strength_v1')||'null');const p=state?.profile;
 return Object.fromEntries(M.allLifts.map(l=>[l,Number(p?.max?.[l])||'']));}catch(_){return {};}
}
function header(){return '<div class="sx-block-header"><div><h1>'+ (view==='editor'&&editId?'Manage programme':view==='cleanup'?'Manage old cycles':label(mode)) +'</h1><p class="muted">'+(view==='editor'&&editId||view==='cleanup'?label(mode):subtitle(mode))+'</p></div><button type="button" class="sx-page-back" data-action="back" aria-label="Back"><span class="sx-page-back-arrow" aria-hidden="true">←</span></button></div>';}
function choicesRow(name,items,chosen){
 return '<div class="sx-block-segments">'+items.map(([value,title])=>'<label><input type="radio" name="'+esc(name)+'" value="'+esc(value)+'" '+(String(value)===String(chosen)?'checked':'')+'><span>'+esc(title)+'</span></label>').join('')+'</div>';
}
function setup(p){
 const week=p?M.editWeek(p,history(),drafts()):1;
 if(p&&!week)return '<article class="card"><p>Finish or discard the active workout before editing, or delete the completed cycle.</p>'+action('Delete','delete','sx-block-danger','data-id="'+esc(p.id)+'"')+'</article>';
 const c=p?M.settingsAt(p,week):null,legacy=p&&p.methodologyVersion!==2,oneRms=c?(legacy?c.tms:c.oneRms):classicOneRms();
 const lifts=c?M.selected(c):M.LIFTS,experience=c?.experience==='experienced'?'intermediate':c?.experience||'intermediate';
 return '<article class="card sx-block-setup-card"><form id="sxBlockSetup" data-edit-id="'+esc(p?.id||'')+'" data-effective-week="'+week+'"><fieldset><legend>Sessions per week</legend>'+choicesRow('days',[['3','3'],['4','4'],['5','5']],c?.days||4)+'</fieldset><fieldset><legend>Training experience</legend>'+choicesRow('experience',[['beginner','Beginner'],['intermediate','Intermediate'],['advanced','Advanced']],experience)+'</fieldset><div class="sx-block-lift-header"><strong>Primary lifts</strong><span>'+(legacy?'Training max':'Current 1RM')+' (kg)</span></div>'+M.allLifts.map((l,i)=>{
 const on=lifts.includes(l),id='sxBlock1RM'+i;
 return '<div class="sx-block-lift-row"><label class="sx-block-check" for="sxBlockLift'+i+'"><input type="checkbox" id="sxBlockLift'+i+'" name="lift" value="'+esc(l)+'" '+(on?'checked':'')+'><span>'+esc(l)+'</span></label><input class="sx-block-max" type="text" inputmode="decimal" pattern="[0-9]+(?:[.,][0-9]+)?" aria-label="'+esc(l)+(legacy?' training max (kg)':' current 1RM (kg)')+'" id="'+id+'" name="'+esc(l)+'" value="'+esc(oneRms[l]||'')+'" placeholder="kg" '+(on?'required':'disabled')+'></div>';
 }).join('')+(p&&week>1?'<p class="sx-block-hint muted">Changes apply from Week '+week+'. Earlier weeks stay unchanged.</p>':'')+'<div class="sx-block-actions sx-block-editor-actions"><button class="sx-block-action" type="submit">'+(p?'Save':'Create programme')+'</button>'+(p?action('Delete','delete','sx-block-danger','data-id="'+esc(p.id)+'"'):'')+'</div></form></article>';
}
function cleanup(s){
 const active=current(s);
 return '<article class="card sx-block-cleanup">'+M.periodisedPlans(s).map(p=>{const g=M.progress(p,history()),isActive=active?.id===p.id;return '<div class="sx-block-old-row"><div><strong>'+esc(p.createdAt?.slice(0,10)||'Cycle')+(isActive?' · Current':'')+'</strong><small>'+(g.finished?'Complete':'Week '+g.next.week+' of 12')+'</small></div><div class="sx-block-actions">'+(isActive?action('Edit','edit','','data-id="'+esc(p.id)+'"'):action('Resume','activate','','data-id="'+esc(p.id)+'" '+(active?'disabled':'')))+action('Delete','delete','sx-block-danger','data-id="'+esc(p.id)+'"')+'</div></div>';}).join('')+'</article>';
}
function athleteFeedback(p,h){
 const week=M.feedbackWeek(p,h);
 const points=week?M.weaknessesFor(p,week):{};
 const lifts=week?M.selected(M.settingsAt(p,week)).filter(l=>M.techniqueOptions(l).length):[];
 const evidence=window.SXAthleteObservations?.techniqueEvidence(p.techniqueReviews,{core:window.SXCore,beforeMs:Date.now()});
 const recent=(evidence?.reviews||[]).slice(0,3).map(r=>'<p class="muted"><strong>'+esc(r.lift)+' · '+esc(r.weightKg)+' kg × '+esc(r.reps)+'</strong> · '+esc(r.observedOn)+'<br>'+esc(r.findings)+(r.appliedFromWeek?' · Assistance feedback from Week '+r.appliedFromWeek:' · Review only')+'</p>').join('');
 const motion='<details class="sx-block-feedback-lift" id="sxBlockTechniqueReview"><summary>Import coach video review</summary><p class="muted">Paste a structured review from your coach. Clip timing and visual effort are estimates, not measured velocity or logged RPE. No automatic 1RM changes.</p><form id="sxBlockTechniqueImport"><label for="sxBlockTechniqueJson">Review JSON</label><textarea id="sxBlockTechniqueJson" name="review" rows="5" maxlength="3500" required placeholder="Paste the review here"></textarea>'+(week?'<label class="sx-block-check"><input type="checkbox" name="apply"><span>Use recognised sticking points for future assistance from Week '+week+'</span></label>':'')+'<button type="submit" class="secondary">Save review</button></form>'+recent+'</details>';
 return '<article class="card sx-block-feedback"><details><summary>Technique &amp; recovery feedback</summary><p class="muted">'+(week?'Sticking points guide assistance from Week '+week+'. Recovery is assessed from logged training.':'No future training week remains.')+'</p>'+motion+lifts.map(l=>{
 const current=Array.isArray(points[l])?points[l]:points[l]?[points[l]]:[];
 return '<details class="sx-block-feedback-lift"><summary>'+esc(l)+(current.length?' · '+esc(M.techniqueOptions(l).filter(o=>current.includes(o.id)).map(o=>o.label).join(', ')):'')+'</summary><form class="sx-block-feedback-form" data-lift="'+esc(l)+'">'+M.techniqueOptions(l).map(o=>'<label class="sx-block-check"><input type="checkbox" name="weak" value="'+esc(o.id)+'" '+(current.includes(o.id)?'checked':'')+'><span>'+esc(o.label)+'</span></label>').join('')+'<button type="submit" class="secondary">Save sticking points</button></form></details>';
 }).join('')+'</details></article>';
}
function sessionDeviation(p,h,plan,w){
 const detector=window.SXSessionDeviation,items=M.deviationReview(p,h);
 if(!detector||!items.length)return '';
 const risk=plan.deviationGuard?.risks||[];
 const latest=items.slice(0,4).map(r=>'<p class="muted"><strong>'+esc(r.lift)+' · Week '+r.week+' · '+esc(detector.label(r))+'</strong><br>'+esc(detector.describe(r))+'</p>').join('');
 return '<article class="card sx-block-feedback" id="sxBlockSessionDeviation"><details '+(risk.length?'open':'')+'><summary>Session deviation review</summary>'+latest+(risk.length?'<p><strong>Week '+w+' recovery guard</strong><br>Overlapping assistance capped at RPE 7; hold baseline sets. Review primary effort; phase loading unchanged.</p>':'<p class="muted">Test singles are kept separate from normal progression. Review recovery; no automatic 1RM replacement.</p>')+'</details></article>';
}
function timeline(p){return '<div class="sx-block-timeline">'+Array.from({length:p.weeks},(_,i)=>'<button type="button" class="'+(previewWeek===i+1?'selected':'')+'" data-action="week" data-week="'+(i+1)+'" title="'+esc(M.phaseFor(p,i+1))+'">'+(i+1)+'</button>').join('')+'</div>';}
function dashboard(p){
 const h=history(),g=M.progress(p,h),currentWeek=g.next?.week||p.weeks,c=M.settingsAt(p,currentWeek);
 if(!previewWeek)previewWeek=currentWeek;
 const w=previewWeek,plan=M.prescribeWeek(p,w,h),percent=Math.round(100*g.completed/g.total);
 const rows=plan.sessions.map(d=>'<details class="sx-block-day" '+(g.next?.day.id===d.id&&g.next?.week===w?'open':'')+'><summary>'+esc(d.name)+'</summary>'+d.exercises.map(e=>'<div class="sx-block-ex"><strong>'+esc(e.name)+'</strong><small>'+esc(e.role==='primary'?(e.oneRM?'1RM '+e.oneRM+' kg · '+e.topPercent+'% · ':'TM '+e.tm+' kg · '):'')+'RPE '+esc(e.targetRpe)+'</small><div class="sx-block-sets">'+e.sets.filter(s=>s.type!=='Warm-up').map(s=>'<span class="sx-block-set">'+esc((s.weight!==''&&s.weight!=null?s.weight+' kg × ':'')+s.reps)+'</span>').join(' - ')+'</div>'+(e.assessment?'<small>Opening single · adaptive attempts</small>':'')+'</div>').join('')+'</details>').join('');
 const blocked=g.next&&M.prescribe(p,g.next.week,g.next.day.id,h).blocked;
 return '<article class="card sx-block-summary"><div class="sx-block-summary-head"><div><small>Week '+currentWeek+' of 12</small><h2>'+esc(g.finished?'Programme complete':M.phaseFor(p,currentWeek))+'</h2></div><strong>'+percent+'%</strong></div><div class="sx-block-progress" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><span style="width:'+percent+'%"></span></div><div class="sx-block-summary-meta"><span>'+g.completed+' / '+g.total+' sessions</span><span>'+c.days+' sessions / week</span></div>'+(g.next?'<div class="sx-block-next"><span>Next session</span><strong>'+esc(g.next.day.name)+'</strong></div>':'')+'<div class="sx-block-actions sx-block-start-actions">'+(g.next?action('Start workout','start','',blocked?'disabled':''):'')+action('Edit','edit','','data-id="'+esc(p.id)+'"')+'</div>'+(blocked?'<p class="muted">This session has a previously paused or excluded movement. '+action('Clear prior restrictions','clear-restrictions')+'</p>':'')+'</article>'+sessionDeviation(p,h,plan,w)+'<article class="card sx-block-preview"><div class="sx-block-preview-head"><h2>Programme preview</h2><small>Week '+w+'</small></div>'+timeline(p)+'<h3>'+esc(M.phaseFor(p,w))+'</h3>'+rows+'</article>'+athleteFeedback(p,h);
}
function render(){
 const s=readPlans(),p=current(s),plans=M.periodisedPlans(s);
 if(view==='editor'&&editId&&!plans.some(p=>p.id===editId)){view='overview';editId=null;}
 if(view==='overview'&&!p&&plans.length)view='cleanup';
 screen.innerHTML=header()+(view==='cleanup'?cleanup(s):view==='editor'?setup(plans.find(p=>p.id===editId)):p?dashboard(p):setup(null));
 refreshCards();
}
function open(m,dest='overview'){mode=m;view=dest;editId=null;previewWeek=null;render();if(!screen.classList.contains('active'))window.spartanxNavigateScreen?.(screen.id,{instant:true});}
function edit(id,fromHub=false){
 const p=M.periodisedPlans(readPlans()).find(p=>p.id===id);if(!p)return;
 if(M.hasDraft(id,drafts())){alert('Finish or discard the active workout before editing.');return;}
 view='editor';editId=id;editorFromHub=fromHub;render();
 if(!screen.classList.contains('active'))window.spartanxNavigateScreen?.(screen.id,{instant:true});
}
function deletePlan(id,inScreen=true){
 if(!id)return;
 try{
  M.deleteCycle(readPlans(),id,drafts());
  if(!confirm('Delete this Periodised cycle? Your logged workouts will be kept.'))return;
  M.save(M.deleteCycle(readPlans(),id,drafts()));view='overview';editId=null;previewWeek=null;
  if(inScreen||screen.classList.contains('active'))render();else refreshCards();
 }catch(e){alert(e.message);}
}
screen.addEventListener('submit',event=>{
 const form=event.target;
 if(form.id==='sxBlockTechniqueImport'){
  event.preventDefault();try{
   const s=readPlans(),p=current(s),f=new FormData(form);
   if(!p)return;
   let review;try{review=JSON.parse(String(f.get('review')));}catch(_){throw Error('Paste valid review JSON.');}
   const result=M.recordTechniqueReview(p,history(),review,{beforeMs:Date.now(),apply:f.has('apply'),drafts:drafts()});
   M.save({...s,programmes:s.programmes.map(x=>x.id===p.id?result.plan:x)});render();
   const details=screen.querySelector('.sx-block-feedback>details');if(details)details.open=true;
   const panel=screen.querySelector('#sxBlockTechniqueReview');if(panel)panel.open=true;
   const notice=document.createElement('p');notice.className='muted';notice.setAttribute('role','status');notice.textContent=result.week?'Review saved. CORE will consider the selected technique feedback from Week '+result.week+'.':'Review saved for Intelligence. Programme not changed.';panel?.append(notice);
  }catch(e){alert(e.message);}return;
 }
 if(form.matches('.sx-block-feedback-form')){
  event.preventDefault();try{const s=readPlans(),p=current(s),f=new FormData(form);if(!p||p.periodisedVersion!==1)return;
  const input={lift:form.dataset.lift,ids:f.getAll('weak')};
  const result=M.setFeedback(p,history(),input);s.programmes=s.programmes.map(x=>x.id===p.id?result.plan:x);M.save(s);render();
  const details=screen.querySelector('.sx-block-feedback>details');if(details)details.open=true;
  const notice=document.createElement('p');notice.className='muted';notice.setAttribute('role','status');notice.textContent='Saved for Week '+result.week+'.';details?.append(notice);
  }catch(e){alert(e.message);}return;
 }
 if(form.id!=='sxBlockSetup')return;event.preventDefault();
 const f=new FormData(form);try{
 const input={lifts:f.getAll('lift'),days:Number(f.get('days')),experience:f.get('experience')};
 const values=Object.fromEntries(input.lifts.map(l=>[l,Number(String(f.get(l)).replace(',','.'))]));
 const s=readPlans();
 if(form.dataset.editId){
  const p=M.periodisedPlans(s).find(x=>x.id===form.dataset.editId);if(!p)throw Error('Cycle not found.');
  const result=M.editCycle(p,{...input,oneRms:values,tms:values},history(),drafts());
  if(result.week!==Number(form.dataset.effectiveWeek))throw Error('Training progress changed. Reopen Manage programme.');
  M.save({...s,programmes:s.programmes.map(x=>x.id===p.id?result.plan:x)});
 }else M.save(M.addCycle(s,M.create({...input,mode,periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,oneRms:values,history:history()})));
 view='overview';editId=null;previewWeek=null;render();
 }catch(e){alert(e.message);}
});
screen.addEventListener('click',event=>{
 const b=event.target.closest('[data-action]');if(!b)return;
 const a=b.dataset.action,s=readPlans(),p=current(s);
 if(a==='back'){if(view==='editor'&&editId&&!editorFromHub||view==='cleanup'&&p){view='overview';editId=null;render();return;}window.spartanxReturnToScreen?.('workout');return;}
 if(a==='edit'){edit(b.dataset.id||p?.id);return;}
 if(a==='delete'){deletePlan(b.dataset.id||p?.id);return;}
 if(a==='activate'){try{M.save(M.resumeCycle(s,b.dataset.id,drafts()));view='overview';previewWeek=null;render();}catch(e){alert(e.message);}return;}
 if(!p)return;
 if(a==='week'){previewWeek=Number(b.dataset.week);render();return;}
 if(a==='start'){const next=M.progress(p,history()).next;if(next)window.SpartanXStartAdaptiveBlockSession?.(p.id,next.week,next.day.id);return;}
 if(a==='clear-restrictions'&&confirm('Clear the prior saved movement restrictions? Only resume movements you are comfortable training.')){p.paused=[];p.excluded=[];M.save(s);render();}
});
// Select existing numeric text on first focus/tap; text + decimal inputmode
// works with keyboard selection in Chromium and mobile Safari.
let firstTap=null;
screen.addEventListener('pointerdown',event=>{const input=event.target.closest('.sx-block-max');firstTap=input&&document.activeElement!==input?input:null;});
screen.addEventListener('focusin',event=>{if(event.target.matches('.sx-block-max')&&!event.target.disabled)event.target.select();});
screen.addEventListener('click',event=>{if(firstTap===event.target){event.target.select();firstTap=null;}});
screen.addEventListener('change',event=>{
 if(event.target.matches('#sxBlockSetup input[name="lift"]')){
  const field=event.target.closest('.sx-block-lift-row').querySelector('.sx-block-max');field.disabled=!event.target.checked;field.required=event.target.checked;return;
 }

});
window.addEventListener('spartx:adaptiveBlockSessionSaved',()=>{previewWeek=null;view='overview';editId=null;if(screen.classList.contains('active'))render();else refreshCards();});
window.addEventListener('storage',()=>{if(screen.classList.contains('active'))render();else refreshCards();});
const workout=document.getElementById('workout');
if(workout)new MutationObserver(()=>{if(workout.classList.contains('active'))refreshCards();}).observe(workout,{attributes:true,attributeFilter:['class']});
function importClassic(){
 try{
  if(M.periodisedPlans(readPlans()).length){alert('A Periodised cycle already exists. Edit or delete it first.');open('powerlifting');return;}
  const state=JSON.parse(localStorage.getItem('ascensionx_strength_v1')||'null'),prefs=window.SXAscensionAdaptive?.read?.(state?.cycle?.created)||{};
  const p=M.duplicateClassic(state,{...prefs,trainingDays:[],methodologyVersion:2,feedbackVersion:1},history());
  if(!confirm('Duplicate Classic AscensionX into a new 12-week programme? Current 1RMs, training maxes, selected lifts and available preferences are retained. '+p.sourceCompleted+' completed primary exposures stay in the original history; '+(p.successor?.knownEffort||0)+' qualified effort exposures inform the successor review. No completed weeks are copied. Classic stays unchanged.'))return;
  M.save(M.addCycle(readPlans(),p));open('powerlifting');
 }catch(e){alert(e.message);}
}
const menu=document.getElementById('sxAscensionOptionsMenu');
if(menu){const b=document.createElement('button');b.type='button';b.textContent='DUPLICATE INTO PERIODISED';b.id='sxAscensionDuplicatePeriodised';b.addEventListener('click',()=>{menu.hidden=true;document.getElementById('sxAscensionOptions')?.setAttribute('aria-expanded','false');importClassic();});menu.append(b);}
window.SXAdaptiveBlockUI=Object.freeze({open,refresh:refreshCards,importClassic});refreshCards();
})();
