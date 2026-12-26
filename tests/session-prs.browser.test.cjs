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
    db.sessions=[{id:1,date:'2026-12-25',exercises:[{name:'Bench Press',sets:[lift(145,2),lift(150,1),lift(130,5),lift(120,6),lift(110,8),lift(100,6)]}]}];
    startSession();
    const accessory=name=>({name,rest:120,notes:'',sets:Array.from({length:4},()=>({...lift(30,10),done:false}))});
    work=[accessory('Seated Cable Row'),accessory('Lat Pulldown'),{name:'Bench Press',rest:120,notes:'',sets:[lift(100,10),lift(110,9),lift(120,8),lift(130,7),lift(145,4),lift(150,3),lift(160,1)]},accessory('Weighted Dip'),accessory('Lateral Raise')];
    renderWork();
   });
   const trophy=page.locator('.sx-live-pr-button');
   assert.equal(await trophy.count(),1);
   await trophy.scrollIntoViewIfNeeded();
   const originalScroll=await page.evaluate(()=>sxActiveWorkoutScrollTop());
   assert(originalScroll>0,'Test opens PB dialog from a scrolled workout');
   await trophy.click();
   const modal=page.locator('#prOverlay');
   assert(await modal.isVisible());
   const entries=await modal.locator('.sx-achievement-value').allTextContents();
   for(const label of ['160 kg × 1','150 kg × 3','145 kg × 4','130 kg × 7','120 kg × 8','110 kg × 9','100 kg × 10','165 kg estimated 1RM'])assert(entries.includes(label),JSON.stringify(entries));
   assert((await modal.textContent()).includes('Previous comparable best: 145 kg × 2'));
   // The real defect: a tall modal had its title/close visually covered by
   // the Active Session header (bounding boxes alone did not catch this).
   const inspect=()=>page.evaluate(()=>{
    const overlay=document.getElementById('prOverlay'),panel=overlay.querySelector('.sx-achievement-modal'),close=document.getElementById('closePr'),title=document.getElementById('prTitle'),details=document.getElementById('prDetails'),header=document.querySelector('body>header');
    const bounds=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}};
    const hit=e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
    const h=header.getBoundingClientRect();
    return {root:overlay.parentElement===document.body,modalOpen:window.SXModalViewport.isOpen(),height:innerHeight,width:innerWidth,panel:bounds(panel),close:bounds(close),title:bounds(title),closeHit:hit(close),titleHit:hit(title),headerCovered:overlay.contains(document.elementFromPoint(h.left+h.width/2,h.top+h.height/2)),navHidden:getComputedStyle(document.getElementById('trackerNav')).display==='none',scroll:details.scrollTop,scrollMax:details.scrollHeight-details.clientHeight,workoutOffset:sxActiveWorkoutScrollTop()};
   });
   const assertModal=g=>{
    assert(g.root&&g.modalOpen&&g.closeHit&&g.titleHit&&g.headerCovered&&g.navHidden,JSON.stringify(g));
    assert(g.panel.top>=0&&g.panel.bottom<=g.height+1&&g.panel.left>=0&&g.panel.right<=g.width+1,JSON.stringify(g));
    assert(g.close.top>=g.panel.top&&g.close.bottom<=g.panel.bottom,JSON.stringify(g));
   };
   const before=await inspect();assertModal(before);assert(before.scrollMax>0);assert.equal(before.scroll,0);
   const details=modal.locator('#prDetails');
   const blocked=await page.evaluate(()=>{const e=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true,composed:true});document.getElementById('activeWorkout').dispatchEvent(e);return e.defaultPrevented});
   assert(blocked,'Underlying workout cannot scroll during PB modal');
   const last=modal.locator('.sx-achievement-entry').last();
   await last.scrollIntoViewIfNeeded();
   const after=await inspect();assertModal(after);assert(after.scroll>0,JSON.stringify(after));
   assert(Math.abs(after.close.top-before.close.top)<=1&&Math.abs(after.title.top-before.title.top)<=1,'Title and close stay pinned while records scroll');
   assert(Math.abs(after.workoutOffset-originalScroll)<=2,'Workout remains at the same scroll point');
   const rect=await last.boundingBox();
   assert(rect&&rect.y>=0&&rect.y+rect.height<=(await page.evaluate(()=>innerHeight))+2);
   await modal.locator('#closePr').click();
   assert(!(await modal.isVisible()));
   assert(await page.evaluate(offset=>!window.SXModalViewport.isOpen()&&Math.abs(sxActiveWorkoutScrollTop()-offset)<=2,originalScroll),'Closing restores workout scroll');
   // Reopen at a smaller phone viewport: header and close must still win
   // hit-testing even after scrolling down a long list.
   const originalViewport=page.viewportSize();await page.setViewportSize({width:320,height:568});
   await trophy.click();const short=await inspect();assertModal(short);assert(short.scrollMax>0&&short.scroll===0,JSON.stringify(short));
   await details.evaluate(el=>{el.scrollTop=el.scrollHeight});
   const shortEnd=await inspect();assertModal(shortEnd);assert(shortEnd.scroll>0&&Math.abs(shortEnd.close.top-short.close.top)<=1,JSON.stringify(shortEnd));
   await modal.locator('#closePr').click();await page.setViewportSize(originalViewport);
   await page.evaluate(()=>{work[2].sets[4].done=false;refreshLiveAchievementBadge(2);});
   await trophy.click();
   assert(!(await modal.locator('.sx-achievement-value').allTextContents()).includes('145 kg × 4'));
   console.log('PASS: independent PBs and prior reps; long modal title/close hit-testing, pinned controls, background scroll lock, restore, compact viewport, unchecked set removal',device);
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
