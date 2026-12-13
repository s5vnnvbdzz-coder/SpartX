'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'POWER/index.html'),'utf8');
const bundle=fs.readFileSync(path.join(root,'assets/core/core-runtime-0.4.0.js'),'utf8');
// A cache-busting version is allowed; the actual shared runtime path and identity remain mandatory.
assert.match(html,/src="\.\.\/assets\/core\/core-runtime-0\.4\.0\.js(?:\?v=\d+)?"/);
const runtimeSrc=html.match(/src="(\.\.\/assets\/core\/core-runtime-0\.4\.0\.js(?:\?v=\d+)?)"/)[1];
assert(fs.readFileSync(path.join(root,'POWER/sw.js'),'utf8').includes(runtimeSrc),'POWER must cache the same shared runtime URL it loads');
const script=[...html.matchAll(/<script(?:\s[^>]*)?>(.*?)<\/script>/gs)].at(-1)[1];
const storageValues=new Map(),storage={getItem:k=>storageValues.get(k)||null,setItem:(k,v)=>storageValues.set(k,String(v))};
const node={addEventListener(){},removeEventListener(){},querySelector(){return node},querySelectorAll(){return []},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},dataset:{}};
const document={addEventListener(){},getElementById(){return null},querySelector(){return node},querySelectorAll(){return []},documentElement:node,body:node};
const window={localStorage:storage,document,addEventListener(){},removeEventListener(){}};
const context=vm.createContext({window,document,localStorage:storage,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){}});
vm.runInContext(bundle,context);
const body=script.slice(0,script.lastIndexOf('\nmigrateSplitConfig();'));
assert(body.length>10000);
const app=vm.runInContext(body+'\n({makeConfig,generate,validatePlan,CORE,sharedCORE,LIFTS,accessoryPrescription,sharedWeekAudit})',context);
assert.equal(app.CORE.version,'0.4.0');assert.equal(app.CORE.native,window.SXCore.loading);assert.equal(app.CORE.selection,window.SXCore.selection);assert.equal(app.CORE.engine,window.SXCore);assert.equal(app.generate,window.SXCore.powerProgramme.generate);assert.equal(app.validatePlan,window.SXCore.powerProgramme.validatePlan);
let checks=0;
for(const days of [3,4,5])for(const experience of ['beginner','intermediate','experienced','advanced'])for(let mask=0;mask<16;mask++){
 const cfg=app.makeConfig();cfg.days=days;cfg.experience=experience;app.LIFTS.forEach((name,i)=>{cfg.lifts[name].active=Boolean(mask&(1<<i));cfg.lifts[name].max=100+i*25;});
 const plan=app.generate(cfg);assert.equal(plan.length,12*days);assert.equal(app.validatePlan(plan,cfg,0).length,0,JSON.stringify({days,experience,mask,issues:app.validatePlan(plan,cfg,0)}));assert(plan.every(s=>s.sharedCore?.version==='0.4.0'));checks++;
 const before=JSON.stringify(plan[0]),locked=plan[1],lockedBefore=JSON.stringify(locked);
 const next=app.generate(cfg,[],1,plan,locked);
 assert.equal(JSON.stringify(next[0]),before);assert.equal(JSON.stringify(next[1]),lockedBefore);
}
assert.equal(storageValues.size,0,'No storage writes while evaluating programmes');console.log('POWER shared CORE programme and locked-session regression: '+checks+' configurations passed');
