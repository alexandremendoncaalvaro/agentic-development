---
name: ad-task
description: 'Draft a tracked task with checkbox acceptance criteria and an append-only log. Use on "create a task", "work item", "plan this as a task".'
summary: Draft a new task at `doc/tasks/NNNN-<slug>.md`.
allowed-tools: Read, Write, Glob, Bash
---

# /ad-task

Drafts `doc/tasks/<NNNN>-<short-slug>.md` for one tracked task. Format chosen so status changes via single checkbox toggles and Notes is append-only — cheap, reviewable, idempotent edits.

First run `node .claude/skills/ad-project-state/scripts/project-state.mjs --process` (ADR-0097). When `lifecycleOwner` is `external`, the team's own delivery process owns work items and `process.records.task` decides. With `external` or no record, show its `handoff` text and write nothing (name the `ownerLabel` when no handoff is given). With `issue-comment`, draft it in the OS temporary directory, show it, and post it with `gh issue comment` on the work item the owner names only after the owner approves; then delete the draft. With `repo-path`, write the file under its `path`.

## Step 0 — Scope preflight

Establish the **current repository** before naming or drafting anything. From
the consumer root, run
`node .claude/skills/ad-task/scripts/scope-anchors.mjs` (substitute the skill
base path when loaded elsewhere). Read its JSON: `cwd` and `gitRoot` identify
the target; `anchors` is the complete allow-list of repository-local sources.
If `unreadable` is non-empty, stop until access is resolved.

A new task requires one exact repository-local **Scope ref**: a repo-relative
path to the PRD roadmap line, an existing feature spec, an accepted ADR, or a
root artifact that already defines the work. A board ticket, a global rule,
or a request remembered from another repository does not qualify. `Spec ref`
remains optional because a small task can be directly grounded in the PRD or
an ADR.

Choose an exact entry from `anchors`, then run the same script with that bare
path as its argument. Proceed only when `verification.valid` is `true`. If no
local scope anchor exists, do not write a task. First create or amend the
product, spec, or decision artifact in this current repository; then create the
task against that artifact. Never use a blank, `<TODO>`, or another
repository's path for `Scope ref`.

## Step 1 — Determine NNNN and slug

Run `node .claude/skills/ad-task/scripts/next-number.mjs doc/tasks` from the consumer root. Use JSON `next` as NNNN; it preserves archived gaps. If `unreadable` is non-empty, stop until access is resolved; if `exhausted` is true, stop for a numbering decision. If loaded elsewhere, substitute the skill base path. Slug: kebab-case, ≤6 words, derived from the user's task title.

## Step 2 — Interview to fill

Ask one question per missing field, in this order:

* **Context:** why this task exists, what problem it solves, any assumption being tested.
* **Acceptance Criteria:** measurable conditions. Each is a checkbox; pass/fail must be observable, not aspirational ("loads in under 2s", not "fast enough").
* **Plan:** concrete sequential steps with file paths where applicable. Each is a checkbox. Slice vertically; the one exception is a wide mechanical refactor (rename a column, retype a shared symbol) that breaks so many call sites at once that no slice can land green — sequence it as expand–contract instead: add the new form beside the old, migrate call sites in batches sized by blast radius, then delete the old form once no caller remains.
* **Scope ref:** require the exact repository-local anchor validated in Step 0, with an optional section or roadmap-tier suffix. It is mandatory; a board reference never replaces it.
* **Evidence ref:** leave blank when creating a proposed task unless a durable evidence record already grounds its implementation decision. Before non-trivial implementation begins, `/ad-ground` fills it with the validated `doc/research/NNNN-ground-<slug>.md` receipt; it supplements `Scope ref`, which remains the admission anchor.
* **Owner:** ask.
* **Execution:** `AFK` when the task is specified enough for an agent to execute with bounded context and disjoint write scope; `HITL` when it needs human judgment, taste, external access, or frequent back-and-forth.
* **Spec ref:** ask; leave blank when no spec drives this task. When a feature spec exists at `doc/specs/NNNN-<slug>.md`, link it here so the spec's `Related → Tasks` list reciprocates.
* **Board ref:** ask; leave blank if solo work. It supplements the local Scope ref; it never replaces it.

Status starts at `proposed`. Created: today, ISO format. Notes: empty (filled during execution). Definition of Done section: copy verbatim from the template.

**Do not invent values.** When the user does not know something, leave `<TODO>` and ask. Stop after writing the file — do not start work.

## Interview UX

When the host exposes `AskUserQuestion`, use it for multi-choice prompts (status, owner selection, Spec-ref pick from existing `doc/specs/`) and for confirmation gates with non-trivial branching. Inline text questions are the fallback only when the host lacks a structured-prompt primitive (Codex). Single card per multi-choice gate beats chained text questions.

## Step 3 — Write the file

Path: `doc/tasks/<NNNN>-<short-slug>.md`. Use the template below.

## Step 4 — Editing guidance for later turns

When the user later works on the task, edit the file by:

* Toggling checkboxes (`- [ ]` → `- [x]`).
* Appending to Notes (date each entry, `### YYYY-MM-DD`).
* Never rewriting existing sections.

Status flips to `done` only when every Acceptance Criterion and every Definition of Done item is checked.

A checkbox is checked only after everything it names has actually happened — never in anticipation. Split a bundled step (e.g. "open PR; merge on CI green") into separate items when its parts complete at different moments; a checked box claiming an unfinished step is a false record.

In the optional pilot, if an existing human acceptance step is unclear, name the decision role and what they will inspect before work starts. At acceptance, record the version actually judged. Reuse a decision that still covers the result. A changed capture needs reassessment. A metric cannot supply human judgment. This creates no new approval step.

For a disputed, changed or shared criterion, cite the tested target and result in Notes. When piloting automatic coverage on a local task, follow [the optional proof check](references/proof.md) and run `node .claude/skills/ad-task/scripts/check-proof.mjs <target>` with the task on stdin. Substitute the loaded skill directory for a user installation. Keep the external owner's format when it owns the work. Missing and stale records leave the check pending. Only a current failure is a negative observation. Existing tasks need no migration.

## Template — `doc/tasks/NNNN-<slug>.md`

Use the task template in [references/task-template.md](references/task-template.md) — fill its placeholders; checkbox items stay unchecked until the work actually happens.

## Output contract

A single new file at `doc/tasks/<NNNN>-<short-slug>.md`. Status `proposed`.
Its non-empty `Scope ref` resolves to a repository-local source artifact.
`Evidence ref` is blank unless an existing durable record directly grounds the
task. Notes empty. No existing tasks modified. No invented values.

Task files are decision-record artifacts and are **exempt** from the no-dates rule (Documentation Discipline §2): the `**Created:**` field anchors the task in time and the append-only `Notes` log is dated per entry by design. The remaining Documentation Discipline rules (`WORKFLOW.md` §2) apply at write time:

- No emoji anywhere in the file.
- `Context` is the business-context-first section — *why this task exists* and *what would break without it* before *Acceptance Criteria*.
- One scope: one task per file. If the user's request implies multiple deliverables, ask which to write first; the others become follow-up tasks.
- No speculation. Acceptance criteria must be measurable; do not list aspirational items ("loads in under 2s", not "fast enough").
- `Notes` is append-only and dated per entry — that is the auditability primitive, not a violation of Rule 2.

## Next

- Run `/ad-ground` before non-trivial implementation, then use `/ad-tdd` when behavior is test-expressible. Toggle Acceptance Criteria checkboxes and append to `Notes` as work lands.
- `/ad-review main..HEAD` (or current scope) before merge — the task DoD requires a fresh-context §10 review.
- Flip Status to `done` once every Acceptance Criterion and Definition-of-Done item is checked.
- If the task implements a spec, the spec's `Related → Tasks` list should reciprocate the link.
