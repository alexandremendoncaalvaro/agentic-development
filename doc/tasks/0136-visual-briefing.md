# Task `0136`: Offline visual briefing

**Status:** in-progress
**Created:** 2026-12-17
**Scope ref:** doc/adr/0090-show-the-work-in-progress-briefing-in-the-session-plugin.md
**Evidence ref:** doc/research/0052-ground-visual-briefing.md

## Context

Reviewers need to inspect plan progress and acceptance without copying project state into another database. Use the approved visual design and keep synthetic data explicit.

## Acceptance Criteria

- [ ] Generate a standalone read-only HTML file from the existing briefing.
- [ ] Preserve unknowns and prevent project text from executing or requesting external resources.
- [ ] Preserve the approved demonstration and keyboard navigation on desktop and mobile.

## Plan

- [ ] Connect the CLI to a private snapshot with exclusive creation.
- [ ] Render the plan and criteria with shared components.
- [ ] Check browser behavior, appearance and packaged assets.

## Definition of Done

- [ ] Independent review and local verification.
- [ ] Merge following owner approval for external publication.

## Notes

### Plan approved

The owner authorized building the displayed design. No external publication authorized.
