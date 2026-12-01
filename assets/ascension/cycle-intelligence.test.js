/* node assets/ascension/cycle-intelligence.test.js */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'cycle-intelligence.js'),'utf8');
const adaptiveSource=fs.readFileSync(path.join(__dirname,'adaptive-programming.js'),'utf8');
const id='2026-11-01T09:00:00.000Z',next='2026-12-15T09:00:00.000Z';
const lifts=['Back Squat','Bench Press','Deadlift'];
const plan=[{rpe:7},{rpe:7},{rpe:7.5},{rpe:8},{rpe:8.5},{rpe:6}];
function boot(store={}){
 const map=new Map(Object.entries(store));
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),snapshot:()=>Object.fromEntries(map)};
 const window={localStorage:storage,addEventListener(){}};
 const ctx=vm.createContext({window});
 vm.runInContext(source,ctx,{filename:'cycle-intelligence.js'});
 return {I:window.SXAscensionCycleIntelligence,window,ctx,storage};
}
const fixture=Array.from({length:6},(_,index)=>lifts.map(lift=>({
 lift,cycleId:id,week:index+1,date:'2026-11-'+String(index+2).padStart(2,'0')+'T12:00:00Z',
 setsComplete:true,sets:[{rpe:plan[index].rpe}],avgRpe:plan[index].rpe
}))).flat();
const accessory=(cycleId,name,date,avg=9.5,nsets=3)=>({
 id:date+'-'+name,date,exercises:[{name,sxPowerbuildingSupport:{cycleId,week:2,day:'SAT'},
  sets:Array.from({length:nsets},()=>({done:true,type:'Working Set',weight:'40',reps:'10',rpe:String(avg)}))}]
});
let count=0;
function check(name,fn){fn();console.log('PASS '+name);count++;}
check('six-week check-in distinguishes completion and high RPE',()=>{
 const {I}=boot(),cycle={created:id,exercises:lifts};
 const logs=fixture.map(x=>({...x}));
 logs.find(x=>x.lift==='Deadlift'&&x.week===3).setsComplete=false;
 logs.find(x=>x.lift==='Bench Press'&&x.week===4).sets=[{rpe:9.5}];
 const review=I.evaluate(cycle,logs,[],plan);
 assert.equal(review.weekly.completed,14);
 assert.equal(review.weekly.possible,15);
 assert.equal(review.weekly.highEffort,1);
 assert.equal(review.weekly.weeks[3].high,1);
 assert.equal(review.readOnly,true);
});
check('data from old cycles cannot affect the next-cycle review',()=>{
 const {I}=boot(),cycle={created:id,exercises:lifts};
 const corrupted=fixture.concat([{lift:'Bench Press',cycleId:'older-cycle',week:1,
  date:'2026-12-01T12:00:00Z',setsComplete:false,sets:[{rpe:10}]}]);
 const r=I.evaluate(cycle,corrupted,[],plan);
 assert.equal(r.weekly.completed,15);assert.equal(r.weekly.highEffort,0);
});
check('high RPE across three valid accessory sessions proposes a modest set reduction',()=>{
 const {I}=boot();
 const days=[2,9,16].map(d=>accessory(id,'Iso-Lateral Row',
  '2026-11-'+String(d).padStart(2,'0')+'T10:00:00Z'));
 const suggestions=I.accessorySuggestions(id,days);
 assert.equal(suggestions.length,1);
 assert.equal(suggestions[0].delta,-1);
 assert.match(suggestions[0].reason,/3 logged sessions/);
});
check('missing effort evidence never gets misinterpreted as low fatigue',()=>{
 const {I}=boot();
 const days=[2,9,16].map(d=>accessory(id,'Iso-Lateral Row',
  '2026-11-'+String(d).padStart(2,'0')+'T10:00:00Z',''));
 assert.equal(I.accessorySuggestions(id,days).length,0);
});
check('unchecked warmups, other cycles and unlinked workouts are excluded',()=>{
 const {I}=boot();
 const otherCycle=accessory('other','Iso-Lateral Row','2026-11-03T10:00:00Z');
 const unlinked=accessory(id,'Iso-Lateral Row','2026-11-05T10:00:00Z');
 delete unlinked.exercises[0].sxPowerbuildingSupport;
 const legit=accessory(id,'Iso-Lateral Row','2026-11-07T10:00:00Z');
 legit.exercises[0].sets.push({done:true,type:'Warm-up',weight:'20',reps:'10',rpe:'9.5'});
 legit.exercises[0].sets.push({done:false,type:'Working Set',weight:'40',reps:'10',rpe:'9.5'});
 const group=I.accessoryLogs(id,[otherCycle,unlinked,legit]);
 assert.equal(group.size,1);
 assert.equal(group.get('isolateralrow').records.length,1);
 assert.equal(group.get('isolateralrow').records[0].sets,3);
});
check('low-RPE sessions do not trigger unnecessary increases',()=>{
 const {I}=boot();
 const days=[2,9,16].map(d=>accessory(id,'Iso-Lateral Row',
  '2026-11-'+String(d).padStart(2,'0')+'T10:00:00Z',7.5));
 assert.equal(I.accessorySuggestions(id,days).length,0);
});
check('only approved changes are stored, scoped to the NEXT cycle',()=>{
 const {I,storage}=boot();
 assert.equal(I.adjustment(next,'Iso-Lateral Row',storage),0);
 assert(I.saveApproved(next,id,[{name:'Iso-Lateral Row',delta:-1},{name:'Unrelated',delta:-25}],storage));
 assert.equal(I.adjustment(next,'Iso-Lateral Row',storage),-1);
 assert.equal(I.adjustment(id,'Iso-Lateral Row',storage),0);
 assert.equal(I.adjustment(next,'Unrelated',storage),0);
});
check('saving new-cycle guidance does not touch strength cycle or workout history',()=>{
 const original=JSON.stringify({cycle:{created:id,exercises:lifts},logs:fixture});
 const work=JSON.stringify({sessions:[accessory(id,'Iso-Lateral Row','2026-11-16T10:00:00Z')]});
 const {I,storage}=boot({'ascensionx_strength_v1':original,'spartx_db':work});
 I.saveApproved(next,id,[{name:'Iso-Lateral Row',delta:-1}],storage);
 assert.equal(storage.getItem('ascensionx_strength_v1'),original);
 assert.equal(storage.getItem('spartx_db'),work);
});
check('approved next-cycle reduction affects accessories, never main lift or taper',()=>{
 const fresh=JSON.stringify({cycle:{created:next,exercises:lifts,
  weeks:Object.fromEntries(lifts.map(lift=>[lift,1])),currentWeek:1},logs:[]});
 const {I,storage,window,ctx}=boot({'ascensionx_strength_v1':fresh});
 vm.runInContext(adaptiveSource,ctx,{filename:'adaptive-programming.js'});
 const A=window.SXAscensionAdaptive;
 A.save({enabled:true,focus:'strength',days:4},storage);
 const before=A.plan('Bench Press',1,{},storage).find(x=>x.name==='Iso-Lateral Row');
 const fourth=A.plan('Bench Press',4,{},storage).find(x=>x.name==='Iso-Lateral Row');
 assert(before&&before.sets>=2);
 assert(I.saveApproved(next,id,[{name:'Iso-Lateral Row',delta:-1}],storage));
 const after=A.plan('Bench Press',1,{},storage).find(x=>x.name==='Iso-Lateral Row');
 assert.equal(after.sets,before.sets-1);
 assert.equal(A.plan('Bench Press',4,{},storage).find(x=>x.name==='Iso-Lateral Row').sets,fourth.sets);
 assert.equal(A.plan('Bench Press',6,{},storage).length,0);
 assert.equal(storage.getItem('ascensionx_strength_v1'),fresh);
});
check('guided review uses a single final approval and no accessory checkboxes',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../../AscensionX/index.html'),'utf8');
 assert(html.includes('function cycleIntelligenceReview()'));
 assert(!html.includes('data-sx-cycle-adjust'));
 assert(html.includes('sxReviewPrev')&&html.includes('sxReviewNext'));
 assert(html.includes('sxReviewDraft?.page!==5'));
 assert(html.includes('const approvedAssistance=intelligenceReview?.suggestions||[]'));
 assert(html.includes('approvedAssistance'));
 assert(html.includes('saveApproved?.('));
 assert(html.includes('previousCycleId:oldId'));
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert(scripts.length>=1);
 scripts.forEach(match=>new vm.Script(match[1],{filename:'AscensionX inline JS'}));
});

check('actual primary trends exclude deload, compare matched previous-cycle reps and RPE, and do not treat expected ramp as progress',()=>{
 const {I}=boot();
 const previous='2026-09-01T12:00:00Z',cycle={created:id,previousCycleId:previous,exercises:['Back Squat'],trainingMaxes:{'Back Squat':170}};
 const prescription=[{topPct:72.5,topReps:6,rpe:7},{topPct:77.5,topReps:5,rpe:7},{topPct:82.5,topReps:4,rpe:7.5},{topPct:87.5,topReps:3,rpe:8},{topPct:92.5,topReps:2,rpe:8.5},{topPct:60,topReps:5,rpe:6}];
 const make=(cycleId,week,w,reps,rpe)=>({cycleId,lift:'Back Squat',week,date:(cycleId===id?'2026-11-':'2026-09-')+String(week+1).padStart(2,'0')+'T12:00:00Z',setsComplete:true,sets:[{weight:w,reps,rpe,done:true}]});
 const logs=[make(previous,1,120,6,7),make(previous,2,130,5,7),make(id,1,122.5,6,7),make(id,2,132.5,5,7),make(id,6,102.5,5,6)];
 let p=I.performance(cycle,logs,prescription)[0];
 assert.equal(p.trend,'improving');assert.equal(p.comparisons.length,2);
 assert.equal(p.latest.weight,132.5);assert.equal(p.weeks[5].actual.weight,102.5);
 assert.equal(p.weeks[0].expected,147);
 assert.equal(p.weeks[2].actual,null);
 p=I.performance({...cycle,previousCycleId:undefined},logs,prescription)[0];
 assert.equal(p.trend,'insufficient');
 assert.equal(I.recommendation({delta:5,standard:5,reason:'Completed'},p).delta,0);
});
check('strong comparable performance cannot override repeated high effort or missed work',()=>{
 const {I}=boot(),item={delta:5,standard:5,reason:'Completed'};
 assert.equal(I.recommendation(item,{trend:'improving',fatigue:'elevated'}).delta,0);
 assert.equal(I.recommendation(item,{trend:'improving',fatigue:'review'}).delta,2.5);
 assert.equal(I.recommendation(item,{trend:'improving',fatigue:'controlled effort'}).delta,5);
 assert.equal(I.recommendation({...item,delta:0},{trend:'improving',fatigue:'controlled effort'}).delta,0);
});
check('automatic volume suggestions exclude fixed RDL, technical bench, and deload',()=>{
 const {I}=boot(),days=[2,9,16].map(d=>accessory(id,'Romanian Deadlift','2026-11-'+String(d).padStart(2,'0')+'T10:00:00Z'));
 assert.equal(I.accessorySuggestions(id,days).length,0);
 const deload=days.map(s=>({...s,exercises:s.exercises.map(e=>({...e,name:'Leg Press',sxPowerbuildingSupport:{...e.sxPowerbuildingSupport,week:6}}))}));
 assert.equal(I.accessorySuggestions(id,deload).length,0);
});
check('assistance trends and workload use only recorded linked working sets',()=>{
 const {I}=boot(),cycle={created:id,exercises:['Back Squat']};
 const sessions=[accessory(id,'Leg Press','2026-11-02T10:00:00Z',7),accessory(id,'Leg Press','2026-11-09T10:00:00Z',7)];
 sessions[1].exercises[0].sets.forEach(s=>s.weight='45');
 const a=I.assistancePerformance(id,sessions)[0];
 assert.equal(a.status,'improved');assert.equal(a.early.weight,40);assert.equal(a.recent.weight,45);
 const w=I.weeklyWorkload(cycle,[],sessions);
 assert.equal(w[1].assistanceSets,6);assert.equal(w[1].assistanceVolume,2550);
 assert.equal(w[1].knownPrimary,false);
});


check('targeted substitutions require actual prior tolerance and are confined to the approved next cycle',()=>{
 const {I,storage,window,ctx}=boot({'ascensionx_strength_v1':JSON.stringify({cycle:{created:next,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,1]))},logs:[]})});
 const analysis={performance:[{lift:'Back Squat',fatigue:'controlled effort',trend:'improving'}]};
 const sessions=[2,9].map(d=>accessory(id,'Pause Squat','2026-11-0'+d+'T10:00:00Z',6));
 assert.equal(I.variationSuggestions(analysis,{'Back Squat':'hips'},[]).length,0);
 assert.equal(I.variationSuggestions({...analysis,performance:[{lift:'Back Squat',fatigue:'elevated',trend:'improving'}]},{'Back Squat':'hips'},sessions).length,0);
 const variations=I.variationSuggestions(analysis,{'Back Squat':'hips'},sessions);
 assert.equal(variations.length,1);
 vm.runInContext(adaptiveSource,ctx,{filename:'adaptive-programming.js'});
 const A=window.SXAscensionAdaptive;A.save({enabled:true,focus:'strength',days:4},storage);
 const before=A.plan('Back Squat',1,{},storage);
 assert.ok(before.some(x=>x.name==='Leg Extension'));
 assert(I.saveApproved(next,id,[],storage,variations));
 const after=A.plan('Back Squat',1,{},storage);
 assert.equal(after.length,before.length);
 assert.equal(after[0].name,before[0].name);
 assert.ok(!after.some(x=>x.name==='Leg Extension'));
 const p=after.find(x=>x.name==='Pause Squat');assert.ok(p&&p.sets===2&&p.min===4&&p.targetRpe===6);
 assert.equal(I.variationFor(id,'Back Squat',storage),null);
 assert.ok(!A.plan('Back Squat',4,{},storage).some(x=>x.name==='Pause Squat'));
});

console.log('Passed '+count+' AscensionX cycle-intelligence checks.');
