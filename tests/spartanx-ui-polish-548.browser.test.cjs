'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [320,390,430,768]){
   const page=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block'});
   const errors=[];
   page.on('pageerror',err=>errors.push(String(err)));
   await page.goto('http://127.0.0.1:4173/',{waitUntil:'load'});
   await page.waitForFunction(()=>!!document.querySelector('#toolsReplica')?.shadowRoot?.querySelector('.sx-tools-calculator-label')&&!!window.SXApexDashboard);
   await page.locator('#rankCollapseToggle').click();
   const xp=page.locator('#rankXpHelp');
   assert(await xp.isVisible(),'Rank XP help visible when expanded');
   assert.equal(await xp.evaluate(el=>el.tagName),'DETAILS');
   await xp.locator('summary').click();
   assert(await xp.evaluate(el=>el.open),'Full XP rules are optional');
   assert.match(await xp.innerText(),/225 \/ 325 \/ 425 \/ 525 XP/);
   const visual=await page.evaluate(()=>{
    const button=document.querySelector('#sxSocialToggle');
    const b=getComputedStyle(button), tiers=[...document.querySelectorAll('#homeRankTiers .rank-tier:not(.earned):not(.current)')];
    return {border:b.borderStyle,buttonHeight:button.getBoundingClientRect().height,
      lockedOpacities:tiers.map(el=>Number(getComputedStyle(el).opacity)),
      overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
   });
   assert(visual.buttonHeight>=34&&visual.border!=='none','Find Athletes is distinguishable');
   assert(visual.lockedOpacities.every(x=>x>=.50),'Locked rank icons remain visible');
   assert(visual.overflow<=2,'Home should not scroll horizontally at '+width);

   await page.locator('#trackerNav [data-screen="tools"]').click();
   const tools=await page.evaluate(()=>{
    const root=document.getElementById('toolsReplica').shadowRoot;
    const card=root.querySelector('#sxIntelligenceEntry');
    const a=root.querySelector('a.sx-intelligence-entry-link');
    const st=getComputedStyle(a);
    return {title:card?.querySelector('h2')?.textContent,
      formerKicker:card?.textContent?.includes('ATHLETE INTELLIGENCE · CONNECTED TRAINING'),
      section:root.querySelector('.sx-tools-calculator-label')?.textContent,
      buttonBackground:st.backgroundImage,
      count:root.querySelectorAll('.sx-apex-utility-card').length};
   });
   assert.equal(tools.title,'Your Athlete Dashboard');
   assert.equal(tools.formerKicker,false);
   assert.equal(tools.section,'CALCULATORS');
   assert.match(tools.buttonBackground,/gradient/i);
   assert(tools.count>=4);
   const buttonParity=await page.evaluate(()=>{
    const root=document.querySelector('#toolsReplica').shadowRoot;
    const intelligence=getComputedStyle(root.querySelector('.sx-intelligence-entry-link'));
    const motion=getComputedStyle(document.querySelector('#sxMotionOpen'));
    const fields=['minHeight','borderRadius','borderTopWidth','fontSize','fontWeight','letterSpacing','backgroundImage','color'];
    return Object.fromEntries(fields.map(k=>[k,[intelligence[k],motion[k]]]));
   });
   for(const [property,[one,two]] of Object.entries(buttonParity))
    assert.equal(one,two,'Intelligence and Motion Analysis match '+property+': '+JSON.stringify(buttonParity));

   await page.locator('#trackerNav [data-screen="workout"]').click();
   const hub=await page.evaluate(()=>{
    const stack=document.querySelector('#sxProgrammeStack');
    const slots=[...stack.children].filter(x=>x.hasAttribute('data-training-category')).map(x=>x.id);
    return {slots,columns:getComputedStyle(stack).gridTemplateColumns.split(' ').length};
   });
   assert.deepEqual(hub.slots.slice(0,4),['sx531ProgrammeSlot','sxAscensionProgrammeSlot','sxAestheticProgrammeSlot','sxHybridProgrammeSlot'],'Preserve original programme order');
   assert.equal(hub.columns,2);

   if(width===390){
    await page.evaluate(()=>{
     const stack=document.querySelector('#sxProgrammeStack');
     for(const label of ['Alpha','Beta']){
      const d=document.createElement('div');d.id='sx-test-'+label;d.dataset.trainingCategory='powerlifting';d.className='sx-hub-programme';
      d.innerHTML='<section class="sx-programme-card"><div class="sx-programme-kicker">POWERLIFTING</div><h3 class="sx-programme-title">'+label+'</h3><button class="sx-programme-continue" type="button">Continue</button></section>';
      stack.appendChild(d);
     }
    });
    const dot=await page.locator('#sx-test-Alpha .sx-programme-kicker').evaluate(x=>getComputedStyle(x,'::before').backgroundColor);
    assert.match(dot,/239, 68, 68|rgb\(239, 68, 68\)/,'Configured programmes display red dot');
    let warned=0;
    page.once('dialog',async d=>{warned++;assert.match(d.message(),/more than one active training programme/i);await d.dismiss()});
    await page.locator('#sx-test-Alpha button').click();
    assert.equal(warned,1);
    page.once('dialog',async d=>{warned++;await d.accept()});
    await page.locator('#sx-test-Alpha button').click();
    assert.equal(warned,2);
    await page.locator('#sx-test-Alpha button').click();
    assert.equal(warned,2,'Confirmation is once per programme each tab session');
   }
   assert.equal(errors.length,0,'No runtime errors: '+errors.join('; '));
   await page.close();
  }
  console.log('PASS Build 548: rank help, locked icons, Tools parity, original Hub order and multiple-programme advisory');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
