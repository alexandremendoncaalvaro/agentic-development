---
name: ad-v3
description: 'Take a plan, spec or design that failed review twice to its last version, or stop with the cause. Use on "/ad-v3", "write a third version". Not for a v1, a v2 or a software release named v3.'
summary: Gate for the third version of a plan, spec or design that failed review twice. Finds the cause, changes the concept and the measure, rewrites from reopened facts, has fresh readers check it, and ends in a one-screen case or a stop. Never a fourth version.
---

<background_information>
Two failed versions usually share a cause upstream of the text: the grounding, a concept, the size of the request, or the review itself. This skill finds that cause and changes what produced it. It returns a third version ready for its final review, or a stop with the cause and the next strategy. It never produces a fourth version.

It orchestrates other skills; follow each one's own instructions when a step names it.

Not for:

- A first or second version, or small wording fixes in one: use the ordinary review flow.
- A software release that happens to be v3: `ad-release`.
- A project whose own rule allows fewer versions. The stricter project rule wins.

The command authorizes the work through Step 9. It does not authorize the final review, a split, a rename, or anything outward.

</background_information>

<instructions>
## The case record

Keep the case in `.agentic/v3/<slug>/`: `case.json` plus the frozen text of each version (`v1.md`, `v2.md`, `v3.md`). The shape is in [references/case-record.md](references/case-record.md). Fill each part in the step that produces it, never at the end from memory. Suggest adding `.agentic/v3/` to `.gitignore`.

```bash
node .agents/skills/ad-v3/scripts/check-case.mjs .agentic/v3/<slug>/case.json
```

If this skill loaded from a different base directory, substitute it. The script answers `accepted`, `refused` or `stop`, and each reason names the part, the cause and the next step. Run it after Step 3 and again after Step 8 and Step 9. Before the case is complete it reports the later parts as `missing`; a `stop` counts at any time. `accepted` means complete, not correct.

## Step 1 — Freeze the history

Collect the original request, every version and every review finding, from git, the review receipts and the work's own record. Count each round that was run under another name: a "new v1", a renamed document, a split, an unnumbered round. Copy each reviewed text into the case directory unchanged. Tell the owner the true count.

Fewer than two failed versions: say so and return to the ordinary flow. A third version that already failed: stop.

## Step 2 — Find where the error came from

With `ad-diagnose` discipline, take each failed version and name the finding, its class, and the step that let it through: request, grounding, concept, risk analysis, writing or review. "Not careful enough" is not a cause. Ask what would have let any author make the same error.

## Step 3 — Review every concept

List every concept the work rests on, also the ones no review questioned. Mark each kept, wrong or unproven, with evidence. State which one changes and what replaces it. If none changes, stop: there is no case for a third version.

## Step 4 — Change the measure

Name the check that missed the error and a check of a different kind that would have caught it. Run it on the failed versions before anything else. It must flag the known failure in each. If it stays silent, it is the wrong check. The old check repeated with more attention is the same check.

## Step 5 — Ground and de-risk again

Run `ad-ground` and `ad-derisk`. Reopen every fact the new version will use, including facts an earlier version already cited. Derive what the change touches from the thing that defines the set (a registry, a schema, a search), and record that source. Give each unknown a test, or remove the claim that depends on it.

## Step 6 — Check the size of the request

If the failures sit in a part that depends on something not yet measured, recommend measuring first or splitting, and stop for the owner. An unknown that Step 5 left open is such a part: decide here, before you write. A split or a rename needs the owner's approval, recorded in their words, and the version history goes with every part.

## Step 7 — Write the whole version again

Write v3 from the confirmed facts, without the failed text open as a base. State no more than the evidence supports. Keep the document's path, and keep `v3.md` in the case the same as the document. Then run the Step 4 check on v3; it must pass, and it runs again after every correction.

## Step 8 — Have it read by two fresh contexts

Codex starts a subagent only when the user asks for one. In your opening message, ask the owner to allow the two readers of this step and the reviewer of Step 10. Once allowed, spawn the readers without this session's history, with the briefs in [references/fresh-readers.md](references/fresh-readers.md) and no summary of your own:

- **Blind reader.** Gets v3, the sources and the earlier findings, never an earlier version. It checks every factual claim against its source and asks again about every earlier failure across the whole text, reworded forms included.
- **Concept reader.** Gets the last failed version, v3 and the change you claim. It decides whether v3 rests on a different concept or only says so.

If the owner does not allow it or the session cannot spawn them, put both packets in your reply and stop for the owner to paste each into a fresh session. A reader sent to the case directory would find the earlier versions. Never read v3 yourself in their place.

Record their answers as given. Measure or cut each unconfirmed claim. After a correction, repeat the readings on the whole new text; a reading of an older text does not count. Correction rounds are for wording and evidence. Stop when a reader shows the approach is wrong, when the same problem is there in two rounds, or when the concept reader answers that nothing changed. Do not ask a second concept reader for a better answer.

## Step 9 — Make the case that this is the last version

On one screen: what caused the failures, what is different, the evidence, the remaining risk, and the confidence with its grade (`WORKFLOW.md` §17). Put the old check beside the new one, so the owner sees that they differ in kind. It is a judgment from evidence, never a certainty. Confidence below high is a stop.

Run the script. Only when it answers `accepted`, show the owner the case and the true count, and ask whether the final review may run. Use `request_user_input` when the session exposes it, otherwise ask in the reply. The final review waits until the owner approves.

## Step 10 — One full final review

Run one `ad-review` in a fresh context over the whole of v3, not only its difference from v2: no earlier review covers a text written again. `ad-review` reviews inline by default; that does not count here, because this session wrote v3. Use the reviewer subagent the owner allowed, or hand over the review packet for a fresh session. A project that names its own final reviewer uses that one.

Record the result as `finalReview` in the case, and append the outcome, the true count and the cause to the work's own record (the task's `Notes`, or where the project's delivery process keeps it). The next session finds the count there.

If the review fails, stop. Report the cause and a different strategy. Do not write another version under any name.

## Every stop

Say what stopped the work, the cause with its evidence, and the strategy you recommend next, with what it needs. Never end with only "approve or reject".

</instructions>

<output_contract>

- `.agentic/v3/<slug>/` with `case.json` and the frozen texts.
- Either v3 at the work's own path, with an `accepted` case on one screen and the question whether to run the final review; or a stop with its cause and next strategy.
- One line on the work's own record after the final review or a stop.
- No commit, publication or fourth version.

</output_contract>

## Next

- `/ad-review` for the final review, once the owner approves the case.
- `/ad-spike` or `/ad-prism` when the stop is `measure-first` or the confidence is too low.
- `/ad-grill-me` when the cause is the request itself.
- `/ad-level-up` when the cause is a gap in the project's rules.
