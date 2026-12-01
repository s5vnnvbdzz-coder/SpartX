'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const BASE='http://127.0.0.1:4173/';
async function run(browserType,options,label){
 const browser=await browserType.launch({headless:true});
 try{
  const context=await browser.newContext({...options,serviceWorkers:'block'});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(BASE,{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.SXAthleteSetup&&!!document.getElementById('sxAthleteWelcome'));
  await page.locator('#sxAthleteStart').click();
  await page.locator('#sxAthleteNext').click();
  await page.locator('[data-choice=goal][data-value=powerlifting]').click();
  await page.locator('#sxAthleteNext').click();
  await page.locator('[data-choice=experience][data-value=experienced]').click();
  const geometry=await page.locator('#sxAthleteWizard').evaluate(dialog=>{
   const r=dialog.getBoundingClientRect(),footer=dialog.querySelector('footer').getBoundingClientRect();
   return {within:r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,
    footer:footer.bottom<=innerHeight+1,
    stacked:[...dialog.querySelectorAll('.sx-ath-option')].every(b=>{const title=b.querySelector('strong').getBoundingClientRect(),desc=b.querySelector('small').getBoundingClientRect();return Math.abs(title.left-desc.left)<1&&desc.top>=title.bottom-1&&desc.right<=b.getBoundingClientRect().right})};
  });
  assert.ok(geometry.within&&geometry.footer&&geometry.stacked,JSON.stringify(geometry));
  await page.locator('#sxAthletePrev').click();
  assert.equal(await page.locator('[data-choice=goal][data-value=powerlifting]').getAttribute('aria-pressed'),'true');
  await page.locator('#sxAthleteNext').click();
  assert.equal(await page.locator('[data-choice=experience][data-value=experienced]').getAttribute('aria-pressed'),'true');
  await page.locator('#sxAthleteNext').click();
  await page.locator('[data-choice=mode][data-value=adaptive]').click();
  await page.locator('#sxAthleteNext').click();
  await page.locator('[data-choice=days][data-value="4"]').click();
  await page.locator('#sxAthleteNext').click();
  await page.locator('[data-choice=weight][data-value=lb]').click();
  await page.locator('[data-choice=body][data-value=in]').click();
  assert.equal(await page.locator('[data-choice=distance][data-value=km]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#sxAthleteWizard').getByText('Appearance',{exact:true}).count(),0);
  const before=await page.evaluate(()=>({db:localStorage.getItem('spartx_db'),cycle:localStorage.getItem('ascensionx_strength_v1')}));
  await page.locator('#sxAthleteNext').click();
  await page.waitForFunction(()=>!document.getElementById('sxAthleteWizard').open);
  const result=await page.evaluate(()=>({prefs:JSON.parse(localStorage.getItem('spartx_preferences_v1')),db:localStorage.getItem('spartx_db'),cycle:localStorage.getItem('ascensionx_strength_v1')}));
  assert.equal(result.prefs.athlete.goal,'powerlifting');assert.equal(result.prefs.athlete.experience,'experienced');assert.equal(result.prefs.athlete.days,'4');assert.equal(result.prefs.weight,'lb');assert.equal(result.prefs.body,'in');assert.equal(result.prefs.distance,'km');assert.equal(result.db,before.db);assert.equal(result.cycle,before.cycle);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>!!document.getElementById('sxSettingsAthlete'));
  assert.equal(await page.locator('#sxAthleteWelcome').count(),0);
  await page.evaluate(()=>window.SXOpenAthletePreferences(5));
  assert.equal(await page.locator('[data-choice=weight][data-value=lb]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-choice=weight][data-value=kg]').click();
  await page.locator('#sxAthleteClose').click();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('spartx_preferences_v1')).weight),'lb','Cancel must not save');
  // Restore kg for the cycle fixture. Existing logs and TMs must survive review.
  const current='2026-11-01T12:00:00Z',previous='2026-09-01T12:00:00Z',lifts=['Back Squat','Bench Press','Deadlift'];
  await page.evaluate(({current,previous,lifts})=>{
   const p=JSON.parse(localStorage.getItem('spartx_preferences_v1'));p.weight='kg';localStorage.setItem('spartx_preferences_v1',JSON.stringify(p));
   const maxes={'Back Squat':185,'Bench Press':160,Deadlift:215,'Overhead Press':105};
   const tm={'Back Squat':170,'Bench Press':145,Deadlift:192.5};
   const reps=[6,5,4,3,2,5],pct=[.725,.775,.825,.875,.925,.6],rpe=[7,7,7.5,8,8.5,6];
   const logs=[previous,current].flatMap(id=>lifts.flatMap(lift=>reps.map((n,i)=>{
    const weight=Math.round(tm[lift]*pct[i]/2.5)*2.5-(id===previous?5:0);
    return {id:id+lift+i,cycleId:id,lift,week:i+1,date:(id===current?'2026-11-':'2026-09-')+String(i+2).padStart(2,'0')+'T12:00:00Z',setsComplete:true,success:true,sets:[{label:'Top set',weight,reps:n,rpe:rpe[i],done:true}],topWeight:weight,topReps:n,volume:weight*n,avgRpe:rpe[i]};
   })));
   localStorage.setItem('ascensionx_strength_v1',JSON.stringify({profile:{max:maxes,tmPct:95,rounding:2.5,unit:'kg'},cycle:{created:current,previousCycleId:previous,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,6])),currentWeek:6,trainingMaxes:tm},logs,metrics:[],draft:null}));
  },{current,previous,lifts});
  await page.goto(BASE+'AscensionX/index.html',{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.SXAscensionCycleIntelligence&&typeof openCycleReview==='function');
  await page.evaluate(()=>openCycleReview());
  assert.ok(await page.locator('#cycleReview').innerText().then(x=>x.includes('15/15')));
  assert.equal(await page.locator('#ascApproveNextCycle').isVisible(),false);
  await page.locator('#sxReviewNext').click();
  assert.ok(await page.locator('#cycleReview').innerText().then(x=>x.includes('Comparable strength: Improving')));
  await page.locator('#sxReviewNext').click();
  await page.locator('#sxReviewWeak').selectOption('hips');
  await page.locator('#sxReviewNext').click();
  assert.equal(await page.locator('#cycleReview input[type=checkbox]').count(),0);
  await page.locator('#sxReviewNext').click();
  assert.ok(await page.locator('#cycleReview').innerText().then(x=>x.includes('Cycle workload')));
  await page.locator('#sxReviewNext').click();
  assert.ok(await page.locator('#ascApproveNextCycle').isVisible());
  const old=await page.evaluate(()=>({id:state.cycle.created,logs:JSON.stringify(state.logs)}));
  await page.locator('[data-asc-next-tm="Back Squat"]').selectOption('5');
  await page.locator('#sxReviewPrev').click();
  await page.evaluate(()=>{closeCycleReview();openCycleReview()});
  assert.equal(await page.locator('#sxReviewCount').innerText(),'5/6');
  await page.locator('#sxReviewNext').click();
  assert.equal(await page.locator('[data-asc-next-tm="Back Squat"]').inputValue(),'5');
  await page.locator('#ascApproveNextCycle').click();
  const after=await page.evaluate(()=>({id:state.cycle.created,old:state.cycle.previousCycleId,tm:state.cycle.trainingMaxes['Back Squat'],week:state.cycle.currentWeek,logs:JSON.stringify(state.logs)}));
  assert.notEqual(after.id,old.id);assert.equal(after.old,old.id);assert.equal(after.tm,175);assert.equal(after.week,1);assert.equal(after.logs,old.logs);
  assert.deepEqual(errors,[],'Browser exceptions: '+errors.join('; '));
  console.log('PASS '+label+' onboarding alignment, persistent units, guided cycle review and history-safe rollover');
 }finally{await browser.close()}
}
(async()=>{await run(chromium,{viewport:{width:1280,height:800}},'desktop Chromium');await run(webkit,devices['iPhone 13'],'iPhone WebKit')})().catch(e=>{console.error(e);process.exit(1)});
