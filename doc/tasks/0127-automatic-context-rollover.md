# Task `0127`: Roll the context over with a handoff instead of a compaction

**Status:** in-progress
**Created:** 2026-11-21
**Scope ref:** doc/adr/0098-roll-the-context-over-with-a-handoff.md
**Evidence ref:** doc/research/0047-ground-automatic-context-rollover.md
**Owner:** Alexandre Alvaro
**Execution:** AFK
**Spec ref:**
**Board ref:**

## Context

The owner asked on 2026-11-21 that the point where automatic compaction happens today become a handoff, a clear and a resume in the same session, working headless too, with `ad-handoff` updated to that form and the kit update published if it succeeds. Task 0115 delivered the clear-and-continue only behind a button press, off by default, and its file lookup assumes POSIX paths, so it does nothing on Windows and nothing in `claude -p`.

## Acceptance Criteria

- [x] Near the auto-compact point the `agentic-session` plugin, with no keypress, asks for a handoff, waits for the whole file, runs `/clear` and submits the resume prompt in the same window. It is on by default; the plugin option `autoHandoff` or `AGENTIC_AUTO_HANDOFF=off` turns it off. No hook blocks a tool call or a prompt.
- [x] The automatic handoff goes under the home directory (`<home>/.agentic/handoffs/`), with no POSIX `/tmp` and no `TMPDIR`; proven on Windows 11.
- [x] It works in `claude -p`: a long single turn is asked mid-turn, and the clear and resume are awaited inside the turn-end hook. What a long `-p` does at the limit without the cycle is measured and recorded.
- [x] `ad-handoff` has an automatic mode on both hosts: given or stable path, end marker, compact template, no question, no deletion; its "never auto-clear" line agrees with ADR-0098.
- [x] Unit tests cover the cycle's rules and failure cases; one real headless run shows `/clear` and the resume happening, with no compaction.
- [x] Pull request opened with the local gate green and `ad-review` without a Blocker.
- [x] Merged and released through the repository's release process, or the reason for not publishing recorded here.

## Plan

- [x] Spike the engine in `claude -p`; ground and record (GROUND-0047).
- [x] Pure rules in `hooks/auto.mjs`, wiring in `hooks/register.mjs`, test first.
- [x] Skill mode and template on both hosts; dogfood install refreshed.
- [x] Real headless runs; fix what they show; ADR-0098.
- [x] Review, pull request, merge: a fresh-context review and three delta reviews, pull request #195 merged (see Notes).
- [ ] Release: publish a version that contains the cycle to npm and cut its GitHub Release (see Notes, 2026-12-12).

## Notes

### 2026-11-21 — built and proven headless

Three real runs of `claude -p` on Windows 11, Claude Code 2.1.327, shaped the design (GROUND-0047 E5 to E8). The first rolled over once, then a time-based rest let the engine compact and a stale file caused a needless second clear; the rest became "a session resumed already past the start point rests", and a main-loop compaction now drops the pending handoff. In the second the model refused the mid-turn request as a prompt injection; the plugin now adds a system-prompt section that vouches for the labelled request and bounds what it may ask. The third, on the final code with the start point at 55, rolled over three times with no compaction and ended with the task's answer and exit code 0.

Two task-0099 checkpoint tests were red on this machine on `main` too: the test's project sat under the operating system's temp directory, below a user-level kit install, so it was read as project scope. The test now builds its own home and project; without that the pre-push gate could not pass.

Limits recorded, not fixed here: the manual button's file lookup stays POSIX-only (task 0115); Codex, and Claude Code without the plugin, have the skill's `--auto` mode and the Stop nudge but nothing that clears; plain-text `-p` output was not measured, and the stream prints one result per turn, the `handoff written` turns included.

### 2026-11-21 — fresh-context review, both axes

`ad-review` on `origin/main..d8e9826` found no Blocker on either axis. Its Concerns and what was done with each:

- "a refused `/clear` triggers a fresh handoff on every later turn": fixed, a refused clear starts the ten-minute rest (test first).
- "no exclusion between the automatic cycle and the manual button flow": fixed, the mid-turn note is not added while a button press waits for its handoff (test first).
- "handoffs now persist in a permanent home directory with no cleanup": recorded as an accepted trade-off in ADR-0098 and stated in `CONTEXT.md`; no pruning, because deleting a file the owner may resume from is worse.
- "three binding docs now contradict ADR-0098": `ARCHITECTURE.md`, `CONTEXT.md` and `AGENTS.md` updated.
- "The README states a proven result the record does not support": reworded to headless proven, interactive unmeasured.
- "Each tier asks once" against note-then-prompt: ADR-0098 item 2 now says once per channel.
- Minimum builds unverified: ADR-0098 and the README say only 2.1.327 was measured.

Notes taken: the heading check now needs each heading on a line of its own; the wrong record reference in a comment is fixed; `on|true` is documented; the changelog warns that an installed plugin changes behaviour on update. Left open and recorded in ADR-0098: a per-session label, and the stream captures not kept in the repository (GROUND-0047 Limitations). The checkpoint script reading a user-level install above the temp directory as project scope is task 0128. Not verified: whether `$.fs.write` creates the missing parent directory in the refused-`Write` fallback; a failure there is caught, logged and clears nothing.

### 2026-11-21 — delta review of the fixes

`ad-review` on `d8e9826..e1bde87` found no Blocker and one Concern: "the button/auto exclusion works only when the clear-and-continue box is on". Fixed test first: every press now owns the handoff until its turn ends, box on or off, and the automatic cycle adds no note and submits no request meanwhile. `CONTEXT.md` no longer calls the automatic file ephemeral.

### 2026-11-21 — second delta review

`ad-review` on `e1bde87..d7ffc71` found no Blocker and confirmed the exclusion. Its Concern: "`state.pending` can now stay stuck for box-off users", which would leave the automatic cycle silent. Fixed test first: a subagent turn no longer takes the press, and the hold lasts ten minutes at most.

### 2026-11-21 — third delta review, clean

`ad-review` on `d7ffc71..a176b2c` found no Blocker and no Concern on either axis. Notes left as they are: the hold is ten minutes from the press and ten more from the start of the turn that takes it; a press that waits more than ten minutes behind a running turn is dropped, so a clear-and-continue asked with the box on is then not performed and no toast says so; the hold reuses the rest rule's constant. The local gate (`npm run verify`) is green on this state: 1684 tests pass.

The real headless run was repeated on this final code (`a176b2c`, start point 55, Windows 11, Claude Code 2.1.327): three rollovers, each a clear and a resume from its own file, no compaction, exit code 0 and the task's answer last.

### 2026-11-21 — merged, release not published

Merged as pull request #195 (merge commit `bffe105`), with the CI matrix green on Ubuntu and Windows for Node 22.13 and 24. The plugin ships from `main`, so its part is live for installed users.

The npm release was not published. `npm run release -- minor --dry-run` passes and would cut 1.7.0, but npm on this machine is not logged in (`npm whoami` answers `ENEEDAUTH`), and a headless agent cannot log in. No release commit, tag or release pull request was made, so nothing is half done. To finish: `npm login`, then `/ad-release minor` from a clean checkout of `main`. On Windows the release script needs `npm run release --script-shell <path to bash.exe> -- minor`, because `./scripts/release.sh` does not run under `cmd`.

The task stays `in-progress` until 1.7.0 is on npm.

### 2026-11-21 — 1.7.0 tagged, npm publish waits for the one-time password

After the owner logged in to npm, `/ad-release minor` ran from `main` at `ae6859f` with the local gate green. Release commit `8dba3cc` and the annotated tag `v1.7.0` were made, the release pull request #197 was merged as a merge commit (`fe1fdc6`) with the CI matrix green, and the tag is on the remote.

`npm publish`, run from a disposable worktree at the tag after its own `npm run verify` passed, stopped with `EOTP`: the account's two-factor mode is `auth-and-writes`, so a publish needs the owner's one-time password, which a headless agent cannot give. The registry still answers 1.6.0 and no GitHub Release exists, so nothing is half published.

This supersedes the "To finish" line above: do not run `/ad-release minor` again, it would cut 1.8.0. To finish, resume with `/ad-release` on the existing tag `v1.7.0` in a session where the owner can approve npm's browser prompt, or run `npm publish` in a checkout of `v1.7.0` (`main` at `fe1fdc6` has the same tree); then `gh release create v1.7.0 --verify-tag --notes-from-tag`. `ghp`, the GitHub frontend the skill names, is not installed on this machine; `gh` is logged in to the repository owner's account.

Pull request #193 and its remote branch `chore/release-1.7.0` are an older 1.7.0 attempt from 2026-11-12, cut before this task and stalled because CI did not start (account billing lock). It is superseded by #197 and was left open, untouched.

### 2026-12-12 — release state checked, first two interactive cycles recorded

Release, checked now with `npm view @alexandrealvaro/agentic` and `gh`: the registry still answers `1.6.0` as `latest` (modified 2026-10-15), and the newest GitHub Release is `v1.6.0`. The tags `v1.7.0` (release pull request #197, merged 2026-11-22T02:12:23Z) and `v1.8.0` (#206, merged 2026-12-12T21:45:01Z) are on the remote, and `gh release view` finds no GitHub Release for either. So the "release" half of the Plan stays open and the Status stays `in-progress`, as the 2026-11-21 note says. Which publish remains is not decided here: the 2026-11-21 finish steps name `v1.7.0`, `v1.8.0` was tagged after them, and the release pull request #209 for 1.8.1 was open when this note was written. To close it: when npm serves a version at or above 1.7.0 (`npm view @alexandrealvaro/agentic version`), tick the Plan's release item, check the last Definition of Done box and set the Status to `done`. The plugin does not wait for npm: it installs from `main`, and plugin version `ba15bc6dd77f` (the 1.8.0 release merge) is the one installed on the owner's machine.

Why the release is open. Acceptance criterion 7 stays checked through its "or the reason for not publishing recorded here" branch: the 2026-11-21 notes record why 1.7.0 was not published (`ENEEDAUTH`, then `EOTP`). For 1.8.0 the repository records a different reason: task 0133's Context (merged in #208 at 2026-12-12T22:37:17Z, after this branch was cut) says `npm publish` of 1.8.0 failed in `prepublishOnly` because seven tests of `test/release-e2e.test.js` failed under PowerShell. This session did not reproduce that. What stays open is the release item of the Plan and the last Definition of Done box, not an acceptance criterion.

Acceptance criterion 1 rests on the headless runs above. These two interactive observations, both on 2026-12-12 in sessions of the desktop app (both appear in the app's session list and transcript search), are new; neither changes a checkbox.

- A cycle that worked. An orchestrating session on the owner's machine wrote an automatic handoff at 2026-12-12T22:21:08Z, `<home>/.agentic/handoffs/20261212T222108Z-auto-d19d12fa.md` (8.6K, headed "Handoff (automatic)", ending with the `<!-- ad-handoff:end -->` marker), and was then cleared and resumed from it: the resume prompt naming that file is in the session's transcript. Not checked: the plugin version and engine version that session ran, its band reading when the request arrived, and whether a compaction had happened before.
- A cycle that did not. Another session, already archived, began on plugin `7d49aa350f51` and was updated inside the session to `ba15bc6dd77f` (`claude plugin update` printed "from 7d49aa350f51 to ba15bc6dd77f for scope user. Restart to apply changes."; the plugin store records the update at about 21:49Z). The older version has no `hooks/auto.mjs` (where `AUTO_LABEL` is defined) and its `register.mjs` has neither `autoHandoff` nor `auto.cycle`; the newer one has all of them. The owner then told that session a compaction had just happened in it, and the session's own account is that the compaction came before the notice; this note did not timestamp the two against each other. A notice labelled `[ad-handoff auto]` and reading "Context 100% of the auto-compact point" arrived; the label exists only in the newer plugin's `auto.mjs`. The session wrote `<home>/.agentic/handoffs/20261212T215005Z-auto-e3c8f8da.md` (6.5K, end marker present), answered "handoff written", and by its own report no `/clear` and no resume followed.

Cause not diagnosed and not concluded. What is recorded: the newer plugin's label appeared in a session that began on the older plugin, and the update message said "Restart to apply changes"; how that happened is not known. Questions the diagnosis has to answer from the plugin's own debug log in a throwaway session, not from the owner's: whether the turn that wrote the handoff ended with `reason: 'answer'` and a handoff that `handoffReady` accepted; whether `auto.cycle` was dropped by a `session.compact` that ran after the notice (the 0131 note names that reset as predating it); whether the 100% was a reading taken before the compaction. The README says the cycle is proven in `claude -p` and that the terminal and the desktop app "were not measured"; with one success and one failure in the desktop app, that line stays as it is until the failure is diagnosed. A diagnosis task is not opened here.

## Definition of Done

All Acceptance Criteria checked, plus:

- [x] Local tests pass (or N/A documented in Notes)
- [x] Code review completed (human or fresh-context reviewer per WORKFLOW §10)
- [x] No orphan `TODO`/`FIXME` introduced
- [ ] Status updated to `done` and Notes log closes the task
