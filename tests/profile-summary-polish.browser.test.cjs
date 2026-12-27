'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
(async()=>{
 for(const [type,device] of [[chromium,'Pixel 7'],[webkit,'iPhone 13']]){
  const browser=await type.launch({headless:true});
  try{
   const page=await browser.newPage({...devices[device],serviceWorkers:'block'});
   await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'load'});
   await page.waitForFunction(()=>!!window.SXApexDashboard&&!!window.SXCompletionSummary&&!!window.SpartanXExerciseStats);
   await page.evaluate(()=>{
    const lift=(weight,reps)=>({type:'Working Set',weight,reps,done:true,rpe:9});
    const previous={id:1,date:'2025-12-01',name:'Old bench',exercises:[{name:'Bench Press',sets:[lift(155,2),lift(145,3),lift(130,5)]}]};
    const recent={id:2,date:new Date().toISOString(),name:'Bench and Back',duration:3600,exercises:[
     {name:'Bench Press',sets:[lift(160,1),lift(150,3),lift(145,4),lift(130,7),lift(120,8),lift(115,10)]},
     ...['Seated Cable Row','Iso-Lateral Pulldown','Weighted Dip'].map(name=>({name,sets:[lift(25,9),lift(30,8)]}))]};
    db.sessions=[recent,previous];
    localStorage.setItem('spartx_db',JSON.stringify(db));
    window.SXApexDashboard.refresh();
   });
   await page.locator('#trackerNav [data-screen="profile"]').click();
   assert.equal(await page.locator('#sxApexBench').innerText(),'160 kg');
   assert.equal(await page.locator('#sxApexTrendPlot [data-lift="bench"] strong').innerText(),'165 kg');
   await page.locator('#openExerciseStats').click();
   const bench=page.locator('#exerciseStatsList [data-open-exercise-stats="Bench Press"]');
   assert.equal(await bench.count(),1);
   assert(!(await bench.innerText()).includes('STATS'));
   assert(!(await bench.innerText()).includes('logged sets'));
   await bench.locator('.library-item-name').click();
   await page.waitForFunction(()=>document.querySelector('#exerciseHistoryScreen').classList.contains('active'));
   const table=page.locator('#sxExerciseSetRecordRows');
   const rows=await table.locator('tr').evaluateAll(rs=>rs.map(r=>[...r.cells].map(c=>c.textContent)));
   assert.deepEqual(rows,[['1','160 kg'],['2','155 kg'],['3','150 kg'],['4','145 kg'],['5','130 kg'],['6','—'],['7','130 kg'],['8','120 kg'],['9','—'],['10','115 kg']]);
   await page.locator('#sxExerciseChartRange').selectOption('4w');
   assert.deepEqual(await table.locator('tr').evaluateAll(rs=>rs.map(r=>[...r.cells].map(c=>c.textContent))),rows);
   for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    const tabs=page.locator('#exerciseMetricTabs');
    await tabs.evaluate(e=>{e.scrollLeft=0});
    await page.waitForFunction(()=>document.getElementById('exerciseMetricTabs').scrollLeft===0);
    const first=await tabs.evaluate(e=>{const r=e.getBoundingClientRect(),b=e.firstElementChild.getBoundingClientRect();return {left:r.left,right:r.right,buttonLeft:b.left,buttonRight:b.right,width:innerWidth}});
    assert(first.left>=0&&first.right<=first.width+1&&first.buttonLeft>=first.left-1&&first.buttonRight<=first.right+1,JSON.stringify(first));
    const last=tabs.locator('button').last();
    await last.scrollIntoViewIfNeeded();
    await last.click();
    assert.equal(await page.locator('#exerciseMetricLabel').innerText(),'TOTAL REPS');
    assert.equal(await last.getAttribute('aria-selected'),'true');
    const visible=await tabs.evaluate(e=>{const r=e.getBoundingClientRect(),b=e.lastElementChild.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1});
    assert(visible,'Last chip remains visible when selected');
   }
   await page.evaluate(()=>{window.SXCompletionSummary.open(db.sessions[0],db.sessions,{xpEarned:50});});
   const carousel=page.locator('.sx-cs-carousel'),dots=page.locator('.sx-cs-dot');
   for(const index of [1,3,0,2,1]){
    await dots.nth(index).click();
    await page.waitForFunction(i=>{const c=document.querySelector('.sx-cs-carousel'),card=c.children[i],dot=document.querySelectorAll('.sx-cs-dot')[i];return dot.classList.contains('selected')&&Math.abs(c.scrollLeft-(card.offsetLeft-c.children[0].offsetLeft))<=2&&Math.abs(c.clientHeight-card.getBoundingClientRect().height-7)<=2},index,{timeout:10000});
    const geometry=await carousel.evaluate((c,i)=>{const card=c.children[i],r=card.getBoundingClientRect(),last=card.lastElementChild.getBoundingClientRect(),first=card.firstElementChild.getBoundingClientRect(),style=getComputedStyle(card);return {height:r.height,top:first.top-r.top,bottom:r.bottom-last.bottom,pad:[style.paddingTop,style.paddingRight,style.paddingBottom,style.paddingLeft],gap:document.querySelector('.sx-cs-dots').getBoundingClientRect().top-r.bottom,tallest:Math.max(...[...c.children].map(x=>x.getBoundingClientRect().height))}},index);
    assert(geometry.pad.every(p=>p===geometry.pad[0]),JSON.stringify(geometry));
    assert(geometry.top>=18&&geometry.bottom>=18&&geometry.bottom<=27&&geometry.gap<=12,JSON.stringify(geometry));
    if(index===1)assert(geometry.tallest-geometry.height>20,'Short exercise breakdown must not stretch to tallest record card');
   }
   await page.evaluate(()=>window.SXCompletionSummary.close());
   console.log('PASS: profile trend, direct exercise link, exact records, mobile metric overflow and content-sized completion cards on '+device);
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
