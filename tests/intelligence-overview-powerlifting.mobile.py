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
 assert run("return document.getElementById('sxIntelResume').hidden") is True
 assert run("""const url=new URL(document.getElementById('sxIntelResume').href);
  return url.hash==='#activeWorkout' && url.searchParams.get('sxReturn')==='intelligence' &&
   url.searchParams.get('sxFrom')==='activeWorkout' && url.searchParams.get('sxResume')==='1';""")
 assert text.count('2 saved top sets')==3,text
 assert run("return JSON.parse(localStorage.getItem('ascensionx_strength_v1')).logs.length")==6
 assert run("""const page=document.getElementById('overviewPage');
  return page.firstElementChild.id==='sxAthleteOverview' &&
   !page.querySelector('#kpiGrid') && !page.querySelector('#sxLatestWorkoutAnalysis') &&
   !page.querySelector('#sxAthleteBodyMap') && !!page.querySelector('#sxAthleteMuscles') &&
   !!document.querySelector('#musclesPage #sxIntelligenceBodyMap') && !!page.querySelector('#sxAthleteSignals');""")
 for width in [320,375,390,430]:
  # Mobile emulation uses the device viewport; check actual scroll geometry.
  driver.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':width,'height':844,'deviceScaleFactor':3,'mobile':True})
  assert run("""const g=document.getElementById('sxAthleteLifts'),cards=[...g.children];
    return cards[1].getBoundingClientRect().top>=cards[0].getBoundingClientRect().bottom-2 &&
    document.documentElement.scrollWidth<=document.documentElement.clientWidth+2 &&
    document.querySelector('.sx-strength-toolbar').getBoundingClientRect().bottom<=pageTop();
    function pageTop(){return document.getElementById('sxAthleteOverview').getBoundingClientRect().top+1}""")
 print('PASS compact cycle-first overview and mobile geometry',flush=True)
 run("document.querySelector('#sxAthleteLifts [data-overview-lift=\"Bench Press\"]').click()")
 wait.until(lambda _:run("return !document.getElementById('performancePage').hidden"))
 assert run("return !!document.querySelector('#sxCycleTrendHost .sx-cycle-trend')")
 assert run("return !document.getElementById('sxCycleTrendHost').closest('details').open")
 run("document.getElementById('sxCycleTrendHost').closest('details').querySelector('summary').click()")
 assert run("return document.getElementById('sxCycleTrendHost').closest('details').open")
 assert run("return document.getElementById('performanceTitle').textContent.includes('Bench Press')")
 assert run("return !document.getElementById('sxOverviewSupportingTraining').open")
 run("document.querySelector('#sxOverviewSupportingTraining > summary').click()")
 assert run("return document.getElementById('sxOverviewSupportingTraining').open")
 assert run("return !!document.getElementById('sxSessionTrendChart') && !!document.getElementById('sxLatestWorkoutAnalysis')")
 print('PASS strength drilldown, full cycle analysis and expandable accessory history',flush=True)
 run("document.querySelector('.bottom-nav [data-tab=overview]').click()")

 # An AscensionX-only user must still see real saved strength evidence.
 # Missing tracker history is not demo data.
 run("localStorage.removeItem('spartx_db')")
 driver.refresh()
 wait.until(lambda _:run("return document.querySelectorAll('#sxOverviewAscensionInsights .sx-overview-lift-card').length===3"))
 raw=run("return document.getElementById('sxOverviewAscensionInsights').textContent")
 assert 'Squat' in raw and 'Deadlift' in raw and 'Bench Press' in raw,raw
 assert 'NO ACTIVE CYCLE' not in raw,raw
 assert raw.count('2 saved top sets')==3,raw
 print('PASS AscensionX-only saved logs remain visible without duplicate or demo records',flush=True)
 # Verify the rendered chart with actual prescribed, support and independent sets.
 run("""
   const cycleId='2026-11-01T09:00:00.000Z';
   const session=(id,days,weight,reps,link)=>({id,date:new Date(Date.now()-days*86400000).toISOString(),name:id,exercises:[{name:'Bench Press',...link,sets:[{type:'Top Set',weight,reps,rpe:8,done:true},...(id.startsWith('Main')?[{type:'Back Down 1',weight:weight-10,reps:5,rpe:7,done:true}]:[])]}]});
   const main=(week,weight,reps)=>({ascensionLink:{cycleId,lift:'Bench Press',week,plannedSets:[{weight,reps}]}});
   const support={sxPowerbuildingSupport:{cycleId,week:2,day:'SAT',plannedSets:3}};
   localStorage.setItem('spartx_db',JSON.stringify({sessions:[
    session('Main 1',20,120,5,main(1,120,5)),
    session('Support 1',15,120,6,support),
    session('Main 2',10,130,3,main(2,130,3)),
    session('Support 2',8,110,6,support),
    session('Independent',5,90,8,{}),
    session('Deload',1,70,5,main(6,70,5))
   ]}));
 """)
 driver.get('http://127.0.0.1:8765/intelligence/index.html?tab=performance')
 # Two estimated top sets and six actual heaviest logged working weights.
 # The optional working-set mean is now off by default, not removed.
 wait.until(lambda _:run("""const c=document.getElementById('performanceChart');
  return c.querySelectorAll('circle[data-strength-track="primary"]').length===2 &&
   c.querySelectorAll('circle[data-strength-track="actual"]').length===6;"""))
 assert run("""const c=document.getElementById('performanceChart');
  const titles=[...c.querySelectorAll('circle[data-strength-track="actual"] title')].map(t=>t.textContent);
  return c.querySelector('path[data-strength-track="primary"]').getAttribute('stroke-dasharray')==='' &&
   c.querySelector('path[data-strength-track="actual"]').getAttribute('stroke-dasharray')==='' &&
   !document.getElementById('sxCombinedToggle').checked &&
   !c.querySelector('[data-strength-track="combined"]') &&
   !c.querySelector('[data-strength-track="support"]') &&
   !c.querySelector('[data-strength-track="deload"]') &&
   !c.querySelector('[data-strength-track="independent-context"]') &&
   c.textContent.includes('Top sets') && c.textContent.includes('Heaviest logged working set') &&
   [120,120,130,110,90,70].every((w,i)=>titles[i].includes(w+' kg × ')) &&
   titles.every(t=>!t.includes('estimated 1RM')) &&
   [...c.querySelectorAll('circle[data-strength-track="primary"] title')].some(t=>t.textContent.includes('140 kg estimated 1RM'));
 """)
 assert run("return document.getElementById('currentMax').textContent.includes('143 kg')")
 saved_actual=run("return [...document.querySelectorAll('#performanceChart circle[data-strength-track=actual] title')].map(t=>t.textContent)")
 run("document.getElementById('sxCombinedToggle').click()")
 assert run("""const c=document.getElementById('performanceChart');
  return c.querySelector('path[data-strength-track="combined"]').getAttribute('stroke-dasharray')==='6 5' &&
   c.querySelectorAll('circle[data-strength-track="combined"]').length===2 &&
   c.textContent.includes('Top + back-off sets (mean)') &&
   [...c.querySelectorAll('circle[data-strength-track="combined"] title')].some(t=>t.textContent.includes('Mean 134.2 kg'));
 """)
 run("document.getElementById('sxCombinedToggle').click()")
 assert run("return !document.querySelector('#performanceChart [data-strength-track=combined]')")
 run("document.getElementById('sxContextToggle').click()")
 assert run("""const c=document.getElementById('performanceChart');
  return c.querySelectorAll('circle[data-strength-track="support"]').length===2 &&
   !c.querySelector('path[data-strength-track="support"]') &&
   c.querySelector('circle[data-strength-track="deload"]') &&
   c.querySelector('circle[data-strength-track="independent-context"]');""")
 assert run("return document.getElementById('currentMax').textContent.includes('143 kg')")
 assert run("return [...document.querySelectorAll('#performanceChart circle[data-strength-track=actual] title')].map(t=>t.textContent)")==saved_actual
 print('PASS estimated top sets, six actual working weights, deload and independent isolation, optional mean and context',flush=True)
 # The bottom tab bar remains the navigation surface at desktop width too.
 driver.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':1280,'height':900,'deviceScaleFactor':1,'mobile':False})
 driver.get('http://127.0.0.1:8765/intelligence/index.html')
 wait.until(lambda _:run("return !document.getElementById('performancePage').hidden && document.querySelectorAll('#performanceChart circle[data-strength-track=actual]').length===6"))
 assert run("""const nav=document.querySelector('.bottom-nav'),side=document.querySelector('.sidebar');
  return getComputedStyle(nav).position==='fixed' && Math.abs(nav.getBoundingClientRect().bottom-innerHeight)<=2 &&
   getComputedStyle(side).display==='none' && document.documentElement.scrollWidth<=document.documentElement.clientWidth+2;""")
 driver.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':3,'mobile':True})
 print('PASS default Strength page and fixed desktop bottom navigation',flush=True)
 # Simulate a missing optional live-preview asset. Historical intelligence must
 # still initialize, and its source records must remain byte-for-byte intact.
 snapshot=run("return localStorage.getItem('spartx_db')")
 driver.execute_cdp_cmd('Network.enable',{})
 driver.execute_cdp_cmd('Network.setBlockedURLs',{'urls':['*/intelligence/live.js*']})
 driver.get('http://127.0.0.1:8765/intelligence/index.html?tab=performance')
 wait.until(lambda _:run("return document.getElementById('modePill').textContent.includes('CONNECTED') && document.querySelectorAll('#performanceChart circle[data-strength-track=primary]').length===2"))
 assert run("return localStorage.getItem('spartx_db')")==snapshot
 driver.execute_cdp_cmd('Network.setBlockedURLs',{'urls':['*/intelligence/app.js*']})
 driver.refresh()
 wait.until(lambda _:run("return document.getElementById('modePill').textContent.includes('LOAD ERROR')"))
 assert run("return document.querySelector('#dataBanner button').textContent==='Retry'")
 assert run("return localStorage.getItem('spartx_db')")==snapshot
 driver.execute_cdp_cmd('Network.setBlockedURLs',{'urls':[]})
 driver.refresh()
 wait.until(lambda _:run("return document.getElementById('modePill').textContent.includes('CONNECTED')"))
 print('PASS optional live asset failure, explicit startup error, retry recovery and unchanged workout records',flush=True)
 # A genuinely empty device must not show fictitious strength or repetitive empty cards.
 run("localStorage.removeItem('spartx_db');localStorage.removeItem('ascensionx_strength_v1')")
 driver.get('http://127.0.0.1:8765/intelligence/index.html?tab=overview')
 wait.until(lambda _:run("return !document.getElementById('sxIntelEmpty').hidden"))
 assert run("return document.getElementById('sxAthleteLifts').hidden && document.getElementById('sxOverviewMuscleSummary').hidden && document.getElementById('sxAthleteSignals').hidden")
 run("document.querySelector('.bottom-nav [data-tab=intelligence]').click()")
 assert run("return !document.getElementById('sxInsightsEmpty').hidden && document.getElementById('sxRecommendationsDetails').hidden")
 print('PASS empty history filters and preserved access to analysis',flush=True)
 # Use real canonical programme-linked fixtures and ensure predictive
 # output is isolated when switching between connected, demo and import.
 run("""
  const sessions=Array.from({length:9},(_,i)=>({id:'predictive-536-'+i,
    date:new Date(Date.now()-(64-i*7)*86400000).toISOString(),name:'Matched strength',
    exercises:[{name:'Bench Press',equipmentId:'fixture-barbell-536',
      programmeLink:{system:'adaptive-block',programmeId:i<5?'predictive-a':'predictive-b',
      week:i<5?i+1:i-4,dayId:'day-1',exerciseName:'Bench Press',role:'primary',
      mode:'hybrid',plannedSets:3,repsMin:5,prescribedReps:5,targetRpe:8},
      sets:Array.from({length:3},()=>({type:'Working Set',weight:100+i,reps:5,rpe:8,done:true}))}]}));
  localStorage.setItem('spartx_db',JSON.stringify({sessions}));
  localStorage.setItem('spartx_draft_v1',JSON.stringify({version:1,sessionActive:false,marker:'protected-536'}));
 """)
 driver.get('http://127.0.0.1:8765/intelligence/index.html?tab=intelligence')
 wait.until(lambda _:run("return document.getElementById('sxPredictiveStrength').textContent.includes('fixture-barbell-536')"))
 saved=run("return [localStorage.getItem('spartx_db'),localStorage.getItem('spartx_draft_v1')]")
 assert run("return !document.getElementById('sxPredictiveStrengthDetails').hidden && document.getElementById('sxPredictiveStrength').textContent.includes('historical-error band')")
 run("document.getElementById('openSource').click();document.getElementById('applyDemo').click()")
 wait.until(lambda _:run("return document.getElementById('sxPredictiveIntelligence').hidden && !document.getElementById('sxPredictiveIntelligence').textContent"))
 run("""
  document.getElementById('openSource').click();
  const data=[{id:'import-only',date:new Date(Date.now()-86400000).toISOString(),name:'Imported workout',exercises:[{name:'Bench Press',sets:[{type:'Working Set',weight:65,reps:8,rpe:8,done:true}]}]}];
  const input=document.getElementById('importInput'),transfer=new DataTransfer();
  transfer.items.add(new File([JSON.stringify(data)],'import.json',{type:'application/json'}));input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
 """)
 wait.until(lambda _:run("return document.getElementById('modePill').textContent.includes('LOCAL IMPORT')"))
 assert run("return document.getElementById('sxPredictiveIntelligence').hidden && !document.getElementById('sxPredictiveIntelligence').textContent")
 run("document.getElementById('openSource').click();document.getElementById('connectSpartanX').click();document.querySelector('.bottom-nav [data-tab=intelligence]').click()")
 wait.until(lambda _:run("return document.getElementById('sxPredictiveStrength').textContent.includes('fixture-barbell-536')"))
 assert run("return [localStorage.getItem('spartx_db'),localStorage.getItem('spartx_draft_v1')]")==saved
 print('PASS predictive connected evidence, demo/import isolation and unchanged saved history/draft',flush=True)
 # Goal source is the same linked store on both pages; only the explicit
 # selected target is saved. Demo goals must not leak into native coaching.
 run("""
  localStorage.setItem('ascensionx_strength_v1',JSON.stringify({cycle:{created:'2026-11-01T00:00:00Z',exercises:['Bench Press','Deadlift'],weeks:{'Bench Press':2,Deadlift:2}},profile:{max:{'Bench Press':140,Deadlift:215}},logs:[]}));
  localStorage.removeItem('sx_intelligence_linked_goals_v1');
 """)
 driver.get('http://127.0.0.1:8765/intelligence/index.html?tab=performance')
 wait.until(lambda _:run("return document.getElementById('sxGoalMilestonesContent')?.textContent.includes('Save this target')"))
 run("document.getElementById('goalInput').value='160';document.getElementById('goalForm').requestSubmit()")
 wait.until(lambda _:run("return document.getElementById('sxGoalMilestonesContent').textContent.includes('Current AscensionX 1RM: 140 kg')"))
 assert run("return JSON.parse(localStorage.getItem('sx_intelligence_linked_goals_v1'))['Bench Press']")==160
 assert run("return Object.keys(JSON.parse(localStorage.getItem('sx_intelligence_linked_goals_v1'))).length")==1
 assert run("return document.getElementById('sxGoalMilestonesContent').textContent.includes('NOT weights to attempt today')")
 cycle=run("return localStorage.getItem('ascensionx_strength_v1')")
 run("document.getElementById('openSource').click();document.getElementById('applyDemo').click()")
 # A legitimate demo target-capacity row may itself equal 140 kg.
 # Verify the actual current-capacity column and explicit source, not an
 # incidental number anywhere in the table.
 assert run("""const h=document.getElementById('sxGoalMilestonesContent');
  const rows=[...h.querySelectorAll('tbody tr')].slice(1);
  return h.textContent.includes('Preview only') && !h.textContent.includes('Current AscensionX 1RM:') &&
   rows.length===6 && rows.every(r=>r.cells[1].textContent==='—');""")
 assert run("return JSON.parse(localStorage.getItem('sx_intelligence_linked_goals_v1'))['Bench Press']")==160
 assert run("return localStorage.getItem('ascensionx_strength_v1')")==cycle
 assert run("return [localStorage.getItem('spartx_db'),localStorage.getItem('spartx_draft_v1')]")==saved
 print('PASS linked strength target save, current 1RM, advisory milestones and demo isolation',flush=True)
 # Shared live panel is compact, expandable, and collapses on tab navigation.
 run("""
  localStorage.setItem('spartx_draft_v1',JSON.stringify({version:1,sessionActive:true,activeWorkoutName:'Deadlift fixture',elapsed:600,work:[{name:'Deadlift',sets:[{type:'Working Set',done:true,weight:150,reps:5,rpe:8}]}]}));
 """)
 driver.get('http://127.0.0.1:8765/intelligence/index.html?tab=overview&goal=powerlifting')
 wait.until(lambda _:run("return !document.getElementById('liveSessionSection').hidden && document.getElementById('sxLiveCompactMetrics').textContent.includes('750 kg')"))
 data_before=run("return [localStorage.getItem('spartx_db'),localStorage.getItem('spartx_draft_v1'),localStorage.getItem('ascensionx_strength_v1')]")
 for width in [320,390,430,768]:
  driver.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':width,'height':844,'deviceScaleFactor':3,'mobile':True})
  for tab in ['overview','performance','muscles','intelligence']:
   run("document.querySelector('.bottom-nav [data-tab='+arguments[0]+']').click()",tab)
   assert run("""const section=document.getElementById('liveSessionSection'),d=document.getElementById('sxLiveDisclosure');
    return !section.hidden && !d.open && section.getBoundingClientRect().height<=155 &&
      document.querySelectorAll('#liveWorkoutDetails').length===1 &&
      document.getElementById('sxTrainingFocus').hidden===(arguments[0]!=='overview') &&
      document.documentElement.scrollWidth<=document.documentElement.clientWidth+2;""",tab), (width,tab)
   assert run("return !document.getElementById('sxIntelResume').hidden")
  run("document.querySelector('#sxLiveDisclosure summary').click()")
  assert run("return document.getElementById('sxLiveDisclosure').open && document.getElementById('liveExerciseSets').textContent.includes('150 kg')")
  run("document.querySelector('.bottom-nav [data-tab=overview]').click()")
  assert run("return !document.getElementById('sxLiveDisclosure').open")
 assert run("return document.getElementById('sxPredictiveStrength').closest('[data-page]').dataset.page==='performance' && document.getElementById('sxPredictiveIntelligence').closest('[data-page]').dataset.page==='intelligence'")
 run("document.querySelector('.bottom-nav [data-tab=muscles]').click()")
 assert run("return document.getElementById('sxHistoryRange').hidden")
 run("const s=document.getElementById('sxMuscleRange');s.value='selected';s.dispatchEvent(new Event('change'))")
 assert run("return !document.getElementById('sxHistoryRange').hidden")
 assert run("return [localStorage.getItem('spartx_db'),localStorage.getItem('spartx_draft_v1'),localStorage.getItem('ascensionx_strength_v1')]")==data_before
 print('PASS compact live panel across tabs, expand/collapse, range and focus ownership, forecast placement and unchanged workout records',flush=True)
finally:
 driver.quit()
