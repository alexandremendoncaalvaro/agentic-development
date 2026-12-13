# Task `0133`: Run the release tests under Git's bash on Windows

**Status:** done
**Created:** 2026-12-12
**Scope ref:** GUIDELINES.md §9.5
**Evidence ref:**
**Owner:** Alexandre Alvaro
**Execution:** HITL
**Spec ref:**
**Board ref:**

## Context

`npm publish` of 1.8.0, run from PowerShell, failed in `prepublishOnly` (`npm run verify`): the seven tests of `test/release-e2e.test.js` failed with `EPERM` from `rmSync`. Cause, reproduced: the harness starts `release.sh` with a bare `bash`, and in PowerShell the first `bash` on `PATH` is WSL's `C:\Windows\System32\bash.exe`, not Git's. WSL's bash receives the Windows path without its backslashes and answers "No such file"; WSL then holds the temporary folder it used as its working directory, so the cleanup's `EPERM` hides the real error. In Git Bash and on CI, Git's bash comes first, so the gate passes there. The file is the only caller that starts `bash` by name.

## Acceptance Criteria

- [x] A regression test, run on Windows, puts `C:\Windows\System32` first on `PATH` and runs `release.sh` through the harness; it fails before the fix.
- [x] The harness starts Git's bash, resolved from `git --exec-path`, on Windows, and `bash` elsewhere; the regression test and the other release tests pass.
- [x] `npm run verify` passes from PowerShell and from Git Bash.
- [x] CHANGELOG entry under `[Unreleased]` → `### Fixed`.
- [x] Fresh-context review, Standards and Spec; findings fixed or logged here.
- [x] PR merged with CI green: #208, merged as `00a1181`; CI green on Ubuntu and Windows, Node 22.13.0 and 24.x.

## Plan

- [x] Diagnose: reproduction from PowerShell, 7/7 fail with "No such file"; `where.exe bash` lists `C:\Windows\System32\bash.exe` first.
- [x] Red: regression test.
- [x] Green: resolve Git's bash in the harness.
- [x] Gate from both shells, review, commit.
- [x] PR, merge.

## Notes

- 2026-12-12: red, from Git Bash on Windows: the regression test failed with WSL's `/bin/bash: C:UsersalexaAppDataLocalTempagentic-release-e2e-…scriptsrelease.sh: No such file or directory`, status 127, the error the publish hit. Green after `posixBash()`: the eight release tests pass in Git Bash and in PowerShell, where `where.exe bash` lists `C:\Windows\System32\bash.exe` first.
- 2026-12-12: why `<root>/bin/bash.exe` and not `<root>/usr/bin/bash.exe`: with `C:\Windows\System32` first on `PATH`, the `bin` launcher resolved `date`, `sed`, `find` and `sort` to `/usr/bin`; `usr/bin/bash.exe` resolved `find` and `sort` to System32 and found no `date` or `sed`.
- 2026-12-12: limit kept: on a Windows machine without WSL (no `System32\bash.exe`; the CI runner's image was not checked), the regression test proves only that the harness runs with System32 first on `PATH`, not the WSL case. The red run above is the proof of the WSL case.
- 2026-12-12: gate, Windows, Node 25.9.0, `npm run verify` on `f7b9fcf`: Git Bash exit 0 and PowerShell exit 0, each 1776 tests (1758 pass, 0 fail, 18 skipped). On `00674d9`, PowerShell (`where.exe bash` first: System32): exit 0, the same counts, `found 0 vulnerabilities`; the pre-push hook runs it again from Git Bash.
- 2026-12-12: fresh-context review of `f7b9fcf`, Standards and Spec, no Blocker. Standards Concern, the derived bash path was not checked: fixed in `00674d9`, which throws with the path and `git --exec-path` when it is missing; delta review of `00674d9`, no Blocker and no Concern. Standards Concern and Spec Note, the red run was not shown: logged above. Spec Concern, boxes unticked and gates unrecorded: closed by these Notes. Standards Note, the CHANGELOG entry records a maintainer-visible fix: kept, as task-0132 did.
- 2026-12-12: found on the way, not fixed here: `npm run release` fails in `cmd.exe` with `'.' is not recognized` (issue #207). This release uses `bash scripts/release.sh`.
- 2026-12-12: CI on #208: the regression test ran and passed on both Windows legs and was skipped on both Ubuntu legs. Merged with `--match-head-commit 8c2d2a1`.
- 2026-12-13: open item: 1.8.1 is on npm as `latest` (verified with `verify-published-package.mjs`), but the GitHub Release `v1.8.1` was not created, because no owner approval covered it; the next release approval covers it.
