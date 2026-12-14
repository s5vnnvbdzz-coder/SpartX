const test=require('node:test'),assert=require('node:assert/strict');
const {summarize}=require('../assets/core/learning-evidence.js');
const row=i=>({exerciseId:'bench',sessionId:'s'+i,setId:'1',completed:true,kind:'working',timestamp:i*4*86400000,kg:100+i,reps:5,rpe:8});
test('requires independent sessions and time span',()=>{const a=row(1);assert.equal(summarize(Array(20).fill(a),'bench').sessionCount,1);assert.equal(summarize([a],'bench').observedChangePct,null);});
test('rejects warmups and conflicting duplicate records',()=>{assert.equal(summarize([{...row(1),kind:'warmup'},row(2),{...row(2),kg:200}],'bench').sessionCount,0);});
test('descriptive trend never authorizes autonomous programming',()=>{const result=summarize(Array.from({length:6},(_,i)=>row(i)),'bench');assert.equal(result.evidence,'descriptive');assert.ok(result.observedChangePct>0);assert.equal(result.automaticAdjustmentAllowed,false);});
test('isolates exercise identities',()=>assert.equal(summarize([row(1)],'squat').sessionCount,0));
