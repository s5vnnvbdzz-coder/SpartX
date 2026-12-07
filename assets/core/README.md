# CORE: AscensionX intelligence inheritance

The existing AscensionX adaptive planner is the authoritative assistance engine for newly created integrated CORE v0.3 powerlifting and powerbuilding plans. CORE calls its actual weeklyVolumePlan via an isolated read-only adapter, passing actual primary working-set counts, current training maxes, phase effort tier, completed exercise history, and equipment information. The classic six-week cycle and its saved data are not changed.

Inherited behaviour includes squat accessory selection from comparable history, bench assistance order, protected deadlift RDL 3x8 at 45% TM / RPE 7, original accessory dose and progression, technical priority rotation, recovery technique support, and dedicated knee-extension, knee-flexion and chest-adduction coverage restoration. CORE rechecks dedicated exposure after explicit exercise exclusions and uses the original live set guidance. Existing saved programme versions retain their original prescription behaviour.

CORE retains the newer 14-week/12-week main-lift phase tables and retest guard, mapping long-cycle phases to the original six-week assistance effort tiers. This is a deliberate integration boundary, not a claim that every classic percentage or exact weekly programme should be copied into longer cycles. Peak and retest retain the existing specialised block prescription. The standalone preview still uses its own generation tables with CORE's shared audits and technique catalogue; the separate POWER application has not been integrated.

The shared module also includes an advisory exposure audit, schedule-aware workload flags, completed-history athlete model, and the earlier v0.2 accessory volume policy (retained for existing v0.2 plans). The original planner owns assistance volume for new inherited prescriptions to prevent two policies competing.

Remaining: comprehensive muscle subdivisions and whole-programme conflict repair, explicit exercise substitution/weak-point override parity, original warm-up parity, persistent multi-cycle learning and integration of standalone POWER. Run regression and browser validation before release.

## Naming and release
CORE is the programming engine; Spartan Intelligence is athlete analytics; AscensionX is the original signature six-week powerlifting programme. Legacy development routes retain their storage keys and are clearly marked as legacy or preview, not a second production engine. Build 478 synchronises shared adaptive script revisions across root and AscensionX PWA shells.
