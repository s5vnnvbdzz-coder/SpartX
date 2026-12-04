/* APEX home dashboard: read existing records and programme UI; no storage writes. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const hero=$('sxApexHero');if(!hero)return;
 const kinds={squat:['back squat','barbell squat','squat'],bench:['bench press','barbell bench press','bench'],deadlift:['deadlift','conventional deadlift','barbell deadlift']};
 const canonical=name=>String(name||'').trim().toLowerCase().replace(/\s+/g,' ');
 const match=(exercise,kind)=>kinds[kind].includes(canonical(exercise?.name));
 const values=(session,kind)=> (session?.exercises||[]).filter(e=>match(e,kind)).flatMap(e=>(e.sets||[]).filter(s=>Number(s.weight)>0&&Number(s.reps)>0&&s.done!==false&&s.completed!==false&&!['warmup','warm-up','w'].includes(String(s.type||'').toLowerCase())));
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
  const kind=$('sxApexTrendLift').value,host=$('sxApexTrendPlot');
  const points=sessions.map(s=>({date:new Date(s.date||s.startedAt||s.createdAt||0).getTime(),value:Math.max(0,...values(s,kind).filter(x=>Number(x.reps)<=10).map(x=>Number(x.weight)*(Number(x.reps)===1?1:1+Number(x.reps)/30)))})).filter(x=>x.value>0&&x.date>0&&Number.isFinite(x.date)).sort((a,b)=>a.date-b.date).slice(-6);
  if(points.length<2){host.innerHTML='<p class="tiny muted">Log at least two qualifying main-lift sessions to see a trend.</p>';return}
  const low=Math.min(...points.map(p=>p.value)),high=Math.max(...points.map(p=>p.value)),spread=Math.max(5,high-low);
  const coords=points.map((p,i)=>[8+i*304/(points.length-1),70-(p.value-low)*56/spread]);
  const path=coords.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
  const label=document.createElement('div');label.className='row between';const current=document.createElement('strong');current.textContent=format(points.at(-1).value);const first=document.createElement('span');first.className='tiny muted';first.textContent='First: '+format(points[0].value);label.append(current,first);
  host.replaceChildren(label);const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 80');svg.setAttribute('role','img');svg.setAttribute('aria-label','Estimated strength trend, first '+format(points[0].value)+', latest '+format(points.at(-1).value));
  for(const y of [14,42,70]){const line=document.createElementNS(ns,'path');line.setAttribute('d','M8 '+y+' H312');line.setAttribute('stroke','var(--line)');line.setAttribute('stroke-dasharray','3 4');svg.append(line)}
  const line=document.createElementNS(ns,'path');line.setAttribute('d',path);line.setAttribute('fill','none');line.setAttribute('stroke','var(--lime)');line.setAttribute('stroke-width','2');svg.append(line);
  for(const [x,y] of coords){const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','3');dot.setAttribute('fill','var(--lime)');svg.append(dot)}host.append(svg);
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
 $('sxApexTrendLift').addEventListener('change',()=>renderTrend());
 const observe=()=>{const slot=$('sxAscensionProgrammeSlot');if(slot)new MutationObserver(programme).observe(slot,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-valuenow']});programme();refresh()};
 window.SXApexDashboard={refresh};window.addEventListener('pageshow',()=>{programme();refresh()});window.addEventListener('spartx:preferencesChanged',refresh);window.addEventListener('spartx:ascensionCycleUpdated',programme);document.addEventListener('visibilitychange',()=>{if(!document.hidden){programme();refresh()}});
 observe();
})();
