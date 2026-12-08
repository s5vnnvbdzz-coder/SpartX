/* CORE 0.5 seven-stage explainable shadow decisions. No live prescription writes. */
(function(root){
'use strict';
const H=root.SXCoreHistory||(typeof require==='function'?require('./history-adapters.js'):null);
const METHODS=new Set(['ascension','powerlifting','power','hybrid']);
function decide(model,request={}){
const {methodology,exercise,equipmentId='',role='assistance',phase='development',locked=false,protectedPrescription=false,lowReadiness=false}=request;
if(!METHODS.has(methodology))throw Error('Unknown methodology');
const key=JSON.stringify([H.canonical(exercise),String(equipmentId),role]),hist=(model.byExercise[key]?.history||[]).filter(x=>!request.before||Date.parse(x.date)<Date.parse(request.before));
const last=hist.at(-1),prior=hist.at(-2);
const comparable=!!(last&&prior&&last.complete&&prior.complete&&last.avgRpe!==null&&prior.avgRpe!==null&&last.plannedSets===prior.plannedSets&&last.targetReps!==null&&last.targetReps===prior.targetReps&&last.targetRpe!==null&&last.targetRpe===prior.targetRpe&&last.sameWeight&&prior.sameWeight);
let response='learning',reason='Insufficient comparable completed evidence.';if(comparable){if(last.hard&&prior.hard){response='fatigue';reason='Two comparable completed exposures exceeded effort or missed repetition targets.';}else if(!last.hard&&!prior.hard&&(last.avgWeight>prior.avgWeight&&last.minReps>=prior.minReps||last.avgWeight===prior.avgWeight&&(last.minReps>prior.minReps||last.minReps===prior.minReps&&last.avgRpe<prior.avgRpe-.5))){response='improving';reason='Comparable performance improved without excessive recorded effort.';}else{response='maintain';reason='No clear improvement or repeated fatigue; gather more evidence.';}}
let intervention='hold';if(response==='fatigue')intervention=role==='primary'?'review-recovery-and-loading':'review-recovery-and-dose';if(response==='improving')intervention=role==='primary'&&methodology==='ascension'?'record-for-cycle-review':methodology==='hybrid'?'consider-progression-with-recovery-check':'consider-rep-or-load-progression';
const blocked=locked||protectedPrescription||lowReadiness||/deload|recovery|taper|peak|assessment|retest/i.test(phase);
const eligible=!blocked&&response!=='learning';
return {mode:'shadow',methodology,exercise:H.canonical(exercise),response,intervention:eligible?intervention:'hold',eligible,apply:false,steps:[
{step:1,name:'Collect evidence',detail:hist.length+' saved comparable-category exposures; '+(comparable?'latest pair comparable':'latest pair not comparable')},
{step:2,name:'Evaluate response',detail:reason},
{step:3,name:'Consider objective',detail:methodology+' / '+role+' / '+phase},
{step:4,name:'Select intervention',detail:intervention},
{step:5,name:'Validate',detail:blocked?'Blocked by protected session, recovery, phase or readiness.':eligible?'Evidence gate passed; whole-programme validation still required.':'Insufficient comparable evidence.'},
{step:6,name:'Prescribe',detail:'Shadow only; no training changes made.'},
{step:7,name:'Evaluate outcome',detail:'Await a subsequent comparable exposure; no outcome claimed.'}
]};}
const api=Object.freeze({decide});if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SXCoreDecisions=api;
})(typeof window!=='undefined'?window:globalThis);
