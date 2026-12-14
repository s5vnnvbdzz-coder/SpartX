# Athlete observation foundation (draft, not live)

Purpose: build on the existing CORE and Spartan Intelligence rather than creating a parallel programme generator. Default exercise biomechanics are population-level classifications; do not infer individual limb lengths, mobility, diagnoses or actual recovery.

## Current baseline from main
- assets/core/programming-engine.js: methodology, responseProfile, athleteModel, fatigueAudit, restAdvice, phaseDecision, regionalExposure, optimisation.
- assets/core/programme-optimisation.js: bounded candidate corrections with explicit constraints.
- assets/core/exercise-intelligence.js and intelligence/muscle-library.js: curated exercise profiles and weighted exposure.
- index.html: prescribed/adaptive timer countdown, not reliable actual rest between sets. Timer expiry is not the beginning of the next set.

## New experimental analytics
intelligence/athlete-observations.js provides a pure, non-mutating observation contract. It uses explicit set-start and previous set completion timestamps, validated completed sets and comparable loads/reps, exercise variants, equipment, role and exercise order. It reports sample counts and descriptive differences only; it never adjusts a programme. Short/long bins and minimum samples are provisional, not physiological cutoffs. Recovery comparisons concern time between logged exercise exposures, not actual measured recovery. Missing history stays unknown. Run node tests/athlete-observations.test.cjs. Standalone assertions were executed against the same function body before this draft; the committed module, browser integration and full regression suite remain to be run.

## Telemetry integration gates (not implemented)
- Inspect actual logger/session IDs, completion timestamp/date formats and superset/substitution metadata; integrate explicit optional Set Start action or trusted start event, capture previous set completion and next start, exclude interruptions and historical edits; keep logging quick and manual rest unchanged.
- Validate persisted set metadata through draft, resume, Finish & Save, backup/import and all programme adapters. Historical dates without precise timestamps remain ineligible; no fabricated measurements. Ensure per-athlete isolation and local data ownership.
- Add tests for rest skip/expiry, manual adjustment, background/resume, unchecking sets, edits, duplicate logs, interrupted sessions and exercise reorder. Resolve unknown equipment and duplicate exercise instances using stable exercise-instance IDs.
- Evaluate confounding: load/reps, exercise order, prior volume, set number, equipment, fatigue, pain and readiness. Compare matched observations across independent sessions; no causal inference. Do not automatically shorten rest or change prescriptions.
- Review existing recovery and exposure audits, add explicit joint/muscle/axial/hinge/press budgets and coverage tests; optimise candidate programmes across actual calendar, selected compounds and protected history. Validate powerlifting, bodybuilding, powerbuilding and 5/3/1 separately.
- Connect trusted analytics to existing CORE responseProfile/restAdvice as advisory, opt-in, versioned signals. Cold-start defaults, conservative caps, confidence and fallback. Require simulation, regression, exact CI SHA and production smoke tests before any live claim.
- Future stages: adaptive periodisation, exercise effectiveness and weak-point hypotheses, long-term memory, calibrated forecasting with time-split validation, cycle evaluation. Extend to weight loss, functional fitness and endurance only after foundational resistance programming passes, with sport-specific workloads and outcome models.
