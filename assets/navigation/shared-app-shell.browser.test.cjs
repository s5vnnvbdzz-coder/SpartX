'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
 for(const width of [320,390,430]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
  await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'load'});
  await page.waitForFunction(()=>window.spartanxNavigateScreen&&document.querySelector('#toolsReplica')?.shadowRoot);
  const measure=()=>page.evaluate(()=>{const intel=!!document.querySelector('.sx-shell-topbar'),header=document.querySelector(intel?'.sx-shell-topbar':'body>header'),nav=document.querySelector(intel?'nav.bottom-nav':'#trackerNav'),buttons=[...nav.querySelectorAll('button')],r=el=>el.getBoundingClientRect(),style=el=>getComputedStyle(el);return {header:r(header).height,top:r(header).top,nav:r(nav).height,buttons:buttons.map(b=>({h:r(b).height,w:r(b).width,font:style(b.querySelector('small')||b.querySelector('span')).fontSize})),logo:style(header.querySelector(intel?'.sx-shell-wordmark':'#sxBrandHeader .brand')).fontSize,actions:intel?[...header.querySelectorAll('.topbar-actions button,.topbar-actions a')].map(b=>({w:r(b).width,h:r(b).height,radius:style(b).borderRadius})):[],overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};});
  const home=await measure();
  await page.evaluate(()=>window.spartanxNavigateScreen('tools',{instant:true}));
  assert.equal(await page.evaluate(()=>!!document.querySelector('#toolsReplica').shadowRoot.querySelector('#ascensionXToolCard')),false);
  const tiles=await page.evaluate(()=>{const s=document.querySelector('#toolsReplica').shadowRoot,m=s.querySelector('main'),items=[...m.querySelectorAll(':scope > .sx-apex-utility-card')];return {order:items.map(x=>x.getAttribute('aria-labelledby')),rects:items.map(x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}),dashboard:s.querySelector('#sxIntelligenceEntry').getBoundingClientRect().bottom,first:items[0].getBoundingClientRect().top,motion:!!document.querySelector('#sxMotionOpen'),split:!!document.querySelector('#sxSplitOpen'),footerLast:document.querySelector('#tools').lastElementChild.classList.contains('spartanx-page-footer')};});
  assert.deepEqual(tiles.order,['ormTitle','plateTitle','cyclePlannerTitle','531Title']);
  assert.equal(tiles.motion,true);assert.equal(tiles.split,false);assert.equal(tiles.footerLast,true);assert.ok(tiles.dashboard<=tiles.first);
  const [a,b,c,d]=tiles.rects;assert.ok(Math.abs(a.y-b.y)<2&&Math.abs(c.y-d.y)<2&&c.y>a.y&&b.x>a.x&&d.x>c.x);assert.ok(Math.abs(a.w-b.w)<2&&Math.abs(a.w-c.w)<2);

  const geometry=await page.evaluate(()=>[...document.querySelector('#toolsReplica').shadowRoot.querySelectorAll('.sx-apex-utility-card')].map(c=>{const s=getComputedStyle(c),i=getComputedStyle(c.querySelector('.tool-icon'));return {b:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth],r:[s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomLeftRadius,s.borderBottomRightRadius],bg:i.backgroundColor,h:c.getBoundingClientRect().height};}));
  for(const g of geometry){assert.deepEqual(g.b,['1px','1px','1px','1px']);assert.deepEqual(g.r,['13px','13px','13px','13px']);assert.equal(g.bg,'rgba(0, 0, 0, 0)');assert.equal(g.h,geometry[0].h);assert.ok(g.h>=96&&g.h<124,JSON.stringify({width,geometry}));}
  const contained=await page.evaluate(()=>[...document.querySelector('#toolsReplica').shadowRoot.querySelectorAll('.sx-apex-utility-card')].every(c=>{const outer=c.getBoundingClientRect();return [...c.querySelectorAll('.tool-icon,.sx-apex-tool-copy,.card-collapse')].every(e=>{const r=e.getBoundingClientRect();return r.top>=outer.top-1&&r.bottom<=outer.bottom+1&&r.left>=outer.left-1&&r.right<=outer.right+1&&e.scrollWidth<=e.clientWidth+2;});}));
  assert.ok(contained,'Tool labels, icons and chevrons stay inside compact cards');
  for(const [id,title] of [['ormTitle','1RM Calculator'],['plateTitle','Plate Calculator'],['531Title','5/3/1 Calculator']]){
   const tile=page.locator('#toolsReplica section[aria-labelledby="'+id+'"]');
   await tile.locator('.card-collapse').click();
   await page.locator('#sxToolDetail.screen.active').waitFor();
   assert.equal(await page.locator('#sxToolDetailTitle').textContent(),title);
   assert.equal(await page.locator('#trackerNav').isVisible(),false);
   assert.equal(await tile.locator('.card-content').isVisible(),true);
   assert.equal(await page.locator('#toolsReplica .sx-apex-utility-card:visible').count(),1);
   const back=page.locator('#sxToolDetailBack');assert.equal(await back.isVisible(),true);
   assert.equal(await back.evaluate(el=>getComputedStyle(el).borderRadius),'50%');
   assert.ok(Math.abs((await page.locator('body>header').boundingBox()).height-home.header)<1);
   await back.click();await page.locator('#tools.screen.active').waitFor();
   assert.equal(await page.locator('#toolsReplica .sx-apex-utility-card:visible').count(),4);
  }
  await page.locator('#toolsReplica section[aria-labelledby="cyclePlannerTitle"] .card-collapse').click();
  await page.locator('#native531.screen.active').waitFor();await page.locator('#native531Host #plannerBack').click();
  await page.locator('#tools.screen.active').waitFor();
  await page.evaluate(()=>window.spartanxNavigateScreen('profile',{instant:true}));
  assert.equal(await page.locator('#sxBrandHeader').isVisible(),true);
  const profile=await measure();assert.ok(Math.abs(home.header-63)<1,'Shared header is 63px');assert.ok(Math.abs(profile.header-home.header)<1);assert.ok(Math.abs(profile.nav-home.nav)<1);
  await page.evaluate(()=>window.spartanxNavigateScreen('workout',{instant:true}));
  assert.equal(await page.locator('#sxAscensionProgrammeSlot').count(),1);
  for(const path of ['intelligence/?sxIntegrated=1&from=tools','intelligence/goals.html?sxIntegrated=1&from=tools']){
   await page.goto('http://127.0.0.1:4173/'+path,{waitUntil:'load'});
   const m=await measure();assert.ok(Math.abs(m.header-home.header)<1,JSON.stringify(m));assert.ok(Math.abs(m.nav-home.nav)<1,JSON.stringify(m));assert.equal(m.logo,home.logo);
   assert.equal(m.buttons.length,4);for(const [i,b] of m.buttons.entries()){assert.ok(Math.abs(b.h-home.buttons[i].h)<1,JSON.stringify(m));assert.equal(b.font,home.buttons[i].font);}
   for(const a of m.actions){assert.equal(a.radius,'50%');assert.ok(Math.abs(a.w-a.h)<1);}
   await page.evaluate(()=>window.scrollTo(0,500));await page.waitForTimeout(80);const scrolled=await measure();assert.ok(Math.abs(scrolled.top)<2,JSON.stringify(scrolled));assert.ok(m.overflow<=2);
  }
  await page.close();
 }
 console.log('Shared header, mobile navigation, pinned Intelligence and Tools launcher regression passed');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
