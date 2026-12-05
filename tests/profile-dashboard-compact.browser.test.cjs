'use strict';
/* Real browser regression test for APEX grouped Profile Dashboard.
 * Run from a local server at http://127.0.0.1:4173.
 */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const pageErrors=[];
 page.on('pageerror',error=>pageErrors.push(error.message));
 try{
  await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!document.querySelector('#profile .sx-profile-dashboard-grid')
   &&!!document.querySelector('#trackerNav [data-screen="profile"]'),null,{timeout:20000});
  // Render a temporary, in-memory strength fixture; never write workout records.
  const trend=await page.evaluate(()=>{
   const original=db.sessions;
   const saved=localStorage.getItem('spartx_db');
   try{
    db.sessions=['Back Squat','Bench Press','Deadlift'].map((name,i)=>({date:'2026-11-30T12:00:00Z',exercises:[{name,sets:[{weight:100+i*25,reps:1,done:true,type:'Working Set'}]}]}));
    window.SXApexDashboard.refresh();
    const host=document.getElementById('sxApexTrendPlot');
    return {labels:[...host.querySelectorAll('.sx-apex-trend-key span')].map(x=>x.textContent),paths:host.querySelectorAll('.sx-apex-trend-line').length,dots:host.querySelectorAll('.sx-apex-trend-dot').length,selector:!!document.getElementById('sxApexTrendLift'),storageUnchanged:saved===localStorage.getItem('spartx_db')};
   }finally{db.sessions=original;window.SXApexDashboard.refresh()}
  });
  assert.deepEqual(trend.labels,['Squat','Bench','Deadlift']);
  assert.equal(trend.paths,3);assert.equal(trend.dots,3);
  assert.equal(trend.selector,false);assert.equal(trend.storageUnchanged,true);
  await page.locator('#trackerNav [data-screen="profile"]').click();
  await page.waitForFunction(()=>document.querySelector('#profile').classList.contains('active'));
  const originalIds=['openTrainingStats','openExerciseStats','openMeasures','openWorkoutCalendar'];
  for(const width of [320,375,390,430,768]){
   await page.setViewportSize({width,height:844});
   const m=await page.evaluate(()=>{
    const grid=document.querySelector('#profile .sx-profile-dashboard-grid');
    const buttons=[...grid.querySelectorAll('button')];
    const bounds=el=>{
     const r=el.getBoundingClientRect();
     return {x:r.left,y:r.top,w:r.width,h:r.height,right:r.right,bottom:r.bottom,
      centerX:(r.left+r.right)/2,centerY:(r.top+r.bottom)/2};
    };
    return {
     grid:bounds(grid),
     buttons:buttons.map(button=>{
      const a=bounds(button),icon=bounds(button.querySelector('.sx-profile-dashboard-icon'));
      const label=bounds(button.querySelector('.sx-profile-dashboard-label')),copy=bounds(button.querySelector('.sx-apex-row-copy')),chevron=bounds(button.querySelector('.sx-apex-chevron'));
      return {id:button.id,button:a,icon,label,copy,chevron,description:button.querySelector('.sx-apex-row-copy small')?.textContent.trim(),display:getComputedStyle(button).display,
       direction:getComputedStyle(button).flexDirection,
       textAlign:getComputedStyle(button).textAlign,
       centerGroup:(icon.y+label.bottom)/2,
       title:button.querySelector('.sx-profile-dashboard-label').textContent.trim()};
     }),
     gridColumns:getComputedStyle(grid).gridTemplateColumns,
     overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth
    };
   });
   assert.deepEqual(m.buttons.map(x=>x.id),originalIds,'All four original Dashboard actions remain');
   assert.equal(m.buttons.length,4,'Exactly four Profile Dashboard rows remain');
   for(const [i,item] of m.buttons.entries()){
    assert(item.button.h>=44&&item.button.h<=88,'Compact accessible row: '+JSON.stringify(item));
    assert(item.button.w>=m.grid.w-30,'Full-width row');
    assert.equal(item.direction,'row','Icon, description and chevron are horizontal');
    assert.equal(item.textAlign,'left','Text is left aligned');
    assert(item.description,'Each action has a description');
    assert(item.icon.right<item.copy.x&&item.copy.right<=item.chevron.x+1,'No overlapping row contents: '+JSON.stringify(item));
    assert(Math.abs(item.icon.centerY-item.button.centerY)<3,'Icon vertically centred');
    assert(Math.abs(item.copy.centerY-item.button.centerY)<3,'Text vertically centred');
    assert(Math.abs(item.chevron.centerY-item.button.centerY)<3,'Chevron vertically centred');
    if(i)assert(Math.abs(item.button.y-m.buttons[i-1].button.bottom)<2,'Adjacent grouped rows without gaps');
   }
   assert(m.grid.h<=4*88+8,'Group has no extraneous spacing');
   assert(m.overflow<=2,'No horizontal overflow at '+width+'px: '+JSON.stringify(m));
   if(width===390){
    await page.locator('#profile .sx-profile-dashboard-grid').screenshot({
     path:'profile-dashboard-compact-390.png'
    });
   }
  }
  // Navigation into the existing Statistics action must still work.
  await page.locator('#openTrainingStats').click();
  assert(await page.locator('#trainingStatsOverlay').isVisible(),
   'Statistics tile remains a functional navigation button');
  console.log('PASS: combined SBD chart and compact grouped rows across 5 widths; Statistics navigation remains functional');
  if(pageErrors.length)console.log('Browser warnings:',pageErrors.slice(0,6));
 }catch(error){
  try{await page.screenshot({path:'profile-dashboard-compact-failure.png'})}catch(_){}
  console.error('Browser errors:',pageErrors.slice(-10));
  throw error;
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
