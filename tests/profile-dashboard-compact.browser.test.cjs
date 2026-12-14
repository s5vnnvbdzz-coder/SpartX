'use strict';
/* Real browser regression test for smaller, centred 1×4 Profile Dashboard.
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
  // Compact activity card: preserve the accessible region and all four metrics.
  assert.equal(await page.locator('#performanceCard').getAttribute('aria-label'),'Training activity');
  assert.equal(await page.locator('#performanceCard .sx-profile-panel-heading').count(),0);
  for(const width of [320,390,430,768]){
   await page.setViewportSize({width,height:844});
   const a=await page.locator('#performanceCard').evaluate(card=>{
    const rect=el=>el.getBoundingClientRect(),size=el=>getComputedStyle(el).fontSize;
    const summary=card.querySelector('.sx-profile-week-summary'),select=card.querySelector('#sxProfileRange');
    return {height:rect(card).height,chart:rect(card.querySelector('.sx-profile-chart-body')).height,
     sizes:[size(summary.querySelector('strong')),size(summary.querySelector('span')),size(select)],
     summaryRight:rect(summary).right,selectLeft:rect(select).left,
     buttons:[...card.querySelectorAll('#performanceTabs button')].map(b=>({height:rect(b).height,metric:b.dataset.performanceMetric})),
     padding:getComputedStyle(card).paddingTop,overflow:card.scrollWidth-card.clientWidth};
   });
   assert(a.height<=315&&a.height>=230,'Compact activity card at '+width+': '+JSON.stringify(a));
   assert.equal(a.chart,150);assert.deepEqual(a.sizes,['13px','13px','13px']);
   assert(a.summaryRight<=a.selectLeft+1,'Summary and range must not overlap');
   assert.equal(a.padding,'12px');assert(a.overflow<=2);
   assert.deepEqual(a.buttons.map(x=>x.metric),['duration','volume','reps','sets']);
   assert(a.buttons.every(x=>x.height===32),'32px metric tabs');
  }
  for(const metric of ['volume','reps','sets','duration']){
   const tab=page.locator('#performanceTabs [data-performance-metric="'+metric+'"]');
   await tab.click();assert.equal(await tab.getAttribute('aria-selected'),'true');
   assert.equal(await page.locator('#sxProfileChartBars button').count(),12);
  }
  for(const range of ['4w','6m','3m']){
   await page.locator('#sxProfileRange').selectOption(range);
   assert.equal(await page.locator('#sxProfileRange').inputValue(),range);
   assert.equal(await page.locator('#sxProfileChartBars button').count(),12);
  }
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
   for(let i=1;i<m.buttons.length;i++){assert(Math.abs(m.buttons[i].button.y-m.buttons[0].button.y)<2,'One row at '+width);assert(Math.abs(m.buttons[i].button.w-m.buttons[0].button.w)<2,'Equal widths');assert(m.buttons[i-1].button.right<m.buttons[i].button.x,'No overlapping columns');}
   assert(m.grid.h<100,'Single compact dashboard row');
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
  // Consolidated panel surfaces and recent/all history without touching saved data.
  await page.setViewportSize({width:390,height:844});
  const panel=await page.evaluate(()=>{
   const ids=['performanceCard','sxApexProfileStrength','sxApexAchievements'];
   const border=id=>getComputedStyle(document.getElementById(id)).borderTopWidth;
   return {panels:ids.map(border),innerTrend:getComputedStyle(document.querySelector('#sxApexProfileStrength .sx-apex-trend')).borderLeftWidth,innerAchievement:getComputedStyle(document.getElementById('sxApexCompoundRanks')).borderLeftWidth};
  });
  assert(panel.panels.every(n=>n==='1px'),'One outer surface per panel');
  assert.equal(panel.innerTrend,'0px');assert.equal(panel.innerAchievement,'0px');
  const originalHistory=await page.evaluate(()=>{
   window.__sxProfileTestSessions=db.sessions;const saved=localStorage.getItem('spartx_db');
   db.sessions=Array.from({length:5},(_,i)=>({id:'profile-layout-fixture-'+i,name:'Test workout '+i,date:new Date(Date.now()-i*86400000).toISOString(),duration:1800,exercises:[]}));
   window.SpartanXProfilePreview.render();return saved;
  });
  try{
   assert.equal(await page.locator('#sxProfileHistoryList .sx-profile-history-card').count(),3);
   await page.locator('#sxProfileHistoryToggle').click();
   assert.equal(await page.locator('#sxProfileHistoryList .sx-profile-history-card').count(),5);
   assert.equal(await page.locator('#sxProfileHistoryToggle').getAttribute('aria-expanded'),'true');
   await page.locator('#sxProfileHistoryToggle').click();
   assert.equal(await page.locator('#sxProfileHistoryList .sx-profile-history-card').count(),3);
   assert.equal(await page.evaluate(()=>localStorage.getItem('spartx_db')),originalHistory);
  }finally{await page.evaluate(()=>{db.sessions=window.__sxProfileTestSessions;delete window.__sxProfileTestSessions;window.SpartanXProfilePreview.render()})}
  await page.screenshot({path:'profile-consolidated-390.png',fullPage:true});
  const desktop=await browser.newPage({viewport:{width:1440,height:900}});
  try{
   await desktop.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
   await desktop.waitForFunction(()=>!!window.SpartanXProfilePreview);
   await desktop.locator('#trackerNav [data-screen="profile"]').click();
   await desktop.waitForFunction(()=>document.querySelector('#profile').classList.contains('active'));
   const m=await desktop.evaluate(()=>{
    const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,right:r.right}};
    return {profile:rect('profile'),activity:rect('performanceCard'),strength:rect('sxApexProfileStrength'),achievement:rect('sxApexAchievements'),history:rect('sxProfileHistory'),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
   });
   assert(m.profile.w>950,'Wide desktop profile');
   assert(m.activity.right<m.strength.x&&Math.abs(m.activity.y-m.strength.y)<3,'Two-column performance layout');
   assert(m.achievement.right<m.history.x&&Math.abs(m.achievement.y-m.history.y)<3,'Two-column lower layout');
   assert(m.overflow<=2,'No desktop overflow');
   await desktop.screenshot({path:'profile-consolidated-desktop.png',fullPage:true});
  }finally{await desktop.close()}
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
  console.log('PASS: consolidated profile, combined SBD graph and compact 1×4 dashboard and centred icons/titles across 5 widths; Statistics navigation remains functional');
  if(pageErrors.length)console.log('Browser warnings:',pageErrors.slice(0,6));
 }catch(error){
  try{await page.screenshot({path:'profile-dashboard-compact-failure.png'})}catch(_){}
  console.error('Browser errors:',pageErrors.slice(-10));
  throw error;
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
