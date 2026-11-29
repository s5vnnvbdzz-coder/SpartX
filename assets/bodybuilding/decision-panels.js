/* Read-only recommendation views shared by SpartanX and SpartanX Intelligence.
 * Never modifies workouts, training maxes, active cycles or programme plans.
 */
(function(global){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const $=id=>global.document?.getElementById(id);
 const fmt=n=>n==null||!Number.isFinite(Number(n))?'—':Number(n).toLocaleString('en-GB',{maximumFractionDigits:1});
 const statusClass=key=>key==='positive'?'good':key==='caution'||key==='watch'||key==='review'?'watch':'neutral';
 function load(){
  try{return global.SXDecisionEngine?.fromStorage?.(global.localStorage)}
  catch(_){return null}
 }
 const readOnlyMessage='<p class="sx-decision-foot">Analysis only. No strength percentages, training maxes, saved cycles or completed sessions have been changed. No recovery guarantees.</p>';
 function liftCards(report){
  return (report?.lifts||[]).map(lift=>{
   const last=lift.latest;
   const main=last?
    '<span>'+fmt(last.heaviest)+' kg top load</span><span>'+fmt(last.estimatedMax)+' kg estimated 1RM</span>'+
     (last.avgRpe!=null?'<span>Average RPE '+fmt(last.avgRpe)+'</span>':'<span>RPE not recorded</span>'):
    '<span>No saved linked working sets found yet</span>';
   return '<article class="sx-decision-lift"><div class="sx-decision-row">'+
    '<strong>'+esc(lift.lift)+'</strong><span class="sx-decision-label">'+esc(lift.recordedWeeks+' / 6 WEEKS LOGGED')+'</span></div>'+
    '<div class="sx-decision-meta"><span>CURRENT CYCLE: WEEK '+lift.week+'</span>'+
     '<span>'+esc(lift.confidence.toUpperCase())+' EVIDENCE</span></div>'+
    '<div class="sx-decision-measures">'+main+'</div>'+
    '<div class="sx-decision-signal '+statusClass(lift.status)+'"><strong>'+esc(lift.title)+'</strong>'+
     (lift.delta===null?'':'<span>'+esc(lift.delta>0?'+':'')+fmt(lift.delta)+'% estimated change vs prior linked week</span>')+'</div>'+
    '<p>'+esc(lift.reason)+'</p></article>';
  }).join('');
 }
 // Overview leads with actual AscensionX strength evidence, not assistance.
 // Do not infer completed weeks from cycle position or silently mix demo charts.
 function overview(id,snapshot){
  const host=$(id);if(!host)return;
  const data=snapshot||load(),report=data?.ascension;
  if(!report||report.status==='no-cycle'){
   host.innerHTML='<div class="sx-overview-lift-head"><div><div class="eyebrow">ASCENSIONX · STRENGTH CYCLE</div>'+
    '<h3>Your main lifts come first</h3></div><span class="sx-decision-readonly">NO ACTIVE CYCLE</span></div>'+
    '<p class="sx-overview-lift-empty">Activate an AscensionX cycle on this device to see your squat, bench press and deadlift performance here. The general strength charts below may use demonstration data when no saved workout history is connected.</p>'+
    '<p class="sx-overview-lift-disclaimer">The strength programme is never modified by this dashboard.</p>';
   return;
  }
  const lifts=(report.lifts||[]).filter(l=>['Back Squat','Bench Press','Deadlift','Overhead Press'].includes(l.lift));
  const total=lifts.reduce((n,l)=>n+(Number(l.recordedWeeks)||0),0);
  const fmtChange=x=>x==null||!Number.isFinite(Number(x))?'No comparable trend yet':
    (x>0?'+':'')+fmt(x)+'% estimated change';
  host.innerHTML='<div class="sx-overview-lift-head"><div><div class="eyebrow">ASCENSIONX · MAIN LIFT INTELLIGENCE</div>'+
   '<h3>Strength cycle progression</h3><p>Real saved, cycle-linked working sets only. Each main lift follows its own week.</p></div>'+
   '<span class="sx-decision-readonly">'+esc(total)+' LIFT-WEEKS LOGGED</span></div>'+
   '<div class="sx-overview-lift-grid">'+lifts.map(l=>{
    const rec=l.latest,week=Math.max(1,Math.min(6,Number(l.week)||1));
    return '<section class="sx-overview-lift-card"><div class="sx-overview-lift-row">'+
     '<strong>'+esc(l.lift)+'</strong><span>WEEK '+week+' / 6</span></div>'+
     '<div class="sx-overview-lift-meta">'+l.recordedWeeks+' completed linked week'+(l.recordedWeeks===1?'':'s')+
      ' · '+esc(l.confidence||'insufficient')+' evidence</div>'+
     '<div class="sx-overview-lift-values"><div><small>TOP WEIGHT</small><b>'+fmt(rec?.heaviest)+
      ' <span>kg</span></b></div><div><small>ESTIMATED 1RM</small><b>'+fmt(rec?.estimatedMax)+
      ' <span>kg</span></b></div></div>'+
     '<div class="sx-overview-lift-trend '+statusClass(l.status)+'">'+esc(fmtChange(l.delta))+'</div>'+
     '<p class="sx-overview-lift-signal"><strong>'+esc(l.title)+'</strong> '+esc(l.reason)+'</p></section>';
   }).join('')+'</div>'+
   '<p class="sx-overview-lift-disclaimer">Estimated strength varies with reps, effort and fatigue. AscensionX training maxes, prescribed weights and cycle weeks remain unchanged.</p>';
 }
 function decisionCards(policy){
  return (policy?.decisions||[]).map(d=>
   '<article class="sx-decision-next-action"><div class="sx-decision-row"><strong>'+esc(d.lift)+
   '</strong><small>WEEK '+esc(d.cycleWeek)+' · '+esc(d.completedWeeks)+' LINKED WEEK(S)</small></div>'+
   '<h4>'+esc(d.title)+'</h4><p>'+esc(d.details)+'</p>'+
   '<span class="sx-decision-readonly">ASCENSIONX MAIN LIFT PROTECTED</span></article>').join('');
 }
 function power(id,snapshot){
  const host=$(id);if(!host)return;
  const data=snapshot||load(),report=data?.ascension;
  if(!data||data.status==='unavailable'){
   host.innerHTML='<article class="card sx-decision-card"><div class="eyebrow">SPARTAN INTELLIGENCE</div><h2>Training analysis unavailable</h2><p>'+esc(data?.reason||'Saved workout data cannot be read.')+'</p></article>';return;
  }
  if(!report||report.status==='no-cycle'){
   host.innerHTML='<article class="card sx-decision-card"><div class="eyebrow">SPARTAN INTELLIGENCE</div>'+
    '<h2>Cycle analysis will appear here</h2><p>Activate an AscensionX programme to review its completed, linked strength sessions.</p>'+readOnlyMessage+'</article>';return;
  }
  const guidance=global.SXDecisionPolicy?.powerbuilding(report);
  host.innerHTML='<article class="card sx-decision-card"><div class="sx-decision-head">'+
   '<div><div class="eyebrow">SPARTAN INTELLIGENCE · ASCENSIONX</div><h2>Strength cycle analysis</h2></div>'+
   '<span class="sx-decision-readonly">READ-ONLY</span></div>'+
   '<p class="sx-decision-intro">'+esc(report.message)+' Each lift remains on its own six-week progression, even when their current weeks differ.</p>'+
   '<div class="sx-decision-lift-grid">'+liftCards(report)+'</div>'+
   '<div class="sx-decision-subhead">NEXT-SESSION DECISIONS</div>'+
   '<p class="sx-decision-intro">'+esc(guidance?.summary||'Awaiting linked workout evidence.')+'</p>'+
   '<div class="sx-decision-next-grid">'+decisionCards(guidance)+'</div>'+
   '<div class="sx-decision-subhead">WORKLOAD AND RECOVERY CHECK</div>'+
   '<div class="sx-decision-warnings">'+(report.warnings||[]).map(x=>
    '<div class="sx-decision-warning '+statusClass(x.status)+'"><strong>'+esc(x.title)+'</strong><p>'+esc(x.detail)+'</p></div>').join('')+'</div>'+
   '<p class="sx-decision-note">Recent linked working-set exposure: '+report.exposure.totalWorkingSets+
    ' sets in the last 7 days (strength and linked accessories). Unlinked workouts and draft sets are excluded.</p>'+
   readOnlyMessage+'</article>';
 }
 function body(id,snapshot){
  const host=$(id);if(!host)return;
  const data=snapshot||load(),report=data?.bodybuilding;
  if(!report||report.status==='no-programme'){
   host.innerHTML='<article class="card sx-decision-card"><div class="eyebrow">SPARTAN INTELLIGENCE</div>'+
    '<h2>Bodybuilding programme analysis</h2><p>Create or select a programme to build a linked-session performance history.</p></article>';return;
  }
  const policy=global.SXDecisionPolicy?.bodybuilding(report);
  const withEvidence=report.decisions.filter(x=>x.observations>0);
  const show=(withEvidence.length?withEvidence:report.decisions).slice(0,8);
  host.innerHTML='<article class="card sx-decision-card"><div class="sx-decision-head">'+
   '<div><div class="eyebrow">SPARTAN INTELLIGENCE · BODYBUILDING</div><h2>Programme decision review</h2></div>'+
   '<span class="sx-decision-readonly">RECOMMENDATIONS</span></div>'+
   '<p class="sx-decision-intro">Linked workouts: '+report.sessions+'. Current training week: '+report.week+
     '. Standalone and unrelated workout sessions are excluded.</p>'+
   '<div class="sx-decision-compact-list">'+show.map(d=>'<div class="sx-decision-compact"><div>'+
    '<strong>'+esc(d.exercise)+'</strong><small>'+esc(d.day)+' · '+d.observations+
    ' linked observations · '+esc(d.confidence)+' evidence</small></div>'+
    '<p>'+esc(d.reason)+'</p></div>').join('')+'</div>'+
   (report.decisions.length>show.length?'<p class="sx-decision-note">Showing the first '+show.length+
    ' exercises with available evidence. Other programme exercises retain their planned targets.</p>':'')+
   (policy?.review?'<div class="sx-decision-warning '+(policy.review.due?'good':'neutral')+'">'+
     '<strong>BLOCK DECISION · '+(policy.review.due?'REVIEW READY':'EVIDENCE ACCUMULATING')+'</strong>'+
     '<p>'+esc(policy.review.recommendation)+'</p></div>':'')+
   '<div class="sx-decision-warning '+(report.review.due?'good':'neutral')+'">'+
    '<strong>FOUR-WEEK BLOCK REVIEW · '+(report.review.due?'READY':'GATHERING EVIDENCE')+'</strong>'+
    '<p>'+esc(report.review.advice)+'</p></div>'+readOnlyMessage+'</article>';
 }
 function cycleTrendPanel(trend){
  if(!trend)return '';
  const kg=n=>n==null?'—':fmt(n)+' kg';
  const pct=n=>n==null?'—':(n>0?'+':'')+fmt(n)+'%';
  const recorded=trend.weeks.some(w=>w.mainSets||w.attachedSets||w.supportSets);
  const header='<div class="eyebrow">ASCENSIONX · LOADING PHASE</div><h3>Five-week strength &amp; support analysis</h3>'+
   '<p class="small-copy">All five programme weeks, independent of the dashboard date filter. Week 6 is planned recovery and excluded from trend estimates.</p>';
  if(!recorded)return '<section class="sx-cycle-trend">'+header+'<p>No linked loading-week sets recorded yet.</p></section>';
  const strength=trend.lifts.map(l=>{
   const vals=l.points.filter(p=>p.estimatedMax>0);
   const lo=vals.length?Math.min(...vals.map(p=>p.estimatedMax)):0,hi=vals.length?Math.max(...vals.map(p=>p.estimatedMax)):0;
   const xy=p=>[12+(p.week-1)*44,46-36*(p.estimatedMax-lo)/(hi-lo||1)];
   const lines=vals.slice(1).map((p,i)=>p.week===vals[i].week+1?'<line x1="'+xy(vals[i])[0]+'" y1="'+xy(vals[i])[1]+'" x2="'+xy(p)[0]+'" y2="'+xy(p)[1]+'"/>':'').join('');
   const dots=vals.map(p=>'<circle cx="'+xy(p)[0]+'" cy="'+xy(p)[1]+'" r="3.5"/>').join('');
   return '<article class="sx-decision-intel-lift sx-cycle-trend-lift"><div class="sx-decision-row"><strong>'+esc(l.lift)+'</strong><small>'+l.observedWeeks+'/5 weeks</small></div>'+
    '<div class="sx-decision-row"><span>Estimated change: <b>'+pct(l.changePct)+'</b></span><small>'+esc(l.confidence)+' evidence</small></div>'+
    '<p>Fitted trend: '+(l.slopeKgPerWeek==null?'not enough evidence':(l.slopeKgPerWeek>0?'+':'')+fmt(l.slopeKgPerWeek)+' kg/week')+'</p>'+
    (vals.length?'<svg class="sx-cycle-trend-chart" viewBox="0 0 200 54" role="img" aria-label="'+esc(l.lift)+' estimated strength by programme week">'+lines+dots+'</svg>':'')+
    '<div class="sx-cycle-trend-week-grid">'+trend.weeks.map(w=>{const p=l.points.find(x=>x.week===w.week);return '<div><small>W'+w.week+'</small><b>'+kg(p?.estimatedMax)+'</b><small>'+ (p?.avgRpe==null?'RPE —':'RPE '+fmt(p.avgRpe))+'</small></div>';}).join('')+'</div>'+
    '<details><summary>Weekly load &amp; volume</summary>'+l.points.map(p=>'<p>W'+p.week+' · '+kg(p.heaviest)+' top load · '+p.sets+' sets · '+kg(p.volume)+' volume</p>').join('')+'</details></article>';
  }).join('');
  const workload='<div class="sx-cycle-trend-week-grid">'+trend.weeks.map(w=>'<div><small>W'+w.week+'</small><b>'+w.mainSets+' main</b><small>'+w.attachedSets+' accessory</small><small>'+w.supportSets+' support</small><small>'+w.supportSessions+' support sessions</small></div>').join('')+'</div>';
  const assistance=trend.assistance.map(e=>'<details><summary>'+esc(e.name)+' · '+e.weeks.length+'/5 weeks</summary>'+e.weeks.map(w=>'<p>W'+w.week+' · '+(w.top?kg(w.top.weight)+' × '+w.top.reps+' heaviest set · ':'')+w.sets+' sets · '+kg(w.volume)+' volume · RPE '+fmt(w.avgRpe)+' ('+w.rpeRecorded+'/'+w.sets+' recorded)</p>').join('')+'</details>').join('');
  return '<section class="sx-cycle-trend">'+header+'<div class="sx-decision-intel-lifts">'+strength+'</div><h4>Weekly training exposure</h4>'+workload+
   '<p class="small-copy">Main-lift sets, attached accessories and separate support-day sets are counted independently. Zero recorded sets does not prove a session was skipped.</p>'+
   '<h4>Assistance performance</h4>'+(assistance||'<p>No cycle-linked assistance sets recorded yet.</p>')+
   '<p class="small-copy">Estimated strength and support exposure are observational signals. Different rep schemes, effort, equipment and fatigue limit comparisons; no causal claims or automatic prescription changes.</p></section>';
 }
 function cycleReview(id,snapshot){
  const host=$(id);if(!host)return;
  const report=snapshot?.ascension;
  host.innerHTML=report?.cycleTrend?cycleTrendPanel(report.cycleTrend):'<h3>Five-week strength &amp; support analysis</h3><p class="small-copy">No active AscensionX cycle.</p>';
 }
 function intelligence(id,options={}){
  const host=$(id);if(!host)return;
  const data=load();
  const linkedHistory=String(options.mode||'').startsWith('spartanx');
  const ascensionEvidence=(data?.ascension?.recordedWeeks||0)>0;
  // AscensionX-only athletes can still see their REAL saved cycle logs even
  // if the general Intelligence charts are in demo mode. Label that boundary.
  if(!linkedHistory&&!ascensionEvidence){
   host.innerHTML='<div class="eyebrow">PROGRAMME DECISION ENGINE</div><h3>Link your training history</h3>'+
    '<p class="small-copy">No completed AscensionX cycle logs or linked SpartanX workout evidence are available on this device. Demonstration data never changes training programmes.</p>';
   return;
  }
  if(!data||data.status==='unavailable'){
   host.innerHTML='<div class="eyebrow">PROGRAMME DECISION ENGINE</div><h3>Training analysis unavailable</h3>'+
    '<p class="small-copy">'+esc(data?.reason||'Unable to read linked workout history.')+'</p>';
   return;
  }
  const r=data.ascension,active=r?.status!=='no-cycle',bodybuilding=data.bodybuilding;
  const decisions=global.SXDecisionPolicy?.powerbuilding(r);
  host.innerHTML='<div class="eyebrow">ASCENSIONX · PROGRAMME DECISION ENGINE</div>'+
   '<h3>Programme recommendations</h3>'+
   ((!linkedHistory||data.status==='empty'||data.status==='partial')?'<p class="small-copy"><strong>REAL ASCENSIONX CYCLE DATA:</strong> These recommendations use your saved AscensionX logs. Other general Intelligence charts may still be showing demonstration data.</p>':'')+
   (active?
    '<div class="sx-decision-intel-lifts">'+(r.lifts||[]).map(l=>
     '<article class="sx-decision-intel-lift"><div class="sx-decision-row"><strong>'+esc(l.lift)+
     '</strong><small>Cycle week '+l.week+' · '+l.recordedWeeks+' logged week(s)</small></div>'+
     '<details><summary>'+esc(l.title)+'</summary><p>'+esc(l.reason)+'</p></details></article>').join('')+'</div>':
    '<p class="small-copy">No active AscensionX cycle is available in this browser.</p>')+
   (active&&decisions?.decisions?.length?
    '<p class="small-copy"><strong>NEXT-SESSION POLICY:</strong> '+esc(decisions.summary)+'</p>'+
     '<div class="sx-decision-intel-lifts">'+decisions.decisions.map(d=>
       '<article class="sx-decision-intel-lift"><strong>'+esc(d.lift)+'</strong>'+
        '<p>'+esc(d.title)+': '+esc(d.details)+'</p></article>').join('')+'</div>':'')+
   (bodybuilding?.status!=='no-programme'?
    '<p class="small-copy">Bodybuilding: '+bodybuilding.sessions+' linked saved sessions. Next block review: '+
     (bodybuilding.review.due?'ready':'awaiting completed linked sessions')+'.</p>':'')+
   '<p class="small-copy">Read-only · Existing AscensionX training maxes and all programmes remain unchanged.</p>'+
   '<a href="../?sxOpen=powerbuilding" class="sx-decision-link">OPEN FULL CYCLE ANALYSIS</a>'+
   (bodybuilding&&bodybuilding.status!=='no-programme'?'<section id="sxIntelBodyDecisionReview" aria-label="Bodybuilding programme decision review"></section>':'');
  if(bodybuilding&&bodybuilding.status!=='no-programme')body('sxIntelBodyDecisionReview',data);
 }
 global.SXDecisionPanels=Object.freeze({overview,power,body,intelligence,cycleReview,load});
})(window);
