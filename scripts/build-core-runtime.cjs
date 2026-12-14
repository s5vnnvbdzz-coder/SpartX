'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const sources=[
  ["intelligence/muscle-library.js","SXMuscleLibrary"],
  [
    "assets/science/evidence-engine.js",
    "SXScientificEngine"
  ],
  [
    "assets/science/volume-intelligence.js",
    "SXVolumeIntelligence"
  ],
  [
    "assets/ascension/selection-quality.js",
    "SXAscensionSelection"
  ],
  [
    "assets/ascension/adaptive-set-guidance.js",
    "SXAdaptiveSetGuidance"
  ],
  [
    "assets/ascension/load-guard.js",
    "SXAscensionLoadGuard"
  ],
  [
    "assets/ascension/workout-prescription.js",
    "SXAscensionPrescription"
  ],
  [
    "assets/ascension/cycle-intelligence.js",
    "SXAscensionCycleIntelligence"
  ],
  [
    "assets/ascension/adaptive-programming.js",
    "SXAscensionAdaptive"
  ],
  [
    "AscensionX2/engine.js",
    "SX2Engine"
  ],
  [
    "assets/core/exercise-intelligence.js",
    "SXExerciseIntelligence"
  ],
  [
    "assets/core/programme-optimisation.js",
    "SXCoreOptimisation"
  ],
  [
    "assets/core/programming-engine.js",
    "SXCore"
  ],
  [
    "AscensionX2/next-engine.js",
    "SXNextEngine"
  ],
  [
    "assets/core/power-programming.js",
    "SXPowerProgramme"
  ]
];
const banner="/* CORE 0.4.0 browser runtime. Generated from authoritative source modules; do not edit. */\n";
const out=path.join(root,'assets/core/core-runtime-0.4.0.js');
const body=banner+sources.map(([p,g])=>'/* '+p+' */\nif(!window.'+g+'){\n'+fs.readFileSync(path.join(root,p),'utf8').trimEnd()+'\n}\n').join('');
// Reject malformed JavaScript before browser tests or release.
new vm.Script(body,{filename:out});
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==body)throw Error('CORE runtime drift: regenerate before release');console.log('CORE runtime matches original source files');}else fs.writeFileSync(out,body);
