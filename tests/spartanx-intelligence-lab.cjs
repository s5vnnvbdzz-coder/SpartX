'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),window={};
for(const p of ['intelligence/athlete-observations.js','intelligence/athlete-intelligence-layer.js','assets/core/core-runtime-0.4.0.js','assets/bodybuilding/physique-programmes.js'])vm.runInNewContext(fs.readFileSync(path.join(root,p),'utf8'),{window});
const C=window.SXCore,P=C.powerProgramme,M=window.SXPhysiqueProgrammes,L=window.SXAthleteIntelligence;
const counts={configurations:0,valid:0,protected:0,logger:0};
const failures=[];
const levels=['beginner','intermediate','experienced','advanced'];
const exhaustive=process.argv.includes('--full');
for(const mode of ['aesthetic','hybrid'])for(const days of [3,4,5])for(const experience of levels)for(const mask of mode==='aesthetic'?[0]:exhaustive?Array.from({length:15},(_,i)=>i+1):[1,2,4,8,15]){
 counts.configurations++;
 const label=[mode,days,experience,mask].join('/');
 try{
  const lifts=Object.fromEntries(P.LIFTS.map((n,i)=>[n,{active:!!(mask&(1<<i)),max:[185,215,160,105][i]}]));
  const p=M.create({mode,days,experience,lifts});
  assert.equal(p.baseline.length,12*days);assert.equal(P.validatePlan(p.baseline,p.config,0).length,0);counts.valid++;
  const locked=P.clone(p.baseline[1]),regenerated=P.generate(P.clone(p.config),[],1,p.baseline,locked);
  assert.equal(JSON.stringify(regenerated[0]),JSON.stringify(p.baseline[0]));assert.equal(JSON.stringify(regenerated[1]),JSON.stringify(locked));counts.protected++;
  const day=M.prescribe(p,1,'day-1'),logger=M.logger(p,day);
  assert.equal(logger.length,day.exercises.length);
  for(let i=0;i<logger.length;i++)assert.equal(logger[i].sets.filter(s=>s.type==='Working Set').length,day.exercises[i].sets);
  counts.logger++;
 }catch(e){failures.push({case:label,error:e.message});}
}
// Real logger -> records -> shared learner round trip. Synthetic training, not a real athlete.
const p=M.create({mode:'aesthetic',days:3,experience:'intermediate',lifts:{}});
const make=(slot,anchor)=>{
 const day={slot,week:Math.floor(slot/3)+1,day:slot%3+1,id:'day-'+(slot%3+1),phase:'Development',recovery:false,exercises:[{name:'Dumbbell Curl',sets:anchor==null?3:2,reps:'10–15',targetReps:10,targetRpe:8,weight:40,compound:false,phase:'Hypertrophy',...(anchor==null?{}:{coreDecision:{kind:'recovery',anchor,reason:'synthetic recovery trial'}})}]};
 const date=new Date(Date.UTC(2026,0,slot+1)).toISOString();
 const exercises=M.logger(p,day).map(e=>({...e,sets:e.sets.map(s=>({...s,done:true,weight:40,reps:10,rpe:anchor==null?9.5:8}))}));
 return {id:'lab-'+slot,date,exercises};
};
const history=[make(0,null),make(3,0)],beforeMs=Date.UTC(2026,1,1);
const logs=[...M.records(p,history).values()];
assert.equal(logs[1].day,1);assert.equal(logs[1].exercises[0].coreDecision.anchor,0);
const original=JSON.stringify(history);
const snapshot=L.build({core:C,programmes:[{id:p.id,goal:'bodybuilding',logs}],sessions:history,beforeMs,goal:'bodybuilding'});
assert.equal(snapshot.outcomes.length,1);assert.equal(snapshot.outcomes[0].status,'favourable-effort-association');
assert.equal(snapshot.forecast.status,'insufficient-evidence');assert.equal(snapshot.shadowOnly,true);assert.equal(JSON.stringify(history),original);
assert.equal(L.build({core:C,programmes:[{id:p.id,goal:'bodybuilding',logs}],sessions:history,beforeMs:Date.UTC(2026,0,3),goal:'bodybuilding'}).outcomes.length,0);
assert.equal(L.build({core:C,programmes:[{id:p.id,goal:'bodybuilding',logs:[...logs,logs[0]]}],sessions:history,beforeMs,goal:'bodybuilding'}).outcomes.length,0);
const report={version:1,synthetic:true,counts,failures,roundTrip:'passed',benchmark:{score:null,status:'not-assessed',reason:'Scenario checks do not measure real-world coaching efficacy, forecasting accuracy or all methodology paths.'}};
console.log(JSON.stringify(report,null,2));
if(failures.length)process.exitCode=1;
