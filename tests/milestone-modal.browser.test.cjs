'use strict';
/* Real mobile-browser test: Milestone Progression must be a no-nav popup. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.SpartanXMilestoneProgression?.open==='function'
   &&typeof renderWorkoutFeed==='function',{timeout:18000});
  await page.evaluate(()=>{
   db.sessions=Array.from({length:15},(_,i)=>({
    id:'milestone-qa-'+i,name:'Training '+i,date:new Date(Date.now()-i*86400000).toISOString(),
    exercises:[{name:'Back Squat',sets:[{weight:150,reps:10,done:true,type:'Working Set'}]}]
   }));
   stats();
  });
  await page.locator('#trackerNav [data-screen="profile"]').click();
  const details=page.locator('#profile #badgeCollection');
  assert.equal(await details.evaluate(el=>el.open),false,'Badges initially collapsed');
  await details.locator(':scope > summary').click();
  assert.equal(await details.evaluate(el=>el.open),true,'Open standalone Badges section');
  const opener=page.locator('#sxOpenMilestoneProgression');
  await opener.waitFor({state:'visible'});
  for(const width of [320,375,390,430,768]){
   await page.setViewportSize({width,height:844});
   await opener.click();
   const overlay=page.locator('#sxMilestoneOverlay');
   assert(await overlay.isVisible(),'Milestone window must be visible');
   const result=await page.evaluate(()=>{
    const e=document.getElementById('sxMilestoneOverlay');
    const d=e.querySelector('.sx-milestone-dialog');
    const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
    return {
     dialogRole:d.getAttribute('role'),modal:d.getAttribute('aria-modal'),
     overlay:rect(e),dialog:rect(d),navDisplay:getComputedStyle(document.querySelector('#trackerNav')).display,
     bodyLocked:document.body.classList.contains('sx-milestones-open'),
     title:document.querySelector('#sxMilestoneTitle')?.textContent.trim(),
     entryCount:document.querySelectorAll('#sxMilestoneCollection .sx-milestone-card').length,
     tierCounts:[...document.querySelectorAll('#sxMilestoneCollection .sx-milestone-card,#sxStrengthAchievements .sx-milestone-card')].map(x=>x.querySelectorAll('.sx-milestone-tier').length),
     awardCount:document.querySelector('#sxMilestoneOverview')?.textContent.trim(),
     workouts:document.querySelector('[data-milestone-id="workouts"] .sx-milestone-count')?.textContent.trim(),
     volume:document.querySelector('[data-milestone-id="volume"] .sx-milestone-count')?.textContent.trim(),
     strengthTiers:[...document.querySelectorAll('#sxStrengthAchievements .sx-strength-card')].map(card=>({
      names:[...card.querySelectorAll('.sx-milestone-tier')].map(t=>t.dataset.tier),
      fits:[...card.querySelectorAll('.sx-milestone-tier')].every(t=>t.scrollWidth<=t.clientWidth+2&&t.getBoundingClientRect().right<=card.getBoundingClientRect().right)
     })),
     contentOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
     firstCardWidth:rect(document.querySelector('[data-milestone-id="workouts"]')).w
    };
   });
   assert.equal(result.dialogRole,'dialog');
   assert.equal(result.modal,'true');
   assert.equal(result.navDisplay,'none','Main navigation must be hidden inside Milestone Progression');
   assert(result.bodyLocked,'Background must not scroll behind the popup');
   assert.equal(result.title,'Milestone Progression');
   assert.equal(result.entryCount,6,'Six lifetime paths are visible');
   assert.match(result.workouts,/15 \/ 50 workouts/);
   assert.deepEqual(result.tierCounts,Array(11).fill(4),'Every lifetime and strength card retains Bronze/Silver/Gold/Platinum');assert.match(result.awardCount,/1 \/ 55/);
   assert.equal(result.strengthTiers.length,5);
   for(const t of result.strengthTiers){
    assert.deepEqual(t.names,['Bronze','Silver','Gold','Platinum']);
    assert(t.fits,'Strength tier labels and thresholds must fit at width '+width);
   }
   assert.match(result.volume,/22\.5k \/ 500k kg lifted/);
   assert(result.overlay.w>=width-1,'Overlay covers available width '+width+': '+JSON.stringify(result));
   assert(result.overlay.h>=840,'Overlay covers full screen '+width+': '+JSON.stringify(result));
   assert(result.dialog.right<=width+1,'Dialog fits screen '+width+': '+JSON.stringify(result));
   assert(result.contentOverflow<=2,'No sideways scroll '+width+': '+JSON.stringify(result));
   if(width===390)await overlay.screenshot({path:'milestone-modal-mobile-390.png'});
   await page.locator('[data-close-milestones]').first().click();
   assert(!(await overlay.isVisible()),'Close button dismisses the popup');
   assert(await page.locator('#trackerNav').isVisible(),'App navigation returns on close');
  }
  await page.evaluate(()=>{
   db.profile={...db.profile,standard:'male',bodyweight:75};
   db.sessions=[{id:'ratio-fixture',date:'2026-12-01T12:00:00Z',achievementBodyweightKg:100,exercises:[
    {name:'Deadlift',sets:[{weight:100,reps:1,type:'Working Set',done:true},{weight:200,reps:3,type:'Working Set',done:true}]},
    {name:'Bench Press',sets:[{weight:163,reps:1,type:'Working Set',done:true}]}
   ]}];
  });
  await opener.click();
  const dead=page.locator('[data-milestone-id="deadlift"]'),bench=page.locator('[data-milestone-id="bench"]');
  assert.equal(await dead.locator('h3').innerText(),'Earth Shaker');
  assert.equal(await dead.locator('.sx-milestone-title small').innerText(),'Deadlift - heaviest single');
  assert.equal(await dead.locator('.sx-milestone-count').innerText(),'1.00 / 1.25× BW');
  assert.equal(await dead.locator('.sx-strength-percent').innerText(),'80%');
  assert.equal(await dead.getByRole('progressbar').getAttribute('aria-valuenow'),'80');
  assert.equal(await dead.locator('.sx-milestone-progress > span').evaluate(el=>el.style.width),'80%');
  assert.equal(await bench.locator('.sx-strength-percent').innerText(),'81.5%');
  assert.equal(await page.locator('[data-milestone-id="ohp"] .sx-milestone-count').innerText(),'0.00 / 0.5× BW');
  assert.equal(await page.locator('[data-milestone-id="ohp"] .sx-milestone-title small').innerText(),'Overhead press - no single logged');
  assert.equal(await dead.locator('.sx-milestone-next,.sx-milestone-step').count(),0,'Do not restore redundant progress headings');
  assert.deepEqual(await dead.locator('.sx-milestone-tier small').allTextContents(),['1.25× BW','1.75× BW','2.25× BW','3× BW']);
  assert.deepEqual(await bench.locator('.sx-milestone-tier small').allTextContents(),['0.75× BW','1× BW','1.5× BW','2× BW']);
  assert.equal(await dead.locator('.sx-milestone-tier.is-earned').count(),0);
  assert.deepEqual(await bench.locator('.sx-milestone-tier.is-earned').evaluateAll(els=>els.map(el=>el.dataset.tier)),['Bronze','Silver','Gold']);
  assert.equal(await bench.locator('.sx-milestone-tier[data-tier="Platinum"]').getAttribute('aria-label'),'Platinum · 2× bodyweight · Locked');
  await page.keyboard.press('Escape');
  assert(!(await page.locator('#sxMilestoneOverlay').isVisible()),'Escape closes dialog');
  assert(await opener.evaluate(el=>el===document.activeElement),'Keyboard focus returns to the trigger');
  await page.evaluate(()=>{
   db.measurements=[{id:'measure-fixture',date:'2026-11-16',values:{bodyweight:92.2}}];
   db.sessions.push({id:'secondary-fixture',date:'2026-12-19T14:21:00Z',exercises:[
    {name:'Back Squat',sxPowerbuildingSupport:{weakPointTechnique:true},sets:[{weight:160,reps:1,type:'Working Set',done:true}]},
    {name:'Overhead Press',sets:[{weight:80,reps:1,type:'Working Set',done:true}]}
   ]});
  });
  await opener.click();
  const squat=page.locator('[data-milestone-id="squat"]');
  assert.equal(await squat.locator('.sx-milestone-count').innerText(),'≈1.74 / 2× BW');
  assert.match(await squat.locator('.sx-milestone-count').getAttribute('title'),/92.2 kg \(2026-11-16\)/);
  assert.equal(await squat.locator('.sx-milestone-tier.is-earned').count(),2);
  assert.match(await page.locator('[data-milestone-id="ohp"] .sx-milestone-count').innerText(),/^≈0.87 /);
  assert.equal(await bench.locator('.sx-strength-percent').innerText(),'81.5%','Captured weight remains authoritative');
  await page.keyboard.press('Escape');
  // Regression: explicitly completed warm-ups are real singles, not inferred
  // from heavier doubles or training maxes. Do not change working-set metrics.
  await page.evaluate(()=>{
   db.sessions=[{id:'warmup-fixture',date:'2026-12-03T12:00:00Z',achievementBodyweightKg:100,exercises:[
    {name:'Deadlift',sets:[{weight:180,reps:1,type:'Warm-up',done:true},{weight:200,reps:2,type:'Working Set',done:true},{weight:220,reps:1,type:'Warm-up',done:false}]},
    {name:'Overhead Press',sets:[{weight:80,reps:6,type:'Working Set',done:true}]}
   ]}];
  });
  await opener.click();
  assert.equal(await dead.locator('.sx-milestone-count').innerText(),'1.80 / 2.25× BW');
  assert.equal(await dead.locator('.sx-strength-percent').innerText(),'80%');
  assert.equal(await dead.locator('.sx-milestone-tier.is-earned').count(),2);
  assert.equal(await page.locator('[data-milestone-id="ohp"] .sx-milestone-title small').innerText(),'Overhead press - no single logged');
  await page.keyboard.press('Escape');
  console.log('PASS: no-nav full-screen milestone popup, four tiers on all eleven paths, actual-single progress, focus return and mobile geometry');
  if(errors.length)console.log('Browser warnings:',errors.slice(0,5));
 }catch(e){try{await page.screenshot({path:'milestone-modal-failure.png'})}catch(_){}
  console.error('Browser errors:',errors.slice(-8));throw e;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
