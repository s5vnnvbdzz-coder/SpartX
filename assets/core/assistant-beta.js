/* Local assistant: no network or programme writes. Existing CORE is the prescription authority. */
(function(root){
'use strict';
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const copy=x=>JSON.parse(JSON.stringify(x));
const link=x=>x?.sxStrengthSizeCompanion||x?.sxPowerbuildingSupport;
function blocked(ex,ctx){
 const l=link(ex);
 if(!ctx.active||ctx.editing)return 'Open a live workout first.';
 if(!ex||!l||ex.ascensionLink||ex.bodybuildingLink||l.adaptive===false||l.weakPointTechnique||l.deloadSupport||l.fixedDeadliftRdl||l.trainingMaxPercent!=null||l.tmPercent!=null||l.trainingMaxKg!=null||l.loadSource==='variation-history'||['main','primary','technique'].includes(l.role)||!l.cycleId||![1,2,3,4,5].includes(Number(l.week))||/Imported from SpartanX Tools|SpartanX cycle:|technique|deload/i.test(ex.notes||''))return 'Only ordinary adaptive AscensionX assistance is supported in this beta. Main lifts, fixed loads and technique work are protected.';
 if(ex.sxSupersetId||ctx.restIndex===ctx.index)return 'Finish this rest interval or remove the superset manually first.';
 const sets=ex.sets||[],reps=Number(l.prescribedReps||l.repsMin),kg=Number(l.prescribedKg)||0;
 if(!sets.length||sets.length!==Number(l.plannedSets)||!Number.isFinite(reps)||reps<1||sets.some(s=>s.done||s.type!=='Working Set'||s.sxManualWeight||s.sxAdaptiveOverride||s.sxAdaptiveFrom||String(s.rpe??'').trim()!==''||Number(s.reps)!==reps||Math.abs((Number(s.weight)||0)-kg)>0.001||s.bandResistance||Number(s.durationSeconds)>0))return 'Recorded or edited sets are protected. Use the normal manual replacement workflow if needed.';
 return null;
}
function interpret(query,work){
 query=String(query||'').trim();
 if(/\b(pain|hurt|hurts|hurting|injur\w*|sharp|painful|swollen|numb|unstable|ache|aching|sore|soreness)\b/i.test(query))return {error:'Pain or injury requires a separate review. Do not train through a painful movement. No change made.'};
 if(/\b(permanent(?:ly)?|future|remaining (?:cycle|programme|program|weeks)|rest of (?:the |my )?(?:cycle|programme|program|week)|every week|all weeks|next week|this week|from now on|never again|always|whole (?:cycle|programme|program)|entire (?:cycle|programme|program))\b/i.test(query))return {error:'This beta changes today’s workout only. No programme or preference changes have been made.'};
 if(!/\b(substitut\w*|replac\w*|swap\w*|alternativ\w*|instead|rather|don.t (?:want|fancy|feel like)|do not (?:want|feel like))\b/i.test(query))return {error:'Ask for a substitution, e.g. “What can I do instead of hip thrusts?”'};
 const q=norm(query),m=work.map((ex,index)=>({index,n:norm(ex.name)})).filter(x=>x.n&&q.includes(x.n)).sort((a,b)=>b.n.length-a.n.length);
 return m.length&&m.slice(1).every(x=>m[0].n!==x.n&&m[0].n.includes(x.n))?{index:m[0].index}:{choose:true};
}
function preview(ctx,index,deps){
 const ex=ctx.work[index],error=blocked(ex,{...ctx,index});if(error)return {error};
 const {intelligence,replacement,adaptive,cardio,storage,library}=deps;
 if(!intelligence?.get||!replacement?.prepare||!adaptive?.substitutePrescription||!storage?.getItem)return {error:'CORE is not ready. No changes made.'};
 const source=intelligence.get(ex.name);if(!source||source.equipment==='band'||cardio?.isCardio?.(ex.name))return {error:'No supported CORE profile for this movement.'};
 const readonly=Object.freeze({getItem:k=>storage.getItem(k)}),occupied=new Set(ctx.work.map(x=>norm(x.name))),names=new Set(library.map(norm)),options=[];
 for(const p of intelligence.list()){
  if(!names.has(norm(p.name))||occupied.has(norm(p.name))||p.equipment==='band'||cardio?.isCardio?.(p.name)||p.pattern!==source.pattern||p.primary.length!==source.primary.length||!p.primary.every(m=>source.primary.includes(m))||p.fatigue.axial>source.fatigue.axial||p.fatigue.systemic>source.fatigue.systemic)continue;
  let c;try{c=replacement.prepare(copy(ex),p.name,cardio,adaptive,readonly);}catch(_){continue;}
  const e=c?.exercise,l=link(e),old=link(ex);
  if(!e||c.unlinksAscension||c.unlinksBodybuilding||c.source531||!l||l.cycleId!==old.cycleId||Number(l.week)!==Number(old.week)||l.substitutedFrom!==ex.name||e.sets.length!==Number(l.plannedSets)||!Number.isFinite(Number(l.targetRpe))||Number(l.targetRpe)<6||Number(l.targetRpe)>10||!Number.isFinite(Number(l.repsMin))||Number(l.repsMin)<1||!Number.isFinite(Number(l.repsMax))||Number(l.repsMax)<Number(l.repsMin)||!e.sets.every(s=>!s.done&&Number(s.reps)>0&&String(s.rpe??'')==='')||!Number.isFinite(Number(e.rest))||Number(e.rest)<=0)continue;
  options.push({name:p.name,equipment:p.equipment,primary:p.primary,sets:e.sets.length,min:Number(l.repsMin),max:Number(l.repsMax),rpe:Number(l.targetRpe),kg:Number(l.prescribedKg)||null,rest:e.rest,exercise:e,score:(p.equipment===source.equipment?3:0)+p.hypertrophySuitability+source.fatigue.axial-p.fatigue.axial+source.fatigue.systemic-p.fatigue.systemic});
 }
 options.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name));
 return options.length?{index,original:ex.name,snapshot:JSON.stringify(ctx.work),options:options.slice(0,3)}:{error:'No verified same-pattern alternative is available. Nothing changed.'};
}
function validate(ctx,proposal,name,deps){
 if(!proposal||proposal.snapshot!==JSON.stringify(ctx.work))return {error:'Workout changed. Ask CORE again.'};
 const chosen=proposal.options.find(x=>x.name===name),fresh=preview(ctx,proposal.index,deps).options?.find(x=>x.name===name);
 if(!chosen||!fresh||JSON.stringify(chosen.exercise)!==JSON.stringify(fresh.exercise))return {error:'Prescription changed. Request a fresh preview.'};
 return {index:proposal.index,exercise:copy(fresh.exercise)};
}
function mount({page,open,read,dependencies,apply,navigate,back}){
 const q=s=>page.querySelector(s),input=q('textarea'),select=q('select'),reply=q('[data-reply]'),results=q('[data-results]');let proposal=null;
 const clear=msg=>{proposal=null;reply.textContent=msg;results.replaceChildren();};
 const text=(tag,body,cls)=>{const el=document.createElement(tag);el.textContent=body;if(cls)el.className=cls;return el;};
 function show(index){
  clear('');const p=preview(read(),index,dependencies());if(p.error){clear(p.error);return;}proposal=p;
  reply.textContent='CORE found these same-pattern alternatives for '+p.original+'. Confirm the equipment is available. Fatigue ratings are estimates.';
  for(const opt of p.options){
   const card=text('article','','card sx-assistant-choice');
   card.append(text('h3',opt.name),text('p',opt.equipment+' · '+opt.primary.join(', '),'tiny muted'),text('p',opt.sets+' × '+opt.min+'–'+opt.max+' reps · RPE '+opt.rpe+' · Rest '+opt.rest+'s'),text('p',opt.kg?'Suggested '+opt.kg+' kg — confirm equipment and load.':'No verified starting load — enter a suitable weight in the logger.','tiny muted'));
   const b=text('button','Use '+opt.name+' today','secondary');b.type='button';
   b.onclick=()=>{if(!proposal||!root.confirm('Replace '+p.original+' with '+opt.name+' for TODAY ONLY? Planned values and exercise notes will be replaced. Completed sets and future sessions remain unchanged. Confirm equipment is available.'))return;
    const change=validate(read(),proposal,opt.name,dependencies());if(change.error){clear(change.error);return;}
    if(!apply(change)){clear('Unable to update the workout. No change made.');return;}clear('Applied to this workout only.');input.value='';back();};
   card.append(b);results.append(card);
  }
 }
 open.addEventListener('click',()=>{const ctx=read();if(!ctx.active||ctx.editing)return;input.value='';select.replaceChildren(new Option('Choose exercise',''));ctx.work.forEach((e,i)=>select.add(new Option(e.name,String(i))));clear('Ask about an exercise you want to replace today.');navigate();});
 q('[data-back]').addEventListener('click',()=>{clear('');input.value='';back();});
 q('form').addEventListener('submit',e=>{e.preventDefault();const intent=interpret(input.value,read().work);if(intent.error){clear(intent.error);return;}if(intent.choose){clear('Choose the exercise you want to replace below.');return;}select.value=String(intent.index);show(intent.index);});
 q('[data-find]').addEventListener('click',()=>{const intent=interpret(input.value,read().work);if(input.value.trim()&&intent.error){clear(intent.error);return;}if(select.value===''){clear('Choose an exercise first.');return;}show(Number(select.value));});
}
const api=Object.freeze({blocked,interpret,preview,validate,mount});root.SXCoreAssistantBeta=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
