/* SpartanX Shared Theme Bridge v340
 * One palette contract for Tracker, Settings, AscensionX, Intelligence,
 * and embedded 5/3/1 / Tools. No polling or data migration.
 */
(function(global){
 'use strict';
 const PREF='spartx_preferences_v1',SHARED='spartanx_shared_active_theme_v1';
 const palette={
  'spartan-red':['#0a090a','#171315','#251b1e','#45272d','#f5f1f2','#b6a8ab','#ef3340'],
  'sx-monster':['#090d09','#171e13','#24311c','#4b7134','#f6f5ee','#c0b9b3','#8fe51b'],
  'sx-obsidian-white':['#050506','#101114','#1a1c21','#35383f','#f1f3f5','#a3a6ad','#d9dee4'],
 };
 const accepted=Object.keys(palette);
 const tokenMap=['--bg','--panel','--panel2','--line','--txt','--muted','--lime'];
 let last='';
 function getSaved(){
  let chosen='';
  try{chosen=JSON.parse(localStorage.getItem(PREF)||'{}').theme||''}catch(_){}
  if(!chosen)try{chosen=localStorage.getItem(SHARED)||''}catch(_){}
  return accepted.includes(chosen)?chosen:'spartan-red';
 }
 function isTracker(){return !!document.getElementById('themeChoice')}
 function theme(){
  const active=document.body?.dataset.activeTheme||'';
  if(active&&accepted.includes(active))return active;
  return getSaved();
 }
 function apply(choice){
  const body=document.body;if(!body)return;
  const selected=accepted.includes(choice)?choice:theme();
  const root=isTracker(),p=palette[selected]||palette['spartan-red'];
  body.dataset.sxTheme=selected;
  document.documentElement.dataset.sxTheme=selected;

  body.classList.toggle('sx-theme-child',!root);
  // Tracker defines retained themes already. Independent pages receive the full palette.
  if(!root){
   tokenMap.forEach((t,i)=>body.style.setProperty(t,p[i]));
   const derived={
    '--text':p[4],'--surface':p[1],'--surface2':p[2],
    '--surface3':p[2],'--stroke':p[3],'--gold':p[6],
    '--goldSoft':p[6],'--goldPale':p[4],
    '--red':p[6],'--red2':p[6],'--redDeep':p[3],
    '--panel3':p[2],'--accent':p[6]
   };
   for(const [t,v] of Object.entries(derived))body.style.setProperty(t,v);
  }else{
   // Switching themes clears stale inline colours from earlier versions.
   for(const t of tokenMap)body.style.removeProperty(t);
   for(const t of ['--text','--surface','--surface2','--surface3','--stroke','--gold',
     '--goldSoft','--goldPale','--red','--red2','--redDeep','--panel3','--accent'])
    body.style.removeProperty(t);
  }
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=p[0];
  document.documentElement.style.colorScheme=selected==='light'?'light':'dark';
  last=selected;
  return selected;
 }
 function refresh(){return apply(theme())}
 function fromMessage(e){
  if(e.origin!==location.origin||e.source!==global.parent)return;
  if(e.data?.type!=='spartx:applyParentTheme'&&
     e.data?.type!=='spartx:applyTheme')return;
  if(typeof e.data.theme==='string'&&accepted.includes(e.data.theme))apply(e.data.theme);
 }
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',refresh,{once:true});
 else refresh();
 global.addEventListener('pageshow',refresh);
 global.addEventListener('storage',e=>{
  if(e.key===PREF||e.key===SHARED)refresh();
 });
 global.addEventListener('spartx:preferencesChanged',refresh);
 global.addEventListener('message',fromMessage);
 const observe=()=>{
  if(typeof MutationObserver!=='function'||!document.body)return;
  new MutationObserver(mutations=>{
   if(mutations.some(m=>m.attributeName==='data-active-theme'))refresh();
  }).observe(document.body,{attributes:true,attributeFilter:['data-active-theme']});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true});else observe();
 global.SXSharedThemes=Object.freeze({palette,refresh,apply,theme,getSaved,last:()=>last});
})(window);
