/* node tests/intelligence-overview-powerlifting.test.js
 * Overview must prioritise real AscensionX training evidence and leave
 * accessory session details available but secondary.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('intelligence/index.html','utf8');
const app=fs.readFileSync('intelligence/app.js','utf8');
const script=fs.readFileSync('assets/bodybuilding/decision-panels.js','utf8');
const style=fs.readFileSync('intelligence/styles.css','utf8');
const start=html.indexOf('<section class="page" hidden id="overviewPage"');
const end=html.indexOf('<section class="page active" id="performancePage"',start);
assert(start>=0&&end>start);
const page=html.slice(start,end);
let checks=0;
const test=(name,fn)=>{fn();checks++;console.log('PASS',name)};
test('Strength is the default; explicit links to other sections still work',()=>{
 assert(html.includes('id="pageTitle">Strength'));
 assert(html.includes('data-tab="performance" class="active" aria-current="page"'));
 const begin=app.indexOf('  function initialSection(){'),end=app.indexOf('\n  }',begin)+4;
 const get=search=>vm.runInNewContext(app.slice(begin,end)+'\ninitialSection()', {URLSearchParams,sectionValid:v=>['overview','performance','muscles','intelligence'].includes(v),window:{location:{search}},localStorage:{getItem:()=> 'intelligence'}});
 assert.equal(get('?from=tools'),'performance');assert.equal(get('?tab=muscles'),'muscles');assert.equal(get('?tab=invalid'),'performance');
});
test('one compact overview leads with historical strength and contains workload and findings',()=>{
 assert.equal((page.match(/<article class="panel /g)||[]).length,1);
 const order=['id="sxOverviewAscensionInsights"','id="sxAthleteTotals"','id="sxAthleteLifts"','id="sxAthleteMuscles"','id="sxAthleteSignals"'].map(id=>page.indexOf(id));
 assert(order.every((n,i)=>n>=0&&(!i||n>order[i-1])));
 assert(!page.includes('class="hero-card"'));
 assert(!page.includes('id="overviewStrengthChart"'));
 assert(!page.includes('id="sxAthleteBodyMap"'),'Full anatomy map belongs to Muscles only');
 assert(html.includes('id="sxIntelligenceBodyMap"'));
 assert(page.includes('id="sxIntelEmpty"'));
});
test('detailed cycle, workout history and consistency have one home on Strength',()=>{
 const strength=html.slice(end,html.indexOf('<section class="page" id="musclesPage"',end));
 for(const id of ['sxCycleTrendHost','kpiGrid','consistencyChart','sxOverviewSupportingTraining','sxLatestWorkoutAnalysis','sxSessionTrendSelect','sxSessionTrendChart']){
  assert(strength.includes('id="'+id+'"'),id);
  assert(!page.includes('id="'+id+'"'),id+' must not duplicate on Overview');
 }
 assert(strength.includes('<details class="sx-overview-supporting-training"'));
 assert(!strength.includes('<details class="sx-overview-supporting-training" open'));
});
const nodes={};
function fakeNode(id){
 if(!nodes[id])nodes[id]={id,innerHTML:'',textContent:''};
 return nodes[id];
}
const browser={document:{getElementById:fakeNode}};
vm.runInNewContext(script,{window:browser});
const panel=browser.SXDecisionPanels;
const testCycle={
 status:'evidence',recordedWeeks:6,readOnly:true,
 lifts:[
  {lift:'Back Squat',week:3,recordedWeeks:2,confidence:'early',status:'steady',
   title:'Performance broadly stable',reason:'Maintain current AscensionX loading.',
   latest:{heaviest:150,estimatedMax:171,avgRpe:8},delta:1.4},
  {lift:'Bench Press',week:3,recordedWeeks:2,confidence:'early',status:'positive',
   title:'Positive early strength signal',reason:'Strength estimate increased, interpret cautiously.',
   latest:{heaviest:135,estimatedMax:148.5,avgRpe:8.5},delta:3.4},
  {lift:'Deadlift',week:3,recordedWeeks:2,confidence:'early',status:'watch',
   title:'Review before adding assistance',reason:'Estimated strength was lower.',
   latest:{heaviest:180,estimatedMax:198,avgRpe:9},delta:-4.1}
 ]};
test('displays three independently measured powerlifting lifts and actual AscensionX weeks',()=>{
 panel.overview('host',{ascension:testCycle});
 const rendered=fakeNode('host').innerHTML;
 for(const lift of ['Back Squat','Bench Press','Deadlift'])assert(rendered.includes(lift));
 assert.equal((rendered.match(/WEEK 3 \/ 6/g)||[]).length,3);
 assert.equal((rendered.match(/2 completed linked weeks/g)||[]).length,3);
 assert(rendered.includes('135'));
 assert(rendered.includes('148.5'));
 assert(rendered.includes('RPE')===false,'Keep main focus on strength trend rather than accessory analysis');
 assert(!rendered.includes('accessory sets'),'Overview must not foreground accessory actions');
 assert(rendered.includes('Strength cycle progression'));
});
test('does not invent trends when AscensionX has no completed weeks',()=>{
 const noLogs={status:'waiting',recordedWeeks:0,lifts:[
  {lift:'Back Squat',week:2,recordedWeeks:0,confidence:'insufficient',status:'missing',
   title:'No linked strength sessions yet',reason:'Save completed strength sets to establish a trend.',
   latest:null,delta:null}
 ]};
 panel.overview('emptyLogs',{ascension:noLogs});
 const view=fakeNode('emptyLogs').innerHTML;
 assert(view.includes('WEEK 2 / 6'));
 assert(view.includes('No comparable trend yet'));
 assert(view.includes('— <span>kg</span>'));
});
test('no active cycle produces a clear non-fabricated state',()=>{
 panel.overview('noCycle',{ascension:{status:'no-cycle',lifts:[]}});
 const view=fakeNode('noCycle').innerHTML;
 assert(view.includes('NO ACTIVE CYCLE'));
 assert(view.includes('Activate an AscensionX cycle'));
 assert(!view.includes('WEEK 3 / 6'));
});
test('Overview preserves real historical strength while keeping cycle completion separate',()=>{
 assert(app.includes('const snapshot=window.SXDecisionPanels?.load?.()'));
 assert(app.includes('renderOverview(snapshot)'));
 assert(app.includes("cycleReview?.('sxCycleTrendHost',snapshot)"));
 const engineWindow={};
 vm.runInNewContext(fs.readFileSync('intelligence/engine.js','utf8'),{window:engineWindow});
 const E=engineWindow.SXEngine;
 const session=(id,date,cycleId,week,weight,extra=[])=>({id,date,exercises:[{
  name:'Deadlift',ascensionLink:{cycleId,week,lift:'Deadlift',plannedSets:[{weight,reps:6}]},
  sets:[{weight,reps:6,done:true,type:'Working Set'},...extra]
 }]});
 const c1='2025-01-01T00:00:00Z',c2='2025-02-01T00:00:00Z';
 const logs=[session('a','2025-01-29',c1,5,145),session('deload','2025-01-31',c1,6,90),
  session('b','2025-02-05',c2,1,150,[{weight:140,reps:12,type:'Working Set'},
  {weight:180,reps:6,done:false},{weight:170,reps:6,completed:false},{weight:200,reps:2,type:'Warm Up'}])];
 const analysis=E.analyse(logs,0,Date.parse('2025-02-06'));
 const records=analysis.strength.Deadlift.trendRecords;
 assert.equal(records.length,2);
 assert.equal(records[0].max,174);
 assert.equal(records[1].max,180);
 assert.equal(analysis.strength.Deadlift.delta,3.4);
 const begin=app.indexOf('  function renderAthleteOverview(snapshot){');
 const finish=app.indexOf('\n  function ',begin+5);
 assert(begin>=0&&finish>begin);
 const pct=n=>n==null?'—':n.toFixed(1)+'%';
 const fmt=n=>n==null?'—':String(n);
 const state={analysis,range:0,source:'spartanx'};
 const context={state,$:fakeNode,E,core:E.CORE,formatPct:pct,format:fmt,fmtKg:fmt,escapeHtml:String,
  kpi:(a,b,c)=>[a,b,c].join(' ')};
 const snapshot={ascension:{status:'active',lifts:[{lift:'Deadlift',week:1,recordedWeeks:1}],
  cycleTrend:{lifts:[{lift:'Deadlift',points:[{week:1,estimatedMax:180}],changePct:null}],weeks:[{supportSessions:0}]}}};
 context.snapshot=snapshot;
 vm.runInNewContext(app.slice(begin,finish)+'\nrenderAthleteOverview(snapshot);',context);
 assert(fakeNode('sxAthleteLifts').innerHTML.includes('3.4%'));
 assert(fakeNode('sxAthleteTotals').innerHTML.includes('Strength trend 3.4%'));
 assert(fakeNode('sxAthleteTotals').innerHTML.includes('Programme completion 1/5'));
 assert(fakeNode('sxAthletePeriod').textContent.includes('All time'));
 // An empty new cycle must retain earlier saved strength, not create fake points.
 snapshot.ascension.lifts[0].recordedWeeks=0;
 snapshot.ascension.cycleTrend={lifts:[],weeks:[]};
 vm.runInNewContext(app.slice(begin,finish)+'\nrenderAthleteOverview(snapshot);',context);
 assert(fakeNode('sxAthleteTotals').innerHTML.includes('Strength trend 3.4%'));
 assert(fakeNode('sxAthleteTotals').innerHTML.includes('Programme completion 0/5'));
 assert.equal(fakeNode('sxAthleteLifts').hidden,false);
 assert(!fakeNode('sxAthleteLifts').innerHTML.includes('Overhead Press'),'Untrained and unselected lifts are omitted');
 context.state.analysis=E.analyse([],0,Date.parse('2025-02-06'));
 context.snapshot=null;
 vm.runInNewContext(app.slice(begin,finish)+'\nrenderAthleteOverview(snapshot);',context);
 assert.equal(fakeNode('sxIntelEmpty').hidden,false);
 assert.equal(fakeNode('sxAthleteLifts').hidden,true);
 assert.equal(fakeNode('sxOverviewMuscleSummary').hidden,true);
 assert.equal(fakeNode('sxAthleteSignals').hidden,true);
});
test('five loading weeks plus second-cycle top set yields six points per lift with two saved stores',()=>{
 const win={};
 vm.runInNewContext(fs.readFileSync('intelligence/engine.js','utf8'),{window:win});
 const E=win.SXEngine, c1='2025-01-01T00:00:00Z',c2='2025-02-12T00:00:00Z';
 const lifts=['Squat','Bench Press','Deadlift'],logs=[],sessions=[];
 for(const [i,lift] of lifts.entries())for(let w=1;w<=7;w++){
  const cycleId=w===7?c2:c1,week=w===7?1:w,date=new Date(Date.UTC(2025,0,1+(w-1)*7+i)).toISOString();
  const weight=w===6?70:100+20*i+2.5*w,reps=6;
  const sets=[{weight,reps,done:true,type:'Working Set'}];
  logs.push({id:lift+w,cycleId,week,lift,date,sets,setsComplete:true});
  if(w!==1)sessions.push({id:lift+w,date,exercises:[{name:lift,sets,ascensionLink:{cycleId,week,lift,plannedSets:[{weight,reps}]}}]});
 }
 // A duplicate log in a covered week must not add a point or overwrite tracker data.
 logs.push({...logs[6],id:'duplicate',sets:[{weight:999,reps:3,done:true}]});
 const a=E.analyse(sessions,0,Date.parse('2025-03-01'),logs);
 for(const lift of lifts){
  const s=a.strength[lift];
  assert.equal(s.trendRecords.length,6);
  assert.equal(s.tracks.deload.length,1);
  assert.equal(s.trendRecords.filter(r=>r.source==='AscensionX log').length,1);
  assert.equal(s.latest.week,1);
  assert.equal(s.latest.cycleId,c2);
  assert(s.best<999);
 }
 assert.equal(a.sourceCount,sessions.length,'fallback logs must not inflate workout count');
});
console.log('Passed '+checks+' Powerlifting-first Overview regression checks.');

// A second cycle extends the first five working weeks; legacy links and repeated weeks are audited.
test('six comparable points per lift across two cycles, excluding deload and repeat',()=>{
 const w={};vm.runInNewContext(fs.readFileSync('intelligence/engine.js','utf8'),{window:w});const E=w.SXEngine;
 const c1='2025-01-01T00:00:00Z',c2='2025-02-12T00:00:00Z';
 const session=(lift,cycleId,week,date,weight,legacy=false)=>({id:lift+date,date,exercises:[{name:lift,ascensionLink:{cycleId,week,lift,...(legacy?{}:{plannedSets:[{weight,reps:6}]})},sets:[{weight,reps:6,rpe:7,done:true,type:'Top Set'},{weight:weight-10,reps:10,done:true,type:'Back Down'}]}]});
 const lifts=['Squat','Bench Press','Deadlift'];const logs=lifts.flatMap(lift=>[1,2,3,4,5,6].map(week=>session(lift,c1,week,new Date(Date.parse(c1)+(week-1)*604800000).toISOString(),week===6?90:140+week,week===2)).concat([session(lift,c2,1,'2025-02-12T12:00:00Z',150),session(lift,c2,1,'2025-02-13T12:00:00Z',152)]));
 const result=E.analyse(E.normalizeSessions(logs),0,Date.parse('2025-02-20'));
 for(const lift of lifts){const x=result.strength[lift];assert.equal(x.trendRecords.length,6);assert.equal(x.cycleCoverage[0].weeks.length,5);assert.equal(x.cycleCoverage[1].weeks.length,1);assert.equal(x.allRecords.filter(r=>r.excludedReason).length,1);assert.equal(x.latest.set.weight,152);assert.equal(x.latest.set.rpe,7);}
});

test('dual trend uses completed designated top sets and excludes unrelated or incomplete sets',()=>{
 const w={};vm.runInNewContext(fs.readFileSync('intelligence/engine.js','utf8'),{window:w});const E=w.SXEngine;
 const c1='2025-01-01T00:00:00Z',c2='2025-02-12T00:00:00Z';
 const set=(type,weight,reps,done=true)=>({type,weight,reps,done,rpe:8});
 const main=(id,date,cycleId,week,sets)=>({id,date,exercises:[{name:'Bench Press',ascensionLink:{cycleId,week,lift:'Bench Press',plannedSets:[{weight:150,reps:2}]},sets}]});
 const workouts=[
  main('one','2025-01-01',c1,1,[set('Warm Up',190,2),set('Top Set',150,2),set('Back-off 1',155,3),set('Back Down 2',130,4),set('Back Down 3',200,2,false),set('Drop Set',180,3)]),
  main('unfinished','2025-01-08',c1,2,[set('Top Set',160,2,false),set('Working Set',140,4),set('Back Down 1',145,3)]),
  main('deload','2025-02-05',c1,6,[set('Top Set',80,5),set('Back Down 1',70,5)]),
  main('two','2025-02-12',c2,1,[set('Top Set',155,2)]),
  {id:'support',date:'2025-02-13',exercises:[{name:'Bench Press',sxPowerbuildingSupport:{cycleId:c2,week:1,plannedSets:2},sets:[set('Top Set',180,2),set('Back Down 1',160,3)]}]},
  {id:'independent',date:'2025-02-14',exercises:[{name:'Bench Press',sets:[set('Working Set',190,2)]}]}
 ];
 const original=JSON.stringify(workouts),a=E.analyse(E.normalizeSessions(workouts),0,Date.parse('2025-03-01')).strength['Bench Press'];
 assert.equal(JSON.stringify(workouts),original);
 assert.equal(a.trendRecords.length,2);
 assert.equal(a.trendRecords[0].max,160);
 assert.equal(a.trendRecords[0].topSource,'designated');
 assert.equal(a.trendRecords[0].workingSets.length,3);
 assert.equal(a.combinedRecords.length,1);
 assert.equal(a.combinedRecords[0].max,159.3);
 assert.equal(a.latest.max,165.3);
 assert.equal(a.best,165.3);
 assert.equal(a.tracks.deload.length,1);assert.equal(a.tracks.support.length,1);
 const standalone=E.analyse([{id:'legacy',date:'2025-01-01',exercises:[{name:'Bench Press',sets:[set('Working Set',100,5),set('Working Set',110,3),set('Back-off',120,3)]}]}],0,Date.parse('2025-03-01')).strength['Bench Press'];
 assert.equal(standalone.latest.set.weight,110);assert.equal(standalone.latest.topSource,'legacy-working');
 const fallback=E.analyse([],0,Date.parse('2025-03-01'),[{id:'old',cycleId:c1,week:1,lift:'Bench Press',date:'2025-01-01',setsComplete:true,sets:[{label:'Top set',weight:150,reps:2,done:true},{label:'Back-off 1',weight:155,reps:3,done:true}]}]).strength['Bench Press'];
 assert.equal(fallback.latest.max,160);assert.equal(fallback.combinedRecords[0].max,165.3);
});

test('regional muscle workload credits completed assisting muscles, preserves strength and respects range',()=>{
 const w={};for(const file of ['intelligence/muscle-library.js','intelligence/engine.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),{window:w});
 const now=Date.parse('2026-11-30T12:00:00Z');
 const set=(type,done=true)=>({type,done,weight:100,reps:5,rpe:8});
 const saved=[{id:'recent',date:'2026-11-29',exercises:[
 {name:'Deadlift',sets:[set('Top Set'),set('Backdown Set'),set('B'),set('Working Set'),set('Warm-up'),set('Working Set',false)]},
 {name:'Bench Press',sets:[set('Working Set'),set('Working Set')]},
 {name:'Iso-Lateral Row',sets:[set('Working Set'),set('Working Set')]},
 {name:'Lat Pulldown',sets:[set('Working Set'),set('Working Set')]}
 ]},{id:'old',date:'2026-11-01',exercises:[{name:'Dumbbell Curl',sets:[set('Working Set'),set('Working Set')]}]}];
 const snapshot=JSON.stringify(saved),a=w.SXEngine.analyse(saved,90,now);
 const row=(name,rows=a.muscleRows)=>rows.find(x=>x.name===name);
 assert.equal(row('Lower Back').sets,2);assert.equal(row('Forearms').sets,2);assert.equal(row('Forearms').stabilising,4);
 assert.equal(row('Lats').sets,4);assert.equal(row('Upper Back').sets,5);assert.equal(row('Upper Back').stabilising,2);
 assert.equal(row('Biceps').sets,2);assert.equal(row('Triceps').sets,1);
 assert.equal(row('Biceps',a.rangeMuscleRows).sets,4);
 assert.equal(row('Biceps').primary,0);assert.equal(row('Biceps').secondary,4);
 assert.equal(row('Lower Back').exercises.Deadlift.secondary,4);
 assert.equal(a.strength.Deadlift.latest.max,116.7);
 assert.equal(JSON.stringify(saved),snapshot);
});

test('squat bracing earns no regional stimulus credit while rows retain theirs',()=>{
 const w={};for(const file of ['intelligence/muscle-library.js','intelligence/engine.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),{window:w});
 const s={type:'Working Set',done:true,weight:100,reps:5,rpe:8};
 const sessions=[{date:'2026-11-29',exercises:[{name:'Back Squat',sets:[s,s]},{name:'Pause Squat',sets:[s,s]},{name:'Iso-Lateral Row',sets:[s]}]}];
 const rows=w.SXMuscleLibrary.exposure(sessions).rows, upper=rows.find(x=>x.name==='Upper Back');
 assert.equal(upper.sets,1);assert.equal(upper.stabilising,4);assert.equal(upper.exercises['Back Squat'].sets,0);assert.equal(upper.exercises['Pause Squat'].sets,0);
 assert.equal(rows.find(x=>x.name==='Quads').sets,4);
});

