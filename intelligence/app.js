/* SpartanX Intelligence v0.1 — dashboard controller (read-only).
   No calls to the SpartanX app, network endpoints, or external SDKs. */
(function () {
  'use strict';
  const E=window.SXEngine;
  const Bridge=window.SXBridge;
  if(!E){const banner=document.getElementById('dataBanner');const pill=document.getElementById('modePill');if(pill)pill.textContent='● LOAD ERROR';if(banner)banner.textContent='Analytics engine could not load. Reopen Intelligence while online; saved workouts are unchanged.';return;}
  const $=id=>document.getElementById(id);
  const escapeHtml=str=>String(str??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const format=(n,max=0)=>Number.isFinite(n)?n.toLocaleString('en-GB',{maximumFractionDigits:max}):'—';
  const fmtKg=n=>Number.isFinite(n)?format(n,1)+' kg':'—';
  const formatPct=n=>n==null?'—':(n>0?'+':'')+format(n,1)+'%';
  const core=E.CORE;
  const SECTION_KEY='sx_intelligence_active_section_v1';
  const SECTION_NAMES=['overview','performance','muscles','intelligence'];
  const sectionValid=value=>SECTION_NAMES.includes(value);
  function initialSection(){
    const query=new URLSearchParams(window.location.search).get('tab');
    if(sectionValid(query))return query;
    return 'performance';
  }
  const state={tab:'performance',range:0,selectedLift:'Bench Press',overviewLift:'Bench Press',athlete:'strength',goals:{},source:'demo',profile:null,analysis:null,live:null,liveSummary:null,liveLift:'',liveSignature:'',showCombined:false,showContext:false,muscleRange:'week'};
  const titles={
    overview:['','Spartan Intelligence',''],
    performance:['','Strength',''],
    muscles:['','Muscles',''],
    intelligence:['','Insights','']
  };
  const defaultGoal={'Squat':200,'Bench Press':160,'Deadlift':230,'Overhead Press':100};
  const savedGoalsKey='sx_intelligence_demo_goals_v1';
  const linkedGoalsKey='sx_intelligence_linked_goals_v1';
  let toastTimer;
  function toast(msg){
    const node=$('toast');node.textContent=msg;node.classList.add('show');
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),2700);
  }
  function readSavedGoals(){
    try{const g=JSON.parse(localStorage.getItem(savedGoalsKey)||'{}');return g&&typeof g==='object'?g:{}}catch(_){return{}}
  }
  function saveGoals(){
    // Only Intelligence-owned keys are writable; SpartanX workouts stay untouched.
    try{
      if(state.source==='demo'){
        const saved=readSavedGoals();saved[state.athlete]=state.goals;
        localStorage.setItem(savedGoalsKey,JSON.stringify(saved));
        return true;
      }
      if(state.source.startsWith('spartanx')){
        localStorage.setItem(linkedGoalsKey,JSON.stringify({...readLinkedGoals(),[state.selectedLift]:state.goals[state.selectedLift]}));
        return true;
      }
      // Manually imported workout previews are held in memory, by design.
      return null;
    }catch(_){return false}
  }
  function readLinkedGoals(){
    try{const saved=JSON.parse(localStorage.getItem(linkedGoalsKey)||'{}');return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{}}catch(_){return{}}
  }
  function loadDemo(type){
    state.profile=E.makeDemoProfile(type);
    state.athlete=type;
    state.source='demo';
    state.goals=Object.assign({},state.profile.goals,readSavedGoals()[type]||{});
    $('athleteSelect').value=type;
    syncResumeLink(false);
    $('modePill').textContent='● DEMO DATA';
    $('dataBanner').innerHTML='<span class="banner-symbol">ⓘ</span><span><strong>Demonstration mode</strong> — All training data is fictional. Recommendations are previews and must not be treated as individual coaching advice.</span>';
    state.analysis=E.analyse(state.profile.sessions,state.range);
    renderAll();
  }

  // The provisional panel NEVER enters state.profile.sessions or E.analyse().
  // SpartanX's historical charts use finished and saved workouts only.
  function renderLivePanel(){
    const section=$('liveSessionSection');
    if(!section)return;
    const live=state.live,summary=state.liveSummary;
    const active=state.source.startsWith('spartanx')&&['live','waiting'].includes(live?.status);
    section.hidden=!active;
    if(!active){const d=$('sxLiveDisclosure');if(d)d.open=false;return;}
    $('liveWorkoutTitle').textContent=live.name||'Active workout';
    const elapsed=Math.floor(Math.max(0,Number(live.elapsed)||0)/60);
    $('liveWorkoutStatus').textContent=(live.paused?'Paused · ':'')+
      (elapsed>=60?Math.floor(elapsed/60)+' h '+elapsed%60+' min':elapsed+' min')+
      ' · Not saved';
    const compact=$('sxLiveCompactMetrics');
    if(compact)compact.textContent=format(summary.sets)+' sets · '+fmtKg(summary.workingVolumeKg)+' working volume · RPE '+(summary.avgRpe==null?'—':format(summary.avgRpe,1));
    const metric=(label,value,sub)=>
      '<div class="sx-live-metric"><small>'+escapeHtml(label)+'</small><strong>'+escapeHtml(String(value))+
      '</strong><span>'+escapeHtml(sub)+'</span></div>';
    $('liveSessionMetrics').innerHTML=
      metric('Completed sets',format(summary.sets),summary.workingSets+' working · '+summary.warmupSets+' other')+
      metric('Total volume',format(summary.volumeKg,1)+' kg','All checked resistance sets')+
      metric('Working volume',format(summary.workingVolumeKg,1)+' kg','Completed working sets only')+
      metric('Average RPE',summary.avgRpe==null?'—':format(summary.avgRpe,1),
       summary.avgRpe==null?'Log RPE on working sets':summary.highEffort+' sets at RPE 9+');
    const detail=$('liveWorkoutDetails');
    if(!summary.selected){
      detail.hidden=false;
      $('liveExerciseTitle').textContent='Waiting for completed sets';
      $('liveExerciseSelect').innerHTML='<option value="">No completed exercises</option>';
      $('liveExerciseSelect').disabled=true;
      $('liveExerciseCompare').innerHTML='<div class="sx-live-waiting">Finish and tick a valid set in SpartanX to start live exercise analysis.</div>';
      $('liveExerciseSets').innerHTML='';
      $('liveExerciseAdvice').innerHTML='';
      return;
    }
    detail.hidden=false;
    $('liveExerciseSelect').disabled=false;
    const exercise=summary.selected;
    state.liveLift=exercise.name;
    $('liveExerciseTitle').textContent=exercise.name;
    $('liveExerciseSelect').innerHTML=summary.exercises.map(ex=>
      '<option value="'+escapeHtml(ex.name)+'" '+(ex.name===exercise.name?'selected':'')+'>'+escapeHtml(ex.name)+'</option>').join('');
    const deltaText=n=>n==null?'No comparison':(n>0?'+':'')+format(n,1)+'%';
    const deltaClass=n=>n==null?'':n>0?'positive':n<0?'negative':'';
    const mini=(title,value,sub,cls='')=>'<div class="sx-live-mini"><small>'+escapeHtml(title)+
      '</small><strong>'+escapeHtml(value)+'</strong><em class="'+cls+'">'+escapeHtml(sub)+'</em></div>';
    $('liveExerciseCompare').innerHTML=exercise.isometric?
      mini('Heaviest hold',exercise.bestHold?fmtKg(exercise.bestHold.weight)+' × '+exercise.bestHold.durationSeconds+' s':'—','Separate from bench press 1RM')+
      mini('Total hold duration',format(exercise.holdSeconds,0)+' s',exercise.working+' completed holds')+
      mini('Best previous same-load hold',exercise.previousBestSeconds==null?'—':format(exercise.previousBestSeconds,0)+' s','Compare only if hold position and technique match'):
      mini('Estimated top-set 1RM',exercise.bestE1rm==null?'—':fmtKg(exercise.bestE1rm),
        exercise.bestE1rm==null?'Needs a 1–12 rep working set':'Epley estimate; not a verified max')+
      mini(exercise.comparisonKind==='programme'?'Vs previous linked top set':exercise.comparisonKind==='independent'?'Vs previous independent top set':'Programme comparison',deltaText(exercise.estimateDelta),
        exercise.comparisonContext||'No comparable saved set')+
      mini('Working volume',fmtKg(exercise.workVolumeKg),
        exercise.plannedVolume>0?fmtKg(exercise.plannedVolume)+' prescribed · '+format(exercise.volumeProgress,1)+'% of planned volume':
        exercise.plannedCount?exercise.working+' of '+exercise.plannedCount+' prescribed sets · load target unavailable':'Live partial session · full-volume comparison after saving');
    $('liveExerciseSets').innerHTML='<strong>COMPLETED SETS · '+exercise.completed+'</strong>'+
      exercise.sets.map((set,index)=>{
        const main=window.SXLive.working(set);
        return '<div class="sx-live-set-row"><span class="sx-live-set-tag">'+(main?'SET':'OTHER')+' '+escapeHtml(String(set.index||index+1))+
        '</span><span>'+escapeHtml(format(set.weight,1)+' kg × '+(exercise.isometric?set.durationSeconds+' s':set.reps+' reps'))+
        '</span><span>'+escapeHtml(String(set.type||'Working Set'))+
        '</span><span>'+(set.rpe==null?'RPE —':'RPE '+escapeHtml(format(set.rpe,1)))+'</span></div>';
      }).join('');
    const signals=[{tag:'EFFORT / FATIGUE SIGNAL',data:exercise.fatigue},{tag:'NEXT-SESSION GUIDANCE',data:exercise.advice}];
    $('liveExerciseAdvice').innerHTML=signals.map(item=>
      '<article class="'+escapeHtml(item.data.kind)+'"><span class="sx-live-advice-tag">'+item.tag+
      '</span><h4>'+escapeHtml(item.data.title)+'</h4><p>'+escapeHtml(item.data.detail)+'</p></article>').join('');
  }
  function refreshLiveOnly(repaint=true){
    if(!state.source.startsWith('spartanx'))return;
    const live=window.SXBridge?.readLive?.()||{status:'idle',exercises:[]};
    // SpartanX saves its draft frequently. Avoid rerendering for irrelevant
    // elapsed-second changes when no set, RPE, or exercise data has changed.
    const signature=JSON.stringify([live.status,live.name,live.paused,Math.floor((live.elapsed||0)/60),live.exercises]);
    if(repaint&&signature===state.liveSignature)return;
    state.liveSignature=signature;
    state.live=live;
    try{state.liveSummary=window.SXLive?.summarise?.(live,state.profile?.sessions||[],state.liveLift)||{status:'idle',exercises:[],selected:null,sets:0,volumeKg:0};}catch(error){console.warn('Intelligence live preview unavailable',error);state.liveSummary={status:'idle',exercises:[],selected:null,sets:0,volumeKg:0};}
    if(repaint)renderLivePanel();
  }

  function syncResumeLink(active){
    const link=$('sxIntelResume');
    if(link)link.hidden=!active;
  }
  function loadSpartanX(silent=false){
    try{return loadSavedSpartanX(silent)}catch(error){
      console.error('Intelligence startup failed',error);
      const pill=$('modePill'),banner=$('dataBanner');
      if(pill)pill.textContent='● LOAD ERROR';
      if(banner){banner.hidden=false;banner.textContent='Intelligence could not finish loading. Your saved workouts are unchanged. ';const retry=document.createElement('button');retry.type='button';retry.textContent='Retry';retry.addEventListener('click',()=>location.reload());banner.append(retry);}
      return false;
    }
  }
  function loadSavedSpartanX(silent=false){
    const result=Bridge?.read();
    const status=result?.status||'unavailable';
    const connected=status==='connected';
    const ascensionHistory=Bridge?.readAscensionHistory?.()||[];
    // Intentionally show an empty dashboard, never switch silently to fictional data.
    state.profile={
      name:connected?(result.profile?.name||'SpartanX Athlete'):'SpartanX Athlete',
      label:connected?'Your completed workouts':'No saved workouts available',
      sessions:connected?result.sessions:[],
      ascensionHistory,
      isDemo:false
    };
    state.source=connected?'spartanx':'spartanx-'+status;
    state.goals=Object.assign({},defaultGoal,readLinkedGoals());
    refreshLiveOnly(false);
    const hasLive=['live','waiting'].includes(state.live?.status);
    syncResumeLink(hasLive);
    $('modePill').textContent=hasLive?'● LIVE SESSION':connected?'● CONNECTED':'● '+(status==='empty'?'NO WORKOUTS':'NOT CONNECTED');
    const line=connected
      ?'<strong>'+result.sessions.length+' saved workouts</strong>'
      :hasLive
      ?'<strong>Active workout · unsaved.</strong> Save to enable historical comparisons.'
      :'<strong>No saved workout history on this device.</strong> Connect or import via settings.';
    $('dataBanner').innerHTML='<span class="banner-symbol">ⓘ</span><span>'+line+' <a class="sx-back-link" href="../?sxReturn=intelligence">Back to SpartanX</a></span>';
    const detail=$('connectionDetails');
    if(detail)detail.textContent=connected
      ?'Connected to '+result.sessions.length+' valid completed workouts (read-only)'+(hasLive?' and an active draft.':'.')
      :hasLive?'Active unsaved workout connected; no prior saved sessions found.':result?.reason||'Unable to find SpartanX workout history in this browser.';
    renderAll();
    if(!silent)toast(hasLive?'Live workout connected':connected?'SpartanX workouts loaded: '+result.sessions.length:'No local workout history found.');
    return connected||hasLive;
  }
  function loadImported(raw){
    const src=Array.isArray(raw)?raw:raw?.sessions||raw?.db?.sessions||raw?.data?.sessions;
    if(!Array.isArray(src))throw new Error('No sessions array found. Choose a SpartanX JSON workout export.');
    if(src.length>5000)throw new Error('This preview supports a maximum of 5,000 workouts.');
    const sessions=E.normalizeSessions(src);
    if(sessions.length===0)throw new Error('No valid completed workouts were found.');
    state.profile={name:'Imported Athlete',label:'Local JSON Preview',sessions,isDemo:false};
    state.importedRaw=src;
    state.source='import';
    state.goals=Object.assign({},defaultGoal);
    syncResumeLink(false);
    $('modePill').textContent='● LOCAL IMPORT';
    $('dataBanner').innerHTML='<span class="banner-symbol">ⓘ</span><span><strong>Local preview</strong> — You loaded '+sessions.length+' workout sessions from a JSON file. The data is held only in this tab and is not synced to SpartanX or uploaded.</span>';
    state.analysis=E.analyse(sessions,state.range);
    renderAll();
    return sessions.length;
  }
  function updatePageChrome(){
    const focus=$('sxTrainingFocus'),range=$('sxHistoryRange'),banner=$('dataBanner');
    if(focus)focus.hidden=state.tab!=='overview';
    if(range)range.hidden=state.tab==='muscles'&&state.muscleRange==='week';
    if(banner)banner.hidden=state.tab!=='overview'&&state.source==='spartanx'&&!String($('modePill')?.textContent||'').includes('ERROR');
  }
  function setTab(tab){
    if(!titles[tab])return;
    if(state.tab!==tab){const d=$('sxLiveDisclosure');if(d)d.open=false;}
    state.tab=tab;
    try{
      const url=new URL(window.location.href);
      url.searchParams.set('tab',tab);
      window.history.replaceState(null,'',url.pathname+url.search+url.hash);
    }catch(_){}
    document.querySelectorAll('[data-page]').forEach(el=>{const active=el.dataset.page===tab;el.hidden=!active;el.classList.toggle('active',active)});
    document.querySelectorAll('[data-tab]').forEach(btn=>{const active=btn.dataset.tab===tab;btn.classList.toggle('active',active);if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')});
    const title=titles[tab];$('sectionKicker').textContent=title[0];$('pageTitle').textContent=title[1];$('pageSubtitle').textContent=title[2];
    document.querySelector('.main-shell').scrollIntoView({behavior:'instant',block:'start'});
    renderAll();
  }
  function pathChart(strength,large=false){
    const groups=[
      {id:'actual',label:'Heaviest logged working set',color:'#dfa945',dash:'',records:strength.actualRecords},
      {id:strength.hasPrimary?'primary':'independent',label:strength.hasPrimary?'Top sets':'Top sets / legacy working sets',color:'#e3e7ed',dash:'',records:strength.trendRecords},
      {id:'combined',label:'Top + back-off sets (mean)',color:'#91b7e1',dash:'6 5',records:state.showCombined?strength.combinedRecords:[]},
      {id:'support',label:'Assistance / support',color:'#76ce98',dash:'',pointsOnly:true,records:state.showContext?strength.tracks.support:[]},
      {id:'independent-context',label:'Independent workouts',color:'#86b7ec',dash:'',pointsOnly:true,records:state.showContext&&strength.hasPrimary?strength.tracks.independent:[]},
      {id:'deload',label:'Deload',color:'#a3a8b1',dash:'',pointsOnly:true,records:state.showContext?strength.tracks.deload:[]}
    ].filter(g=>g.records?.length);
    const records=groups.flatMap(g=>g.records);
    if(!records.length)return '<div class="chart-empty">No completed comparable sets in this range yet.</div>';
    const width=650,height=large?258:190,padLeft=44,padRight=15,padTop=23,padBottom=35;
    const values=records.map(r=>r.max),min=Math.min(...values),max=Math.max(...values);
    const margin=Math.max(3,(max-min)*.19),lo=Math.max(0,min-margin),hi=max+margin;
    const plotW=width-padLeft-padRight,plotH=height-padTop-padBottom;
    const dates=records.map(r=>Date.parse(r.date)),from=Math.min(...dates),to=Math.max(...dates);
    const xx=r=>padLeft+(from===to?plotW/2:plotW*(Date.parse(r.date)-from)/(to-from));
    const yy=v=>padTop+(hi-v)/(hi-lo)*plotH;
    const guides=[0,.5,1].map(t=>{
      const y=padTop+t*plotH,n=hi-t*(hi-lo);
      return '<line x1="'+padLeft+'" x2="'+(width-padRight)+'" y1="'+y+'" y2="'+y+'" stroke="#35363b" stroke-dasharray="4 6"/><text x="'+(padLeft-8)+'" y="'+(y+3)+'" text-anchor="end" fill="#969ba2" font-size="12">'+format(n,0)+'</text>';
    }).join('');
    const label=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
    const series=groups.map(g=>{
      const points=g.records.slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
      const path=points.map((r,i)=>{const adjacent=g.id!=='combined'||(i>0&&strength.trendRecords.findIndex(x=>x.id===r.id&&x.date===r.date)===strength.trendRecords.findIndex(x=>x.id===points[i-1].id&&x.date===points[i-1].date)+1);return (i&&adjacent?'L':'M')+xx(r).toFixed(1)+' '+yy(r.max).toFixed(1);}).join(' ');
      const line=!g.pointsOnly&&points.length>1?'<path data-strength-track="'+g.id+'" d="'+path+'" fill="none" stroke="'+g.color+'" stroke-width="3" stroke-dasharray="'+g.dash+'" stroke-linecap="round" stroke-linejoin="round"/>':'';
      const dots=points.map(r=>'<circle tabindex="0" data-strength-track="'+g.id+'" cx="'+xx(r).toFixed(1)+'" cy="'+yy(r.max).toFixed(1)+'" r="4.5" fill="'+(g.pointsOnly?'#101113':g.color)+'" stroke="'+g.color+'" stroke-width="2"><title>'+escapeHtml(g.label+' · '+label(new Date(r.date))+(r.cycleId?' · Cycle '+label(new Date(r.cycleId))+' W'+r.week:'')+' · '+(g.id==='actual'?fmtKg(r.set.weight)+' × '+r.set.reps+' · '+r.source:g.id==='combined'?r.workingSets.map(s=>fmtKg(s.weight)+' × '+s.reps+' · RPE '+(s.rpe??'—')+' · '+fmtKg(s.max)).join(' / ')+' · Mean '+fmtKg(r.max):fmtKg(r.set.weight)+' × '+r.set.reps+' · '+fmtKg(r.max)+' estimated 1RM · RPE '+(r.set.rpe==null?'—':r.set.rpe)+(r.topSource==='legacy-working'?' · Legacy working-set fallback':'')))+'</title></circle>').join('');
      return line+dots;
    }).join('');
    const legend='<div class="sx-strength-track-legend">'+groups.map(g=>'<span><i style="--track-color:'+g.color+';'+(g.pointsOnly?'background:transparent;border:2px solid var(--track-color);':g.id==='combined'?'background:transparent;border:0;border-top:2px dashed var(--track-color);width:20px;height:0;border-radius:0;':'')+'"></i>'+g.label+'</span>').join('')+'</div>';
    return '<svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="Estimated strength and actual heaviest logged working weight; optional contextual records">'+guides+series+
      '<text x="'+padLeft+'" y="'+(height-9)+'" fill="#898e96" font-size="12">'+label(new Date(from))+'</text>'+
      (from===to?'':'<text x="'+(width-padRight)+'" y="'+(height-9)+'" fill="#898e96" font-size="12" text-anchor="end">'+label(new Date(to))+'</text>')+'</svg>'+legend;
  }
  function kpi(label,value,sub,icon){
    return '<article class="kpi'+(label==='Training volume'?' kpi-volume':'')+'"><div class="kpi-top"><span>'+escapeHtml(label)+'</span><span class="kpi-icon" aria-hidden="true">'+icon+'</span></div><div class="kpi-value">'+escapeHtml(value)+'</div><div class="kpi-sub">'+sub+'</div></article>';
  }
  function renderKpis(){
    const lift=state.overviewLift;
    const metrics=state.analysis.byLift[lift];
    const period=state.range===0?'All time':'Last '+state.range+' days';
    const delta=metrics.trend;
    const deltaSub=delta==null?'At least two comparable sessions needed':
      '<span class="'+(delta>=0?'positive':'negative')+'">'+formatPct(delta)+'</span> estimated 1RM change';
    $('snapshotTitle').textContent=lift+' performance snapshot';
    $('snapshotSubtitle').textContent='All four metrics reflect '+lift+' · '+period.toLowerCase();
    $('kpiGrid').innerHTML=
      kpi('Lift sessions',format(metrics.sessions),period+' · '+escapeHtml(lift),'▣')+
      kpi('Training volume',format(metrics.volumeKg)+' kg','Working sets × reps × kg · '+period,'▤')+
      kpi('Strength trend',formatPct(delta),deltaSub,'↗')+
      kpi('Training days',format(metrics.activeDays),'Unique '+escapeHtml(lift)+' training days','◷');
  }
  function renderAthleteOverview(snapshot){
    const a=state.analysis,root=$('sxAthleteOverview');
    if(!root)return;
    const report=snapshot?.ascension,active=state.source.startsWith('spartanx')&&report&&report.status!=='no-cycle'&&report.lifts?.length;
    const cycle=active?report.cycleTrend:null;
    const period=state.range===0?'All time':'Last '+state.range+' days';
    const source=state.source==='demo'?'Demo data':state.source==='import'?'Imported workouts':'Saved workouts';
    const generalRows=()=>core.map(name=>{
      const records=a.strength[name].trendRecords;
      const first=records[0],last=records.at(-1);
      return {name,points:records.map((r,i)=>({v:r.max,x:i+1})),delta:records.length>=2&&first.max>0?100*(last.max/first.max-1):null};
    });
    // Athlete strength is chronological across cycles. The separate cycle review
    // owns the current programme's week-specific metrics and missing weeks.
    const selected=new Set((active?report.lifts:[]).map(l=>E.canonical(l.lift)));
    const rows=generalRows().filter(row=>row.points.length>0||selected.has(row.name));
    const weekNumbers=active?[...new Set(report.lifts.map(l=>l.week))]:[];
    const status=active?(weekNumbers.length===1?'WEEK '+weekNumbers[0]+' OF 6':'MIXED LIFT WEEKS · '+weekNumbers.sort().join(' / ')):'';
    $('sxAthletePeriod').textContent=source+' · '+period+(active?' · ASCENSIONX '+status:'');
    const valid=rows.filter(r=>Number.isFinite(r.delta));
    // Untrained lifts must not suppress genuine progression in recorded lifts.
    const change=valid.length?valid.reduce((n,r)=>n+r.delta,0)/valid.length:null;
    const strengthCaption=valid.length?valid.length+' comparable lifts':'No comparable trend yet';
    $('sxIntelEmpty').hidden=!!a.sessionsRange||!!active||rows.some(row=>row.points.length>0);
    for(const id of ['sxOverviewStrengthHeading','sxOverviewStrengthNote','sxAthleteLifts'])$(id).hidden=!rows.length;
    if(active){
      const main=report.lifts.reduce((n,l)=>n+l.recordedWeeks,0),possible=report.lifts.length*5;
      const supports=cycle?.weeks.reduce((n,w)=>n+w.supportSessions,0)??0;
      $('sxAthleteTotals').innerHTML=kpi('Strength trend',formatPct(change),strengthCaption,'')+
        kpi('Programme completion',main+'/'+possible,'Main lift-weeks · '+supports+' support sessions','');
    }else{
      $('sxAthleteTotals').innerHTML=kpi('Strength trend',formatPct(change),strengthCaption,'')+kpi('Sessions',format(a.sessionsRange),escapeHtml(period),'');
    }
    $('sxAthleteLifts').innerHTML=rows.map(row=>{
      const pts=row.points.filter(p=>Number.isFinite(p.v)),vals=pts.map(p=>p.v),lo=Math.min(...vals),hi=Math.max(...vals);
      const end=Math.max(1,pts.length),coord=p=>[4+(p.x-1)*92/Math.max(1,end-1),hi===lo?15:26-20*(p.v-lo)/(hi-lo)];
      const lines=pts.slice(1).map((p,i)=>p.x===pts[i].x+1?'<line x1="'+coord(pts[i])[0]+'" y1="'+coord(pts[i])[1]+'" x2="'+coord(p)[0]+'" y2="'+coord(p)[1]+'" stroke="currentColor" stroke-width="2"/>':'').join('');
      const dots=pts.map(p=>'<circle cx="'+coord(p)[0]+'" cy="'+coord(p)[1]+'" r="2" fill="currentColor"/>').join('');
      const spark=pts.length?'<svg viewBox="0 0 100 30" aria-hidden="true">'+lines+dots+'</svg>':'';
      const tone=row.delta==null||Math.abs(row.delta)<2?'':row.delta>0?'positive':'negative';
      return '<button type="button" class="sx-athlete-lift sx-overview-lift-card" data-overview-lift="'+escapeHtml(row.name)+'" aria-label="'+escapeHtml(row.name)+' estimated 1RM '+fmtKg(pts.at(-1)?.v)+'; '+formatPct(row.delta)+'; '+pts.length+' saved top sets"><span class="sx-strength-name">'+escapeHtml(row.name)+'<small>'+pts.length+' saved '+(pts.length===1?'top set':'top sets')+'</small></span><span class="sx-athlete-spark '+tone+'">'+spark+'</span><strong class="'+tone+'">'+formatPct(row.delta)+'</strong></button>';
    }).join('');
    const muscleRows=a.muscleRows.filter(m=>m.sets>0).slice(0,4),max=Math.max(1,...muscleRows.map(m=>m.sets));
    $('sxOverviewMuscleSummary').hidden=!muscleRows.length;
    $('sxAthleteMuscles').innerHTML=muscleRows.map(m=>
      '<div class="sx-athlete-muscle-row"><div><span>'+escapeHtml(m.name)+'</span><strong>'+format(m.sets,2)+'</strong></div><div class="sx-athlete-muscle-bar"><i style="width:'+Math.round(100*m.sets/max)+'%"></i></div></div>').join('')||'<p>No recent recorded sets.</p>';
    const findings=[];
    if(active){
      if(change!==null)findings.push([change>2?'positive':change< -2?'negative':'neutral',change>2?'Strength improving':change< -2?'Review strength trend':'Strength broadly stable']);
      else if(a.sessionsRange)findings.push(['neutral','Gathering strength evidence']);
      for(const l of report.lifts.filter(l=>['watch','caution'].includes(l.status)))findings.push(['negative','Review '+l.lift.toLowerCase()+' recovery']);
      if(weekNumbers.includes(6))findings.push(['neutral','Planned deload']);
      else if(weekNumbers.includes(5))findings.push(['neutral','Deload scheduled next']);
      if((cycle?.weeks.reduce((n,w)=>n+w.supportSessions,0)||0)===0)findings.push(['neutral','No linked support sessions recorded']);
    }else if(a.sessionsRange)findings.push(...E.insights(a).slice(0,3).map(x=>[x.kind==='positive'?'positive':x.kind==='caution'?'negative':'neutral',x.title]));
    $('sxOverviewSignalsHeading').hidden=$('sxAthleteSignals').hidden=!findings.length;
    $('sxAthleteSignals').innerHTML=findings.slice(0,4).map(([kind,label])=>'<button type="button" class="sx-athlete-signal" data-insight-detail><span class="'+kind+'" aria-hidden="true">'+(kind==='positive'?'↗':kind==='negative'?'!':'○')+'</span>'+escapeHtml(label)+'<span aria-hidden="true">›</span></button>').join('')||'<p>Gathering evidence</p>';
  }
  function renderOverview(snapshot){
    renderAthleteOverview(snapshot);
    renderKpis();
    $('consistencyTitle').textContent=state.overviewLift+' training consistency';
    $('consistencySubtitle').textContent='Sessions · last eight weeks';
    const weeks=state.analysis.weeklyByLift[state.overviewLift];
    const max=Math.max(4,...weeks.map(x=>x.count));
    $('consistencyChart').innerHTML='<div class="week-bars">'+weeks.map(x=>{
      const size=Math.max(4,Math.round(x.count/max*82));
      return '<div class="week-col"><span class="week-value">'+x.count+'</span><span class="week-bar" style="height:'+size+'px"></span><small>W'+x.week+'</small></div>';
    }).join('')+'</div>';
  }
  function selectLift(name){
    if(!core.includes(name))return;
    state.selectedLift=name;state.overviewLift=name;
    renderOverview(window.SXDecisionPanels?.load?.());
    $('goalStatus').textContent='';
    renderPerformance();
  }
  function renderPerformance(){
    const stats=state.analysis.strength;
    $('liftTabs').innerHTML=core.map(name=>'<button type="button" class="lift-tab '+(state.selectedLift===name?'active':'')+'" data-lift="'+escapeHtml(name)+'">'+escapeHtml(name)+'</button>').join('');
    const s=stats[state.selectedLift];
    $('performanceTitle').textContent=state.selectedLift+' estimated 1RM';
    $('performanceChart').innerHTML=pathChart(s,true);
    if($('sxCombinedLatest'))$('sxCombinedLatest').textContent=fmtKg((s.combinedRecords||[]).at(-1)?.max);
    if($('sxCombinedToggle'))$('sxCombinedToggle').checked=state.showCombined;
    if($('sxContextToggle'))$('sxContextToggle').checked=state.showContext;
    const history=$('sxStrengthRecordList');
    if(history){
      const included=new Set(s.trendRecords);
      const dateLabel=value=>new Date(value).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
      history.innerHTML=s.allRecords.slice().reverse().map(r=>{
        const p=r.programme;
        const cycleId=r.cycleId||p?.cycleId,week=r.week||p?.week;
        const cycleNumber=s.cycleCoverage.findIndex(c=>c.cycleId===cycleId)+1;
        const label=p?.system==='adaptive-block'?'Periodised · W'+week:cycleId?'Cycle '+(cycleNumber||'')+' · W'+week+' · '+dateLabel(cycleId):r.track==='support'?'Support':'Independent';
        const reason=included.has(r)?'Included':r.excludedReason||(r.track==='deload'?'Deload · excluded':r.track==='support'?'Support · excluded':'Separate track · excluded');
        return '<div class="sx-strength-record"><span><strong>'+escapeHtml(dateLabel(r.date))+'</strong><small>'+escapeHtml(label)+'</small></span><span><strong>'+fmtKg(r.set.weight)+' × '+format(r.set.reps)+'</strong><small>'+fmtKg(r.max)+' e1RM · RPE '+(Number.isFinite(r.set.rpe)?format(r.set.rpe,1):'—')+(r.topSource==='legacy-working'?' · legacy working-set fallback':' · top set')+(r.combinedMax!=null?' · mean '+fmtKg(r.combinedMax)+' ('+r.workingSets.length+' sets)':'')+'</small></span><small>'+escapeHtml(reason)+'<br>'+escapeHtml(r.source||'Workout history')+'</small></div>';
      }).join('')||'<p class="small-copy">No saved eligible working sets in this range.</p>';
      $('sxStrengthRecordSummary').textContent=s.trendRecords.length+' included · '+s.allRecords.length+' eligible saved records';
      const coverage=$('sxStrengthCoverage');
      if(coverage){
        const live=state.source.startsWith('spartanx')?(state.live?.exercises||[]).find(ex=>ex.name===state.selectedLift&&ex.programmeLink?.role==='primary'):null;
        const liveTop=live?.sets.filter(set=>set.isTopSet&&E.estimatedMax(set)!=null).sort((a,b)=>b.weight-a.weight||b.reps-a.reps)[0];
        coverage.innerHTML='<p class="small-copy">Coverage across all saved history. Empty week slots mean no eligible linked record was found, not a failed lift.</p>'+
          s.cycleCoverage.map((c,i)=>c.periodised?'<div class="sx-coverage-row"><strong>Periodised · 12 weeks</strong><div class="sx-coverage-slots">'+Array.from({length:12},(_,j)=>j+1).map(w=>'<span class="'+(c.weeks.includes(w)?'is-saved':'')+'">W'+w+' '+(c.weeks.includes(w)?'✓':c.recoveryWeeks.includes(w)?'recovery':'—')+'</span>').join('')+'</div></div>':'<div class="sx-coverage-row"><strong>Cycle '+(i+1)+' · '+escapeHtml(dateLabel(c.cycleId))+'</strong><div class="sx-coverage-slots">'+[1,2,3,4,5].map(w=>'<span class="'+(c.weeks.includes(w)?'is-saved':'')+'">W'+w+' '+(c.weeks.includes(w)?'✓':'—')+'</span>').join('')+'<span>W6 '+(c.deload?'deload':'—')+'</span></div></div>').join('')+
          (liveTop?'<div class="sx-coverage-live"><strong>Live top set · not saved</strong><span>W'+escapeHtml(live.programmeLink.week)+' · '+fmtKg(liveTop.weight)+' × '+format(liveTop.reps)+' · '+fmtKg(E.estimatedMax(liveTop))+' e1RM · RPE '+(liveTop.rpe==null?'—':format(liveTop.rpe,1))+'</span><small>Included in historical trend only after Finish &amp; Save.</small></div>':'');
      }
    }
    $('goalTitle').textContent=state.selectedLift;
    $('currentMax').textContent=s.latest?fmtKg(s.latest.max):'—';
    const goal=state.goals[state.selectedLift]||defaultGoal[state.selectedLift];
    $('goalValue').textContent=fmtKg(goal);
    // Do not overwrite an in-progress edit when analysis is refreshed.
    if(document.activeElement!==$('goalInput'))$('goalInput').value=String(goal);
    const pct=s.latest?Math.round(100*s.latest.max/goal):0;
    $('goalBar').style.width=Math.min(100,pct)+'%';
    $('goalExplanation').textContent=s.latest?format(pct)+'% of target · '+(s.hasPrimary?'programmed loading sessions':'independent workouts'):'No comparable '+(s.hasPrimary?'programmed loading':'independent')+' sets in this range.';
    const host=$('sxGoalMilestonesContent');
    if(host){
      const G=window.SXGoalIntelligence;
      const linked=state.source.startsWith('spartanx'),saved=linked&&G?.readGoals()?.[G.goalKey(state.selectedLift)];
      const p=linked&&saved?G.fromStorage(state.selectedLift):G?.preview({lift:state.selectedLift,goal:Number(goal),current:null});
      host.replaceChildren();
      const line=(tag,copy)=>{const el=document.createElement(tag);el.textContent=copy;host.appendChild(el);};
      if(!p)line('p','Goal milestones unavailable.');
      else{
        line('p',linked&&saved?'Saved strength target · shared with AscensionX Continue.':linked?'Save this target to link it to AscensionX.':'Preview only · not linked to the saved athlete.');
        line('p',p.current==null?'No active AscensionX 1RM for this lift.':'Current AscensionX 1RM: '+fmtKg(p.current)+' · Target: '+fmtKg(p.goal)+' · Gap: '+fmtKg(p.gap));
        line('p','Estimated loads at RPE 8 (5 kg increments, rounded down). Target-capacity milestones are NOT weights to attempt today.');
        const table=document.createElement('table'),body=document.createElement('tbody');
        for(const values of [['Reps','Current','Goal'],...p.rows.map(x=>[x.reps,fmtKg(x.current),fmtKg(x.target)])]){
          const tr=document.createElement('tr');for(const v of values){const td=document.createElement(values[0]==='Reps'?'th':'td');td.textContent=v;tr.appendChild(td);}body.appendChild(tr);
        }
        table.appendChild(body);host.appendChild(table);line('p',p.guidance);
        if(linked&&saved&&p.current!=null){
          const P=window.SXAscensionPrescription,cycle=G.readCycle(localStorage);
          const workout=cycle&&P?.build?.(cycle,p.lift,localStorage);
          const auto=workout&&G.autonomousDecision?.(p.lift,localStorage,workout);
          const decision=auto||(workout&&G.nextFromStorage?.(p.lift,localStorage,workout));
          if(decision){
            line('h4','CORE · Next-session review');
            line('p',decision.reason+' · '+decision.observations+' eligible completed exposures.');
            if(auto){const c=auto.crossCycle;line('h4','Autonomous policy · '+auto.phase);line('p',c.cycles+' prior cycles · '+c.exposures+' comparable exposures · '+c.status.replaceAll('-',' ')+'.');line('p',c.successfulAdaptations+' adaptations met intended effort · '+c.difficultAdaptations+' did not.');}
            const previous=decision.reviewedOutcomes?.at(-1);
            if(previous)line('p','Previous reviewed adaptation · Week '+previous.week+' · '+previous.status.replaceAll('-',' ')+'.');
            line('p','Open AscensionX Continue to manage autonomous mode and eligible session adjustments. Increases require a readiness check.');
          }
        }
        line('p','Training max, baseline programme and completed records remain unchanged. Eligible adjustments affect the next session only.');
      }
    }
    $('strengthTable').innerHTML=core.map(name=>{
      const row=stats[name];
      const sign=row.delta==null?'':row.delta>0?'trend-positive':row.delta<0?'trend-negative':'';
      return '<tr><td>'+escapeHtml(name)+'</td><td>'+fmtKg(row.latest?.max)+'</td><td>'+fmtKg(row.best)+'</td><td class="'+sign+'">'+formatPct(row.delta)+'</td><td>'+row.trendRecords.length+'</td></tr>';
    }).join('');
  }
  function renderMuscles(){
    const weekly=state.muscleRange==='week',rows=weekly?state.analysis.muscleRows:state.analysis.rangeMuscleRows;
    const rangeLabel=weekly?'7 days':state.range===0?'all history':state.range+' days';
    const label=$('sxMuscleRangeLabel');if(label)label.textContent=rangeLabel.toUpperCase();
    const unknown=weekly?state.analysis.muscleExposureUnknown:state.analysis.rangeMuscleExposureUnknown;
    if($('sxMuscleUnknown')){$('sxMuscleUnknown').hidden=!unknown?.length;$('sxMuscleUnknown').textContent=unknown?.length?'Unclassified exercise names: '+unknown.join(', ')+'. These are not assigned speculative muscle credit.':'';}
    // Reuse SpartanX's existing anatomy renderer rather than a second,
    // simplified silhouette. Only genuinely logged recent working sets are
    // highlighted; the detailed counts below remain the authoritative data.
    const mapNode=$('sxIntelligenceBodyMap');
    const anatomy=window.SpartanXAnatomy;
    if(mapNode && anatomy && typeof anatomy.render==='function'){
      const muscleKeys={
        'chest':['chest'],'quads':['quads'],'hamstrings':['hamstrings'],
        'glutes':['glutes'],'calves':['calves'],'back':['back'],
        'upper back':['upper_back'],'lats':['lats'],'lower back':['lower_back'],
        'shoulders':['shoulders'],'triceps':['triceps'],
        'biceps':['biceps'],'traps':['traps'],'core':['core'],
        'posterior chain':['glutes','hamstrings']
      };
      // Use the same primary/secondary exercise roles as SpartanX itself.
      // Only primary and meaningful secondary stimulus is highlighted. Stabilising counts stay separate.
      const primary=new Set(),secondary=new Set();
      for(const session of (weekly?state.analysis.last7:state.analysis.scoped)||[]){
        for(const ex of session.exercises||[]){
          const hasWorkingSet=(ex.sets||[]).some(set=>{
            const type=String(set.type||'Working Set').toLowerCase();
            return !/(warm|cardio|excluded)/.test(type)&&
              !['w','x'].includes(type);
          });
          if(!hasWorkingSet)continue;
          const roles=window.SXMuscleLibrary?.muscles?.(ex.name);
          for(const muscle of roles?.primary||[])primary.add(muscle);
          for(const muscle of (roles?.secondary||[]))secondary.add(muscle);
        }
      }
      for(const muscle of primary)secondary.delete(muscle);
      // Legacy/demo data may use an older exercise name; keep its diagram.
      if(!primary.size){
        for(const row of rows.filter(row=>row.sets>0))
          for(const muscle of muscleKeys[String(row.name).toLowerCase()]||[])
            primary.add(muscle);
      }
      let gender='male';
      // The SpartanX profile's anatomy preference is already saved locally.
      // Read without modifying the existing athlete profile or workouts.
      if(state.source.startsWith('spartanx')){
        try{
          const saved=localStorage.getItem('spartx_db');
          if(saved && saved.length<=12*1024*1024){
            const profile=JSON.parse(saved)?.profile;
            if(profile?.standard==='female')gender='female';
          }
        }catch(_){}
      }
      mapNode.innerHTML=anatomy.render(primary,secondary,{gender});
      const overviewMap=$('sxAthleteBodyMap');
      if(overviewMap)overviewMap.innerHTML=anatomy.render(primary,secondary,{gender});
      mapNode.setAttribute('aria-label',primary.size
        ?'Front and back SpartanX muscle map: '+[...primary].join(', ')+' highlighted as trained in the selected workload period.'
        :'Front and back SpartanX muscle map: no recognised muscle groups trained in the last seven days.');
    }
    $('muscleGrid').innerHTML=rows.length?rows.map(row=>{
      const max=Math.max(1,...rows.map(r=>r.sets));
      const pct=100*row.sets/max;
      const days=row.daysSince===0?'Exposed today':row.daysSince===1?'Last exposure yesterday':'Last exposure '+row.daysSince+' days ago';
      const sources=Object.entries(row.exercises||{}).sort((a,b)=>b[1].sets-a[1].sets);
      return '<article class="muscle-card"><div class="muscle-card-head"><strong>'+escapeHtml(row.name)+'</strong></div><div class="sets-count">'+format(row.sets,2)+'<small>WEIGHTED STIMULUS EST. · '+escapeHtml(rangeLabel.toUpperCase())+'</small></div><div class="muscle-track"><i style="width:'+pct+'%"></i></div><div class="muscle-card-foot"><span>Primary '+row.primary+' · Secondary '+row.secondary+' · Stabilising '+row.stabilising+'</span><span class="recent">'+escapeHtml(days)+'</span></div>'+(sources.length?'<details><summary>Exercise contributions</summary>'+sources.map(([name,v])=>'<p class="small-copy">'+escapeHtml(name)+' · '+format(v.sets,2)+' ('+v.primary+' primary, '+v.secondary+' secondary, '+v.stabilising+' stabilising)</p>').join('')+'</details>':'')+'</article>';
    }).join(''):'<div class="panel">No workout history available for workload analysis.</div>';
  }
  function renderCoreArchitecture(){
    const host=$('sxCoreArchitecture');if(!host)return;
    let report=null;
    if(state.source.startsWith('spartanx'))try{report=window.SXAscensionAdaptive?.architectureReport?.();}catch(_){}
    if(!report){host.textContent='No connected adaptive AscensionX cycle available for architecture review.';return;}
    const rows=report.exposure.map(e=>'<p><strong>'+escapeHtml(e.lift)+'</strong> · '+e.days.length+' planned days ('+escapeHtml(e.days.join(', '))+')</p>').join('');
    const decisions=report.decisions.map(d=>'<div class="insight-card"><h3>'+escapeHtml(d.exercise)+'</h3><p>'+escapeHtml(d.reason)+'</p>'+(d.hingeBudget?.loggedHinges?.length?'<p>Completed extra hinges: '+escapeHtml(d.hingeBudget.loggedHinges.join(', '))+'</p>':'')+(d.hingeBudget?.primaryRotation?'<p>Primary deadlift variation replaces RDL this week.</p>':'')+d.candidates.map(c=>'<p>'+escapeHtml(c.lift)+' · '+(c.eligible?'score '+escapeHtml(c.score):'not eligible')+' · '+escapeHtml(c.reason)+'</p>').join('')+'</div>').join('');
    host.innerHTML='<h3>Week '+escapeHtml(report.week)+' · Planned compound exposure</h3><p>Distinct training days, not same-session variations. Read-only plan review; not completed training.</p>'+rows+
     (report.legacyRule?'<h3>Why v501 could select a secondary deadlift</h3><p><strong>'+escapeHtml(report.legacyRule.exercise)+'</strong> · '+escapeHtml(report.legacyRule.labels.join(', '))+'</p><p>'+escapeHtml(report.legacyRule.reason)+'</p><p>'+escapeHtml(report.legacyRule.caveat)+'</p>':'')+
     '<h3>Current weekly decisions</h3>'+(decisions||'<p>No scored secondary exposure change recorded for this week.</p>')+
     '<h3>Validation</h3>'+(report.issues.length?report.issues.map(x=>'<p>'+escapeHtml(x)+'</p>').join(''):'<p>No issues in the dedicated coverage and compound-count checks.</p>')+
     '<p>Scores are provisional coaching heuristics, not measured recovery or expected strength gains.</p>';
  }
  function renderPredictive(){
    const host=$('sxPredictiveIntelligence'),strength=$('sxPredictiveStrength'),sd=$('sxPredictiveStrengthDetails'),rd=$('sxPredictiveReviewDetails');if(!host||!strength)return;
    // Use canonical, locally stored history only for the connected athlete;
    // never mix imported/demo records with the saved athlete's evidence.
    if(state.source!=='spartanx'){host.hidden=true;host.textContent='';strength.textContent='';sd.hidden=true;rd.hidden=true;return;}
    host.hidden=false;sd.hidden=false;rd.hidden=false;
    try{
      const source=Bridge.read();
      const model=window.SXAthleteIntelligence?.build({core:window.SXCore,sessions:source.canonicalHistory||[],techniqueReviews:window.SXAthleteObservations?.activeTechniqueReviews?.(localStorage)||[],periodisedPlan:window.SXAthleteObservations?.activePeriodisedPlan?.(localStorage)||null,beforeMs:Date.now()});
      if(!model)throw Error('Predictive layer unavailable');
      const p=model.predictive,esc=escapeHtml;
      const row=(title,copy)=>'<p><strong>'+esc(title)+'</strong><br>'+esc(copy)+'</p>';
      strength.innerHTML='<p class="small-copy">Next comparable exposure · not a tested 1RM. Historical error ranges are not guaranteed outcomes.</p>'+
        (p.strength.slice(0,6).map(x=>row(x.name+' · '+x.equipment,fmtKg(x.next)+' next comparable e1RM · historical-error band '+fmtKg(x.low)+'–'+fmtKg(x.high)+' · '+x.recommendation)).join('')||'<p>Collect at least six matched strength exposures over three weeks with recorded effort and equipment.</p>');
      const plateaus=p.strength.filter(x=>x.plateau);
      host.innerHTML='<p class="small-copy">Matched completed exposures only. Recovery and muscle growth are not measured.</p>'+
        (plateaus.length?'<h4>Possible plateaus</h4>'+plateaus.slice(0,6).map(x=>row(x.name,x.recommendation)).join(''):'')+
        '<h4>Fatigue &amp; recovery review</h4>'+(p.fatigue.filter(x=>x.recentHard>=2).slice(0,6).map(x=>row(x.name+' · '+x.recentHard+'/3 high-effort exposures',x.recommendation)).join('')||'<p>No qualified repeated high-effort signal; recovery remains unmeasured.</p>')+
        '<h4>Recovery spacing &amp; overlap</h4>'+(p.recovery.slice(0,4).map(x=>row(x.name+' · '+x.shortPairs+' short / '+x.longPairs+' longer matched intervals',x.recommendation)).join('')||'<p>Not enough matched intervals for a spacing comparison.</p>')+p.overlap.slice(0,4).map(x=>row(x.muscle+' · '+x.linkedSets+' linked sets across '+x.days+' days',x.recommendation)).join('')+
        (model.deviations?.length?'<h4>AscensionX session deviations</h4>'+model.deviations.slice(0,5).map(x=>row(x.lift+' · Week '+x.week+' · '+window.SXSessionDeviation.label(x),window.SXSessionDeviation.describe(x))).join('')+'<p>Mixed strength tests are excluded from matched-dose learning. High-effort tests can cap overlapping assistance in the next normal training week; stored 1RM and primary prescriptions are unchanged.</p>':'')+
        '<h4>Video technique evidence</h4>'+(model.technique?.reviews.length?model.technique.reviews.slice(0,4).map(x=>row(x.lift+' · '+fmtKg(x.weightKg)+' × '+x.reps,x.observedOn+' · '+x.findings+(x.concentricSeconds!=null?' · Approx. clip ascent '+x.concentricSeconds+' s (not measured velocity)':'')+(x.visualRpe?' · Visual RPE '+x.visualRpe.join('–')+' (estimate, not logged RPE)':'')+(x.appliedFromWeek?' · Assistance feedback from Week '+x.appliedFromWeek:' · Review only'))).join('')+model.technique.signals.map(x=>row(x.lift+' · '+x.label,x.distinctDates+' distinct review date'+(x.distinctDates===1?'':'s')+' · '+(x.notNotedInLatest?'Not noted in the latest review; reassess before retaining the cue.':x.distinctDates===1?'Single observation; confirm on later lifts.':'Repeated observation; review comparable exposures.')+' '+x.cue)).join(''):'<p>No imported technique reviews in the active Periodised cycle.</p>')+
        '<h4>Exercise effectiveness</h4>' +(p.effectiveness.slice(0,6).map(x=>row(x.name+' · '+x.status,x.observations+' matched exposures · '+formatPct(x.loadChangePct)+' load change · '+x.recommendation)).join('')||'<p>Collect comparable assistance history across at least two programmes.</p>');
    }catch(_){host.textContent='Predictive evidence unavailable; saved workouts are unchanged.';strength.textContent='Strength projections unavailable.';}
  }
  function renderIntelligence(){
    const stats=state.analysis.strength;
    const names=core.filter(name=>stats[name].records.length>0);
    const history=state.analysis.sessionsRange>0||names.length>0;
    $('sxInsightsEmpty').hidden=history;
    $('sxRecommendationsDetails').hidden=!names.length;
    $('sxLatestInsightDetails').hidden=!state.profile.sessions.length;
    const observations=history?E.insights(state.analysis):[];
    const unique=[...new Map(observations.map(x=>[x.title.toLowerCase().trim(),x])).values()];
    const ranked=unique.slice().sort((a,b)=>Number(b.kind==='caution')-Number(a.kind==='caution'));
    $('sxInsightsSummary').innerHTML=ranked.slice(0,3).map(x=>'<div class="sx-intel-insight-row"><strong>'+escapeHtml(x.title)+'</strong><span class="flag '+escapeHtml(x.kind)+'">'+(x.kind==='caution'?'REVIEW':x.kind==='positive'?'PROGRESS':'OBSERVATION')+'</span></div>').join('');
    $('recommendationGrid').innerHTML=names.map(name=>{
      const records=stats[name].records,rec=E.recommendation(name,records);
      const latest=records.at(-1);
      const suggestion=rec.nextLabel||(
        rec.next==null?'Collect more sessions':
        rec.next===latest?.set.weight?'Maintain '+fmtKg(rec.next):
        'Consider '+fmtKg(rec.next));
      // Programme-linked advice must not suggest arbitrary loads or conflict
      // with the next AscensionX prescription.
      const sourceLabel=rec.sourceLabel||'Based on most recent comparable top sets';
      const actionLabel=rec.programme?'Next programmed step':'Suggested load';
      return '<article class="recommend-card"><div class="recommend-top"><div><h3>'+escapeHtml(name)+'</h3><p>'+escapeHtml(sourceLabel)+'</p></div><span class="flag '+rec.kind+'">'+escapeHtml(rec.kind==='positive'?'PROGRESS':rec.kind==='caution'?'REVIEW':'STEADY')+'</span></div><div class="recommend-label">RECOMMENDATION</div><div class="recommend-title">'+escapeHtml(rec.title)+'</div><p>'+escapeHtml(rec.detail)+'</p><div class="recommend-foot"><span>'+actionLabel+': <strong>'+escapeHtml(suggestion)+'</strong></span><span>Confidence: <strong>'+escapeHtml(rec.confidence)+'</strong></span></div></article>';
    }).join('');
    $('allInsights').innerHTML=unique.map(x=>'<article class="insight-card"><span class="insight-kicker '+x.kind+'">'+(x.kind==='positive'?'POSITIVE TREND':x.kind==='caution'?'WORTH REVIEWING':'TRAINING OBSERVATION')+'</span><h3>'+escapeHtml(x.title)+'</h3><p>'+escapeHtml(x.text)+'</p></article>').join('');
    // Keep separate programme-link decisions out of the demo and general
    // strength-estimate pathways. Only matching saved SpartanX links qualify.
    window.SXAdaptiveIntelligence?.render?.('sxAdaptiveIntelligence',{demo:state.source==='demo',mode:state.source});
     window.SXScientificPanels?.render?.('sxScientificVolume',{demo:state.source==='demo',experience:'intermediate'});
    window.SXDecisionPanels?.intelligence?.('sxDecisionIntelligence',{mode:state.source});
    renderCoreArchitecture();
    renderPredictive();
  }
  function renderAll(){
    if(!state.profile)return;
    updatePageChrome();
    state.analysis=E.analyse(state.profile.sessions,state.range,Date.now(),state.profile.ascensionHistory||[]);
    const snapshot=window.SXDecisionPanels?.load?.();
    renderOverview(snapshot);renderPerformance();renderMuscles();renderIntelligence();renderLivePanel();
    window.SXDecisionPanels?.cycleReview?.('sxCycleTrendHost',snapshot);
    // A complete workout view must include accessories that four-lift
    // powerlifting metrics and simplified muscle mapping do not surface.
    window.SXSessionBreakdown?.render({mode:state.source,range:state.range,
      sessions:state.source==='import'?state.importedRaw:state.profile.sessions});
  }
  document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>setTab(btn.dataset.tab)));
  document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>setTab(btn.dataset.go)));
  $('rangeSelect').addEventListener('change',e=>{state.range=Number(e.target.value);renderAll()});
  $('sxMuscleRange')?.addEventListener('change',e=>{state.muscleRange=e.target.value;updatePageChrome();if(state.analysis)renderMuscles()});
  $('liveExerciseSelect').addEventListener('change',e=>{
    state.liveLift=e.target.value;
    state.liveSummary=window.SXLive.summarise(state.live,state.profile?.sessions||[],state.liveLift);
    renderLivePanel();
  });
  $('sxAthleteLifts')?.addEventListener('click',e=>{const btn=e.target.closest('[data-overview-lift]');if(btn&&core.includes(btn.dataset.overviewLift)){state.selectedLift=btn.dataset.overviewLift;state.overviewLift=btn.dataset.overviewLift;setTab('performance');const audit=$('sxStrengthRecordDetails');if(audit)audit.open=false;}});
  $('sxAthleteSignals')?.addEventListener('click',e=>{if(e.target.closest('[data-insight-detail]'))setTab('intelligence')});
  $('liftTabs').addEventListener('click',e=>{const target=e.target.closest('[data-lift]');if(target)selectLift(target.dataset.lift)});
  $('sxCombinedToggle')?.addEventListener('change',e=>{state.showCombined=e.target.checked;renderPerformance()});
  $('sxContextToggle')?.addEventListener('change',e=>{state.showContext=e.target.checked;renderPerformance()});
  const goalField=$('goalInput');
  // Text input + numeric keyboard allows full text selection on mobile Safari.
  // Native <input type=number min=1 step=2.5> rejected valid goals such as
  // 160 kg without firing submit; validate the decimal ourselves instead.
  function selectGoalText(){
    try{goalField.select()}catch(_){}
  }
  goalField.addEventListener('focus',selectGoalText);
  goalField.addEventListener('click',selectGoalText);
  $('goalForm').addEventListener('submit',e=>{
    e.preventDefault();
    const typed=goalField.value.trim().replace(',', '.');
    const valid=/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(typed);
    const n=valid?Number(typed):NaN;
    if(!Number.isFinite(n)||n<1||n>1500){
      $('goalStatus').textContent='Enter a target between 1 and 1,500 kg.';
      toast('Enter a valid target from 1 to 1,500 kg.');
      return;
    }
    state.goals[state.selectedLift]=n;
    const saved=saveGoals();
    goalField.blur();
    renderPerformance();
    $('goalStatus').textContent=saved===false
      ?'Target updated, but this browser could not save it for next time.'
      :saved===null?'Target updated for this preview.'
      :'Saved '+state.selectedLift+' target: '+fmtKg(n)+'.';
    toast(saved===false?'Goal updated for now; local storage is unavailable.':'Saved '+state.selectedLift+' goal: '+fmtKg(n));
  });
  const dialog=$('sourceDialog');
  $('openSource').addEventListener('click',()=>dialog.showModal());
  $('connectSpartanX').addEventListener('click',()=>{const ok=loadSpartanX();if(ok)dialog.close()});
  $('refreshSpartanX').addEventListener('click',()=>{const ok=loadSpartanX();if(ok)dialog.close()});
  $('applyDemo').addEventListener('click',()=>{loadDemo($('athleteSelect').value);dialog.close();toast('Demo athlete loaded.')});
  $('resetDemo').addEventListener('click',()=>{loadDemo('strength');dialog.close();toast('Demo data restored.')});
  $('importInput').addEventListener('change',async e=>{
    const file=e.target.files?.[0],status=$('importStatus');if(!file)return;
    status.classList.remove('error');status.textContent='Reading locally...';
    if(file.size>10*1024*1024){status.classList.add('error');status.textContent='File exceeds the 10 MB preview limit.';return;}
    try{
      const raw=JSON.parse(await file.text());
      const count=loadImported(raw);
      status.textContent='Loaded '+count+' valid workout sessions. No data was uploaded.';
      dialog.close();setTab('overview');toast('Local workout preview loaded.');
    }catch(err){status.classList.add('error');status.textContent=err?.message||'Unable to read JSON file.'}
    finally{e.target.value=''}
  });
  loadSpartanX(true);
  // Restore the exact section selected before switching training focus.
  // Goal switching never resets the Powerlifting analysis or its workout data.
  const openingSection=initialSection();
  setTab(openingSection);
  // Same-origin local storage is shared only within the same browser/app context.
  // No timer polling: re-read after another tab edits the DB or when app regains focus.
  window.addEventListener('storage',event=>{
    if(!state.source.startsWith('spartanx'))return;
    if(event.key===Bridge?.storageKey||event.key==='ascensionx_strength_v1')loadSpartanX(true);
    else if(event.key===Bridge?.draftKey){
      refreshLiveOnly(true);
      syncResumeLink(['live','waiting'].includes(state.live?.status));
      $('modePill').textContent=['live','waiting'].includes(state.live?.status)?'● LIVE SESSION':
        state.profile?.sessions?.length?'● CONNECTED':'● NO WORKOUTS';
    }
  });
  window.addEventListener('pageshow',()=>{
    if(state.source.startsWith('spartanx'))loadSpartanX(true);
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden && state.source.startsWith('spartanx'))loadSpartanX(true);
  });
  window.addEventListener('focus',()=>{
    if(state.source.startsWith('spartanx'))loadSpartanX(true);
  });
  // All workouts are read-only. Only goals are saved under this module's own key.
})();