/* Standalone 2.0 real-browser smoke: iPhone and Android layouts, storage isolation and resume. */
'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const BASE='http://127.0.0.1:4173/AscensionX2/';
async function run(browserType,device){
 const browser=await browserType.launch({headless:true});
 try{
  const context=await browser.newContext({...devices[device],serviceWorkers:'block'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(String(err)));
  page.on('dialog',dialog=>dialog.accept());
  await page.goto(BASE,{waitUntil:'load'});
  await page.waitForFunction(()=>window.SX2Engine&&document.getElementById('builderForm'));
  assert.match(await page.title(),/CORE legacy workspace/i);
  await page.evaluate(()=>{
   localStorage.setItem('ascensionx_strength_v1','classic-sentinel');
   localStorage.setItem('spartx_db','history-sentinel');
   localStorage.setItem('spartx_draft_v1','draft-sentinel');
  });
  await page.locator('#axLegacyQuickBuilder > summary').click();
  await page.locator('#builderForm button[type=submit]').click();
  await page.waitForFunction(()=>!document.getElementById('programme').hidden);
  assert.match(await page.locator('#programmeView').innerText(),/12-week PR-focused/);
  assert.equal(await page.locator('.session').count(),4,'4 independent training days');
  await page.locator('#weekSelector').selectOption('9');
  let text=await page.locator('#programmeView').innerText();
  assert.match(text,/Week 9 · Intensification/);
  assert.match(text,/Deadlift/);
  await page.locator('.session details').last().locator('summary').click();
  text=await page.locator('#programmeView').innerText();
  assert.match(text,/SECONDARY/,'Opening Day 4 reveals secondary squat and bench prescriptions');
  await page.locator('#weekSelector').selectOption('1');
  await page.locator('.session details').nth(1).locator('summary').click();
  // New AX2 input rule: a single tap selects the existing number on both
  // native Chromium/Android and WebKit/iPhone; the first typed digit replaces it.
  const squatWeight=page.locator('form[data-top-form="Back Squat"] input[name="kg"]');
  await squatWeight.click();
  const squatSelection=await squatWeight.evaluate(el=>({
   type:el.type,start:el.selectionStart,end:el.selectionEnd,value:el.value
  }));
  assert.equal(squatSelection.type,'text','Number entry becomes selectable while editing');
  assert.equal(squatSelection.start,0,'Selection starts at the first digit');
  assert.equal(squatSelection.end,squatSelection.value.length,'Full existing load is highlighted');
  await squatWeight.press('1');
  assert.equal(await squatWeight.inputValue(),'1','Typing replaces entire previous load, not appends');
  await squatWeight.fill('132.5');
  await squatWeight.press('Tab');
  assert.equal(await squatWeight.getAttribute('type'),'number','Valid number input restores native type after blur');
    const bench=page.locator('form[data-top-form="Bench Press"]');
  await bench.locator('input[name="kg"]').fill('122.5');
  await bench.locator('input[name="reps"]').fill('5');
  await bench.locator('input[name="rpe"]').fill('6');
  await bench.locator('button[type=submit]').click();
  await page.waitForFunction(()=>{
   const data=JSON.parse(localStorage.getItem('ascensionx2_standalone_workspace_v1')||'{}');
   return data?.active?.logs?.some(x=>x.lift==='Bench Press'&&x.week===1);
  });
  const stored=await page.evaluate(()=>({
   classic:localStorage.getItem('ascensionx_strength_v1'),
   history:localStorage.getItem('spartx_db'),
   draft:localStorage.getItem('spartx_draft_v1'),
   active:JSON.parse(localStorage.getItem('ascensionx2_standalone_workspace_v1')).active
  }));
  assert.equal(stored.classic,'classic-sentinel');
  assert.equal(stored.history,'history-sentinel');
  assert.equal(stored.draft,'draft-sentinel');
  assert.equal(stored.active.plan.profile.weeks,12);
  assert.equal(stored.active.logs.length,1);
  // Edit CURRENT cycle after saving a top set: no archive, no new identity
  // and no retroactive rewriting of the logged week or classic storage.
  const originalId=stored.active.id;
  const oldWeek=JSON.stringify(stored.active.plan.weeks[0]);
  const oldFutureTop=stored.active.plan.weeks[8].sessions[0].exercises[0].sets.find(x=>x.type==='top').kg;
  await page.locator('[data-edit-cycle]').click();
  assert.equal(await page.locator('#manageDialog').evaluate(el=>el.open),true);
  assert.equal(await page.locator('#manageForm [name="weeks"]').isDisabled(),true,'Structure locked after logging');
  await page.locator('#manageForm [name="squatGoal"]').fill('200');
  await page.locator('#manageForm [name="benchGoal"]').fill('175');
  await page.locator('#manageForm [name="squatMax"]').fill('195');
  await page.locator('#manageForm [name="sleep"]').fill('6');
  await page.locator('#manageForm [name="recovery"]').selectOption('limited');
  await page.locator('#manageForm button[type=submit]').click();
  await page.waitForFunction(()=>!document.getElementById('manageDialog').open);
  const updated=await page.evaluate(()=>JSON.parse(localStorage.getItem('ascensionx2_standalone_workspace_v1')));
  assert.equal(updated.active.id,originalId,'Current cycle not replaced');
  assert.equal(updated.archives.length,0,'Edit does not create an archived cycle');
  assert.equal(updated.active.plan.profile.goals['Back Squat'],200);
  assert.equal(updated.active.plan.profile.goals['Bench Press'],175);
  assert.equal(updated.active.plan.weeks.at(-1).attempts['Bench Press'].goal,175);
  assert.equal(updated.active.plan.profile.sleep,6);
  assert.equal(updated.active.plan.profile.recovery,'limited');
  assert.equal(updated.active.logs.length,1,'Top-set history preserved');
  assert.equal(JSON.stringify(updated.active.plan.weeks[0]),oldWeek,'Completed week unchanged');
  assert.notEqual(updated.active.plan.weeks[8].sessions[0].exercises[0].sets.find(x=>x.type==='top').kg,oldFutureTop,'Future squat load updated');
  // Open, cancel and confirm it cannot silently mutate.
  await page.locator('[data-edit-cycle]').click();
  await page.locator('#manageForm [name="squatGoal"]').fill('205');
  await page.locator('#manageCancel').click();
  const cancelled=await page.evaluate(()=>JSON.parse(localStorage.getItem('ascensionx2_standalone_workspace_v1')));
  assert.equal(cancelled.active.plan.profile.goals['Back Squat'],200,'Cancel discards draft');
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>!document.getElementById('programme').hidden);
  await page.locator('.session details').nth(1).locator('summary').click();
  assert.match(await page.locator('form[data-top-form="Bench Press"]').innerText(),/UPDATE LOG/,'Saved top set survives reload');
  assert.match(await page.locator('#programmeView').innerText(),/PR target: 200 kg/,'Edited target survives reload');
  await page.locator('button[data-tab="review"]').click();
  assert.match(await page.locator('#reviewView').innerText(),/122.5 kg × 5/,'Top-set history visible');
  await page.locator('button[data-tab="builder"]').click();
  await page.locator('#axLegacyQuickBuilder > summary').click();
  await page.locator('#builderForm select[name="weeks"]').selectOption('8');
  await page.locator('#builderForm button[type=submit]').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ascensionx2_standalone_workspace_v1')).active.plan.profile.weeks===8);
  await page.locator('button[data-tab="review"]').click();
  assert.equal(await page.locator('[data-restore]').count(),1,'Previous 12-week cycle archived');
  await page.locator('[data-restore]').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ascensionx2_standalone_workspace_v1')).active.plan.profile.weeks===12);
  assert.equal(await page.locator('form[data-top-form="Bench Press"] input[name="kg"]').inputValue(),'122.5');
  const metrics=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth,classic:localStorage.getItem('ascensionx_strength_v1')}));
  assert.ok(metrics.scroll<=metrics.width+3,'No horizontal mobile overflow: '+JSON.stringify(metrics));
  assert.equal(metrics.classic,'classic-sentinel');
  assert.equal(errors.length,0,'No uncaught browser errors: '+errors.join('; '));
  console.log('PASS standalone AscensionX 2.0 '+device+' (build, log, reload, archive, restore, isolation)');
  await context.close();
 }finally{await browser.close();}
}
(async()=>{await run(chromium,'Pixel 7');await run(webkit,'iPhone 13');})()
 .catch(e=>{console.error(e);process.exit(1)});
