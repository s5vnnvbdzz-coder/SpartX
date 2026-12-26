'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
(async()=>{
 for(const [type,device] of [[chromium,'Pixel 7'],[webkit,'iPhone 13']]){
  if(process.env.SX_CHROMIUM_ONLY&&type!==chromium)continue;
  const browser=await type.launch({headless:true,...(process.env.SX_CHROMIUM_PATH&&type===chromium?{executablePath:process.env.SX_CHROMIUM_PATH}:{})});
  try{
   const page=await browser.newPage({...devices[device],serviceWorkers:'block'});
   await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'load'});
   await page.waitForFunction(()=>!!window.SpartanXSessionAchievements&&typeof window.openSessionAchievement==='function');
   await page.evaluate(()=>{
    const lift=(weight,reps)=>({type:'Working Set',weight,reps,done:true,rpe:'9'});
    db.sessions=[{id:1,date:'2026-12-25',exercises:[{name:'Bench Press',sets:[lift(145,2),lift(150,1)]}]}];
    startSession();
    work=[{name:'Bench Press',rest:120,notes:'',sets:[lift(145,4),lift(150,3),lift(160,1)]}];
    renderWork();
   });
   const trophy=page.locator('.sx-live-pr-button');
   assert.equal(await trophy.count(),1);
   await trophy.click();
   const modal=page.locator('#prOverlay');
   assert(await modal.isVisible());
   const entries=await modal.locator('.sx-achievement-value').allTextContents();
   for(const label of ['160 kg × 1','150 kg × 3','145 kg × 4','165 kg estimated 1RM'])assert(entries.includes(label),JSON.stringify(entries));
   assert((await modal.textContent()).includes('Previous comparable best: 145 kg × 2'));
   const last=modal.locator('.sx-achievement-entry').last();
   await last.scrollIntoViewIfNeeded();
   const rect=await last.boundingBox();
   assert(rect&&rect.y>=0&&rect.y+rect.height<=(await page.evaluate(()=>innerHeight))+2);
   await modal.locator('#closePr').scrollIntoViewIfNeeded();
   await modal.locator('#closePr').click();
   assert(!(await modal.isVisible()));
   await page.evaluate(()=>{work[0].sets[0].done=false;refreshLiveAchievementBadge(0);});
   await trophy.click();
   assert(!(await modal.locator('.sx-achievement-value').allTextContents()).includes('145 kg × 4'));
   console.log('PASS: independent PBs, prior reps, scrollable dialog, unchecked set removal',device);
   await modal.locator('#closePr').click();
   // Boxing Day: 2 bodyweight and 2 loaded dips must all count and save.
   await page.evaluate(()=>{
    work=[{name:'Weighted Dip',rest:120,notes:'',sets:[
     {type:'Working Set',weight:'',reps:12,rpe:6.5,done:true},
     {type:'Working Set',weight:'',reps:12,rpe:6.5,done:true},
     {type:'Working Set',weight:25,reps:9,rpe:7.5,done:true},
     {type:'Working Set',weight:25,reps:9,rpe:8.5,done:false}
    ]}];renderWork();
   });
   const dip=page.locator('#exerciseList>.exercise-card');
   const toggle=dip.locator('[data-sx-completed-toggle]');
   assert.equal(await toggle.count(),0);
   assert.equal(await page.locator('#liveSets').textContent(),'3');
   await dip.locator('input[type=checkbox]').last().check();
   assert.equal(await toggle.textContent(),'✓ 4/4');
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');
   assert.equal(await page.locator('#liveSets').textContent(),'4');
   await toggle.click();
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   await dip.locator('input[type=checkbox]').first().uncheck();
   assert.equal(await toggle.count(),0);
   await dip.locator('input[type=checkbox]').first().check();
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');
   await page.locator('#endWorkout').click();
   await page.locator('#workoutSaveReview').waitFor({state:'visible'});
   assert.equal(await page.locator('#sxReviewSets').textContent(),'4');
   await page.locator('#sxReviewWorkoutName').fill('Boxing Day dip regression');
   await page.locator('#sxSaveReviewConfirm').click();
   await page.waitForFunction(()=>db.sessions[0]?.name==='Boxing Day dip regression'&&!sessionActive);
   const saved=await page.evaluate(()=>db.sessions[0].exercises.find(e=>e.name==='Weighted Dip').sets.map(s=>[s.weight,s.reps,s.done]));
   assert.deepEqual(saved,[[0,12,true],[0,12,true],[25,9,true],[25,9,true]]);
   console.log('PASS: mixed bodyweight/weighted dip collapse, reopen and saved sets',device);
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
