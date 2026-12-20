/* APEX Profile strength dashboard: actual completed main-lift weights; read-only. */
(function(){
 'use strict';
 const kinds={squat:['back squat','barbell squat','barbell back squat','squat','high bar squat','high bar back squat','low bar squat','low bar back squat','high bar barbell squat','low bar barbell squat'],bench:['bench press','barbell bench press','bench','benchpress'],deadlift:['deadlift','conventional deadlift','barbell deadlift','conventional barbell deadlift','sumo deadlift','sumo barbell deadlift']};
 const labels={squat:'Squat',bench:'Bench',deadlift:'Deadlift'};
 const canonical=name=>String(name||'').trim().toLowerCase().replace(/[-–—]/g,' ').replace(/\s+/g,' ');
 // A completed competition-style main lift counts regardless of programme, phase
 // or secondary exposure. Explicit technical substitutions remain distinct.
 const match=(e,kind)=>kinds[kind].includes(canonical(e?.name))&&!e?.sxPrimarySubstitution&&!e?.sxPowerbuildingSupport?.weakPointTechnique&&!e?.sxStrengthSizeCompanion?.weakPointTechnique&&!e?.sxAscensionAccessory?.weakPointTechnique;
 const values=(session,kind)=>(Array.isArray(session?.exercises)?session.exercises:[])
  .filter(e=>match(e,kind))
  .flatMap(e=>(Array.isArray(e.sets)?e.sets:[]).filter(s=>
   s&&Number(s.weight)>0&&Number.isFinite(Number(s.weight))&&Number(s.reps)>0&&Number.isInteger(Number(s.reps))&&
   s.done!==false&&s.completed!==false&&s.failed!==true&&!/^(w|warm[ -]?up(?: set)?|failed(?: set| attempt)?|hold|static hold)$/i.test(String(s.type||'').trim())));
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
 function strengthSeries(sessions){
  const records=[];
  for(const session of sessions||[]){
   const date=Date.parse(session.date||session.startedAt||session.createdAt||'');if(!Number.isFinite(date))continue;
   for(const kind of Object.keys(kinds)){
    let best=null;
    for(const s of values(session,kind)){
     const candidate={weight:Number(s.weight),reps:Number(s.reps)};
     if(heavier(candidate,best))best=candidate;
    }
    if(best)records.push({kind,date,...best});
   }
  }
  const empty=()=>Object.fromEntries(Object.keys(kinds).map(k=>[k,[]]));
  if(!records.length)return {weeks:[],series:empty()};
  const end=weekStart(records.reduce((latest,r)=>Math.max(latest,r.date),0)),weeks=Array.from({length:6},(_,i)=>end-(5-i)*WEEK),selected=Object.fromEntries(Object.keys(kinds).map(k=>[k,Array(6).fill(null)]));
  for(const r of records){
   const i=(weekStart(r.date)-weeks[0])/WEEK;if(i<0||i>=6||!Number.isInteger(i))continue;
   if(heavier(r,selected[r.kind][i]))selected[r.kind][i]=r;
  }
  const series=Object.fromEntries(Object.entries(selected).map(([kind,sets])=>[kind,sets.map(set=>set?set.weight:null)]));
  return {weeks,series};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={strengthSeries,values,weekStart,bestWeight};return}
 const $=id=>document.getElementById(id);
 if(!$('sxApexTrendPlot')||!$('sxApexSquat'))return;
 function records(){try{return typeof db!=='undefined'&&Array.isArray(db.sessions)?db.sessions:[]}catch(_){return []}}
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
  const host=$('sxApexTrendPlot'),{weeks,series}=strengthSeries(sessions);host.replaceChildren();
  if(!weeks.length){const note=document.createElement('p');note.className='tiny muted';note.textContent='Log a main-lift session to see your strength trend.';host.append(note);return}
  const legend=document.createElement('div');legend.className='sx-apex-trend-legend';
  for(const kind of Object.keys(kinds)){
   const item=document.createElement('div');item.className='sx-apex-trend-key';item.dataset.lift=kind;
   const name=document.createElement('span');name.textContent=labels[kind];
   const val=document.createElement('strong'),last=series[kind].filter(v=>v!==null).at(-1);val.textContent=last==null?'—':format(last);
   item.append(name,val);legend.append(item);
  }
  host.append(legend);
  const all=Object.values(series).flat().filter(v=>v!==null),min=Math.min(...all),max=Math.max(...all),step=Math.max(5,Math.ceil((max-min)/4/5)*5);
  const low=Math.max(0,Math.floor(min/step)*step-step),high=Math.max(low+step*4,Math.ceil(max/step)*step);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 340 155');svg.setAttribute('role','img');svg.setAttribute('aria-label','Six calendar weeks of heaviest completed main-lift working weights, including deloads; missing values omitted');
  const node=(tag,attrs={},content)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(content!==undefined)el.textContent=content;return el};
  const axisValue=v=>typeof weightValueFromKg==='function'?Math.round(weightValueFromKg(v)):Math.round(v);
  const x=i=>39+i*280/5,y=v=>119-(v-low)*104/(high-low);
  for(let i=0;i<=4;i++){const v=low+(high-low)*i/4,yy=y(v);svg.append(node('line',{x1:39,y1:yy,x2:319,y2:yy,class:'sx-apex-gridline'}),node('text',{x:31,y:yy+3,'text-anchor':'end',class:'sx-apex-axis-label'},axisValue(v)))}
  const dateLabel=ms=>new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
  weeks.forEach((w,i)=>{svg.append(node('text',{x:x(i),y:140,'text-anchor':'middle',class:'sx-apex-axis-label'},dateLabel(w)))});
  for(const kind of Object.keys(kinds)){
   let path='',previous=false;
   series[kind].forEach((v,i)=>{if(v===null){previous=false;return}path+=(previous?' L':' M')+x(i)+' '+y(v);previous=true});
   if(path)svg.append(node('path',{d:path,fill:'none',class:'sx-apex-trend-line sx-apex-'+kind,'stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'}));
   series[kind].forEach((v,i)=>{if(v===null)return;const dot=node('circle',{cx:x(i),cy:y(v),r:3.4,class:'sx-apex-trend-dot sx-apex-'+kind,tabindex:0,'aria-label':labels[kind]+' '+dateLabel(weeks[i])+': '+format(v)});dot.append(node('title',{},labels[kind]+' · week of '+dateLabel(weeks[i])+' · '+format(v)));svg.append(dot)});
  }
  host.append(svg);
 }
 window.SXApexDashboard={refresh};
 window.addEventListener('pageshow',refresh);
 window.addEventListener('spartx:preferencesChanged',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 refresh();
})();
