'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const cycleId='2026-11-01T10:00:00.000Z';
 await page.addInitScript(id=>{
  if(localStorage.getItem('assistant_test_seed'))return;
  localStorage.setItem('assistant_test_seed','1');const lifts=['Back Squat','Bench Press','Deadlift'];
  localStorage.setItem('ascensionx_strength_v1',JSON.stringify({cycle:{created:id,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,2])),currentWeek:2},logs:[]}));
  localStorage.setItem('spartx_draft_v1',JSON.stringify({version:1,sessionActive:true,editingSessionId:null,activeWorkoutName:'Assistant Test',elapsed:15,work:[{name:'Hip Thrust',notes:'AscensionX Adaptive Programming',rest:120,sxStrengthSizeCompanion:{cycleId:id,lift:'Back Squat',week:2,adaptive:true,plannedSets:3,repsMin:8,repsMax:12,prescribedReps:10,targetRpe:7,prescribedKg:80},sets:Array.from({length:3},()=>({weight:'80',reps:'10',rpe:'',type:'Working Set',done:false}))},{name:'Leg Extension',rest:90,notes:'keep',sets:[{weight:'40',reps:'12',rpe:'7',type:'Working Set',done:true}]}]}));
 },cycleId);
 await page.goto('http://127.0.0.1:4173/index.html#activeWorkout',{waitUntil:'load'});
 await page.evaluate(()=>{window.SXAscensionAdaptive.save({enabled:true,days:4,focus:'strength'});window.spartanxNavigateScreen('activeWorkout',{instant:true});});
 const before=await page.evaluate(()=>({cycle:localStorage.getItem('ascensionx_strength_v1'),other:JSON.parse(localStorage.getItem('spartx_draft_v1')).work[1]}));
 await page.locator('#sxCoreAssistantOpen').click();await page.locator('#sxCoreAssistantScreen.active').waitFor();
 await page.getByRole('textbox',{name:'Ask CORE'}).fill('I have hip thrusts today. What can I substitute them for?');
 await page.locator('#sxCoreAssistantScreen button[type=submit]').click();
 const use=page.getByRole('button',{name:'Use Glute Bridge today',exact:true});await use.waitFor();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('spartx_draft_v1')).work[0].name),'Hip Thrust');
 page.once('dialog',d=>d.dismiss());await use.click();assert.equal(await use.isVisible(),true);
 page.once('dialog',d=>d.accept());await use.click();
 await page.locator('#activeWorkout.active').waitFor();assert.match(await page.locator('#exerciseList').innerText(),/Glute Bridge/);
 const after=await page.evaluate(()=>({cycle:localStorage.getItem('ascensionx_strength_v1'),draft:JSON.parse(localStorage.getItem('spartx_draft_v1'))}));assert.equal(after.cycle,before.cycle);assert.deepEqual(after.draft.work[1],before.other);assert.equal(after.draft.work[0].name,'Glute Bridge');assert.ok(after.draft.work[0].sxStrengthSizeCompanion.targetRpe>0);
 await page.reload({waitUntil:'load'});await page.locator('#activeWorkout.active').waitFor();assert.match(await page.locator('#exerciseList').innerText(),/Glute Bridge/);
 console.log('CORE Assistant browser: preview, cancel, approval, saved draft, protected cycle and unrelated set passed');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
