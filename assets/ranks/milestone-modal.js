/* SpartanX full-screen Milestone Progression modal · v379.
 * No app navigation or extra page; opens from the existing badge collection.
 */
(function(root){
 'use strict';
 const engine=root.SpartanXMilestoneEngine;
 if(!engine||!root.document)return;
 const $=id=>document.getElementById(id);
 const KEY=engine.HIGH_KEY;
 const number=n=>Math.round(n).toLocaleString('en-GB');
 const compact=n=>n>=1000000?(n/1000000).toFixed(n%1000000?1:0)+'M':
  n>=1000?(n/1000).toFixed(n%1000?1:0)+'k':number(n);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;',"'":'&#39;'}[c]));

 let overlay,opener=null;
 function loadSaved(){return engine.readHighWater(localStorage)}
 function getSnapshot(){
  let a=null;
  try{a=JSON.parse(localStorage.getItem('ascensionx_strength_v1')||'null')}catch(_){}
  const sessions=typeof db!=='undefined'&&Array.isArray(db?.sessions)?db.sessions:[];
  const model=engine.snapshot(sessions,a,loadSaved(),
   name=>root.SpartanXCardio?.isCardio?.(name)===true);
  try{
   if(localStorage.getItem(KEY)!==JSON.stringify(model.highWater))
    localStorage.setItem(KEY,JSON.stringify(model.highWater));
  }catch(_){}
  return model;
 }
 function strengthCard(c){
  const lift={squat:'Back squat',bench:'Bench press',deadlift:'Deadlift',ohp:'Overhead press',total:'Squat, bench & deadlift'}[c.id];
  const subtitle=lift+(c.id==='total'?' - best logged singles':c.missingSingle?' - no single logged':' - heaviest single')+(c.referenceApproximate?' · dated BW':c.missingBodyweight?' · no dated BW':'');
  const goal=c.nextGoal??c.tiers.at(-1);
  const pct=Math.round(c.progress*1000)/10;
  const current=(c.referenceApproximate?'≈':'')+Number(c.value).toFixed(2)+' / '+String(Number(goal))+'× BW';
  const reference=c.referenceApproximate?(c.referenceKg?'Bodyweight from nearest dated Measures entry: '+c.referenceKg+' kg ('+c.referenceDate+')':'Includes ratios using nearest dated Measures entries'):'';
  const steps=c.tierDetails.map(t=>
   '<div class="sx-milestone-tier'+(t.unlocked?' is-earned':'')+'" data-tier="'+esc(t.name)+'" role="group" aria-label="'+esc(t.name+' · '+t.goal+'× bodyweight · '+(t.unlocked?'Earned':'Locked'))+'"><span class="sx-milestone-tier-gem" aria-hidden="true">✦</span>'+
   '<span>'+esc(t.name)+'</span><small>'+esc(String(Number(t.goal)))+'× BW</small></div>').join('');
  return '<section class="sx-milestone-card sx-strength-card" data-milestone-id="'+esc(c.id)+'">'+
   '<div class="sx-milestone-top"><div class="sx-milestone-icon" data-tier="'+esc(c.currentTier||'Locked')+'" aria-hidden="true">'+root.SXAchievements.emblem(c.icon)+'</div>'+
   '<div class="sx-milestone-title"><h3>'+esc(c.name)+'</h3><small>'+esc(subtitle)+'</small></div></div>'+
   '<div class="sx-milestone-count"'+(reference?' title="'+esc(reference)+'"':'')+'>'+esc(current)+'</div>'+ 
   '<div class="sx-strength-progress-row"><div class="sx-milestone-progress" role="progressbar" aria-label="'+esc(c.name)+' progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><span style="width:'+pct+'%"></span></div><span class="sx-strength-percent">'+pct+'%</span></div><div class="sx-milestone-levels">'+steps+'</div></section>';
 }
 function card(c){
  if(c.group==='strength')return strengthCard(c);
  const fmt=v=>c.group==='strength'?Number(v.toFixed(2)).toString():c.id==='hours'?Number(v.toFixed(1)).toLocaleString('en-GB'):compact(v);
  const next=c.nextGoal===null?'ALL MILESTONES EARNED':'NEXT · '+fmt(c.nextGoal)+' '+c.unit;
  const num=c.group?fmt(c.value):c.id==='volume'?compact(c.value):number(c.value);
  const current=c.nextGoal===null?num+' '+c.unit:
   num+' / '+compact(c.nextGoal)+' '+c.unit;
  const steps=c.tierDetails.map(t=>
   '<div class="sx-milestone-tier'+(t.unlocked?' is-earned':'')+'" data-tier="'+esc(t.name)+'"><span class="sx-milestone-tier-gem" aria-hidden="true">✦</span>'+
   '<span>'+esc(t.name)+'</span><small>'+fmt(t.goal)+'</small></div>').join('');
  return '<section class="sx-milestone-card" data-milestone-id="'+esc(c.id)+'">'+
   '<div class="sx-milestone-top"><div class="sx-milestone-icon" data-tier="'+esc(c.currentTier||'Locked')+'" aria-hidden="true">'+(c.group?root.SXAchievements.emblem(c.icon):engine.emblem(c.icon))+'</div>'+
   '<div class="sx-milestone-title"><h3>'+esc(c.name)+'</h3><small>'+(c.currentBadge?esc(c.currentTier+' · '+c.currentBadge):c.available===false?'Recorded single with bodyweight required':'First achievement pending')+'</small></div>'+
   '<span class="sx-milestone-step">'+c.unlocked+' / '+c.tiers.length+'</span></div>'+
   '<div class="sx-milestone-next">'+esc(next)+'</div>'+
   '<div class="sx-milestone-count">'+esc(current)+'</div>'+
   '<div class="sx-milestone-progress" role="progressbar" aria-label="'+esc(c.name)+' progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(c.progress*100)+'"><span style="width:'+Math.round(c.progress*100)+'%"></span></div>'+
   '<div class="sx-milestone-levels">'+steps+'</div></section>';
 }
 function mount(){
  if(overlay)return overlay;
  const grid=$('profileBadgeGrid'),badgeCollection=$('badgeCollection');
  if(!grid||!badgeCollection)return null;
  const entry=document.createElement('button');
  entry.type='button';
  entry.id='sxOpenMilestoneProgression';
  entry.className='sx-milestone-entry';
  entry.textContent='✦ VIEW MILESTONE PROGRESSION';
  entry.setAttribute('aria-haspopup','dialog');
  entry.setAttribute('aria-controls','sxMilestoneOverlay');
  const hint=$('sxBadgeSwipeHint');
  if(hint)hint.insertAdjacentElement('afterend',entry);else grid.insertAdjacentElement('afterend',entry);
  entry.addEventListener('click',()=>open(entry));
  overlay=document.createElement('div');
  overlay.id='sxMilestoneOverlay';
  overlay.className='sx-milestone-overlay';
  overlay.hidden=true;
  overlay.setAttribute('role','presentation');
  overlay.innerHTML='<section class="sx-milestone-dialog" role="dialog" aria-modal="true" aria-labelledby="sxMilestoneTitle" tabindex="-1">'+
   '<div class="sx-milestone-toolbar"><span>SPARTANX · LIFETIME ACHIEVEMENTS</span>'+
   '<button type="button" class="sx-milestone-close" data-close-milestones aria-label="Close Milestone Progression">✕</button></div>'+
   '<div class="sx-milestone-heading"><h2 id="sxMilestoneTitle">Milestone Progression</h2>'+
   '<p>Earn achievement badges through consistent training. Prestige never resets these milestones.</p></div>'+
   '<div class="sx-milestone-overview" id="sxMilestoneOverview"></div>'+
   '<h3 class="sx-achievement-heading">LIFETIME MILESTONES</h3><div class="sx-milestone-collection" id="sxMilestoneCollection"></div>'+
   '<h3 class="sx-achievement-heading">STRENGTH ACHIEVEMENTS</h3><p class="sx-milestone-note">Logged singles only · bodyweight at the time of the lift. Best individual ratios; female targets are provisional.</p><div class="sx-milestone-collection" id="sxStrengthAchievements"></div>'+
   '<h3 class="sx-achievement-heading">SPECIAL ACHIEVEMENTS</h3><div class="sx-special-collection" id="sxSpecialAchievements"></div>'+
   '<p class="sx-milestone-note">Training time includes saved strength workouts. Consistency counts distinct qualifying weeks: three separate strength-training days for unlinked training, or verified prescribed AscensionX weeks with available schedule records. Verified week dates and unlocked achievements are retained on this device.</p>'+
   '<button type="button" class="sx-milestone-done" data-close-milestones>CLOSE</button></section>';
  document.body.appendChild(overlay);
  overlay.addEventListener('click',event=>{
   if(event.target===overlay||event.target.closest('[data-close-milestones]'))close();
  });
  return overlay;
 }
 function open(trigger){
  const ui=mount();if(!ui)return false;
  opener=trigger||document.activeElement;
  const model=getSnapshot();
  const extra=typeof expandedAchievementSnapshot==='function'?expandedAchievementSnapshot(model):null;
  $('sxMilestoneOverview').innerHTML='<strong>'+(model.earned+(extra?.earned||0))+' <span>/ '+(model.total+(extra?.total||0))+'</span></strong>'+
   '<div><span>ACHIEVEMENT TIERS EARNED</span><small>Bronze / Silver / Gold / Platinum</small></div>';
  $('sxMilestoneCollection').innerHTML=model.categories.concat(extra?.categories.filter(c=>c.group==='lifetime')||[]).map(card).join('');
  $('sxStrengthAchievements').innerHTML=(extra?.categories.filter(c=>c.group==='strength')||[]).map(card).join('');
  $('sxSpecialAchievements').innerHTML=(extra?.specials||[]).map(s=>'<article class="sx-milestone-card sx-special-card'+(s.unlocked?' is-earned':'')+'" data-special-id="'+esc(s.hidden?'hidden':s.id)+'"><div class="sx-special-art">'+root.SXAchievements.emblem(s.hidden?'lock':s.icon)+'</div><div><h3>'+esc(s.hidden?'Hidden achievement':s.name)+'</h3><p>'+esc(s.hidden?'Discover this achievement through training.':s.description)+'</p><small>'+esc(s.unlocked?'Unlocked':s.pending?'Requires verifiable programme records':'Locked')+'</small></div></article>').join('');

  ui.hidden=false;
  document.body.classList.add('sx-milestones-open');
  window.SXModalViewport?.refresh?.();
  ui.querySelector('.sx-milestone-close').focus();
  return true;
 }
 function close(){
  if(!overlay||overlay.hidden)return;
  overlay.hidden=true;
  document.body.classList.remove('sx-milestones-open');
  // Release this modal synchronously; preserve ownership of any other open modal.
  window.SXModalViewport?.refresh?.();
  if(opener?.isConnected&&typeof opener.focus==='function')opener.focus();
  opener=null;
 }
 document.addEventListener('keydown',event=>{
  if(!overlay||overlay.hidden)return;
  if(event.key==='Escape'){event.preventDefault();close();return}
  if(event.key!=='Tab')return;
  const controls=[...overlay.querySelectorAll('button:not([disabled])')];
  if(!controls.length)return;
  if(event.shiftKey&&document.activeElement===controls[0]){
   event.preventDefault();controls[controls.length-1].focus();
  }else if(!event.shiftKey&&document.activeElement===controls[controls.length-1]){
   event.preventDefault();controls[0].focus();
  }
 });
 // The existing badgeCollection is moved into the Profile's collapsible
 // "Badges & strength details" container during Profile preview setup.
 mount();
 root.SpartanXMilestoneProgression=Object.freeze({open,close,getSnapshot});
})(window);
