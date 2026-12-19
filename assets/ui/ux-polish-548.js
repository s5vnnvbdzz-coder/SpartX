/* Build 548: one-time, non-blocking concurrent-programme acknowledgement.
 * No programme state, draft, history, or training prescription writes. */
(function(){
 'use strict';
 const stack=document.getElementById('sxProgrammeStack');
 if(!stack)return;
 const currentCard=slot=>slot?.matches?.('.sx-programme-card')?slot:slot?.querySelector?.(':scope > .sx-programme-card:not([hidden])');
 const activeSlots=()=>[...stack.querySelectorAll(':scope > [data-training-category]')].filter(slot=>{
  const card=currentCard(slot);
  return card&&!card.hidden&&!card.classList.contains('sx-programme-empty')&&
    !card.classList.contains('sx-programme-complete')&&!card.classList.contains('sx-programme-upcoming');
 });
 stack.addEventListener('click',event=>{
  const button=event.target.closest('button.sx-programme-continue');
  if(!button||!stack.contains(button)||button.disabled||!/^continue\b/i.test(button.textContent.trim()))return;
  const slot=button.closest('[data-training-category]');
  if(!slot)return;
  const active=activeSlots();
  if(active.length<2||!active.includes(slot))return;
  // Do not interrupt an existing active session or duplicate native session guards.
  if(typeof sessionActive!=='undefined'&&sessionActive)return;
  const key='sx-multiple-programmes-ack-v548:'+slot.id;
  try{if(sessionStorage.getItem(key)==='yes')return}catch(_){}
  const name=slot.querySelector('.sx-programme-card:not([hidden]) .sx-programme-title')?.textContent?.trim()||'this programme';
  if(!window.confirm('You have more than one active training programme. Running programmes in conjunction can increase fatigue and interfere with intended progression.\n\nContinue with '+name+'?')){
   event.preventDefault();event.stopImmediatePropagation();event.stopPropagation();return;
  }
  try{sessionStorage.setItem(key,'yes')}catch(_){}
 },true);
})();
