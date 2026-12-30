/* Continuous adaptive loading: completed evidence, editable future prescriptions, fixed strength plans protected. */
(function(root){
 'use strict';
 const number=v=>v==null||v===''?NaN:Number(v);
 const working=s=>s&&/^(?:working set|working|backdown set|b)$/i.test(String(s.type||'Working Set').trim());
 const valid=s=>working(s)&&s.done===true&&number(s.weight)>=0&&Number.isInteger(number(s.reps))&&number(s.reps)>0&&number(s.rpe)>=6&&number(s.rpe)<=10;
 // Only the actual programmed main lifts belong to cycle Intelligence.
 const mainLift=name=>/^(?:(?:barbell )?(?:back )?squat|(?:barbell )?bench(?: press)?|(?:(?:conventional|sumo|barbell) )?deadlift|(?:standing |barbell )?overhead press|ohp|military press)(?:\s*[·-]\s*bbb)?$/i.test(String(name||'').trim());
 // Confirmed rules override the agreed 5 kg plate-loaded default.
 // Unknown cable, stack and dumbbell increments stay advisory.
 function loadRule(name,ex=null,storage=root.localStorage){
  const key=String(name||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const checked=rule=>{
   const step=number(rule?.step),offset=number(rule?.offset??0);
   return step>0&&step<=100&&offset>=0&&offset<step?{step,offset}:null;
  };
  const configured=root.SXAscensionAdaptive?.equipmentRules?.(storage)?.[key];
  if(configured){
   if(String(configured.equipmentId||'')!==String(ex?.equipmentId||''))return null;
   return checked(configured);
  }
  const metadata=ex?.sxAdaptiveTarget||ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport||ex?.bodybuildingLink||ex?.programmeLink||ex?.programLink||{};
  const explicit=ex?.incrementKg??metadata.incrementKg;
  if(explicit!=null)return checked({step:explicit,offset:ex?.incrementOffsetKg??metadata.incrementOffsetKg??0});
  const type=String(ex?.equipmentType||metadata.equipmentType||ex?.equipment||metadata.equipment||'').toLowerCase();
  if(/(?:stack|selector|cable|dumbbell|band)/.test(type))return null;
  if(/^(?:pause(?:d)? squat|tempo squat|paused deadlift|tempo deadlift|paused bench press|close-grip bench press|paused overhead press)$/i.test(String(name||'').trim()))return {step:2.5,offset:0};
  if(!ex?.equipmentId&&(/^(?:leg press|hack squat|machine hack squat|plate.loaded leg press|plate.loaded hack squat)$/i.test(String(name||'').trim())||/plate[ -]?loaded/.test(type)))return {step:5,offset:0};
  return null;
 }
 function context(ex){
  if(!ex||ex.ascensionLink||/static.?hold|isometric/i.test(String(ex.name||'')))return null;
  const notes=String(ex.notes||'');
  const legacy=/AscensionX (?:Adaptive Programming|Adaptive Substitute|Upper Assistance)/i.test(notes);
  const link=ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport||ex.bodybuildingLink||ex.programmeLink||ex.programLink||ex.sxAdaptiveTarget;
  const programmed=!!link||legacy||/(?:SpartanX cycle:|Imported from (?:AscensionX|5\/3\/1|SpartanX Tools)|BBB supplemental work|Bodybuilding ·|Powerbuilding support ·)/i.test(notes);
  const blockSecondary=link?.system==='adaptive-block'&&link.role==='secondary';
  if(mainLift(ex.name)&&programmed&&!blockSecondary)return null;
  const range=notes.match(/(?:\b\d+\s*[×x]\s*)?(\d+)(?:\s*[–—-]\s*(\d+))?\s+reps\b/i);
  const week=number(link?.week??ex.sxUserAddedCycle?.week??notes.match(/\bWeek\s+(\d+)\b/i)?.[1]);
  const rawMin=number(link?.repsMin??range?.[1]),rawMax=number(link?.repsMax??range?.[2]??range?.[1]);
  const bounded=Number.isInteger(rawMin)&&Number.isInteger(rawMax)&&rawMin>=1&&rawMax>=rawMin;
  const noteTarget=number(notes.match(/(?:Target RPE|RPE target)\s*[:=]?\s*(\d+(?:\.\d+)?)/i)?.[1]);
  const target=number(link?.targetRpe??(link?.targetRir!=null?10-number(link.targetRir):link?.rir!=null?10-number(link.rir):noteTarget));
  const hasTarget=Number.isFinite(target)&&target>=6&&target<=9;
  const weakPoint=link?.weakPointAdaptive===true&&link?.weakPointTechnique===true&&week>=1&&week<=3&&/^(?:pause(?:d)? squat|tempo squat|paused deadlift|tempo deadlift|paused bench press|close-grip bench press|paused overhead press|bulgarian split squat)$/i.test(String(ex.name||''));
  return {week,min:bounded?rawMin:null,max:bounded?rawMax:null,target:hasTarget?target:null,sets:Array.isArray(ex.sets)?ex.sets:[],
   prescribed:number(link?.prescribedReps),blockSecondary,weakPoint,loadRule:loadRule(ex.name,ex),fixed:!!link?.fixedDeadliftRdl||!!link?.deloadSupport||(!weakPoint&&(!!link?.weakPointTechnique||number(link?.trainingMaxPercent)>0)),
   technical:blockSecondary||!weakPoint&&/^(?:bench press|pause squat|paused squat|tempo squat|paused deadlift|tempo deadlift|paused bench press|close-grip bench press|paused overhead press)$/i.test(String(ex.name||'')),
   recovery:!!link?.recovery||!!link?.deloadSupport||(!Number.isFinite(week)&&/\b(?:deload|recovery week|taper)\b/i.test(notes))||(!link&&!legacy&&/\b(?:deload|recovery week|taper)\b/i.test(notes))||(legacy&&week===6)||((ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport||ex.sxUserAddedCycle)&&week===6)||(ex.bodybuildingLink&&[5,8].includes(week))||(link?.adaptive===false&&!blockSecondary)};
 }
 function at(ctx,index,reference){
  const {sets,min,max,target,prescribed,fixed,technical,recovery}=ctx;
  const s=sets[index];if(!valid(s))return null;
  const weight=number(s.weight),reps=number(s.reps),rpe=number(s.rpe);
  const nextIndex=sets.findIndex((x,j)=>j>index&&working(x)&&x.done!==true);
  const next=nextIndex>=0?sets[nextIndex]:null;
  const nextReps=number(next?.reps);
  // Compare against the actual programmed rep target, not automatically the
  // upper end of its permitted range. Fixed RDLs keep their exact 8 reps.
  const goal=min!==null?(Number.isInteger(prescribed)&&prescribed>=min&&prescribed<=max?prescribed:
   Number.isInteger(nextReps)&&nextReps>=min&&nextReps<=max?nextReps:min):null;
  const previous=typeof reference==='function'?reference(s,index):null;
  const oldRpe=number(previous?.rpe);
  const comparable=Number.isFinite(oldRpe)&&oldRpe>=6&&oldRpe<=10&&number(previous?.weight).toFixed(1)===weight.toFixed(1)&&number(previous?.reps)===reps;
  const improved=comparable&&rpe<oldRpe;
  const show=(field,direction,title,detail,tone=direction==='up'?'positive':'negative')=>({index,nextIndex,field,direction,title,detail,tone,weight,reps,rpe,target,previousRpe:comparable?oldRpe:null});
  // Without an explicit prescription, compare performance only. Do not invent
  // an RPE or rep target or infer that an increase is appropriate.
  if(target===null||recovery){
   if(!comparable||rpe===oldRpe)return null;
   const reason=recovery?' Recovery prescription: do not increase load.':' No explicit RPE target is recorded; this is a performance comparison only.';
   return show('rpe','down',improved?'RPE improved — maintain load':'RPE increased — review effort',
    'Same '+weight+' kg × '+reps+' at RPE '+rpe+' versus previous '+oldRpe+'. '+(improved?'Effort improved by ':'Effort increased by ')+Math.abs(rpe-oldRpe).toFixed(1)+' RPE.'+reason+' No values are changed automatically.',improved?'positive':'negative');
  }
  if(ctx.blockSecondary){
   if(rpe>target)return show('rpe','down','Secondary effort above target',
    'Completed '+weight+' kg × '+reps+' at RPE '+rpe+' against target '+target+'. Do not carry this heavier load into remaining sets automatically. Keep the planned technique dose; choose a lighter load if needed to meet the target.');
   return null; // A technique exposure is not permission to increase load.
  }
  if(improved&&rpe>=target&&rpe<9.5)return show('rpe','down','RPE improved — maintain load',
   'Same '+weight+' kg × '+reps+' at RPE '+rpe+' versus previous '+oldRpe+'. Effort improved by '+(oldRpe-rpe).toFixed(1)+' RPE. '+(rpe>target?'Target '+target+' has not yet been reached. Keep this load and reps while consolidating.':'Target '+target+' reached. Maintain the load until effort is below target before considering an increase.')+' No values are changed automatically.','positive');
  if(rpe>target)return show('rpe','down','Consolidate effort',
   'Completed '+weight+' kg × '+reps+' at RPE '+rpe+' against target '+target+
   '. Retain this load and repetition target as a progression reference until RPE is at or below target. Do not force repetitions through pain or excessive fatigue.'+
   (rpe>=9||reps<min?' Stop or adjust the set if technique or safety deteriorates.':''));
  if(rpe>=target||(min!==null&&reps<min))return null;
  if(goal===null)return improved?show('rpe','down','RPE improved — maintain load','Effort improved at the same load and repetitions. No prescribed repetition target is available; maintain the load or set a rep target before progressing.','positive'):null;
  if(reps>=goal&&weight>0)return show('weight','up','Consider increasing weight',
   'Completed '+weight+' kg × '+reps+' at RPE '+rpe+' (target '+target+'). Consider the next available increment only if technique and recovery permit.'+
   (fixed?' Fixed prescription remains unchanged.':technical?' Keep secondary technical work controlled; do not chase heavy sets.':ctx.weakPoint&&ctx.loadRule?' Working-week weak-point strength uses bounded automatic progression.':'')+
   (fixed||technical||!ctx.loadRule?' Choose the next available weight yourself. No values are changed automatically.':' Review the next set’s editable working weight.'));
  if(reps>=goal)return improved?show('rpe','down','RPE improved — maintain effort','Same bodyweight exercise and repetitions felt easier. No external weight increase is prescribed.','positive'):null;
  return show('reps','up','Consider increasing repetitions',
   'Consider reaching the prescribed '+goal+' reps at the current load if technique and effort permit. No values are changed automatically.');
 }
 function advise(ex,reference){
  const ctx=context(ex);if(!ctx)return null;
  let index=-1;for(let i=0;i<ctx.sets.length;i++)if(valid(ctx.sets[i]))index=i;
  return index<0?null:at(ctx,index,reference);
 }
 function indicators(ex,reference){
  const ctx=context(ex);if(!ctx)return [];
  return ctx.sets.flatMap((s,index)=>{const a=at(ctx,index,reference);return a?[a]:[]});
 }
 // Live arrows are current decisions, not the persistent adjustment audit trail.
 function activeIndicators(ex,reference){
  const ctx=context(ex);if(!ctx)return [];
  const historical=indicators(ex,reference).filter(a=>a.direction!=='up');
  let index=-1;for(let i=0;i<ctx.sets.length;i++)if(working(ctx.sets[i])&&ctx.sets[i].done===true)index=i;
  if(index<0)return historical;
  const advice=at(ctx,index,reference);
  if(!advice||advice.direction!=='up'||advice.nextIndex<0)return historical;
  const pending=ctx.sets.map((s,j)=>({s,j})).filter(({s,j})=>j>index&&working(s)&&!s.done&&number(s.rpe)!==number(s.rpe));
  if(advice.field==='weight'&&eligible(ex,ctx)&&ctx.loadRule){
   for(const {s,j} of pending){
    const a=s.sxAdaptiveFrom;
    if(s.sxManualWeight||a?.index!==index||number(s.weight)!==a.to||!(a.to>number(a.original)))continue;
    historical.push({...advice,index:j,applied:true,title:'Weight increase applied',
     detail:'Completed '+advice.weight+' kg × '+advice.reps+' at RPE '+advice.rpe+' (target '+advice.target+'). CORE already adjusted this pending set from '+a.original+' kg to '+a.to+' kg. No further increase is implied.'});
   }
   return historical;
  }
  const next=pending[0];
  if(next&&!next.s.sxAdaptiveOverride)historical.push({...advice,index:next.j});
  return historical;
 }
 // One calculation shared by live adjustments and future prescriptions.
 // These are conservative editable targets, not verified equipment increments.
 function increaseKg(name,weight,reps,rpe,min,max,target,{late=false,ceiling=Infinity,step=0,offset=0}={}){
  if(!(weight>0&&reps>=min&&rpe>=6&&rpe<target&&target<=9))return weight;
  const gap=target-rpe,large=/^(?:leg press|hack squat|machine hack squat|plate.loaded leg press|plate.loaded hack squat)$/i.test(String(name).trim());
  if(reps<max&&gap<1.5)return weight;
  // Effort determines the size of the proposed increase; the equipment
  // increment only determines which loads can actually be selected.
  // Large leg machines: +2.5%, +5%, +7.5% for 0.5/1/1.5 RPE below target,
  // capped at 9%. Other lifts keep a more conservative effort response.
  // These are bounded coaching heuristics, not exact RPE predictions.
  let pct=large?Math.min(.09,.05*gap):gap<=.5?.05*gap:gap<=1?.025+.03*(gap-.5):Math.min(.05,.04+.01*(gap-1));
  if(late)pct=Math.min(pct,.035);
  const maxKg=Math.min(ceiling,weight*(large&&!late?1.10:late?1.05:1.06));
  const increment=step>0?step:loadRule(name)?.step;
  if(!increment)return weight;
  const raw=weight*(1+pct);
  let next=offset+Math.round((raw-offset)/increment)*increment;
  if(next>maxKg+1e-7)next=offset+Math.floor((maxKg-offset)/increment+1e-8)*increment;
  return next>weight?Math.round(next*1000)/1000:weight;
 }
 function eligible(ex,ctx){
  return !!ctx&&!ctx.fixed&&!ctx.technical&&!ctx.recovery&&!mainLift(ex.name)&&
   !/static.?hold|isometric/i.test(String(ex.name||''))&&!root.SpartanXCardio?.isCardio(ex.name);
 }
 function initManual(ex){
  if(!ex||ex.sxAdaptiveTarget||ex.ascensionLink||ex.sxStrengthSizeCompanion||ex.sxPowerbuildingSupport||ex.bodybuildingLink||ex.programmeLink||ex.programLink)return;
  if(!eligible(ex,context(ex)))return;
  const sets=ex.sets||[],first=sets.find(s=>working(s)&&number(s.reps)>0);
  if(!first)return;
  const reps=number(first.reps);
  if(!Number.isInteger(reps))return;
  ex.sxAdaptiveTarget={repsMin:reps,repsMax:reps,targetRpe:8};
 }
 function adjustNext(ex,index){
  // Recalculate every remaining untouched working set from the latest
  // completed set, not only the immediately following row.
  let ctx=context(ex);
  if(!eligible(ex,ctx))return false;
  const s=ex.sets[index];
  if(!s)return false;
  if(valid(s)&&ctx.target===null){initManual(ex);ctx=context(ex);}
  if(!ctx.loadRule)return false; // Advisory arrow only; never invent a machine increment.
  if(ex.sets.slice(index+1).some(x=>working(x)&&x.done))return false;
  const weight=number(s.weight),reps=number(s.reps),rpe=number(s.rpe);
  const candidates=ex.sets.slice(index+1).filter(next=>working(next)&&!next.done&&(next.rpe===''||next.rpe==null));
  let changed=false;
  // Restore the immediately previous prescription if a logged set is undone
  // or its corrected effort invalidates the increase. Never touch overrides.
  const restore=next=>{
   const old=next.sxAdaptiveFrom;
   if(old?.index!==index||number(next.weight)!==old.to||next.sxManualWeight)return;
   next.weight=old.original;
   if(old.previous)next.sxAdaptiveFrom=old.previous;else delete next.sxAdaptiveFrom;
   changed=true;
  };
  if(!valid(s)||ctx.target===null||ctx.min===null||reps<ctx.min||rpe>=9.5){
   candidates.forEach(restore);return changed;
  }
  const first=ex.sets.find(valid),base=number(first?.weight);
  if(!(base>0&&weight>0))return false;
  const rule=ctx.loadRule;
  const to=increaseKg(ex.name,weight,reps,rpe,ctx.min,ctx.max,ctx.target,{
   late:ctx.week===4||ctx.week===5,
   ceiling:ctx.weakPoint?Math.min(base*1.10,weight*1.05):base*1.2,
   step:rule.step,
   offset:rule.offset});
  for(const next of candidates){
   const old=next.sxAdaptiveFrom,current=number(next.weight);
   if(old&&current!==old.to)continue;
   // Entering the same baseline for the planned sets is not a lock.
   // Preserve a deliberately different manual weight or explicit override.
   if(next.sxManualWeight&&(next.sxAdaptiveOverride||Math.abs(current-weight)>.001))continue;
   if(old?.index===index){
    if(to===current)continue;
    if(to===number(old.original)){restore(next);continue;}
   }
   // Preserve an already higher planned load with no adaptive source;
   // otherwise carry the latest working prescription through pending rows.
   if(!old&&Number.isFinite(current)&&current>to)continue;
   if(to===current)continue;
   // At target, carry the last successfully used load only to comparable
   // or previously auto-filled rows; no automatic upward progression.
   const original=old?.index===index?old.original:next.weight;
   const previous=old?.index===index?old.previous:old;
   next.weight=String(to);
   if((next.reps===''||next.reps==null)&&ctx.min!==null)next.reps=String(ctx.min);
   delete next.sxManualWeight;
   next.sxAdaptiveFrom={index,original,to,...(previous?{previous}: {})};
   changed=true;
  }
  return changed;
 }
 function sessionLoad(name,sets,{min,max,target,count,late=false,step=null,offset=0}){
  const completed=(sets||[]).filter(s=>working(s)&&s.done===true&&number(s.weight)>0&&number(s.reps)>0);
  if(!completed.length)return null;
  const successful=completed.filter(s=>valid(s)&&number(s.reps)>=min&&number(s.rpe)<=Math.min(9,target+.5));
  if(!successful.length){
   // Above-target but completed controlled work is a hold, never an automatic reduction.
   const last=completed.at(-1),w=number(last.weight),r=number(last.reps),p=number(last.rpe);
   if(completed.every(s=>number(s.weight)===w)&&valid(last)&&r>=min&&p<=9)return {weight:w,previousKg:w,reps:r,rpe:p,sets:completed.length,increased:false};
   return null;
  }
  const last=completed.at(-1),anchor=successful.at(-1);
  const weight=number(anchor.weight),reps=number(anchor.reps),rpe=number(anchor.rpe);
  const same=completed.every(s=>number(s.weight)===weight);
  // Carry forward a successful final ramp load exactly; never double advance
  // from the last set, or use an unsuccessful / unlogged heavy attempt.
  let next=weight,increaseSuggested=false;
  if(last===anchor&&same&&completed.length>=count&&completed.every(s=>valid(s)&&number(s.reps)>=min&&number(s.rpe)<target)){
   const low=Math.min(...completed.map(s=>number(s.reps))),effort=Math.max(...completed.map(s=>number(s.rpe)));
   const rule=step>0?{step,offset}:step===null?loadRule(name):null;
   if(rule)next=increaseKg(name,weight,low,effort,min,max,target,{late,step:rule.step,offset:rule.offset});
   else increaseSuggested=effort<target&&(low>=max||target-effort>=1.5);
  }
  return {weight:next,previousKg:weight,reps,rpe,sets:successful.length,increased:next>weight,increaseSuggested};
 }
 function recoveryExercise(ex,session){
  const link=ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport||ex?.sxUserAddedCycle;
  const main=(session?.exercises||[]).find(e=>e.ascensionLink)?.ascensionLink;
  return !!(link?.deloadSupport||link?.weakPointTechnique||Number(link?.week)===6||Number(main?.week)===6||
   Number(session?.cycleWeek)===4||[5,8].includes(Number(ex?.bodybuildingLink?.week??session?.bodybuildingLink?.week))||/\\b(?:deload|recovery week)\\b/i.test(String(ex?.notes||'')));
 }
 function seedManual(ex,history){
  if(!eligible(ex,context(ex)))return false;
  const matches=(history||[]).filter(s=>Number.isFinite(Date.parse(s.date))).slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  let previous=null;
  for(const session of matches){
   previous=(session.exercises||[]).find(e=>String(e.name).trim().toLowerCase()===String(ex.name).trim().toLowerCase()&&String(e.equipmentId||'')===String(ex.equipmentId||'')&&!recoveryExercise(e,session)&&!e.ascensionLink&&(e.sets||[]).some(valid));
   if(previous)break;
  }
  if(!previous)return false;
  const last=previous.sets.filter(s=>valid(s)&&number(s.weight)>0&&number(s.rpe)<=8.5).at(-1);
  if(!last)return false;
  const prior=context(previous);
  const first=ex.sets.find(s=>working(s)&&number(s.reps)>0),reps=number(first?.reps??last.reps);
  if(!(reps>0))return false;
  // An explicit routine target inside the prior range does not invalidate a
  // successful lower-end set. Inherit that range and effort; a changed target
  // outside it is a different prescription and must be evaluated separately.
  const inherit=prior?.min!=null&&prior?.max!=null&&(!first||(reps>=prior.min&&reps<=prior.max));
  const min=inherit?prior.min:reps,max=inherit?prior.max:reps,target=inherit&&prior.target!=null?prior.target:8;
  const count=ex.sets.filter(working).length;
  const rule=loadRule(ex.name,ex);
  const result=sessionLoad(ex.name,previous.sets,{min,max,target,count,step:rule?.step||0,offset:rule?.offset||0});
  if(!result)return false;
  ex.sxAdaptiveTarget={repsMin:min,repsMax:max,targetRpe:target};
  for(const s of ex.sets)if(working(s)&&!s.done){s.weight=String(result.weight);if(!number(s.reps))s.reps=String(Math.max(min,Math.min(max,result.reps)));}
  return true;
 }
 root.SXAdaptiveSetGuidance=Object.freeze({advise,indicators,activeIndicators,loadRule,increaseKg,adjustNext,sessionLoad,recoveryExercise,seedManual});
})(typeof window!=='undefined'?window:globalThis);
