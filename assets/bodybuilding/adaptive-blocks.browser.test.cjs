'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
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
// New methodology defaults to SBD, with OHP optional. Deliberately deselect
// deadlift here to verify the original optional-lift setup remains supported.
for(const lift of ['Back Squat','Bench Press','Deadlift'])assert(await page.locator('input[name="lift"][value="'+lift+'"]').isChecked());
assert(!(await page.locator('input[name="lift"][value="Overhead Press"]').isChecked()));
await page.locator('input[name="lift"][value="Deadlift"]').uncheck();
for(const [name,value] of [['Back Squat','185'],['Bench Press','160']])await page.locator('input[name="'+name+'"]').fill(value);
await page.locator('#sxBlockSetup button[type=submit]').click();
await page.waitForSelector('[data-action=start]');
const plan=await page.evaluate(()=>window.SXAdaptiveBlocks.active());
assert.equal(plan.weeks,12);assert.equal(plan.methodologyVersion,2);assert.equal(plan.oneRms['Bench Press'],160);assert.equal(plan.oneRms['Back Squat'],185);assert.equal(plan.tms['Bench Press'],145);assert.equal(plan.tms['Back Squat'],165);
assert.deepEqual(plan.lifts.slice().sort(),['Back Squat','Bench Press'].sort());
assert.match(await page.locator('#sxAdaptiveBlockScreen').innerText(),/Accumulation/);
assert.match(await page.locator('#sxAdaptiveBlockScreen').innerText(),/140 kg × 4/);
const prescription=await page.evaluate(()=>{const M=window.SXAdaptiveBlocks,p=M.active();return M.prescribe(p,1,'squat',[]).exercises.find(x=>x.role==='primary').sets.filter(x=>x.type!=='Warm-up');});
assert.equal(prescription[0].weight,140);assert.equal(prescription[0].reps,4);assert.equal(prescription.slice(1).length,4);assert(prescription.slice(1).every(x=>x.weight===120&&x.reps===6));
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
await page.locator('[data-action=start]').click();
await page.waitForSelector('#activeWorkout.active');
assert.match(await page.locator('#activeWorkoutName').innerText(),/AscensionX Periodised.*Squat.*Week 1/);
assert(await page.locator('#exerciseList').innerText().then(x=>x.includes('Back Squat')));
console.log('PASS visible independent 12-week card, original four cards, optional lift setup and native logger handoff');
}finally{await browser.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
