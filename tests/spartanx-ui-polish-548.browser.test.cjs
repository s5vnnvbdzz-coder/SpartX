'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [320,390,430,768]){
   const page=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block'});
   const errors=[];
   page.on('pageerror',err=>errors.push(String(err)));
   await page.goto('http://127.0.0.1:4173/',{waitUntil:'load'});
   await page.waitForFunction(()=>!!document.querySelector('#toolsReplica')?.shadowRoot?.querySelector('.sx-tools-calculator-label')&&!!window.SXApexDashboard);
   await page.locator('#rankCollapseToggle').click();
   const xp=page.locator('#rankXpHelp');
   assert(await xp.isVisible(),'Rank XP help visible when expanded');
   assert.equal(await xp.evaluate(el=>el.tagName),'DETAILS');
   await xp.locator('summary').click();
   assert(await xp.evaluate(el=>el.open),'Full XP rules are optional');
   assert.match(await xp.innerText(),/225 \/ 325 \/ 425 \/ 525 XP/);
   const visual=await page.evaluate(()=>{
    const button=document.querySelector('#sxSocialToggle');
    const b=getComputedStyle(button), tiers=[...document.querySelectorAll('#homeRankTiers .rank-tier:not(.earned):not(.current)')];
    return {border:b.borderStyle,buttonHeight:button.getBoundingClientRect().height,
      lockedOpacities:tiers.map(el=>Number(getComputedStyle(el).opacity)),
      overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
   });
   assert(visual.buttonHeight>=34&&visual.border!=='none','Find Athletes is distinguishable');
   assert(visual.lockedOpacities.every(x=>x>=.50),'Locked rank icons remain visible');
   assert(visual.overflow<=2,'Home should not scroll horizontally at '+width);

   await page.locator('#trackerNav [data-screen="tools"]').click();
   const tools=await page.evaluate(()=>{
    const root=document.getElementById('toolsReplica').shadowRoot;
    const card=root.querySelector('#sxIntelligenceEntry');
    const a=root.querySelector('a.sx-intelligence-entry-link');
    const st=getComputedStyle(a);
    return {title:card?.querySelector('h2')?.textContent,
      formerKicker:card?.textContent?.includes('ATHLETE INTELLIGENCE · CONNECTED TRAINING'),
      section:root.querySelector('.sx-tools-calculator-label')?.textContent,
      buttonBackground:st.backgroundImage,
      count:root.querySelectorAll('.sx-apex-utility-card').length};
   });
   assert.equal(tools.title,'Your Athlete Dashboard');
   assert.equal(tools.formerKicker,false);
   assert.equal(tools.section,'CALCULATORS');
   assert.match(tools.buttonBackground,/gradient/i);
   assert(tools.count>=4);
   const buttonParity=await page.evaluate(()=>{
    const root=document.querySelector('#toolsReplica').shadowRoot;
    const intelligence=getComputedStyle(root.querySelector('.sx-intelligence-entry-link'));
    const motion=getComputedStyle(document.querySelector('#sxMotionOpen'));
    const fields=['minHeight','borderRadius','borderTopWidth','fontSize','fontWeight','letterSpacing','backgroundImage','color'];
    return Object.fromEntries(fields.map(k=>[k,[intelligence[k],motion[k]]]));
   });
   for(const [property,[one,two]] of Object.entries(buttonParity))
    assert.equal(one,two,'Intelligence and Motion Analysis match '+property+': '+JSON.stringify(buttonParity));

   await page.locator('#trackerNav [data-screen="workout"]').click();
   const hub=await page.evaluate(()=>{
    const stack=document.querySelector('#sxProgrammeStack');
    const slots=[...stack.children].filter(x=>x.hasAttribute('data-training-category')).map(x=>x.id);
    return {slots,columns:getComputedStyle(stack).gridTemplateColumns.split(' ').length};
   });
   assert.deepEqual(hub.slots.slice(0,4),['sx531ProgrammeSlot','sxAscensionProgrammeSlot','sxAestheticProgrammeSlot','sxHybridProgrammeSlot'],'Preserve original programme order');
   assert.equal(hub.columns,2);

   if(width===390){
    await page.evaluate(()=>{
     const stack=document.querySelector('#sxProgrammeStack');
     for(const label of ['Alpha','Beta']){
      const d=document.createElement('div');d.id='sx-test-'+label;d.dataset.trainingCategory='powerlifting';d.className='sx-hub-programme';
      d.innerHTML='<section class="sx-programme-card"><div class="sx-programme-kicker">POWERLIFTING</div><h3 class="sx-programme-title">'+label+'</h3><button class="sx-programme-continue" type="button">Continue</button></section>';
      stack.appendChild(d);
     }
    });
    const dot=await page.locator('#sx-test-Alpha .sx-programme-kicker').evaluate(x=>getComputedStyle(x,'::before').backgroundColor);
    assert.match(dot,/239, 68, 68|rgb\(239, 68, 68\)/,'Configured programmes display red dot');
    let warned=0;
    page.once('dialog',async d=>{warned++;assert.match(d.message(),/more than one active training programme/i);await d.dismiss()});
    await page.locator('#sx-test-Alpha button').click();
    assert.equal(warned,1);
    page.once('dialog',async d=>{warned++;await d.accept()});
    await page.locator('#sx-test-Alpha button').click();
    assert.equal(warned,2);
    await page.locator('#sx-test-Alpha button').click();
    assert.equal(warned,2,'Confirmation is once per programme each tab session');
   }
   assert.equal(errors.length,0,'No runtime errors: '+errors.join('; '));
   await page.close();
  }
  console.log('PASS Build 548: rank help, locked icons, Tools parity, original Hub order and multiple-programme advisory');

  // Model a secondary technique workout and mixed persisted history.
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  const strengthErrors=[];page.on('pageerror',err=>strengthErrors.push(String(err)));
  const saved=(date,name,weight,id)=>({id,date,name:'Workout',duration:1200,volume:weight*2,exercises:[{name,sets:[{weight,reps:2,type:'Working Set',done:true}]}]});
  const sessions=[
   saved('2026-11-16','Back Squat',150,1),saved('2026-11-23','Back Squat',157.5,2),saved('2026-11-30','Back Squat',127.5,3),
   saved('2026-12-07','Back Squat (Barbell)',135,4),saved('2026-12-21','Back Squat',135,5),
   saved('2026-12-07','Bench Press',140,6),saved('2026-12-21','Bench Press',150,7),
   saved('2026-12-14','Deadlift',160,8),
   {id:10,date:'2026-12-19T12:00:00Z',name:'Secondary Squat & Bench - Week 2',duration:3600,volume:2050,exercises:[
    {name:'Back Squat',notes:'Synthetic secondary technique fixture: target RPE 6',
     sxPowerbuildingSupport:{cycleId:'classic-cycle',week:2,day:4,repsMin:3,repsMax:3,targetRpe:6,weakPointTechnique:true,weakPointAdaptive:false,coordinatedSecondary:true,recoveryGuard:{nextHours:48},plannedSets:3},
     sets:[[100,4,6],[120,4,6.5],[140,3,7.5],[150,2,8],[160,1,9]].map(([weight,reps,rpe])=>({weight,reps,rpe,type:'Working Set',done:true}))}
   ]}
  ];
  const logs=[
   {id:100,date:'2026-12-19T15:00:00Z',lift:'Back Squat',cycleId:'old-cycle',week:4,setsComplete:false,topWeight:200,topReps:1,sets:[{label:'Top set',weight:155,reps:1,done:true},{label:'Back-off 1',weight:200,reps:4,done:false}]},
   {id:101,date:'2026-12-19',lift:'Back Squat',source:'SpartanX',sourceSessionId:'deleted',setsComplete:true,sets:[{weight:999,reps:1,done:true}]},
   {id:102,date:'2026-12-19',lift:'Deadlift',setsComplete:true,sets:[{label:'Top set',weight:170,reps:1,done:true}]}
  ];
  await page.addInitScript(({sessions,logs})=>{
   localStorage.setItem('spartx_db',JSON.stringify({sessions,plan:[],profile:{}}));
   localStorage.setItem('ascensionx_strength_v1',JSON.stringify({profile:{max:{'Back Squat':185,'Bench Press':160,'Deadlift':215},tmPct:95},cycle:{created:null,currentWeek:1,exercises:[],weeks:{}},logs}));
  },{sessions,logs});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.SXApexDashboard&&document.querySelector('#sxApexSquat')?.textContent.includes('160'));
  await page.locator('#trackerNav [data-screen="profile"]').click();
  assert.equal(await page.locator('#sxApexSquat').innerText(),'160 kg','Actual completed secondary squat is the lifetime high');
  assert.equal(await page.locator('#sxApexDeadlift').innerText(),'170 kg','Independent standalone log still included');
  assert.equal(await page.locator('#sxApexTrendPlot [data-lift="squat"] strong').innerText(),'157.5 kg','Latest weekly Epley estimate and all-time actual best remain distinct');
  assert.equal(await page.locator('circle[aria-label="Squat 14 Dec: 160 kg"]').count(),1,'Actual missing point restored');
  assert.equal(await page.locator('circle[aria-label="Squat 21 Dec: 157.5 kg"]').count(),1);
  assert.equal(await page.locator('path.sx-apex-gap.sx-apex-squat').count(),0,'All recorded squat weeks connect solidly');
  assert.equal(await page.locator('path.sx-apex-gap.sx-apex-bench').count(),1,'Genuine gap gets a separate dashed connector');
  assert.equal(await page.locator('circle[aria-label^="Bench 14 Dec"]').count(),0,'No invented data point');
  assert.equal(await page.locator('path.sx-apex-gap.sx-apex-bench').getAttribute('stroke-dasharray'),'3 4');
  await page.locator('#sxApexProfileStrength').scrollIntoViewIfNeeded();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth<=2),'Profile has no horizontal overflow');
  await page.locator('#sxApexProfileStrength').screenshot({path:'profile-strength-560.png'});
  const persisted=await page.evaluate(()=>({sessions:JSON.parse(localStorage.getItem('spartx_db')).sessions.map(s=>({id:s.id,date:s.date,exercises:s.exercises.map(e=>({name:e.name,...(e.sxPowerbuildingSupport?{sxPowerbuildingSupport:e.sxPowerbuildingSupport}:{}),...(e.notes?{notes:e.notes}:{}),sets:e.sets.map(({weight,reps,done,type,rpe})=>({weight,reps,done,type,...(rpe!=null?{rpe}:{})}))}))})),logs:JSON.parse(localStorage.getItem('ascensionx_strength_v1')).logs}));
  assert.deepEqual(persisted.sessions,sessions.map(({id,date,exercises})=>({id,date,exercises})),'Rendering does not modify saved native sets');
  assert.deepEqual(persisted.logs,logs,'Rendering does not modify standalone logs');
  await page.evaluate(record=>{
   const db=JSON.parse(localStorage.getItem('spartx_db'));db.sessions.push(record);
   localStorage.setItem('spartx_db',JSON.stringify(db));
   window.dispatchEvent(new StorageEvent('storage',{key:'spartx_db'}));
  },saved('2026-12-19','Back Squat (High Bar)',165,9));
  await page.waitForFunction(()=>document.querySelector('#sxApexSquat').textContent==='165 kg');
  assert.equal(await page.locator('circle[aria-label="Squat 14 Dec: 165 kg"]').count(),1,'Fresh persisted session reflected without stale memory');
  assert.equal(strengthErrors.length,0,'Profile runtime errors: '+strengthErrors.join('; '));
  await page.close();
  console.log('PASS Build 560: secondary squat 160kg, exact programme metadata retained, standalone history, actual weekly dots, dashed missing week, live storage refresh and data preservation');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});

