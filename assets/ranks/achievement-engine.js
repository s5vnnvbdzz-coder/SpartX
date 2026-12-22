/* Read-only achievement evaluation; only achievement ownership is persisted.
 * Never modify CORE, training loads, sessions, XP, or programme state. */
(function(root){
'use strict';
const KEY='spartanx_expanded_achievements_v1',medals=['Bronze','Silver','Gold','Platinum'];
const SBD=['squat','bench','deadlift'],LIFTS={squat:'Back Squat',bench:'Bench Press',deadlift:'Deadlift',ohp:'Overhead Press'};
const male=[[1,1.5,2,2.5],[.75,1,1.5,2],[1.25,1.75,2.25,3],[.5,.75,1,1.25],[3,4,5,6]];
// Female thresholds are provisional SpartanX achievement targets, not competition standards.
const female=[[.75,1.25,1.75,2],[.4,.6,.8,1.2],[1,1.5,2,2.5],[.3,.45,.65,.85],[2.15,3.35,4.55,5.7]];
const defs=[['hours','Training Time','clock',[50,100,250,500],'hrs'],['weeks','Consistent Training Weeks','calendar',[4,12,26,52],'weeks']];
const strength=[['squat',"Titan's Foundation",'shield'],['bench','The Iron Press','barbell'],['deadlift','Earth Shaker','mountain'],['ohp','Atlas','up'],['total','Spartan Total','swords']];
const special=[
 ['first','The First Step','footprints','Complete your first saved strength workout.'],
 ['forged','Forged in Iron','anvil','Record at least 100 kg in a completed working set of each of squat, bench and deadlift.'],
 ['club500','The 500 Club','shield','Reach 500 kg combined from your best logged squat, bench and deadlift singles.'],
 ['club600','The 600 Club','shield','Reach 600 kg combined from your best logged squat, bench and deadlift singles.'],
 ['club700','The 700 Club','shield','Reach 700 kg combined from your best logged squat, bench and deadlift singles.'],
 ['renaissance','Iron Renaissance','flame','Improve a previous compound single within 28 days of returning after at least 28 days without a saved workout.'],
 ['complete','The Complete Athlete','swords','Complete powerlifting, bodybuilding and powerbuilding programmes.'],
 ['discipline','Master of Discipline','calendar','Complete every required session in a full programme.'],
 ['veteran','Spartan Veteran','award','Accumulate 52 qualifying training weeks.'],
 ['elite','Spartan Elite','crown','Reach Platinum in all four original lifetime paths.'],
 ['trifecta','The Trifecta','trifecta','Improve all three SBD estimated max records against pre-cycle baselines within the same AscensionX cycle.']
];
const positive=x=>Number.isFinite(Number(x))&&Number(x)>0?Number(x):0;
const day=x=>{if(typeof x!=='string'||!x.trim())return '';if(/^\d{4}-\d{2}-\d{2}$/.test(x))return Number.isFinite(Date.parse(x))?x:'';const d=new Date(x);return Number.isFinite(+d)?[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'):''};
const monday=x=>{const d=new Date(x+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)};
const when=x=>typeof x==='string'&&x.trim()?Date.parse(x):NaN;
// Explicit saved working-set types; warm-ups, incomplete sets and holds stay excluded.
const setOK=s=>s?.done===true&&positive(s.reps)>0&&Number.isInteger(Number(s.reps))&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&['working set','top set','t','backdown set','b','failure set','f'].includes(String(s.type||'').trim().toLowerCase());
// Exact main-lift identities and unambiguous aliases already used in SpartanX.
// Do not use substring matches: incline/close-grip bench, front/box/hack/Smith
// squat, trap-bar/RDL and other assistance movements must never qualify.
const canonical=value=>String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function identity(name){
 const words=canonical(name).replace(/\bbenchpress\b/g,'bench press').replace(/\bsquats\b/g,'squat').replace(/\bdeadlifts\b/g,'deadlift').replace(/\bbb\b/g,'barbell').split(' ');
 const only=allowed=>words.every(w=>allowed.includes(w));
 if(words.includes('squat')&&only(['squat','back','barbell','high','low','bar']))return 'squat';
 if(words.includes('bench')&&only(['bench','press','barbell','flat']))return 'bench';
 if(words.includes('deadlift')&&only(['deadlift','conventional','sumo','barbell'])){
  if(words.includes('sumo')&&words.includes('conventional'))return null;
  return words.includes('sumo')?'deadlift:sumo':words.includes('conventional')?'deadlift:conventional':'deadlift';
 }
 if((words.includes('ohp')||words.includes('overhead')&&words.includes('press'))&&only(['overhead','press','ohp','barbell','standing']))return 'ohp';
 return null;
}
const kind=name=>identity(name)?.split(':')[0]||null;
const unchecked=v=>v===false||v===0||v==='false'||v==='0';
const checked=v=>v===true||v===1||v==='true'||v==='1';
const warmup=s=>/^(?:w|warm ?up(?: set)?(?: \d+)?)$/.test(canonical(s?.type||s?.label));
// Saved main-lift work is evidence even on secondary/technique days. For
// single-only badges, an explicitly completed warm-up single is also actual
// weight lifted. Never count warm-ups toward working-set or progression metrics.
function actualSet(s){
 const type=canonical(s?.type||s?.label);
 return !!s&&positive(s.weight)>0&&positive(s.reps)>0&&Number.isInteger(Number(s.reps))&&
  !unchecked(s.done)&&!unchecked(s.completed)&&!checked(s.failed)&&
  !/^(?:failed(?: set| attempt)?(?: \d+)?|hold|static hold|isometric hold)$/.test(type)&&
  (!warmup(s)||(Number(s.reps)===1&&(checked(s.done)||checked(s.completed))));
}
function recordDate(record){
 for(const raw of [record?.date,record?.completedAt,record?.startedAt,record?.createdAt,record?.timestamp]){
  if(raw==null||raw==='')continue;
  let n;
  if(typeof raw==='number'||/^\d{10,13}$/.test(String(raw))){
   n=Number(raw);if(n>=1e9&&n<1e11)n*=1000;
   if(n<1e11)continue;
  }else n=Date.parse(raw);
  if(Number.isFinite(n)&&Number.isFinite(new Date(n).getTime()))return n;
 }
 return NaN;
}
const measureDay=value=>{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return '';
 const n=Date.parse(value);return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?value:'';
};
function bodyweightEvidence(session,date,measurements){
 const captured=positive(session.achievementBodyweightKg);
 if(captured)return {bodyweight:captured,bodyweightSource:'workout',bodyweightDate:day(new Date(date).toISOString())};
 const workoutDay=day(typeof session.date==='string'?session.date:new Date(date).toISOString())||day(new Date(date).toISOString());
 const target=Date.parse(workoutDay);
 let best=null;
 for(const item of Array.isArray(measurements)?measurements:[]){
  const d=measureDay(item?.date),kg=positive(item?.values?.bodyweight);
  if(!d||!kg)continue;
  const distance=Math.abs(Date.parse(d)-target);
  if(!best||distance<best.distance||distance===best.distance&&d<best.bodyweightDate)best={bodyweight:kg,bodyweightSource:'measurement',bodyweightDate:d,distance};
 }
 return best||{bodyweight:0,bodyweightSource:null,bodyweightDate:null};
}
function uniqueSessions(sessions){
 const seen=new Set();return (Array.isArray(sessions)?sessions:[]).filter(s=>{
  if(!s||!Array.isArray(s.exercises))return false;
  if(s.id!=null){const key=String(s.id);if(seen.has(key))return false;seen.add(key);}
  return true;
 });
}
function completedTraining(s,isCardio){return s.exercises.some(ex=>!isCardio(ex.name)&&(ex.sets||[]).some(setOK))}
function records(sessions,measurements,ascension){
 const result=[],linked=new Set();
 for(const session of sessions){
  const date=recordDate(session);if(!Number.isFinite(date))continue;
  const evidence=bodyweightEvidence(session,date,measurements);
  for(const ex of session.exercises){
   const comparison=identity(ex.name||ex.exerciseName),lift=comparison?.split(':')[0];if(!lift)continue;
   const link=ex.ascensionLink;
   if(link?.cycleId)linked.add(JSON.stringify([link.cycleId,Number(link.week),lift,date]));
   const technical=!!(ex.sxPrimarySubstitution||ex.sxStrengthSizeCompanion?.weakPointTechnique||ex.sxPowerbuildingSupport?.weakPointTechnique);
   for(const s of Array.isArray(ex.sets)?ex.sets:[]){
    if(!actualSet(s))continue;
    const reps=Number(s.reps),kg=Number(s.weight);
    const cycle=kind(link?.lift)===lift&&Number.isFinite(when(link.cycleId))&&Number.isInteger(Number(link.week))&&Number(link.week)>=1&&Number(link.week)<=6&&date>=when(link.cycleId)?link.cycleId:null;
    result.push({lift,comparison,date,cycle,week:Number(link?.week)||null,kg,reps,estimate:reps<=8?(reps===1?kg:kg*(1+reps/30)):null,technical,warmup:warmup(s),comparable:setOK(s)&&!warmup(s),...evidence});
   }
  }
 }
 // Standalone AscensionX history has actual sets in its own log. Native
 // mirrored rows are never fallback evidence after editing/deletion.
 for(const log of Array.isArray(ascension?.logs)?ascension.logs:[]){
  if(!log||(log.sourceSessionId!=null&&String(log.sourceSessionId)!=='')||canonical(log.source)==='spartanx')continue;
  const comparison=identity(log.lift),lift=comparison?.split(':')[0],date=recordDate(log);
  if(!lift||!Number.isFinite(date)||linked.has(JSON.stringify([log.cycleId,Number(log.week),lift,date])))continue;
  const evidence=bodyweightEvidence(log,date,measurements);
  for(const s of Array.isArray(log.sets)?log.sets:[]){
   if(!actualSet(s)||!(checked(s.done)||checked(s.completed)||(s.done==null&&s.completed==null&&log.setsComplete===true)))continue;
   result.push({lift,comparison,date,kg:Number(s.weight),reps:Number(s.reps),standalone:true,warmup:warmup(s),...evidence});
  }
 }
 return result;
}
function weeklyCount(sessions,ascension,prefs,isCardio){
 const calendar=new Map(),linked=new Map(),sourceById=new Map(sessions.filter(s=>s.id!=null).map(s=>[String(s.id),s]));
 const get=(id,week)=>{const key=id+'|'+week;if(!linked.has(key))linked.set(key,{id,week,sessions:new Set(),logs:[],dates:new Set()});return linked.get(key)};
 const valid=(id,w)=>Number.isFinite(when(id))&&Number.isInteger(Number(w))&&Number(w)>=1&&Number(w)<=6;
 for(const s of sessions){
  const d=day(s.date);if(!d||!completedTraining(s,isCardio))continue;
  const w=monday(d);if(!calendar.has(w))calendar.set(w,{days:new Set(),linked:false});
  const row=calendar.get(w);row.days.add(d);
  for(const ex of s.exercises){
   const l=ex.ascensionLink||ex.sxPowerbuildingSupport||ex.sxStrengthSizeCompanion;
   if(!valid(l?.cycleId,l?.week))continue;
   row.linked=true;const g=get(l.cycleId,Number(l.week));g.sessions.add(s);g.dates.add(d);
  }
 }
 for(const log of Array.isArray(ascension?.logs)?ascension.logs:[]){
  if(!valid(log?.cycleId,log?.week)||log.setsComplete!==true)continue;
  if(log.sourceSessionId!=null&&!sourceById.has(String(log.sourceSessionId)))continue;
  const d=day(log.date);if(!d)continue;
  const w=monday(d);if(!calendar.has(w))calendar.set(w,{days:new Set(),linked:true});else calendar.get(w).linked=true;
  const g=get(log.cycleId,Number(log.week));g.logs.push(log);g.dates.add(d);
 }
 const qualified=new Set([...calendar].filter(([,v])=>!v.linked&&v.days.size>=3).map(([w])=>w));
 const completed=new Map();
 // Reuse the read-only XP prescription verifier. Do not count legacy waivers
 // as adherence. Archived configurations with no stored schedule are excluded.
 for(const g of linked.values()){
  const active=ascension?.cycle?.created===g.id;
  const cfg=prefs?.[g.id];
  if(!root.SpartanXXP?.calculate||!active||!Array.isArray(ascension.cycle.exercises)||!cfg||!g.dates.size)continue;
  const scoped={...ascension,logs:g.logs};
  const score=root.SpartanXXP.calculate([...g.sessions],scoped,prefs);
  if(score.completedWeeks!==1||score.legacyBonusWeeks!==0)continue;
  const w=monday([...g.dates].sort().at(-1));qualified.add(w);
  if(!completed.has(g.id))completed.set(g.id,new Set());completed.get(g.id).add(g.week);
 }
 return {weekDates:[...qualified].sort(),weeks:qualified.size,discipline:[...completed.values()].some(x=>[1,2,3,4,5,6].every(w=>x.has(w)))};
}
function trifecta(rows){
 const groups=new Map();
 for(const r of rows){
  if(!r.cycle||!SBD.includes(r.lift))continue;
  if(!groups.has(r.cycle))groups.set(r.cycle,new Map());
  const g=groups.get(r.cycle);
  if(!g.has(r.comparison)||g.get(r.comparison).estimate<r.estimate)g.set(r.comparison,r);
 }
 for(const [id,g] of groups){
  // Explicit conventional/sumo records may count for weight badges, but an
  // estimated progression comparison must use the same named movement.
  if(SBD.every(k=>[...g.values()].some(candidate=>{
   if(candidate.lift!==k)return false;
   const previous=rows.filter(r=>r.comparison===candidate.comparison&&r.date<when(id)).reduce((m,r)=>Math.max(m,r.estimate),0);
   return previous>0&&candidate.estimate>=previous+1;
  })))return true;
 }
 return false;
}
function renaissance(rows,sessions){
 const dates=[...new Set(sessions.map(s=>when(s.date)).filter(Number.isFinite))].sort((a,b)=>a-b),gap=28*86400000;
 for(let i=1;i<dates.length;i++){
  if(dates[i]-dates[i-1]<gap)continue;
  const start=dates[i];
  for(const comparison of new Set(rows.map(r=>r.comparison))){
   const prior=rows.filter(r=>r.comparison===comparison&&r.reps===1&&r.date<start).reduce((m,r)=>Math.max(m,r.kg),0);
   if(prior>0&&rows.some(r=>r.comparison===comparison&&r.reps===1&&r.date>=start&&r.date<=start+gap&&r.kg>prior))return true;
  }
 }
 return false;
}
function card(id,name,icon,goals,unit,value,stored,group,available=true){
 const unlocked=Math.max(Math.min(4,Math.floor(positive(stored))),available?goals.filter(g=>value+1e-9>=g).length:0);
 const next=goals[unlocked]??null,prev=unlocked?goals[unlocked-1]:0;
 return {id,name,icon,tiers:goals,unit,value,unlocked,group,available,currentTier:medals[unlocked-1]||null,currentBadge:unlocked?name:null,nextGoal:next,progress:next===null?1:Math.max(0,Math.min(1,group==='strength'?value/next:(value-prev)/(next-prev))),tierDetails:goals.map((goal,i)=>({name:medals[i],goal,unlocked:i<unlocked}))};
}
function snapshot({sessions,ascension,measurements=[],profile={},prefs={},legacy,stored={},isCardio=()=>false}={}){
 const all=uniqueSessions(sessions),saved=all.filter(s=>completedTraining(s,isCardio)),actualRows=records(all,measurements,ascension),rows=actualRows.filter(r=>r.reps<=8&&!r.technical&&!r.standalone&&r.comparable),week=weeklyCount(saved,ascension,prefs,isCardio);
 const retainedWeeks=new Set((Array.isArray(stored.weekDates)?stored.weekDates:[]).filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))));
 for(const d of week.weekDates)retainedWeeks.add(d);
 week.weeks=retainedWeeks.size;
 const seconds=saved.reduce((n,s)=>n+positive(s.duration),0),bw=positive(profile.bodyweight),standard=profile.standard==='female'?'female':profile.standard==='male'?'male':null;
 const scores={},absolute={},workingMax={},references={};
 for(const k of Object.keys(LIFTS)){
  const working=actualRows.filter(r=>r.lift===k&&!r.warmup);
  workingMax[k]=working.reduce((m,r)=>Math.max(m,r.kg),0);
  const singles=actualRows.filter(r=>r.lift===k&&r.reps===1);
  absolute[k]=singles.reduce((m,r)=>Math.max(m,r.kg),0);
  // Keep the established best actual-single ratio, using captured workout
  // weight first or the closest dated Measures entry when capture is absent.
  const candidates=singles.filter(r=>r.bodyweight>0).sort((a,b)=>b.kg/b.bodyweight-a.kg/a.bodyweight||Number(b.bodyweightSource==='workout')-Number(a.bodyweightSource==='workout'));
  references[k]=candidates[0]||null;
  scores[k]=references[k]?references[k].kg/references[k].bodyweight:0;
 }
 const total=SBD.every(k=>absolute[k]>0)?SBD.reduce((n,k)=>n+absolute[k],0):0;
 // SBD ratio total: best individually measured ratios, not a competition total.
 scores.total=SBD.every(k=>scores[k]>0)?SBD.reduce((n,k)=>n+scores[k],0):0;
 const values={hours:seconds/3600,weeks:week.weeks},categories=defs.map(([id,n,i,g,u])=>card(id,n,i,g,u,values[id],stored[id],'lifetime'));
 strength.forEach(([id,n,i],j)=>{
  const c=card(id,n,i,(standard==='female'?female:male)[j],'× BW',scores[id],stored[id],'strength',!!standard&&scores[id]>0);
  const r=references[id];
  if(r)Object.assign(c,{referenceKg:r.bodyweight,referenceDate:r.bodyweightDate,referenceApproximate:r.bodyweightSource==='measurement'});
  if(id==='total')c.referenceApproximate=scores.total>0&&SBD.some(k=>references[k]?.bodyweightSource==='measurement');
  if(id!=='total'&&absolute[id]>0&&!r)c.missingBodyweight=true;
  if(id!=='total'&&!absolute[id])c.missingSingle=true;
  categories.push(c);
 });
 const flags={first:saved.length>0,forged:SBD.every(k=>workingMax[k]>=100),club500:total>=500,club600:total>=600,club700:total>=700,renaissance:renaissance(rows,all),complete:false,discipline:week.discipline,veteran:week.weeks>=52,elite:legacy?.categories?.length===4&&legacy.categories.every(c=>c.unlocked===4),trifecta:trifecta(rows)};
 const specials=special.map(([id,name,icon,description])=>{
  const unlocked=stored['special:'+id]===1||flags[id]===true;
  return {id,name,icon,description,unlocked,hidden:id==='trifecta'&&!unlocked,pending:id==='complete'||id==='discipline'&&!week.discipline};
 });
 const highWater=Object.fromEntries([...categories.map(c=>[c.id,c.unlocked]),...specials.map(s=>['special:'+s.id,s.unlocked?1:0])]);
 highWater.weekDates=[...retainedWeeks].sort();
 return {categories,specials,highWater,earned:categories.reduce((n,c)=>n+c.unlocked,0)+specials.filter(s=>s.unlocked).length,total:39,standard,referenceBodyweight:bw};
}
function read(storage,params){
 let stored={};try{stored=JSON.parse(storage.getItem(KEY)||'{}')||{}}catch(_){}
 const model=snapshot({...params,stored});
 try{const value=JSON.stringify(model.highWater);if(storage.getItem(KEY)!==value)storage.setItem(KEY,value)}catch(_){}
 return model;
}
function badges(model){
 return [...model.categories.map(c=>({id:'achievement:'+c.id,name:c.name,icon:c.icon,tier:c.currentTier,unlocked:c.unlocked>0,milestone:true,achievement:true})),
 ...model.specials.map(s=>({id:'achievement:special:'+s.id,name:s.hidden?'Hidden achievement':s.name,icon:s.hidden?'lock':s.icon,unlocked:s.unlocked,milestone:true,achievement:true,special:true}))];
}
const art={clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',barbell:'<path d="M2 12h20M5 7v10m3-12v14m8-14v14m3-12v10"/>',mountain:'<path d="m2 20 8-14 4 7 3-5 5 12Z"/>',up:'<path d="M12 21V3m-7 7 7-7 7 7M3 21h18"/>',footprints:'<ellipse cx="8" cy="7" rx="3" ry="5" transform="rotate(-20 8 7)"/><ellipse cx="16" cy="16" rx="3" ry="5" transform="rotate(20 16 16)"/>',award:'<circle cx="12" cy="8" r="5"/><path d="m8 12-2 10 6-4 6 4-2-10"/>',crown:'<path d="m3 6 5 5 4-8 4 8 5-5-2 13H5Z"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'};
function emblem(icon){if(icon==='trifecta')return '<img src="./ranks/achievements/trifecta.svg?v=524" alt="" class="sx-trifecta-art">';return art[icon]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art[icon]+'</svg>':root.SpartanXMilestoneEngine?.emblem(icon)||''}
root.SXAchievements=Object.freeze({KEY,snapshot,read,badges,emblem});
})(typeof window!=='undefined'?window:globalThis);
