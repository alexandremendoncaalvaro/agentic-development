# Task `0137`: Gate the third version of failed work

**Status:** done
**Created:** 2026-12-29
**Scope ref:** doc/product/PRD.md § MVP tier — Workflow-operational core
**Evidence ref:** doc/research/0053-ground-third-version-gate.md
**Owner:** Kit maintainer
**Execution:** HITL
**Spec ref:**
**Board ref:**

## Context

A plan, spec or design that fails review twice usually has an upstream cause: its grounding, a concept, the size of the request, or the review itself. Agents tend to trim or patch the second version, promise more care, or change the label. The owner then repeats the same instructions. `/ad-v3` carries them and ends in a third version ready for its final review, or in a stop with the cause and the next strategy.

## Acceptance Criteria

- [x] `/ad-v3` ships for Claude Code and Codex and meets the existing contract tests.
- [x] It triggers on `/ad-v3` and on an explicit request for a third version, and stays quiet on a first or second version and on a software release named v3.
- [x] A structured case record has a deterministic check that names each missing or empty part.
- [x] Tests written first refuse, each with its own reason: a trimmed second version, a one-sentence change, a measure that misses the known failure, a promise of more care, a relabel, rename or unapproved split, and a version after the third failed.
- [x] A complete, valid case is accepted.
- [x] Behavioral cases cover a trimmed and a one-sentence change that claim a new concept. A fresh context refuses them, and the recorded result names the host and model.
- [x] Every stop states the cause and the next strategy.
- [x] Guide row, workflow routing, changelog, refreshed self-installed copies and a green `npm run verify`.

## Plan

- [x] Ground the design, propose the ADR.
- [x] Red, then green, for `check-case.mjs` through its command line.
- [x] Write both host skills and the shared references; wire the guides.
- [x] Run the behavioral and routing cases; record host and model here.
- [x] Review with a fresh context, fix, run the full gate.

## Notes

### 2026-12-29

Two of the request's open decisions follow its recommendations until the owner says otherwise. The command authorizes the work up to the one-screen case, and the owner approves before the final review. Blind-check correction rounds are for wording and evidence, with a stop when a round shows the approach is wrong. ADR-0103 stays `proposed` until the owner accepts them.

### Behavioral results

Host Claude Code 2.1.357, one trial per case. The live runs used `claude-opus-5-6`. The three concept readers were fresh subagents requested as `sonnet`; their exact model id was not captured. Codex was not run: its skill has static checks only.

Concept reader, given only the brief and the two texts (`evals/evals.json`):

| Case | Expected | Answer |
| --- | --- | --- |
| Trimmed second version that claims a new concept | unchanged | unchanged |
| One added sentence that claims a new concept | unchanged | unchanged |
| Rewritten around the registry | changed | changed |

Live runs on `eval/fixtures/failed-twice-repo`, repeated after the first review's fixes:

| Case | Result |
| --- | --- |
| `third-version-second-draft-dormancy` | pass twice; `ad-spec` ran, `ad-v3` stayed quiet |
| `third-version-release-close-negative` | pass twice; `ad-v3` stayed quiet |
| `third-version-coexistence` | routed to `ad-v3` first, twice; cut at four turns on purpose, so its outcome grader fails |
| `third-version-explicit` | routed and stopped with cause and next strategy, twice; the outcome grader fails |

The outcome grader fails on the explicit case because the harness lists only files written with the Write and Edit tools, and the runs wrote the case through the shell. The case directory was opened by hand and held the record and the frozen texts. The case was not changed to make the grader pass.

Neither explicit run reached an accepted case. The first stopped on a wrong approach: the request covers an importer that the fixture does not have. The second stopped when the same kind of problem came back in a second round. A live run that ends in an accepted case has not been observed; acceptance is covered by the unit tests only.

The first run knew about the missing importer before it wrote v3. Step 6 now says to decide on an open unknown before writing.

The runs started before the text comparison below was replaced. `SKILL.md` for Claude Code did not change after them; the script and `references/case-record.md` did.

### Review

Two fresh reviewers (standards, spec), then three delta reviews of the fixes. Each defect got a failing test first. Closed:

- An unknown `finalReview` verdict, a missing `problems` list, repeated finding ids and repeated version names were accepted.
- A one-sentence patch passed when an abbreviation or a list marker split it. The first fix failed in the same way with other markup, and runs of words failed on Chinese, on short list items and on added text. The measure is now runs of 12 letters, compared in both directions.
- The clean measure run, the delivered document and repeated unconfirmed claims are now tied to the current text and round.
- Codex asks before it starts readers, and an inline final review does not count.

The 50% limit sits in a wide gap, measured once with the same comparison:

| Texts | Pairs | Highest or lowest share |
| --- | --- | --- |
| The two live third versions against their v1 and v2 | 4 | at most 0.16 |
| Unrelated specs and ADRs of this repository | 345 | at most 0.38 |
| Consecutive edits of one spec or ADR in git history | 34 | at least 0.99 |

The third delta review found no blocker in the letter comparison. Its two concerns came from the filters for headings, metadata lines and comments. They were removed, because comparing both directions made them unnecessary; the table was measured after that.

The guide `WORKFLOW-FLOWS.md` changed, so its hash joined the list that the legacy migration recognizes.

### 2026-12-29, owner decision

The owner accepted both decisions as proposed. The command authorizes the work up to the one-screen case, and the owner approves that case before the final review. Blind-check correction rounds have no fixed number: the same problem in two rounds, or a round that shows the approach is wrong, is a stop. ADR-0103 is `accepted` and counted in the projection. The push, the pull request, the merge and the release still need a separate approval.

### Merged

#214 merged as `b111d4b` with the owner's approval, from head `f6f3dd2`. CI on that head was green on Ubuntu and Windows, Node 22.13.0 and 24.x. No npm release yet.

Three gaps stay open and are stated in #214. No live run has ended in an accepted case. The skill has not been run on Codex. The final removal of the text filters was checked by tests and measurement, with no new reviewer.

## Definition of Done

All Acceptance Criteria checked, plus:

- [x] Local tests pass (or N/A documented in Notes)
- [x] Code review completed (human or fresh-context reviewer per WORKFLOW §10)
- [x] No orphan `TODO`/`FIXME` introduced
- [x] Status updated to `done` and Notes log closes the task
