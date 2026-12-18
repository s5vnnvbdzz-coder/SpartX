/* Presentation policy only. Paid API authorization must be enforced server-side. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SXCommercialEntitlements=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const free=Object.freeze(['workout.log','workout.history','routine.custom','exercise.library','records','measurements','achievements','sync','offline','data.export','data.delete','calculators','531.basic','intelligence.basic']);
const pro=Object.freeze(['core.generate','core.adapt','core.coach','core.simulate','core.athleteLearning','ascension','aesthetic','hybrid','intelligence.advanced','intelligence.forecast','intelligence.fatigue','intelligence.exposure','strength.assessment']);
function canAccess(feature,verifiedGrant,now=Date.now()){
 if(free.includes(feature))return true;
 if(!pro.includes(feature)||!verifiedGrant||!Number.isFinite(now))return false;
 return verifiedGrant.plan==='pro'&&verifiedGrant.status==='active'&&Number.isFinite(verifiedGrant.expiresAt)&&verifiedGrant.expiresAt>now;
}
return Object.freeze({free,pro,canAccess});
});
