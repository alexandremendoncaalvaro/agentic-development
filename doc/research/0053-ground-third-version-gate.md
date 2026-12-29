# GROUND-0053: Gate a third version with a case record and two fresh readers

**Status:** recorded
**Decision:** Ship `ad-v3` as an orchestrating skill with an offline JSON case checker; leave whether a concept really changed to a fresh context.
**Decision ref:** doc/tasks/0137-gate-the-third-version.md
**Confidence:** Conditional
**Stakes:** low × reversible

## Decision and confidence

The checker decides what files can prove: counts, coverage, quotes, digests, and text carried over. A fresh reader decides what they cannot: whether the approach changed and whether a claim is true (A1, B1, C1, C2, C3). Conditional, because the evidence that these steps separate good third versions from bad ones is small; the mitigation is that the skill is opt-in and weakens no other gate.

## Evidence

### E1 — Repeated failed fixes are a signal to question the approach, not to try again

**Tier:** Single
**Strength:** Low
**Provenance:** B1

A public debugging skill stops after three failed fixes and tells the agent to question the architecture with its human before another attempt. It applies to code fixes. Moving the threshold to two failed versions of a document is this kit's design choice.

### E2 — A skill carries its deterministic step as a bundled, self-contained script

**Tier:** Primary
**Strength:** Medium
**Provenance:** A1, C1, D1

The specification allows `scripts/` and `references/` and asks for a body under 500 lines. The kit already ships offline checkers that read a record, print JSON and exit 0, 1 or 2.

### E3 — Structure cannot prove substance

**Tier:** Primary
**Strength:** Medium
**Provenance:** C2, C3

`ad-ground` states that its checker proves the map is complete, not that a source says what the record claims. `ad-review` gives reviewers a packet without the author's history. The same split applies here.

### E4 — Rebuilding from evidence and checking the whole text go with acceptance

**Tier:** Opinion
**Strength:** Very-low
**Provenance:** C4

Five past third versions, three accepted and two rejected, reviewed after the fact. The accepted ones were rebuilt and checked whole. One rejected version had also passed a blind check. Five cases cannot establish cause.

## Source register

- **A1:** https://agentskills.io/specification — frontmatter limits, `scripts/`, `references/`, progressive disclosure (accessed 2026-12-29 via HTTP)
- **B1:** https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/SKILL.md#L195-L212 — "If 3+ Fixes Failed: Question Architecture" (accessed 2026-12-29 via GitHub API)
- **C1:** src/skills/codex/ad-task/scripts/check-proof.mjs and src/skills/codex/ad-subagent/scripts/check-owners.mjs — JSON result with exit codes 0, 1 and 2 (accessed 2026-12-29 via local files)
- **C2:** src/skills/claude-code/ad-ground/scripts/validate-record.mjs:5 — structural validation is not truth; messages name the line that satisfies the rule (accessed 2026-12-29 via local files)
- **C3:** src/skills/claude-code/ad-review/SKILL.md:10 and src/skills/codex/ad-review/SKILL.md:29 — fresh-context packets, and no silent spawning on Codex (accessed 2026-12-29 via local files)
- **C4:** the maintainer's written request behind task-0137, section on basis and confidence (accessed 2026-12-29 via a file the maintainer supplied; not published)
- **D1:** git log --all --oneline --grep="third version\|last version\|blind check" — no prior attempt found; bce6bb9 added the nearest checker pattern (accessed 2026-12-29 via git)

## Limitations and reversal

The checker cannot detect a history the agent left out, an invented approval, or a false reader verdict. Withdraw the skill if its cases show no better acceptance than an ordinary re-grounding.

## Audit path

Run the bundled `ad-ground` validator on this file, reopen B1 at its commit, and run `node --test test/v3-case.test.js`.
