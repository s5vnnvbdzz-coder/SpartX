// Coverage gate for new exercise-library entries.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const I=require(path.join(root,'assets/core/exercise-intelligence.js'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const declaration=html.match(/const exerciseNames=\[[\s\S]*?\]\n/);
assert.ok(declaration,'Exercise library declaration');
const names=new Function('window',declaration[0]+';return exerciseNames')({SXExerciseIntelligence:I});
const cardio=new Set(['StairMaster (Floors)','StairMaster (Steps)','Treadmill','Rowing Machine','Bike','Recumbent Bike','Cross Trainer','SkiErg']);
const resistance=names.filter(n=>!cardio.has(n));
assert.equal(new Set(resistance).size,resistance.length,'Unique library entries');
assert.deepEqual(I.coverage(resistance).missing,[],'Every resistance exercise needs an intelligence profile');
for(const n of resistance){
 const p=I.get(n);
 assert.ok(p.primary.length&&p.jointActions.length&&p.pattern&&p.equipment);
 assert.ok(p.evidence.every(id=>I.EVIDENCE[id]));
 for(const v of Object.values(p.fatigue))assert.ok(Number.isInteger(v)&&v>=1&&v<=5);
}
assert.ok(I.relationship('Deadlift','Barbell Row').axialOverlap);
assert.ok(I.relationship('Deadlift','Seated Leg Curl').complementary);
assert.equal(I.relationship('Deadlift','Seated Leg Curl').review,false);
assert.equal(I.get('unknown custom exercise'),null);
assert.throws(()=>I.register({name:'Incomplete exercise'}));
assert.equal(I.isBand('Band External Rotation'),true);
assert.equal(I.isBand('Bench Press'),false);
const audit=I.audit([{name:'Deadlift day',exercises:[{name:'Deadlift',sets:3},{name:'Barbell Row',sets:3},{name:'Seated Leg Curl',sets:3}]}]);
assert.ok(audit.issues.some(i=>i.code==='axial-overlap'));
assert.ok(!audit.issues.some(i=>i.exercises?.includes('Seated Leg Curl')));
console.log('Exercise intelligence coverage:',resistance.length,'resistance exercises; relationship checks passed.');
