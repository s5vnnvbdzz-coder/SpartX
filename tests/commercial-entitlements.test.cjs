const test=require('node:test'),assert=require('node:assert/strict');
const {free,pro,canAccess}=require('../assets/commercial/entitlements.js');
test('essential features remain free',()=>{for(const f of free)assert.equal(canAccess(f,null,100),true);});
test('Pro requires active unexpired grant',()=>{for(const f of pro){assert.equal(canAccess(f,null,100),false);assert.equal(canAccess(f,{plan:'pro',status:'active',expiresAt:101},100),true);assert.equal(canAccess(f,{plan:'pro',status:'active',expiresAt:100},100),false);assert.equal(canAccess(f,{plan:'pro',status:'cancelled',expiresAt:101},100),false);}});
test('unknown features fail closed',()=>assert.equal(canAccess('unknown',{plan:'pro',status:'active',expiresAt:101},100),false));
