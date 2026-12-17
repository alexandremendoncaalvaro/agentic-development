---
name: ad-spec
description: 'Draft a feature specification: who, what, measurable success criteria, non-goals. Use when a feature needs a contract before tasks; "write a spec", "acceptance criteria".'
summary: Draft a feature spec at `doc/specs/NNNN-<slug>.md` (Spec Kit-aligned mandatory sections). Layer 4 of the six-layer artifact stack. References parent PRD (`ad-prd`, Layer 3) for product-scope inheritance.
---

<background_information>
Drafts `doc/specs/<NNNN>-<short-slug>.md` for one feature. Status lifecycle: draft → accepted → shipped | superseded by SPEC-NNNN. Spec is the layer-4 artifact in the kit's six-layer stack — Constitution (`AGENTS.md` + `WORKFLOW.md`) → Domain (`CONTEXT.md`) → Product (`doc/product/PRD.md`) → Spec (this skill) → Plan/Decisions (`ARCHITECTURE.md` + `doc/adr/` + `doc/tasks/`) → Code. Multiple tasks implement one spec; ADRs may be driven by spec constraints. The Domain layer (ubiquitous language per Evans 2003) is the source of canonical nouns the spec must use; if the spec introduces a new noun, resolve it through `CONTEXT.md` first. The Product layer (PRD) is the source of target user, product-level success metrics, and cross-feature constraints the spec inherits from.

</background_information>

<instructions>
First run `node .agents/skills/ad-project-state/scripts/project-state.mjs --process` (ADR-0097). When `lifecycleOwner` is `external`, the team's own delivery process owns specs and `process.records.spec` decides. With `external` or no record, show its `handoff` text and write nothing (name the `ownerLabel` when no handoff is given). With `issue-comment`, draft it in the OS temporary directory, show it, and post it with `gh issue comment` on the work item the owner names only after the owner approves; then delete the draft. With `repo-path`, write the file under its `path`.

Step 1 — determine NNNN and slug. Run `node .agents/skills/ad-spec/scripts/next-number.mjs doc/specs` from the consumer root. Use JSON `next`; archived gaps stay unused. Stop until access is resolved when `unreadable` is non-empty, and stop for a numbering decision when `exhausted` is true. If loaded elsewhere, substitute the skill base path. Slug: kebab-case, ≤6 words, derived from the feature title.

Step 2 — confirm scope. The spec captures one feature. If the user's request implies multiple, ask which to write first; the others become follow-up specs. A "feature" here is the smallest user-visible outcome that has its own success criteria — not a task (work unit) and not a binding architectural decision (ADR).

Step 3 — interview to fill. Ask one question per missing field, in this order:
- Context: business context first per ADR-0008. Why the feature exists, the user / constraint / problem it addresses, the cost of not building it.
- User Scenarios: Given-When-Then for the key flows. Each scenario independently testable.
- Functional Requirements: testable statements. Plain bullets (no checkbox — Spec is decision-record per ADR-0030 §1; implementation tracking lives in per-Spec tasks).
- Non-functional Requirements: perf / security / a11y / observability — only when binding.
- Success Criteria: measurable per WORKFLOW.md §1. Plain bullets; pass/fail observable, not aspirational. Per-criterion progress tracking lives in per-Spec tasks.
- Edge Cases: empty inputs, large inputs, concurrent access, missing prerequisites, permission errors. In the optional pilot, for a risky boundary with unclear failure behavior, consider one concrete failure and an unaffected control. State the observable outcome for both. With one invalid file, an atomic batch leaves stored data unchanged while a partial import keeps valid files. Use the agreed policy. Skip this exercise for copy changes or an already covered case.
- Out of Scope: explicit non-goals.
- Open Questions: deferred decisions. Each becomes an ADR or a documented punt.
- Related: ADRs touched, tasks implementing it (lazy), other specs this one supersedes or depends on.

Status starts at draft. Created: today, ISO format. Owner: ask. Do NOT invent values; leave `<TODO>` and ask.

Step 4 — write the file. Path: `doc/specs/<NNNN>-<short-slug>.md`. Use the referenced template.

Stop after writing. Do NOT flip status to accepted — that requires user review.

Step 5 — editing guidance for later turns. Append to Open Questions; close with resolution paragraphs, never delete. Flip Status to accepted on user sign-off; shipped once all per-Spec tasks complete; superseded when replaced. Add tasks to Related as they are created. Implementation tracking (per-criterion progress) lives in per-Spec tasks, not in the Spec. Never rewrite existing prose — append rationale to Open Questions rather than mutating original requirement text.
</instructions>

<template path="doc/specs/NNNN-<slug>.md">
Use the spec template in [references/spec-template.md](references/spec-template.md) — fill its `<placeholders>`; omit sections that do not apply.
</template>

<output_contract>
A single new file at `doc/specs/<NNNN>-<short-slug>.md`. Status draft. Tasks list empty (filled lazily as tasks land). No existing specs modified. No invented values.

Spec is a narrative document but is exempt from ADR-0008's no-dates rule for the same reason ADRs and tasks are: the Status lifecycle and Created field are part of the auditability primitive. Remaining documentation discipline rules apply at write time:
- No emoji anywhere in the file.
- Context is the business-context-first section — why the feature exists before what it does.
- One scope: one feature per spec.
- No speculation. Open Questions go in their named section.
- No commented-out requirements or TODO/FIXME — every deferred item references a tracked work item or lives under Open Questions.
</output_contract>

## Next

- `/ad-ground` for the four-source research pass before code (WORKFLOW §4 + §5).
- `/ad-task` to break the spec into work units; each task carries a `Spec ref` field pointing back to this file.
- `/ad-domain` when scoping resolves vocabulary that must stay canonical across the spec and code.
- `/ad-adr` if scoping the spec surfaced a binding architectural decision.
- Flip Status to `accepted` once you sign off and tasks start being created. Flip to `shipped` after release.
