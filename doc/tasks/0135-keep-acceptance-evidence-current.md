# Task `0135`: Keep acceptance evidence current

**Status:** done
**Created:** 2026-12-17
**Scope ref:** doc/product/PRD.md § Layer 5 and workflow-operational core
**Evidence ref:** doc/research/0051-ground-acceptance-evidence.md
**Owner:** Kit maintainer
**Execution:** AFK
**Spec ref:**
**Board ref:**

## Context

A checked box can outlive the behavior it describes. A rejected assumption can leave the old plan in force. An optional check should expose stale evidence without forcing existing tasks or an external tracker into a new format.

## Acceptance Criteria

- [x] Both hosts can check evidence by criterion and tested target. Edited text, missing evidence and later failures cannot silently pass.
- [x] Risk and implementation guidance handles invalidated assumptions, unchanged controls and proof of integration without inventing approvals.
- [x] Parallel writers can detect a shared declared path before dispatch. Read-only workers need no declaration.
- [x] Existing tasks need no migration and no automatic hook changes.

## Plan

- [x] Exercise the task check against a disposable task, including negative controls.
- [x] Connect risk retirement, close-out and review to the existing Notes record.
- [x] Check declared ownership before concurrent writes and verify both installed hosts.

## Notes

### 2026-12-17

Baseline at 73c4e18: skills and skill-scripts suites, 974 passed, 13 skipped. Pilot only. Compare a changed expectation against its earlier proof, then an unchanged one against another build. Reviewers still judge the content.

The target is the Git tree of src/skills. Ten focused tests passed. Fresh review found two false positives (a later failure with a different list marker and a commented-out pass). Both reproduced, then failed closed. The second review found no outstanding issues. This covers the local pilot only. No benefit in delivery time has been measured.

- Proof ee37097e9673a0d28503685016d67a6f8f19a491024c33e2e55c8996f944b364 c959cf7ae8a9fb89ed93d7d9534a83e881b13b00 pass test/acceptance-evidence.test.js — changed expectation, target and latest verdict, including malformed controls
- Proof d07abc9b16805ad5ecd67393fab251eae93bea856ffea15e8fd843f4a4afcfd2 c959cf7ae8a9fb89ed93d7d9534a83e881b13b00 pass test/acceptance-evidence.test.js and fresh review of the risk, TDD and review instructions
- Proof f187bbb72b51927db8ad2b57c11f064bfd7766430f6a4ab2f091190e120c9b92 c959cf7ae8a9fb89ed93d7d9534a83e881b13b00 pass test/acceptance-evidence.test.js — parallel writers, readers and malformed paths
- Proof b4ba49dd35eda84473e007abec73661b344d148182c09a1ee2abd7e97e6a451a c959cf7ae8a9fb89ed93d7d9534a83e881b13b00 pass git diff --cached --name-only — no hook, legacy task or task template migration

### 2026-12-17 — Input review before extending the pilot

The earlier review of this task accompanied the implementation. The plan for this extension is being reviewed separately. Keep both new checks advisory and opt-in. Do not change external records, existing default completion rules, dispatch authorization or review policy.

- [x] At a boundary with a material failure risk, ad-spec on both hosts pairs a realistic failure with its observable outcome and an unaffected control. Exercise a mixed batch and a pure copy change, which needs no new failure case.
- [x] Where human judgment already applies, ad-task names the decision role and the exact artifact before execution. Check that a passed metric alone cannot replace the decision and an existing applicable decision needs no repeat.
- [x] Verify both hosts through static contracts and a fresh assessment against these examples, then rerun the local gate. If existing instructions already connect each input to this outcome, drop that addition.

Plan review correction before extending the guidance: identify the role and what it will inspect up front. Bind the actual version only when judged. A changed capture needs reassessment. For a mixed batch, preserve the documented atomicity policy. A failed item may require rolling the whole batch back. The optional guidance applies only when the existing contract leaves these links unclear (WORKFLOW §12 and ad-spec, ad-task at 73c4e18).

On the revised skill tree both host copies flagged all four old observations as stale. The 13 focused tests passed on the revised tree. Both host commands reported a shared path in a two-writer example. Fresh review confirmed the opt-in wording after a correction. The guidance tests check the written contract, with no claim about a model following it in live use.

- Proof ee37097e9673a0d28503685016d67a6f8f19a491024c33e2e55c8996f944b364 c651a7293af59f65b74b7d41bd7674c5252bca64 pass test/acceptance-evidence.test.js — changed expectation, target and latest verdict, including malformed controls
- Proof d07abc9b16805ad5ecd67393fab251eae93bea856ffea15e8fd843f4a4afcfd2 c651a7293af59f65b74b7d41bd7674c5252bca64 pass test/acceptance-evidence.test.js and fresh review of the risk, TDD and review instructions
- Proof f187bbb72b51927db8ad2b57c11f064bfd7766430f6a4ab2f091190e120c9b92 c651a7293af59f65b74b7d41bd7674c5252bca64 pass test/acceptance-evidence.test.js — parallel writers, readers and malformed paths
- Proof b4ba49dd35eda84473e007abec73661b344d148182c09a1ee2abd7e97e6a451a c651a7293af59f65b74b7d41bd7674c5252bca64 pass git diff --cached --name-only — no hook, legacy task or task template migration

Local pilot closed. The full local verification started before the final guidance edits passed with 1,768 tests and 18 skips. All 13 focused cases passed on the final guidance. The pre-push gate checks the committed tree again. No automatic adoption or release is part of this task.

## Definition of Done

All Acceptance Criteria checked, plus:

- [x] Local tests pass (or N/A documented in Notes)
- [x] Code review completed (human or fresh-context reviewer per WORKFLOW §10)
- [x] No orphan `TODO`/`FIXME` introduced
- [x] Status updated to `done` and Notes log closes the task
