#!/usr/bin/env python3
"""Mobile logger regression: actual RPE sheet, set completion and next-week load."""
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait

opts=Options()
opts.add_argument('--headless=new')
opts.add_argument('--no-sandbox')
opts.add_argument('--disable-dev-shm-usage')
opts.add_experimental_option('mobileEmulation',{'deviceMetrics':{'width':390,'height':844,'pixelRatio':3}})
driver=webdriver.Chrome(options=opts)
run=lambda code,*args:driver.execute_script(code,*args)
wait=WebDriverWait(driver,45)
try:
 driver.get('http://127.0.0.1:8765/index.html')
 wait.until(lambda _:run("return typeof renderWork==='function' && !!window.SXAscensionAdaptive && !!window.SXAdaptiveSetGuidance && !!document.getElementById('exerciseList')"))
 run("""
   localStorage.removeItem('sx_ascension_equipment_v1');
   work=[{name:'Leg Press',rest:120,notes:'AscensionX Adaptive Programming · Back Squat · Week 2 · 3 × 8–10 reps · Target RPE 8',
     sets:Array.from({length:3},()=>({type:'Working Set',weight:'190',reps:'10',rpe:'',done:false}))}];
   sessionActive=true; editingSessionId=null; activeCycle=null;
   switchScreen('activeWorkout',{instant:true});renderWork();
 """)
 def complete(index,rpe):
  run("document.querySelectorAll('#exerciseList .set-rpe-trigger')[arguments[0]].click()",index)
  run("const slider=document.getElementById('rpeSheetSlider');slider.value=String(arguments[0]);slider.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('applyRpeSheet').click()",rpe)
  run("document.querySelectorAll('#exerciseList input.done')[arguments[0]].click()",index)
 def weights():
  return run("return work[0].sets.map(s=>Number(s.weight))")
 def displayed():
  return run("return [...document.querySelectorAll('#exerciseList .set-row')].map(r=>parseFloat(r.querySelector('.set-number-pad-trigger').textContent))")
 complete(0,7.5)
 assert weights()==[190,195,195],weights()
 assert displayed()==[190,195,195],displayed()
 complete(1,7.5)
 assert weights()==[190,195,200],weights()
 assert displayed()==[190,195,200],displayed()
 complete(2,8)
 assert run("return document.querySelector('#exerciseList .exercise-card').classList.contains('sx-exercise-collapsed')")
 assert run("""
   const memory={getItem:k=>k==='spartx_db'?JSON.stringify({sessions:[{date:'2026-12-08T19:30:00Z',exercises:work}]}):null};
   return window.SXAscensionAdaptive.recommend({name:'Leg Press',sets:3,min:8,max:10,targetRpe:8},'2026-12-01T00:00:00Z',3,memory).suggestedKg
 """)==200
 # Verify a greater RPE margin earns two 5 kg increments, not one.
 run("""
   work=[{name:'Leg Press',rest:120,notes:'AscensionX Adaptive Programming · Back Squat · Week 2 · 3 × 8–10 reps · Target RPE 8',
     sets:Array.from({length:3},()=>({type:'Working Set',weight:'190',reps:'10',rpe:'',done:false}))}];
   renderWork();
 """)
 complete(0,7)
 assert weights()==[190,200,200],weights()
 assert displayed()==[190,200,200],displayed()
 print('PASS: actual mobile RPE sheet, effort-scaled load updates, collapse and next-week carryover',flush=True)
 # Training Hub presentation only: simulate active programme labels as the
 # controller sees them, and verify repeated weeks are removed on refresh.
 run("""
   switchScreen('workout',{instant:true});
   const slot=document.createElement('div');
   slot.id='sxHubRegressionFixture';slot.dataset.trainingCategory='powerlifting';
   slot.innerHTML='<section class="card sx-programme-card"><p class="sx-programme-meta">Week 1 of 6</p><div class="sx-programme-footer"><span class="sx-programme-next">Next: Secondary Squat &amp; Bench - Week 1</span><button class="sx-programme-continue">Continue</button></div></section>';
   document.getElementById('sxProgrammeStack').append(slot);
 """)
 wait.until(lambda _:run("return document.querySelector('#sxHubRegressionFixture .sx-programme-next').textContent")=='Next: Secondary Squat & Bench')
 assert run("return document.querySelector('#sxHubRegressionFixture .sx-programme-meta').textContent")=='Week 1 of 6'
 assert run("""
   const s=getComputedStyle(document.querySelector('#sxHubRegressionFixture .sx-programme-card'));
   return [s.borderTopStyle,s.borderRightStyle,s.borderBottomStyle,s.borderLeftStyle].every(v=>v==='solid')&&s.borderTopLeftRadius==='12px'&&s.boxShadow==='none'&&s.overflow==='visible';
 """),'Hub cards need a continuous rounded border and unclipped options'
 run("document.querySelector('#sxHubRegressionFixture .sx-programme-next').textContent='Next: Secondary Squat & Bench - Week 2'")
 wait.until(lambda _:run("return document.querySelector('#sxHubRegressionFixture .sx-programme-next').textContent")=='Next: Secondary Squat & Bench - Week 2')
 run("document.getElementById('sxHubRegressionFixture').remove()")
 print('PASS: mobile Training Hub card border and redundant week labels',flush=True)
 # Actual View Cycle route with the athlete's selected SBD lifts.
 run("""
   const id='2026-12-01T00:00:00Z',lifts=['Back Squat','Bench Press','Deadlift'];
   localStorage.setItem('ascensionx_strength_v1',JSON.stringify({
    profile:{max:{'Back Squat':185,'Bench Press':160,'Deadlift':215,'Overhead Press':105},tmPct:95,rounding:2.5,unit:'kg'},
    cycle:{created:id,currentWeek:1,exercises:lifts,weeks:Object.fromEntries(lifts.map(l=>[l,1])),accessories:{},trainingMaxes:{'Back Squat':175,'Bench Press':155,'Deadlift':202.5}},
    logs:[],metrics:[],draft:null,theme:'dark',prestige:{level:0,xpOffset:0}
   }));
   localStorage.setItem('sx_ascension_adaptive_v1',JSON.stringify({[id]:{enabled:true,focus:'strength',days:4}}));
 """)
 driver.get('http://127.0.0.1:8765/AscensionX/?sxIntegrated=1&from=workout&mode=view')
 wait.until(lambda _:run("return !!window.SXAscensionAdaptive && !!document.querySelector('#cycleLift option[value=\"support:3\"]')"))
 def choices():
  return run("return [...document.getElementById('cycleLift').options].map(o=>o.value)")
 def choose(value):
  run("const s=document.getElementById('cycleLift');s.value=arguments[0];s.dispatchEvent(new Event('change',{bubbles:true}))",value)
 sbd=['Back Squat','Bench Press','Deadlift']
 assert choices()==sbd+['support:3'],choices()
 before=run("return [localStorage.getItem('ascensionx_strength_v1'),localStorage.getItem('sx_ascension_adaptive_v1'),localStorage.getItem('spartx_db')]")
 choose('support:3')
 assert run("return document.querySelectorAll('[data-support-week]').length")==6
 assert run("return document.querySelector('[data-support-week=\"1\"] .sx-cycle-support-prescription').textContent.includes('RPE')")
 assert run("return document.querySelector('[data-support-week=\"6\"]').textContent.includes('No support session prescribed')")
 assert run("return [localStorage.getItem('ascensionx_strength_v1'),localStorage.getItem('sx_ascension_adaptive_v1'),localStorage.getItem('spartx_db')]")==before
 run("const c=window.SXAscensionAdaptive.activeCycle();window.SXAscensionAdaptive.save({days:5});renderCycleLoads()")
 assert choices()==sbd+['support:3','support:4'],choices()
 choose('support:4')
 assert run("return document.querySelectorAll('[data-support-week]').length")==6
 assert run("return document.querySelector('.sx-cycle-support-roadmap h3').textContent.includes('Day 5')")
 choose('Bench Press')
 assert run("return document.querySelector('#cycleLoads table').textContent.includes('Main load')")
 run("window.SXAscensionAdaptive.save({days:3});renderCycleLoads()")
 assert choices()==sbd,choices()
 run("state.cycle.exercises.push('Overhead Press');persist(false);window.SXAscensionAdaptive.save({days:5});renderCycleLoads()")
 assert choices()==sbd+['Overhead Press','support:4'],choices()
 print('PASS: View Cycle follows selected lifts and actual 3/4/5-day plans, six-week support roadmaps and read-only selection',flush=True)
 # Return to the actual SpartanX logger with a reviewed SBD cycle.
 run("""
   state.cycle.exercises=['Back Squat','Bench Press','Deadlift'];
   state.cycle.optimisation={stickingPoints:{'Back Squat':['hips-first'],'Bench Press':['off-chest'],'Deadlift':['off-floor']},recovery:'normal'};
   persist(false);window.SXAscensionAdaptive.save({enabled:true,days:4,focus:'strength'});
   localStorage.removeItem('spartx_draft_v1');
 """)
 driver.get('http://127.0.0.1:8765/index.html#workout')
 wait.until(lambda _:run("return !!window.SXAscensionAdaptive && typeof window.SpartanXStartAscensionAdaptiveSupportSession==='function'"))
 result=run("""
   const A=window.SXAscensionAdaptive,c=A.activeCycle(),p=A.selectableSupportDay();
   const dl=A.plan('Deadlift',1),next=A.plan('Deadlift',2),ok=window.SpartanXStartAscensionAdaptiveSupportSession({cycleId:c.id,week:p.week,day:p.day,name:p.title,allowEarly:true});
   return {ok,primary:dl.map(e=>e.name),next:next.map(e=>e.name),work:work.map(e=>({name:e.name,link:e.sxPowerbuildingSupport,sets:e.sets}))};
 """)
 assert result['ok'],result
 assert result['primary']==['Romanian Deadlift','Lat Pulldown','Seated Leg Curl'],result
 assert 'Paused Deadlift' in result['next'] and 'Romanian Deadlift' not in result['next'] and 'Seated Leg Curl' in result['next'],result
 pull=next(e for e in result['work'] if e['name']=='Pause Squat')
 assert pull['link']['coordinatedSecondary'] and pull['link']['weakPointTechnique'] and pull['link']['targetRpe']==6
 assert len(pull['sets'])<=3 and all(not s['done'] for s in pull['sets'])
 assert any(e['name']=='Close-Grip Bench Press' for e in result['work'])
 assert not any(e['name']=='Paused Deadlift' for e in result['work'])
 print('PASS: actual coordinated support logger import, protected fixed RDL and no third primary hinge',flush=True)
finally:
 driver.quit()
