# GROUND-0051: Bind task evidence to the tested expectation

**Status:** recorded
**Decision:** Keep optional proof references in task Notes and check exact criterion and target identity offline.
**Decision ref:** doc/tasks/0135-keep-acceptance-evidence-current.md
**Confidence:** Strong
**Stakes:** low × reversible

## Decision and confidence

Use the existing task record, host-paired scripts and built-in hashes (A1, B1, C1, D1). Check equality mechanically and leave relevance and risk to review. Strong for an opt-in local check. No new merge policy, shared storage or claim of improved delivery speed.

## Evidence

### E1 — Changing a reviewed input can invalidate its prior result

**Tier:** Primary
**Strength:** Medium
**Provenance:** A2, B1, C1, D1

A review can be stale after a change. A test result carries an outcome and can carry evidence attachments. The kit already binds review to a target and fingerprints artifacts. Using the same distinction at criterion scope is a design choice. A digest identifies content only.

### E2 — Existing Notes and bilateral scripts support a reversible pilot

**Tier:** Primary
**Strength:** Medium
**Provenance:** A1, C1, C2, D1

Hash the single-line expectation without its tracking checkbox. Compare the tested build separately. Keep the latest observation per criterion, including a failure or an unresolved check. A changed target needs a new observation. Unknown formats must not be reported as covered. Check exact file claims before dispatch, with semantic overlap left to the parent.

## Source register

- **A1:** https://nodejs.org/docs/latest-v22.x/api/crypto.html#cryptocreatehashalgorithm-options — createHash, update and hex digest in Node 22 (accessed 2026-12-17 via web)
- **A2:** https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches — dismiss stale approvals after a change (accessed 2026-12-17 via web)
- **B1:** https://github.com/microsoft/playwright/blob/d4b2d94168e1ccf49a2e1105cef3f2fec7f342a0/packages/playwright/src/reporters/json.ts#L197-L225 — separate expectedStatus, status and attachments (accessed 2026-12-17 via HTTP)
- **C1:** src/skills/codex/ad-prism/scripts/freeze-artifact.mjs:8 and src/skills/codex/ad-review/SKILL.md:174 — digest and target coverage (accessed 2026-12-17 via local files)
- **C2:** src/skills/codex/ad-task/SKILL.md:39, src/skills/codex/ad-derisk/SKILL.md:17 and src/skills/codex/ad-subagent/SKILL.md:32 — append-only Notes, risk and disjoint ownership. doc/adr/0057-skills-deterministic-steps-as-scripts.md describes script placement (accessed 2026-12-17 via local files)
- **D1:** git log --all --oneline -- src/skills/codex/ad-prism/scripts/freeze-artifact.mjs — 8b1043a added artifact checks. 2b29a32 on src/skills/codex/ad-task/SKILL.md preserves external ownership (accessed 2026-12-17 via git)

## Limitations and reversal

No proof of authenticity, semantic sufficiency or productivity. Remove the pilot if checks duplicate an owner system or raise review burden without catching stale results.

## Audit path

Run the bundled ad-ground validator, inspect both host copies and repeat the public command tests.
