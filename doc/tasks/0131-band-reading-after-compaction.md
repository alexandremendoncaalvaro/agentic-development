# Task `0131`: `agentic-session` — the band reads no fill left over from before a compaction

**Status:** done
**Created:** 2026-12-12
**Scope ref:** doc/adr/0088-ship-an-optional-claude-code-companion-plugin.md (addendum 2026-12-12)
**Evidence ref:**
**Owner:** Alexandre Alvaro
**Execution:** HITL
**Spec ref:**
**Board ref:**

## Context

On 2026-12-12 the owner reported the band miscalibrated: it read "Context 100% of the auto-compact point" while the app's own meter read 27%, 108.4k of a 400k window. The band reads `$.session.usage()` after a compaction (ADR-0088 §4), and right after a compaction the engine still answers the last response before it, not the compacted window. A compaction fires at the auto-compact point, so that reading is about 100%, and it stays on the band until the turn ends.

## Acceptance Criteria

- [x] A compaction of the main conversation that stood drops the band's reading; the next turn's end reads again (regression test with the owner's numbers: 100% before, no band after the compaction, 30% at 108,435 tokens against a 367k auto-compact point).
- [x] A summary computed ahead of time (`precompute`), a skipped compaction and a subagent's compaction keep the reading.
- [x] Shown live: the fixed plugin, loaded by the engine in a throwaway headless session with a small compaction window, draws no band after a mid-turn compaction, where the unfixed one draws 100%.
- [x] Fresh-context review (standards and spec axes; the ADR-0088 addendum and the test helper came from it), local gate (lint, format, tests; the dependency audit is red on `origin/main` too, see Notes), local commit.
- [x] PR with the owner's OK: #204, whose text the owner approved (recorded by the session that opened it, see task 0132's closing note); merged, CI green on Ubuntu and Windows, Node 22.13 and 24.

## Plan

- [x] Diagnose with a probe on the real engine (2.1.335) and the owner's transcripts.
- [x] TDD the rule (`test/session-plugin.test.js`).
- [x] Review, gate, commit.
- [x] PR on the owner's OK.

## Notes

- 2026-12-12 — Measured on Claude Code 2.1.335 (the desktop app's engine), Opus 5.5, read-only probe plugin, headless throwaway session with `CLAUDE_CODE_AUTO_COMPACT_WINDOW=100000` (auto-compact point 67,000): after an automatic mid-turn compaction whose result was `tokensBefore` 82,125 and `tokensAfter` 23,297, `$.session.usage()` answered `tokens` 70,528, the last response before it; the next response read 70,246 and the ones after fell as expected. The type's doc says `tokens` is absent until the first response of a window just compacted; the engine does not do that at the `session.compact` hook.
- 2026-12-12 — The owner's session (a single turn from 03:08Z to 04:00:27Z): 365,706 tokens at 03:54:36Z, an automatic compaction at 03:56:59Z (366,823 to 20,715), then 108,435 at 03:59:14Z, the 108.4k of the owner's screenshot. Without a turn's end in between, the only reading was the one after the compaction: 365,706 / 367,000 rounds to 100%.
- 2026-12-12 — A fresh Opus 5.5 session reads `window` 1,000,000, a compaction window of 400,000 (source `experiment`) and an auto-compact point of 367,000, so 108.4k is 27% of the window the app's meter shows and 30% of the auto-compact point the band measures against. The formula was right; the reading was old.
- 2026-12-12 — Live check on 2.1.335: two scratch copies of the plugin, origin/main and this fix, each with the same added log line and nothing else changed, loaded together in one headless throwaway session (`CLAUDE_CODE_AUTO_COMPACT_WINDOW=120000`, auto-compact point 87,000, automatic cycle off), whose first turn ran 7 large shell outputs and compacted twice mid-turn. Unfixed: after the first compaction the band read 95% while the next responses were 71% and 84%; after the second, 96% while the next was 72%; right only at the turn's end. Fixed: no band from each compaction to the turn's end, then 72% (engine 62,828 tokens) and 73% at the next turn, each equal to the engine's own reading.
- Not in this task: the band still reads only at a turn's end, so in a long turn it can lag behind the real fill (it never showed before the compaction in the owner's session). A mid-turn reading is a separate change. Nor is the automatic cycle's own `auto.cycle = null` on every main-loop `session.compact`, which still runs for a `precompute` or a skipped compaction (found in review; it predates this task).
- 2026-12-12 — Local gate on this branch: lint, format check and `npm test` (1,775 tests: 1,757 pass, 18 skipped, 0 fail) green; `npm run security:audit` red on advisories against `cross-spawn` 7.0.0–7.1.0 (critical) and `minimatch` (moderate) in the dev dependency tree. The branch changes no dependency file, so `origin/main` fails the same step; the pre-push gate stays red for every branch until the dependencies are updated.
- 2026-12-12: closed. PR #204 merged at 2026-12-12T20:49:49Z (merge commit `166578e`) with the four CI legs green (Ubuntu and Windows, Node 22.13.0 and 24.x), after task 0132's PR #203 cleared the audit step that the gate note above records as red; `gh pr view 204 --json files` lists `CHANGELOG.md`, the ADR-0088 addendum, this task, `band.mjs`, `register.mjs` and `test/session-plugin.test.js`. The fix ships in the plugin version `ba15bc6dd77f` (the 1.8.0 release merge, PR #206), which `claude plugin update` installed on the owner's machine at about 21:49Z; the plugin cache on that machine holds the fix in `ba15bc6dd77f` (`compactionReplacedWindow` in `register.mjs`) and not in `7d49aa350f51`, the version installed before it (the merge of #192, from 2026-10-15, which predates both the cycle and this fix). The owner's OK is recorded by the session that opened the pull request (see task 0132's closing note for what this session did and did not read).
- 2026-12-12: what this task's proof does not cover. The proof is a throwaway headless session with the fixed plugin loaded from the start. One later observation in a real session is not evidence for or against the fix: in a session that began on `7d49aa350f51` and was updated to `ba15bc6dd77f` partway, a notice reading "Context 100% of the auto-compact point" arrived after a compaction. Which plugin code produced that reading in that session is undiagnosed; it is recorded in task 0127's note of the same date. The band still reads only at a turn's end, which this task named as out of scope; that gap is now task 0134.
