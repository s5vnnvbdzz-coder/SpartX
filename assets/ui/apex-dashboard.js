/* APEX home dashboard: read existing records and programme UI; no storage writes. */
(function(){
 'use strict';
 const kinds={squat:['back squat','barbell squat','barbell back squat','squat'],bench:['bench press','barbell bench press','bench'],deadlift:['deadlift','conventional deadlift','barbell deadlift']};
 const labels={squat:'Squat',bench:'Bench',deadlift:'Deadlift'};
 const canonical=name=>String(name||'').trim().toLowerCase().replace(/\s+/g,' ');
 const match=(e,kind)=>kinds[kind].includes(canonical(e?.name))&&!e?.sxPowerbuildingSupport&&!e?.sxStrengthSizeCompanion&&!e?.sxAscensionAccessory;
 const values=(session,kind)=>(Array.isArray(session?.exercises)?session.exercises:[]).filter(e=>match(e,kind)).flatMap(e=>(Array.isArray(e.sets)?e.sets:[]).filter(s=>Number(s.weight)>0&&Number.isFinite(Number(s.weight))&&Number(s.reps)>0&&Number.isInteger(Number(s.reps))&&s.done!==false&&s.completed!==false&&!/^(w|warm[ -]?up(?: set)?)$/i.test(String(s.type||'').trim())));
 const WEEK=604800000;
 function weekStart(date){const d=new Date(date);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.getTime()}
 function strengthSeries(sessions){
  const records=[];
  for(const session of sessions||[]){
   const date=Date.parse(session.date||session.startedAt||session.createdAt||'');if(!Number.isFinite(date))continue;
   for(const kind of Object.keys(kinds)){
    const sets=values(session,kind).filter(s=>Number(s.reps)<=10);
    if(!sets.length)continue;
    records.push({kind,date,value:Math.max(...sets.map(s=>Number(s.weight)*(Number(s.reps)===1?1:1+Number(s.reps)/30)))});
   }
  }
  if(!records.length)return {weeks:[],series:{squat:[],bench:[],deadlift:[]}};
  const end=weekStart(records.reduce((latest,r)=>Math.max(latest,r.date),0)),weeks=Array.from({length:6},(_,i)=>end-(5-i)*WEEK),series=Object.fromEntries(Object.keys(kinds).map(k=>[k,Array(6).fill(null)]));
  for(const r of records){const i=(weekStart(r.date)-weeks[0])/WEEK;if(i<0||i>=6||!Number.isInteger(i))continue;series[r.kind][i]=Math.max(series[r.kind][i]??0,r.value)}
  return {weeks,series};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={strengthSeries,values,weekStart};return}
 const $=id=>document.getElementById(id);
 const hero=$('sxApexHero');if(!hero)return;
 function records(){try{return typeof db!=='undefined'&&Array.isArray(db.sessions)?db.sessions:[]}catch(_){return []}}
 function format(weight){return typeof displayWeight==='function'?displayWeight(weight):Number(weight.toFixed(1))+' kg'}
 function refresh(){
  const sessions=records();
  for(const [kind,id] of Object.entries({squat:'sxApexSquat',bench:'sxApexBench',deadlift:'sxApexDeadlift'})){
   const weights=sessions.flatMap(s=>values(s,kind).map(x=>Number(x.weight)));
   $(id).textContent=weights.length?format(Math.max(...weights)):'—';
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
  svg.setAttribute('viewBox','0 0 340 155');svg.setAttribute('role','img');svg.setAttribute('aria-label','Six calendar weeks of squat, bench and deadlift estimated one-rep max, with missing values omitted');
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
 function programme(){
  const source=$('sxAscensionQuickCard'),active=source&&!source.hidden;
  $('sxApexCycleTitle').textContent=active?$('sxAscensionTitle').textContent:'AscensionX';
  $('sxApexCycleSummary').textContent=active?$('sxAscensionSummary').textContent+' · '+$('sxAscensionNext').textContent:'Your next strength programme starts here.';
  $('sxApexCycleProgress').hidden=!active;
  const percent=active?Math.min(100,Math.max(0,parseFloat($('sxAscensionPercent').textContent)||0)):0;
  $('sxApexCyclePercent').textContent=percent+'%';const track=hero.querySelector('.sx-apex-track');track.setAttribute('aria-valuenow',String(percent));track.firstElementChild.style.width=percent+'%';
  $('sxApexContinue').firstChild.textContent=active?($('sxAscensionContinue').textContent.includes('REVIEW')?'Review completed cycle ':'Continue training '):'Explore programme ';
 }
 $('sxApexContinue').addEventListener('click',()=>{if(typeof switchScreen==='function')switchScreen('workout',{instant:true});const source=$('sxAscensionQuickCard');if(source&&!source.hidden)$('sxAscensionContinue')?.click();else $('sxAscensionEmptySetup')?.click()});
 const observe=()=>{const slot=$('sxAscensionProgrammeSlot');if(slot)new MutationObserver(programme).observe(slot,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-valuenow']});programme();refresh()};
 window.SXApexDashboard={refresh};window.addEventListener('pageshow',()=>{programme();refresh()});window.addEventListener('spartx:preferencesChanged',refresh);window.addEventListener('spartx:ascensionCycleUpdated',programme);document.addEventListener('visibilitychange',()=>{if(!document.hidden){programme();refresh()}});
 observe();
})();
