# Task `0133`: Run the release tests under Git's bash on Windows

**Status:** in-progress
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

- [ ] A regression test, run on Windows, puts `C:\Windows\System32` first on `PATH` and runs `release.sh` through the harness; it fails before the fix.
- [ ] The harness starts Git's bash, resolved from `git --exec-path`, on Windows, and `bash` elsewhere; the regression test and the other release tests pass.
- [ ] `npm run verify` passes from PowerShell and from Git Bash.
- [ ] CHANGELOG entry under `[Unreleased]` → `### Fixed`.
- [ ] Fresh-context review, Standards and Spec; findings fixed or logged here.
- [ ] PR merged with CI green.

## Plan

- [x] Diagnose: reproduction from PowerShell, 7/7 fail with "No such file"; `where.exe bash` lists `C:\Windows\System32\bash.exe` first.
- [ ] Red: regression test.
- [ ] Green: resolve Git's bash in the harness.
- [ ] Gate from both shells, review, commit, PR, merge.

## Notes
