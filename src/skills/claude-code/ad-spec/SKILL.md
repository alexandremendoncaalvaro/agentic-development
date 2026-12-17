---
name: ad-spec
description: 'Draft a feature specification: who, what, measurable success criteria, non-goals. Use when a feature needs a contract before tasks; "write a spec", "acceptance criteria".'
summary: Draft a feature spec at `doc/specs/NNNN-<slug>.md` (Spec Kit-aligned mandatory sections). Layer 4 of the six-layer artifact stack. References parent PRD (`ad-prd`, Layer 3) for product-scope inheritance.
allowed-tools: Read, Write, Glob, Bash
---

# /ad-spec

Drafts `doc/specs/<NNNN>-<short-slug>.md` for one feature. Status lifecycle: `draft` → `accepted` → `shipped` | `superseded by SPEC-NNNN`. Spec is the layer-4 artifact in the kit's six-layer stack — Constitution (`AGENTS.md` + `WORKFLOW.md`) → Domain (`CONTEXT.md`) → Product (`doc/product/PRD.md`) → **Spec (this skill)** → Plan/Decisions (`ARCHITECTURE.md` + `doc/adr/` + `doc/tasks/`) → Code. Multiple tasks implement one spec; ADRs may be driven by spec constraints. The Domain layer (`CONTEXT.md`, ubiquitous language per Evans 2003) is the source of canonical nouns the spec must use; if the spec introduces a new noun, resolve it through `CONTEXT.md` first. The Product layer (`PRD.md`) is the source of target user, product-level success metrics, and cross-feature constraints the spec inherits from; a feature spec whose target user or success metric contradicts the PRD is drift that `ad-drift` flags.

First run `node .claude/skills/ad-project-state/scripts/project-state.mjs --process` (ADR-0097). When `lifecycleOwner` is `external`, the team's own delivery process owns specs and `process.records.spec` decides. With `external` or no record, show its `handoff` text and write nothing (name the `ownerLabel` when no handoff is given). With `issue-comment`, draft it in the OS temporary directory, show it, and post it with `gh issue comment` on the work item the owner names only after the owner approves; then delete the draft. With `repo-path`, write the file under its `path`.

## Step 1 — Determine NNNN and slug

Run `node .claude/skills/ad-spec/scripts/next-number.mjs doc/specs` from the consumer root. Use JSON `next` as NNNN; it preserves archived gaps. If `unreadable` is non-empty, stop until access is resolved; if `exhausted` is true, stop for a numbering decision. If loaded elsewhere, substitute the skill base path. Slug: kebab-case, ≤6 words, derived from the feature title.

## Step 2 — Confirm scope

The spec captures **one** feature. If the user's request implies multiple features, ask which one to write first; the others become follow-up specs. A "feature" here is the smallest user-visible outcome that has its own success criteria — not a task (work unit) and not a binding architectural decision (ADR).

## Step 3 — Interview to fill

Ask one question per missing field, in this order. Skip the philosophical questions and the questions whose answers are already obvious from the conversation.

* **Context:** business context first. *Why* the feature exists, the user / constraint / problem it addresses, the cost of *not* building it.
* **User Scenarios:** Given-When-Then for the key flows. Each scenario must be independently testable. Multiple scenarios when the feature has more than one path.
* **Functional Requirements:** testable statements. Plain bullets (no checkbox — Spec is decision-record, not tracking; implementation tracking lives in per-Spec tasks). *"User can sign in with email and password"* — yes. *"Authentication should be secure"* — no, that's not a requirement, it's a hope.
* **Non-functional Requirements:** performance, security, accessibility, observability — only the constraints that bind. Plain bullets. Skip when there are none.
* **Success Criteria:** measurable per `WORKFLOW.md` §1. Plain bullets — pass/fail must be observable, not aspirational. *"Loads in under 2 seconds at p95 over 7 days"* — yes. *"Loads fast"* — no. Per-criterion progress tracking lives in tasks; the Spec carries the criteria definitions and a single `Status:` field per ADR-0030 §1.
* **Edge Cases:** empty inputs, large inputs, concurrent access, missing prerequisites, permission errors. In the optional pilot, for a risky boundary with unclear failure behavior, consider one concrete failure and an unaffected control. State the observable outcome for both. With one invalid file, an atomic batch leaves stored data unchanged while a partial import keeps valid files. Use the agreed policy. Skip this exercise for copy changes or an already covered case. Surface them before code is written, not after a bug report.
* **Out of Scope:** explicit non-goals. Anything readers might assume is in scope but isn't. Prevents scope creep without an audit trail.
* **Open Questions:** deferred decisions. Each becomes a follow-up ADR or an explicit punt with a rationale.
* **Related:** ADRs touched by this spec, tasks implementing it (filled lazily as tasks are created), other specs this one supersedes or depends on.

Status starts at `draft`. Created: today, ISO format. Owner: ask. Do **not** invent values — when the user does not know, leave `<TODO>` and ask.

## Interview UX

When the host exposes `AskUserQuestion`, use it for multi-choice prompts (`Status: draft / accepted / shipped`, owner selection from team members, scope-vs-multiple-features confirmation) and for confirmation gates with non-trivial branching. Inline text questions are an acceptable fallback only when the host lacks a structured-prompt primitive (Codex). One question per gate; do not chain three text questions when one `AskUserQuestion` card lists the options.

## Step 4 — Write the file

Path: `doc/specs/<NNNN>-<short-slug>.md`. Use the referenced template.

Stop after writing. Do **not** flip status to `accepted` — that requires user review.

## Step 5 — Editing guidance for later turns

When the user later works on the spec, edit the file by:

* Appending to **Open Questions** (close them with the resolution; never delete them).
* Flipping `Status` to `accepted` once the user signs off and tasks start being created.
* Flipping `Status` to `shipped` after release — once all per-Spec tasks complete.
* Flipping `Status` to `superseded by SPEC-NNNN` when a later spec replaces this one.
* Adding `Tasks` entries to `Related` as tasks are created against this spec.

Implementation tracking (per-criterion progress) lives in the per-Spec tasks, **not** in the Spec itself. The Spec is the contract; tasks track its construction.

Never rewrite existing prose — append rationale to **Open Questions** as a resolution paragraph rather than mutating the original requirement text.

## Template — `doc/specs/NNNN-<slug>.md`

Use the spec template in [references/spec-template.md](references/spec-template.md) — fill its `<placeholders>`; omit sections that do not apply.

## Output contract

A single new file at `doc/specs/<NNNN>-<short-slug>.md`. Status `draft`. Tasks list empty (filled lazily as tasks land). No existing specs modified. No invented values.

The spec is a narrative document but is exempt from ADR-0008's no-dates rule for the same reason ADRs and tasks are: the `Status` lifecycle and `Created` field are part of the auditability primitive. The remaining documentation discipline rules apply at write time:

- No emoji anywhere in the file.
- `Context` is the business-context-first section — *why* the feature exists before *what* it does.
- One scope: one feature per spec. Multiple features implies multiple specs.
- No speculation. Open Questions go in their named section; everywhere else captures decisions.
- No commented-out requirements or TODO/FIXME — every deferred item references a tracked work item or lives under Open Questions.

## Next

- `/ad-ground` for the four-source research pass before code (WORKFLOW §4 + §5).
- `/ad-task` to break the spec into work units; each task carries a `Spec ref` field pointing back to this file.
- `/ad-domain` when scoping resolves vocabulary that must stay canonical across the spec and code.
- `/ad-adr` if scoping the spec surfaced a binding architectural decision worth recording (one decision per ADR).
- Flip Status to `accepted` once you sign off and tasks start being created. Flip to `shipped` after release.
