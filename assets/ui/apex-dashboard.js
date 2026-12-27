/* APEX Profile strength dashboard: actual completed main-lift weights; read-only. */
(function(){
 'use strict';
 const kinds={squat:true,bench:true,deadlift:true};
 const labels={squat:'Squat',bench:'Bench',deadlift:'Deadlift'};
 const liftNames={squat:'Back Squat',bench:'Bench Press',deadlift:'Deadlift'};
 const canonical=name=>String(name||'').normalize('NFKC').trim().toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 // Match the same lift in legacy/imported naming formats, including parenthesised
 // equipment/stance. Reject distinct movements (front, hack, Smith, RDL etc.).
 function mainLiftKind(name){
  const words=canonical(name).replace(/\bbenchpress\b/g,'bench press').replace(/\bsquats\b/g,'squat').replace(/\bdeadlifts\b/g,'deadlift').replace(/\bbb\b/g,'barbell').split(' ');
  const only=allowed=>words.every(w=>allowed.includes(w));
  if(words.includes('squat')&&only(['squat','back','barbell','high','low','bar']))return 'squat';
  if(words.includes('bench')&&only(['bench','press','barbell','flat']))return 'bench';
  if(words.includes('deadlift')&&only(['deadlift','conventional','sumo','barbell']))return 'deadlift';
  return null;
 }
 // Descriptive performance measures the actual exercise performed, not its
 // programmed role. An ordinary Back Squat is still a Back Squat on a
 // technique/secondary/substitution day. Distinct movement variants are
 // rejected by mainLiftKind; CORE's separate recovery/plateau filters remain intact.
 const match=(e,kind)=>mainLiftKind(e?.name||e?.exerciseName)===kind;
 const unchecked=v=>v===false||v===0||v==='false'||v==='0';
 const checked=v=>v===true||v===1||v==='true'||v==='1';
 function eligible(s){
  const type=canonical(s?.type||s?.label);
  return !!s&&Number.isFinite(Number(s.weight))&&Number(s.weight)>0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&
   !unchecked(s.done)&&!unchecked(s.completed)&&!checked(s.failed)&&
   !/^(?:w|warm ?up(?: set)?(?: \d+)?|failed(?: set| attempt)?(?: \d+)?|hold|static hold|isometric hold)$/.test(type);
 }
 const values=(session,kind)=>(Array.isArray(session?.exercises)?session.exercises:[])
  .filter(e=>match(e,kind))
  .flatMap(e=>(Array.isArray(e.sets)?e.sets:[]).filter(eligible));
 function recordDate(record){
  for(const raw of [record?.date,record?.completedAt,record?.startedAt,record?.createdAt,record?.timestamp]){
   if(raw===null||raw===undefined||raw==='')continue;
   let n;
   if(typeof raw==='number'||/^\d{10,13}$/.test(String(raw))){
    n=Number(raw);if(n>=1e9&&n<1e11)n*=1000;
    if(n<1e11)continue;
   }else n=Date.parse(raw);
   if(Number.isFinite(n)&&Number.isFinite(new Date(n).getTime()))return n;
  }
  return NaN;
 }
 // AscensionX's standalone Save workout stores actual rows in its own log,
 // not spartx_db. Do not use topWeight, prescriptions, drafts or synced mirror
 // rows: the original native session is authoritative after editing/deletion.
 function combinedHistory(sessions,logs){
  const base=Array.isArray(sessions)?sessions:[];
  const linked=new Set();
  for(const session of base)for(const e of Array.isArray(session?.exercises)?session.exercises:[]){
   const a=e?.ascensionLink,kind=mainLiftKind(e?.name||e?.exerciseName);
   if(a?.cycleId&&kind&&Number.isFinite(recordDate(session)))linked.add(JSON.stringify([a.cycleId,Number(a.week),kind,recordDate(session)]));
  }
  const additional=[];
  for(const log of Array.isArray(logs)?logs:[]){
   if(!log||log.sourceSessionId!=null&&String(log.sourceSessionId)!==''||canonical(log.source)==='spartanx')continue;
   const kind=mainLiftKind(log.lift),date=recordDate(log);
   if(!kind||!Number.isFinite(date)||linked.has(JSON.stringify([log.cycleId,Number(log.week),kind,date])))continue;
   const sets=(Array.isArray(log.sets)?log.sets:[]).filter(s=>eligible(s)&&
    (checked(s.done)||checked(s.completed)||(s.done==null&&s.completed==null&&log.setsComplete===true)));
   if(sets.length)additional.push({date:new Date(date).toISOString(),exercises:[{name:liftNames[kind],sets}]});
  }
  return [...base,...additional];
 }
 function readHistory(storage,fallback=[]){
  const parse=key=>{try{const raw=storage?.getItem(key);return raw==null?null:JSON.parse(raw)}catch(_){return null}};
  const native=parse('spartx_db'),ascension=parse('ascensionx_strength_v1');
  return combinedHistory(Array.isArray(native?.sessions)?native.sessions:fallback,ascension?.logs);
 }
 // This descriptive view includes deloads. CORE's separate plateau and recovery
 // analysis is unaffected. Never reconstruct a lift from a prescribed load.
 function bestWeight(sessions,kind){
  let best=null;
  for(const session of sessions||[])for(const s of values(session,kind)){
   const weight=Number(s.weight);if(best===null||weight>best)best=weight;
  }
  return best;
 }
 const WEEK=604800000;
 function weekStart(date){const d=new Date(date);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.getTime()}
 // Select load first, repetitions only as the tie-breaker. Never let a
 // lighter set win merely because its calculated estimate is higher.
 const heavier=(candidate,current)=>!current||candidate.weight>current.weight||(candidate.weight===current.weight&&candidate.reps>current.reps);
 function strengthSeries(sessions,estimated=false){
  const value=set=>estimated?(set.reps===1?set.weight:set.weight*(1+set.reps/30)):set.weight;
  const better=(candidate,current)=>!current||value(candidate)>value(current)||(value(candidate)===value(current)&&heavier(candidate,current));
  const records=[];
  for(const session of sessions||[]){
   const date=recordDate(session);if(!Number.isFinite(date))continue;
   for(const kind of Object.keys(kinds)){
    let best=null;
    for(const s of values(session,kind)){
     const candidate={weight:Number(s.weight),reps:Number(s.reps)};
     if(estimated&&(candidate.reps>10||Number(s.durationSeconds)>0))continue;
     if(better(candidate,best))best=candidate;
    }
    if(best)records.push({kind,date,...best});
   }
  }
  const empty=()=>Object.fromEntries(Object.keys(kinds).map(k=>[k,[]]));
  if(!records.length)return {weeks:[],series:empty()};
  const end=weekStart(records.reduce((latest,r)=>Math.max(latest,r.date),0)),weeks=Array.from({length:6},(_,i)=>end-(5-i)*WEEK),selected=Object.fromEntries(Object.keys(kinds).map(k=>[k,Array(6).fill(null)]));
  for(const r of records){
   const i=(weekStart(r.date)-weeks[0])/WEEK;if(i<0||i>=6||!Number.isInteger(i))continue;
   if(better(r,selected[r.kind][i]))selected[r.kind][i]=r;
  }
  const series=Object.fromEntries(Object.entries(selected).map(([kind,sets])=>[kind,sets.map(set=>set?value(set):null)]));
  return {weeks,series};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={strengthSeries,values,weekStart,bestWeight,combinedHistory,readHistory,mainLiftKind,recordDate};return}
 const $=id=>document.getElementById(id);
 if(!$('sxApexTrendPlot')||!$('sxApexSquat'))return;
 function records(){let fallback=[];try{if(typeof db!=='undefined'&&Array.isArray(db.sessions))fallback=db.sessions}catch(_){}try{return readHistory(window.localStorage,fallback)}catch(_){return fallback}}
 function format(weight){return typeof displayWeight==='function'?displayWeight(weight):Number(weight.toFixed(1))+' kg'}
 function refresh(){
  const sessions=records();
  for(const [kind,id] of Object.entries({squat:'sxApexSquat',bench:'sxApexBench',deadlift:'sxApexDeadlift'})){
   const best=bestWeight(sessions,kind);
   $(id).textContent=best===null?'—':format(best);
  }
  renderTrend(sessions);
 }
 function renderTrend(sessions=records()){
  const host=$('sxApexTrendPlot'),{weeks,series}=strengthSeries(sessions,true);host.replaceChildren();
  if(!weeks.length){const note=document.createElement('p');note.className='tiny muted';note.textContent='Log a main-lift set of 1–10 reps to see your estimated strength trend.';host.append(note);return}
  const legend=document.createElement('div');legend.className='sx-apex-trend-legend';
  for(const kind of Object.keys(kinds)){
   const item=document.createElement('div');item.className='sx-apex-trend-key';item.dataset.lift=kind;
   const name=document.createElement('span');name.textContent=labels[kind];
   const val=document.createElement('strong'),last=series[kind].findLastIndex(v=>v!==null);val.textContent=last<0?'—':format(series[kind][last]);
   if(last>=0){const day=new Date(weeks[last]).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});val.title='Latest estimate: week of '+day;val.setAttribute('aria-label',format(series[kind][last])+', latest estimated week of '+day);}
   item.append(name,val);legend.append(item);
  }
  host.append(legend);
  const all=Object.values(series).flat().filter(v=>v!==null),min=Math.min(...all),max=Math.max(...all),step=Math.max(5,Math.ceil((max-min)/4/5)*5);
  const low=Math.max(0,Math.floor(min/step)*step-step),high=Math.max(low+step*4,Math.ceil(max/step)*step);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 340 155');svg.setAttribute('role','img');svg.setAttribute('aria-label','Six calendar weeks of best Epley estimated 1RM from completed main-lift working sets of 1–10 reps, including deloads. Singles use actual lifted weight. Dashed lines bridge weeks without comparable sets.');
  const node=(tag,attrs={},content)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(content!==undefined)el.textContent=content;return el};
  const axisValue=v=>typeof weightValueFromKg==='function'?Math.round(weightValueFromKg(v)):Math.round(v);
  const x=i=>39+i*280/5,y=v=>119-(v-low)*104/(high-low);
  for(let i=0;i<=4;i++){const v=low+(high-low)*i/4,yy=y(v);svg.append(node('line',{x1:39,y1:yy,x2:319,y2:yy,class:'sx-apex-gridline'}),node('text',{x:31,y:yy+3,'text-anchor':'end',class:'sx-apex-axis-label'},axisValue(v)))}
  const dateLabel=ms=>new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
  weeks.forEach((w,i)=>{svg.append(node('text',{x:x(i),y:140,'text-anchor':'middle',class:'sx-apex-axis-label'},dateLabel(w)))});
  for(const kind of Object.keys(kinds)){
   let path='',gap='',previous=-1;
   series[kind].forEach((v,i)=>{
    if(v===null)return;
    if(previous>=0&&i>previous+1)gap+=' M'+x(previous)+' '+y(series[kind][previous])+' L'+x(i)+' '+y(v);
    path+=(previous===i-1&&previous>=0?' L':' M')+x(i)+' '+y(v);previous=i;
   });
   if(gap)svg.append(node('path',{d:gap,fill:'none',class:'sx-apex-trend-line sx-apex-gap sx-apex-'+kind,'stroke-width':1.6,'stroke-dasharray':'3 4','stroke-linecap':'round',opacity:.65,'aria-hidden':'true'}));
   if(path)svg.append(node('path',{d:path,fill:'none',class:'sx-apex-trend-line sx-apex-'+kind,'stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'}));
   series[kind].forEach((v,i)=>{if(v===null)return;const dot=node('circle',{cx:x(i),cy:y(v),r:3.4,class:'sx-apex-trend-dot sx-apex-'+kind,tabindex:0,'aria-label':labels[kind]+' '+dateLabel(weeks[i])+': '+format(v)});dot.append(node('title',{},labels[kind]+' · week of '+dateLabel(weeks[i])+' · '+format(v)));svg.append(dot)});
  }
  host.append(svg);
 }
 window.SXApexDashboard={refresh};
 window.addEventListener('pageshow',refresh);
 window.addEventListener('storage',event=>{if(event.key==='spartx_db'||event.key==='ascensionx_strength_v1'||event.key===null)refresh()});
 window.addEventListener('spartx:ascensionCycleUpdated',refresh);
 window.addEventListener('spartx:preferencesChanged',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 refresh();
})();
