'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
const classic={profile:{max:{'Back Squat':185,'Bench Press':160,Deadlift:215,'Overhead Press':105},tmPct:95,rounding:5,unit:'kg'},cycle:{created:'2026-12-19T12:00:00.000Z',exercises:['Back Squat','Bench Press','Deadlift'],weeks:{'Back Squat':1,'Bench Press':1,Deadlift:1},currentWeek:1,trainingMaxes:{'Back Squat':175,'Bench Press':150,Deadlift:205}},logs:[]};
const cycle531={id:'build555_531',name:'5/3/1 SBD',lift:'Bench Press',exercises:['Back Squat','Bench Press'],created:'2026-12-19T12:00:00.000Z',weeks:12,bbb:false,bbbPct:60,startTM:145,increase:2.5,completedWeeks:[],completedSessions:{'Back Squat':[],'Bench Press':[]},liftSettings:{'Back Squat':{oneRm:185,tm:165,increase:5},'Bench Press':{oneRm:160,tm:145,increase:2.5}}};
await page.addInitScript(({classic,cycle531})=>{localStorage.setItem('spartx_preferences_v1',JSON.stringify({theme:'sx-obsidian-white'}));localStorage.setItem('ascensionx_strength_v1',JSON.stringify(classic));localStorage.setItem('spartanx_531_saved_cycles_v1',JSON.stringify([cycle531]));},{classic,cycle531});
page.on('dialog',d=>d.accept());
await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>window.SXAdaptiveBlockUI&&window.SpartanXStartAdaptiveBlockSession);
await page.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
assert(await page.locator('#sxAscensionPeriodisedSlot #sxAdaptivePowerliftingCard').isVisible());
assert.equal(await page.locator('#sxAdaptivePowerbuildingCard').count(),0);
assert(!(await page.locator('#sxBodybuildingProgrammeCard').isVisible()));
for(const id of ['sx531ProgrammeSlot','sxAscensionProgrammeSlot','sxAestheticProgrammeSlot','sxHybridProgrammeSlot'])assert(await page.locator('#'+id).isVisible());
await page.locator('#sxAdaptivePowerliftingCard button.sx-programme-continue').click();
await page.waitForSelector('#sxAdaptiveBlockScreen.active');
assert(await page.locator('nav button[data-screen=workout]').evaluate(el=>el.classList.contains('active')),'Hub remains selected inside Periodised');
const setup=page.locator('#sxBlockSetup');
assert.equal(await setup.locator('select').count(),0,'No native dropdowns in initial setup');
assert.equal(await setup.locator('[name="training-day"],[name="readiness"],[name^="tech-"],[name^="weak-"]').count(),0);
assert.equal(await setup.locator('input[name=days]:checked').inputValue(),'4');
await setup.locator('label:has(input[name=days][value="5"])').click();
assert.equal(await setup.locator('input[name=days]:checked').inputValue(),'5');
await setup.locator('label:has(input[name=days][value="4"])').click();
const max=setup.locator('input[name="Back Squat"]');
assert.equal(await max.inputValue(),'185');
await max.click();assert.deepEqual(await max.evaluate(el=>[el.selectionStart,el.selectionEnd]),[0,3],'First tap selects existing 1RM');
await page.keyboard.type('185');assert.equal(await max.inputValue(),'185','Typing replaces rather than appends');
for(const width of [320,390,768,1440]){
 await page.setViewportSize({width,height:844});
 const geometry=await setup.evaluate(el=>({overflow:document.documentElement.scrollWidth-innerWidth,rows:[...el.querySelectorAll('.sx-block-lift-row')].map(row=>{const a=row.querySelector('label').getBoundingClientRect(),b=row.querySelector('.sx-block-max').getBoundingClientRect();return {overlap:a.right>b.left+1,difference:Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2),height:b.height};})}));
 assert(geometry.overflow<=2,'Setup has no horizontal overflow at '+width);
 assert(geometry.rows.every(x=>!x.overlap&&x.difference<=2&&x.height>=40),'Compound and 1RM share one aligned row at '+width);
}
await page.screenshot({path:'periodised-setup-desktop.png',fullPage:true});
await page.setViewportSize({width:390,height:844});
await page.screenshot({path:'periodised-setup-mobile.png',fullPage:true});
// New methodology defaults to SBD, with OHP optional. Deliberately deselect
// deadlift here to verify the original optional-lift setup remains supported.
for(const lift of ['Back Squat','Bench Press','Deadlift'])assert(await page.locator('input[name="lift"][value="'+lift+'"]').isChecked());
assert(!(await page.locator('input[name="lift"][value="Overhead Press"]').isChecked()));
assert(await setup.locator('input[name="Overhead Press"]').isDisabled());
await page.locator('input[name="lift"][value="Deadlift"]').uncheck();
assert(await setup.locator('input[name="Deadlift"]').isDisabled());
for(const [name,value] of [['Back Squat','185'],['Bench Press','160']])await page.locator('input[name="'+name+'"]').fill(value);
await page.locator('#sxBlockSetup button[type=submit]').click();
await page.waitForSelector('[data-action=start]');
let plan=await page.evaluate(()=>window.SXAdaptiveBlocks.active());
assert.equal(plan.feedbackVersion,1);assert.deepEqual(plan.trainingDays,[]);assert.equal(plan.lowReadiness,false);
assert.equal(plan.weeks,12);assert.equal(plan.methodologyVersion,2);assert.equal(plan.oneRms['Bench Press'],160);assert.equal(plan.oneRms['Back Squat'],185);assert.equal(plan.tms['Bench Press'],145);assert.equal(plan.tms['Back Squat'],165);
assert.deepEqual(plan.lifts.slice().sort(),['Back Squat','Bench Press'].sort());
assert.match(await page.locator('#sxAdaptiveBlockScreen').innerText(),/Accumulation/);
assert.match(await page.locator('#sxAdaptiveBlockScreen').innerText(),/140 kg × 4/);
assert.match(await page.locator('.sx-block-ex').first().innerText(),/1RM 185 kg · [\d.]+% · RPE 7/);
assert.match(await page.locator('.sx-block-sets').first().innerText(),/140 kg × 4 - 120 kg × 6 - 120 kg × 6/);
assert.equal(await page.locator('.sx-block-capacity-form,.sx-block-exclusions,.sx-block-saved').count(),0);
assert(!/CORE successor evidence|CORE review|Movement restrictions|CREATE ANOTHER PROGRAMME/i.test(await page.locator('#sxAdaptiveBlockScreen').innerText()));
for(const width of [320,390,768,1440]){
 await page.setViewportSize({width,height:844});
 const rows=await page.locator('.sx-block-timeline').evaluate(el=>Array.from(el.querySelectorAll('button')).reduce((r,b)=>{const y=b.getBoundingClientRect().top;r[y]=(r[y]||0)+1;return r;},{}));
 assert.deepEqual(Object.values(rows),[6,6],'Twelve week buttons in two equal rows at '+width);
 assert(await page.locator('.sx-block-sets .sx-block-set').first().evaluate(el=>getComputedStyle(el).whiteSpace==='nowrap'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
}
await page.screenshot({path:'periodised-overview-desktop.png',fullPage:true});
await page.setViewportSize({width:390,height:844});
await page.screenshot({path:'periodised-overview-mobile.png',fullPage:true});
const prescription=await page.evaluate(()=>{const M=window.SXAdaptiveBlocks,p=M.active();return M.prescribe(p,1,'squat',[]).exercises.find(x=>x.role==='primary').sets.filter(x=>x.type!=='Warm-up');});
assert.equal(prescription[0].weight,140);assert.equal(prescription[0].reps,4);assert.equal(prescription.slice(1).length,4);assert(prescription.slice(1).every(x=>x.weight===120&&x.reps===6));
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
// Existing Classic and 5/3/1 state must survive the new setup.
const preserved=await page.evaluate(()=>({classic:JSON.parse(localStorage.getItem('ascensionx_strength_v1')),cycles:JSON.parse(localStorage.getItem('spartanx_531_saved_cycles_v1'))}));
assert.equal(preserved.classic.cycle.created,classic.cycle.created);
assert.deepEqual(preserved.classic.cycle.trainingMaxes,classic.cycle.trainingMaxes);
assert.equal(preserved.cycles[0].id,cycle531.id);
await page.locator('.sx-block-feedback>details>summary').click();
await page.locator('.sx-block-feedback-lift').filter({hasText:'Back Squat'}).locator('summary').click();
await page.locator('.sx-block-feedback-form[data-lift="Back Squat"] input[value="hips-first"]').check();
await page.locator('.sx-block-feedback-form[data-lift="Back Squat"] button[type=submit]').click();
assert.deepEqual(await page.evaluate(()=>window.SXAdaptiveBlocks.active().weakPointChanges[0]),{week:2,lift:'Back Squat',ids:['hips-first']});
assert.match(await page.locator('.sx-block-feedback [role=status]').innerText(),/Week 2/);
// Coach-review import is deliberately review-only by default. It should not
// change the current workout or silently overwrite the existing squat feedback.
await page.locator('#sxBlockTechniqueReview > summary').click();
assert.equal(await page.locator('#sxBlockTechniqueImport input[name=apply]').isChecked(),false);
const review={version:1,source:'external-video-review',observedOn:'2025-01-15',lift:'Bench Press',weightKg:125,reps:1,stickingPoints:['midpoint'],concentricSeconds:1.9,timing:'edited-unverified',visualRpe:[9,9.5],findings:'Stable setup, visible mid-range slowdown.'};
await page.locator('#sxBlockTechniqueJson').fill(JSON.stringify(review));
for(const width of [320,390,768,1440]){
 await page.setViewportSize({width,height:844});
 assert(await page.evaluate(()=>{const el=document.getElementById('sxBlockTechniqueJson'),a=el.getBoundingClientRect(),b=el.closest('.sx-block-feedback').getBoundingClientRect();return a.left>=b.left&&a.right<=b.right+1&&document.documentElement.scrollWidth<=innerWidth+2;}),'Review textarea fits at '+width);
}
await page.setViewportSize({width:390,height:844});
await page.locator('#sxBlockTechniqueImport button[type=submit]').click();
assert.match(await page.locator('#sxBlockTechniqueReview [role=status]').innerText(),/Programme not changed/);
const imported=await page.evaluate(()=>window.SXAdaptiveBlocks.active());
assert.equal(imported.techniqueReviews.length,1);
assert.equal(imported.techniqueReviews[0].appliedFromWeek,null);
assert.deepEqual(imported.weakPointChanges,[{week:2,lift:'Back Squat',ids:['hips-first']}]);

await page.locator('[data-action=back]').click();
await page.waitForSelector('#workout.active');
await page.waitForFunction(()=>document.querySelectorAll('#sxProgrammeStack .sx-hub-continue').length>=3);
await page.waitForFunction(()=>document.querySelectorAll('#sxProgrammeStack .sx-programme-type').length>=5);
async function verifyHubHeaders(){
 for(const width of [320,375,390,430,768,1440]){
  await page.setViewportSize({width,height:844});
  const hub=await page.evaluate(()=>{
   const visible=el=>el.getClientRects().length;
   const rect=el=>el.getBoundingClientRect();
   const center=r=>(r.top+r.bottom)/2;
   const buttons=[...document.querySelectorAll('#sxProgrammeStack .sx-hub-continue')].filter(visible);
   return {overflow:document.documentElement.scrollWidth-innerWidth,buttons:buttons.map(b=>{const c=getComputedStyle(b);return {height:rect(b).height,align:c.textAlign,justify:c.justifyContent,bg:c.backgroundColor,border:c.borderTopColor,radius:c.borderRadius,arrow:getComputedStyle(b,'::after').content};}),headers:[...document.querySelectorAll('#sxProgrammeStack .sx-programme-type')].filter(visible).map(label=>{
    const kicker=label.closest('.sx-programme-kicker'),card=kicker.closest('.sx-programme-card'),info=kicker.querySelector('.sx-po-info'),menu=card.querySelector('.sx-programme-menu-button');
    const c=rect(card),k=rect(kicker),l=rect(label),i=info?rect(info):null,m=menu?rect(menu):null,range=document.createRange();range.selectNodeContents(label);
    return {type:label.textContent,lines:range.getClientRects().length,font:parseFloat(getComputedStyle(label).fontSize),inside:l.left>=c.left&&l.right<=c.right,info:i?{w:i.width,h:i.height,center:Math.abs(center(l)-center(i)),gap:i.left-l.right,right:i.right}:null,menu:m?{left:m.left,top:m.top-c.top,right:c.right-m.right,center:Math.abs(center(l)-center(m)),gap:m.left-(i?i.right:l.right)}:null,activeDot:getComputedStyle(kicker,'::before').content!=='none',active:!card.matches('.sx-programme-empty,.sx-programme-complete')};
   }),badge:document.querySelector('#sxAdaptivePowerliftingCard .sx-programme-tag')};
  });
  assert(hub.overflow<=2,'Hub no horizontal overflow '+width);
  assert(hub.buttons.length>=3,'All three primary programme Continue controls are present');
  assert(hub.buttons.every(b=>JSON.stringify(b)===JSON.stringify(hub.buttons[0])&&b.align==='left'&&b.justify==='space-between'&&b.arrow.includes('→')),'Continue presentation is identical at '+width);
  assert(hub.headers.length>=5);
  for(const h of hub.headers){
   const diagnostic=width+'px '+JSON.stringify(h);
   assert(h.lines===1&&h.font>=9&&h.inside&&h.activeDot===h.active,'Readable category on one row '+diagnostic);
   if(h.info)assert(h.info.w>=26&&h.info.h>=24&&h.info.center<=2&&h.info.gap>=1,'Aligned information target '+diagnostic);
   if(h.menu)assert(Math.abs(h.menu.top-h.menu.right)<=1&&h.menu.top>=0&&h.menu.right>=0&&h.menu.center<=3&&h.menu.gap>=3,'Aligned and separated corner menu '+diagnostic);
  }
  assert.equal(hub.badge,null,'No redundant Periodised active badge');
  if(width===390||width===1440)await page.screenshot({path:'periodised-hub-'+(width===390?'mobile':'desktop')+'.png',fullPage:true});
 }
}
await verifyHubHeaders();
await page.setViewportSize({width:390,height:844});
const menuStyles=[];
for(const [trigger,popover,name] of [['#sx531QuickMenu','#sx531QuickOptions','531'],['#sxAscensionOptions','#sxAscensionOptionsMenu','classic'],['#sxAdaptivePowerliftingCard [data-block-menu]','#sxBlockOptions','periodised']]){
 await page.locator(trigger).click();
 assert(await page.locator(popover).isVisible(),'Opened '+name);
 assert.equal(await page.locator('#sxProgrammeStack .sx-programme-options:not([hidden])').count(),1,'Only one menu is open');
 const result=await page.locator(popover).evaluate(el=>{const r=el.getBoundingClientRect();return {inside:r.left>=0&&r.right<=innerWidth,styles:[...el.querySelectorAll('button')].map(b=>{const c=getComputedStyle(b);return [c.fontFamily,c.fontSize,c.fontWeight,c.textTransform,c.lineHeight,c.letterSpacing,c.textAlign,c.backgroundColor,c.borderRadius,c.minHeight];})};});
 assert(result.inside,'Menu stays inside phone viewport '+name);
 menuStyles.push(...result.styles);
 await page.screenshot({path:'periodised-hub-menu-'+name+'.png',fullPage:true});
}
assert(menuStyles.every(s=>JSON.stringify(s)===JSON.stringify(menuStyles[0])),'All menu items share identical typography and geometry');
assert.deepEqual(await page.locator('#sxBlockOptions button').allTextContents(),['View cycle','Manage programme'],'Only View cycle and Manage programme for a current single cycle');
assert.equal(await page.locator('#sxBlockOptions [data-block-delete]').count(),0);
const planBeforeView=await page.evaluate(()=>JSON.stringify(window.SXAdaptiveBlocks.active()));
await page.locator('#sxBlockOptions [data-block-view]').click();
await page.waitForSelector('#sxAdaptiveBlockScreen.active');
assert(await page.locator('.sx-block-timeline').isVisible());
assert.equal(await page.evaluate(()=>JSON.stringify(window.SXAdaptiveBlocks.active())),planBeforeView,'View cycle never modifies the programme');
assert(!(await page.locator('#activeWorkout').evaluate(el=>el.classList.contains('active'))),'View does not start a workout');
await page.locator('[data-action=back]').click();
await page.waitForSelector('#workout.active');
await page.locator('#sxAdaptivePowerliftingCard [data-block-menu]').click();
await page.keyboard.press('Escape');assert(await page.locator('#sxBlockOptions').isHidden());
await page.locator('#sxAdaptivePowerliftingCard [data-block-menu]').click();
await page.locator('#sxBlockOptions [data-block-manage]').click();
await page.waitForSelector('#sxBlockSetup');
assert.equal(await page.locator('#sxBlockSetup').getAttribute('data-edit-id'),plan.id);
assert.equal(await page.locator('#sxBlockSetup button[type=submit]').innerText(),'Save');
assert(await page.locator('#sxBlockSetup [data-action=delete]').isVisible());
assert.equal(await page.locator('.sx-block-saved,.sx-block-cleanup').count(),0);
const geometry=await page.locator('.sx-block-editor-actions').evaluate(el=>[...el.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return {top:r.top,width:r.width,height:r.height}}));
assert.deepEqual(geometry[0],geometry[1]);
await page.screenshot({path:'periodised-edit-mobile.png',fullPage:true});
await page.locator('input[name="Bench Press"]').fill('165');
await page.locator('#sxBlockSetup button[type=submit]').click();
await page.waitForSelector('[data-action=start]');
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.active().oneRms['Bench Press']),165);
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.periodisedPlans(window.SXAdaptiveBlocks.read()).length),1);
await page.locator('[data-action=edit]').click();
await page.locator('input[name="Bench Press"]').fill('160');
await page.locator('#sxBlockSetup button[type=submit]').click();
await page.waitForSelector('[data-action=start]');
await page.locator('[data-action=edit]').click();
await page.locator('input[name="Bench Press"]').fill('180');
await page.locator('[data-action=back]').click();
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.active().oneRms['Bench Press']),160);
// Prior duplicates can be deliberately removed from a separate screen, not from the editor.
await page.evaluate(()=>{const M=window.SXAdaptiveBlocks,s=M.read();s.programmes.push({...M.active(s),id:'old-duplicate'});M.save(s);});
await page.locator('[data-action=back]').click();
await page.waitForSelector('#workout.active');
await page.locator('#sxAdaptivePowerliftingCard [data-block-menu]').click();
await page.locator('#sxBlockOptions [data-block-cleanup]').click();
assert.equal(await page.locator('.sx-block-old-row').count(),2);
assert(await page.locator('[data-action=activate][data-id="old-duplicate"]').isDisabled());
await page.locator('[data-action=delete][data-id="old-duplicate"]').click();
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.periodisedPlans(window.SXAdaptiveBlocks.read()).length),1);
await page.locator('[data-action=edit]').click();
await page.locator('#sxBlockSetup [data-action=delete]').click();
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.periodisedPlans(window.SXAdaptiveBlocks.read()).length),0);
await page.waitForSelector('#sxBlockSetup');
assert.equal(await page.locator('#sxBlockSetup button[type=submit]').innerText(),'Create programme');
await page.locator('input[name="lift"][value="Deadlift"]').uncheck();
for(const [name,value] of [['Back Squat','185'],['Bench Press','160']])await page.locator('input[name="'+name+'"]').fill(value);
await page.locator('#sxBlockSetup button[type=submit]').click();
await page.waitForSelector('[data-action=start]');
const fresh=await page.evaluate(()=>window.SXAdaptiveBlocks.active());assert.notEqual(fresh.id,plan.id);plan=fresh;
await page.waitForSelector('[data-action=start]');
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.active().id),plan.id);
await page.locator('[data-action=start]').click();
await page.waitForSelector('#activeWorkout.active');
assert.match(await page.locator('#activeWorkoutName').innerText(),/AscensionX Periodised.*Squat.*Week 1/);
assert(await page.locator('#exerciseList').innerText().then(x=>x.includes('Back Squat')));
assert(await page.evaluate(()=>window.SpartanXAdaptiveBlockDrafts().some(x=>x.programmeId===window.SXAdaptiveBlocks.active().id)));
await page.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
await page.waitForSelector('#workout.active');
await page.locator('#sxAdaptivePowerliftingCard [data-block-menu]').click();
assert.equal(await page.locator('#sxBlockOptions [data-block-delete]').count(),0,'No duplicate Delete action in the Hub');
let draftNotice='';page.once('dialog',d=>{draftNotice=d.message();});
await page.locator('#sxBlockOptions [data-block-manage]').click();
assert.match(draftNotice,/Finish or discard the active workout before editing/);
assert(await page.locator('#workout').evaluate(el=>el.classList.contains('active')));
assert(await page.evaluate(()=>{const M=window.SXAdaptiveBlocks,p=M.active();try{M.deleteCycle(M.read(),p.id,window.SpartanXAdaptiveBlockDrafts());return false;}catch(e){return /draft|active workout/i.test(e.message);}}),'Engine still rejects deleting a cycle with an active workout draft');
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.active().id),plan.id);
console.log('PASS consistent layout, 6×2 week grid, clean preview, one cycle, edit/delete, duplicate cleanup and draft protection');
// Save the actual native workout with the primary completed and every
// accessory unchecked. The logger naturally drops those skipped exercises.
await page.evaluate(()=>window.spartanxNavigateScreen('activeWorkout',{instant:true}));
await page.waitForSelector('#activeWorkout.active');
const primaryCard=page.locator('#exerciseList .exercise-card').filter({has:page.getByRole('button',{name:'View statistics for Back Squat',exact:true})});
assert.equal(await primaryCard.count(),1);
const boxes=primaryCard.locator('input.done');
const plannedCount=await boxes.count();
assert(plannedCount>=5);
for(let i=0;i<plannedCount;i++)await boxes.nth(i).check();
assert(await page.locator('#exerciseList .exercise-card').count()>1);
assert.equal(await page.locator('#exerciseList .exercise-card').filter({hasNot:page.getByRole('button',{name:'View statistics for Back Squat',exact:true})}).locator('input.done:checked').count(),0);
await page.locator('#finishWorkoutBottom').click();
await page.waitForSelector('#workoutSaveReview.active');
await page.locator('#sxSaveReviewConfirm').click();
await page.waitForFunction(()=>window.SpartanXAdaptiveBlockHistory().some(s=>s.exercises.some(e=>e.programmeLink?.programmeId===window.SXAdaptiveBlocks.active().id)));
const savedProgress=await page.evaluate(()=>{
 const M=window.SXAdaptiveBlocks,p=M.active(),history=window.SpartanXAdaptiveBlockHistory();
 const s=history.find(s=>s.exercises.some(e=>e.programmeLink?.programmeId===p.id));
 const g=M.progress(p,history);
 return {completed:g.completed,next:g.next.day.id,week:g.next.week,exercises:s.exercises.map(e=>e.name),id:p.id,expected:s.exercises[0].programmeLink.expected.length};
});
assert.equal(savedProgress.completed,1);assert.equal(savedProgress.next,'bench');assert.equal(savedProgress.week,1);
assert.deepEqual(savedProgress.exercises,['Back Squat']);assert(savedProgress.expected>1);
assert.equal(savedProgress.id,plan.id);
await page.reload({waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>window.SXAdaptiveBlockUI&&window.SpartanXAdaptiveBlockHistory);
await page.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
await page.waitForFunction(()=>document.querySelector('#sxAdaptivePowerliftingCard')?.textContent.includes('Next: Bench Press'));
await page.locator('#sxAdaptivePowerliftingCard button.sx-programme-continue').click();
await page.waitForSelector('#sxAdaptiveBlockScreen.active');
assert.match(await page.locator('.sx-block-next').innerText(),/Bench Press/);
assert.match(await page.locator('.sx-block-summary-meta').innerText(),/1 \/ /);
await page.locator('[data-action=start]').click();
await page.waitForSelector('#activeWorkout.active');
assert.match(await page.locator('#activeWorkoutName').innerText(),/AscensionX Periodised.*Bench Press.*Week 1/);
console.log('PASS skipped assistance native save, persisted progression, Hub Continue and next bench import');


// Build 564: native assessment control is offered only after a logged single,
// does not collapse the card prematurely, and persists an unchecked attempt.
const assessPage=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
assessPage.on('dialog',d=>d.accept());
await assessPage.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
await assessPage.waitForFunction(()=>window.SXAdaptiveBlockUI&&window.SpartanXAdaptiveBlockHistory);
await assessPage.evaluate(()=>{
 const M=window.SXAdaptiveBlocks;
 const p=M.create({periodisedVersion:1,methodologyVersion:2,lifts:['Bench Press'],days:3,experience:'advanced',oneRms:{'Bench Press':160}});
 const sessions=[];
 for(let w=1;w<=11;w++){
  const prescribed=M.prescribeWeek(p,w,[]);
  for(const day of prescribed.sessions){
   const exercises=M.logger(p,day);
   for(const e of exercises)for(const z of e.sets){z.done=true;z.rpe=7;if(z.weight==='')z.weight='20';}
   sessions.push({id:'assessment-fixture-'+w+'-'+day.id,date:new Date(Date.UTC(2026,0,w)).toISOString(),name:day.name,exercises});
  }
 }
 M.save({version:1,activeId:p.id,programmes:[p]});
 const db=JSON.parse(localStorage.getItem('spartx_db')||'{}');db.sessions=sessions;localStorage.setItem('spartx_db',JSON.stringify(db));
});
await assessPage.reload({waitUntil:'domcontentloaded'});
await assessPage.waitForFunction(()=>window.SXAdaptiveBlockUI&&window.SpartanXAdaptiveBlockHistory);
await assessPage.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
await assessPage.locator('#sxAdaptivePowerliftingCard button.sx-programme-continue').click();
await assessPage.waitForSelector('#sxAdaptiveBlockScreen.active');
assert.match(await assessPage.locator('.sx-block-summary-head').innerText(),/Week 12/);
assert.match(await assessPage.locator('.sx-block-preview').innerText(),/Opening single/);
await assessPage.locator('[data-action=start]').click();
await assessPage.waitForSelector('#activeWorkout.active');
const assessment=assessPage.locator('.sx-assessment-panel');
assert(await assessment.isVisible());
assert.equal(await assessment.getByRole('button',{name:/^Add /}).count(),0);
const assessmentRows=assessPage.locator('#exerciseList .exercise-card').first().locator('.set-entry');
const openingIndex=(await assessmentRows.count())-1;
for(let j=0;j<openingIndex;j++)await assessmentRows.nth(j).locator('input.done').check();
await assessPage.evaluate(j=>window.setVal(0,j,2,'6.5'),openingIndex);
await assessmentRows.nth(openingIndex).locator('input.done').check();
const nextAttempt=assessment.getByRole('button',{name:/^Add .* kg × 1$/});
assert(await nextAttempt.isVisible(),'Completed opener and RPE must reveal optional next attempt');
await nextAttempt.click();
assert.equal(await assessmentRows.count(),openingIndex+2);
assert.equal(await assessmentRows.last().locator('input.done').isChecked(),false);
assert.equal(await assessment.getByRole('button',{name:/^Add /}).count(),0);
await assessPage.reload({waitUntil:'domcontentloaded'});
await assessPage.waitForFunction(()=>window.SXAdaptiveBlockUI&&window.SpartanXAdaptiveBlockHistory);
await assessPage.evaluate(()=>window.spartanxNavigateScreen('activeWorkout',{instant:true}));
await assessPage.waitForSelector('.sx-assessment-panel');
assert.equal(await assessmentRows.count(),openingIndex+2);
assert.equal(await assessmentRows.last().locator('input.done').isChecked(),false);
await assessPage.evaluate(j=>window.setVal(0,j,2,'9'),openingIndex+1);
await assessmentRows.last().locator('input.done').check();
assert.equal(await assessment.getByRole('button',{name:/^Add /}).count(),0);
await assessPage.close();
console.log('PASS adaptive assessment native logger, unchecked attempt and draft restoration');

// Periodised support day: actual logger, real replacement picker, draft round trip.
{
const supportPage=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
supportPage.on('dialog',d=>d.accept());
await supportPage.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
await supportPage.waitForFunction(()=>window.SXAdaptiveBlocks&&window.SpartanXStartAdaptiveBlockSession);
await supportPage.evaluate(()=>{
 const M=window.SXAdaptiveBlocks,p=M.create({periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,lifts:M.LIFTS,days:4,oneRms:{'Back Squat':185,'Bench Press':160,Deadlift:215}});
 const sessions=M.prescribeWeek(p,1).sessions.filter(d=>d.exercises.some(e=>e.role==='primary')).map((d,i)=>{
  const exercises=M.logger(p,d).filter(e=>e.programmeLink.role==='primary');
  for(const e of exercises)for(const set of e.sets){set.done=true;set.rpe=e.programmeLink.targetRpe;}
  return {id:'support-seed-'+i,date:new Date(Date.now()-(4-i)*86400000).toISOString(),name:d.name,exercises};
 });
 M.save({version:1,activeId:p.id,programmes:[p]});
 const db=JSON.parse(localStorage.getItem('spartx_db')||'{}');db.sessions=sessions;localStorage.setItem('spartx_db',JSON.stringify(db));
});
await supportPage.reload({waitUntil:'domcontentloaded'});
await supportPage.waitForFunction(()=>window.SXAdaptiveBlocks&&window.SpartanXStartAdaptiveBlockSession);
await supportPage.evaluate(()=>{const M=SXAdaptiveBlocks,p=M.active(),next=M.progress(p,SpartanXAdaptiveBlockHistory()).next;return SpartanXStartAdaptiveBlockSession(p.id,next.week,next.day.id);});
await supportPage.waitForSelector('#activeWorkout.active');
const pauseCard=supportPage.locator('#exerciseList .exercise-card').filter({has:supportPage.getByRole('button',{name:'View statistics for Pause Squat',exact:true})});
assert.equal(await pauseCard.count(),1);
const draft=()=>supportPage.evaluate(()=>JSON.parse(localStorage.getItem('spartx_draft_v1')).work);
let rows=await draft(),idx=rows.findIndex(e=>e.name==='Pause Squat'),oldLoad=rows[idx].sets[1].weight;
await supportPage.evaluate(i=>{window.setVal(i,0,0,'110');window.setVal(i,0,1,'4');window.setVal(i,0,2,'7.5');},idx);
await pauseCard.locator('input.done').first().check();
await pauseCard.locator('.sx-set-guidance-arrow[aria-label="Secondary effort above target"]').waitFor();
rows=await draft();assert.equal(rows[idx].sets[1].weight,oldLoad);
const oldIndex=rows.findIndex(e=>e.programmeLink.role==='assistance');
await supportPage.evaluate(i=>window.replaceExercise(i),oldIndex);
await supportPage.waitForFunction(()=>document.querySelector('#libraryList')?.closest('.screen')?.classList.contains('active'));
await supportPage.evaluate(()=>window.pickExercise('Machine Preacher Curl'));
await supportPage.waitForSelector('#activeWorkout.active');
rows=await draft();
const fresh=rows[oldIndex];assert.equal(fresh.name,'Machine Preacher Curl');assert.equal(fresh.programmeLink.role,'assistance');assert.equal(fresh.programmeLink.repsMin,10);assert.equal(fresh.programmeLink.repsMax,15);assert.equal(fresh.programmeLink.targetRpe,7);assert(fresh.sets.every(s=>!s.done&&s.reps==='10'&&s.rpe===''));
await supportPage.reload({waitUntil:'domcontentloaded'});
await supportPage.waitForFunction(()=>window.SXAdaptiveBlocks&&window.SpartanXAdaptiveBlockDrafts);
rows=await draft();assert.equal(rows[oldIndex].programmeLink.targetRpe,7);assert.equal(Number(rows[idx].sets[0].weight),110);assert.equal(Number(rows[idx].sets[0].reps),4);assert.equal(Number(rows[idx].sets[0].rpe),7.5);assert.equal(rows[idx].sets[0].done,true);
await supportPage.close();
console.log('PASS real Periodised support, excessive effort guidance, no automatic load increase, new substitution targets and draft reload');
}

}finally{await browser.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
