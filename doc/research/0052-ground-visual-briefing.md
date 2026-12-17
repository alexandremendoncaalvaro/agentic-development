# GROUND-0052: Offline visual briefing

**Status:** recorded
**Decision:** Use the bundled briefing and native HTML components for an opt-in snapshot.
**Decision ref:** doc/tasks/0136-visual-briefing.md
**Confidence:** Strong
**Stakes:** medium × reversible

## Decision and confidence

The existing CLI can write one private file without a server or build step. The owner approved the visual reference. Require a new output path and reserve synthetic data for explicit demo mode.

## Evidence

### E1 — One read model and an isolated viewer

**Tier:** Primary
**Strength:** Medium
**Provenance:** A1, B1, C1, D1

The existing pane already separates display from evidence. Native dialog.showModal() supports local inspection. Exclusive file creation protects existing work. The report groups plan items by completion and lacks dependency edges. Do not infer ordering, verdicts or links from list positions.

## Source register

- **A1:** https://nodejs.org/docs/latest-v22.x/api/fs.html file flags, “'wx'” fails on an existing path. https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog native modal example (accessed 2026-12-17 via web)
- **B1:** https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/dialog/ dialog keyboard interaction, “Escape” closes the dialog (accessed 2026-12-17 via web)
- **C1:** src/skills/codex/ad-next/scripts/briefing.mjs:299-347 and plugins/agentic-session/hooks/briefing-view.mjs:82-140 use one read model. src/index.js:14 dispatches commands (accessed 2026-12-17 via git show)
- **D1:** git log --all --oneline -- src/index.js, 4fb2e68 extends the command surface. 5045d46 in src/skills/codex/ad-brief/SKILL.md preserves unknown gate state (accessed 2026-12-17 via git log)

## Limitations and reversal

No measured productivity claim. Revisit when the shared report carries explicit relationships or a host supplies a native equivalent.

## Audit path

Run node .agents/skills/ad-ground/scripts/validate-record.mjs doc/research/0052-ground-visual-briefing.md and recheck each source.
