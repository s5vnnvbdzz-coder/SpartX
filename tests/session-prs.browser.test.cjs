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
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
