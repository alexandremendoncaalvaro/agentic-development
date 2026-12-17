# Task `0136`: Offline visual briefing

**Status:** in-progress
**Created:** 2026-12-17
**Scope ref:** doc/adr/0090-show-the-work-in-progress-briefing-in-the-session-plugin.md
**Evidence ref:** doc/research/0052-ground-visual-briefing.md

## Context

Reviewers need to inspect plan progress and acceptance without copying project state into another database. Use the approved visual design and keep synthetic data explicit.

## Acceptance Criteria

- [x] Generate a standalone read-only HTML file from the existing briefing.
- [x] Preserve unknowns and prevent project text from executing or requesting external resources.
- [x] Preserve the approved demonstration and keyboard navigation on desktop and mobile.

## Plan

- [x] Connect the CLI to a private snapshot with exclusive creation.
- [x] Render the plan and criteria with shared components.
- [x] Check browser behavior, appearance and packaged assets.

## Definition of Done

- [ ] Independent review and local verification.
- [ ] Merge following owner approval for external publication.

## Notes

### Plan approved

The owner authorized building the displayed design. The later integration approval covers the pull request and merge after all checks pass. No npm release.

### Visual verification

The approved private reference has SHA-256 122eb5360124cf3d82ba98259830ff2f21c5f419d83bf7ae1ff28d42e7361838. The offline check compared full-page captures at 1440, 390 and 320 CSS pixels in Chrome 159 on Windows. Software rendering avoids small variations between identical canvas draws. The CLI uses compiled-in local assets and a separate example. The plan and proof status remain independent. The optional target uses the checker from PR #212.

- Proof d36cad605cf654d387206ecc6213a6d6ca1eb621a24f3119df964fda2825c487 de206b9ee48ff0873c65b13a978aca6619f1ed59 pass test/visual.test.js offline export and exclusive creation
- Proof 53b3eb324857ab45108a0a589d425e89aedb8310ff9f4d8b282dfc3c882d42c4 de206b9ee48ff0873c65b13a978aca6619f1ed59 pass test/visual-model.test.js unknown selection and test/visual.test.js inert serialization
- Proof 9b0bb6f02243f358aeb2d08b4d3a0265f957751ea3ef56b9810176e6ba75dc14 de206b9ee48ff0873c65b13a978aca6619f1ed59 pass scripts/verify-visual.mjs desktop and narrow reference comparison
