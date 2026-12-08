/* CORE 0.5 shadow: read-only canonical training evidence. */
(function(root){
'use strict';
const num=v=>v===null||v===undefined||v===''?null:Number.isFinite(Number(v))?Number(v):null;
const list=x=>Array.isArray(x)?x:[];
const names={'squat':'back squat','barbell squat':'back squat','chest-supported row':'chest supported row','iso lateral row':'iso-lateral row','ohp':'overhead press'};
function canonical(name){const n=String(name||'').trim().toLowerCase().replace(/\s+/g,' ');return names[n]||n;}
function dateOf(v){const t=Date.parse(v||'');return Number.isFinite(t)?new Date(t).toISOString():null;}
function setOf(s,implicit=false){if(!s||(implicit?s.done===false:s.done!==true)||/^(w|warm[\s-]*up)$/i.test(s.type||''))return null;const weight=num(s.weight??s.kg),reps=num(s.reps),rpe=num(s.rpe);if(weight===null||weight<0||!Number.isInteger(reps)||reps<1)return null;return {weight,reps,rpe:rpe>=6&&rpe<=10?rpe:null,type:s.type||'Working Set'};}
function exposure(source,session,e,i,rawSets,implicit=false){const date=dateOf(session.completedAt||session.date);const name=canonical(e.name||e.lift);const sets=list(rawSets).map(s=>setOf(s,implicit)).filter(Boolean);if(!date||!name||!sets.length)return null;
const link=e.programmeLink||e.ascensionLink||e.sxPowerbuildingSupport||{},isPower=source==='power',isClassic=source==='ascension'||!!e.ascensionLink||!!e.sxPowerbuildingSupport;
const role=isPower?(e.compound?(e.secondary?'secondary':'primary'):'assistance'):link.role||(e.ascensionLink||source==='ascension'?'primary':e.sxPowerbuildingSupport?'assistance':'unknown');
const plannedSets=isPower?num(e.sets):Array.isArray(link.plannedSets)?link.plannedSets.length:num(link.plannedSets);
const targetRpe=num(isPower?e.targetRpe:link.targetRpe),targetReps=num(isPower?e.targetReps??parseInt(e.reps,10):link.repsMin??link.plannedSets?.[0]?.reps);
const id=String(session.id??session.sourceSessionId??date);
return {id:[source,id,date,i].join('|'),source,sessionId:id,sourceSessionId:session.sourceSessionId==null?null:String(session.sourceSessionId),date,name,equipmentId:String(e.equipmentId||''),role,methodology:isPower?'power':isClassic?'ascension':link.system==='adaptive-block'?'adaptive-block':'general',programmeId:String(link.programmeId||link.cycleId||session.cycleId||''),week:num(session.week??link.week),recovery:isPower?session.week===12:!!link.recovery||(isClassic&&Number(session.week??link.week)===6),calibration:!!e.calibration,plannedSets,targetRpe,targetReps,sets,complete:plannedSets!==null&&sets.length===plannedSets};
}
function normalize({spartan,ascension,power}={}){const out=[],seen=new Set(),spartanIds=new Set();const add=x=>{if(x&&!seen.has(x.id)){seen.add(x.id);out.push(x);}};
for(const s of list(spartan?.sessions)){if(s?.skipped)continue;for(const [i,e] of list(s.exercises).entries()){const x=exposure('spartan',s,e,i,e.sets);if(x){spartanIds.add(x.sessionId+'|'+x.name);add(x);}}}
for(const l of list(ascension?.logs)){if(l?.skipped)continue;const n=canonical(l.lift);if(l.sourceSessionId!=null&&spartanIds.has(String(l.sourceSessionId)+'|'+n))continue;
const e={name:l.lift,ascensionLink:{cycleId:l.cycleId,week:l.week,plannedSets:l.plannedSets,targetRpe:l.targetRpe}};add(exposure('ascension',l,e,0,l.sets,true));}
for(const s of list(power?.logs)){if(s?.skipped||!dateOf(s.completedAt))continue;for(const [i,e] of list(s.exercises).entries())add(exposure('power',s,e,i,e.actual,true));}
return out.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));}
const KEYS={spartan:'spartx_db',ascension:'ascensionx_strength_v1',power:'power.prototype.v1'};
function read(storage,{sources=[],sameAthlete=false}={}){const selected=[...new Set(sources)];if(selected.some(s=>!Object.hasOwn(KEYS,s)))throw Error('Unknown source');if(selected.includes('power')&&selected.some(s=>s!=='power')&&!sameAthlete)throw Error('Confirm records belong to the same athlete before combining POWER and SpartanX');const data={},warnings=[];for(const s of selected){try{const raw=storage.getItem(KEYS[s]);if(raw)data[s]=JSON.parse(raw);else warnings.push(s+': no local record');}catch{warnings.push(s+': unavailable or invalid JSON');}}return {data,exposures:normalize(data),warnings,sources:selected};}
const api=Object.freeze({canonical,normalize,read,KEYS});if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SXCoreHistory=api;
})(typeof window!=='undefined'?window:globalThis);
