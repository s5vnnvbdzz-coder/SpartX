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
const start=html.indexOf('<section class="page active" id="overviewPage"');
const end=html.indexOf('<section class="page" id="performancePage"',start);
assert(start>=0&&end>start);
const page=html.slice(start,end);
let checks=0;
const test=(name,fn)=>{fn();checks++;console.log('PASS',name)};
test('one compact overview leads with real cycle strength and contains workload and findings',()=>{
 assert.equal((page.match(/<article class="panel /g)||[]).length,1);
 const order=['id="sxOverviewAscensionInsights"','id="sxAthleteTotals"','id="sxAthleteLifts"','id="sxAthleteBodyMap"','id="sxAthleteMuscles"','id="sxAthleteSignals"'].map(id=>page.indexOf(id));
 assert(order.every((n,i)=>n>=0&&(!i||n>order[i-1])));
 assert(!page.includes('class="hero-card"'));
 assert(!page.includes('id="overviewStrengthChart"'));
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
test('Overview uses linked cycle snapshot instead of demo/general records',()=>{
 assert(app.includes('const snapshot=window.SXDecisionPanels?.load?.()'));
 assert(app.includes('const rows=active?(cycle?linkedRows:'));
 assert(app.includes('renderOverview(snapshot)'));
 assert(app.includes("cycleReview?.('sxCycleTrendHost',snapshot)"));
 assert(app.includes('Mean of linked lift estimates'));
});
console.log('Passed '+checks+' Powerlifting-first Overview regression checks.');
