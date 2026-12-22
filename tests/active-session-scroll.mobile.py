#!/usr/bin/env python3
"""Verify the native active-workout scroll owner and stationary shared chrome."""
import os
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.common.by import By

base=os.environ.get('SX_SCROLL_TEST_BASE','http://127.0.0.1:8765/index.html')
for width,height in [(320,700),(390,844),(430,932),(768,900)]:
 opts=Options()
 for arg in ['--headless=new','--no-sandbox','--disable-dev-shm-usage']:
  opts.add_argument(arg)
 opts.add_experimental_option('mobileEmulation',{'deviceMetrics':{'width':width,'height':height,'pixelRatio':3,'mobile':True,'touch':True}})
 driver=webdriver.Chrome(options=opts)
 run=lambda code,*args:driver.execute_script(code,*args)
 wait=WebDriverWait(driver,20)
 try:
  driver.get(base)
  wait.until(lambda _:run("return typeof renderWork==='function' && !!document.getElementById('sx-active-session-scroll-boundary')"))
  run("""
    work=['Back Squat','Bench Press','Deadlift','Leg Press','Triceps Pushdown','Rear Delt Reverse Fly','Machine Chest Fly'].map(name=>({name,rest:120,notes:'',sets:Array.from({length:3},()=>({type:'Working Set',weight:'25',reps:'15',rpe:'7',done:false}))}));
    sessionActive=true;editingSessionId=null;activeCycle=null;sessionStarted=Date.now();
    switchScreen('activeWorkout',{instant:true});renderWork();
  """)
  measure="""
    sxScrollActiveWorkoutTo(1e7);
    const b=document.getElementById('finishWorkoutBottom').getBoundingClientRect();
    const d=document.getElementById('discardWorkout').getBoundingClientRect();
    const nav=document.getElementById('trackerNav').getBoundingClientRect();
    const rest=document.getElementById('floatingRestTimer'),r=rest.getBoundingClientRect();
    const running=!rest.classList.contains('hidden')&&r.height>0;
    const boundary=running?Math.min(r.top,nav.top):nav.top;
    const root=sxActiveWorkoutScrollOwner();
    return {gap:boundary-Math.max(b.bottom,d.bottom),scroll:sxActiveWorkoutScrollTop(),max:root.scrollHeight-root.clientHeight,
      owner:root.id||root.tagName,windowScroll:window.scrollY,headerTop:document.querySelector("body>header").getBoundingClientRect().top,navBottom:nav.bottom,viewport:innerHeight,navHeight:nav.height,
      visible:running,nav:nav.top,rest:r.top,button:b.bottom,footer:getComputedStyle(document.querySelector('#activeWorkout>.spartanx-page-footer')).display,
      active:document.querySelector('.screen.active').id};
  """
  def check(running):
   def settled(_):
    m=run(measure)
    return m if m['visible']==running and 8<=m['gap']<=16 and abs(m['scroll']-m['max'])<=2 else False
   try:
    m=wait.until(settled)
   except Exception:
    raise AssertionError(f'{width}px rest={running}: {run(measure)}')
   assert m['footer']=='none' and m['scroll']>0,m
   assert abs(m['headerTop'])<=2 and abs(m['navBottom']-m['viewport'])<=2,m
   if width<768:
    assert m['owner']=='activeWorkout' and abs(m['windowScroll'])<=1,m
   else:
    assert m['owner']!='activeWorkout',m
   print(f'PASS {width}px rest={running}: {m}',flush=True)
   return m
  without=check(False)
  # Use real set completion to open the rest countdown, not a mocked CSS timer.
  run("document.querySelector('#exerciseList input.done').click()")
  with_rest=check(True)
  assert with_rest['max']>without['max'],(with_rest,without)
  assert abs(with_rest['navHeight']-without['navHeight'])<=1 and abs(with_rest['nav']-without['nav'])<=1,(with_rest,without)
  # Interior scrolling is still native, even when timer is running.
  run("sxScrollActiveWorkoutTo(300)")
  wait.until(lambda _: abs(run("return sxActiveWorkoutScrollTop()")-300)<2)
  run("document.getElementById('restClose').click()")
  wait.until(lambda _:run("return document.getElementById('floatingRestTimer').classList.contains('hidden')"))
  assert abs(run("return sxActiveWorkoutScrollTop()")-300)<2,'Rest expiry/skip must not reposition an interior scroll'
  check(False)
  # No changes to the workout or completed sets from the scroll controller.
  assert run("return work.length===7&&work[0].sets[0].done===true&&work[0].sets[1].done===false")
  # Exercise titles of different lengths, with and without earned PRs.
  run("""
    const names=['Pause Squat','45° Back Extension','Leg Extension','Cable Crunch'];
    db.sessions=[{id:999,date:'2026-01-01',exercises:names.slice(0,2).map(name=>({name,sets:[{type:'Working Set',weight:10,reps:10,done:true}]}))}];
    work=names.map((name,i)=>({name,rest:120,notes:'',sets:[{type:'Working Set',weight:'25',reps:'10',rpe:'8',done:i!==3}]}));
    sxScrollActiveWorkoutTo(0);renderWork();
  """)
  geometry=run("""
    return [...document.querySelectorAll('#exerciseList>.exercise-card>.exercise-title-row')].map(h=>{
      const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height,width:r.width}};
      return {header:rect(h),title:rect(h.querySelector('.exercise-title')),pr:rect(h.querySelector('.sx-live-pr-button')),
        menu:rect(h.querySelector('.sx-exercise-menu-trigger')),toggle:rect(h.querySelector('.sx-completed-exercise-toggle'))};
    });
  """)
  assert len(geometry)==4 and geometry[0]['pr'] and geometry[1]['pr'] and geometry[2]['pr'] is None,geometry
  for g in geometry:
   controls=[g[k] for k in ['pr','menu','toggle'] if g[k]]
   for c in controls:
    assert abs(c['height']-g['menu']['height'])<=1 and abs((c['top']+c['bottom'])/2-(g['menu']['top']+g['menu']['bottom'])/2)<=1,(width,g)
   assert g['title']['right']<=controls[0]['left']+1 and abs(controls[-1]['right']-g['header']['right'])<=1,(width,g)
   for a,b in zip(controls,controls[1:]):
    assert 0<=b['left']-a['right']<=8,(width,g)
  assert abs(geometry[0]['pr']['left']-geometry[1]['pr']['left'])<=1,(width,geometry)
  assert abs(geometry[0]['menu']['left']-geometry[2]['menu']['left'])<=1,(width,geometry)
  print(f'PASS {width}px uniform PR, menu and completion control geometry',flush=True)
  if width==390:
   # Simulate iOS suspending/evicting the document: the final snapshot was
   # taken ten minutes earlier, then a real reload restores it at wall time.
   run("""
     const realNow=Date.now.bind(Date);
     const savedAt=realNow()-600000;
     Date.now=()=>savedAt;
     sessionStarted=savedAt-120000;sessionPausedAt=null;
     saveDraft();
   """)
   driver.refresh()
   wait.until(lambda _:run("return typeof currentWorkoutElapsed==='function' && sessionActive"))
   elapsed=run("return currentWorkoutElapsed()")
   assert 720<=elapsed<750,elapsed
   assert run("return document.getElementById('sessionClock').textContent.startsWith('00:12:')"),elapsed
   # Explicit pause is not background time. It survives another real reload.
   run("""
     const realNow=Date.now.bind(Date);
     const savedAt=realNow()-600000;
     Date.now=()=>savedAt;
     sessionStarted=savedAt-120000;sessionPausedAt=savedAt;
     saveDraft();
   """)
   driver.refresh()
   wait.until(lambda _:run("return typeof currentWorkoutElapsed==='function' && sessionActive"))
   assert run("return sessionPausedAt!==null&&currentWorkoutElapsed()===120")
   run("document.getElementById('sessionPauseButton').click()")
   assert run("return sessionPausedAt===null&&currentWorkoutElapsed()>=120&&currentWorkoutElapsed()<125")
   print('PASS wall-clock workout duration across document reload and explicit pause',flush=True)
 finally:
  driver.quit()
