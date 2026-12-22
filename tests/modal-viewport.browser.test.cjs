'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
(async()=>{
 for(const [type,device] of [[chromium,'Pixel 7'],[webkit,'iPhone 13']]){
  const browser=await type.launch({headless:true});
  try{
   const page=await browser.newPage({...devices[device],serviceWorkers:'block'});
   await page.addInitScript(()=>{
    const key='ascensionx_strength_v1';
    if(localStorage.getItem(key))return;
    const lifts=['Back Squat','Bench Press','Deadlift'],id='2026-01-01T12:00:00.000Z';
    localStorage.setItem(key,JSON.stringify({profile:{max:{'Back Squat':185,'Bench Press':160,Deadlift:215},tmPct:95,rounding:2.5,unit:'kg'},cycle:{created:id,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,5])),currentWeek:5},logs:[]}));
   });
   await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'load'});
   await page.waitForFunction(()=>typeof window.SXModalViewport?.isOpen==='function'&&typeof window.spartanxOpenAscensionWorkoutPopup==='function');
   await page.evaluate(()=>{switchScreen('workout',{instant:true});window.spartanxOpenAscensionWorkoutPopup('Back Squat');});
   await page.waitForFunction(()=>document.documentElement.classList.contains('sx-modal-open'));
   const bounds=await page.evaluate(()=>{
    const b=document.querySelector('#sxAscContinueLoad').getBoundingClientRect();
    return {bottom:b.bottom,top:b.top,height:innerHeight,nav:getComputedStyle(document.querySelector('#trackerNav')).display,overflow:getComputedStyle(document.documentElement).overflowY};
   });
   assert.equal(bounds.nav,'none');assert.equal(bounds.overflow,'hidden');assert(bounds.bottom<=bounds.height+1&&bounds.top>=0,'Load button inside viewport');
   const scroll=page.locator('#sxAscContinueDialog .sx-asc-scroll');
   await scroll.evaluate(el=>{const filler=document.createElement('div');filler.style.height='1600px';el.append(filler);el.scrollTop=0;});
   const outcome=await scroll.evaluate(el=>{const before=scrollY;el.scrollTop=200;const evt=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true,composed:true});el.dispatchEvent(evt);const internal=el.scrollTop;el.scrollTop=el.scrollHeight;const edge=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true,composed:true});el.dispatchEvent(edge);const outside=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true,composed:true});document.querySelector('main').dispatchEvent(outside);return {before,after:scrollY,internal,allowed:!evt.defaultPrevented,edge:edge.defaultPrevented,outside:outside.defaultPrevented};});
   assert(outcome.internal>0&&outcome.allowed&&outcome.edge&&outcome.outside);assert.equal(outcome.before,outcome.after);
   await page.evaluate(()=>{const e=document.createElement('div');e.id='qaNested';e.setAttribute('aria-modal','true');e.style.cssText='position:fixed;inset:0;z-index:999999';document.body.append(e);window.SXModalViewport.refresh();document.querySelector('#sxAscContinueCancel').click();});
   const nested=await page.evaluate(()=>{
    const el=document.getElementById('qaNested');
    return {exists:!!el,rects:el?.getClientRects().length,
     fixed:el?getComputedStyle(el).position:null,
     aria:el?.getAttribute('aria-modal'),
     closed:document.getElementById('sxAscContinueBackdrop')?.hidden,
     open:window.SXModalViewport.isOpen(),
     documentLocked:document.documentElement.classList.contains('sx-modal-open')};
   });
   console.log('NESTED MODAL STATE',device,nested);
   assert(nested.open,'Nested modal must retain viewport ownership: '+JSON.stringify(nested));
   await page.evaluate(()=>{document.querySelector('#qaNested').remove();window.SXModalViewport.refresh();});
   assert(!(await page.evaluate(()=>window.SXModalViewport.isOpen())));
   assert(await page.locator('#trackerNav').isVisible());
   // The set-type picker belongs to the Active Workout screen, not the
   // underlying Workout/Continue screen used above. Test its real context.
   await page.evaluate(()=>{switchScreen('activeWorkout',{instant:true});const e=document.querySelector('#setTypeSheet');e.classList.add('is-open');e.setAttribute('aria-hidden','false');window.SXModalViewport.refresh();});
   const sheet=await page.evaluate(()=>{
    const el=document.getElementById('setTypeSheet');
    const ancestors=[];for(let x=el;x&&ancestors.length<8;x=x.parentElement){
     ancestors.push({id:x.id,tag:x.tagName,hidden:x.hidden,aria:x.getAttribute('aria-hidden'),
      display:getComputedStyle(x).display,visibility:getComputedStyle(x).visibility});
    }
    return {rects:el.getClientRects().length,open:window.SXModalViewport.isOpen(),
     ancestors,documentLocked:document.documentElement.classList.contains('sx-modal-open')};
   });
   console.log('SET TYPE SHEET STATE',device,JSON.stringify(sheet));
   assert(sheet.open,'Set type sheet must claim modal viewport ownership: '+JSON.stringify(sheet));
   assert(!(await page.locator('#trackerNav').isVisible()));
   await page.evaluate(()=>{const e=document.querySelector('#setTypeSheet');e.classList.remove('is-open');e.setAttribute('aria-hidden','true');window.SXModalViewport.refresh();});
   assert(!(await page.evaluate(()=>window.SXModalViewport.isOpen())));
   // Regression for the iPhone screen recording: the workout moves, not
   // the shared header, nav or document, even during repeated scrolling.
   await page.evaluate(()=>{
    work=['Back Squat','Bench Press','Deadlift','Leg Press','Triceps Pushdown','Rear Delt Reverse Fly','Machine Chest Fly'].map(name=>({name,rest:120,notes:'',sets:Array.from({length:3},()=>({type:'Working Set',weight:'25',reps:'15',rpe:'7',done:false}))}));
    sessionActive=true;editingSessionId=null;activeCycle=null;sessionStarted=Date.now();renderWork();
   });
   await page.waitForFunction(()=>sxActiveWorkoutScrollOwner().id==='activeWorkout'&&document.querySelector('#activeWorkout').scrollHeight>document.querySelector('#activeWorkout').clientHeight+500);
   const geometry=()=>page.evaluate(()=>{
    const p=document.getElementById('activeWorkout'),n=document.getElementById('trackerNav').getBoundingClientRect(),h=document.querySelector('body>header').getBoundingClientRect();
    const rest=document.getElementById('floatingRestTimer'),r=rest.getBoundingClientRect();
    return {scroll:p.scrollTop,root:scrollY,navBottom:n.bottom,navTop:n.top,navHeight:n.height,headerTop:h.top,headerBottom:h.bottom,paneTop:p.getBoundingClientRect().top,paneBottom:p.getBoundingClientRect().bottom,viewport:innerHeight,restTop:rest.classList.contains('hidden')?null:r.top};
   });
   const initial=await geometry();
   assert(initial.navHeight>0&&Math.abs(initial.navBottom-initial.viewport)<=2&&Math.abs(initial.headerTop)<=2,JSON.stringify(initial));
   const verifyChrome=g=>{
    assert(Math.abs(g.root)<=1&&Math.abs(g.navBottom-g.viewport)<=2&&Math.abs(g.headerTop)<=2,JSON.stringify(g));
    assert(Math.abs(g.navTop-initial.navTop)<=2&&Math.abs(g.navHeight-initial.navHeight)<=1&&Math.abs(g.headerBottom-initial.headerBottom)<=2,JSON.stringify(g));
    assert(Math.abs(g.paneTop-g.headerBottom)<=2&&Math.abs(g.paneBottom-(g.restTop??g.navTop))<=2,JSON.stringify(g));
   };
   verifyChrome(initial);
   const samples=await page.evaluate(async()=>{
    const pane=document.getElementById('activeWorkout'),nav=document.getElementById('trackerNav'),header=document.querySelector('body>header'),samples=[];
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    for(const top of [150,300,600,900,300,pane.scrollHeight,0,300]){
     pane.scrollTop=top;
     await frame();await frame();
     const n=nav.getBoundingClientRect(),h=header.getBoundingClientRect(),p=pane.getBoundingClientRect();
     samples.push({scroll:pane.scrollTop,root:scrollY,navBottom:n.bottom,navTop:n.top,navHeight:n.height,headerTop:h.top,headerBottom:h.bottom,paneTop:p.top,paneBottom:p.bottom,viewport:innerHeight,restTop:null});
    }
    return samples;
   });
   assert(Math.max(...samples.map(s=>s.scroll))>900&&samples.at(-1).scroll>=299,JSON.stringify(samples));
   samples.forEach(verifyChrome);
   await page.evaluate(()=>{openSetTypeSheet(0,0);window.SXModalViewport.refresh();});
   assert(!(await page.locator('#trackerNav').isVisible()));
   const locked=await page.evaluate(()=>{
    const pane=document.getElementById('activeWorkout'),before=pane.scrollTop;
    const event=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true,composed:true});
    pane.dispatchEvent(event);return {blocked:event.defaultPrevented,offset:before,after:pane.scrollTop};
   });
   assert(locked.blocked&&locked.offset===locked.after);
   await page.evaluate(()=>{closeSetTypeSheet();window.SXModalViewport.refresh();});
   await page.waitForFunction(()=>!window.SXModalViewport.isOpen()&&document.querySelector('#trackerNav').getBoundingClientRect().height>0);
   const afterSheet=await geometry();verifyChrome(afterSheet);assert(Math.abs(afterSheet.scroll-300)<=2,JSON.stringify(afterSheet));
   await page.evaluate(()=>document.querySelector('#exerciseList input.done').click());
   await page.waitForFunction(()=>{const r=document.getElementById('floatingRestTimer'),p=document.getElementById('activeWorkout');return !r.classList.contains('hidden')&&Math.abs(p.getBoundingClientRect().bottom-r.getBoundingClientRect().top)<=2;});
   verifyChrome(await geometry());
   await page.evaluate(()=>document.getElementById('restClose').click());
   await page.waitForFunction(()=>Math.abs(document.getElementById('activeWorkout').getBoundingClientRect().bottom-document.getElementById('trackerNav').getBoundingClientRect().top)<=2);
   const beforeHistory=await geometry();verifyChrome(beforeHistory);
   await page.evaluate(()=>{sxScrollActiveWorkoutTo(300);showExercisePR('Back Squat');});
   await page.waitForFunction(()=>document.querySelector('.screen.active').id==='exerciseHistoryScreen');
   await page.evaluate(()=>document.getElementById('closeExerciseHistory').click());
   await page.waitForFunction(()=>document.querySelector('.screen.active').id==='activeWorkout'&&Math.abs(sxActiveWorkoutScrollTop()-300)<=2);
   verifyChrome(await geometry());
   assert(await page.evaluate(()=>work.length===7&&work[0].sets[0].done&&!work[0].sets[1].done));
   console.log('PASS stationary active-workout chrome, scroll, rest and history restoration '+device);
   console.log('PASS modal viewport '+device);
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exit(1)});
