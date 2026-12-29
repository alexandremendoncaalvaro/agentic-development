# ADR-0103: Gate a third version behind a changed concept and a different measure

**Status:** accepted
**Date:** 2026-12-29
**Deciders:** Alexandre Alvaro
**Related:** ADR-0057 (deterministic steps as bundled scripts), ADR-0085 (effects gated in the skill), ADR-0091 (review the uncovered delta once), GROUND-0053 (evidence)

## Context

When a plan, spec or design fails review twice, agents patch or trim it, promise more care, or change its label. The kit has skills for diagnosis, grounding, de-risking and review, but none that says what must be true before a third version is written, or that a fourth never is.

## Decision

1. **A new skill, `ad-v3`, orchestrates the existing ones** and restates none of them. It ends in a third version ready for its final review, or in a stop with the cause and the next strategy.
2. **A case record is checked offline.** `scripts/check-case.mjs` reads `case.json` and the frozen text of each version. It answers `accepted`, `refused` or `stop`, with a code, a message and a next step per reason. It checks what files can prove, including that the new measure flags each failed version and that both fresh readings were made on the current text.
3. **A fresh context decides whether the concept changed.** The structure check cannot. One reader checks claims without seeing earlier versions. A second reader compares the last failed version with the new one.
4. **The command authorizes the work through the one-screen case.** The owner approves that case before the final review runs.
5. **Blind-check correction rounds are for wording and evidence.** There is no fixed number. A round that shows the approach is wrong, or the same problem in two rounds, is a stop.
6. **The final review covers the whole version once.** ADR-0091's delta scope does not apply, because the text was written again and no earlier review covers it. If it fails, no further version is written under any name.

## Consequences

- The owner types one command instead of repeating the same instructions.
- A third version costs more than a patch. Work whose concept did not change stops early.
- The checker cannot see a version left out of the history, an invented approval or a false reader verdict. The owner's approval of the case is the check on those.
- A third version is refused when half or more of its letters stand in runs of 12 that the failed versions also have, or when that share of a failed version is still in it. On this kit's own records, rewrites reach 16%, unrelated documents 38%, and edits start at 99% (task 0137). A longer text that keeps a large correct part has to be written again too, as the request asks. A rewording that changes most runs passes the comparison; the second reader has to catch it.
- A project rule that allows fewer versions still wins.

## Alternatives Considered

- **Extend `ad-review` with a version counter.** Rejected: review judges a text; this work happens before the text exists.
- **Judge the concept by text similarity alone.** Rejected: a real change of concept can keep many sentences, and a cosmetic one can change many.
- **Count new sentences.** Rejected after two reviews broke it in the same way: abbreviations, list markers, quotes, comments and headings each counted as a new sentence. Runs of words failed next, on scripts without spaces, short list items and added text. Letters in both directions depend on none of these.
- **Let the command also authorize the final review.** Rejected as the default: it saves one stop and gives up the owner's look at the evidence.
- **A fixed number of blind-check rounds.** Rejected as the default: easier to enforce, but it stops work that is converging.
