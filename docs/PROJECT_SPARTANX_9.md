# Project SpartanX 9.0 — evidence contract (proposed)
 
Baseline: PR #164 commit 76ece15 passed 27/27 workflows on 12 Dec 2026. This stacked draft deliberately does not alter that candidate. No deployment or active-cycle migration is authorised by this document.

## Current increment
- Shared athlete evidence layer derives from existing completed logger history, filters duplicate IDs and future rows, keeps exercise/equipment/goal cohorts separate, tracks intervention outcomes and evaluates a chronological forecast against a last-observation baseline. Forecast and profile are shadow-only; no automatic programming decisions based on the new layer.
- Physique programme logger retains validated prior-slot decision anchors and day index. Future rows expose a derived summary; this is not yet durable cross-cycle memory. The current adapter supplies only the current programme's decision logs, while historical exposure model reads the athlete's supplied history.
- Intelligence Lab executes actual production generators and logger mappings for 72 standard configurations (12 aesthetic, 60 hybrid) and 192 exhaustive configurations (12 aesthetic, 180 hybrid), tests protected sessions and a synthetic logger-to-evidence round trip. Current production physique UI supports 3–5 days; six-day coverage and 5/3/1 / AscensionX full scenario matrices are outstanding. Existing 27 workflows remain required. Lab outputs actual counts and failures; no fabricated score.

## Benchmark v0.1 — proposed gates, not assessed
Each category receives a score only after its preregistered assessment is complete, with report, sample count, date range, code SHA and failure analysis. No missing metric is imputed. Require a weighted score >=90/100, each category >=85/100, and all mandatory gates. Synthetic checks are software evidence, not evidence of training efficacy.

| Category | Weight | Required evidence |
|---|---:|---|
| Programming quality | 25 | Stratified independent coach review against methodology-specific rubric; actual generation and coverage/order/phase audits; report failure by methodology and athlete level. |
| Individual personalisation | 20 | Chronological replay vs non-personalised baseline; comparable athlete cohorts, intervention fidelity, observed progression and adverse outcomes. |
| Fatigue and recovery | 20 | Matched exercise/RPE and session-gap analyses; conservative recovery decisions, false alarms and missed fatigue; no claims of measured physiological recovery. |
| Adaptive decisions | 15 | Scenario and real log replay with protected primary lifts, history, missed sessions, substitutions, phase changes and decision attribution; evaluate benefit and failure by intervention. |
| Prediction | 10 | Prospective held-out outcomes versus persistence baseline, error and interval calibration, adequate independent athlete samples; report inconclusive if data sparse. |
| Reliability and integrity | 10 | All required CI, data-integrity, persistence, cache/version and live smoke tests at exact SHA; independent audit of completed records and active cycles. |

Mandatory gates: all required workflows pass, no unresolved critical issue, no history corruption or duplicated sessions, no unsafe or unapproved protected progression changes, evidence sufficiency and reproducibility. Neither test pass counts nor heuristic design ratings constitute 9/10. Use participant consent and data minimisation; athlete-local analysis by default, no cross-athlete collection without separate consent.

## Remaining development
1. Finish cross-methodology programme generation and cycle simulation: 5/3/1 constraints, classic and longer AscensionX, 3–6 days where supported, missing/max calibration, calendar changes, exercise alternatives, blocked and infeasible cases. Preserve completed/locked records.
2. Integrate shared snapshot with CORE decision selection under bounded conservative rules. Persist versioned provenance and verify saved/imported/substituted records; add cross-cycle adapters and explicit recovery/peak exclusions. No self-modifying code.
3. Evaluate assistance effectiveness, compound support, workload/phase/architecture decisions and weak-point hypotheses with uncertainty; never infer causality from a single intervention.
4. Validate candidate forecasts with real prospective outcomes, interval coverage and simple baseline comparisons before influencing prescriptions.
5. Record independent quality review, real-world athlete outcomes, exact CI and deployment evidence. Keep current release baseline independent. Do not extend sports until foundational reliability is established.
