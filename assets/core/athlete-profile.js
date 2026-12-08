/* Shared private athlete-profile schema. Device-local, separate from live programmes. */
(function(root){
'use strict';
const KEY='sx_core_athlete_profile_v1';
const LIFTS=['Back Squat','Bench Press','Deadlift','Overhead Press'];
const options=Object.freeze({experience:['beginner','intermediate','experienced','advanced'],activity:['sedentary','light','moderate','high'],nutrition:['deficit','maintenance','surplus'],equipment:['full-gym','limited-gym','home-gym','bodyweight']});
const number=(v,min,max,integer=false)=>{if(v===null||v===undefined||v==='')return null;const n=Number(v);if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n)))throw Error('Enter a valid value between '+min+' and '+max+'.');return n;};
function normalize(raw={}){
 const p={schema:1};for(const [k,values] of Object.entries(options)){const v=raw[k];if(v!=null&&v!==''&&!values.includes(v))throw Error('Invalid '+k);p[k]=v||null;}
 p.sleep=number(raw.sleep,0,24);p.days=number(raw.days,1,7,true);p.sessionMinutes=number(raw.sessionMinutes,10,300,true);
 p.confirmed1RM={};for(const lift of LIFTS){const n=number(raw.confirmed1RM?.[lift],1,1000);if(n!==null)p.confirmed1RM[lift]=n;}
 return p;
}
function get(storage,key){const s=storage.getItem(key);return s?JSON.parse(s):null;}
function read(storage){const raw=get(storage,KEY);if(raw&&raw.schema!==1)throw Error('Unsupported athlete profile version');return normalize(raw||{});}
function save(storage,raw){const p=normalize(raw);storage.setItem(KEY,JSON.stringify(p));return p;}
function sources(storage){const warnings=[];const safe=k=>{try{return get(storage,k);}catch{warnings.push(k+' could not be read.');return null;}};
 const spartan=safe('spartx_db'),ascension=safe('ascensionx_strength_v1'),baselines={};
 // Classic defaults contain example 1RMs. Require an actual created cycle; even then distinguish programme inputs from tested maxima.
 if(ascension?.cycle?.created)for(const lift of LIFTS){const n=Number(ascension.profile?.max?.[lift]);if(Number.isFinite(n)&&n>0)baselines[lift]={kg:n,source:'AscensionX programme baseline',confirmed:false};}
 const bodyweight=Number(spartan?.profile?.bodyweight);
 return {bodyweight:Number.isFinite(bodyweight)&&bodyweight>0?bodyweight:null,baselines,warnings};
}
function context(storage){const profile=read(storage),existing=sources(storage);return {...profile,bodyweight:existing.bodyweight,programmeBaselines:existing.baselines,warnings:existing.warnings};}
const api=Object.freeze({KEY,LIFTS,options,normalize,read,save,sources,context});if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SXCoreAthleteProfile=api;
})(typeof window!=='undefined'?window:globalThis);
