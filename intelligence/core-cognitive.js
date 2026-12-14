/* C.O.R.E. evidence assistant: local, read-only, no remote athlete data. */
(function(root){
'use strict';
const METHODS=['AscensionX','AestheticX','HybridX','5/3/1','Other / unlinked'];
const valid=s=>s?.done===true&&!/^(?:w\d*|warm[\s-]*up(?: set)?)$/i.test(String(s.type||''))&&s.weight!==''&&s.weight!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0;
const effort=s=>s.rpe!==''&&s.rpe!=null&&Number.isFinite(Number(s.rpe))&&Number(s.rpe)>=1&&Number(s.rpe)<=10;
function method(e,s){
 const l=e.programmeLink;
 if(l?.system==='adaptive-block'&&l.programmeId&&l.exerciseName===e.name){
  if(l.mode==='aesthetic')return 'AestheticX';if(l.mode==='hybrid')return 'HybridX';
 }
 if(e.ascensionLink?.cycleId||e.sxPowerbuildingSupport?.cycleId||e.sxStrengthSizeCompanion?.cycleId||e.sxUserAddedCycle?.cycleId)return 'AscensionX';
 if(s.cycleId!=null&&Number.isInteger(Number(s.cycleWeek))&&Number(s.cycleWeek)>0)return '5/3/1';
 return 'Other / unlinked';
}
function review(sessions,beforeMs){
 if(!Number.isFinite(beforeMs))throw Error('Explicit cutoff required');
 const all=Array.isArray(sessions)?sessions:[],ids=new Map(),out=METHODS.map(name=>({name,sessions:0,sets:0,knownRpe:0,meanRpe:null,cycles:0})),cycles=METHODS.map(()=>new Set()),sum=METHODS.map(()=>0);
 for(const s of all)if(s?.id!=null)ids.set(String(s.id),(ids.get(String(s.id))||0)+1);
 for(const s of all){
  const date=Date.parse(s?.date||'');if(s?.id==null||ids.get(String(s.id))!==1||!Number.isFinite(date)||date>=beforeMs)continue;
  const seen=new Set();
  for(const e of Array.isArray(s.exercises)?s.exercises:[]){
   if(!e||typeof e.name!=='string')continue;
   const sets=(Array.isArray(e.sets)?e.sets:[]).filter(valid);if(!sets.length)continue;
   const i=METHODS.indexOf(method(e,s)),r=out[i];seen.add(i);r.sets+=sets.length;
   const known=sets.filter(effort);r.knownRpe+=known.length;sum[i]+=known.reduce((a,z)=>a+Number(z.rpe),0);
   const id=i===0?(e.ascensionLink||e.sxPowerbuildingSupport||e.sxStrengthSizeCompanion||e.sxUserAddedCycle)?.cycleId:i===1||i===2?e.programmeLink?.programmeId:i===3?s.cycleId:null;
   if(id!=null&&String(id))cycles[i].add(String(id));
  }
  for(const i of seen)out[i].sessions++;
 }
 out.forEach((r,i)=>{r.cycles=cycles[i].size;r.meanRpe=r.knownRpe?Math.round(sum[i]/r.knownRpe*10)/10:null;});
 return {methods:out,descriptiveOnly:true,cutoff:beforeMs};
}
function answer(question,history,beforeMs,core=root.SXCore,layer=root.SXAthleteIntelligence){
 const q=String(question||'').toLowerCase(),report=review(history,beforeMs);
 if(/research|studies|science|evidence source/.test(q))return 'CORE scientific research is screened through the repository research intake. Candidate papers need review and validation before programming rules change. Research is not a diagnosis.';
 if(/why|fatigue|recover|progress|learn|adapt|strength/.test(q)&&layer&&core?.responseProfile){
  const s=layer.build({core,sessions:history,beforeMs}),qualified=s.learning.findings.filter(x=>x.evidence==='cross-cycle-observational');
  const relevant=qualified.filter(x=>q.includes(x.name.toLowerCase())).slice(0,4),shown=relevant.length?relevant:qualified.slice(0,4);
  return 'CORE has '+s.learning.observations+' comparable linked exposures and '+qualified.length+' qualified observational cohorts. '+(shown.length?shown.map(x=>x.name+' ('+x.goal+'): '+x.status.replace(/-/g,' ')+', '+x.observations+' exposures.').join(' '):'No sufficiently matched cross-cycle findings yet.')+' These are observations, not proof of cause or a medical assessment. Existing protected prescriptions remain unchanged.';
 }
 if(/method|history|training|531|5\/3\/1|ascension|aesthetic|hybrid|workout|status/.test(q)){
  return report.methods.map(r=>r.name+': '+r.sessions+' linked sessions, '+r.sets+' completed sets, '+r.knownRpe+' sets with RPE.').join('\n')+'\nCounts are descriptive; missing prescription metadata does not qualify for automatic adaptation.';
 }
 return 'I can explain recorded methodology coverage, cross-cycle learning, progression evidence, recovery observations and the research policy. Ask “What have you learned?” or “Show my training history”. I cannot diagnose injuries or change your workout through chat.';
}
function mount(host,readHistory){
 if(!host||typeof readHistory!=='function'||host.dataset.coreMounted)return;
 host.dataset.coreMounted='true';
 const output=host.querySelector('[data-core-answer]'),form=host.querySelector('form'),input=host.querySelector('input'),status=host.querySelector('[data-core-status]');
 const refresh=()=>{try{const r=review(readHistory(),Date.now());status.textContent=r.methods.filter(x=>x.sets>0).map(x=>x.name+' · '+x.sessions+' sessions').join(' | ')||'Awaiting completed workout history';}catch(_){status.textContent='Evidence unavailable';}};
 host.addEventListener('toggle',()=>{if(host.open){output.textContent='';refresh();}});
 form.addEventListener('submit',e=>{e.preventDefault();try{output.textContent=answer(input.value,readHistory(),Date.now());}catch(_){output.textContent='CORE evidence unavailable. Your workout has not changed.';}});
 root.addEventListener('spartx:ascensionCycleUpdated',()=>{if(host.open){output.textContent='';refresh();}});
}
const api=Object.freeze({review,answer,method,mount});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SXCoreCognitive=api;
})(typeof window!=='undefined'?window:globalThis);
