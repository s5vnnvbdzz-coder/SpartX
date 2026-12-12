'use strict';
/* Local Playwright smoke for compact gaming workout-feed profile cards.
 * Run via the theme browser workflow with a local HTTP server at :4173.
 */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
async function run(){
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:4173/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.SpartanXXP?.calculate==='function'
    &&typeof renderWorkoutFeed==='function'&&typeof window.SpartanXSocial?.cardStatsMarkup==='function');
  await page.evaluate(()=>{
   localStorage.setItem('spartanx_profile_cards_enabled_v1','true');
   localStorage.setItem('spartanx_prestige_level_v1','1');
   db.profile={...db.profile,name:'QA Athlete',countryPublic:true,countryCode:'GB',
    country:'United Kingdom',standard:'male'};
   db.sessions=[{id:'compact-layout-test',date:'2026-11-21T15:00:00.000Z',
    name:'Bench Press - Week 4',duration:4800,volume:750,
    exercises:[{name:'Back Squat',sets:[{weight:150,reps:5,done:true,type:'Working Set'}]}]}];
   renderWorkoutFeed();
  });
  const card=page.locator('#workoutFeed .sx-gamer-card.sx-with-session-log').first();
  await card.waitFor({timeout:15000});
  for(const width of [390,320,430,768]){
   await page.setViewportSize({width,height:844});
   const m=await card.evaluate(card=>{
    const rect=el=>{if(!el)return null;const r=el.getBoundingClientRect();
     return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,center:r.left+r.width/2}};
    const social=card.querySelector('.sx-feed-social-metrics');
    const emblem=card.querySelector('.sx-gamer-emblem.sx-portrait-frame-slot');
    const flag=card.querySelector('.sx-portrait-country-flag');
    const top=card.querySelector('.sx-gamer-top');
    const rank=card.querySelector('.sx-rank-line');
    const pr=card.querySelector('.sx-best-pr-line');
    const session=card.querySelector('.sx-session-log');
    const followers=social?.querySelector('[data-sx-social-jump="followers"]');
    const following=social?.querySelector('[data-sx-social-jump="following"]');
    const border=(el,side)=>getComputedStyle(el)[side==='top'?'borderTopWidth':'borderBottomWidth'];
    const font=el=>Number.parseFloat(getComputedStyle(el).fontSize);
    return {
     card:rect(card),outer:rect(card.closest('.workout-feed-card--profile')),
     name:rect(card.querySelector('.sx-gamer-top>strong')),
     rank:rect(rank),rankText:rect(rank.querySelector('b')),pr:rect(pr),
     prestige:rect(card.querySelector('.sx-gamer-prestige')),
     emblem:rect(emblem),frame:rect(emblem?.querySelector('.sx-rank-portrait-frame')),flag:rect(flag),flagImage:rect(flag?.querySelector('img')),
     social:rect(social),session:rect(session),
     followers:rect(followers),following:rect(following),
     followerLabelSize:font(followers),followerNumberSize:font(followers?.querySelector('strong')),
     followingLabelSize:font(following),followingNumberSize:font(following?.querySelector('strong')),
     topDisplay:getComputedStyle(top).display,
     separators:{rankTop:border(rank,'top'),rankBottom:border(rank,'bottom'),prTop:border(pr,'top'),prBottom:border(pr,'bottom'),sessionTop:border(session,'top')},
     socialDisplay:getComputedStyle(social).display,
     socialAlignment:getComputedStyle(social).justifyContent,
     socialGap:parseFloat(getComputedStyle(social).columnGap),
     socialToSessionGap:rect(session).y-rect(social).bottom,
     socialTapHeight:Math.min(rect(followers).h,rect(following).h),
     flagWithinEmblem:emblem?.contains(flag),
     flagInRank:rank?.contains(flag),
     flagLoaded:!!flag?.querySelector('img[src*="ranks/flags/gb.svg"]'),
     socialLinks:social?.querySelectorAll('button[data-sx-social-jump]').length,
     prestigeAction:card.querySelector('.sx-gamer-prestige')?.hasAttribute('data-open-prestige-showcase'),
     scrollOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
     lineDirection:getComputedStyle(rank).flexDirection,
     sessionTitle:session?.querySelector('.sx-session-title')?.textContent?.trim()
    };
   });
   assert(m.flagLoaded&&m.flagWithinEmblem&&!m.flagInRank,'Country flag restored beneath portrait, not in rank line: '+width);
   assert.equal(m.socialLinks,2,'Follower and Following buttons survive reflow');
   assert.equal(m.topDisplay,'contents','Name and prestige use compact grid, not a separate bordered row');
   assert.deepEqual(m.separators,{rankTop:'0px',rankBottom:'0px',prTop:'1px',prBottom:'0px',sessionTop:'1px'},
    'Approved layout: one divider above PR, one above workout title: '+JSON.stringify(m));
   assert(m.pr.w>40&&m.session.w>m.pr.w,'PR and full-width session dividers remain visible');
   assert.equal(m.socialDisplay,'none','Home feed hides redundant social metrics; the underlying two buttons remain present');
   assert(m.social.w===0&&m.social.h===0,'Hidden social metrics consume no layout space');
   assert(m.prestigeAction,'Prestige Showcase button remains interactive');
   assert.equal(m.sessionTitle,'Bench Press - Week 4','Saved workout remains unchanged');
   assert.equal(m.lineDirection,'column','Rank stacks directly beneath name');
   assert(m.rank.y>=m.name.y && m.rank.y-m.name.y<48,'Rank moves directly under name: '+JSON.stringify(m));
   assert(m.pr.y>m.rank.y && m.pr.y-m.name.y<112,'Compound PR follows rank near header: '+JSON.stringify(m));
   assert(m.prestige.bottom<=m.rank.y+2&&m.name.right<=m.prestige.x+2,'Prestige stays in the name row above rank: '+JSON.stringify(m));
   assert(Math.abs(m.flag.center-m.emblem.center)<3,'Country flag centred underneath rank frame: '+JSON.stringify(m));
   assert(m.frame&&m.flagImage&&m.flagImage.y>=m.frame.bottom-4&&m.flagImage.bottom<=m.emblem.bottom+2,'Visible country flag sits beneath portrait artwork inside the compact frame: '+JSON.stringify(m));
   assert(m.flag.bottom<=m.session.y+10,'Flag should not collide with the session row: '+JSON.stringify(m));
   assert(m.pr.bottom<=m.session.y+2,'PR ends above the workout title: '+JSON.stringify(m));
   assert(m.scrollOverflow<=2,'No sideways scroll at '+width+'px: '+JSON.stringify(m));
   // The Compound PR rotates through three lifts. In particular, the
   // two-word Bench Press must remain on ONE line at every phone size.
   for(const label of ['BENCH PRESS · 160 kg','BENCH PRESS · 162.5 kg',
    'SQUAT · 185 kg','DEADLIFT · 215 kg']){
    const detail=await card.evaluate((element,value)=>{
     const pr=element.querySelector('[data-sx-compound-pr]');
     const rank=element.querySelector('.sx-rank-line>b');
     const crest=element.querySelector('.sx-gamer-prestige');
     const cardBounds=element.getBoundingClientRect();
     pr.textContent=value;
     const range=document.createRange();
     range.selectNodeContents(pr);
     const lines=Array.from(range.getClientRects());
     const rendered=range.getBoundingClientRect();
     const badge=crest.getBoundingClientRect();
     const overlap=rendered.left<badge.right&&rendered.right>badge.left
      &&rendered.top<badge.bottom&&rendered.bottom>badge.top;
     return {
      label:value,lineCount:lines.length,renderedRight:rendered.right,
      cardRight:cardBounds.right,overlapsPrestige:overlap,
      prFont:parseFloat(getComputedStyle(pr).fontSize),
      rankFont:parseFloat(getComputedStyle(rank).fontSize),
      whiteSpace:getComputedStyle(pr).whiteSpace
     };
    },label);
    assert.equal(detail.lineCount,1,'Compound PR must stay on one line: '+width+'px '+JSON.stringify(detail));
    assert.equal(detail.whiteSpace,'nowrap','Prescribe single-line compound PR');
    assert(Math.abs(detail.prFont-detail.rankFont)<.1,
     'Rank and PR values use identical font sizes: '+JSON.stringify(detail));
    assert(!detail.overlapsPrestige,'PR must not overlap prestige: '+JSON.stringify(detail));
    assert(detail.renderedRight<=detail.cardRight+1,
     'Compound PR must fit within card edge: '+JSON.stringify(detail));
   }
   if(width===390){
    assert(m.card.h<240,'Gaming card should be visibly shorter: '+JSON.stringify(m));
    assert(m.outer.h<275,'Full feed container should shrink from screenshot proportions: '+JSON.stringify(m));
    await card.screenshot({path:'gaming-profile-compact-390.png'});
   }
  }
  console.log('PASS: approved compact feed card, hidden social metrics, dividers, portrait alignment and four lift labels at 4 widths');
  if(errors.length)console.log('Browser warnings:',errors.slice(0,5));
 }catch(e){
  try{await page.screenshot({path:'gaming-profile-compact-failure.png'})}catch(_){}
  console.error('Page errors:',errors.slice(-10));
  throw e;
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exit(1)});
