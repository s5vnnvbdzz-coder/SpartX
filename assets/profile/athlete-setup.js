/* SpartanX athlete setup: device-local preferences, no automatic cycle edits. */
(function(root){
 'use strict';
 const KEY='spartx_preferences_v1';
 const choices={
  goal:[['powerlifting','Powerlifting','Maximise squat, bench and deadlift strength.'],['powerbuilding','Powerbuilding','Develop strength and muscular size.'],['bodybuilding','Bodybuilding','Prioritise muscle development.'],['fitness','General fitness','Improve overall fitness.']],
  experience:[['beginner','Beginner','Build technique and training consistency.'],['intermediate','Intermediate','Established technique and regular progression.'],['experienced','Experienced','Structured programming and fatigue management.'],['competitive','Competitive','Competition-specific preparation.']],
  mode:[['logging','Independent training','Log workouts and create routines.'],['adaptive','Intelligent programming','Adaptive programmes and cycle reviews.'],['own','My own programme','Independent programming with analytics.']],
  equipment:[['full','Fully equipped gym','Machines, cables and free weights.'],['free','Barbells and dumbbells','Free-weight training.'],['home','Home gym','Equipment varies; confirm specific exercise availability.'],['minimal','Minimal equipment','Limited equipment and bodyweight work.']],
  days:[2,3,4,5,6].map(n=>[String(n),n+' days','']),
  weight:[['kg','Kilograms (kg)',''],['lb','Pounds (lb)','']],
  distance:[['km','Metres / kilometres (m / km)',''],['mi','Miles (mi)','']],
  body:[['cm','Centimetres (cm)',''],['in','Inches (in)','']]
 };
 const allowed=(key,v)=>choices[key].some(x=>x[0]===String(v));
 function normalize(p={}){
  const a=p.athlete||{};
  return Object.fromEntries(Object.keys(choices).map(k=>{
   const v=['weight','distance','body'].includes(k)?p[k]:a[k];
   return [k,allowed(k,v)?String(v):({goal:'fitness',experience:'beginner',mode:'logging',equipment:'full',days:'3',weight:'kg',distance:'km',body:'cm'})[k]];
  }));
 }
 function merge(p,draft){
  const clean=normalize({...p,...draft,athlete:draft});
  return {...p,weight:clean.weight,distance:clean.distance,body:clean.body,
   athlete:{...p.athlete,goal:clean.goal,experience:clean.experience,mode:clean.mode,equipment:clean.equipment,days:clean.days,setup:'complete'}};
 }
 const shouldWelcome=(p,existing)=>!existing&&!['complete','skipped'].includes(p?.athlete?.setup);
 root.SXAthleteSetup=Object.freeze({KEY,choices,normalize,merge,shouldWelcome});
 if(!root.document)return;
 const d=root.document,el=id=>d.getElementById(id);
 if(!el('home')||!el('sxSettingsDashboard'))return;
 const style=d.createElement('style');style.textContent=`
 #sxAthleteWizard{box-sizing:border-box;width:min(100% - 16px,540px);max-width:540px;max-height:calc(100dvh - 16px - env(safe-area-inset-top) - env(safe-area-inset-bottom));padding:0;border:1px solid #3b3d42;border-radius:16px;background:#101114;color:#f2f3f5;overflow:hidden;color-scheme:dark}
 #sxAthleteWizard::backdrop{background:#000b}
 #sxAthleteWizard .sx-ath-shell{display:flex;flex-direction:column;max-height:calc(100dvh - 18px - env(safe-area-inset-top) - env(safe-area-inset-bottom));min-height:0}
 #sxAthleteWizard .sx-ath-head,#sxAthleteWizard .sx-ath-foot{flex:none;padding:14px 16px;border-bottom:1px solid #303238}
 #sxAthleteWizard .sx-ath-foot{border-top:1px solid #303238;border-bottom:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}
 #sxAthleteWizard .sx-ath-foot button{min-width:0;min-height:44px;margin:0;padding:8px;font-size:14px}
 #sxAthleteWizard .sx-ath-scroll{overflow:auto;overscroll-behavior:contain;padding:16px;min-height:0;flex:1}
 #sxAthleteWizard h2{font-size:23px;line-height:1.2;margin:8px 0}#sxAthleteWizard p{font-size:13px;line-height:1.45;color:#aeb4bd;margin:8px 0 14px}
 #sxAthleteWizard .sx-ath-progress{display:flex;gap:5px;margin-top:12px}#sxAthleteWizard .sx-ath-progress i{flex:1;height:4px;background:#35383e;border-radius:2px}
 #sxAthleteWizard .sx-ath-progress i.current{background:#e5e7eb}#sxAthleteWizard .sx-ath-progress i.past{background:#79bd95}
 #sxAthleteWizard .sx-ath-option{display:flex;align-items:center;gap:12px;justify-content:space-between;text-align:left;width:100%;min-height:54px;margin:0 0 8px;padding:12px;background:#191b1f;border:1px solid #33363b;border-radius:9px;color:#eee;white-space:normal}
 #sxAthleteWizard .sx-ath-option[aria-pressed="true"]{border-color:#a5adb7}#sxAthleteWizard .sx-ath-option span:first-child{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1;overflow-wrap:anywhere}
 #sxAthleteWizard .sx-ath-option strong{font-size:15px;line-height:1.2}#sxAthleteWizard .sx-ath-option small{font-size:12px;line-height:1.4;color:#aeb4bd;font-weight:400}
 #sxAthleteWizard .sx-ath-option .sx-ath-mark{flex:0 0 24px;text-align:center;font-size:20px;color:#aeb4bd}#sxAthleteWizard .sx-ath-option[aria-pressed="true"] .sx-ath-mark{color:#85c9a0}
 #sxAthleteWizard .sx-ath-group{margin:16px 0 8px;font-size:14px;font-weight:700}
 #sxAthleteWizard .sx-ath-error{color:#e8a1a1}#sxAthleteWizard .sx-ath-close{min-width:44px;min-height:44px;margin:0}
 #sxAthleteWelcome{margin:10px 0}#sxAthleteWelcome button{min-height:44px}
 `.replace(/\\x60/g,'');d.head.append(style);
 const dialog=d.createElement('dialog');dialog.id='sxAthleteWizard';dialog.setAttribute('aria-labelledby','sxAthleteTitle');
 dialog.innerHTML='<div class="sx-ath-shell"><header class="sx-ath-head"><div class="row between"><div><strong>SPARTANX</strong><div class="tiny muted">ATHLETE PERSONALISATION</div></div><button type="button" class="secondary sx-ath-close" id="sxAthleteClose" aria-label="Close personalisation">×</button></div><div class="sx-ath-progress" id="sxAthleteProgress" aria-hidden="true"></div></header><div class="sx-ath-scroll" id="sxAthleteScroll"><div class="tiny muted" id="sxAthleteStep"></div><h2 id="sxAthleteTitle"></h2><p id="sxAthleteDesc"></p><div id="sxAthleteOptions"></div><p class="sx-ath-error" id="sxAthleteError" role="alert" hidden></p></div><footer class="sx-ath-foot"><button type="button" class="secondary" id="sxAthletePrev">Previous</button><span id="sxAthleteCount" class="tiny muted"></span><button type="button" id="sxAthleteNext">Next</button></footer></div>';
 d.body.append(dialog);
 const stages=[['Welcome to SpartanX','Your training. Your goals. Your progression.',[]],['Training goal','What would you like to achieve?',['goal']],['Training experience','Help Intelligence understand your training background.',['experience']],['Training system','Choose how you want to use SpartanX.',['mode']],['Training environment','Tailor your training to your availability.',['days','equipment']],['Measurement units','Choose your preferred units independently.',['weight','distance','body']]];
 const headings={days:'Training frequency',equipment:'Available equipment',weight:'Weight',distance:'Distance',body:'Body measurements'};
 let stage=0,draft=normalize(preferences),oldFocus=null,oldOverflow='';
 function render(scroll=true){
  const [title,desc,keys]=stages[stage];el('sxAthleteTitle').textContent=title;el('sxAthleteDesc').textContent=desc;el('sxAthleteStep').textContent='STEP '+(stage+1)+' OF 6';el('sxAthleteCount').textContent=(stage+1)+'/6';
  el('sxAthleteProgress').replaceChildren(...stages.map((_,i)=>{const p=d.createElement('i');p.className=i===stage?'current':i<stage?'past':'';return p}));
  const content=el('sxAthleteOptions');content.replaceChildren();
  if(!keys.length){const p=d.createElement('p');p.textContent='An intelligent training ecosystem. All preferences can be changed later in Profile → Settings. You can use every tool regardless of your goal.';content.append(p)}
  for(const key of keys){
   if(headings[key]){const h=d.createElement('div');h.className='sx-ath-group';h.textContent=headings[key];content.append(h)}
   for(const [value,label,description] of choices[key]){
    const b=d.createElement('button');b.type='button';b.className='sx-ath-option';b.dataset.choice=key;b.dataset.value=value;b.setAttribute('aria-pressed',String(draft[key]===value));
    const words=d.createElement('span'),name=d.createElement('strong');name.textContent=label;words.append(name);
    if(description){const small=d.createElement('small');small.textContent=description;words.append(small)}
    const mark=d.createElement('span');mark.className='sx-ath-mark';mark.setAttribute('aria-hidden','true');mark.textContent=draft[key]===value?'✓':'○';b.append(words,mark);
    b.onclick=()=>{draft[key]=value;for(const row of content.querySelectorAll('[data-choice="'+key+'"]')){const selected=row.dataset.value===value;row.setAttribute('aria-pressed',String(selected));row.lastElementChild.textContent=selected?'✓':'○'}};
    content.append(b);
   }
  }
  el('sxAthletePrev').disabled=stage===0;el('sxAthleteNext').textContent=stage===5?'Finish setup':stage===0?'Get started':'Next';el('sxAthleteError').hidden=true;if(scroll)el('sxAthleteScroll').scrollTop=0;
 }
 function open(start=0){if(dialog.open)return;oldFocus=d.activeElement;draft=normalize(preferences);stage=start;render();oldOverflow=d.documentElement.style.overflow;dialog.showModal();d.documentElement.style.overflow='hidden'}
 function close(){if(dialog.open)dialog.close()}
 dialog.addEventListener('close',()=>{d.documentElement.style.overflow=oldOverflow;oldFocus?.focus?.()});
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 el('sxAthleteClose').onclick=close;el('sxAthletePrev').onclick=()=>{if(stage>0){stage--;render()}};
 el('sxAthleteNext').onclick=()=>{
  if(stage<5){stage++;render();return}
  const previous=preferences,next=merge(previous,draft);
  try{localStorage.setItem(KEY,JSON.stringify(next));preferences=next;savePreferences();renderProfile();close();welcome?.remove();updateSummary()}
  catch(e){preferences=previous;el('sxAthleteError').hidden=false;el('sxAthleteError').textContent='Unable to save preferences. Your training history is unchanged.'}
 };
 let welcome=null;
 const existing=(()=>{try{return !!(db.sessions?.length||db.routines?.length||db.plan?.length||sessionActive||JSON.parse(localStorage.getItem('ascensionx_strength_v1')||'null')?.cycle?.created)}catch(_){return true}})();
 if(shouldWelcome(preferences,existing)){
  welcome=d.createElement('section');welcome.id='sxAthleteWelcome';welcome.className='card';
  welcome.innerHTML='<div class="eyebrow">WELCOME TO SPARTANX</div><h2>Make SpartanX yours</h2><p class="tiny muted">Choose your training goal, experience, equipment and units. You can change them whenever you like.</p><div class="row"><button type="button" id="sxAthleteStart" style="flex:1">Get started</button><button type="button" class="secondary" id="sxAthleteSkip">Skip for now</button></div>';
  el('homeRankProgression')?.before(welcome);
  el('sxAthleteStart').onclick=()=>open();
  if(root.matchMedia?.('(display-mode: standalone)').matches||root.navigator?.standalone===true)root.addEventListener('load',()=>open(),{once:true});
  el('sxAthleteSkip').onclick=()=>{try{const next={...preferences,athlete:{...preferences.athlete,setup:'skipped'}};localStorage.setItem(KEY,JSON.stringify(next));preferences=next;welcome.remove()}catch(_){}};
 }
 const menu=el('sxSettingsUnits')?.parentElement;
 if(menu){
  const button=d.createElement('button');button.type='button';button.id='sxSettingsAthlete';button.innerHTML='<span class="sx-settings-menu-icon">◎</span><span class="sx-settings-menu-text"><strong>Training Preferences</strong><small id="sxAthleteSummary">Personalise your training</small></span><span class="sx-settings-chevron">›</span>';menu.prepend(button);button.onclick=()=>open(1);
 }
 function updateSummary(){const e=el('sxAthleteSummary');if(e){const p=normalize(preferences);e.textContent=preferences.athlete?.setup==='complete'?choices.goal.find(x=>x[0]===p.goal)[1]+' · '+p.days+' days per week':'Personalise your training'} }
 updateSummary();
 root.addEventListener('spartx:preferencesChanged',updateSummary);
 root.SXOpenAthletePreferences=open;
})(typeof window!=='undefined'?window:globalThis);
