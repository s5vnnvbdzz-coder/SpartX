/* SpartanX lifetime milestone engine · v379.
 * Read-only progress. Never awards XP or modifies saved workouts.
 */
(function(root){
 'use strict';
 const CATEGORIES=Object.freeze([
  Object.freeze({id:'workouts',name:'Workout Consistency',icon:'shield',unit:'workouts',
   tiers:Object.freeze([50,100,250,500]),tierNames:['Bronze','Silver','Gold','Platinum'],badgeNames:['Iron Spartan','Centurion','Veteran','Immortal']}),
  Object.freeze({id:'volume',name:'Lifetime Volume',icon:'anvil',unit:'kg lifted',
   tiers:Object.freeze([500000,1000000,5000000,10000000]),tierNames:['Bronze','Silver','Gold','Platinum'],badgeNames:['Iron Foundation','Iron Initiate','Iron Titan','Colossus']}),
  Object.freeze({id:'reps',name:'Lifetime Repetitions',icon:'swords',unit:'reps',
   tiers:Object.freeze([5000,10000,25000,50000]),tierNames:['Bronze','Silver','Gold','Platinum'],badgeNames:['Determined','Relentless','Unbreakable','Enduring Legend']}),
  Object.freeze({id:'cycles',name:'AscensionX Mastery',icon:'flame',unit:'completed cycles',
   tiers:Object.freeze([1,3,6,12]),tierNames:['Bronze','Silver','Gold','Platinum'],badgeNames:['Ascended','Master of Ascension','Ascension Legend','Ascension Eternal']})
 ]);
 const icons={
  shield:'<path d="M12 2 20 6v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="M8 12l3 3 5-6"/>',
  anvil:'<path d="M5 4h14v5l-4 3v3h5v4H4v-4h5v-3L5 9z"/><path d="M9 12h6"/>',
  swords:'<path d="m4 3 14 14m-2 1 3 3m-4-5 5-5M20 3 6 17m2 1-3 3m4-5-5-5"/>',
  flame:'<path d="M12 22c5 0 8-4 8-8 0-3-2-5-3-6 .1 3-2 4-3 4 1-5-2-8-5-10 .2 4-1 6-3 9-4 6-1 11 6 11Z"/><path d="M12 22c2 0 4-2 4-5s-2-4-3-5c0 2-1 3-2 4-2 2-2 6 1 6Z"/>'
 };
 const HIGH_KEY='spartanx_milestone_badge_highwater_v2';
 const LEGACY_KEY='spartanx_milestone_badge_highwater_v1';
 const ORDER_KEY='spartanx_milestone_unlock_order_v1';
 const actual=n=>Math.max(0,Number.isFinite(Number(n))?Number(n):0);
 // v1 stored ordinal counts. Inserting an earlier tier must not demote
 // an existing Bronze/Silver/Gold achievement even if history was deleted.
 function migrateHighWater(legacy={},order=[]){
  const seen=new Set((Array.isArray(order)?order:[]).map(x=>x?.id));
  return Object.fromEntries(CATEGORIES.map(c=>{
   const old=Math.min(3,Math.max(seen.has(c.id)?1:0,Math.floor(actual(legacy?.[c.id]))));
   return [c.id,old>0&&c.id!=='cycles'?old+1:old];
  }));
 }
 function readHighWater(storage){
  const read=(key,fallback)=>{try{return JSON.parse(storage.getItem(key)||'null')??fallback}catch(_){return fallback}};
  const current=read(HIGH_KEY,null);
  if(current&&typeof current==='object'&&!Array.isArray(current))return current;
  return migrateHighWater(read(LEGACY_KEY,{}),read(ORDER_KEY,[]));
 }
 function completedAscensionCycles(state){
  const groups=new Map();
  for(const log of Array.isArray(state?.logs)?state.logs:[]){
   const id=typeof log?.cycleId==='string'?log.cycleId:'';
   if(!id||!Number.isFinite(Date.parse(id)))continue;
   if(log.setsComplete!==true||Number(log.week)!==6)continue;
   if(!['Back Squat','Bench Press','Deadlift'].includes(log.lift))continue;
   if(!groups.has(id))groups.set(id,new Set());
   groups.get(id).add(log.lift);
  }
  // Conservative: AscensionX's prescribed 3-main-lift full cycle is verified
  // only when all three lifts have completed their sixth week.
  return [...groups.values()].filter(set=>
   ['Back Squat','Bench Press','Deadlift'].every(lift=>set.has(lift))).length;
 }
 function totals(sessions,ascension,isCardio){
  const saved=Array.isArray(sessions)?sessions:[];
  let volume=0,reps=0,sets=0;
  for(const session of saved){
   for(const exercise of Array.isArray(session?.exercises)?session.exercises:[]){
    if(typeof isCardio==='function'&&isCardio(exercise?.name||''))continue;
    for(const set of Array.isArray(exercise?.sets)?exercise.sets:[]){
     if(set?.done===false)continue; // historical sessions contain only saved sets
     const r=actual(set?.reps),weight=actual(set?.weight);
     if(!Number.isFinite(r)||!Number.isFinite(weight)||r<=0)continue;
     sets+=1;reps+=r;
     if(weight>0)volume+=weight*r;
    }
   }
  }
  return Object.freeze({workouts:saved.length,volume,reps,cycles:completedAscensionCycles(ascension),sets});
 }
 function snapshot(sessions,ascension,highest={},isCardio){
  const values=totals(sessions,ascension,isCardio);
  const categories=CATEGORIES.map(cfg=>{
   const current=values[cfg.id]||0;
   const reached=cfg.tiers.filter(goal=>current>=goal).length;
   const stored=Math.min(cfg.tiers.length,Math.max(0,Math.floor(actual(highest?.[cfg.id]))));
   const unlocked=Math.max(stored,reached);
   const next=cfg.tiers[unlocked]??null;
   const previous=unlocked?cfg.tiers[unlocked-1]:0;
   return {...cfg,value:current,unlocked,reached,
    currentTier:unlocked?cfg.tierNames[unlocked-1]:null,
    currentBadge:unlocked?cfg.badgeNames[unlocked-1]:null,
    nextGoal:next,remaining:next===null?0:Math.max(0,next-current),
    progress:next===null?1:Math.max(0,Math.min(1,(current-previous)/(next-previous))),
    tierDetails:cfg.tiers.map((goal,i)=>({
     name:cfg.tierNames[i],badge:cfg.badgeNames[i],goal,unlocked:i<unlocked
    }))};
  });
  return Object.freeze({values,categories,earned:categories.reduce((n,c)=>n+c.unlocked,0),total:CATEGORIES.reduce((n,c)=>n+c.tiers.length,0),
   highWater:Object.fromEntries(categories.map(c=>[c.id,c.unlocked]))});
 }
 const stamp=value=>{const t=Date.parse(value||'');return Number.isFinite(t)?t:null};
 // Only actual dated records can establish a historic unlock date.
 function firstUnlocks(sessions,ascension,isCardio){
  const result={},saved=Array.isArray(sessions)?sessions:[];
  const ordered=saved.map(s=>({session:s,date:stamp(s?.date||s?.completedAt||s?.savedAt)}));
  if(ordered.every(x=>x.date!==null)){
   ordered.sort((a,b)=>a.date-b.date);
   const count={workouts:0,volume:0,reps:0};
   for(const item of ordered){
    const v=totals([item.session],null,isCardio);
    for(const id of ['workouts','volume','reps']){
     count[id]+=v[id];
     if(!result[id]&&count[id]>=CATEGORIES.find(c=>c.id===id).tiers[0])result[id]=new Date(item.date).toISOString();
    }
   }
  }
  const groups=new Map(),lifts=['Back Squat','Bench Press','Deadlift'];
  for(const log of Array.isArray(ascension?.logs)?ascension.logs:[]){
   if(typeof log?.cycleId!=='string'||stamp(log.cycleId)===null||log.setsComplete!==true||Number(log.week)!==6||!lifts.includes(log.lift))continue;
   const date=stamp(log.savedAt||log.date||log.completedAt||log.createdAt);
   if(!groups.has(log.cycleId))groups.set(log.cycleId,new Map());
   const group=groups.get(log.cycleId),previous=group.get(log.lift);
   if(!group.has(log.lift)||(date!==null&&(previous===null||date<previous)))group.set(log.lift,date);
  }
  const completed=[...groups.values()].filter(g=>lifts.every(l=>g.has(l)));
  if(completed.length&&completed.every(g=>lifts.every(l=>g.get(l)!==null)))result.cycles=new Date(Math.min(...completed.map(g=>Math.max(...lifts.map(l=>g.get(l)))))).toISOString();
  return result;
 }
 function badgeCollection(model,storedOrder=[],dates={}){
  const list=Array.isArray(storedOrder)?storedOrder:[],earned=model.categories.filter(c=>c.unlocked>0);
  const valid=new Set(earned.map(c=>c.id)),seen=new Set(),order=[];
  for(const entry of list){
   const id=entry?.id;if(!valid.has(id)||seen.has(id))continue;
   const t=stamp(entry.firstUnlockedAt);
   order.push({id,firstUnlockedAt:t===null?(dates[id]||null):new Date(t).toISOString()});seen.add(id);
  }
  const missing=earned.filter(c=>!seen.has(c.id)).sort((a,b)=>
   (stamp(dates[a.id])??Infinity)-(stamp(dates[b.id])??Infinity)||CATEGORIES.findIndex(c=>c.id===a.id)-CATEGORIES.findIndex(c=>c.id===b.id));
  for(const c of missing)order.push({id:c.id,firstUnlockedAt:dates[c.id]||null});
  const ordered=order.map(entry=>model.categories.find(c=>c.id===entry.id)).concat(model.categories.filter(c=>!valid.has(c.id)));
  return {order,badges:ordered.map(c=>({id:'milestone:'+c.id,name:c.currentBadge||c.name,category:c.name,icon:c.icon,tier:c.currentTier,unlocked:c.unlocked>0,milestone:true,firstUnlockedAt:order.find(x=>x.id===c.id)?.firstUnlockedAt||null}))};
 }
 function emblem(icon){
  return Object.prototype.hasOwnProperty.call(icons,icon)?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[icon]+'</svg>':'';
 }
 root.SpartanXMilestoneEngine=Object.freeze({CATEGORIES,HIGH_KEY,readHighWater,migrateHighWater,totals,snapshot,completedAscensionCycles,firstUnlocks,badgeCollection,emblem});
})(window);
