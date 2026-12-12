# Task `0132`: Clear the dependency audit on `main`

**Status:** done
**Created:** 2026-12-12
**Scope ref:** GUIDELINES.md §12.6
**Evidence ref:** doc/research/0050-ground-deps-audit.md
**Owner:** Alexandre Alvaro
**Execution:** HITL
**Spec ref:**
**Board ref:**

## Context

`npm run verify` fails on `main` at its last step, `npm audit --audit-level=high`: advisories published from 2026-10-27 to 2026-12-04 against `cross-spawn` (one critical, two high, Windows only) and `minimatch` (two moderate), both reached through `eslint`. Every pull request's pre-push gate and CI fail on it, whatever the pull request changes. The smallest change that clears it is the lockfile `npm audit fix` writes without `--force` (GROUND-0050).

## Acceptance Criteria

- [x] `npm audit` on the branch reports `found 0 vulnerabilities`, with `package.json` unchanged and only `package-lock.json` resolving new versions.
- [x] The full local gate (`npm run verify`: lint, format, tests, `security:audit`) passes on the new tree.
- [x] Fresh-context review; findings fixed or logged here.
- [x] Local commit with a CHANGELOG entry; no push.
- [x] PR with the owner's OK on its exact text: #203, whose text the owner approved (recorded by the session that opened it, see Notes); merged, CI green on Ubuntu and Windows, Node 22.13 and 24.

## Plan

- [x] Ground (GROUND-0050).
- [x] `npm audit fix`, lockfile diff read: `eslint` 10.10.0 to 10.17.0, `@eslint/config-array` 0.23.5 to 0.23.7, `minimatch` 10.2.6 to 11.0.12, `brace-expansion` 5.0.12 to 5.1.4, `cross-spawn` 7.0.6 to 7.1.2, `eslint-scope` 9.1.2 to 9.1.3, `@types/estree` 1.0.9 to 1.0.11; `@isaacs/nonrecursive-glob-match` 1.1.0 added; `esrecurse` and `@types/esrecurse` removed.
- [x] Gate, review, commit.

## Notes

- 2026-12-12: `fix/band-reading-after-compaction` (task-0131) hit this audit in its own gate; its diff touches no dependency file. This task lands first so that branch's gate can pass.
- 2026-12-12: local gate on the new lockfile, Windows, Node 25.9.0: `eslint .` clean on 10.17.0, Prettier clean, `npm test` 1773 tests (1755 pass, 0 fail, 18 skipped), eval corpus clean, `npm audit --audit-level=high` `found 0 vulnerabilities`, exit 0. CI's Node 22.13.0 and 24.x legs run on the pull request.
- 2026-12-12: fresh-context review, Standards and Spec, no Blocker. Spec's one Concern was the gate criterion, closed by the run above. Standards' Concern: the CHANGELOG entry records a development-only change, outside ADR-0048's "consumer-visible" wording. Kept: `72b9ad8` logged the same kind of fix under `### Fixed`, and the section already logs a test-runner change. Whether the CHANGELOG admits tooling fixes is a rule for ADR-0048 or GUIDELINES, outside this task. Its two Notes were applied to GROUND-0050: E1 counts vulnerable packages, and the Limitations section no longer states the gate's result ahead of the run.
- 2026-12-12: closed. PR #203 merged at 2026-12-12T20:40:41Z (merge commit `17ec017`) with the four CI legs green (Ubuntu and Windows, Node 22.13.0 and 24.x); `gh pr view 203 --json files` lists `CHANGELOG.md`, `doc/research/0050-ground-deps-audit.md`, this task and `package-lock.json`, so `package.json` is unchanged. Checked again on `origin/main` at `ba15bc6`, after the 1.8.0 release merge: `npm audit --audit-level=high` prints `found 0 vulnerabilities`. The owner's OK is recorded by the session that opened the pull request: its hand-over note of 2026-12-12 says the owner approved the text of both pull requests (this and #204) and the three body sections, and the desktop app's transcript search finds the owner's answer "Aprovo as seções" in that session. That approval is of the text; it is not recorded as an approval of the merge itself, and this session did not re-read the approved draft.
