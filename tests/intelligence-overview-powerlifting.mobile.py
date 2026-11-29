#!/usr/bin/env python3
"""Mobile Chrome smoke test: AscensionX strength insights precede accessory analysis."""
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait

opts=Options()
opts.add_argument('--headless=new')
opts.add_argument('--no-sandbox')
opts.add_argument('--disable-dev-shm-usage')
opts.add_experimental_option('mobileEmulation',{
 'deviceMetrics':{'width':390,'height':844,'pixelRatio':3}
})
driver=webdriver.Chrome(options=opts)
run=lambda code,*args:driver.execute_script(code,*args)
wait=WebDriverWait(driver,45)
try:
 driver.get('http://127.0.0.1:8765/intelligence/index.html?tab=overview')
 wait.until(lambda _:run("""return !!window.SXDecisionPanels?.overview &&
   !!document.getElementById('sxOverviewAscensionInsights') &&
   !!document.getElementById('sxOverviewSupportingTraining');"""))
 run("""
  const cycleId='2026-11-01T09:00:00.000Z';
  const lifts=['Squats','Bench Press','Deadlift'];
  const cycle={created:cycleId,exercises:lifts,currentWeek:3,
   weeks:{Squats:3,'Bench Press':3,Deadlift:3}};
  const logs=lifts.flatMap((lift,i)=>[1,2].map(week=>({
    id:300+i*2+week,cycleId,lift,week,date:new Date().toISOString(),
    setsComplete:true,sets:[
     {label:'Top set',weight:100+i*20+week*2.5,reps:week===1?5:3,rpe:8,done:true}
    ]
  })));
  localStorage.setItem('ascensionx_strength_v1',JSON.stringify({cycle,logs}));
  localStorage.setItem('spartx_db',JSON.stringify({sessions:[{
    id:'unlinked-999',date:new Date().toISOString(),name:'Independent session',
    exercises:[{name:'Bench Press',sets:[
      {type:'Working Set',weight:999,reps:3,rpe:10,done:true}
    ]}]
  }]}));
 """)
 driver.refresh()
 wait.until(lambda _:run("return document.querySelectorAll('#sxOverviewAscensionInsights .sx-overview-lift-card').length===3"))
 assert run("return document.getElementById('overviewPage').hidden") is False
 text=run("return document.getElementById('sxOverviewAscensionInsights').textContent")
 for lift in ['Squat','Bench Press','Deadlift']:
  assert lift in text,text
 assert 'WEEK 3 OF 6' in text,text
 assert '6/15' in text,text
 assert '999' not in text,'Standalone Bench Press contaminates AscensionX insights'
 assert run("return JSON.parse(localStorage.getItem('ascensionx_strength_v1')).logs.length")==6
 assert run("""const page=document.getElementById('overviewPage');
  return page.firstElementChild.id==='sxAthleteOverview' &&
   !page.querySelector('#kpiGrid') && !page.querySelector('#sxLatestWorkoutAnalysis') &&
   !!page.querySelector('#sxAthleteBodyMap') && !!page.querySelector('#sxAthleteSignals');""")
 for width in [320,375,390,430]:
  # Mobile emulation uses the device viewport; check actual scroll geometry.
  driver.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':width,'height':844,'deviceScaleFactor':3,'mobile':True})
  assert run("""const g=document.getElementById('sxAthleteLifts'),cards=[...g.children];
    return cards[1].getBoundingClientRect().top>=cards[0].getBoundingClientRect().bottom-2 &&
    document.documentElement.scrollWidth<=document.documentElement.clientWidth+2;""")
 print('PASS compact cycle-first overview and mobile geometry',flush=True)
 run("document.querySelector('#sxAthleteLifts [data-overview-lift=\"Bench Press\"]').click()")
 wait.until(lambda _:run("return !document.getElementById('performancePage').hidden"))
 assert run("return !!document.querySelector('#sxCycleTrendHost .sx-cycle-trend')")
 assert run("return document.getElementById('performanceTitle').textContent.includes('Bench Press')")
 assert run("return !document.getElementById('sxOverviewSupportingTraining').open")
 run("document.querySelector('#sxOverviewSupportingTraining > summary').click()")
 assert run("return document.getElementById('sxOverviewSupportingTraining').open")
 assert run("return !!document.getElementById('sxSessionTrendChart') && !!document.getElementById('sxLatestWorkoutAnalysis')")
 print('PASS strength drilldown, full cycle analysis and expandable accessory history',flush=True)
 run("document.querySelector('.bottom-nav [data-tab=overview]').click()")

 # An AscensionX-only user must still see real strength evidence on the
 # Overview while the general charts may remain in demo mode.
 run("localStorage.removeItem('spartx_db')")
 driver.refresh()
 wait.until(lambda _:run("return document.querySelectorAll('#sxOverviewAscensionInsights .sx-overview-lift-card').length===3"))
 raw=run("return document.getElementById('sxOverviewAscensionInsights').textContent")
 assert 'Squat' in raw and 'Deadlift' in raw and 'Bench Press' in raw,raw
 assert 'NO ACTIVE CYCLE' not in raw,raw
 print('PASS AscensionX-only saved logs remain visible despite demo-mode general charts',flush=True)
finally:
 driver.quit()
