/* SpartanX Intelligence v0.1 — deterministic, explainable training analysis.
   All calculations run locally. No network requests, AI API, or write access to SpartanX. */
(function (global) {
  'use strict';
  const MOVES = {
    'Bench Press': { muscle:'Chest', step:2.5, group:'upper' },
    'Squat': { muscle:'Quads', step:5, group:'lower' },
    'Deadlift': { muscle:'Posterior chain', step:5, group:'lower' },
    'Overhead Press': { muscle:'Shoulders', step:2.5, group:'upper' },
    'Barbell Row': { muscle:'Back', step:2.5, group:'upper' },
    'Pull Up': { muscle:'Back', step:0, group:'upper' },
    'Lat Pulldown': { muscle:'Back', step:2.5, group:'upper' },
    'Leg Press': { muscle:'Quads', step:5, group:'lower' },
    'Romanian Deadlift': { muscle:'Hamstrings', step:5, group:'lower' },
    'Dumbbell Curl': { muscle:'Biceps', step:2, group:'upper' },
    'Triceps Pushdown': { muscle:'Triceps', step:2.5, group:'upper' },
    'Lateral Raise': { muscle:'Shoulders', step:1, group:'upper' },
  };
  const CORE = ['Squat','Bench Press','Deadlift','Overhead Press'];
  const ALIASES = {
    'barbell bench press':'Bench Press','flat bench press':'Bench Press',
    'barbell back squat':'Squat','back squat':'Squat','squats':'Squat','back squats':'Squat',
    'paused back squat':'Pause Squat','paused squat':'Pause Squat','pause squat':'Pause Squat','high bar back squat':'Squat','low bar squat':'Squat',
    'conventional deadlift':'Deadlift','barbell deadlift':'Deadlift',
    'ohp':'Overhead Press','shoulder press':'Overhead Press',
    'barbell overhead press':'Overhead Press','bent over row':'Barbell Row',
    'barbell bent over row':'Barbell Row','pull ups':'Pull Up','pull-up':'Pull Up',
    'lat pull down':'Lat Pulldown','dumbbell lateral raise':'Lateral Raise',
    'rdl':'Romanian Deadlift'
  };
  const finite = value => Number.isFinite(Number(value));
  const safeNumber = (v, fallback=0) => finite(v) ? Number(v) : fallback;
  const clamp = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
  const canonical = value => {
    const name=String(value||'').trim();
    const lc=name.toLowerCase();
    return ALIASES[lc] || Object.keys(MOVES).find(x=>x.toLowerCase()===lc) || name;
  };
  const dayStamp = value => {
    const t = new Date(value).getTime();
    return Number.isFinite(t) ? t : NaN;
  };
  const timeDay = 86400000;
  const ago = (days, now=Date.now()) => new Date(now-days*timeDay).toISOString();
  const isWorking = set => {
    const t=String(set.type||'working').toLowerCase();
    return !/(warm|drop|failure|excluded)/.test(t) && !['w','b','x'].includes(t);
  };
  // Strength-only classification; leave existing volume and prescription logic intact.
  const strengthType=s=>String(s?.type||s?.label||'Working Set').trim();
  const designatedTop=s=>/^(?:top(?:[\s-]*set)?(?:\s*\d+)?|t)$/i.test(strengthType(s));
  const backOff=s=>/^(?:back[\s-]*(?:down|off)(?:[\s-]*set)?(?:\s*\d+)?|b)$/i.test(strengthType(s));
  const strengthWorking=s=>!/(warm|drop|failure|excluded|deload|technique|technical)/i.test(strengthType(s))&&(isWorking({...s,type:strengthType(s)})||backOff(s));
  // A saved AscensionX import is the only reliable proof of a programmed day.
  // Names/notes alone are NOT evidence that this was a prescribed lift.
  function ascensionLink(raw,name){
    if(!raw||typeof raw!=='object'||!raw.cycleId||
       !Number.isFinite(Date.parse(raw.cycleId))||
       !Number.isInteger(Number(raw.week))||Number(raw.week)<1||Number(raw.week)>6||
       !CORE.includes(name)||canonical(raw.lift)!==name||
       !Array.isArray(raw.plannedSets)||raw.plannedSets.length<1||raw.plannedSets.length>20)return null;
    const plannedSets=raw.plannedSets.map(s=>({weight:Number(s.weight),reps:Number(s.reps)}));
    if(plannedSets.some(s=>!Number.isFinite(s.weight)||s.weight<=0||s.weight>1500||
         !Number.isInteger(s.reps)||s.reps<1||s.reps>100))return null;
    const target=raw.targetRpe==null||raw.targetRpe===''?null:Number(raw.targetRpe);
    return {
      cycleId:String(raw.cycleId),week:Number(raw.week),lift:name,plannedSets,
      targetRpe:target!==null&&Number.isFinite(target)&&target>=6&&target<=10?target:null
    };
  }
  // Strict linkage for live comparisons. Never infer a programme from notes.
  function programmeLink(ex,name){
    const main=ascensionLink(ex?.ascensionLink,name);
    if(main)return {...main,role:'primary',sessionLift:main.lift,plannedCount:main.plannedSets.length};
    const extra=ex?.sxUserAddedCycle;
    if(extra?.role==='additional'&&Number.isFinite(Date.parse(extra.cycleId))&&Number.isInteger(Number(extra.week))&&Number(extra.week)>=1&&Number(extra.week)<=6)return {role:'additional',cycleId:String(extra.cycleId),week:Number(extra.week),sessionLift:canonical(extra.lift||''),plannedCount:null,plannedSets:null,targetRpe:null};
    const raw=ex?.sxStrengthSizeCompanion||ex?.sxPowerbuildingSupport;
    // Re-normalisation (bridge/import -> analyse) must preserve validated support links.
    const prior=ex?.programmeLink;
    if(!raw&&prior?.system==='adaptive-block'&&prior.mode==='powerlifting'&&typeof prior.programmeId==='string'&&prior.programmeId.length>0&&prior.programmeId.length<=120&&typeof prior.dayId==='string'&&prior.dayId.length>0&&Number.isInteger(Number(prior.week))&&Number(prior.week)>=1&&Number(prior.week)<=12&&canonical(prior.exerciseName)===canonical(name)){
      const sourceRole=prior.sourceRole||prior.role;
      if(!['primary','secondary','assistance'].includes(sourceRole)||sourceRole==='primary'&&(!CORE.includes(canonical(name))||canonical(prior.lift||prior.sessionLift)!==canonical(name)||prior.substitutedFrom))return null;
      const count=Number(prior.plannedCount??prior.plannedSets),target=Number(prior.targetRpe);
      const planned=prior.plannedWorkingSets||prior.plannedSets;
      const plannedSets=Array.isArray(planned)&&planned.length===count&&count<=20&&planned.every(p=>Number(p.weight)>0&&Number(p.weight)<=1500&&Number.isInteger(Number(p.reps))&&Number(p.reps)>0&&Number(p.reps)<=100)?planned.map(p=>({weight:Number(p.weight),reps:Number(p.reps)})):null;
      return {system:'adaptive-block',mode:'powerlifting',programmeId:prior.programmeId,cycleId:prior.programmeId,dayId:prior.dayId,week:Number(prior.week),role:sourceRole==='primary'?'primary':'support',sourceRole,exerciseName:canonical(name),lift:prior.lift||prior.sessionLift||null,sessionLift:canonical(prior.lift||prior.sessionLift||''),plannedCount:Number.isInteger(count)&&count>=1&&count<=20?count:null,plannedSets,targetRpe:target>=6&&target<=10?target:null,recovery:prior.recovery===true};
    }
    if(!raw&&prior?.role==='support' &&Number.isFinite(Date.parse(prior.cycleId))&&Number.isInteger(Number(prior.week))&&Number(prior.week)>=1&&Number(prior.week)<=6){
      return {role:'support',cycleId:String(prior.cycleId),week:Number(prior.week),sessionLift:canonical(prior.sessionLift||''),plannedCount:Number.isInteger(prior.plannedCount)&&prior.plannedCount>0&&prior.plannedCount<=20?prior.plannedCount:null,plannedSets:Array.isArray(prior.plannedSets)&&prior.plannedSets.length===prior.plannedCount&&prior.plannedSets.length<=20&&prior.plannedSets.every(p=>p&&Number.isFinite(p.weight)&&p.weight>0&&p.weight<=1500&&Number.isInteger(p.reps)&&p.reps>0&&p.reps<=100)?prior.plannedSets.map(p=>({weight:p.weight,reps:p.reps})):null,targetRpe:Number(prior.targetRpe)>=6&&Number(prior.targetRpe)<=10?Number(prior.targetRpe):null};
    }
    if(!raw||!Number.isFinite(Date.parse(raw.cycleId))||!Number.isInteger(Number(raw.week))||
      Number(raw.week)<1||Number(raw.week)>6)return null;
    const count=Number(raw.plannedSets),reps=Number(raw.prescribedReps),kg=Number(raw.prescribedKg);
    const validCount=Number.isInteger(count)&&count>0&&count<=20?count:null;
    const target=Number(raw.targetRpe);
    return {role:'support',cycleId:String(raw.cycleId),week:Number(raw.week),
      sessionLift:canonical(raw.lift||raw.sourceLift||''),plannedCount:validCount,
      targetRpe:target>=6&&target<=10?target:null,
      plannedSets:validCount&&Number.isInteger(reps)&&reps>0&&reps<=100&&kg>0&&kg<=1500?
        Array.from({length:validCount},()=>({weight:kg,reps})):null};
  }
  // A historic link can prove a lift/week even when an older logger did not
  // retain the full prescription. Keep it separate from recommendation evidence.
  function historyLink(raw,name){
    if(!raw||!CORE.includes(name)||canonical(raw.lift)!==name||
      !Number.isFinite(Date.parse(raw.cycleId))||!Number.isInteger(Number(raw.week))||
      Number(raw.week)<1||Number(raw.week)>6)return null;
    return {cycleId:String(raw.cycleId),week:Number(raw.week),lift:name};
  }
  function normalisedProgramme(ex){
    const link=ex.ascensionLink;
    if(!link){
      const block=ex.programmeLink;
      if(block?.system==='adaptive-block'&&block.role==='primary'){
        const working=ex.sets.filter(strengthWorking);
        return {...block,complete:!!block.plannedCount&&working.length>=block.plannedCount,workingSets:working};
      }
      return null;
    }
    const working=ex.sets.filter(isWorking);
    const complete=working.length===link.plannedSets.length&&
      working.every((set,i)=>set.weight>0&&set.reps>=link.plannedSets[i].reps);
    return {...link,complete,workingSets:working};
  }
  function normalizeSessions(items){
    if(!Array.isArray(items)) return [];
    return items.slice(0,5000).flatMap((s,idx)=>{
      const time=dayStamp(s.date || s.completedAt || s.timestamp);
      if(!Number.isFinite(time) || time>Date.now()+timeDay) return [];
      const exercises=Array.isArray(s.exercises)?s.exercises.slice(0,60).map(ex=>{
        const name=canonical(ex.name||ex.exerciseName);
        if(!name)return null;
        const entries=(Array.isArray(ex.sets)?ex.sets:[]).slice(0,30);
        const firstTop=entries.findIndex(s=>isWorking(s)&&!/back.?down|back.?off|^b$/i.test(strengthType(s)));
        const hasDesignatedTop=ex.hasDesignatedTop===true||entries.some(designatedTop);
        const sets=entries.flatMap((set,index)=>{
          if(set.done===false||set.completed===false)return [];
          const weight=safeNumber(set.weight,NaN),reps=safeNumber(set.reps,NaN);
          if(/^bench press static hold$/i.test(name)){
           const seconds=Number(set.durationSeconds),rpe=Number(set.rpe);
           return weight>0&&weight<=1500&&Number.isInteger(seconds)&&seconds>0&&seconds<=600?[{weight,reps:0,durationSeconds:seconds,rpe:rpe>=6&&rpe<=10?rpe:null,type:'Isometric Hold',done:true}]:[];
          }
          if(!Number.isFinite(weight)||weight<0||weight>1500||!Number.isFinite(reps)||reps<1||reps>100)return [];
          const rpe=set.rpe==null||set.rpe===''?null:safeNumber(set.rpe,NaN);
          return [{weight,reps,rpe:Number.isFinite(rpe)&&rpe>=6&&rpe<=10?rpe:null,type:strengthType(set),done:true,isTopSet:index===firstTop}];
        });
        return sets.length?{name,sets,hasDesignatedTop,ascensionLink:ascensionLink(ex.ascensionLink,name),historyLink:historyLink(ex.ascensionLink||ex.historyLink,name),programmeLink:programmeLink(ex,name),strengthRecovery:ex.strengthRecovery===true||Number(ex.ascensionLink?.week||ex.historyLink?.week)===6||ex.programmeLink?.recovery===true,sxUserAddedCycle:ex.sxUserAddedCycle||null}:null;
      }).filter(Boolean):[];
      return exercises.length?[{id:String(s.id??'import-'+idx),name:String(s.name||'Workout').slice(0,100),date:new Date(time).toISOString(),duration:clamp(safeNumber(s.duration,0),0,86400),exercises}]:[];
    }).sort((a,b)=>dayStamp(a.date)-dayStamp(b.date));
  }
  // Epley estimate: useful trend approximation, not a tested maximum.
  // Limit to work sets of 1–12 reps to reduce misleading extrapolation.
  function estimatedMax(set){
    if(!set || set.type==='Isometric Hold'||set.weight<=0 || set.reps<1 || set.reps>12)return null;
    return +(set.weight*(set.reps===1?1:1+set.reps/30)).toFixed(1);
  }
  function strengthEvidence(ex,deload=false){
    const eligible=ex.sets.filter(s=>s.done!==false&&s.completed!==false&&(strengthWorking(s)||(deload&&/^deload(?:\s+\d+)?$/i.test(strengthType(s))))&&estimatedMax(s)!=null);
    const explicit=ex.hasDesignatedTop===true||ex.sets.some(designatedTop);
    const candidates=eligible.filter(s=>explicit?designatedTop(s):!backOff(s));
    const set=candidates.length?candidates.reduce((best,s)=>s.weight>best.weight||(s.weight===best.weight&&s.reps>best.reps)?s:best):null;
    // A missing or unfinished designated top set cannot be replaced by a back-off.
    // Legacy unlabelled records retain their heaviest non-back-off working set.
    if(!set)return null;
    const workingSets=eligible.map(s=>({...s,max:estimatedMax(s)}));
    const combinedMax=workingSets.length>=2?+(workingSets.reduce((sum,s)=>sum+s.max,0)/workingSets.length).toFixed(1):null;
    return {set,max:estimatedMax(set),combinedMax,workingSets,topSource:explicit?'designated':'legacy-working'};
  }
  function makeDemoProfile(type='strength'){
    const configs={
      strength:{name:'Alex Morgan',label:'Strength Athlete',goal:{'Squat':200,'Bench Press':160,'Deadlift':230,'Overhead Press':100},base:{'Squat':124,'Bench Press':105,'Deadlift':150,'Overhead Press':67,'Barbell Row':74,'Romanian Deadlift':91,'Lat Pulldown':61},progress:1.45},
      hypertrophy:{name:'Taylor Brooks',label:'Hypertrophy Athlete',goal:{'Squat':145,'Bench Press':110,'Deadlift':180,'Overhead Press':75},base:{'Squat':88,'Bench Press':65,'Deadlift':112,'Overhead Press':42,'Barbell Row':53,'Romanian Deadlift':68,'Lat Pulldown':50},progress:0.8},
      beginner:{name:'Sam Ellis',label:'Foundation Athlete',goal:{'Squat':120,'Bench Press':90,'Deadlift':150,'Overhead Press':60},base:{'Squat':58,'Bench Press':43,'Deadlift':75,'Overhead Press':28,'Barbell Row':36,'Romanian Deadlift':46,'Lat Pulldown':36},progress:1.65}
    };
    const cfg=configs[type]||configs.strength, sessions=[];
    const weeks=14;
    const today=new Date();today.setHours(12,0,0,0);
    const dayOffsets=[0,2,4,6];
    const templates=[
      ['Bench Press','Barbell Row','Triceps Pushdown'],
      ['Squat','Romanian Deadlift','Leg Press'],
      ['Overhead Press','Lat Pulldown','Lateral Raise'],
      ['Deadlift','Bench Press','Dumbbell Curl']
    ];
    for(let w=0;w<weeks;w++){
      for(let d=0;d<4;d++){
        if((w===4&&d===3)||(w===11&&d===1))continue;
        const daysBack=(weeks-1-w)*7+(6-dayOffsets[d]);
        const date=ago(daysBack,today.getTime());
        const exercises=templates[d].map((name,j)=>{
          const base=cfg.base[name]||Math.max(12,(cfg.base['Bench Press']||65)*.43);
          const jitter=Math.sin(w*1.35+d*2.7+j)*1.7;
          const weight=Math.max(2.5,Math.round((base+w*cfg.progress*(j===0?1:0.45)+jitter)/2.5)*2.5);
          const reps=j===0?(d===3?5:6):10;
          const sets=Array.from({length:j===0?3:2},(_,k)=>({
            weight:k===2?Math.max(0,weight-2.5):weight,
            reps:Math.max(1,reps+(j===0&&k===2?-1:0)),
            rpe:clamp(Math.round((7.1+w*.055+k*.28+Math.sin(w+d+j)*.38)*2)/2,6,10),
            type:'Working Set'
          }));
          return {name,sets};
        });
        sessions.push({id:type+'-'+w+'-'+d,name:['Upper Strength','Lower Strength','Upper Volume','Pull Strength'][d],date,duration:3600+d*410,exercises});
      }
    }
    return {name:cfg.name,label:cfg.label,goals:cfg.goal,sessions:normalizeSessions(sessions),isDemo:true};
  }
  function analyse(sessions,days=90,now=Date.now(),ascensionLogs=[]){
    const valid=normalizeSessions(sessions).filter(s=>dayStamp(s.date)<=now);
    const from=days===0?-Infinity:now-days*timeDay;
    const scoped=valid.filter(s=>dayStamp(s.date)>=from);
    const last30=valid.filter(s=>dayStamp(s.date)>=now-30*timeDay);
    const last7=valid.filter(s=>dayStamp(s.date)>=now-7*timeDay);
    const volumeOf=list=>list.reduce((sum,s)=>sum+s.exercises.reduce((v,ex)=>v+ex.sets.filter(isWorking).reduce((n,x)=>n+x.weight*x.reps,0),0),0);
    const moves={},actual={},actualCovered=new Set();
    const actualWorking=s=>s.weight>0&&s.weight<=1500&&Number.isInteger(s.reps)&&s.reps>0&&s.reps<=100&&(strengthWorking(s)||/^deload(?: set)?(?:\s+\d+)?$/i.test(strengthType(s)));
    const addActual=(name,date,id,sets,source)=>{const valid=sets.filter(actualWorking);if(!valid.length)return;const set=valid.reduce((a,b)=>b.weight>a.weight?b:a);const record={date,id,set,max:set.weight,source};const list=actual[name]||=[];const old=list.findIndex(r=>r.id===id&&r.date===date);if(old<0)list.push(record);else if(list[old].max<record.max)list[old]=record;};
    const actualKey=(name,cycleId,week)=>[name,cycleId,week].join('|');
    for(const s of valid)for(const ex of s.exercises){
      if(CORE.includes(ex.name)){
        addActual(ex.name,s.date,s.id,ex.sets,'Workout history');
        if(ex.historyLink&&ex.sets.some(actualWorking))actualCovered.add(actualKey(ex.name,ex.historyLink.cycleId,ex.historyLink.week));
      }
      const recovery=ex.strengthRecovery||ex.historyLink?.week===6;
      const evidence=strengthEvidence(ex,recovery);
      if(!evidence)continue;
      (moves[ex.name] ||= []).push({
        date:s.date,...evidence,id:s.id,
        cycleId:ex.historyLink?.cycleId||(ex.programmeLink?.system==='adaptive-block'&&ex.programmeLink.role==='primary'?ex.programmeLink.cycleId:undefined),week:ex.historyLink?.week??ex.programmeLink?.week,
        programme:normalisedProgramme(ex),source:'Workout history',
        track:recovery?'deload':ex.historyLink||ex.programmeLink?.role==='primary'?'primary':
          ['support','additional'].includes(ex.programmeLink?.role)?'support':'independent'
      });
    }
    // Historical AscensionX logs are a second saved source, not extra workout
    // sessions. Only fill missing cycle/lift/week slots; a valid tracker set wins.
    const linkedKey=(name,cycleId,week)=>[name,cycleId,week].join('|');
    const covered=new Set();
    for(const name of CORE)for(const r of moves[name]||[])if(r.cycleId)covered.add(linkedKey(name,r.cycleId,r.week));
    const fallback=new Map(), actualFallback=new Map();
    for(const log of (Array.isArray(ascensionLogs)?ascensionLogs:[]).slice(-2000)){
      const name=canonical(log?.lift),cycleId=String(log?.cycleId||''),week=Number(log?.week);
      const date=dayStamp(log?.savedAt||log?.date||log?.createdAt);
      if(!CORE.includes(name)||!Number.isFinite(Date.parse(cycleId))||!Number.isInteger(week)||week<1||week>6||
        !Number.isFinite(date)||date>now||log.setsComplete!==true||!Array.isArray(log.sets))continue;
      const key=linkedKey(name,cycleId,week);
      if(!actualCovered.has(key)){
        const previous=actualFallback.get(key);
        if(!previous||date>=previous.date)actualFallback.set(key,{name,date,id:'ascension:'+String(log.id??key),sets:log.sets.filter(s=>s?.done===true&&s.completed!==false).map(s=>({...s,weight:Number(s.weight),reps:Number(s.reps)}))});
      }
      if(covered.has(key))continue;
      const sets=log.sets.filter(s=>s?.done===true&&s.completed!==false&&(strengthWorking(s)||(week===6&&/^deload(?:\s+\d+)?$/i.test(strengthType(s)))))
        .map(s=>({weight:Number(s.weight),reps:Number(s.reps),rpe:s.rpe==null?null:Number(s.rpe),type:String(s.type||s.label||'Working Set'),done:true}))
        .filter(s=>Number.isFinite(s.weight)&&s.weight>0&&s.weight<=1500&&Number.isInteger(s.reps)&&estimatedMax(s)!=null);
      const evidence=strengthEvidence({sets,hasDesignatedTop:log.sets.some(designatedTop)},week===6);
      if(!evidence)continue;
      const previous=fallback.get(key);
      if(!previous||date>=dayStamp(previous.date))fallback.set(key,{name,date:new Date(date).toISOString(),...evidence,
        id:'ascension:'+String(log.id??key),cycleId,week,programme:null,source:'AscensionX log',track:week===6?'deload':'primary'});
    }
    for(const r of actualFallback.values())addActual(r.name,new Date(r.date).toISOString(),r.id,r.sets,'AscensionX log');
    for(const r of fallback.values())(moves[r.name] ||= []).push(r);
    for(const list of Object.values(moves))list.sort((a,b)=>dayStamp(a.date)-dayStamp(b.date));
    const strength={};
    for(const name of CORE){
      const history=moves[name]||[],allRecords=history.filter(x=>dayStamp(x.date)>=from);
      // One progression point per verified cycle/lift/week. A repeated week
      // remains auditable but is not an extra week or a cherry-picked PR.
      const latestBySlot=new Map();
      for(const r of history)if(r.cycleId){
        latestBySlot.set(linkedKey(name,r.cycleId,r.week),r);
      }
      const tracks={primary:[],support:[],independent:[],deload:[]};
      for(const r of allRecords){
        if(r.cycleId&&latestBySlot.get(linkedKey(name,r.cycleId,r.week))!==r){
          r.excludedReason='Repeated week · excluded';continue;
        }
        tracks[r.track].push(r);
      }
      // Never substitute assistance/independent sessions when a programmed
      // lift has evidence outside the selected range or only a deload in range.
      const hasPrimary=history.some(r=>r.track==='primary'||r.track==='deload'&&r.cycleId)||valid.some(s=>s.exercises.some(ex=>ex.name===name&&ex.historyLink));
      const trendRecords=hasPrimary?tracks.primary:tracks.independent;
      // Keep deload evidence for the prescription-completion recommendation,
      // not for strength estimates, target progress or trend warnings.
      const records=hasPrimary?allRecords.filter(r=>!r.excludedReason&&(r.track==='primary'||r.track==='deload')&&r.programme):tracks.independent;
      const latest=trendRecords.at(-1)||null,first=trendRecords[0]||null;
      const best=trendRecords.length?Math.max(...trendRecords.map(r=>r.max)):null;
      const delta=(first&&latest&&first!==latest)?+(100*(latest.max-first.max)/first.max).toFixed(1):null;
      const cycleCoverage=[...new Set(history.filter(r=>r.cycleId).map(r=>r.cycleId))].sort((a,b)=>Date.parse(a)-Date.parse(b)).map(cycleId=>{
        const rows=[...latestBySlot.values()].filter(r=>r.cycleId===cycleId);
        const periodised=rows.some(r=>r.programme?.system==='adaptive-block');
        return {cycleId,...(periodised?{periodised:true,recoveryWeeks:rows.filter(r=>r.track==='deload').map(r=>r.week)}:{}),weeks:rows.filter(r=>periodised?r.track!=='deload':r.week!==6).map(r=>r.week).sort((a,b)=>a-b),deload:!periodised&&rows.some(r=>r.week===6)};
      });
      const combinedRecords=trendRecords.filter(r=>Number.isFinite(r.combinedMax)).map(r=>({...r,max:r.combinedMax}));
      const actualRecords=(actual[name]||[]).filter(r=>dayStamp(r.date)>=from).sort((a,b)=>dayStamp(a.date)-dayStamp(b.date));
      strength[name]={records,trendRecords,combinedRecords,actualRecords,allRecords,tracks,hasPrimary,latest,best,delta,cycleCoverage};
    }
    // Exercise-specific dashboard statistics. Workouts containing multiple sets
    // of a lift count as ONE session/day; volume is always measured in kg.
    // All metrics use the selected time range instead of mixing 30-day data
    // with a 90-day or all-time strength chart.
    const byLift={};
    for(const name of CORE){
      const activity=scoped.flatMap(session=>{
        const workSets=session.exercises
          .filter(ex=>ex.name===name)
          .flatMap(ex=>ex.sets.filter(isWorking));
        return workSets.length?[{date:session.date,sets:workSets}]:[];
      });
      byLift[name]={
        sessions:activity.length,
        activeDays:new Set(activity.map(entry=>entry.date.slice(0,10))).size,
        workingSets:activity.reduce((n,entry)=>n+entry.sets.length,0),
        volumeKg:activity.reduce((n,entry)=>n+entry.sets.reduce((total,set)=>total+set.weight*set.reps,0),0),
        trend:strength[name].delta
      };
    }
    // Muscle workload remains a seven-day view by default. The detailed
    // page can use the selected range without altering strength analysis.
    const library=global.SXMuscleLibrary;
    const exposureFor=list=>library?.exposure?.(list)||{rows:[],unknown:[],heuristic:true};
    const recentExposure=exposureFor(last7),selectedExposure=exposureFor(scoped);
    const allMuscles=new Map();
    for(const session of valid){
      for(const row of exposureFor([session]).rows)allMuscles.set(row.name,Math.max(allMuscles.get(row.name)||0,dayStamp(session.date)));
    }
    const enrich=exposure=>{
      const found=new Map(exposure.rows.map(row=>[row.name,row]));
      return [...allMuscles].map(([name,last])=>({
        ...(found.get(name)||{name,sets:0,primary:0,secondary:0,stabilising:0,exercises:{}}),
        daysSince:Math.max(0,Math.floor((now-last)/timeDay))
      })).sort((a,b)=>b.sets-a.sets||a.name.localeCompare(b.name));
    };
    const muscleRows=enrich(recentExposure),rangeMuscleRows=enrich(selectedExposure);
    const recent14=valid.filter(s=>dayStamp(s.date)>=now-14*timeDay);
    const weeks=Math.min(12,Math.max(1,Math.ceil((now-(valid.length?dayStamp(valid[0].date):now))/ (7*timeDay))));
    const weekly=Array.from({length:Math.min(weeks,8)},(_,i)=>{
      const start=now-(7*(7-i))*timeDay,end=now-(7*(6-i))*timeDay;
      const count=valid.filter(s=>dayStamp(s.date)>=start&&dayStamp(s.date)<end).length;
      return {week:i+1,count};
    });
    const weeklyByLift={};
    for(const name of CORE){
      weeklyByLift[name]=weekly.map((week,i)=>{
        const start=now-(7*(7-i))*timeDay,end=now-(7*(6-i))*timeDay;
        const count=valid.filter(s=>dayStamp(s.date)>=start&&dayStamp(s.date)<end &&
          s.exercises.some(ex=>ex.name===name&&ex.sets.some(isWorking))).length;
        return {week:week.week,count};
      });
    }
    return {
      sourceCount:valid.length, scoped, last30, last7, moves, strength, byLift, muscleRows, rangeMuscleRows, muscleExposureUnknown:recentExposure.unknown, rangeMuscleExposureUnknown:selectedExposure.unknown, weekly, weeklyByLift,
      sessions30:last30.length,sessionsRange:scoped.length,volume30:volumeOf(last30),
      volumeRange:volumeOf(scoped),last14Sessions:recent14.length,
      activeDays30:new Set(last30.map(s=>s.date.slice(0,10))).size
    };
  }
  function ascensionRecommendation(data){
    const week=data.week,working=data.workingSets,top=working[0];
    const expected=data.plannedSets.length;
    const completed=data.complete;
    const target=data.targetRpe;
    const validRpe=working.map(s=>s.rpe).filter(r=>r!=null);
    const average=validRpe.length?
      Math.round(validRpe.reduce((sum,n)=>sum+n,0)/validRpe.length*10)/10:null;
    const fmt=n=>Number(n).toLocaleString('en-GB',{maximumFractionDigits:1});
    const topText=top?'Top set '+fmt(top.weight)+' kg × '+top.reps+
      ' at '+(top.rpe==null?'unrecorded RPE':'RPE '+fmt(top.rpe)):'Top set unavailable';
    const backRpe=working.slice(1).map(s=>s.rpe).filter(x=>x!=null);
    const highestBack=backRpe.length?Math.max(...backRpe):null;
    const fatigue=highestBack!==null?
      ' Back-off effort reached RPE '+fmt(highestBack)+
      (target!==null?' against the programme target of '+fmt(target):'')+'.':'';
    const averageText=average!==null?' Average working-set RPE '+fmt(average)+'.':'';
    const limitation=' AscensionX controls the prescribed loads for each week; this is not a recommendation to increase your Training Max.';
    if(!completed){
      return {kind:'caution',title:'Review Week '+week+' before advancing',
        detail:'Only '+working.length+' of '+expected+' prescribed working sets were verified, or one or more set rep targets were missed. Review the original AscensionX prescription and workout log before continuing.'+
          limitation,
        next:null,nextLabel:'Review AscensionX Week '+week,sourceLabel:'ASCENSIONX · WEEK '+week+' · PRESCRIBED SESSION',
        programme:true,confidence:'Moderate'};
    }
    if(week===6){
      return {kind:'positive',title:'Week 6 completed — review the cycle',
        detail:'All '+expected+' prescribed working sets and reps were completed. '+topText+'.'+averageText+fatigue+
          ' Review the complete six-week trend, technique and recovery before choosing a new Training Max.',
        next:null,nextLabel:'Review full AscensionX cycle',sourceLabel:'ASCENSIONX · WEEK 6 · PRESCRIBED SESSION',
        programme:true,confidence:'Moderate'};
    }
    return {kind:'positive',title:'Proceed to Week '+(week+1),
      detail:'All '+expected+' prescribed working sets and repetitions were completed. '+topText+'.'+averageText+
        fatigue+' Monitor technique and recovery as intensity changes.'+limitation,
      next:null,nextLabel:'Follow AscensionX Week '+(week+1)+' prescription',
      sourceLabel:'ASCENSIONX · WEEK '+week+' · PRESCRIBED SESSION',
      programme:true,confidence:'Moderate'};
  }
  function recommendation(name, records){
    const latest=Array.isArray(records)?records.at(-1):null;
    // An AscensionX progression is rep-prescription driven, not a generic
    // five-rep strength-estimate rule. Handle even the first logged week.
    if(latest?.programme?.system==='adaptive-block'){
      const p=latest.programme,hard=p.targetRpe!=null&&p.workingSets.some(s=>s.rpe!=null&&s.rpe>p.targetRpe+1);
      return {kind:!p.complete||hard?'caution':'neutral',title:!p.complete?'Review incomplete Periodised exposure':hard?'Review effort against the prescribed target':'Follow CORE’s Periodised prescription',detail:'Week '+p.week+' · '+p.workingSets.length+' of '+(p.plannedCount||'unknown')+' planned working sets logged. CORE derives the next phase-specific load from saved evidence; no separate Intelligence load increase.',next:null,nextLabel:'Review Periodised programme',programme:true,confidence:'Moderate'};
    }
    if(latest?.programme)return ascensionRecommendation(latest.programme);
    if(!records||records.length<2)return {kind:'neutral',title:'More data needed',detail:'Log at least two comparable work sessions to establish a trend.',next:null,confidence:'Low'};
    const previous=records.at(-2),rpe=latest.set.rpe;
    const step=MOVES[name]?.step||2.5;
    const trend=100*(latest.max-previous.max)/Math.max(previous.max,1);
    if(rpe==null)return {kind:'neutral',title:'Hold and collect RPE',detail:'Recent session has no RPE entry. Keep the current load and record perceived effort before increasing.',next:latest.set.weight,confidence:'Low'};
    if(rpe>=9.5 && trend<-3)return {kind:'caution',title:'Consider a lighter session',detail:'Your last top set was very demanding and estimated performance declined. Consider reducing the load or taking extra recovery.',next:Math.max(0,latest.set.weight-step),confidence:'Low'};
    if(rpe>=9)return {kind:'caution',title:'Maintain the load',detail:'Your recent top set was near maximal effort (RPE '+rpe+'). Prioritise clean repetitions and recovery.',next:latest.set.weight,confidence:'Moderate'};
    if(rpe<=7.5 && latest.set.reps>=5 && trend>=-2 && step>0)return {kind:'positive',title:'Small increase may be appropriate',detail:'Your recent top set was controlled (RPE '+rpe+') and the estimated strength trend is stable or improving.',next:latest.set.weight+step,confidence:'Moderate'};
    return {kind:'neutral',title:'Repeat before progressing',detail:'Your recent performance suggests keeping the working load steady while monitoring repetitions, RPE and technique.',next:latest.set.weight,confidence:'Moderate'};
  }
  function insights(a){
    const rows=[];
    const active=CORE.filter(n=>a.strength[n].trendRecords.length>1).sort((x,y)=>(a.strength[y].delta||0)-(a.strength[x].delta||0));
    if(active.length){
      const name=active[0],change=a.strength[name].delta;
      if(change>0)rows.push({kind:'positive',title:name+' trending up',text:'Estimated top-set strength is up '+change+'% in the selected range. This is an estimate, not a verified one-rep maximum.'});
      else if(change<0)rows.push({kind:'caution',title:name+' showing a decline',text:'Estimated top-set strength is down '+Math.abs(change)+'% in this range. Review sleep, training load and exercise consistency.'});
    }
    const demanding=a.scoped.flatMap(s=>s.exercises.flatMap(ex=>ex.sets)).filter(s=>isWorking(s)&&s.rpe!=null&&s.rpe>=9).length;
    if(demanding>=6)rows.push({kind:'caution',title:'Several high-effort sets',text:demanding+' work sets were logged at RPE 9 or above in this period. Check that hard training is balanced with recovery.'});
    rows.push({kind:'neutral',title:'Consistency matters',text:a.sessions30+' completed sessions across '+a.activeDays30+' training days in the last 30 days. Consistent records make trends more useful.'});
    if(a.muscleRows.length)rows.push({kind:'neutral',title:'Muscle exposure overview',text:'Your recent set counts show training exposure, not verified muscle recovery or a recommended individual training dose.'});
    return rows.slice(0,4);
  }
  global.SXEngine=Object.freeze({CORE,MOVES,normalizeSessions,programmeLink,estimatedMax,makeDemoProfile,analyse,recommendation,insights,canonical});
})(window);