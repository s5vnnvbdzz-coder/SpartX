# SpartanX release standard

Applies to SpartanX, Spartan Intelligence, AscensionX, Powerbuilding, Bodybuilding and all shared PWA modules.

## Release gate

A development branch or open pull request is NOT a live release. Do not report an update as deployed or verified until the corresponding evidence exists.

Before merging a functional change:
- [ ] State scope, acceptance criteria, and intentional behaviour changes.
- [ ] Review changed files, protect existing users and avoid unrelated modifications.
- [ ] Verify calculations, exercise selection/order, prescribed loads, sets, rep ranges, target RPE, fatigue/recovery rules, deloads and cycle progression as applicable.
- [ ] Verify preview, Continue Training, active workout and save agree on the underlying prescription except for intentional athlete adjustments.
- [ ] Verify data integrity: active cycles, TM/1RM, completed sessions, draft workouts, routines, PBs, XP/prestige and sync must not be reset, duplicated or overwritten unexpectedly.
- [ ] Verify all applicable unit/integration and browser regression suites against the exact candidate commit. Run the wider affected suites as well as the new feature tests.
- [ ] Verify mobile and desktop geometry, safe areas, modal ownership, scroll restoration, navigation, themes and touch targets.
- [ ] For shared shell or workout changes, run the Chromium and WebKit viewport regression before merge. Header and bottom navigation stay stationary throughout active-workout scrolling; the phone workout pane is the sole scroll owner, rest timer must not shift the tabs, and modal dismissal/Back must restore the workout scroll position. No duplicate per-screen navigation styling or scroll-offset patches.
- [ ] Check cache/version invalidation for changed runtime assets and service worker as needed.
- [ ] Resolve failed checks. A stale assertion may be corrected only when the intended product behaviour is established; preserve or strengthen functional coverage. Do not delete/skip tests or loosen requirements merely to obtain green results. Record the reason for each changed expectation.
- [ ] Record test evidence, any remaining limitations, and the rollback reference. Missing, queued, cancelled or unrun required checks are not passes.

## Deployment and post-release
- [ ] Merge only a verified candidate; no force deployment to bypass failures.
- [ ] Verify the deployment job succeeds for the intended merged revision.
- [ ] Verify the live site serves the intended build and smoke-test affected flows. Check installed mobile PWA refresh behaviour where possible; distinguish simulated browser coverage from actual phone testing.
- [ ] Confirm saved data and active programme remain intact using non-destructive fixtures or user-authorised checks.
- [ ] Report the exact live version/commit, checks passed, outstanding issues and rollback path. Do not imply physical-device verification when it has not been performed.

## Adaptive programming guardrails
- Preserve the user's active classic six-week main-lift prescriptions and completed training records unless an explicitly authorised change requires otherwise.
- Exclude planned deloads from plateau comparisons; avoid treating missing or incomparable data as a stagnation signal.
- Evaluate changes to weak-point selection, assistance volume and progression against repeated relevant observations, recovery and programme phase. Do not silently alter protected main-lift prescriptions.
- Test below-target effort progression, above-target load holds, substitutions and fixed prescriptions independently; distinguish advisory analysis from actual automatic application.

## Evidence
Each PR should identify candidate SHA, relevant workflow runs, baseline regressions, acceptance criteria, and any intentionally changed tests. For documentation-only changes record the scope and appropriate checks rather than claiming unnecessary browser coverage.
