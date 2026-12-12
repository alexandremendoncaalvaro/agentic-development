# Task `0134`: `agentic-session` — the band reads the fill during a turn, not only at its end

**Status:** proposed
**Created:** 2026-12-12
**Scope ref:** doc/adr/0088-ship-an-optional-claude-code-companion-plugin.md
**Evidence ref:**
**Owner:** Alexandre Alvaro
**Execution:** HITL
**Spec ref:**
**Board ref:**

## Context

Task 0131 left this out on purpose. The band takes its reading at three points (ADR-0088 item 4; the `refresh` calls in `plugins/agentic-session/hooks/register.mjs`): on `session.start`, at the end of each main-loop turn (`turn.complete`) and after a compaction (`session.compact`, which since 0131 drops the reading). Between two turn ends the band does not move. A long turn shows the fill from the last turn's end, or nothing, and a headless run is often one turn. In the session the owner reported on 2026-12-12 (a single turn from 03:08Z to 04:00:27Z) the band never drew before the compaction, although the engine's own reading was 365,706 tokens against a 367,000 auto-compact point (03:54:36Z), 2 minutes before the compaction.

The engine's number is already read mid-turn: after each main-loop model request that used tools, the `turn.step` handler calls `autoMidTurn`, which calls `$.session.usage()` for the automatic handoff cycle, and only while that cycle is on. It keeps the reading to itself and never updates the band. So the band can show a turn's fill as it grows, at the cost of one more read per model request.

One constraint comes from 0131: right after a compaction the engine still answers the last response from before it (measured on Claude Code 2.1.335: 70,528 tokens, then 70,246 at the next response). A mid-turn read taken then would draw the stale number again. Not measured: what the extra `usage()` read costs per model request.

## Acceptance Criteria

- [ ] A regression test with the owner's numbers: inside one turn, with no turn end, a model request after which the engine reports 365,706 tokens against a 367,000 auto-compact point makes the band draw 100%; a request after which it reports 108,435 gives a 30% reading (the test sets the band's threshold at or below 30, as the 0131 test does; the default of 80 draws nothing at 30%).
- [ ] The 0131 rule holds with the new reads: after a compaction of the main conversation the band draws nothing until a model request that follows the compaction has been read, and a read taken right after the compaction never draws the stale pre-compaction number (the 0131 probe's 70,528). A `precompute`, a skipped compaction and a subagent's compaction keep the reading, as in 0131.
- [ ] A subagent's model requests leave the band as it is: it shows the main conversation, as today.
- [ ] A failed read draws nothing (ADR-0088: the band fails closed). The time the extra read adds to each model request is measured on Claude Code 2.1.335 or later and recorded in Notes, together with a latency budget the owner approves and what the plugin does above it (read less often, or not wait for the read); whether to read on every request or at most once per interval is decided from that number.
- [ ] Shown live: in a throwaway headless session with a small compaction window (the method of 0131's live check), one long turn draws the band rising mid-turn, each value equal to the engine's own reading at that request.
- [ ] ADR-0088 gets a dated addendum saying the band also reads during a turn; the CHANGELOG has an `[Unreleased]` entry; fresh-context review (standards and spec axes), local gate (`npm run verify`), local commit.
- [ ] PR with the owner's OK.

## Plan

- [ ] Ground: which plugin hook ends each model request, whether `$.session.usage()` is cheap enough to call on each, and the cost measurement the fourth criterion asks for.
- [ ] TDD the rule in `test/session-plugin.test.js`: red with the owner's numbers and the 0131 post-compaction case.
- [ ] Wire the reading beside the `turn.step` handler in `plugins/agentic-session/hooks/register.mjs`, with how often it reads set by the fourth criterion's measurement; keep `band.mjs` pure.
- [ ] Live check in a throwaway session; ADR-0088 addendum; CHANGELOG entry.
- [ ] Review, gate, PR on the owner's OK.

## Notes

Append-only log. Date each entry. Never rewrite past entries.

### 2026-12-12

Numbered 0134 because 0133 was already taken by task 0133 (branch `fix/release-tests-git-bash`, merged in #208 while this task was being registered); `next-number.mjs` on the `main` of that moment answered 0133. Registered from 0131's "Not in this task" note; nothing implemented.

## Definition of Done

All Acceptance Criteria checked, plus:

- [ ] Local tests pass (or N/A documented in Notes)
- [ ] Code review completed (human or fresh-context reviewer per WORKFLOW §10)
- [ ] No orphan `TODO`/`FIXME` introduced
- [ ] Status updated to `done` and Notes log closes the task
