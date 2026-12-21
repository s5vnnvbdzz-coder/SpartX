/* Read-only programme overview. No programme storage or training mutations. */
(function(win,doc){
 'use strict';
 const periodisedPlan=()=>{const M=win.SXAdaptiveBlocks,s=M.read();return M.periodisedPlans(s).find(p=>p.id===s.activeId)||{periodisedVersion:1,methodologyVersion:2,lifts:['Back Squat'],oneRms:{'Back Squat':100}};};
 const definitions={
  sxAscensionProgrammeSlot:{name:'AscensionX',discipline:'Powerlifting',weeks:6,summary:'Build strength in your selected compound lifts with progressive top sets, backdowns and targeted assistance.',phases:()=>win.SXAscensionPrescription.PLAN.map(p=>p.deload?'Deload':p.week<=2?'Volume':p.week===3?'Strength':'Heavy strength'),notes:[['Volume','Establish technique and build work capacity.'],['Strength','Increase loading as repetitions fall.'],['Heavy strength','Focus on heavier triples and doubles.'],['Deload','Reduce loading and review progress before the next cycle.']]},
  sxAestheticProgrammeSlot:{name:'AestheticX',discipline:'Bodybuilding',weeks:12,summary:'Muscle growth first. CORE selects the split, exercises and volume around your experience and muscle priorities. No mandatory 1RM tests.',phases:()=>Array.from({length:12},(_,i)=>win.SXPowerProgramme.globalPhase(i+1)),notes:[['Foundation','Establish repeatable technique and working loads.'],['Development','Progress repetitions, load and suitable volume.'],['Intensification','Build on performance while managing fatigue.'],['Recovery & review','Reduce workload and review progress. Evidence can trigger earlier local or whole-week recovery.']]},
  sxHybridProgrammeSlot:{name:'HybridX',discipline:'Powerbuilding',weeks:12,summary:'Progress your selected strength lifts while developing the rest of the body for size. CORE chooses the training split and assistance.',phases:()=>Array.from({length:12},(_,i)=>win.SXPowerProgramme.globalPhase(i+1)),notes:[['Foundation','Build repeatable lifting technique and muscular stimulus.'],['Development','Progress strength and hypertrophy together.'],['Intensification','Heavier selected lifts alongside hypertrophy work.'],['Recovery & review','Reduce training demands and assess progress.']]},
  sxAscensionPeriodisedSlot:{name:'AscensionX Periodised',discipline:'Powerlifting',weeks:12,summary:'A longer strength cycle leading into a controlled peak, taper and assessment of your selected lifts.',phases:()=>{const p=periodisedPlan();return Array.from({length:12},(_,i)=>win.SXAdaptiveBlocks.phaseFor(p,i+1));},notes:[['Accumulation','Build work capacity with back-down sets and controlled top sets.'],['Intensification','Progress towards heavier triples and doubles.'],['Peak preparation','Practice heavier doubles and singles with reduced volume.'],['Taper','Reduce fatigue in Week 11.'],['Assessment','Controlled strength assessment in Week 12, not a mandatory true 1RM.'],['Deload','Reduce fatigue before intensification.'],['Recovery','Reduce workload before peak preparation.'],['Volume','Build work capacity; Week 4 reduces fatigue.'],['Peak','Practice heavier singles and reduced assistance.']]}
 };
 const palette={'Accumulation':'#a9823e','Recovery':'#397963','Peak preparation':'#9d4935','Volume':'#a9823e','Strength':'#b37137','Heavy strength':'#9d4935','Deload':'#397963','Foundation':'#7260a3','Development':'#466d9b','Intensification':'#a75e39','Recovery & review':'#397963','Peak':'#9d4935','Taper':'#397963','Assessment':'#4c637c'};
 const periodisedShort={'Accumulation':'Accum.','Deload':'DL','Intensification':'Intens.','Recovery':'Rec','Peak preparation':'Peak','Taper':'Tap','Assessment':'Test'};
 const short={'Recovery & review':'Recovery','Heavy strength':'Heavy strength','Intensification':'Intensify'};
 const svg='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 11v6" stroke-linecap="round"/><circle cx="12" cy="7.5" r=".8" fill="currentColor" stroke="none"/></svg>';
 let dialog=null,opener=null;
 function groups(phases){const result=[];for(let i=0;i<phases.length;i++){const last=result.at(-1);if(last?.name===phases[i])last.end=i+1;else result.push({name:phases[i],start:i+1,end:i+1});}return result;}
 function make(){
  if(dialog)return dialog;
  dialog=doc.createElement('dialog');dialog.id='sxProgrammeOverview';dialog.setAttribute('aria-labelledby','sxProgrammeOverviewTitle');dialog.setAttribute('aria-modal','true');
  dialog.innerHTML='<div class="sx-po-head"><div><div class="eyebrow" id="sxProgrammeOverviewDiscipline"></div><h2 id="sxProgrammeOverviewTitle"></h2></div><button type="button" class="sx-po-close" aria-label="Close programme overview">×</button></div><div class="sx-po-body"><p id="sxProgrammeOverviewSummary"></p><div class="sx-po-length"></div><div class="sx-po-timeline" role="list" aria-label="Programme phases"></div><div class="sx-po-axis"></div><div class="sx-po-notes"></div><p class="sx-po-footnote">Planned cycle overview. CORE adjusts eligible prescriptions using training performance and recovery.</p></div>';
  doc.body.append(dialog);
  dialog.querySelector('.sx-po-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{win.SXModalViewport?.refresh();if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
  return dialog;
 }
 function open(key,button){
  const data=definitions[key];if(!data)return;
  const phases=groups(data.phases());const d=make();if(d.open)return;opener=button;d.dataset.programme=key;
  d.querySelector('#sxProgrammeOverviewTitle').textContent=data.name;
  d.querySelector('#sxProgrammeOverviewDiscipline').textContent=data.discipline;
  d.querySelector('#sxProgrammeOverviewSummary').textContent=data.summary;
  d.querySelector('.sx-po-length').textContent=data.weeks+'-week '+(data.discipline==='Bodybuilding'?'hypertrophy':data.discipline==='Powerbuilding'?'strength & hypertrophy':'strength')+' cycle';
  const timeline=d.querySelector('.sx-po-timeline');timeline.replaceChildren();
  for(const phase of phases){const segment=doc.createElement('div');segment.className='sx-po-phase';segment.setAttribute('role','listitem');segment.style.flex=String(phase.end-phase.start+1);segment.style.background=palette[phase.name]||'#58616b';segment.textContent=(key==='sxAscensionPeriodisedSlot'?periodisedShort[phase.name]:short[phase.name])||phase.name;segment.setAttribute('aria-label',phase.name+' · '+(phase.start===phase.end?'Week '+phase.start:'Weeks '+phase.start+'–'+phase.end));timeline.append(segment);}
  const axis=d.querySelector('.sx-po-axis');axis.replaceChildren();for(const label of ['Week 1','Week '+data.weeks]){const span=doc.createElement('span');span.textContent=label;axis.append(span);}
  const notes=d.querySelector('.sx-po-notes');notes.replaceChildren();
  for(const phase of phases){const row=doc.createElement('div');row.className='sx-po-note';const label=doc.createElement('strong');label.textContent=(phase.start===phase.end?'W'+phase.start:'W'+phase.start+'–'+phase.end)+' · '+phase.name;const description=doc.createElement('span');description.textContent=data.notes.find(n=>n[0]===phase.name)?.[1]||'';row.append(label,description);notes.append(row);}
  d.showModal();win.SXModalViewport?.refresh();d.querySelector('.sx-po-body').scrollTop=0;d.querySelector('.sx-po-close').focus({preventScroll:true});
 }
 function attach(card){
  const slot=card?.closest('[data-training-category]'),key=slot?.id,kicker=card?.querySelector('.sx-programme-kicker');
  if(!definitions[key]||!kicker||kicker.querySelector('.sx-po-info'))return;
  const button=doc.createElement('button');button.type='button';button.className='sx-po-info';button.setAttribute('aria-label',definitions[key].name+' programme information');button.setAttribute('aria-haspopup','dialog');button.innerHTML=svg;
  // Stop at capture on the button itself, before the Periodised card click
  // bubbles into the setup action. No underlying programme action runs.
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open(key,button);});
  kicker.append(button);
 }
 win.SXProgrammeOverview=Object.freeze({attach,groups});
})(window,document);
