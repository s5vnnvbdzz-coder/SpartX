/* SpartanX Year Review — derived from saved sessions only; never writes storage. */
(function(root){
 'use strict';
 const list=value=>Array.isArray(value)?value:[];
 const num=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
 const normalize=name=>String(name||'').trim().replace(/\s+/g,' ');
 const key=name=>normalize(name).toLowerCase();
 function sessionDate(value){
  if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)){
   const [y,m,d]=value.split('-').map(Number),date=new Date(y,m-1,d);
   return date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d?date:null;
  }
  if(value===null||value===undefined||value==='')return null;
  const date=new Date(value);
  return Number.isFinite(date.getTime())?date:null;
 }
 function monday(date){
  // Calculate calendar-day distances in UTC from local dates to avoid DST gaps.
  const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
  const offset=(new Date(day).getUTCDay()+6)%7;
  return day/86400000-offset;
 }
 function longestStreak(weeks){
  let best=0,run=0,previous=null;
  for(const week of [...weeks].sort((a,b)=>a-b)){
   run=previous!==null&&week===previous+7?run+1:1;
   best=Math.max(best,run);previous=week;
  }
  return best;
 }
 function availableYears(sessions,now=new Date()){
  return [...new Set([now.getFullYear(),...list(sessions).map(s=>sessionDate(s?.date)).filter(d=>d&&d<=now).map(d=>d.getFullYear())])].sort((a,b)=>b-a);
 }
 function summarize(sessions,year,options={}){
  const now=options.now||new Date();
  const valid=options.validSet||((s)=>Number.isFinite(Number(s?.weight))&&Number(s.weight)>=0&&Number(s?.reps)>0);
  const canonical=options.canonical||normalize;
  const cardio=options.isCardio||(()=>false);
  const achievements=options.achievements;
  const seen=new Set(),history=new Map(),weeks=new Set(),frequencies=new Map();
  const result={year,workouts:0,duration:0,volume:0,reps:0,sets:0,prCount:0,activeWeeks:0,longestStreak:0,favourite:null,recentPRs:[]};
  const ordered=list(sessions).map((s,index)=>({s,index,date:sessionDate(s?.date)}))
   .filter(x=>x.date&&x.date<=now&&x.date.getFullYear()<=year)
   .sort((a,b)=>a.date-b.date||a.index-b.index);
  for(const {s,date} of ordered){
   if(s.id!==undefined&&s.id!==null&&s.id!==''){
    const id=String(s.id);if(seen.has(id))continue;seen.add(id);
   }
   const grouped=new Map(),inYear=date.getFullYear()===year;
   for(const ex of list(s.exercises)){
    const name=normalize(canonical(ex?.name));if(!name)continue;
    const sets=list(ex?.sets).filter(set=>set&&set.done!==false&&valid(set,name));
    if(!sets.length)continue;
    const k=key(name);
    if(!grouped.has(k))grouped.set(k,{name,sets:[]});
    grouped.get(k).sets.push(...sets);
   }
   if(!grouped.size)continue;
   if(inYear){
    result.workouts++;result.duration+=num(s.duration);weeks.add(monday(date));
   }
   for(const [k,ex] of grouped){
    const strength=!cardio(ex.name);
    if(inYear){
     result.sets+=ex.sets.length;
     if(strength)for(const set of ex.sets){
      if(/isometric/i.test(String(set.type||''))||num(set.durationSeconds)>0)continue;
      result.reps+=num(set.reps);result.volume+=num(set.weight)*num(set.reps);
     }
     const count=frequencies.get(k)||{name:ex.name,sessions:0};
     count.sessions++;frequencies.set(k,count);
    }
    // Use the same persisted-history comparison as the workout logger.
    // Do not count estimates or first-session baselines as actual PRs.
    if(!strength||!achievements)continue;
    const prSets=ex.sets.filter(set=>!/isometric/i.test(String(set.type||''))&&!num(set.durationSeconds))
     .map(set=>({...set,done:true}));
    const entry={name:ex.name,sets:prSets};
    if(inYear){
     for(const rec of achievements.forExercise(entry,history)){
      if(rec.kind!=='oneRm'&&rec.kind!=='repPr')continue;
      result.prCount++;
      result.recentPRs.unshift({name:ex.name,kg:rec.kg,reps:rec.reps,date:date.toISOString()});
      if(result.recentPRs.length>3)result.recentPRs.pop();
     }
    }
    for(const [name,records] of achievements.historyIndex([{exercises:[entry]}])){
     if(!history.has(name))history.set(name,[]);
     history.get(name).push(...records);
    }
   }
  }
  result.activeWeeks=weeks.size;result.longestStreak=longestStreak(weeks);
  result.favourite=[...frequencies.values()].sort((a,b)=>b.sessions-a.sessions||a.name.localeCompare(b.name))[0]||null;
  return result;
 }
 const api=Object.freeze({summarize,availableYears,longestStreak});
 if(typeof module==='object'&&module.exports){module.exports=api;return;}
 root.SXYearReview=api;
 const doc=root.document,byId=id=>doc.getElementById(id);
 const select=byId('sxYearReviewYear'),screen=byId('sxYearReview');
 if(!select||!screen)return;
 const getSessions=()=>{
  // Main logger owns the current database, including edits made since launch.
  if(typeof db!=='undefined'&&Array.isArray(db.sessions))return db.sessions;
  try{return JSON.parse(root.localStorage.getItem('spartx_db')||'{}').sessions||[];}catch(_){return [];}
 };
 const fmt=value=>Number(value).toLocaleString(undefined,{maximumFractionDigits:1});
 const loadFmt=value=>typeof kg==='function'?kg(value):fmt(value)+' kg';
 const timeFmt=seconds=>{const mins=Math.floor(seconds/60);return Math.floor(mins/60)+'h '+String(mins%60).padStart(2,'0')+'m';};
 let origin='home';
 function put(id,value){byId(id).textContent=String(value);}
 function render(){
  const now=new Date(),year=Number(select.value)||now.getFullYear();
  const r=summarize(getSessions(),year,{
   now,validSet:typeof isValidTrackedSet==='function'?isValidTrackedSet:undefined,
   canonical:root.SpartanXCardio?.canonical,isCardio:root.SpartanXCardio?.isCardio,
   achievements:root.SpartanXSessionAchievements
  });
  put('sxYearReviewTitle',year+' Year Review');
  put('sxYearReviewWorkouts',fmt(r.workouts));
  put('sxYearReviewPRs',fmt(r.prCount));
  put('sxYearReviewVolume',loadFmt(r.volume));
  put('sxYearReviewReps',fmt(r.reps));
  put('sxYearReviewTime',timeFmt(r.duration));
  put('sxYearReviewStreak',r.longestStreak+' '+(r.longestStreak===1?'week':'weeks'));
  put('sxYearReviewActiveWeeks',fmt(r.activeWeeks)+' active '+(r.activeWeeks===1?'week':'weeks'));
  put('sxYearReviewFavourite',r.favourite?.name||'—');
  put('sxYearReviewFavouriteCount',r.favourite?r.favourite.sessions+' '+(r.favourite.sessions===1?'session':'sessions'):'No exercises logged');
  const recent=byId('sxYearReviewRecent'),section=byId('sxYearReviewRecentSection');
  recent.replaceChildren();section.hidden=!r.recentPRs.length;
  for(const pr of r.recentPRs){
   const row=doc.createElement('div'),name=doc.createElement('span'),value=doc.createElement('strong');
   row.className='sx-yr-pr';name.textContent=pr.name;value.textContent=loadFmt(pr.kg)+' × '+pr.reps;
   row.append(name,value);recent.append(row);
  }
  byId('sxYearReviewEmpty').hidden=r.workouts>0;
  byId('sxYearReviewData').hidden=!r.workouts;
 }
 function open(){
  origin=doc.querySelector('.screen.active')?.id==='profile'?'profile':'home';
  const now=new Date(),years=availableYears(getSessions(),now);
  select.replaceChildren(...years.map(year=>{const o=doc.createElement('option');o.value=String(year);o.textContent=String(year);return o;}));
  select.value=String(now.getFullYear());render();
  root.spartanxNavigateScreen?.('sxYearReview',{instant:true});
  requestAnimationFrame(()=>byId('sxYearReviewTitle').focus({preventScroll:true}));
 }
 select.addEventListener('change',render);
 doc.querySelectorAll('[data-open-year-review]').forEach(btn=>btn.addEventListener('click',open));
 byId('sxYearReviewBack').addEventListener('click',()=>root.spartanxReturnToScreen?.(origin));
})(typeof window!=='undefined'?window:globalThis);
