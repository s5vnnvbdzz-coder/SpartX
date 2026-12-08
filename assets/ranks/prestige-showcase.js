/* SpartanX Prestige page and laurel-tier celebrations v383.
 * Read-only lifetime achievements, separate from the six repeating ranks.
 */
(function(global){
 'use strict';
 const engine=global.SpartanXXP;
 if(!engine)return;
 const titleCase=s=>String(s||'none').replace(/\b[a-z]/g,m=>m.toUpperCase());
 const integer=n=>Math.max(0,Math.floor(Number(n)||0));
 const laurelSvg=()=> '<svg viewBox="-3 -3 106 106" class="sx-prestige-crest" fill="none" aria-hidden="true"><g fill="currentColor"><path d="M47 88C20 79 9 57 16 36Q21 20 34 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(33 81) rotate(-66)"><path d="M0 0 Q-11.56 -2.04 -9.52 -17 Q2.21 -11.05 0 0Z"/><path d="M0 0 Q8.5 -2 8 -13 Q-1.4 -7 0 0Z"/></g><g transform="translate(23 72) rotate(-45)"><path d="M0 0 Q-13.6 -2.4 -11.2 -20 Q2.6 -13 0 0Z"/><path d="M0 0 Q9.35 -2.2 8.8 -14.3 Q-1.54 -7.7 0 0Z"/></g><g transform="translate(17 60) rotate(-24)"><path d="M0 0 Q-13.6 -2.4 -11.2 -20 Q2.6 -13 0 0Z"/><path d="M0 0 Q9.35 -2.2 8.8 -14.3 Q-1.54 -7.7 0 0Z"/></g><g transform="translate(15 47) rotate(-7)"><path d="M0 0 Q-12.24 -2.16 -10.08 -18 Q2.34 -11.7 0 0Z"/><path d="M0 0 Q8.5 -2 8 -13 Q-1.4 -7 0 0Z"/></g><g transform="translate(18 34) rotate(13)"><path d="M0 0 Q-10.88 -1.92 -8.96 -16 Q2.08 -10.4 0 0Z"/><path d="M0 0 Q7.65 -1.8 7.2 -11.7 Q-1.26 -6.3 0 0Z"/></g><g transform="translate(24 22) rotate(32)"><path d="M0 0 Q-8.84 -1.56 -7.28 -13 Q1.69 -8.45 0 0Z"/><path d="M0 0 Q5.95 -1.4 5.6 -9.1 Q-0.98 -4.9 0 0Z"/></g><g transform="translate(33 11) rotate(43)"><path d="M0 0 Q-6.8 -1.2 -5.6 -10 Q1.3 -6.5 0 0Z"/></g><g transform="translate(100 0) scale(-1 1)"><path d="M47 88C20 79 9 57 16 36Q21 20 34 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(33 81) rotate(-66)"><path d="M0 0 Q-11.56 -2.04 -9.52 -17 Q2.21 -11.05 0 0Z"/><path d="M0 0 Q8.5 -2 8 -13 Q-1.4 -7 0 0Z"/></g><g transform="translate(23 72) rotate(-45)"><path d="M0 0 Q-13.6 -2.4 -11.2 -20 Q2.6 -13 0 0Z"/><path d="M0 0 Q9.35 -2.2 8.8 -14.3 Q-1.54 -7.7 0 0Z"/></g><g transform="translate(17 60) rotate(-24)"><path d="M0 0 Q-13.6 -2.4 -11.2 -20 Q2.6 -13 0 0Z"/><path d="M0 0 Q9.35 -2.2 8.8 -14.3 Q-1.54 -7.7 0 0Z"/></g><g transform="translate(15 47) rotate(-7)"><path d="M0 0 Q-12.24 -2.16 -10.08 -18 Q2.34 -11.7 0 0Z"/><path d="M0 0 Q8.5 -2 8 -13 Q-1.4 -7 0 0Z"/></g><g transform="translate(18 34) rotate(13)"><path d="M0 0 Q-10.88 -1.92 -8.96 -16 Q2.08 -10.4 0 0Z"/><path d="M0 0 Q7.65 -1.8 7.2 -11.7 Q-1.26 -6.3 0 0Z"/></g><g transform="translate(24 22) rotate(32)"><path d="M0 0 Q-8.84 -1.56 -7.28 -13 Q1.69 -8.45 0 0Z"/><path d="M0 0 Q5.95 -1.4 5.6 -9.1 Q-0.98 -4.9 0 0Z"/></g><g transform="translate(33 11) rotate(43)"><path d="M0 0 Q-6.8 -1.2 -5.6 -10 Q1.3 -6.5 0 0Z"/></g></g><path d="M44 87Q50 92 56 87L55 91Q50 94 45 91Z"/></g></svg>';
 function describe(input={}){
  const prestige=integer(input.prestige);
  const tier=engine.prestigeTier(prestige);
  const next=engine.LAUREL_TIERS.find(t=>t.start>prestige)||null;
  const previous=tier?.start||0;
  const progress=next?Math.max(0,Math.min(1,(prestige-previous)/(next.start-previous))):1;
  return Object.freeze({
   prestige,totalXP:integer(input.totalXP),cycleXP:integer(input.cycleXP),
   earnedBadges:Math.min(6,Math.max(0,integer(input.badgeHighWater)+1)),
   tier:tier?.name||'none',next,remaining:next?next.start-prestige:0,
   progress,
   tiers:engine.LAUREL_TIERS.map(t=>({
    ...t,unlocked:prestige>=t.start,current:tier?.name===t.name
   }))
  });
 }
 let overlay=null,previousFocus=null;
 function ensureOverlay(){
  if(overlay)return overlay;
  if(!global.document?.body)return null;
  overlay=global.document.createElement('div');
  overlay.id='sxPrestigeShowcaseOverlay';
  overlay.className='sx-prestige-overlay';
  overlay.hidden=true;
  overlay.setAttribute('role','presentation');
  overlay.innerHTML='<section class="sx-prestige-dialog" role="dialog" aria-modal="true" aria-labelledby="sxPrestigeDialogTitle" tabindex="-1">'+
   '<button class="sx-prestige-dismiss" type="button" data-sx-prestige-close aria-label="Close Prestige Showcase">×</button>'+
   '<div id="sxPrestigeDialogBody"></div></section>';
  global.document.body.appendChild(overlay);
  return overlay;
 }
 function currentModel(){
  if(typeof global.getWorkoutRank!=='function')return null;
  try{return describe(global.getWorkoutRank())}catch(_){return null}
 }
 function stageRows(model){
  return model.tiers.map(t=>{
   const state=t.current?' current':t.unlocked?' earned':' locked';
   const label=t.end===null?'P'+t.start+'+':'P'+t.start+'–'+t.end;
   return '<li class="sx-prestige-stage'+state+'" data-sx-prestige-band="'+t.name+'">'+
    '<span class="sx-prestige-stage-gem" aria-hidden="true">✦</span>'+
    '<span class="sx-prestige-stage-name">'+titleCase(t.name)+
     '<small>'+label+'</small></span>'+
    '<span class="sx-prestige-stage-status">'+(t.current?'CURRENT':t.unlocked?'EARNED':'LOCKED')+'</span></li>';
  }).join('');
 }
 function activePage(){
  return global.document?.querySelector('main > .screen.active')?.id==='prestigeShowcase';
 }
 function backToPreviousPage(){
  if(!activePage())return;
  if(typeof global.spartanxReturnToScreen==='function')global.spartanxReturnToScreen('home');
 }
 function display(source){
  const page=global.document?.getElementById('prestigeShowcase');
  const pageBody=global.document?.getElementById('sxPrestigePageBody');
  const model=source||currentModel();
  if(!page||!pageBody||!model||typeof global.spartanxNavigateScreen!=='function')return false;
  // The rare laurel-unlock celebration remains a separate full-screen reveal.
  // Viewing the normal showcase exits that celebration before page navigation.
  if(overlay&&!overlay.hidden)close();
  page.dataset.sxPrestigeBand=model.tier;
  pageBody.innerHTML=
   '<div class="sx-prestige-page-panel">'+
   '<div class="sx-prestige-hero" data-sx-prestige-band="'+model.tier+'">'+laurelSvg(model.tier==='apotheosis')+
   '<div class="sx-prestige-hero-label">PRESTIGE SHOWCASE</div>'+
   '<h2>'+titleCase(model.tier==='none'?'Your journey':model.tier+' Laurel')+'</h2>'+
   '<p class="sx-prestige-hero-sub">Lifetime Prestige '+String(model.prestige).padStart(2,'0')+'</p></div>'+
   '<div class="sx-prestige-stat-grid">'+
   '<div><span>PRESTIGES</span><strong>'+model.prestige+'</strong></div>'+
   '<div><span>LIFETIME XP</span><strong>'+model.totalXP.toLocaleString('en-GB')+'</strong></div>'+
   '<div><span>RANK BADGES</span><strong>'+model.earnedBadges+' / 6</strong></div></div>'+
   '<div class="sx-prestige-next">'+
   '<div class="sx-prestige-next-top"><strong>'+(model.next?'NEXT LAUREL · '+titleCase(model.next.name):'HIGHEST LAUREL ACHIEVED')+'</strong>'+
   '<span>'+(model.next?model.remaining+' prestiges to P'+model.next.start:'APOTHEOSIS · P60+')+'</span></div>'+
   '<div class="sx-prestige-meter" role="progressbar" aria-label="Progress towards next prestige laurel" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(model.progress*100)+'"><span style="width:'+Math.round(model.progress*100)+'%"></span></div></div>'+
   '<h3 class="sx-prestige-stages-title">SIX LAUREL TIERS</h3>'+
   '<ol class="sx-prestige-stage-list">'+stageRows(model)+'</ol>'+
   '<p class="sx-prestige-footnote">Prestige is continuous. Rank progression repeats every 6,000 XP; previously unlocked badges remain yours.</p>'+
   '</div>';
  if(!activePage())global.spartanxNavigateScreen('prestigeShowcase',{instant:true});
  else global.scrollTo(0,0);
  page.querySelector('#sxPrestigePageBack')?.focus({preventScroll:true});
  return activePage();
 }
 function celebrate(state){
  const model=describe(state);
  const tier=engine.prestigeTier(model.prestige);
  if(!tier)return false;
  const root=ensureOverlay();
  if(!root)return false;
  previousFocus=global.document.activeElement;
  root.hidden=false;
  root.dataset.sxPrestigeBand=tier.name;
  root.classList.add('is-celebration');
  global.document.body.classList.add('sx-prestige-open');
  root.querySelector('#sxPrestigeDialogBody').innerHTML=
   '<div class="sx-prestige-unlock-stars" aria-hidden="true">✦ · ✧ · ✦</div>'+
   '<div class="sx-prestige-celebration-crest" data-sx-prestige-band="'+tier.name+'">'+laurelSvg(tier.name==='apotheosis')+'</div>'+
   '<div class="sx-prestige-eyebrow">SPARTANX · LAUREL ACHIEVED</div>'+
   '<h2 id="sxPrestigeDialogTitle" class="sx-prestige-unlocked-title">'+titleCase(tier.name)+' Unlocked</h2>'+
   '<p class="sx-prestige-celebration-copy">Prestige '+model.prestige+' · Your '+titleCase(tier.name)+
   ' insignia is now yours to display.</p>'+
   '<p class="sx-prestige-celebration-permanent">All earned rank badges remain permanently unlocked.</p>'+
   '<button type="button" class="sx-prestige-primary" data-sx-prestige-view>VIEW PRESTIGE SHOWCASE</button>'+
   '<button type="button" class="sx-prestige-secondary" data-sx-prestige-close>CONTINUE</button>';
  root.querySelector('.sx-prestige-primary')?.focus();
  return true;
 }
 function close(){
  if(!overlay||overlay.hidden)return;
  overlay.hidden=true;
  overlay.classList.remove('is-celebration');
  global.document.body.classList.remove('sx-prestige-open');
  if(previousFocus?.isConnected&&typeof previousFocus.focus==='function')previousFocus.focus();
  previousFocus=null;
 }
 global.document?.addEventListener('click',event=>{
  if(event.target?.closest?.('[data-open-prestige-showcase]')){
   event.preventDefault();display();return;
  }
  if(event.target?.closest?.('[data-sx-prestige-back]')){
   event.preventDefault();backToPreviousPage();return;
  }
  if(!overlay||overlay.hidden)return;
  if(event.target===overlay||event.target?.closest?.('[data-sx-prestige-close]')){
   close();return;
  }
  if(event.target?.closest?.('[data-sx-prestige-view]')){
   display();
  }
 });
 global.document?.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&activePage()){
   event.preventDefault();backToPreviousPage();return;
  }
  if(!overlay||overlay.hidden)return;
  if(event.key==='Escape'){event.preventDefault();close();return}
  if(event.key!=='Tab')return;
  const controls=[...overlay.querySelectorAll('button:not([disabled])')];
  if(!controls.length)return;
  const first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&global.document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&global.document.activeElement===last){event.preventDefault();first.focus()}
 });
 global.SpartanXPrestigeShowcase=Object.freeze({describe,open:display,celebrate,close});
})(window);
