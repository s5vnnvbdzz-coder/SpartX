'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.SpartanXProfilePreview?.render&&typeof renderWorkoutFeed==='function');
  await page.evaluate(()=>{
   localStorage.setItem('spartanx_profile_cards_enabled_v1','true');
   db.profile={...db.profile,name:'Flag QA',countryPublic:true,countryCode:'GB',country:'United Kingdom'};
   db.sessions=[{id:'flag-qa',name:'Flag QA Workout',date:new Date().toISOString(),duration:600,volume:1000,exercises:[{name:'Back Squat',sets:[{weight:100,reps:10,done:true,type:'Working Set'}]}]}];
   renderWorkoutFeed();window.SpartanXProfilePreview.render();
  });
  const home=page.locator('#workoutFeed .sx-gamer-card').first();
  await home.waitFor();
  assert.equal(await home.locator('.sx-gamer-emblem .sx-portrait-country-flag img').count(),1);
  assert.equal(await home.locator('.sx-rank-line .sx-rank-flag').count(),0);
  const homeMarkup=await home.innerHTML();
  await page.locator('#trackerNav [data-screen="profile"]').click();
  await page.locator('#profile.active').waitFor();
  const flag=page.locator('#profile #sxProfileCountryFlag'),image=flag.locator('img');
  for(const width of [320,390,430,768,1440]){
   await page.setViewportSize({width,height:844});
   await image.waitFor({state:'visible'});
   await page.waitForFunction(()=>{const i=document.querySelector('#sxProfileCountryFlag img');return i?.complete&&i.naturalWidth>0;});
   const name=await page.locator('#profileDisplayName').boundingBox(),row=await page.locator('#profile .sx-profile-name-row').boundingBox(),box=await image.boundingBox();
   assert.equal(box.width,22);assert.equal(box.height,15);
   assert(Math.abs(box.x+box.width-row.x-row.width)<2&&Math.abs(box.y+box.height/2-name.y-name.height/2)<2,'Flag aligned with name and right content edge at '+width);
   assert.equal(await page.locator('#profile .sx-profile-avatar-wrap > #sxProfileEquippedBadge').count(),1);
   assert.equal(await page.locator('#profile .sx-profile-rank-line #sxProfileEquippedBadge').count(),0);
   assert.equal(await page.locator('#profile .sx-profile-avatar-medal .sx-profile-rank-emblem').count(),0);
   const actual=await page.evaluate(()=>{const b=getSelectedFlexBadge(),expected=document.createElement('span');expected.innerHTML=b?flexBadgeArt(b,'sx-profile-equipped-art'):'';return {expected:expected.innerHTML,rendered:document.getElementById('sxProfileEquippedBadge').innerHTML};});
   assert.equal(actual.rendered,actual.expected,'Avatar medal reflects the equipped badge');
   assert.equal(await flag.getAttribute('aria-label'),'United Kingdom flag');
   assert.equal(await image.getAttribute('src'),'./ranks/flags/gb.svg');
   assert.equal(await page.locator('#profile #sxProfileCountryFlag img').count(),1);
   assert.equal(await home.innerHTML(),homeMarkup,'Profile render does not change Home card');
  }
  await page.route('https://flagcdn.com/fr.svg',route=>route.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="22" height="15"><rect width="22" height="15" fill="blue"/></svg>'}));
  await page.evaluate(()=>{db.profile.countryCode='FR';db.profile.country='France';window.SpartanXProfilePreview.render();});
  assert.equal(await image.getAttribute('src'),'https://flagcdn.com/fr.svg');assert.equal(await flag.getAttribute('aria-label'),'France flag');
  await page.evaluate(()=>{db.profile.countryPublic=false;window.SpartanXProfilePreview.render();renderWorkoutFeed();});
  assert.equal(await flag.isVisible(),false);assert.equal(await image.count(),0);assert.equal(await home.locator('.sx-rank-flag').count(),0);
  console.log('PASS: Profile flag aligned with name, equipped avatar badge, unchanged Home card and privacy.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
