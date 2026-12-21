'use strict';
/* Mobile browser audit: fresh classic six-week build, View/Manage/Back,
   native Continue and restarted existing-cycle programme parity. */
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const BASE='http://127.0.0.1:4173/';
function cycleFixture(){
 const id='2026-11-10T12:00:00.000Z';
 return {id,cycle:JSON.stringify({
  profile:{max:{'Back Squat':185,'Bench Press':160,Deadlift:215,'Overhead Press':105},tmPct:95,rounding:2.5,unit:'kg'},
  cycle:{created:id,exercises:['Back Squat','Bench Press','Deadlift'],weeks:{'Back Squat':3,'Bench Press':3,Deadlift:3},currentWeek:3,
    trainingMaxes:{'Back Squat':175,'Bench Press':150,Deadlift:202.5}},
  logs:[]
 }),history:JSON.stringify({sessions:[{
  id:11,date:'2026-11-12T15:00:00Z',exercises:[{name:'Leg Press',sets:[
  {weight:'140',reps:'10',rpe:'7',done:true,type:'Working Set'},
  {weight:'140',reps:'10',rpe:'7',done:true,type:'Working Set'}]}]}]})};
}
const fail=(condition,msg)=>assert.ok(condition,msg);
async function run(type,device){
 const browser=await type.launch({headless:true});
 try{
  const context=await browser.newContext({...devices[device],serviceWorkers:'block'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(BASE+'AscensionX/index.html?sxIntegrated=1&mode=setup&from=workout',{waitUntil:'load'});
  await page.waitForFunction(()=>document.getElementById('cycleEditorBackdrop')?.classList.contains('open')&&!!window.SXAscensionAdaptive);
  await page.evaluate(()=>{
   const target=new Set(['Back Squat','Bench Press','Deadlift']);
   for(const input of document.querySelectorAll('#cycleExerciseOptions input[type=checkbox]')){
    input.checked=target.has(input.value);
    input.dispatchEvent(new Event('change',{bubbles:true}));
   }
   const control=document.getElementById('sxAscAdaptiveEnabled');
   control.checked=true;control.dispatchEvent(new Event('change',{bubbles:true}));
  });
  for(const [lift,max] of [['Back Squat','185'],['Bench Press','160'],['Deadlift','215'],['Overhead Press','105']]){
   await page.locator('#cycleStrengthLift').selectOption(lift);
   await page.locator('#cycleStrengthOneRm').fill(max);
  }
  await page.locator('#cycleStrengthPercent').selectOption('95');
  const preview=await page.evaluate(()=>({
   active:!!state.cycle.created,
   enabled:document.getElementById('sxAscAdaptiveEnabled').checked,
   days:[...document.querySelectorAll('#sxAscAdaptivePreview .sx-adaptive-preview-day')].length,
   scrollLocked:getComputedStyle(document.documentElement).overflow==='hidden'
  }));
  fail(!preview.active&&preview.enabled&&preview.days===4&&preview.scrollLocked,
   'Fresh cycle builder must present all four adaptive training days in a locked focused editor: '+JSON.stringify(preview));
  await page.locator('#saveCycleSelectionBtn').click();
  await page.waitForFunction(()=>document.getElementById('cycleConfirmBackdrop')?.classList.contains('open'));
  await page.locator('#cycleConfirmAction').click();
  await page.waitForURL(url=>url.pathname==='/'&&url.searchParams.get('sxReturn')==='ascension',{timeout:16000});
  await page.waitForFunction(()=>!!window.SXAscensionPrescription&&!!window.SXAscensionCompanion&&
    !document.getElementById('sxAscensionQuickCard')?.hidden);
  let fresh=await page.evaluate(()=>{
   const raw=localStorage.getItem('ascensionx_strength_v1'),x=JSON.parse(raw);
   const adaptive=window.SXAscensionAdaptive.read(x.cycle.created);
   const w=window.SXAscensionPrescription.build(x,'Back Squat');
   return {cycleId:x.cycle.created,weeks:x.cycle.weeks,currentWeek:x.cycle.currentWeek,
    trainingMax:x.profile.max['Back Squat']*x.profile.tmPct/100,enabled:adaptive.enabled,days:adaptive.days,
    top:w.sets[0],back:w.sets[1],supports:window.SXAscensionAdaptive.plan('Back Squat',1).map(x=>x.name),
    screen:document.querySelector('.screen.active')?.id,raw,landingUrl:location.href,
    returnHint:sessionStorage.getItem('sx_ascension_post_create_v1'),
    storedScreen:localStorage.getItem('spartx_last_screen'),
    activeScreens:[...document.querySelectorAll('.screen.active')].map(x=>x.id)};
  });
  fail(fresh.cycleId&&fresh.enabled&&fresh.days===4,'Fresh cycle persists adaptive support');
  console.log('FRESH CYCLE RETURN STATE',device,JSON.stringify({url:fresh.landingUrl,screen:fresh.screen,hint:fresh.returnHint,last:fresh.storedScreen,active:fresh.activeScreens}));
  assert.equal(fresh.screen,'workout','Cycle creation lands on SpartanX Workout');
  assert.equal(fresh.currentWeek,1);
  assert.equal(fresh.top.weight,127.5);
  assert.equal(fresh.top.reps,6);
  assert.equal(fresh.back.weight,117.5);
  assert.equal(fresh.supports[0],'Hack Squat');
  console.log('PASS fresh six-week AscensionX cycle, 1RM/TM calculation and support '+device);
  await page.locator('#sxAscensionOptions').click();
  await page.locator('#sxAscensionView').click();
  await page.waitForFunction(()=>document.getElementById('sxCycleViewBackdrop')?.classList.contains('open'));
  const viewed=await page.evaluate(()=>({week:document.querySelector('#sxCycleViewContent')?.innerText,
   visible:document.getElementById('sxCycleViewBackdrop')?.getAttribute('aria-hidden'),
   scroll:document.getElementById('sxCycleViewScroll')?.scrollTop}));
  fail(viewed.week?.includes('Week 1')&&viewed.week?.includes('Hack Squat')&&viewed.visible==='false',
   'View Cycle shows current live prescribed support');
  await page.locator('#sxCycleViewSave').click();
  await page.waitForFunction(()=>location.pathname==='/'&&document.querySelector('.screen.active')?.id==='workout'&&
    !document.getElementById('sxAscensionQuickCard')?.hidden);
  await page.locator('#sxAscensionOptions').click();
  await page.locator('#sxAscensionManage').click();
  await page.waitForFunction(()=>document.getElementById('cycleEditorBackdrop')?.classList.contains('open'));
  fail(await page.locator('#sxAscAdaptiveEnabled').isChecked(),'Manage Cycle retains adaptive toggle');
  assert.equal(await page.locator('#sxAscEquipmentSettings').count(),0);
  assert.doesNotMatch(await page.locator('#sxAscAdaptivePreview').innerText(),/Spartan Intelligence:|MON ·|TUE ·|WED ·|THU ·|FRI ·/);
  for(const el of await page.locator('.sx-adaptive-exercise-why').all())assert.match(await el.innerText(),/^Consider increasing weight by [0-9.]+%\.$/);
  await page.locator('#cycleEditorClose').click();
  await page.waitForFunction(()=>location.pathname==='/'&&document.querySelector('.screen.active')?.id==='workout'&&
    !document.getElementById('sxAscensionQuickCard')?.hidden);
  console.log('PASS View/Manage/Back navigation '+device);
  await page.locator('#sxAscensionContinue').click();
  await page.waitForFunction(()=>!document.getElementById('sxAscContinueBackdrop')?.hidden);
  let modal=await page.evaluate(()=>{
   const b=document.getElementById('sxAscContinueLoad').getBoundingClientRect();
   return {viewHeight:innerHeight,top:b.top,bottom:b.bottom,
    modalOpen:window.SXModalViewport?.isOpen(),nav:getComputedStyle(document.querySelector('#trackerNav')).display,
    visible:!document.getElementById('sxAscContinueBackdrop').hidden,
    text:document.getElementById('sxAscContinuePreview').innerText};
  });
  fail(modal.visible&&modal.modalOpen&&modal.nav==='none'&&modal.top>=0&&modal.bottom<=modal.viewHeight+1,
   'Continue popup must stay entirely in viewport with background nav hidden: '+JSON.stringify(modal));
  fail(modal.text.includes('127.5 kg')&&modal.text.includes('Hack Squat'),
   'Continue preview must show actual first-week main weight and accessories');
  await page.locator('#sxAscContinueCancel').click();
  fail(await page.locator('#sxAscContinueBackdrop').isHidden(),'Cancel closes Continue popup');
  assert.equal(await page.locator('#trackerNav').evaluate(el=>getComputedStyle(el).display!=='none'),true);
  await page.locator('#sxAscensionContinue').click();
  await page.locator('#sxAscContinueLift').selectOption('Back Squat');
  await page.locator('#sxAscContinueLoad').click();
  await page.waitForFunction(()=>document.querySelector('.screen.active')?.id==='activeWorkout');
  const imported=await page.evaluate(()=>{
   const main=work.find(e=>e.ascensionLink?.lift==='Back Squat');
   return {rows:work.length,main:main?.sets, names:work.map(e=>e.name),
    comp:work.filter(e=>e.sxStrengthSizeCompanion).map(e=>({name:e.name,sets:e.sets.length})),
    persistedCycle:localStorage.getItem('ascensionx_strength_v1'),
    modalHidden:document.getElementById('sxAscContinueBackdrop')?.hidden};
  });
  fail(imported.main&&imported.main.length>=8&&imported.modalHidden,'Continue loads main lift, warmups and closes popup');
  assert.deepEqual(imported.comp.map(x=>x.name),fresh.supports);
  assert(imported.comp.every(e=>e.sets===3),'Future assistance uses prescribed three working sets');
  assert.equal(imported.persistedCycle,fresh.raw,'No cycle state mutation while simply loading');
  await page.evaluate(()=>window.spartanxOpenAscensionWorkoutPopup('Back Squat'));
  await page.locator('#sxAscContinueLoad').click();
  const repeated=await page.evaluate(()=>({main:work.filter(e=>e.ascensionLink?.lift==='Back Squat').length,
   support:work.filter(e=>e.sxStrengthSizeCompanion?.lift==='Back Squat').length}));
  assert.equal(repeated.main,1,'Repeated Continue never duplicates main lift');
  assert.equal(repeated.support,fresh.supports.length,'Repeated Continue never duplicates assistance');
  console.log('PASS Continue popup, cancellation, main/support import and duplicate prevention '+device);
  // Reproduce the exact reported leg-press scenario in the active logger.
  const legIndex=await page.evaluate(()=>{
   const row=(rpe='')=>({type:'Working Set',weight:'190',reps:'10',rpe,done:false});
   work.push({name:'Leg Press',rest:150,sxAdaptiveTarget:{repsMin:8,repsMax:10,targetRpe:8},sets:[row(7.5),row(),row()]});
   renderWork();const i=work.length-1;completeSet(i,0,true);return i;
  });
  const legCard=page.locator('#exerciseList').locator(':scope > *').nth(legIndex);
  assert.equal(await legCard.locator('.sx-adaptive-live-increase').count(),2);
  await legCard.locator('.sx-adaptive-live-increase').first().click();
  await page.locator('#sxAdaptiveGuidanceDialog').waitFor({state:'visible'});
  assert.match(await page.locator('#sxAdaptiveGuidanceDetail').innerText(),/already adjusted.*195 kg/);
  await page.locator('#sxAdaptiveGuidanceDialog button').click();
  const consolidated=await page.evaluate(i=>{
   work[i].sets[1].rpe=8;completeSet(i,1,true);
   return work[i].sets.map(s=>Number(s.weight));
  },legIndex);
  assert.deepEqual(consolidated,[190,195,195]);
  assert.equal(await legCard.locator('.sx-set-guidance-arrow.up').count(),0,'Target RPE clears all outstanding increases');
  console.log('PASS clickable applied weight guidance and target RPE consolidation '+device);
  await context.close();
  // Existing three-week-progressed cycle, with real historical activity.
  const context2=await browser.newContext({...devices[device],serviceWorkers:'block'});
  const fixture=cycleFixture();
  await context2.addInitScript(values=>{
   const k='ascensionx_strength_v1';
   if(!localStorage.getItem(k)){
    localStorage.setItem(k,values.cycle);
    localStorage.setItem('spartx_db',values.history);
    localStorage.setItem('sx_ascension_adaptive_v1',JSON.stringify({
     [values.id]:{enabled:true,days:4,focus:'strength'}
    }));
   }
  },fixture);
  const page2=await context2.newPage();
  const runtimeErrors=[];
  page2.on('pageerror',e=>runtimeErrors.push(String(e)));
  await page2.goto(BASE,{waitUntil:'load'});
  await page2.waitForFunction(()=>!document.getElementById('sxAscensionQuickCard')?.hidden &&
   !!window.SXAscensionCompanion && !!window.SXAscensionPrescription);
  await page2.evaluate(()=>switchScreen('workout',{instant:true}));
  // Hub is a display-label rename only; existing workout routes stay stable.
  const hubButton=page2.locator('#trackerNav button[data-screen="workout"]');
  assert.equal((await hubButton.innerText()).trim(),'HUB');
  await page2.locator('#trackerNav button[data-screen="home"]').click();
  await hubButton.click();
  await page2.waitForFunction(()=>document.querySelector('.screen.active')?.id==='workout');

  // Build 550: remove only the outer frames of the Hub filter group and
  // overflow trigger. Real filters, button borders, hit targets and menus remain.
  const hubViewport=page2.viewportSize();
  for(const width of [320,375,390,430,768]){
   await page2.setViewportSize({width,height:hubViewport.height});
   const framing=await page2.evaluate(()=>{
    const group=document.querySelector('.sx-training-hub-filters');
    const menu=document.getElementById('sxAscensionOptions');
    const g=getComputedStyle(group),m=getComputedStyle(menu),box=menu.getBoundingClientRect();
    const buttons=[...group.querySelectorAll('button')].map(b=>{
     const s=getComputedStyle(b),r=b.getBoundingClientRect(),outer=group.getBoundingClientRect();
     return {border:s.borderTopWidth,inside:r.left>=outer.left-1&&r.right<=outer.right+1,width:r.width,height:r.height};
    });
    return {groupBorder:g.borderTopWidth,groupBg:g.backgroundColor,groupPadding:g.paddingTop,
     groupShadow:g.boxShadow,menuBorder:m.borderTopWidth,menuBg:m.backgroundColor,
     menuShadow:m.boxShadow,menuWidth:box.width,menuHeight:box.height,buttons};
   });
   assert.equal(framing.groupBorder,'0px');assert.equal(framing.groupBg,'rgba(0, 0, 0, 0)');
   assert.equal(framing.groupPadding,'0px');assert.equal(framing.groupShadow,'none');
   assert.equal(framing.menuBorder,'0px');assert.equal(framing.menuBg,'rgba(0, 0, 0, 0)');
   assert.equal(framing.menuShadow,'none');
   assert(framing.menuWidth>=39&&framing.menuHeight>=39,'Plain ellipsis remains a full-size hit target');
   assert.equal(framing.buttons.length,4);
   assert(framing.buttons.every(b=>b.border==='1px'&&b.inside&&b.width>50&&b.height>=35),'Four separate, tappable buttons fit the viewport: '+JSON.stringify(framing));
  }
  await page2.setViewportSize(hubViewport);
  await page2.locator('[data-training-filter="bodybuilding"]').click();
  assert.equal(await page2.locator('[data-training-filter="bodybuilding"]').getAttribute('aria-pressed'),'true');
  assert(await page2.locator('#sxAscensionProgrammeSlot').isHidden());
  await page2.locator('[data-training-filter="all"]').click();
  assert(await page2.locator('#sxAscensionOptions').isVisible());
  await page2.locator('#sxAscensionOptions').click();
  assert(await page2.locator('#sxAscensionView').isVisible(),'Unframed ellipsis opens its regular menu');
  await page2.locator('#sxAscensionOptions').click();
  assert(await page2.locator('#sxAscensionView').isHidden(),'Unframed ellipsis closes its regular menu');
  console.log('PASS Hub wrapper removal, responsive filter buttons and functional ellipsis '+device);

  // Programme information is separate from setup/Continue, stays modal on
  // phone-sized Chromium and WebKit, and restores normal scrolling on close.
  for(const [slot,title,segments] of [
   ['sxAscensionProgrammeSlot','AscensionX',4],
   ['sxAestheticProgrammeSlot','AestheticX',4],
   ['sxHybridProgrammeSlot','HybridX',4],
   ['sxAscensionPeriodisedSlot','AscensionX Periodised',7]
  ]){
   const info=page2.locator('#'+slot+' .sx-programme-card:not([hidden]) .sx-po-info');
   await info.waitFor({state:'visible'});
   assert.equal(await info.count(),1);
   // Real touch target must not spill into the separate options menu.
   const placement=await info.evaluate(el=>{
    const box=el.getBoundingClientRect(),head=el.closest('.sx-programme-head');
    const first=el.closest('.sx-programme-kicker')?.parentElement?.getBoundingClientRect();
    const menu=head?.querySelector('.sx-programme-menu-button')?.getBoundingClientRect();
    const overlaps=menu&&box.left<menu.right&&box.right>menu.left&&box.top<menu.bottom&&box.bottom>menu.top;
    const label=el.closest('.sx-programme-kicker').querySelector('.sx-programme-type'),r=label?.getBoundingClientRect(),range=document.createRange();if(label)range.selectNodeContents(label);
    return {type:label?.textContent,inside:!!first&&box.left>=first.left-1&&box.right<=first.right+1,overlaps:!!overlaps,width:box.width,height:box.height,gap:menu?menu.left-box.right:null,aligned:r?Math.abs((r.top+r.bottom-box.top-box.bottom)/2)<=2:false,lines:label?range.getClientRects().length:0};
   });
   assert(placement.inside&&!placement.overlaps&&placement.width>=26&&placement.height>=24&&placement.aligned&&placement.lines===1&&(placement.gap===null||placement.gap>=3),'Programme info has its own unobstructed touch target '+slot+' '+JSON.stringify(placement));
   await info.click();
   const modal=page2.locator('#sxProgrammeOverview');
   await modal.waitFor({state:'visible'});
   assert.equal(await modal.locator('h2').textContent(),title);
   assert.equal(await modal.locator('.sx-po-phase').count(),segments);
   if(slot==='sxAscensionPeriodisedSlot')assert.deepEqual(await modal.locator('.sx-po-phase').evaluateAll(els=>els.map(el=>el.getAttribute('aria-label'))),['Accumulation · Weeks 1–3','Deload · Week 4','Intensification · Weeks 5–7','Recovery · Week 8','Peak preparation · Weeks 9–10','Taper · Week 11','Assessment · Week 12']);
   // Verify every glyph remains visible on ONE line, even on a narrow phone.
   const originalViewport=page2.viewportSize();
   for(const width of [320,375,390,430]){
    await page2.setViewportSize({width,height:originalViewport.height});
    const geometry=await modal.locator('.sx-po-timeline').evaluate(t=>{
     const bounds=t.getBoundingClientRect();
     return [...t.querySelectorAll('.sx-po-phase')].map(el=>{
      const box=el.getBoundingClientRect(),range=document.createRange();
      range.selectNodeContents(el);
      const rects=[...range.getClientRects()];
      return {text:el.textContent,lines:rects.length,contained:rects.every(r=>r.left>=box.left-1&&r.right<=box.right+1),inTimeline:box.left>=bounds.left-1&&box.right<=bounds.right+1};
     });
    });
    for(const g of geometry){
     assert.equal(g.lines,1,title+' '+width+'px: '+g.text+' wrapped');
     assert.ok(g.contained,title+' '+width+'px: '+g.text+' clipped');
     assert.ok(g.inTimeline,title+' '+width+'px: '+g.text+' overflows timeline');
    }
   }
   await page2.setViewportSize(originalViewport);

   assert.equal(await page2.evaluate(()=>document.documentElement.classList.contains('sx-modal-open')&&window.SXModalViewport.isOpen()),true);
   assert.equal(await page2.evaluate(()=>document.querySelector('.screen.active')?.id),'workout');
   assert.equal(await page2.evaluate(()=>getComputedStyle(document.documentElement).overflowY),'hidden');
   await modal.getByRole('button',{name:'Close programme overview'}).click();
   await page2.waitForFunction(()=>!document.getElementById('sxProgrammeOverview').open&&!document.documentElement.classList.contains('sx-modal-open'));
   assert.equal(await page2.evaluate(()=>document.querySelector('.screen.active')?.id),'workout');
  }

  await page2.locator('#sxAscensionContinue').click();
  await page2.locator('#sxAscContinueLift').selectOption('Deadlift');
  const deadliftPreview=await page2.locator('#sxAscContinuePreview').innerText();
  fail(deadliftPreview.includes('167.5 kg')&&deadliftPreview.includes('Romanian Deadlift')&&
   deadliftPreview.includes('90 kg'),
    'Existing cycle preview must show correct W3 main, fixed RDL and support weights: '+deadliftPreview);
  await page2.locator('#sxAscContinueLoad').click();
  await page2.waitForFunction(()=>document.querySelector('.screen.active')?.id==='activeWorkout');
  const existing=await page2.evaluate(()=>{
   const m=work.find(x=>x.ascensionLink?.lift==='Deadlift');
   const r=work.find(x=>x.name==='Romanian Deadlift');
   return {main:m?.sets, rdl:r?.sets, support:work.filter(x=>x.sxStrengthSizeCompanion).map(x=>x.name),
    cycle:localStorage.getItem('ascensionx_strength_v1'),
    history:localStorage.getItem('spartx_db')};
  });
  assert.equal(existing.main?.find(x=>x.type==='Working Set')?.weight,'167.5');
  assert.equal(existing.rdl?.[0]?.weight,'90');
  assert.equal(existing.rdl?.length,3);
  assert.equal(existing.cycle,fixture.cycle);
  assert.equal(existing.history,fixture.history);
  // A running workout must prevent the week-boundary transition.
  await page2.evaluate(()=>switchScreen('workout',{instant:true}));
  await page2.locator('#sxAscensionOptions').click();
  await page2.locator('#sxAscensionManage').click();
  await page2.waitForFunction(()=>document.getElementById('cycleEditorBackdrop')?.classList.contains('open'));
  assert.equal(await page2.locator('#sxCycleLiftCount').innerText(),'3 SELECTED');
  await page2.locator('#cycleExerciseOptions input[value="Overhead Press"]').check();
  assert.equal(await page2.locator('#sxCycleLiftCount').innerText(),'4 SELECTED');
  await page2.locator('#saveCycleSelectionBtn').click();
  await page2.waitForFunction(()=>document.getElementById('toast')?.textContent.includes('Finish or discard the active SpartanX workout first'));
  assert.equal(await page2.locator('#cycleConfirmBackdrop').evaluate(el=>el.classList.contains('open')),false);
  const blocked=await page2.evaluate(()=>({
   cycle:JSON.parse(localStorage.getItem('ascensionx_strength_v1')),
   history:localStorage.getItem('spartx_db'),
   draft:JSON.parse(localStorage.getItem('spartx_draft_v1')||'null')
  }));
  assert.deepEqual(blocked.cycle.cycle,JSON.parse(fixture.cycle).cycle);
  assert.equal(blocked.history,fixture.history);
  fail(blocked.draft?.sessionActive&&blocked.draft.work?.some(x=>x.ascensionLink?.lift==='Deadlift'),
   'Blocked transition must retain the current workout draft');
  await page2.locator('#cycleEditorClose').click();
  await page2.waitForFunction(()=>location.pathname==='/'&&document.querySelector('.screen.active')?.id==='workout');
  fail(!errors.length&&!runtimeErrors.length,
   'Unexpected JS exceptions in cycle workflows: '+errors.concat(runtimeErrors).join('; '));
  console.log('PASS active-draft transition protection and resumed Week 3 parity '+device);
  await context2.close();

  // Reproduce the reported legacy state: SBD Week 2, OHP Week 1,
  // no transition metadata, and a completed unlinked Smith press session.
  const skew=cycleFixture(),skewState=JSON.parse(skew.cycle),skewLifts=[...skewState.cycle.exercises];
  skewState.cycle.exercises.push('Overhead Press');
  skewState.cycle.weeks=Object.fromEntries(skewState.cycle.exercises.map(l=>[l,l==='Overhead Press'?1:2]));
  skewState.cycle.currentWeek=2;
  skewState.logs=skewLifts.map(lift=>({cycleId:skew.id,lift,week:1,date:skew.id,setsComplete:true,sets:[{weight:100,reps:6,rpe:7,done:true}]}));
  skew.cycle=JSON.stringify(skewState);
  const skewHistory=JSON.parse(skew.history);
  skewHistory.sessions.push({id:'smith-day-five',name:'OHP session',date:skew.id,exercises:[{name:'Smith Machine Shoulder Press',sets:[1,2,3].map(()=>({weight:60,reps:8,rpe:7,done:true,type:'Working Set'}))}]});
  skew.history=JSON.stringify(skewHistory);
  const skewContext=await browser.newContext({...devices[device],serviceWorkers:'block'});
  await skewContext.addInitScript(values=>{
   if(!localStorage.getItem('ascensionx_strength_v1')){
    localStorage.setItem('ascensionx_strength_v1',values.cycle);
    localStorage.setItem('spartx_db',values.history);
    localStorage.setItem('sx_ascension_adaptive_v1',JSON.stringify({[values.id]:{enabled:true,days:5,focus:'strength'}}));
   }
  },skew);
  const skewPage=await skewContext.newPage();
  await skewPage.goto(BASE,{waitUntil:'load'});
  await skewPage.waitForFunction(()=>!!window.SXAscensionPrescription&&!!window.SXAscensionAdaptive);
  await skewPage.evaluate(()=>switchScreen('workout',{instant:true}));
  await skewPage.locator('#sxWeekOneApply').waitFor({state:'visible'});
  const dry=await skewPage.evaluate(()=>{
   const P=window.SXAscensionPrescription,state=P.read(),before=JSON.stringify(state.logs),db=localStorage.getItem('spartx_db');
   const fallback=P.previewWeekTwoAlignment(state,'',localStorage);
   const chosen=P.previewWeekTwoAlignment(state,'smith-day-five',localStorage);
   return {fallback:fallback.valid,chosen:chosen.valid,extension:chosen.extension,unchanged:JSON.stringify(P.read().logs)===before&&localStorage.getItem('spartx_db')===db,blocked:P.previewWeekTwoAlignment({...state,draft:{active:true}},'',localStorage).valid};
  });
  assert.equal(dry.fallback,true);assert.equal(dry.chosen,true);assert.equal(dry.extension.week,1);assert.equal(dry.unchanged,true);assert.equal(dry.blocked,false);
  await skewPage.locator('#sxWeekOneSession').selectOption('smith-day-five');
  skewPage.once('dialog',d=>d.accept());
  await skewPage.locator('#sxWeekOneApply').click();
  await skewPage.waitForFunction(()=>document.getElementById('sxWeekOneExtension').hidden);
  const aligned=await skewPage.evaluate(()=>{
   const P=window.SXAscensionPrescription,S=window.SXAscensionAdaptive,s=P.read();
   return {weeks:s.cycle.weeks,extension:s.cycle.compoundTransition.weekOneExtension,logs:s.logs,layout:S.schedule(),history:localStorage.getItem('spartx_db'),ohp:P.build(s,'Overhead Press')};
  });
  assert.ok(Object.values(aligned.weeks).every(w=>w===2));
  assert.equal(aligned.extension.sessionId,'smith-day-five');assert.deepEqual(aligned.logs,skewState.logs);
  assert.equal(aligned.history,skew.history);
  assert.equal(aligned.layout.slots.length,5);assert.ok(aligned.layout.slots.every(s=>s.week===2));
  const recovery=await skewPage.evaluate(()=>{
   const A=window.SXAscensionAdaptive,P=window.SXAscensionPrescription,s=P.read(),c=A.activeCycle(),prefs=A.read(c.id);
   const variants=[];
   for(const week of [2,3,4,5])variants.push({week,exercises:A.weeklyVolumePlan(c,prefs,week,localStorage)[4].exercises});
   const values=new Map(),scratch={getItem:k=>values.has(k)?values.get(k):localStorage.getItem(k)};
   const state={...s,cycle:{...s.cycle,optimisation:{...s.cycle.optimisation,recovery:'limited'}}};
   values.set('ascensionx_strength_v1',JSON.stringify(state));
   const limited=A.weeklyVolumePlan(A.activeCycle(scratch),prefs,2,scratch)[4].exercises;
   values.delete('ascensionx_strength_v1');
   const base=variants[0].exercises.find(e=>/squat/i.test(e.name));
   const history=JSON.parse(localStorage.getItem('spartx_db'));
   const sample=(week,rpes)=>({id:'recovery-'+week,date:new Date(Date.now()-(5-week)*86400000).toISOString(),exercises:[{
    name:base.name,sxPowerbuildingSupport:{cycleId:c.id,week,day:'SAT',plannedSets:2},
    sets:rpes.map(rpe=>({weight:base.suggestedKg,reps:3,rpe,done:true,type:'Working Set'}))}]});
   values.set('spartx_db',JSON.stringify({...history,sessions:[sample(2,[6,6]),...history.sessions]}));
   const controlled=A.weeklyVolumePlan(c,prefs,3,scratch)[4].exercises.find(e=>e.name===base.name);
   values.set('spartx_db',JSON.stringify({...history,sessions:[sample(3,[6,6]),sample(2,[6,6]),...history.sessions]}));
   const progressed=A.weeklyVolumePlan(c,prefs,4,scratch)[4].exercises.find(e=>e.recoveryGuard?.previousPullHours===72);
   values.set('spartx_db',JSON.stringify({...history,sessions:[sample(2,[7,9]),...history.sessions]}));
   const fatigued=A.weeklyVolumePlan(c,prefs,3,scratch)[4].exercises.find(e=>e.name===base.name);
   return {variants,limited,base,controlled,progressed,fatigued};
  });
  for(const {week,exercises} of recovery.variants){
   const squat=exercises.find(e=>/squat/i.test(e.name)),bench=exercises.find(e=>/bench press/i.test(e.name));
   assert.ok(squat&&bench,'Missing secondary exposure Week '+week);
   for(const [e,hours,reps,cap] of [[squat,48,3,60],[bench,72,5,65]]){
    assert.equal(e.recoveryGuard.nextHours,hours);assert.equal(e.recoveryGuard.capPercent,cap);
    assert.ok(e.sets<=2);assert.equal(e.targetRpe,6);assert.equal(e.min,reps);assert.equal(e.max,reps);
   }
   assert.equal(squat.recoveryGuard.previousPullHours,72);
   assert.equal(bench.recoveryGuard.previousPressHours,48);
   assert.ok(!exercises.some(e=>/deadlift|good morning/i.test(e.name)));
  }
  assert.ok(!recovery.limited.some(e=>/squat|bench press|deadlift/i.test(e.name)));
  assert.equal(recovery.controlled.recoveryGuard.status,'maintain-controlled');
  assert.equal(recovery.controlled.suggestedKg,recovery.base.suggestedKg);
  assert.equal(recovery.fatigued.recoveryGuard.status,'reduce-fatigue');
  assert.ok(recovery.fatigued.suggestedKg<recovery.base.suggestedKg);
  assert.equal(recovery.fatigued.sets,1);

  assert.equal(aligned.ohp.sets.length,3);
  await skewPage.locator('#sxAscensionContinue').click();
  assert.equal(await skewPage.locator('#sxAscContinueLift').inputValue(),'Back Squat');
  assert.ok((await skewPage.locator('#sxAscContinueLift option').allTextContents()).every(t=>t.includes('Week 2')));
  await skewPage.locator('#sxAscContinueCancel').click();
  const removal=await skewPage.evaluate(()=>{
   const A=window.SXAscensionAdaptive,P=window.SXAscensionPrescription,state=P.read();
   const chosen=['Back Squat','Bench Press','Deadlift'],result=A.previewCompoundChange(state,chosen,localStorage);
   return {valid:result.valid,message:result.message,layout:result.layout,cycle:result.cycle,
    unchanged:P.read().cycle.exercises.length===4,
    blocked:A.previewCompoundChange({...state,draft:{active:true}},chosen,localStorage).valid};
  });
  assert.ok(removal.valid,removal.message);
  assert.equal(removal.unchanged,true);assert.equal(removal.blocked,false);
  assert.deepEqual(removal.layout.slots.map(s=>s.day),['MON','TUE','WED','FRI','SAT']);
  assert.equal(removal.layout.slots.length,5);
  assert.equal(removal.layout.slots.filter(s=>s.kind==='ascension').length,3);
  assert.ok(removal.layout.slots.every(s=>s.week===2));
  const secondary=removal.layout.slots[3].exercises;
  assert.equal(secondary.find(e=>/squat/i.test(e.name)).recoveryGuard.nextHours,72);
  assert.equal(secondary.find(e=>/bench press/i.test(e.name)).recoveryGuard.nextHours,96);
  const upper=removal.layout.slots[4].exercises.map(e=>e.name);
  assert.ok(upper.includes('Hammer Curl')&&upper.includes('Neutral-Grip Lat Pulldown'));
  assert.ok(removal.layout.slots.flatMap(s=>s.exercises).some(e=>/calf raise/i.test(e.name)));
  await skewPage.locator('#sxAscensionOptions').click();
  await skewPage.locator('#sxAscensionManage').click();
  await skewPage.waitForFunction(()=>document.getElementById('cycleEditorBackdrop')?.classList.contains('open'));
  await skewPage.locator('#cycleExerciseOptions input[value="Overhead Press"]').uncheck();
  await skewPage.locator('#saveCycleSelectionBtn').click();
  await skewPage.waitForFunction(()=>document.getElementById('cycleConfirmBackdrop')?.classList.contains('open'));
  assert.match(await skewPage.locator('#cycleConfirmSummary').innerText(),/5 training days/);
  await skewPage.locator('#cycleConfirmAction').click();
  await skewPage.waitForFunction(()=>location.pathname==='/'&&document.querySelector('.screen.active')?.id==='workout'&&!!window.SXAscensionPrescription&&!!window.SXAscensionAdaptive);
  const removed=await skewPage.evaluate(()=>({state:window.SXAscensionPrescription.read(),history:localStorage.getItem('spartx_db'),layout:window.SXAscensionAdaptive.schedule()}));
  assert.equal(removed.state.cycle.created,skewState.cycle.created);
  assert.deepEqual(removed.state.cycle.exercises,['Back Squat','Bench Press','Deadlift']);
  assert.deepEqual(removed.state.logs,skewState.logs);
  assert.equal(removed.history,skew.history);
  assert.equal(removed.layout.slots.length,5);
  await skewContext.close();

  // The valid transition must work through the actual mobile editor,
  // not only through a direct engine call. Use independent synthetic storage.
  const boundary=cycleFixture(),boundaryState=JSON.parse(boundary.cycle);
  const lifts=boundaryState.cycle.exercises.slice();
  boundaryState.logs=[1,2].flatMap(week=>lifts.map(lift=>({
   cycleId:boundary.id,lift,week,date:boundary.id,setsComplete:true,
   sets:[{weight:100,reps:5,rpe:7,done:true}]
  })));
  boundary.cycle=JSON.stringify(boundaryState);
  const boundaryHistory=JSON.parse(boundary.history);
  boundaryHistory.sessions.push({id:'completed-support',date:boundary.id,
   exercises:['Pause Squat','Bench Press','Seated Cable Row'].map(name=>({
    name,sxPowerbuildingSupport:{cycleId:boundary.id,week:2,day:'SAT',plannedExerciseCount:3,plannedSets:2},
    sets:[1,2].map(()=>({weight:'60',reps:'6',rpe:'6',done:true,type:'Working Set'}))
   }))});
  boundary.history=JSON.stringify(boundaryHistory);
  const boundaryContext=await browser.newContext({...devices[device],serviceWorkers:'block'});
  await boundaryContext.addInitScript(values=>{
   if(!localStorage.getItem('ascensionx_strength_v1')){
    localStorage.setItem('ascensionx_strength_v1',values.cycle);
    localStorage.setItem('spartx_db',values.history);
    localStorage.setItem('sx_ascension_adaptive_v1',JSON.stringify({
     [values.id]:{enabled:true,days:4,focus:'strength'}
    }));
   }
  },boundary);
  const boundaryPage=await boundaryContext.newPage(),boundaryErrors=[];
  boundaryPage.on('pageerror',e=>boundaryErrors.push(String(e)));
  await boundaryPage.goto(BASE,{waitUntil:'load'});
  await boundaryPage.waitForFunction(()=>!!window.SXAscensionPrescription&&!!window.SXAscensionAdaptive&&!document.getElementById('sxAscensionQuickCard')?.hidden);
  const beforeTransition=await boundaryPage.evaluate(()=>{
   const s=JSON.parse(localStorage.getItem('ascensionx_strength_v1'));
   return {state:s,history:localStorage.getItem('spartx_db'),
    primary:Object.fromEntries(s.cycle.exercises.map(l=>[l,window.SXAscensionPrescription.build(s,l)]))};
  });
  await boundaryPage.evaluate(()=>switchScreen('workout',{instant:true}));
  await boundaryPage.locator('#sxAscensionOptions').click();
  await boundaryPage.locator('#sxAscensionManage').click();
  await boundaryPage.waitForFunction(()=>document.getElementById('cycleEditorBackdrop')?.classList.contains('open'));
  await boundaryPage.locator('#cycleExerciseOptions input[value="Overhead Press"]').check();
  await boundaryPage.waitForFunction(()=>document.querySelectorAll('#sxAscAdaptivePreview .sx-adaptive-preview-day').length===5);
  await boundaryPage.locator('#saveCycleSelectionBtn').click();
  await boundaryPage.waitForFunction(()=>document.getElementById('cycleConfirmBackdrop')?.classList.contains('open'));
  assert.match(await boundaryPage.locator('#cycleConfirmSummary').innerText(),/Five-day transition at Week 3/);
  await boundaryPage.locator('#cycleConfirmAction').click();
  await boundaryPage.waitForFunction(()=>location.pathname==='/'&&document.querySelector('.screen.active')?.id==='workout'&&!!window.SXAscensionPrescription&&!!window.SXAscensionAdaptive);
  const transitioned=await boundaryPage.evaluate(()=>{
   const s=JSON.parse(localStorage.getItem('ascensionx_strength_v1'));
   return {state:s,history:localStorage.getItem('spartx_db'),
    prefs:window.SXAscensionAdaptive.read(s.cycle.created),
    layout:window.SXAscensionAdaptive.schedule(),
    primary:Object.fromEntries(['Back Squat','Bench Press','Deadlift'].map(l=>[l,window.SXAscensionPrescription.build(s,l)]))};
  });
  assert.equal(transitioned.state.cycle.created,beforeTransition.state.cycle.created);
  assert.equal(transitioned.state.cycle.currentWeek,3);
  assert.deepEqual(transitioned.state.cycle.weeks,{'Back Squat':3,'Bench Press':3,Deadlift:3,'Overhead Press':3});
  assert.deepEqual(transitioned.state.cycle.trainingMaxes,beforeTransition.state.cycle.trainingMaxes);
  assert.deepEqual(transitioned.state.logs,beforeTransition.state.logs);
  assert.equal(transitioned.history,beforeTransition.history);
  assert.deepEqual(transitioned.primary,beforeTransition.primary);
  assert.equal(transitioned.prefs.days,5);
  assert.equal(transitioned.layout.slots.length,5);
  assert.equal(await boundaryPage.locator('#sxAscensionQuickCard').isVisible(),true);
  await boundaryPage.locator('#sxAscensionContinue').click();
  await boundaryPage.locator('#sxAscContinueLift').selectOption('Overhead Press');
  await boundaryPage.locator('#sxAscContinueLoad').click();
  await boundaryPage.waitForFunction(()=>document.querySelector('.screen.active')?.id==='activeWorkout');
  const ohp=await boundaryPage.evaluate(()=>work.find(x=>x.ascensionLink?.lift==='Overhead Press'));
  assert.equal(ohp.ascensionLink.week,3);
  assert.equal(ohp.sets.filter(s=>['Working Set','Backdown Set','B'].includes(s.type)).length,3);
  fail(!boundaryErrors.length,'Unexpected JS exceptions during week-boundary transition: '+boundaryErrors.join('; '));
  console.log('PASS mobile week-boundary transition, preserved SBD and introductory OHP handoff '+device);
  await boundaryContext.close();
  // Regression: an athlete opens the app with an ALREADY-STARTED Week 5
  // squat draft containing the previous Pallof press and out-of-order rows.
  // Existing completed sets and manually added movements must not be erased.
  const context3=await browser.newContext({...devices[device],serviceWorkers:'block'});
  const week5=cycleFixture();
  await context3.addInitScript(values=>{
   if(localStorage.getItem('ascensionx_strength_v1'))return;
   const state=JSON.parse(values.cycle);
   for(const lift of ['Back Squat','Bench Press','Deadlift'])state.cycle.weeks[lift]=5;
   state.cycle.currentWeek=5;
   localStorage.setItem('ascensionx_strength_v1',JSON.stringify(state));
   localStorage.setItem('spartx_db',values.history);
   localStorage.setItem('sx_ascension_adaptive_v1',
    JSON.stringify({[values.id]:{enabled:true,days:4,focus:'strength'}}));
   const support=(name,min)=>({name,rest:90,
    sxStrengthSizeCompanion:{cycleId:values.id,lift:'Back Squat',week:5,
     repsMin:min,repsMax:15,plannedSets:3},
    sets:Array.from({length:3},()=>({weight:'',reps:String(min),rpe:'',
     type:'Working Set',done:false}))});
   const main={name:'Back Squat',
    ascensionLink:{cycleId:values.id,lift:'Back Squat',week:5,
     supportSyncVersion:417,importedTm:175,plannedSets:[{weight:162.5,reps:2}]},
    sets:[{weight:'162.5',reps:'2',rpe:'8.5',type:'Working Set',done:true}]};
   const draft={version:1,sessionActive:true,editingSessionId:null,
    activeWorkoutName:'Back Squat - Week 5',elapsed:1100,sessionPaused:false,
    work:[support('Pallof Press',10),main,support('Leg Extension',12),
     support('45° Back Extension',10),support('Leg Press',8),
     {name:'User Added Calf Raise',sets:[{weight:'50',reps:'12',rpe:'7',done:true}]}],
    screen:'activeWorkout',fields:{}};
   localStorage.setItem('spartx_draft_v1',JSON.stringify(draft));
  },week5);
  const page3=await context3.newPage();
  const week5Errors=[];
  page3.on('pageerror',e=>week5Errors.push(String(e)));
  await page3.goto(BASE,{waitUntil:'load'});
  await page3.waitForFunction(()=>window.SXAscensionContinueSupport&&
   !!work.find(x=>x.ascensionLink?.lift==='Back Squat')&&sessionActive);
  const fixed=await page3.evaluate(()=>({
   names:work.map(ex=>ex.name),
   main:work.find(ex=>ex.ascensionLink?.lift==='Back Squat')?.sets,
   orderVersion:work.find(ex=>ex.ascensionLink?.lift==='Back Squat')?.ascensionLink?.supportOrderVersion,
   cycle:JSON.parse(localStorage.getItem('ascensionx_strength_v1')).cycle.weeks['Back Squat']
  }));
  assert.deepEqual(fixed.names,[
   'Back Squat','Leg Press','Leg Extension','45° Back Extension',
   'Cable Crunch','User Added Calf Raise'
  ],'Restored Week 5 squat draft uses live adaptive sequence, not stale Pallof press');
  assert.equal(fixed.main[0].weight,'162.5');
  assert.equal(fixed.main[0].rpe,'8.5');
  assert.equal(fixed.main[0].done,true);
  assert.equal(fixed.orderVersion,418);
  assert.equal(fixed.cycle,5);
  fail(!week5Errors.length,'No new JavaScript exceptions when restoring Week 5 squat');
  console.log('PASS restored existing Week 5 squat, adaptive order, shoulder-friendly core and preserved main sets '+device);
  await context3.close();
  const context4=await browser.newContext({...devices[device],serviceWorkers:'block'});
  await context4.addInitScript(values=>{
   if(localStorage.getItem('ascensionx_strength_v1'))return;
   const x=JSON.parse(values.cycle);
   x.cycle.currentWeek=6;
   for(const lift of x.cycle.exercises)x.cycle.weeks[lift]=6;
   x.logs=x.cycle.exercises.flatMap(lift=>Array.from({length:6},(_,i)=>({
    cycleId:values.id,lift,week:i+1,date:'2026-11-30T12:00:00.000Z',
    setsComplete:true,success:true,topWeight:100,topReps:5,volume:1500,
    sets:[{weight:100,reps:5,rpe:7}],avgRpe:7
   })));
   localStorage.setItem('ascensionx_strength_v1',JSON.stringify(x));
   localStorage.setItem('spartx_db',values.history);
  },cycleFixture());
  const page4=await context4.newPage();
  await page4.goto(BASE,{waitUntil:'load'});
  await page4.evaluate(()=>switchScreen('workout',{instant:true}));
  await page4.waitForFunction(()=>document.getElementById('sxAscensionContinue')?.textContent.trim()==='Review & optimise next cycle');
  assert.equal(await page4.locator('#sxAscensionPercent').innerText(),'100%');
  assert.equal(await page4.locator('#sxAscensionEmpty').isHidden(),true);
  const before=await page4.evaluate(()=>JSON.parse(localStorage.getItem('ascensionx_strength_v1')));
  await page4.locator('#sxAscensionContinue').click();
  await page4.waitForFunction(()=>document.getElementById('cycleReviewBackdrop')?.classList.contains('open'));
  assert.equal(await page4.locator('#ascApproveNextCycle').isVisible(),false);
  assert.equal(await page4.locator('#cycleReviewBackdrop').evaluate(el=>getComputedStyle(el).position),'static');
  assert.equal(await page4.locator('#ascNextTm0').inputValue(),'180');
   await page4.locator('#ascReviewNext').click();
   await page4.locator('[data-asc-weak-lift="Back Squat"][value="hips-first"]').check();
   await page4.locator('[data-asc-weak-lift="Bench Press"][value="off-chest"]').check();
   await page4.locator('[data-asc-weak-lift="Deadlift"][value="off-floor"]').check();
   for(const el of await page4.locator('[data-asc-weak-lift="Overhead Press"][value="none"]').all())await el.check();
   await page4.locator('#ascReviewNext').click();
   await page4.locator('#ascReviewNext').click();
   await page4.locator('#ascReviewNext').click();
   assert.equal(await page4.locator('#ascApproveNextCycle').isVisible(),true);
   assert.match(await page4.locator('#ascOptimisedPreview').innerText(),/Tempo Squat/);
   assert.match(await page4.locator('#ascOptimisedPreview').innerText(),/Paused Bench Press/);
   assert.match(await page4.locator('#ascOptimisedPreview').innerText(),/Hamstrings · knee-flexion · [23] dedicated sets/);
   assert.match(await page4.locator('#ascOptimisedPreview').innerText(),/Seated Leg Curl/);
  assert.equal(await page4.locator('#cycleEditorBackdrop').evaluate(el=>el.classList.contains('open')),false);
  const after=await page4.evaluate(()=>JSON.parse(localStorage.getItem('ascensionx_strength_v1')));
  assert.equal(after.cycle.created,before.cycle.created);
  assert.deepEqual(after.logs,before.logs);
  // Approval is the only commit point. Verify the resulting real programme
  // and importer, not just the labels in the review.
  await page4.locator('#ascApproveNextCycle').click();
  await page4.waitForURL(url=>url.pathname==='/'&&url.searchParams.get('sxReturn')==='ascension');
  await page4.waitForFunction(()=>window.SXAscensionCompanion&&document.querySelector('.screen.active')?.id==='workout');
  const renewed=await page4.evaluate(()=>{
   const saved=JSON.parse(localStorage.getItem('ascensionx_strength_v1'));
   const api=window.SXAscensionAdaptive,companion=window.SXAscensionCompanion;
   const squat=api.plan('Back Squat',1),bench=api.plan('Bench Press',1),deadlift=api.plan('Deadlift',1);
   const imported=companion.forImport({source:'AscensionX',cycleId:saved.cycle.created,exercise:'Back Squat',week:1,tm:saved.cycle.trainingMaxes['Back Squat']});
   const support=api.schedule().slots.find(s=>s.kind==='support');
   return {saved,squat,bench,deadlift,imported,support};
  });
  assert.equal(renewed.saved.cycle.previousCycleId,before.cycle.created);
  assert.equal(renewed.saved.cycle.currentWeek,1);
  assert.deepEqual(renewed.saved.logs,before.logs);
  assert.deepEqual(renewed.saved.cycle.optimisation.stickingPoints['Back Squat'],['hips-first']);
  assert(renewed.squat.some(e=>e.name==='Tempo Squat'&&e.weakPointTechnique));
  assert(renewed.bench.some(e=>e.name==='Paused Bench Press'&&e.weakPointTechnique));
  assert(!renewed.deadlift.some(e=>e.name==='Paused Deadlift'),'No third hinge on primary day');
  assert(renewed.deadlift.some(e=>e.name==='Romanian Deadlift'&&e.sets===3&&e.tmPercent===45));
  assert(renewed.deadlift.some(e=>e.name==='Seated Leg Curl'&&e.sets>=2));
  assert(renewed.support?.exercises.some(e=>e.name==='Pause Squat'&&e.coordinatedSecondary&&e.targetRpe===6));
  assert(!renewed.support?.exercises.some(e=>e.name==='Paused Deadlift'));
  assert.equal(renewed.bench[0].name,'Paused Bench Press');
  assert(renewed.support?.exercises.some(e=>e.name==='Close-Grip Bench Press'&&e.targetRpe===7));
  assert(renewed.squat.some(e=>e.name==='Leg Extension'&&e.sets>=2));
  assert(renewed.bench.some(e=>e.name==='Cable Crossover'&&e.sets>=2));
  const technique=renewed.imported.find(e=>e.name==='Tempo Squat');
  assert(technique&&technique.sxStrengthSizeCompanion.weakPointTechnique);
  assert.equal(technique.sets.length,2);
  assert(technique.sets.every(s=>Number(s.weight)===Math.round(renewed.saved.cycle.trainingMaxes['Back Squat']*.5/2.5)*2.5&&s.reps==='3'&&s.rpe===''&&s.done===false));
  await context4.close();
  console.log('PASS completed-cycle review and approved optimised programme preserve history and import technique prescriptions '+device);
  const context5=await browser.newContext({...devices[device],serviceWorkers:'block'});
  await context5.addInitScript(values=>{
   if(localStorage.getItem('ascensionx_strength_v1'))return;
   const x=JSON.parse(values.cycle),old=x.cycle.created;
   x.cycle={...x.cycle,created:'2026-12-04T12:00:00Z',previousCycleId:old,currentWeek:1,weeks:Object.fromEntries(x.cycle.exercises.map(l=>[l,1]))};
   x.logs=x.cycle.exercises.flatMap(lift=>Array.from({length:6},(_,i)=>({cycleId:old,lift,week:i+1,setsComplete:true,avgRpe:7,date:'2026-12-03T12:00:00Z'})));
   x.cycle.optimisation={stickingPoints:{'Back Squat':['hips-first'],'Bench Press':['none'],'Deadlift':['none']},recovery:'normal'};
   const history=JSON.parse(values.history);history.sessions.push({id:22,date:'2026-12-03T12:00:00Z',exercises:x.cycle.exercises.map(lift=>({name:lift,ascensionLink:{cycleId:old,lift,importedTm:x.cycle.trainingMaxes[lift],week:5},sets:[{weight:100,reps:3,done:true,type:'Working Set'}]})).concat([{name:'Leg Press',sets:[{weight:150,reps:10,rpe:7,done:true,type:'Working Set'}]}])});
   localStorage.setItem('ascensionx_strength_v1',JSON.stringify(x));localStorage.setItem('spartx_db',JSON.stringify(history));
  },cycleFixture());
  const page5=await context5.newPage();const successorErrors=[];page5.on('pageerror',e=>successorErrors.push(String(e)));await page5.goto(BASE,{waitUntil:'load'});
  await page5.evaluate(()=>switchScreen('workout',{instant:true}));
  await page5.waitForFunction(()=>document.getElementById('sxAscensionContinue')?.textContent==='Optimise cycle before training');
  const old=await page5.evaluate(()=>JSON.parse(localStorage.getItem('ascensionx_strength_v1')));
  await page5.locator('#sxAscensionContinue').click();
  await page5.waitForFunction(()=>document.getElementById('cycleReviewBackdrop')?.classList.contains('open'));
  await page5.locator('#cycleReviewBackdrop button[aria-label="Back to Workout"]').click();
  await page5.waitForFunction(()=>location.pathname==='/'&&document.querySelector('.screen.active')?.id==='workout'&&!document.getElementById('sxAscensionQuickCard')?.hidden);
  assert.equal(await page5.locator('#sxAscensionEmpty').isHidden(),true);
  assert.deepEqual(await page5.evaluate(()=>JSON.parse(localStorage.getItem('ascensionx_strength_v1')).logs),old.logs);
  await page5.locator('#sxAscensionContinue').click();
  await page5.waitForFunction(()=>document.getElementById('cycleReviewBackdrop')?.classList.contains('open'));
  assert.equal(await page5.locator('#ascNextTm0').inputValue(),'180');
  await page5.locator('#ascReviewNext').click();
  await page5.locator('[data-asc-weak-lift="Back Squat"][value="hips-first"]').check();
  await page5.locator('[data-asc-weak-lift="Bench Press"][value="none"]').check();
  await page5.locator('[data-asc-weak-lift="Deadlift"][value="none"]').check();
  await page5.locator('#ascReviewNext').click();
  assert.match(await page5.locator('[data-asc-review-stage="2"]').innerText(),/Leg Press/);
  assert.equal(await page5.locator('.sx-compact-assistance').first().evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),1);
  assert.doesNotMatch(await page5.locator('[data-asc-review-stage="2"]').innerText(),/same-session untagged assistance/);
  for(let i=0;i<2;i++)await page5.locator('#ascReviewNext').click();
  assert.equal(await page5.locator('#ascApproveNextCycle').textContent(),'Apply optimisation to current cycle');
  await page5.locator('#ascApproveNextCycle').click();
  try{await page5.waitForURL(url=>url.pathname==='/'&&(url.searchParams.get('sxReturn')==='ascension'||url.hash==='#workout'));}catch(e){console.error('Successor return diagnostics',await page5.evaluate(()=>({url:location.href,toast:document.getElementById('toast')?.textContent,review:document.getElementById('cycleReviewBackdrop')?.classList.contains('open'),optimisation:JSON.parse(localStorage.getItem('ascensionx_strength_v1')).cycle.optimisation})),successorErrors);throw e}
  await page5.waitForFunction(()=>document.querySelector('.screen.active')?.id==='workout');
  const optimisedSuccessor=await page5.evaluate(()=>JSON.parse(localStorage.getItem('ascensionx_strength_v1')));
  assert.equal(optimisedSuccessor.cycle.created,old.cycle.created);assert.deepEqual(optimisedSuccessor.cycle.trainingMaxes,{'Back Squat':180,'Bench Press':152.5,'Deadlift':207.5});assert.deepEqual(optimisedSuccessor.logs,old.logs);
  assert.deepEqual(optimisedSuccessor.cycle.optimisation.stickingPoints['Back Squat'],['hips-first']);
  await context5.close();
  console.log('PASS unassessed successor routes to optimisation and retains cycle identity, TMs and logs '+device);
  // Reviewed goal adaptation uses the real Continue, import and draft path.
  const goalContext=await browser.newContext({...devices[device],serviceWorkers:'block'});
  await goalContext.addInitScript(values=>{
   if(localStorage.getItem('ascensionx_strength_v1'))return;
   const s=JSON.parse(values.cycle),lift='Back Squat',id=values.id;
   s.profile.rounding=5;s.cycle.trainingMaxes[lift]=175;
   // Synthetic completed exposures deliberately have the same top load as
   // the upcoming phase; the normal successful trajectory needs no extra load.
   const history={sessions:[1,2].map(w=>({id:700+w,date:'2026-11-'+(10+w*7)+'T15:00:00Z',name:'Squat',exercises:[{name:lift,ascensionLink:{cycleId:id,lift,week:w,targetRpe:8,plannedSets:[{weight:145,reps:5},{weight:125,reps:5}]},sets:[{type:'Working Set',weight:145,reps:5,rpe:6.5,done:true},{type:'B',weight:125,reps:5,rpe:6.5,done:true}]}]}))};
   // Set a realistic capacity cap above the candidate, not the target goal.
   s.profile.max[lift]=200;
   localStorage.setItem('ascensionx_strength_v1',JSON.stringify(s));
   localStorage.setItem('spartx_db',JSON.stringify(history));
   localStorage.setItem('sx_intelligence_linked_goals_v1',JSON.stringify({Squat:215}));
  },cycleFixture());
  const gp=await goalContext.newPage();
  await gp.goto(BASE,{waitUntil:'load'});
  await gp.waitForFunction(()=>!!window.SXGoalIntelligence?.reviewedPrescription&&!!window.spartanxOpenAscensionWorkoutPopup);
  const initial=await gp.evaluate(()=>{
   const P=window.SXAscensionPrescription,state=P.read(),w=P.build(state,'Back Squat');
   const d=window.SXGoalIntelligence.nextFromStorage('Back Squat',localStorage,w);
   return {top:w.sets[0].weight,sets:w.sets,tm:w.tm,decision:d?.status,cycle:localStorage.getItem('ascensionx_strength_v1'),history:localStorage.getItem('spartx_db')};
  });
  assert.equal(initial.decision,'readiness-review',JSON.stringify(initial));
  await gp.evaluate(()=>window.spartanxOpenAscensionWorkoutPopup('Back Squat'));
  const review=gp.getByRole('button',{name:'REVIEW ADAPTIVE OPTION',exact:true});
  gp.once('dialog',d=>d.accept());await review.click();
  const previewText=await gp.locator('#sxAscContinuePreview').innerText();
  assert.match(previewText,/Reviewed option selected/);
  await gp.getByRole('button',{name:'USE STANDARD PRESCRIPTION',exact:true}).click();
  assert.doesNotMatch(await gp.locator('#sxAscContinuePreview').innerText(),/Reviewed option selected/);
  gp.once('dialog',d=>d.accept());await review.click();
  await gp.locator('#sxAscContinueLoad').click();
  await gp.waitForFunction(()=>document.querySelector('.screen.active')?.id==='activeWorkout');
  const applied=await gp.evaluate(()=>{
   const e=work.find(x=>x.ascensionLink?.lift==='Back Squat');
   return {link:e?.ascensionLink,sets:e?.sets.filter(x=>x.type==='Working Set'),cycle:localStorage.getItem('ascensionx_strength_v1'),history:localStorage.getItem('spartx_db')};
  });
  assert.equal(applied.link.goalAdaptation.kind,'reviewed-top-increase');
  assert.equal(Number(applied.sets[0].weight),initial.top+5);
  assert.deepEqual(applied.link.plannedSets.slice(1),initial.sets.slice(1));
  assert.equal(applied.link.importedTm,initial.tm);
  assert.equal(applied.cycle,initial.cycle);assert.equal(applied.history,initial.history);
  await gp.evaluate(()=>window.spartanxOpenAscensionWorkoutPopup('Back Squat'));
  assert.equal(await review.count(),0,'Existing active workout must not offer a second adaptation');
  await gp.locator('#sxAscContinueCancel').click();
  await goalContext.close();
  console.log('PASS reviewed goal adaptation, native import, undo and active-draft protection '+device);
  {
  const ac=await browser.newContext({...devices[device],serviceWorkers:'block'});
  await ac.addInitScript(({cycle,history})=>{
   if(localStorage.getItem('ascensionx_strength_v1'))return;
   localStorage.setItem('ascensionx_strength_v1',cycle);
   localStorage.setItem('spartx_db',history);
   localStorage.setItem('sx_intelligence_linked_goals_v1',JSON.stringify({Squat:215}));
  },initial);
  const ap=await ac.newPage();await ap.goto(BASE,{waitUntil:'load'});
  await ap.waitForFunction(()=>!!window.SXGoalIntelligence?.autonomousPrescription&&!!window.spartanxOpenAscensionWorkoutPopup);
  await ap.evaluate(()=>window.spartanxOpenAscensionWorkoutPopup('Back Squat'));
  ap.once('dialog',d=>d.accept());
  await ap.getByRole('button',{name:'ENABLE AUTONOMOUS GOAL PROGRAMMING',exact:true}).click();
  const ready=ap.getByRole('button',{name:'CHECK READINESS',exact:true});
  ap.once('dialog',d=>d.accept());await ready.click();
  assert.match(await ap.locator('#sxAscContinuePreview').innerText(),/Autonomous option selected/);
  await ap.getByRole('button',{name:'USE STANDARD PRESCRIPTION',exact:true}).click();
  assert.doesNotMatch(await ap.locator('#sxAscContinuePreview').innerText(),/Autonomous option selected/);
  ap.once('dialog',d=>d.accept());await ready.click();
  await ap.locator('#sxAscContinueLoad').click();
  await ap.waitForFunction(()=>document.querySelector('.screen.active')?.id==='activeWorkout');
  const autoImported=await ap.evaluate(()=>{
   const e=work.find(x=>x.ascensionLink?.lift==='Back Squat');
   return {link:e?.ascensionLink,sets:e?.sets.filter(x=>x.type==='Working Set'),cycle:localStorage.getItem('ascensionx_strength_v1'),history:localStorage.getItem('spartx_db')};
  });
  assert.equal(autoImported.link.goalAdaptation.kind,'autonomous-top-increase');
  assert.equal(autoImported.link.goalAdaptation.autoApply,true);
  assert.equal(Number(autoImported.sets[0].weight),initial.top+5);
  assert.deepEqual(autoImported.link.plannedSets.slice(1),initial.sets.slice(1));
  assert.equal(autoImported.cycle,initial.cycle);assert.equal(autoImported.history,initial.history);
  await ap.evaluate(()=>window.spartanxOpenAscensionWorkoutPopup('Back Squat'));
  assert.equal(await ready.count(),0);
  await ap.locator('#sxAscContinueCancel').click();await ac.close();
  console.log('PASS autonomous cycle opt-in, readiness, override and native import '+device);
  }


 }finally{await browser.close();}
}
(async()=>{await run(chromium,'Pixel 7');await run(webkit,'iPhone 13');console.log('PASS AscensionX end-to-end mobile browser audit');})()
 .catch(e=>{console.error(e);process.exit(1)});
