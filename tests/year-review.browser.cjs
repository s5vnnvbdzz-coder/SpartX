'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{
 for(const [name,engine] of [['Chromium',chromium],['WebKit',webkit]]){
  const browser=await engine.launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
   const year=new Date().getFullYear();
   const sessions=[{id:1,date:(year-1)+'-12-20T12:00:00',duration:3600,name:'Prior',exercises:[{name:'Bench Press',sets:[{weight:100,reps:5,done:true,type:'Working Set'}]}]},
    {id:2,date:year+'-01-01T00:00:00',duration:1800,name:'Current',exercises:[{name:'Bench Press',sets:[{weight:105,reps:5,done:true,type:'Working Set'}]}]}];
   await page.addInitScript(s=>{localStorage.setItem('spartx_db',JSON.stringify({sessions:s,plan:[]}));localStorage.setItem('spartx_preferences_v1',JSON.stringify({theme:'spartan-red',weight:'kg'}));},sessions);
   await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.SXYearReview&&window.spartanxNavigateScreen);
   const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('spartx_db')).sessions);
   await page.locator('#home [data-open-year-review]').click();
   await page.waitForSelector('#sxYearReview.active');
   assert.match(await page.locator('#sxYearReviewTitle').textContent(),new RegExp(String(year)));
   assert.equal(await page.locator('#sxYearReviewWorkouts').textContent(),'1');
   assert.equal(await page.locator('#sxYearReviewPRs').textContent(),'1');
   assert.match(await page.locator('#sxYearReviewVolume').textContent(),/525/);
   assert.equal(await page.locator('#sxYearReviewReps').textContent(),'5');
   assert.equal(await page.locator('#sxYearReviewTime').textContent(),'0h 30m');
   assert.equal(await page.locator('#sxYearReviewFavourite').textContent(),'Bench Press');
   for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no horizontal overflow at '+width);
    assert(await page.locator('.sx-yr-grid .sx-yr-cell').count()===6);
   }
   await page.setViewportSize({width:390,height:844});
   await page.selectOption('#sxYearReviewYear',String(year-1));
   assert.equal(await page.locator('#sxYearReviewPRs').textContent(),'0');
   assert.match(await page.locator('#sxYearReviewVolume').textContent(),/500/);
   await page.locator('#sxYearReviewBack').click();
   assert(await page.locator('#home.active').isVisible());
   await page.evaluate(()=>window.spartanxNavigateScreen('profile',{instant:true}));
   await page.locator('#profile [data-open-year-review]').click();
   await page.waitForSelector('#sxYearReview.active');
   assert.equal(await page.locator('#sxYearReviewYear').inputValue(),String(year));
   await page.locator('#sxYearReviewBack').click();
   assert(await page.locator('#profile.active').isVisible());
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('spartx_db')).sessions),before);
   console.log(name+' Year Review navigation, year selection, PRs, data safety and viewport passed');
  }finally{await browser.close();}
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
