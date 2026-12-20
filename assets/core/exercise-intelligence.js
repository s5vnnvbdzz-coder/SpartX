/* CORE Exercise Intelligence v0.5 foundation. Anatomy and training
 * relationships are curated classifications; numerical scores are ordinal
 * coaching heuristics, NOT measured fatigue, safety or hypertrophy outcomes. */
(function(root){
'use strict';
const VERSION='0.5.0-exercise';
const EVIDENCE=Object.freeze({
 acsm:{type:'overview of reviews',url:'https://pubmed.ncbi.nlm.nih.gov/41843416/',scope:'General resistance training programming and elastic resistance; not exercise-specific scores.'},
 elastic:{type:'systematic review',url:'https://pubmed.ncbi.nlm.nih.gov/30815258/',scope:'Elastic versus conventional resistance strength outcomes.'},
 cuff:{type:'clinical exercise reference',url:'https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-and-shoulder-conditioning-program/',scope:'Shoulder internal and external rotation anatomy and conditioning; not a diagnosis or rehabilitation prescription.'},
 rows:{type:'biomechanical study',url:'https://pubmed.ncbi.nlm.nih.gov/19197209/',scope:'Lumbar loading differences among the row variations tested.'},
 curls:{type:'longitudinal study',url:'https://pubmed.ncbi.nlm.nih.gov/33009197/',scope:'Seated versus prone leg curls, not universal exercise superiority.'},
 length:{type:'review',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12951042/',scope:'Muscle length and exercise selection including knee flexion and elbow extension.'},
 rp:{type:'coaching guidance',url:'https://help.rpstrength.com/hc/en-us/articles/43549578923415-Exercise-Order',scope:'Exercise order by priority and stimulus-to-fatigue ratio.'},
 nippard:{type:'coaching guidance',url:'https://jeffnippard.com/blogs/news/how-to-get-your-gains-back-after-a-training-break',scope:'Exercise selection and fatigue trade-offs in return-to-training context.'},
 wolf:{type:'coaching guidance',url:'https://wolfcoaching.com/articles/best-exercises',scope:'Individual exercise suitability for hypertrophy.'},
 teo:{type:'coaching guidance',url:'https://ganbarumethod.com/blogs/hybrid-bodybuilding/strength-training-with-mobility',scope:'Integrating warm-ups, movement selection and mobility with resistance training.'}
});
const BAND=['Band Pull-Apart','Band External Rotation','Band Internal Rotation','Band Face Pull','Band Lateral Raise','Band Lateral Walk','Band Pallof Press','Band Row','Band Chest Press','Band Biceps Curl','Band Triceps Pushdown','Band Good Morning','Band Glute Bridge','Band Squat'];
const normal=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const registry=new Map();
const families=new Map();
const split=s=>s?s.split('|'):[];
// Each family: pattern, primary, secondary, joint actions, local/systemic/axial/stability
// scores 1–5, specificity by lift, target hypertrophy suitability, equipment, evidence.
function add(names,pattern,primary,secondary,joints,scores,specificity,hypertrophy,equipment,refs=[],notes='',trainingRole=null){
 const family={pattern,primary:split(primary),secondary:split(secondary),jointActions:split(joints),fatigue:{local:scores[0],systemic:scores[1],axial:scores[2],stabilisation:scores[3]},specificity:{squat:specificity[0],bench:specificity[1],deadlift:specificity[2],overheadPress:specificity[3]},hypertrophySuitability:hypertrophy,equipment,evidence:['acsm',...refs],notes,...(trainingRole?{trainingRole}:{}),confidence:{anatomy:'curated anatomical classification',ratings:'provisional heuristic'}};
 for(const name of split(names)){const key=normal(name);if(registry.has(key))throw Error('Duplicate profile '+name);registry.set(key,Object.freeze({...family,name}));}
 families.set(pattern,family);
}
add('Back Squat|Pause Squat|Tempo Squat|Box Squat|Safety Bar Squat','squat','Quadriceps|Gluteus maximus|Adductor magnus','Spinal erectors|Abdominal stabilisers','Knee extension|Hip extension|Ankle plantarflexion', [5,5,5,5],[5,0,2,0],4,'barbell',[],'Direct knee-flexion work is still needed; variations differ in specificity.');
add('Front Squat','squat','Quadriceps|Gluteus maximus','Upper back|Spinal erectors|Core','Knee extension|Hip extension|Ankle plantarflexion',[5,4,4,5],[3,0,2,0],4,'barbell');
add('Goblet Squat','squat','Quadriceps|Gluteus maximus','Core|Upper back','Knee extension|Hip extension|Ankle plantarflexion',[4,3,2,3],[2,0,1,0],4,'dumbbell');
add('Smith Machine Squat|Hack Squat','squat','Quadriceps|Gluteus maximus','Adductors','Knee extension|Hip extension|Ankle plantarflexion',[5,3,3,2],[2,0,1,0],5,'machine',[],'External support reduces balance demands; spinal compression is not zero.');
add('Leg Press|Single-Leg Leg Press','squat','Quadriceps|Gluteus maximus','Adductors','Knee extension|Hip extension',[5,3,1,1],[2,0,1,0],5,'machine');
add('Leg Extension|Single-Leg Leg Extension','knee-extension','Quadriceps','','Knee extension',[4,1,1,1],[1,0,0,0],5,'machine');
add('Bulgarian Split Squat|Reverse Lunge|Walking Lunge|Step-Up','single-leg','Quadriceps|Gluteus maximus','Adductors|Gluteus medius|Core','Knee extension|Hip extension|Hip stabilisation',[4,3,2,4],[2,0,1,0],5,'variable');
add('Single-Leg Romanian Deadlift','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Gluteus medius|Grip','Hip extension|Trunk stabilisation',[4,3,2,5],[1,0,3,0],4,'variable');
add('Romanian Deadlift|Stiff-Leg Deadlift','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Grip|Upper back','Hip extension|Trunk stabilisation',[5,4,4,4],[2,0,4,0],5,'barbell', ['length'],'Hip-extension stimulus does not replace knee flexion.');
add('45° Back Extension','hinge','Gluteus maximus|Spinal erectors','Hamstrings','Hip extension|Trunk extension or stabilisation',[4,2,2,2],[1,0,2,0],4,'bodyweight or loaded');
add('Deadlift|Conventional Deadlift|Paused Deadlift|Tempo Deadlift|Deficit Deadlift','deadlift','Gluteus maximus|Hamstrings|Quadriceps','Spinal erectors|Grip|Trapezius|Core','Hip extension|Knee extension|Trunk stabilisation',[5,5,5,5],[2,0,5,0],3,'barbell');
add('Sumo Deadlift','deadlift','Gluteus maximus|Adductor magnus|Quadriceps','Hamstrings|Spinal erectors|Grip|Core','Hip extension|Knee extension|Trunk stabilisation',[5,5,4,4],[2,0,5,0],3,'barbell');
add('Trap Bar Deadlift','deadlift','Quadriceps|Gluteus maximus','Hamstrings|Spinal erectors|Grip|Core','Hip extension|Knee extension|Trunk stabilisation',[5,4,4,4],[3,0,3,0],4,'trap bar');
add('Hip Thrust|Single-Leg Hip Thrust|Glute Bridge','hip-extension','Gluteus maximus','Hamstrings|Core','Hip extension',[4,2,1,2],[1,0,2,0],5,'variable');
add('Machine Hip Abduction','hip-abduction','Gluteus medius|Gluteus minimus|Tensor fasciae latae','','Hip abduction',[3,1,1,1],[0,0,0,0],4,'machine',[],'Curated anatomical roles; seated machine, local assistance.');
add('Machine Hip Adduction','hip-adduction','Adductor magnus|Adductor longus|Adductor brevis|Gracilis|Pectineus','','Hip adduction',[3,1,1,1],[0,0,0,0],4,'machine',[],'Curated anatomical roles; seated machine, local assistance.');
add('Cable Kickback','hip-extension','Gluteus maximus','Core|Hamstrings','Hip extension',[3,1,1,2],[0,0,1,0],4,'cable');
add('Lying Leg Curl|Single-Leg Curl','knee-flexion','Hamstrings','Gastrocnemius','Knee flexion',[4,1,1,1],[1,0,1,0],5,'machine',['curls']);
add('Seated Leg Curl','knee-flexion','Hamstrings','Gastrocnemius','Knee flexion',[4,1,1,1],[1,0,1,0],5,'machine',['curls','length'],'Hip flexion lengthens the biarticular hamstrings; longer-length benefits are exercise-specific.');
add('Standing Calf Raise','calf','Gastrocnemius|Soleus','','Ankle plantarflexion',[4,1,2,2],[0,0,0,0],5,'variable');
add('Seated Calf Raise','calf','Soleus','Gastrocnemius','Ankle plantarflexion',[4,1,1,1],[0,0,0,0],4,'machine');
add('Bench Press|Paused Bench Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Scapular stabilisers','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,5,0,2],4,'barbell');
add('Bench Press Static Hold','press-isometric','Triceps|Anterior deltoid','Pectoralis major|Upper back','Elbow and shoulder isometric stabilisation',[3,3,1,4],[0,3,0,1],1,'barbell',[],'Timed hold, not a dynamic bench press repetition or 1RM.');
add('Close-Grip Bench Press','horizontal-press','Triceps|Pectoralis major','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,4,0,2],4,'barbell');
add('Incline Barbell Bench Press','incline-press','Clavicular pectoralis major|Anterior deltoid|Triceps','Scapular stabilisers','Shoulder flexion and horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,3],5,'barbell');
add('Decline Bench Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,1],4,'barbell');
add('Dumbbell Chest Press|Flat Dumbbell Press|Decline Dumbbell Press|Single-Arm Dumbbell Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Scapular stabilisers','Shoulder horizontal adduction|Elbow extension',[4,3,1,4],[0,3,0,1],5,'dumbbell');
add('Incline Dumbbell Chest Press|Incline Dumbbell Press','incline-press','Clavicular pectoralis major|Anterior deltoid|Triceps','Scapular stabilisers','Shoulder flexion and horizontal adduction|Elbow extension',[4,3,1,3],[0,3,0,2],5,'dumbbell');
add('Machine Chest Press|Single-Arm Machine Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[4,2,1,1],[0,2,0,1],5,'machine');
add('Push-Up|Close-Grip Push-Up','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Serratus anterior|Core','Shoulder horizontal adduction|Elbow extension',[3,2,1,3],[0,2,0,1],4,'bodyweight');
add('Weighted Dip|Bench Dip','dip','Triceps|Pectoralis major','Anterior deltoid','Shoulder extension and flexion|Elbow extension',[4,3,1,3],[0,2,0,1],4,'bodyweight or loaded',[],'Shoulder extension tolerance varies; do not force uncomfortable depth.');
add('Chest Fly|Dumbbell Fly|Incline Dumbbell Fly','chest-fly','Pectoralis major','Anterior deltoid','Shoulder horizontal adduction',[4,1,1,3],[0,1,0,0],4,'variable');
add('Machine Chest Fly','chest-fly','Pectoralis major','Anterior deltoid','Shoulder horizontal adduction',[4,1,1,1],[0,1,0,0],5,'machine');
add('Cable Crossover|Single-Arm Cable Fly','chest-fly','Pectoralis major','Anterior deltoid|Core','Shoulder horizontal adduction',[4,1,1,2],[0,1,0,0],5,'cable');
add('Overhead Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius|Core','Shoulder elevation|Elbow extension',[4,3,3,4],[0,2,0,5],4,'barbell');
add('Seated Barbell Shoulder Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius','Shoulder elevation|Elbow extension',[4,3,2,3],[0,2,0,4],4,'barbell');
add('Seated Dumbbell Shoulder Press|Single-Arm Dumbbell Shoulder Press|Arnold Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius','Shoulder elevation|Elbow extension',[4,3,2,3],[0,2,0,3],5,'dumbbell');
add('Smith Machine Shoulder Press|Machine Shoulder Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid','Shoulder elevation|Elbow extension',[4,2,1,1],[0,2,0,2],5,'machine');
add('Iso-Lateral Shoulder Press','vertical-press','Anterior deltoid|Triceps','Lateral deltoid|Trapezius','Shoulder elevation|Elbow extension',[4,2,1,1],[0,2,0,2],5,'machine',[],'Independent plate-loaded arms; log combined added plates for bilateral sets and keep separate progression history.');
add('Lateral Raise|Dumbbell Lateral Raise|Single-Arm Dumbbell Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,2],[0,0,0,1],5,'dumbbell');
add('Cable Lateral Raise|Single-Arm Cable Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,2],[0,0,0,1],5,'cable');
add('Machine Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[4,1,1,1],[0,0,0,1],5,'machine');
add('Rear Delt Fly','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,2,2],[0,1,0,0],4,'variable');
add('Cable Rear Delt Fly|Single-Arm Cable Rear Delt Fly','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,1,2],[0,1,0,0],5,'cable');
add('Iso Rear Delt Fly|Rear Delt Reverse Fly|Reverse Pec Deck','rear-delt','Posterior deltoid','Rhomboids|Middle trapezius','Shoulder horizontal abduction|Scapular retraction',[4,1,1,1],[0,1,0,0],5,'machine');
add('Face Pull','face-pull','Posterior deltoid|Middle trapezius|Rhomboids','External rotators|Biceps','Shoulder horizontal abduction|Scapular retraction|External rotation',[3,1,1,2],[0,1,0,0],4,'cable');
add('Upright Row','upright-row','Lateral deltoid|Upper trapezius','Biceps','Shoulder abduction|Elbow flexion',[4,2,2,2],[0,0,0,1],4,'variable');
add('Barbell Row|Pendlay Row','row','Latissimus dorsi|Rhomboids|Middle trapezius','Biceps|Posterior deltoid|Spinal erectors|Grip','Shoulder extension|Elbow flexion|Trunk stabilisation',[4,4,4,4],[1,1,2,0],4,'barbell',['rows']);
add('Dumbbell Row|Single-Arm Dumbbell Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid|Grip|Core','Shoulder extension|Elbow flexion|Trunk stabilisation',[4,3,2,3],[0,1,1,0],5,'dumbbell',[],'Support and trunk position influence fatigue.');
add('Chest-Supported Row|Machine High Row|Single-Arm Machine Row|Iso-Lateral Row','row','Latissimus dorsi|Rhomboids|Middle trapezius','Biceps|Posterior deltoid|Grip','Shoulder extension|Scapular retraction|Elbow flexion',[4,2,1,1],[0,1,1,0],5,'machine',[],'Assumes chest support where provided.');
add('Single-Arm Cable Row|Seated Cable Row|Wide-Grip Seated Cable Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid|Core','Shoulder extension|Scapular retraction|Elbow flexion',[4,2,2,2],[0,1,1,0],5,'cable');
add('Lat Pulldown|Neutral-Grip Lat Pulldown|Close-Grip Lat Pulldown|Single-Arm Lat Pulldown','vertical-pull','Latissimus dorsi|Teres major','Biceps|Upper back|Grip','Shoulder adduction and extension|Elbow flexion',[4,2,1,2],[0,1,1,0],5,'cable');
add('Iso-Lateral Pulldown','vertical-pull','Latissimus dorsi|Teres major','Biceps|Upper back|Grip','Shoulder adduction and extension|Elbow flexion',[4,2,1,2],[0,1,1,0],5,'machine',[],'Independent plate-loaded arms; track loading consistently with the machine configuration.');
add('Pull-Up|Chin-Up|Assisted Pull-Up','vertical-pull','Latissimus dorsi|Biceps','Teres major|Upper back|Grip|Core','Shoulder adduction and extension|Elbow flexion',[4,3,1,3],[0,1,1,0],5,'bodyweight or assisted');
add('Straight-Arm Pulldown','shoulder-extension','Latissimus dorsi|Teres major','Triceps long head|Core','Shoulder extension',[4,1,1,2],[0,0,0,0],4,'cable');
add('Barbell Curl|EZ-Bar Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis|Grip','Elbow flexion',[4,1,1,2],[0,0,0,0],5,'barbell');
add('Incline Dumbbell Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis|Grip','Elbow flexion|Forearm supination',[4,1,1,2],[0,0,0,0],5,'dumbbell',[],'Supported incline bench; upper arm behind torso increases biceps length at the shoulder.');
add('Dumbbell Curl|Alternating Dumbbell Curl|Concentration Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis|Grip','Elbow flexion|Forearm supination',[4,1,1,2],[0,0,0,0],5,'dumbbell');
add('Hammer Curl|Cross-Body Hammer Curl','elbow-flexion','Brachialis|Brachioradialis|Biceps brachii','Grip','Elbow flexion',[4,1,1,2],[0,0,0,0],5,'dumbbell');
add('Machine Preacher Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'machine');
add('Preacher Curl|Single-Arm Preacher Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'variable');
add('Single-Arm Cable Curl|Cable Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[4,1,1,1],[0,0,0,0],5,'cable');
add('Machine Tricep Extension','elbow-extension','Triceps','','Elbow extension',[4,1,1,1],[0,1,0,1],5,'machine');
add('Triceps Pushdown|Triceps Pushdown (Bar)|Triceps Pushdown (Rope)|Single-Arm Triceps Pushdown','elbow-extension','Triceps','','Elbow extension',[4,1,1,1],[0,1,0,1],5,'cable');
add('Overhead Triceps Extension|Single-Arm Overhead Triceps Extension','overhead-elbow-extension','Triceps long head|Triceps lateral and medial heads','Shoulder stabilisers','Elbow extension|Sustained shoulder flexion',[4,1,1,2],[0,1,0,1],5,'variable',['length']);
add('Skull Crusher|Dumbbell Skull Crusher','elbow-extension','Triceps','Shoulder stabilisers','Elbow extension',[4,1,1,2],[0,1,0,1],5,'variable');
add('Ab Wheel','anti-extension','Rectus abdominis|Obliques','Lats|Shoulders','Trunk anti-extension|Shoulder flexion',[4,2,1,4],[1,0,1,0],4,'ab wheel');
add('Cable Crunch','trunk-flexion','Rectus abdominis','Obliques','Trunk flexion',[4,1,1,1],[0,0,0,0],5,'cable');
add('Decline Sit-Up','trunk-flexion','Rectus abdominis|Hip flexors','Obliques','Trunk flexion|Hip flexion',[4,2,1,2],[0,0,0,0],4,'bodyweight or loaded');
add('Hanging Knee Raise|Hanging Leg Raise','hip-flexion','Hip flexors|Rectus abdominis','Grip|Shoulder stabilisers','Hip flexion|Posterior pelvic tilt',[4,2,1,4],[0,0,0,0],4,'bodyweight');
add('Plank','anti-extension','Rectus abdominis|Obliques','Glutes|Shoulder stabilisers','Trunk anti-extension',[3,1,1,3],[1,0,1,0],3,'bodyweight');
add('Side Plank','anti-lateral-flexion','Obliques|Quadratus lumborum','Gluteus medius|Shoulder stabilisers','Trunk anti-lateral-flexion',[3,1,1,3],[1,0,1,0],3,'bodyweight');
add('Pallof Press','anti-rotation','Obliques|Trunk stabilisers','Shoulders','Trunk anti-rotation',[3,1,1,2],[1,0,1,0],3,'cable');
add('Single-Arm Farmer Carry|Farmer Carry','carry','Grip|Trapezius|Trunk stabilisers','Glutes|Calves','Trunk stabilisation|Grip isometric',[4,3,4,4],[1,0,2,0],3,'dumbbell');
add('Band Pull-Apart','rear-delt','Posterior deltoid|Rhomboids|Middle trapezius','External rotators','Shoulder horizontal abduction|Scapular retraction',[3,1,1,1],[0,1,0,0],3,'band',['elastic']);
add('Band External Rotation','external-rotation','Infraspinatus|Teres minor','Posterior deltoid','Shoulder external rotation',[3,1,1,1],[0,0,0,0],3,'band',['elastic','cuff']);
add('Band Internal Rotation','internal-rotation','Subscapularis','Pectoralis major|Latissimus dorsi|Anterior deltoid','Shoulder internal rotation',[3,1,1,1],[0,0,0,0],3,'band',['elastic','cuff']);
add('Band Face Pull','face-pull','Posterior deltoid|Rhomboids|Middle trapezius','External rotators|Biceps','Shoulder horizontal abduction|Scapular retraction|External rotation',[3,1,1,2],[0,1,0,0],3,'band',['elastic']);
add('Band Lateral Raise','lateral-raise','Lateral deltoid','Upper trapezius|Supraspinatus','Shoulder abduction',[3,1,1,2],[0,0,0,0],4,'band',['elastic']);
add('Band Lateral Walk','hip-abduction','Gluteus medius|Gluteus minimus','Tensor fasciae latae|Core','Hip abduction|Hip stabilisation',[3,1,1,2],[0,0,0,0],3,'band',['elastic']);
add('Band Pallof Press','anti-rotation','Obliques|Trunk stabilisers','Shoulders','Trunk anti-rotation',[3,1,1,2],[0,0,0,0],3,'band',['elastic']);
add('Band Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid','Shoulder extension|Elbow flexion',[3,1,1,2],[0,1,0,0],4,'band',['elastic']);
add('Band Chest Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid','Shoulder horizontal adduction|Elbow extension',[3,1,1,2],[0,1,0,0],4,'band',['elastic']);
add('Band Biceps Curl','elbow-flexion','Biceps brachii|Brachialis','Brachioradialis','Elbow flexion',[3,1,1,1],[0,0,0,0],4,'band',['elastic']);
add('Band Triceps Pushdown','elbow-extension','Triceps','','Elbow extension',[3,1,1,1],[0,1,0,0],4,'band',['elastic']);
add('Band Good Morning','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Core','Hip extension|Trunk stabilisation',[3,2,2,3],[1,0,1,0],3,'band',['elastic']);
add('Band Glute Bridge','hip-extension','Gluteus maximus','Hamstrings|Core','Hip extension',[3,1,1,1],[0,0,1,0],4,'band',['elastic']);
add('Band Squat','squat','Quadriceps|Gluteus maximus','Adductors|Core','Knee extension|Hip extension',[3,2,2,2],[1,0,0,0],3,'band',['elastic']);
add('Kettlebell Counterbalance Squat','squat','Quadriceps|Gluteus maximus','Adductors|Trunk stabilisers|Anterior deltoid','Knee extension|Hip extension|Trunk stabilisation|Shoulder flexion isometric',[2,1,1,3],[2,0,0,0],1,'kettlebell',[],'Hold one light kettlebell forward with long arms; brace, descend slowly and keep whole-foot pressure. Rehearse balance and depth, not maximal loading.','technique');
add('Kettlebell Goblet Squat','squat','Quadriceps|Gluteus maximus','Adductors|Core|Upper back','Knee extension|Hip extension|Trunk stabilisation',[4,3,2,3],[2,0,1,0],4,'kettlebell',[],'Hold the bell close to the chest.');
add('Kettlebell Front Squat','squat','Quadriceps|Gluteus maximus','Core|Upper back|Adductors','Knee extension|Hip extension|Trunk stabilisation',[4,3,2,4],[2,0,1,0],4,'kettlebell',[],'Use a front-rack position.');
add('Kettlebell Reverse Lunge','single-leg','Quadriceps|Gluteus maximus','Adductors|Hamstrings|Core','Knee extension|Hip extension|Hip stabilisation',[4,3,2,4],[2,0,1,0],4,'kettlebell',[],'Log kettlebell load consistently; maintain separate exercise history.');
add('Kettlebell Deadlift','hinge','Gluteus maximus|Hamstrings|Quadriceps','Spinal erectors|Core|Grip','Hip extension|Knee extension|Trunk stabilisation',[3,2,2,3],[1,0,2,0],3,'kettlebell',[],'Log kettlebell load consistently; maintain separate exercise history.');
add('Kettlebell Romanian Deadlift','hinge','Hamstrings|Gluteus maximus','Spinal erectors|Grip|Core','Hip extension|Trunk stabilisation',[4,3,2,3],[1,0,2,0],4,'kettlebell',[],'Log kettlebell load consistently; maintain separate exercise history.');
add('Kettlebell Single-Leg Romanian Deadlift','hinge','Hamstrings|Gluteus maximus','Gluteus medius|Core|Grip','Hip extension|Hip stabilisation|Trunk stabilisation',[4,3,2,4],[1,0,2,0],4,'kettlebell',[],'Log kettlebell load consistently; maintain separate exercise history.');
add('Kettlebell Swing','hinge','Gluteus maximus|Hamstrings','Quadriceps|Core|Grip','Explosive hip extension|Trunk stabilisation',[4,4,2,3],[0,0,1,0],2,'kettlebell',[],'Ballistic hip hinge, not a squat or shoulder raise.','power');
add('Kettlebell Single-Arm Row','row','Latissimus dorsi|Upper back','Biceps|Posterior deltoid|Grip','Shoulder extension|Elbow flexion|Trunk stabilisation',[4,3,2,3],[0,1,1,0],4,'kettlebell',[],'Log kettlebell load consistently; maintain separate exercise history.');
add('Kettlebell Single-Arm Floor Press','horizontal-press','Pectoralis major|Triceps','Anterior deltoid|Core','Shoulder horizontal adduction|Elbow extension',[4,2,1,3],[0,2,0,0],4,'kettlebell',[],'Log kettlebell load consistently; maintain separate exercise history.');
add('Kettlebell Single-Arm Overhead Press','vertical-press','Anterior deltoid|Triceps','Trapezius|Core','Shoulder elevation|Elbow extension|Trunk stabilisation',[4,3,2,4],[0,1,0,2],4,'kettlebell',[],'Log kettlebell load consistently; maintain separate exercise history.');
add('Kettlebell Single-Arm Clean','hinge','Gluteus maximus|Hamstrings','Quadriceps|Upper back|Grip','Explosive hip extension|Trunk stabilisation|Front rack catch',[4,4,2,4],[0,0,1,0],2,'kettlebell',[],'Use a controlled hip-driven clean and soft rack catch.','power');
const aliases={isolatshoulderpress:'Iso-Lateral Shoulder Press',hammerstrengthisolateralshoulderpress:'Iso-Lateral Shoulder Press',hammerstrengthshoulderpress:'Iso-Lateral Shoulder Press',plateloadedisolateralshoulderpress:'Iso-Lateral Shoulder Press',inclinedbcurl:'Incline Dumbbell Curl',inclinedbcurls:'Incline Dumbbell Curl',inclinedumbbellcurls:'Incline Dumbbell Curl',seatedinclinedumbbellcurl:'Incline Dumbbell Curl',"kbcounterbalancesquat":'Kettlebell Counterbalance Squat',"counterbalancesquat":'Kettlebell Counterbalance Squat',"counterbalancesquat":'Kettlebell Counterbalance Squat',"kettlebellcounterbalancesquat":'Kettlebell Counterbalance Squat',"extendedarmkettlebellsquat":'Kettlebell Counterbalance Squat',"kbcounterbalancesquat":'Kettlebell Counterbalance Squat',"kbgobletsquat":'Kettlebell Goblet Squat',"kbfrontsquat":'Kettlebell Front Squat',"kbreverselunge":'Kettlebell Reverse Lunge',"kbdeadlift":'Kettlebell Deadlift',"kbromaniandeadlift":'Kettlebell Romanian Deadlift',"kbsinglelegromaniandeadlift":'Kettlebell Single-Leg Romanian Deadlift',"kbswing":'Kettlebell Swing',"kbsinglearmrow":'Kettlebell Single-Arm Row',"kbsinglearmfloorpress":'Kettlebell Single-Arm Floor Press',"kbsinglearmoverheadpress":'Kettlebell Single-Arm Overhead Press',"kbsinglearmclean":'Kettlebell Single-Arm Clean',isolatpulldown:'Iso-Lateral Pulldown',hammerstrengthisolateralpulldown:'Iso-Lateral Pulldown',hammerstrengthlatpulldown:'Iso-Lateral Pulldown',isolateralfrontpulldown:'Iso-Lateral Pulldown',hammerstrengthisolateralfrontpulldown:'Iso-Lateral Pulldown',hipabduction:'Machine Hip Abduction',hipabductionmachine:'Machine Hip Abduction',seatedhipabduction:'Machine Hip Abduction',seatedhipabductionmachine:'Machine Hip Abduction',abduction:'Machine Hip Abduction',abductormachine:'Machine Hip Abduction',hipabductormachine:'Machine Hip Abduction',hipadduction:'Machine Hip Adduction',hipadductionmachine:'Machine Hip Adduction',seatedhipadduction:'Machine Hip Adduction',seatedhipadductionmachine:'Machine Hip Adduction',adduction:'Machine Hip Adduction',adductormachine:'Machine Hip Adduction',hipadductormachine:'Machine Hip Adduction',machinebicepcurl:'Machine Preacher Curl',machinebicepscurl:'Machine Preacher Curl',lifefitnessbicepcurl:'Machine Preacher Curl',lifefitnessbicepscurl:'Machine Preacher Curl',machinetricepsextension:'Machine Tricep Extension',lifefitnesstricepextension:'Machine Tricep Extension',lifefitnesstricepsextension:'Machine Tricep Extension',squat:'Back Squat',pausedbacksquat:'Pause Squat',pausedsquat:'Pause Squat',calfraise:'Standing Calf Raise',backextension:'45° Back Extension',dumbbellshoulderpress:'Seated Dumbbell Shoulder Press',chestsupportedrow:'Chest-Supported Row',tricepspushdown:'Triceps Pushdown (Bar)'};
function get(name){return registry.get(normal(name))||registry.get(normal(aliases[normal(name)]))||null;}
function isBand(name){return get(name)?.equipment==='band';}
function register(profile){
 // New movements must supply a reviewed complete profile; never fabricate one.
 if(!profile?.name||!profile.pattern||!Array.isArray(profile.primary)||!profile.primary.length||!Array.isArray(profile.secondary)||!Array.isArray(profile.jointActions)||!profile.jointActions.length||!profile.equipment||!profile.confidence||!Array.isArray(profile.evidence)||!profile.evidence.length||profile.evidence.some(id=>!EVIDENCE[id])||!['local','systemic','axial','stabilisation'].every(k=>Number.isInteger(profile.fatigue?.[k])&&profile.fatigue[k]>=1&&profile.fatigue[k]<=5)||!['squat','bench','deadlift','overheadPress'].every(k=>Number.isInteger(profile.specificity?.[k])&&profile.specificity[k]>=0&&profile.specificity[k]<=5)||!Number.isInteger(profile.hypertrophySuitability)||profile.hypertrophySuitability<1||profile.hypertrophySuitability>5)throw Error('Incomplete exercise intelligence profile.');
 const key=normal(profile.name);if(registry.has(key))throw Error('Profile already exists.');
 registry.set(key,Object.freeze(JSON.parse(JSON.stringify(profile))));return get(profile.name);
}

// Complementary variants share a movement objective, but are not identical
// performance measures. These rationales are anatomy/coaching heuristics.
const complementaryPairs=Object.freeze([
 ['Machine Shoulder Press','Iso-Lateral Shoulder Press','Independent plate-loaded arms during vertical pressing'],
 ['Seated Leg Curl','Lying Leg Curl','Different hip position during knee flexion'],
 ['Dumbbell Curl','Preacher Curl','Different upper-arm support and position'],
 ['Dumbbell Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Preacher Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Cable Curl','Hammer Curl','Neutral versus supinated elbow flexion'],
 ['Lat Pulldown','Neutral-Grip Lat Pulldown','Different grip during vertical pulling'],
 ['Lat Pulldown','Iso-Lateral Pulldown','Independent machine arms during vertical pulling'],
 ['Neutral-Grip Lat Pulldown','Iso-Lateral Pulldown','Independent machine arms during vertical pulling']
]);
function complementaryVariant(name,alternative){
 const x=get(name),y=get(alternative);
 if(!x||!y||x.pattern!==y.pattern)return null;
 const pair=complementaryPairs.find(([a,b])=>normal(a)===normal(x.name)&&normal(b)===normal(y.name)||normal(b)===normal(x.name)&&normal(a)===normal(y.name));
 if(!pair)return null;
 return {from:x.name,to:y.name,reason:pair[2],samePattern:true,independentProgression:true,heuristic:true};
}

function relationship(a,b){
 const x=get(a),y=get(b);if(!x||!y)return {known:false};
 const shared=x.primary.filter(m=>y.primary.includes(m));
 const patternOverlap=x.pattern===y.pattern,axialOverlap=Math.min(x.fatigue.axial,y.fatigue.axial)>=3;
 const complementary=(x.pattern==='hinge'||x.pattern==='deadlift'||x.pattern==='squat')&&y.pattern==='knee-flexion'||(y.pattern==='hinge'||y.pattern==='deadlift'||y.pattern==='squat')&&x.pattern==='knee-flexion';
 return {known:true,sharedPrimary:shared,patternOverlap,axialOverlap,complementary,review:!complementary&&(axialOverlap||patternOverlap&&shared.length>0),note:complementary?'Hip and knee demands are complementary.':axialOverlap?'Review combined trunk/spinal demand.':patternOverlap?'Review duplication, volume and purpose.':'No obvious pattern duplication; evaluate dose and individual response.'};
}
function audit(sessions=[],options={}){
 const issues=[],unknown=new Set(),demand=[];
 const working=e=>Array.isArray(e.sets)?e.sets.filter(s=>!/^warm[\s-]*up$/i.test(s.type||'')).length:Math.max(0,Number(e.sets)||0);
 for(const day of sessions){
  const entries=(day.exercises||[]).map(e=>({e,p:get(e.name),sets:working(e)})).filter(x=>x.sets>0);
  const total={day:day.name||day.title||day.id,axial:0,systemic:0,local:{}};
  for(const x of entries){if(!x.p){unknown.add(x.e.name);continue;}const effort=Number(x.e.targetRpe)||8,scale=Math.max(.4,Math.min(1.2,(effort-4)/4));const dose=x.sets*scale;total.axial+=x.p.fatigue.axial*dose;total.systemic+=x.p.fatigue.systemic*dose;for(const m of x.p.primary)total.local[m]=(total.local[m]||0)+dose*x.p.fatigue.local;}
  for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
   const a=entries[i],b=entries[j],rel=relationship(a.e.name,b.e.name);
   if(!rel.known||!rel.review||a.sets+b.sets<5)continue;
   issues.push({day:total.day,exercises:[a.e.name,b.e.name],code:rel.axialOverlap?'axial-overlap':'pattern-overlap',message:rel.note,advisory:true});
  }
  demand.push(total);
 }
 const days=options.trainingDays||[],dow={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6},known=days.length===demand.length&&days.every(d=>Object.hasOwn(dow,d))&&new Set(days).size===days.length;
 if(known&&!options.recovery)for(let i=0;i<demand.length;i++)for(let j=0;j<demand.length;j++)if((dow[days[j]]-dow[days[i]]+7)%7===1&&demand[i].axial>=15&&demand[j].axial>=15)issues.push({code:'adjacent-axial',day:demand[i].day+' / '+demand[j].day,message:'Review adjacent demanding trunk workloads.',advisory:true});
 return {version:VERSION,goal:options.goal||'unspecified',issues,unknown:[...unknown],demand,scheduleKnown:known,heuristic:true};
}
const api=Object.freeze({VERSION,EVIDENCE,coachingPrinciples:Object.freeze(['rp','nippard','wolf','teo']),BAND:Object.freeze(BAND),get,isBand,register,relationship,complementaryVariant,audit,list:()=>[...registry.values()],coverage:names=>({missing:names.filter(n=>!get(n)),covered:names.filter(n=>!!get(n)).length})});
root.SXExerciseIntelligence=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
