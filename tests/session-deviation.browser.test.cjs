'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
require('../assets/bodybuilding/adaptive-blocks.js');
const M=global.SXAdaptiveBlocks,p=M.create({periodisedVersion:1,methodologyVersion:2,feedbackVersion:1,lifts:M.LIFTS,days:4,oneRms:{'Back Squat':160,'Bench Press':120,'Deadlift':190}});
const ex=M.logger(p,M.prescribe(p,2,'squat'))[0];
const done=s=>({...s,weight:Number(s.weight),reps:Number(s.reps),rpe:7,done:true});
const top=done(ex.sets.find(s=>s.type==='Top Set')),back=done(ex.sets.find(s=>s.type==='Backdown Set'));
const fixture={id:'synthetic-review',name:'Squat',date:new Date(Date.now()-86400000).toISOString(),duration:3600,exercises:[{...ex,sets:[...ex.sets.filter(s=>s.type==='Warm-up').map(done),top,...[140,150,155].map((weight,i)=>({type:'Working Set',weight,reps:1,rpe:i===2?10:9.5,done:true})),back]}]};
const orig=JSON.stringify({version:1,activeId:p.id,programmes:[p]});
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}: {})});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  await page.addInitScript(({orig,fixture})=>{
   if(!localStorage.getItem('sx_adaptive_blocks_v1'))localStorage.setItem('sx_adaptive_blocks_v1',orig);
   if(!localStorage.getItem('spartx_db'))localStorage.setItem('spartx_db',JSON.stringify({sessions:[fixture],plan:[]}));
  },{orig,fixture});
  await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.SXAdaptiveBlockUI&&window.SXSessionDeviation);
  await page.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
  await page.locator('#sxAdaptivePowerliftingCard button.sx-programme-continue').click();
  await page.waitForSelector('#sxAdaptiveBlockScreen.active');
  const review=page.locator('#sxBlockSessionDeviation');
  assert(await review.isVisible());
  await page.locator('#sxBlockSessionDeviation summary').click();
  assert.match(await review.innerText(),/Possible strength assessment/);
  assert.match(await review.innerText(),/2 ordinary sets \+ 3 unplanned singles/);
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:844});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Periodised review fits '+width);
  }
  await page.locator('[data-action=week][data-week="3"]').click();
  assert.match(await review.innerText(),/Week 3 recovery guard/);
  const state=await page.evaluate(()=>({plan:localStorage.getItem('sx_adaptive_blocks_v1'),log:JSON.parse(localStorage.getItem('spartx_db')).sessions[0]}));
  assert.equal(state.plan,orig);assert.deepEqual(state.log,fixture);
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/intelligence/?sxIntegrated=1&tab=intelligence',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('sxPredictiveIntelligence')?.textContent.includes('AscensionX session deviations'));
  await page.locator('#sxPredictiveReviewDetails summary').click();
  assert.match(await page.locator('#sxPredictiveIntelligence').innerText(),/155 kg × 1 @ RPE 10/);
  assert.match(await page.locator('#sxPredictiveIntelligence').innerText(),/Not normal progression evidence/);
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:844});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Intelligence review fits '+width);
  }
  const after=await page.evaluate(()=>({plan:localStorage.getItem('sx_adaptive_blocks_v1'),log:JSON.parse(localStorage.getItem('spartx_db')).sessions[0]}));
  assert.deepEqual(after,state);
  console.log('PASS live browser: shared deviation evidence, next-week guard, responsive layout and saved record integrity.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
