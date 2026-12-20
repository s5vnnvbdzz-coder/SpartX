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
let mode='powerlifting',previewWeek=null;
const screen=document.createElement('section');screen.id='sxAdaptiveBlockScreen';screen.className='screen sx-block-screen';main.append(screen);
const cards={};
for(const m of ['powerlifting']){
 const card=document.createElement('section');card.className='card sx-programme-card sx-block-card';card.id=m==='powerlifting'?'sxAdaptivePowerliftingCard':'sxAdaptivePowerbuildingCard';
 const slot=document.createElement('div');slot.id='sxAscensionPeriodisedSlot';slot.dataset.trainingCategory='powerlifting';slot.append(card);legacy.before(slot);cards[m]=card;
 card.addEventListener('click',event=>{
  const menu=card.querySelector('.sx-programme-options'),toggle=card.querySelector('[data-block-menu]');
  if(event.target.closest('[data-block-menu]')){event.stopPropagation();const opening=menu.hidden;menu.hidden=!opening;toggle.setAttribute('aria-expanded',String(opening));return;}
  if(event.target.closest('[data-block-manage]')){event.stopPropagation();mode=m;newPlan=true;previewWeek=null;render();window.spartanxNavigateScreen?.(screen.id,{instant:true});return;}
  if(event.target.closest('.sx-programme-options'))return;
  open(m);
 });
 card.addEventListener('keydown',event=>{if(event.key==='Escape'){const menu=card.querySelector('.sx-programme-options'),toggle=card.querySelector('[data-block-menu]');if(menu&&!menu.hidden){menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();event.stopPropagation();}}});
}
legacy.hidden=true;legacy.style.display='none';
document.addEventListener('click',event=>{for(const card of Object.values(cards)){const menu=card.querySelector('.sx-programme-options');if(menu&&!menu.hidden&&!card.contains(event.target)){menu.hidden=true;card.querySelector('[data-block-menu]')?.setAttribute('aria-expanded','false');}}});
function refreshCards(){
 const active=M.active(),p=active?.periodisedVersion===1?active:null;
 for(const [m,card] of Object.entries(cards)){
 const g=p?.mode===m?M.progress(p,history()):null;
 card.classList.toggle('sx-programme-empty',!g);card.classList.toggle('sx-programme-complete',!!g?.finished);
 card.innerHTML='<div class="sx-programme-head"><div><div class="sx-programme-kicker">POWERLIFTING</div><h3 class="sx-programme-title">'+label(m)+'</h3></div>'+(g?'<div class="sx-programme-menu-wrap"><button type="button" class="sx-programme-menu-button" data-block-menu aria-label="AscensionX Periodised programme options" aria-expanded="false" aria-controls="sxBlockOptions"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg></button><div class="sx-programme-options" id="sxBlockOptions" hidden><button type="button" data-block-manage>Manage programmes</button></div></div>':'')+'</div><p class="sx-programme-meta">'+(g?g.finished?'Programme complete':'Week '+g.next.week+' of 12':subtitle(m))+'</p>'+(g?'<div class="sx-programme-progressline"><span>Cycle progression</span><strong>'+Math.round(g.completed/g.total*100)+'%</strong></div><div class="sx-programme-progress"><span style="width:'+100*g.completed/g.total+'%"></span></div>':'')+'<div class="sx-programme-footer"><span class="sx-programme-next">'+(g?.next?'Next: '+esc(g.next.day.name):'12-week CORE programme')+'</span><button type="button" class="sx-programme-continue">'+(g?g.finished?'Review':'Continue':'Set up programme')+'</button></div>';
 }
}
function classicOneRms(){
 try{const state=JSON.parse(localStorage.getItem('ascensionx_strength_v1')||'null');const p=state?.profile;
 return Object.fromEntries(M.allLifts.map(l=>[l,Number(p?.max?.[l])||'']));}catch(_){return {};}
}
function header(){return '<header class="sx-block-header"><div><h1>'+label(mode)+'</h1><p class="muted">'+subtitle(mode)+'</p></div><button type="button" class="secondary" data-action="back" aria-label="Back to workouts">←</button></header>';}
function choicesRow(name,items,chosen){
 return '<div class="sx-block-segments">'+items.map(([value,title])=>'<label><input type="radio" name="'+esc(name)+'" value="'+esc(value)+'" '+(value===chosen?'checked':'')+'><span>'+esc(title)+'</span></label>').join('')+'</div>';
}
function setup(){
 const oneRms=classicOneRms(),s=M.read(),old=s.programmes.filter(p=>p.periodisedVersion===1);
 return '<article class="card sx-block-setup-card"><form id="sxBlockSetup"><fieldset><legend>Sessions per week</legend>'+choicesRow('days',[['3','3'],['4','4'],['5','5']],'4')+'</fieldset><fieldset><legend>Training experience</legend>'+choicesRow('experience',[['beginner','Beginner'],['intermediate','Intermediate'],['advanced','Advanced']],'intermediate')+'</fieldset><div class="sx-block-lift-header"><strong>Primary lifts</strong><span>Current 1RM (kg)</span></div>'+M.allLifts.map((l,i)=>{
 const on=M.LIFTS.includes(l),id='sxBlock1RM'+i;
 return '<div class="sx-block-lift-row"><label class="sx-block-check" for="sxBlockLift'+i+'"><input type="checkbox" id="sxBlockLift'+i+'" name="lift" value="'+esc(l)+'" '+(on?'checked':'')+'><span>'+esc(l)+'</span></label><input class="sx-block-max" type="text" inputmode="decimal" pattern="[0-9]+(?:[.,][0-9]+)?" aria-label="'+esc(l)+' current 1RM (kg)" id="'+id+'" name="'+esc(l)+'" value="'+esc(oneRms[l]||'')+'" placeholder="kg" '+(on?'required':'disabled')+'></div>';
 }).join('')+'<p class="sx-block-hint muted">Confirm your current 1RMs. Follow sessions in order, on days that suit you.</p><button class="sx-block-create" type="submit">Create programme <span aria-hidden="true">→</span></button></form></article>'+ (old.length?'<article class="card sx-block-saved"><h2>Saved programmes</h2>'+old.map(p=>'<button type="button" class="secondary" data-action="activate" data-id="'+esc(p.id)+'">'+esc(p.createdAt.slice(0,10))+' · '+p.days+' sessions / week <span aria-hidden="true">→</span></button>').join('')+'</article>':'');
}
function athleteFeedback(p,h){
 const week=M.feedbackWeek(p,h);if(!week)return '';
 const points=M.weaknessesFor(p,week),report=(p.capacityReports||[]).find(x=>x.week===week);
 const lifts=M.selected(p).filter(l=>M.techniqueOptions(l).length);
 return '<article class="card sx-block-feedback"><details><summary>Technique &amp; recovery feedback</summary><p class="muted">Changes apply from Week '+week+'. CORE selects assistance for reported sticking points. Completed and current-week sessions stay unchanged.</p>'+lifts.map(l=>{
 const current=Array.isArray(points[l])?points[l]:points[l]?[points[l]]:[];
 return '<details class="sx-block-feedback-lift"><summary>'+esc(l)+(current.length?' · '+esc(M.techniqueOptions(l).filter(o=>current.includes(o.id)).map(o=>o.label).join(', ')):'')+'</summary><form class="sx-block-feedback-form" data-lift="'+esc(l)+'">'+M.techniqueOptions(l).map(o=>'<label class="sx-block-check"><input type="checkbox" name="weak" value="'+esc(o.id)+'" '+(current.includes(o.id)?'checked':'')+'><span>'+esc(o.label)+'</span></label>').join('')+'<button type="submit" class="secondary">Save sticking points</button></form></details>';
 }).join('')+'<form class="sx-block-capacity-form"><fieldset><legend>Training capacity · Week '+week+'</legend>'+choicesRow('capacity',[['normal','Normal'],['reduced','Reduced']],report?.capacity||'normal')+'</fieldset><p class="muted">Optional: report reduced capacity for this week only.</p><button type="submit" class="secondary">Save feedback</button></form></details></article>';
}
function successorSummary(p){const a=p.successor;if(!a)return '';return '<details><summary>CORE successor evidence · '+a.exposures+' linked exposures</summary><p class="muted">'+a.knownEffort+' qualified effort exposures across '+a.programmes+' prior programmes. Confirmed training maxes remain unchanged. Exercise familiarity is not an explicit preference.</p>'+Object.entries(a.primary||{}).map(([n,x])=>'<p class="muted">'+esc(n)+' · '+x.observations+' comparable records · '+esc(x.referencePolicy||'confirmed reference')+'</p>').join('')+'</details>';}
function timeline(p){return '<div class="sx-block-timeline">'+Array.from({length:p.weeks},(_,i)=>'<button type="button" class="'+(previewWeek===i+1?'selected':'')+'" data-action="week" data-week="'+(i+1)+'" title="'+esc(M.phaseFor(p,i+1))+'">'+(i+1)+'</button>').join('')+'</div>';}
function dashboard(p){
 const h=history(),g=M.progress(p,h);if(!previewWeek)previewWeek=g.next?.week||p.weeks;
 const w=previewWeek;
 const weekPlan=M.prescribeWeek(p,w,h),audit=weekPlan.audit;
 const inherited=weekPlan.inherited;
 const inheritanceSummary=successorSummary(p)+(inherited?'<p class="muted">CORE · Dedicated coverage '+(inherited.coverage.complete?'checks passed':'requires review')+'</p>'+inherited.coverage.checks.filter(x=>x.status==='gap').map(x=>'<p class="muted">'+esc(x.muscle+': '+x.pattern+' · '+x.sets+' of '+x.minimum+' dedicated sets')+'</p>').join(''):'');
 const coreSummary=(weekPlan.recoveryFeedback?.limited?'<p class="muted">CORE recovery response · '+esc(weekPlan.recoveryFeedback.reason)+'</p>':'')+(p.sourceCycleId?'<p class="muted">Imported from Classic AscensionX · '+p.sourceCompleted+' prior primary exposures retained as history; new programme starts at Week 1.</p>':'')+inheritanceSummary+'<p class="muted">CORE learning · '+weekPlan.athlete.exposureCount+' recorded comparable exercise exposures across '+weekPlan.athlete.programmeCount+' programmes. '+weekPlan.changes.length+' adaptive volume trials.</p>'+weekPlan.changes.map(x=>'<p class="muted">'+esc(x.name+': '+x.reason)+'</p>').join('')+'<p class="muted">CORE review · '+audit.warnings.length+' workload / exposure observations. '+(audit.scheduleKnown?'Schedule reviewed.':'Training-day spacing not specified.')+'</p>'+audit.warnings.map(x=>'<p class="muted">'+esc(x.message)+'</p>').join('');
 const rows=weekPlan.sessions.map(d=>{const plan=d;return '<details class="sx-block-day" '+(g.next?.day.id===d.id&&g.next?.week===w?'open':'')+'><summary>'+esc(d.name)+(plan.blocked?' · RESTRICTED':'')+'</summary>'+plan.exercises.map(e=>'<div class="sx-block-ex"><strong>'+esc(e.name)+'</strong><small>'+esc(e.role==='primary'?(e.oneRM?'1RM '+e.oneRM+' kg · '+e.topPercent+'% · ':'TM '+e.tm+' kg · '):'')+'RPE '+e.targetRpe+'</small><span>'+e.sets.filter(s=>s.type!=='Warm-up').map(s=>(s.weight!==''?s.weight+' kg × ':'')+s.reps).join(' / ')+'</span><small>'+esc(e.reason)+'</small></div>').join('')+'</details>';}).join('');
 return '<article class="card"><div class="eyebrow">ACTIVE PROGRAMME</div><h2>'+esc(g.finished?'Programme complete':M.phaseFor(p,g.next.week))+'</h2><p class="muted">'+g.completed+' / '+g.total+' sessions complete · '+p.days+' sessions per week</p>'+ (g.next?'<button data-action="start" '+(M.prescribe(p,g.next.week,g.next.day.id,h).blocked?'disabled':'')+'>START '+esc(g.next.day.name.toUpperCase())+' · WEEK '+g.next.week+'</button>':'<p>Review logged results in your workout history.</p>')+'</article><article class="card"><div class="eyebrow">TRAINING MAX INTELLIGENCE</div>'+M.selected(p).map(l=>{const t=M.trainingMax(p,l,h,g.next?.week||p.weeks+1);return '<div class="sx-block-ex"><strong>'+l+' · '+t.tm+' kg</strong><small>'+esc(t.reason)+'</small></div>';}).join('')+'</article><article class="card"><div class="eyebrow">PROGRAMME PREVIEW</div><h2>Week '+w+' · '+esc(M.phaseFor(p,w))+'</h2>'+timeline(p)+'<p class="muted">Future prescriptions are provisional and recalculated from completed training. '+(mode==='powerlifting'?'Retest shows a conservative opener only. Further attempts are athlete-selected according to readiness, with spotters or safeties.':'Review strength and hypertrophy performance after the final recovery week; no mandatory max test.')+'</p>'+coreSummary+rows+'</article>'+athleteFeedback(p,h)+'<article class="card"><div class="eyebrow">MOVEMENT RESTRICTIONS</div><h2>Pause affected movements</h2><p class="muted">If a lift provokes pain, instability or catching, pause it and arrange appropriate assessment before resuming. This is not a rehabilitation prescription.</p>'+M.selected(p).map(l=>'<label class="sx-block-check"><input type="checkbox" data-pause="'+l+'" '+(p.paused.includes(l.toLowerCase().replace(/[^a-z0-9]/g,''))?'checked':'')+'> Pause '+l+'</label>').join('')+'<label>Exclude an assistance exercise<input id="sxBlockExclude" placeholder="Exact exercise name"></label><button class="secondary" data-action="exclude">EXCLUDE MOVEMENT</button><div class="sx-block-exclusions">'+p.excluded.map(x=>'<button class="secondary" data-action="restore" data-id="'+esc(x)+'">Restore '+esc(x)+'</button>').join('')+'</div></article><article class="card"><button class="secondary" data-action="new">CREATE ANOTHER PROGRAMME</button><p class="muted">The existing plan and training history stay saved.</p></article>';
}
let newPlan=false;
function render(){const p=M.active();screen.innerHTML=header()+(p?.periodisedVersion===1&&!newPlan?dashboard(p):setup());refreshCards();}
function open(m){mode=m;previewWeek=null;newPlan=false;render();window.spartanxNavigateScreen?.(screen.id,{instant:true});}
screen.addEventListener('submit',event=>{
 const form=event.target;
 if(form.matches('.sx-block-feedback-form,.sx-block-capacity-form')){
  event.preventDefault();try{const s=M.read(),p=M.active(s),f=new FormData(form);if(!p||p.periodisedVersion!==1)return;
  const input=form.matches('.sx-block-feedback-form')?{lift:form.dataset.lift,ids:f.getAll('weak')}:{capacity:f.get('capacity')};
  const result=M.setFeedback(p,history(),input);s.programmes=s.programmes.map(x=>x.id===p.id?result.plan:x);M.save(s);render();
  const details=screen.querySelector('.sx-block-feedback>details');if(details)details.open=true;
  const notice=document.createElement('p');notice.className='muted';notice.setAttribute('role','status');notice.textContent='Saved for Week '+result.week+'.';details?.append(notice);
  }catch(e){alert(e.message);}return;
 }
 if(form.id!=='sxBlockSetup')return;event.preventDefault();
 const f=new FormData(form);try{
 const p=M.create({mode,periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,lifts:f.getAll('lift'),days:Number(f.get('days')),experience:f.get('experience'),oneRms:Object.fromEntries(f.getAll('lift').map(l=>[l,Number(String(f.get(l)).replace(',','.'))])),history:history()});
 const s=M.read();if(s.activeId&&!confirm('Switch active block programme? The previous programme remains saved. Follow only one primary strength programme at a time.'))return;
 s.programmes.push(p);s.activeId=p.id;M.save(s);newPlan=false;previewWeek=null;render();
 }catch(e){alert(e.message);}
});
screen.addEventListener('click',event=>{
 const b=event.target.closest('[data-action]');if(!b)return;
 const action=b.dataset.action,s=M.read(),p=M.active(s);
 if(action==='back'){window.spartanxReturnToScreen?.('workout');return;}
 if(action==='legacy'){window.SXBodybuildingProgrammes?.open?.();return;}
 if(action==='new'){newPlan=true;render();return;}
 if(action==='activate'){if(s.programmes.some(x=>x.id===b.dataset.id)&&confirm('Switch active block programme?')){s.activeId=b.dataset.id;M.save(s);newPlan=false;previewWeek=null;render();}return;}
 if(!p||p.periodisedVersion!==1)return;
 if(action==='week'){previewWeek=Number(b.dataset.week);render();return;}
 if(action==='start'){const next=M.progress(p,history()).next;if(next)window.SpartanXStartAdaptiveBlockSession?.(p.id,next.week,next.day.id);return;}
 if(action==='exclude'){const n=screen.querySelector('#sxBlockExclude')?.value.toLowerCase().replace(/[^a-z0-9]/g,'');if(n&&!p.excluded.includes(n)){p.excluded.push(n);M.save(s);render();}return;}
 if(action==='restore'&&confirm('Restore this movement only if appropriate to train?')){p.excluded=p.excluded.filter(x=>x!==b.dataset.id);M.save(s);render();}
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
 const l=event.target.dataset.pause;if(!M.allLifts.includes(l))return;
 const s=M.read(),p=M.active(s);if(!p||p.periodisedVersion!==1)return;const n=l.toLowerCase().replace(/[^a-z0-9]/g,'');
 if(event.target.checked){if(!p.paused.includes(n))p.paused.push(n);}
 else if(confirm('Resume this lift only when appropriate after assessment and recovery?'))p.paused=p.paused.filter(x=>x!==n);
 M.save(s);render();
});
window.addEventListener('spartx:adaptiveBlockSessionSaved',()=>{previewWeek=null;render();});
window.addEventListener('storage',()=>{if(screen.classList.contains('active'))render();else refreshCards();});
const workout=document.getElementById('workout');
if(workout)new MutationObserver(()=>{if(workout.classList.contains('active'))refreshCards();}).observe(workout,{attributes:true,attributeFilter:['class']});
function importClassic(){
 try{
  const state=JSON.parse(localStorage.getItem('ascensionx_strength_v1')||'null'),prefs=window.SXAscensionAdaptive?.read?.(state?.cycle?.created)||{};
  const p=M.duplicateClassic(state,{...prefs,trainingDays:[],methodologyVersion:2,feedbackVersion:1},history());
  if(!confirm('Duplicate Classic AscensionX into a new 12-week programme? Current 1RMs, training maxes, selected lifts and available preferences are retained. '+p.sourceCompleted+' completed primary exposures stay in the original history; '+(p.successor?.knownEffort||0)+' qualified effort exposures inform the successor review. No completed weeks are copied. Classic stays unchanged.'))return;
  const s=M.read();s.programmes.push(p);s.activeId=p.id;M.save(s);open('powerlifting');
 }catch(e){alert(e.message);}
}
const menu=document.getElementById('sxAscensionOptionsMenu');
if(menu){const b=document.createElement('button');b.type='button';b.textContent='DUPLICATE INTO PERIODISED';b.id='sxAscensionDuplicatePeriodised';b.addEventListener('click',()=>{menu.hidden=true;document.getElementById('sxAscensionOptions')?.setAttribute('aria-expanded','false');importClassic();});menu.append(b);}
window.SXAdaptiveBlockUI=Object.freeze({open,refresh:refreshCards,importClassic});refreshCards();
})();
