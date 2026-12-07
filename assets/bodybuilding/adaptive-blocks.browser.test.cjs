'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
const page=await browser.newPage({viewport:{width:390,height:844}});
page.on('dialog',d=>d.accept());
await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>window.SXAdaptiveBlocks&&window.SpartanXStartAdaptiveBlockSession);
await page.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
assert.equal(await page.locator('#sxAdaptivePowerliftingCard').count(),0);
assert.equal(await page.locator('#sxAdaptivePowerbuildingCard').count(),0);
assert.equal(await page.locator('#sxAdaptiveBlockScreen').count(),0);
assert(!(await page.locator('#sxBodybuildingProgrammeCard').isVisible()));
// In a separate test-only browser, enable the release gate to keep the
// existing development smoke test running. No production toggle is exposed.
const dev=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
dev.on('dialog',d=>d.accept());
await dev.route(/\/adaptive-blocks-ui\.js(?:\?.*)?$/,async route=>{
 const response=await route.fetch();const source=await response.text();
 assert(source.includes('const CORE_PROGRAMMES_RELEASED=false;'));
 await route.fulfill({response,body:source.replace('const CORE_PROGRAMMES_RELEASED=false;','const CORE_PROGRAMMES_RELEASED=true;')});
});
await dev.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
await dev.waitForFunction(()=>window.SXAdaptiveBlockUI&&window.SpartanXStartAdaptiveBlockSession);
await dev.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
assert(await dev.locator('#sxAdaptivePowerliftingCard').isVisible());
assert(await dev.locator('#sxAdaptivePowerbuildingCard').isVisible());
await dev.locator('#sxAdaptivePowerliftingCard button').click();
await dev.waitForSelector('#sxAdaptiveBlockScreen.active');
for(const [name,value] of [['Back Squat','175'],['Bench Press','155'],['Deadlift','200']])await dev.locator('input[name="'+name+'"]').fill(value);
await dev.locator('#sxBlockSetup button[type=submit]').click();
await dev.waitForSelector('[data-action=start]');
assert.match(await dev.locator('#sxAdaptiveBlockScreen').innerText(),/112\.5 kg/);
assert(await dev.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
await dev.locator('[data-action=start]').click();
await dev.waitForSelector('#activeWorkout.active');
assert.match(await dev.locator('#activeWorkoutName').innerText(),/Powerlifting.*Bench.*Week 1/);
assert(await dev.locator('#exerciseList').innerText().then(x=>x.includes('Bench Press')));
console.log('PASS mobile programme setup and native logger handoff');
}finally{await browser.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
