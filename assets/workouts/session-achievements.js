/* SpartanX · live exercise achievement detection.
 * Read-only, on-device comparisons against SAVED session history.
 * Active edits and unchecked sets never create permanent records.
 */
(function(global){
 'use strict';
 const normalize=name=>String(name||'').trim().toLowerCase().replace(/\s+/g,' ');
 const warmup=set=>/^(?:w|warm\s*[- ]?\s*up|warmup)$/i.test(String(set?.type||'').trim());
 const eligible=(set,saved=false)=>{
  const kg=Number(set?.weight),reps=Number(set?.reps);
  return !!set&&(saved?set.done!==false:set.done===true)&&
   !warmup(set)&&Number.isFinite(kg)&&kg>0&&
   Number.isInteger(reps)&&reps>=1&&reps<=60;
 };
 const strength=set=>Number(set.weight)*(Number(set.reps)===1?1:1+Number(set.reps)/30);
 const record=set=>({kg:Number(set.weight),reps:Number(set.reps)});
 function historyIndex(sessions){
  const records=new Map();
  for(const session of Array.isArray(sessions)?sessions:[]){
   for(const exercise of Array.isArray(session?.exercises)?session.exercises:[]){
    const key=normalize(exercise?.name);
    if(!key)continue;
    for(const set of Array.isArray(exercise?.sets)?exercise.sets:[]){
     if(!eligible(set,true))continue;
     if(!records.has(key))records.set(key,[]);
     records.get(key).push(record(set));
    }
   }
  }
  return records;
 }
 function forExercise(exercise,index){
  const history=index instanceof Map?index.get(normalize(exercise?.name))||[]:[];
  // A genuine new PR requires prior completed history. The first session
  // establishes a baseline rather than awarding trophies for every set.
  if(!history.length)return [];
  const recorded=(Array.isArray(exercise?.sets)?exercise.sets:[])
   .filter(set=>eligible(set)).map(record);
  if(!recorded.length)return [];
  const bestPriorWeight=Math.max(...history.map(s=>s.kg));
  const priorEst=Math.max(...history.filter(s=>s.reps<=10)
   .map(s=>strength({weight:s.kg,reps:s.reps})),0);
  // Retain the best completed set at each actual load. A new rep PB
  // must not disappear merely because a different set had a higher e1RM.
  const byWeight=new Map();
  for(const set of recorded){
   const previous=byWeight.get(set.kg);
   if(!previous||set.reps>previous.reps)byWeight.set(set.kg,set);
  }
  const bestSingle=recorded.filter(set=>set.reps===1).sort((a,b)=>b.kg-a.kg)[0];
  const distinct=[...byWeight.values()].filter(set=>set.reps>1||set.kg===bestSingle?.kg);
  if(bestSingle&&bestSingle.kg>bestPriorWeight+0.0001&&!distinct.some(set=>set.kg===bestSingle.kg&&set.reps===1))distinct.push(bestSingle);
  const candidates=distinct.map(set=>{
   const priorForReps=Math.max(0,...history.filter(x=>x.reps>=set.reps).map(x=>x.kg));
   const priorAtWeight=Math.max(0,...history.filter(x=>Math.abs(x.kg-set.kg)<=0.0001).map(x=>x.reps));
   const repImprovement=set.reps>1&&priorAtWeight>0&&set.reps>priorAtWeight;
   if(!repImprovement&&set.kg<=priorForReps+0.0001)return null;
   return {...set,priorForReps,priorAtWeight,repImprovement,
    trueSingle:set.reps===1&&set.kg>bestPriorWeight+0.0001};
  }).filter(Boolean);
  // Suppress superseded weight-for-reps candidates within this workout,
  // but keep genuine improvements at a previously recorded exact load.
  const records=candidates.filter(set=>set.trueSingle||set.repImprovement||!candidates.some(other=>
   other.kg>set.kg+0.0001&&other.reps>=set.reps)).map(set=>({
   kind:set.trueSingle?'oneRm':'repPr',
   title:set.trueSingle?'New 1RM':'Weight × reps record',
   kg:set.kg,reps:set.reps,
   previousKg:set.repImprovement?set.kg:(set.priorForReps>0?set.priorForReps:null),
   previousReps:set.repImprovement?set.priorAtWeight:null,
   subtitle:set.trueSingle?'Heaviest completed single recorded for this exercise':
    set.repImprovement?'Most completed reps at this weight':
    'Best completed weight for '+set.reps+' or more reps'
  }));
  // Only multi-rep sets can set an ESTIMATED 1RM. Never label an Epley
  // calculation a tested 1RM, or extrapolate from extreme rep counts.
  const bestEst=recorded.filter(set=>set.reps>=2&&set.reps<=10)
   .sort((a,b)=>strength({weight:b.kg,reps:b.reps})-strength({weight:a.kg,reps:a.reps}))[0];
  if(bestEst&&priorEst>0){
   const estimated=strength({weight:bestEst.kg,reps:bestEst.reps});
   if(estimated>priorEst+0.0001)records.push({
    kind:'estimated',title:'Estimated 1RM record',
    kg:bestEst.kg,reps:bestEst.reps,valueKg:estimated,previousKg:priorEst,
    subtitle:'Calculated from a completed '+bestEst.reps+'-rep set, not a tested single'
   });
  }
  const rank={oneRm:0,repPr:1,estimated:2};
  records.sort((a,b)=>rank[a.kind]-rank[b.kind]||b.kg-a.kg||b.reps-a.reps);
  return records;
 }
 global.SpartanXSessionAchievements=Object.freeze({
  historyIndex,forExercise,eligible
 });
})(window);
