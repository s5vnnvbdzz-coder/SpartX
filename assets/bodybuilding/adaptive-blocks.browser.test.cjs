'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
const classic={profile:{max:{'Back Squat':185,'Bench Press':160,Deadlift:215,'Overhead Press':105},tmPct:95,rounding:5,unit:'kg'},cycle:{created:'2026-12-19T12:00:00.000Z',exercises:['Back Squat','Bench Press','Deadlift'],weeks:{'Back Squat':1,'Bench Press':1,Deadlift:1},currentWeek:1,trainingMaxes:{'Back Squat':175,'Bench Press':150,Deadlift:205}},logs:[]};
const cycle531={id:'build555_531',name:'5/3/1 SBD',lift:'Bench Press',exercises:['Back Squat','Bench Press'],created:'2026-12-19T12:00:00.000Z',weeks:12,bbb:false,bbbPct:60,startTM:145,increase:2.5,completedWeeks:[],completedSessions:{'Back Squat':[],'Bench Press':[]},liftSettings:{'Back Squat':{oneRm:185,tm:165,increase:5},'Bench Press':{oneRm:160,tm:145,increase:2.5}}};
await page.addInitScript(({classic,cycle531})=>{localStorage.setItem('ascensionx_strength_v1',JSON.stringify(classic));localStorage.setItem('spartanx_531_saved_cycles_v1',JSON.stringify([cycle531]));},{classic,cycle531});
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
await page.setViewportSize({width:390,height:844});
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
const plan=await page.evaluate(()=>window.SXAdaptiveBlocks.active());
assert.equal(plan.feedbackVersion,1);assert.deepEqual(plan.trainingDays,[]);assert.equal(plan.lowReadiness,false);
assert.equal(plan.weeks,12);assert.equal(plan.methodologyVersion,2);assert.equal(plan.oneRms['Bench Press'],160);assert.equal(plan.oneRms['Back Squat'],185);assert.equal(plan.tms['Bench Press'],145);assert.equal(plan.tms['Back Squat'],165);
assert.deepEqual(plan.lifts.slice().sort(),['Back Squat','Bench Press'].sort());
assert.match(await page.locator('#sxAdaptiveBlockScreen').innerText(),/Accumulation/);
assert.match(await page.locator('#sxAdaptiveBlockScreen').innerText(),/140 kg × 4/);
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
await page.locator('[data-action=back]').click();
await page.waitForSelector('#workout.active');
await page.waitForFunction(()=>document.querySelectorAll('#sxProgrammeStack .sx-hub-continue').length>=3);
for(const width of [320,390,768,1440]){
 await page.setViewportSize({width,height:844});
 const hub=await page.evaluate(()=>{
  const buttons=[...document.querySelectorAll('#sxProgrammeStack .sx-hub-continue')].filter(el=>el.getClientRects().length);
  return {buttons:buttons.map(b=>{const c=getComputedStyle(b);return {height:b.getBoundingClientRect().height,align:c.textAlign,justify:c.justifyContent,bg:c.backgroundColor,border:c.borderTopColor,radius:c.borderRadius,arrow:getComputedStyle(b,'::after').content};}),menus:[...document.querySelectorAll('#sxProgrammeStack .sx-programme-menu-button')].filter(el=>el.getClientRects().length).map(b=>{const c=b.closest('.sx-programme-card').getBoundingClientRect(),r=b.getBoundingClientRect();return {top:r.top-c.top,right:c.right-r.right};}),badge:document.querySelector('#sxAdaptivePowerliftingCard .sx-programme-tag')};
 });
 assert(hub.buttons.length>=3,'All three primary programme Continue controls are present');
 assert(hub.buttons.every(b=>JSON.stringify(b)===JSON.stringify(hub.buttons[0])&&b.align==='left'&&b.justify==='space-between'&&b.arrow.includes('→')),'Continue presentation is identical at '+width);
 assert(hub.menus.length>=3&&hub.menus.every(m=>Math.abs(m.top-m.right)<=1&&m.top>=0&&m.right>=0),'Equal top/right overflow menu insets at '+width);
 assert.equal(hub.badge,null,'No redundant Periodised active badge');
}
await page.setViewportSize({width:390,height:844});
await page.locator('#sxAdaptivePowerliftingCard [data-block-menu]').click();
assert(await page.locator('#sxBlockOptions').isVisible());
await page.keyboard.press('Escape');assert(await page.locator('#sxBlockOptions').isHidden());
await page.locator('#sxAdaptivePowerliftingCard [data-block-menu]').click();
await page.locator('#sxBlockOptions [data-block-manage]').click();
await page.waitForSelector('#sxBlockSetup');
assert(await page.locator('.sx-block-saved button').isVisible());
await page.locator('.sx-block-saved button').click();
await page.waitForSelector('[data-action=start]');
assert.equal(await page.evaluate(()=>window.SXAdaptiveBlocks.active().id),plan.id);
await page.locator('[data-action=start]').click();
await page.waitForSelector('#activeWorkout.active');
assert.match(await page.locator('#activeWorkoutName').innerText(),/AscensionX Periodised.*Squat.*Week 1/);
assert(await page.locator('#exerciseList').innerText().then(x=>x.includes('Back Squat')));
console.log('PASS visible independent 12-week card, original four cards, optional lift setup and native logger handoff');
}finally{await browser.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
