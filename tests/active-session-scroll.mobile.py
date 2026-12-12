#!/usr/bin/env python3
"""Verify actual native document scroll stops just above the visible fixed chrome."""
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
 opts.add_experimental_option('mobileEmulation',{'deviceMetrics':{'width':width,'height':height,'pixelRatio':3}})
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
    window.scrollTo(0,1e7);
    const b=document.getElementById('finishWorkoutBottom').getBoundingClientRect();
    const d=document.getElementById('discardWorkout').getBoundingClientRect();
    const nav=document.getElementById('trackerNav').getBoundingClientRect();
    const rest=document.getElementById('floatingRestTimer'),r=rest.getBoundingClientRect();
    const running=!rest.classList.contains('hidden')&&r.height>0;
    const boundary=running?Math.min(r.top,nav.top):nav.top;
    const root=document.scrollingElement;
    return {gap:boundary-Math.max(b.bottom,d.bottom),scroll:window.scrollY,max:root.scrollHeight-root.clientHeight,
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
   print(f'PASS {width}px rest={running}: {m}',flush=True)
   return m
  without=check(False)
  # Use real set completion to open the rest countdown, not a mocked CSS timer.
  run("document.querySelector('#exerciseList input.done').click()")
  with_rest=check(True)
  assert with_rest['max']>without['max'],(with_rest,without)
  # Interior scrolling is still native, even when timer is running.
  run("window.scrollTo(0,300)")
  wait.until(lambda _: abs(run("return window.scrollY")-300)<2)
  run("document.getElementById('restClose').click()")
  wait.until(lambda _:run("return document.getElementById('floatingRestTimer').classList.contains('hidden')"))
  assert abs(run("return window.scrollY")-300)<2,'Rest expiry/skip must not reposition an interior scroll'
  check(False)
  # No changes to the workout or completed sets from the scroll controller.
  assert run("return work.length===7&&work[0].sets[0].done===true&&work[0].sets[1].done===false")
 finally:
  driver.quit()
