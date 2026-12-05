'use strict';
/* Real browser regression test for smaller, centred 2×2 Profile Dashboard.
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
  assert.equal(await page.locator('#profile .sx-profile-dashboard-grid .sx-apex-row-copy').count(),0,'No grouped list wrappers in Dashboard');
  assert.equal(await page.locator('#profile #sxApexTrendPlot').count(),1);
  assert.equal(await page.locator('#profile').evaluate(root=>['.sx-profile-dashboard-grid','#sxApexProfileStrength','#sxApexAchievements','#sxProfileHistory'].map(sel=>Array.from(root.children).indexOf(root.querySelector(sel))).every((n,i,arr)=>n>=0&&(i===0||n>arr[i-1]))),true,'Dashboard, strength, achievements, then history');
  assert.equal(await page.locator('#workout #sx531Empty .sx-programme-title').textContent(),'5/3/1 SBD');
  assert.equal(await page.locator('#workout #sxAscensionEmpty.sx-apex-programme, #workout #sx531Empty.sx-apex-programme').count(),2);
  assert.equal(await page.locator('#home #sxApexTrendPlot').count(),0);
  assert.equal(await page.locator('#profile #liftRanks').count(),1);
  assert.equal(await page.locator('#profile #profileBadgeGrid').count(),1);
  assert.equal(await page.locator('#sxApexCompoundRanks').evaluate(el=>el.open),false);
  assert.equal(await page.locator('#badgeCollection').evaluate(el=>el.open),false);
  await page.locator('#sxApexCompoundRanks > summary').click();assert.equal(await page.locator('#sxApexCompoundRanks').evaluate(el=>el.open),true);
  await page.locator('#sxApexCompoundRanks > summary').click();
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
      const label=bounds(button.querySelector('.sx-profile-dashboard-label'));
      return {id:button.id,button:a,icon,label,display:getComputedStyle(button).display,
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
   assert.equal(m.buttons.length,4,'Exactly four Profile Dashboard tiles remain');
   assert(Math.abs(m.buttons[0].button.y-m.buttons[1].button.y)<2,
    'Statistics and Exercises remain the top grid row: '+JSON.stringify(m));
   assert(Math.abs(m.buttons[2].button.y-m.buttons[3].button.y)<2,
    'Measures and Calendar remain the second grid row: '+JSON.stringify(m));
   assert(m.buttons[2].button.y>m.buttons[0].button.bottom,
    'Rows must be distinct: '+JSON.stringify(m));
   assert(m.buttons[0].button.right<m.buttons[1].button.x,
    'Two columns should not overlap: '+JSON.stringify(m));
   assert(m.buttons[2].button.right<m.buttons[3].button.x,
    'Second row remains two-column: '+JSON.stringify(m));
   assert(m.grid.h<196,'Grid must shrink compared with the original >216px: '+JSON.stringify(m));
   for(const item of m.buttons){
    assert(item.button.h>=65&&item.button.h<=93,
     'Compact but easy-to-tap buttons: '+JSON.stringify(item));
    assert.equal(item.direction,'column','Icon and title must stack vertically');
    assert.equal(item.textAlign,'center','Tile contents must be centred');
    assert(Math.abs(item.icon.centerX-item.button.centerX)<3,
     'Icon is horizontally centred: '+JSON.stringify(item));
    assert(Math.abs(item.label.centerX-item.button.centerX)<3,
     'Title is horizontally centred: '+JSON.stringify(item));
    assert(item.icon.bottom<=item.label.y,
     'Icon is above title and does not overlap: '+JSON.stringify(item));
    assert(Math.abs(item.centerGroup-item.button.centerY)<11,
     'Combined icon and title are vertically centred: '+JSON.stringify(item));
   }
   assert(m.overflow<=2,'No horizontal overflow at '+width+'px: '+JSON.stringify(m));
   if(width===390){
    await page.locator('#profile .sx-profile-dashboard-grid').screenshot({
     path:'profile-dashboard-compact-390.png'
    });
   }
  }
  // Verify actual computed Settings layout, including the inherited theme
  // declarations which previously distorted the rows.
  await page.locator('#openProfileSettings').click();
  await page.locator('#sxSettingsDashboard').waitFor({state:'visible'});
  for(const width of [320,390,768]){
   await page.setViewportSize({width,height:820});
   const settings=await page.locator('#sxSettingsDashboard').evaluate(el=>{
    const bounds=n=>{const b=n.getBoundingClientRect();return {x:b.x,right:b.right,y:b.y,bottom:b.bottom,h:b.height,cy:b.y+b.height/2}};
    return {outer:getComputedStyle(el).borderTopWidth,rows:[...el.querySelectorAll('.sx-settings-menu>button')].map(b=>({row:bounds(b),icon:bounds(b.querySelector('.sx-settings-menu-icon')),copy:bounds(b.querySelector('.sx-settings-menu-text')),arrow:bounds(b.querySelector('.sx-settings-chevron')),left:getComputedStyle(b).borderLeftWidth,right:getComputedStyle(b).borderRightWidth,top:getComputedStyle(b).borderTopWidth,radius:getComputedStyle(b).borderRadius,bg:getComputedStyle(b).backgroundColor,after:getComputedStyle(b,'::after').content}))};
   });
   assert.equal(settings.outer,'0px');
   for(const r of settings.rows){assert.equal(r.left,'0px');assert.equal(r.right,'0px');assert.equal(r.top,'0px');assert.equal(r.radius,'0px');assert.equal(r.bg,'rgba(0, 0, 0, 0)');assert.equal(r.after,'none');assert(r.icon.right<r.copy.x&&r.copy.right<=r.arrow.x+1&&r.arrow.right<=r.row.right);assert(Math.abs(r.icon.cy-r.row.cy)<2&&Math.abs(r.copy.cy-r.row.cy)<2&&Math.abs(r.arrow.cy-r.row.cy)<2);}
  }
  await page.locator('#sxSettingsUnits').click();assert(await page.locator('#sxSettingsSubpage').isVisible());
  await page.locator('#sxSettingsBack').click();
  await page.locator('#closeProfileSettings').click();
  // Navigation into the existing Statistics action must still work.
  await page.locator('#openTrainingStats').click();
  assert(await page.locator('#trainingStatsOverlay').isVisible(),
   'Statistics tile remains a functional navigation button');
  console.log('PASS: combined SBD graph and compact 2×2 dashboard and centred icons/titles across 5 widths; Statistics navigation remains functional');
  if(pageErrors.length)console.log('Browser warnings:',pageErrors.slice(0,6));
 }catch(error){
  try{await page.screenshot({path:'profile-dashboard-compact-failure.png'})}catch(_){}
  console.error('Browser errors:',pageErrors.slice(-10));
  throw error;
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
