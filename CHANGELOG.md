# Changelog

Notable changes to `@alexandrealvaro/agentic`, newest first — consumers install the published npm version, not `main`, so an unlogged change is invisible to every install. Format per [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org), with `-beta.N` reserved for explicit prereleases. `scripts/release.sh` owns the rotation of `[Unreleased]` into a version heading — do not rotate by hand.

Releases older than 0.19.0-beta.1 predate this file; their record is the annotated git tags and [GitHub Releases](https://github.com/alexandremendoncaalvaro/agentic-development/releases).

## [Unreleased]

## [1.9.0] - 2026-12-30

### Added

- Optional local checks flag outdated acceptance evidence and overlapping file assignments before parallel work. Both Claude Code and Codex keep existing tasks and hooks unchanged.
- Export a private offline HTML briefing in Brazilian Portuguese with `agentic visual <output.html>`. Use `--demo` to explore a separate fictional example.
- `/ad-v3` takes a plan, spec or design that failed review twice to its last
  version, on Claude Code and Codex. It finds the cause, requires a changed
  concept and a different check, rewrites from reopened facts, and has two
  fresh readers check the text. An offline script refuses an incomplete case,
  a trimmed or patched second version, and a fourth version under any name.
  It ends in a one-screen case for your approval, or in a stop with the cause
  and the next strategy.

## [1.8.1] - 2026-12-12

### Fixed

- The release tests start Git's bash on Windows, found through
  `git --exec-path`, instead of the first `bash` on `PATH`. In PowerShell that
  was WSL's, which cannot read a Windows script path, so `npm run verify`, and
  with it `npm publish`'s `prepublishOnly`, failed there (task-0133).

## [1.8.0] - 2026-12-12

### Added

- `WORKFLOW.md` TL;DR gains principle 25, **Three context threads, kept
  apart** (ADR-0102): every piece of context belongs to one thread with one
  reader. A report must make sense to the engineer from their own conversation
  alone, with no file, id, rule number or label they were not shown and no work
  handed back as their task; the agent's work thread reaches the engineer only
  as what it means for their decision; and a reply to a third person reads that
  person's thread first and brings nothing from the other two threads they have
  not seen. `agentic update` carries it into every machine's global instruction
  file. `CONTEXT.md` defines the term.
- New skill `ad-5s`: after a merge it removes the pull request's worktree,
  local and remote branch and the session's temp files, and on demand it
  sweeps the repo or a path (ADR-0101). A bundled script proves each item
  finished first (the exact merged head, squash merges included, or
  reachable from the default branch), re-checks each branch right before deleting it (a lease on the remote, never a force), asks once before deleting, asks what it cannot
  prove, and records each removal with an undo. `/ad-merge` runs it by
  default as Phase 5 (task-0130).
- `ad-hooks` ships an **ask gate** on `Stop` for both hosts
  (`scripts/ask-gate.mjs`, ADR-0099). When a reply ends by asking the owner
  a question with no recommendation, or with labelled options and no
  trade-off, it keeps the turn going once: decide when the evidence settles
  it, otherwise restate the question as a decision card. Loop-guarded by
  `stop_hook_active` and a per-session cooldown; `AD_ASK_GATE=shadow` only
  logs, `AD_ASK_GATE=0` turns it off. Opt-in through `ad-hooks` (task-0129).
- `ad-hooks`' `gate-run.mjs check` exits 0 when the newest gate-run receipt
  covering `HEAD`'s tree passed. `/ad-pr` Phase 1 and `ad-audit` Step 4 cite that run
  instead of running the gate a second and third time on the same commit;
  the pre-push hook still runs on every push (ADR-0100).

### Fixed

- Updated the lint toolchain's lockfile so the dependency audit is clean:
  `eslint` 10.17.0, whose `minimatch` is 11.0.12 (GHSA-g3hv-75wg-m249,
  GHSA-c859-jr93-m5j4), and `cross-spawn` 7.1.2 (GHSA-ghv9-86vm-4v8m,
  GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f). Development dependencies
  only; the published package is unchanged (task-0132).
- `ad-5s` fails closed in three more cases: a GitHub pull request list
  as long as its limit may be cut short, so it proves nothing; a local
  branch named like the merged one that holds none of its commits is
  asked, not deleted; an option given without its value is an error that
  names it (task-0130).
- On Windows `npm test` runs the suite with a temp folder reached through
  its 8.3 short name, as the GitHub runner does, so a short-versus-long
  path mismatch fails locally instead of only in CI.
- `gate-run.mjs` seeds its temporary index from `HEAD`, so a receipt names
  the commit's tree where `core.filemode` is false (Windows). Before, every
  executable was recorded as `100644` and no receipt ever matched a commit
  (ADR-0100).
- The `agentic-session` band no longer shows the fill from before a
  compaction. Right after a compaction the engine still answers the last
  response before it, so the band read about 100% of the auto-compact
  point and kept it until the turn ended (seen at 108.4k of a 400k window,
  where 30% was right). A compaction now drops the reading until the next
  turn ends; a summary computed ahead of time, a skipped compaction and a
  subagent's keep it (task-0131).

## [1.7.0] - 2026-11-21

### Added

- The `agentic-session` band carries a **clear and continue** box, off by
  default and remembered across sessions. With it on, **AD handoff** runs
  `/ad-handoff`, then clears the session and submits a prompt that resumes
  from the handoff file that turn wrote. When the handoff turn did not finish,
  wrote no file or more than one, or the clear is refused, a toast says so and
  the session is left as the handoff left it; when only the resume prompt is
  refused, the toast names the handoff file to resume from (task-0115).
- The `agentic-session` plugin rolls the context over by itself, a handoff
  in place of a compaction: near the auto-compact point it asks for a
  handoff, at a turn's end or inside a long turn, waits for the whole file
  under `<home>/.agentic/handoffs/`, clears the session and resumes from it
  in the same window. It works in `claude -p` and on Windows, is on by
  default, and is turned off with the plugin option `autoHandoff` or
  `AGENTIC_AUTO_HANDOFF=off`; `autoHandoffAt` or `AGENTIC_AUTO_HANDOFF=<1-99>`
  moves the start point (80 by default). A compaction that happens anyway is
  told what to keep (task-0127, ADR-0098).
- `ad-handoff` has an automatic mode, `/ad-handoff --auto [path]`, on both
  hosts: a compact template ending with an end marker, no question, no
  deletion and a one-line answer (task-0127).

### Changed

- The `agentic-session` band appears from 80% of the way to the auto-compact
  point by default, up from 60%; the option still takes 1 to 99 (task-0115).
- An installed `agentic-session` plugin changes behaviour as soon as it
  updates, because it ships from `main`: it now asks for a handoff and
  clears the session by itself near the auto-compact point. Set the plugin
  option `autoHandoff` to false or `AGENTIC_AUTO_HANDOFF=off` to keep the
  band only (ADR-0098).
- `ad-handoff` no longer says a session is never cleared without a keypress:
  the skill itself still never runs `/clear`, and the `agentic-session`
  plugin clears only after the whole handoff file exists (ADR-0098).

## [1.6.0] - 2026-10-15

### Added

- `ad-hooks` ships a command guard on `PreToolUse` (both hosts) that denies
  killing processes by name and a `git commit` chained after a check with `;`
  or a newline, naming the fix in the reason; an exploratory replay of 65,432
  local Claude Code shell calls denied 135 commands, 134 real instances and
  one conservative block. The workflow checkpoint names the owner's
  conversation language and the no-estimate rule when a confirmed voice
  profile defines it, and a shadow `Stop` hook logs replies in another
  language without blocking (task-0121, ADR-0094).
- `ad-release` leaves a release receipt when its plan is approved, in the git
  directory every worktree shares, and its preflight step tells the agent to warn
  when the npm account's two-factor mode does not cover writes. The `ad-hooks` receipt
  gate logs a shadow `release` check before `npm publish` and the GitHub
  release (task-0122, ADR-0096).
- `.agentic/project-sources.json` accepts `schemaVersion` 2 with an optional
  `process` block describing the team's delivery process: who owns the
  lifecycle, where each kind of record goes, issue stages by label and
  milestone reading. `ad-project-state` reports it, marks each issue's stage
  and prints the process alone with `--process` (task-0118, ADR-0097).
- `ad-drift` reports glossary drift: aliases `CONTEXT.md` says to avoid that
  tracked code still uses, and canonical terms nothing uses, reading the
  per-context files of a `CONTEXT-MAP.md`; advisory, judged per hit
  (task-0125).
- Records follow a configured delivery process: the ground validator takes
  `--dir` for a configured research directory and `--draft` for a record
  posted as an issue comment, `cited-records` takes `--dir <kind>=<path>`,
  and `ad-ground`, `ad-research`, `ad-adr` (with date naming) and `ad-commit`
  read the process before writing or citing a record (task-0118, ADR-0097).
- With a configured external lifecycle owner, `ad-task`, `ad-spec` and
  `ad-prd` hand off to the team's process instead of writing, `ad-next`
  recommends by issue stage, `ad-derisk` posts its register on the team's
  work item after approval, and `ad-philosophy` states the rule to work
  inside the team's delivery process (task-0118, ADR-0097).

### Changed

- Every SKILL.md stays under 500 lines and 20,000 bytes; `ad-hooks` moves
  its session-lifecycle tier to `references/session-tier.md`. The ceremonial
  "Confirm regime" step becomes a "Not for" routing list (or a named
  preconditions step where it held real checks), the outdated Codex
  auto-trigger warning is gone, and `ad-project-state` leaves the Claude Code
  `/` menu (task-0120).
- Every skill description is at most 200 characters, use case and trigger
  phrases first, the same on both hosts: the skill listing falls from about
  13,600 to 7,099 characters per host (task-0120, ADR-0093).
- `ad-tdd` and WORKFLOW §16 refactor on green in every cycle, treat
  duplication as a hint, and add discovered tests to the list, as in Kent
  Beck's Canon TDD; `ad-domain` groups terms by relation instead of
  alphabetically and allows a lead sentence plus two of scope (task-0125).
- Evidence is graded from a starting tier, after GRADE: Measurement starts
  High, Primary Medium, Secondary and Single Low, Opinion Very-low; five
  factors lower a claim and a raise needs a stated reason; a normative claim
  is a design choice. A ground record names its stakes, and the validator
  then requires each claim's tier and an `Upgrade:` line for a grade above
  its start; a low and reversible record may leave claims ungraded. Records
  without stakes keep the earlier rules and get a warning. `ad-research`
  gains an Assess step (task-0123, ADR-0095).

## [1.5.0] - 2026-10-15

### Changed

- The host-global rules file (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`)
  carries only the TL;DR of `WORKFLOW.md` inline, with the full text's path,
  instead of importing the whole file: about 49 KB less in every Claude Code
  session, and the Codex file, whose import Codex never expanded, now holds
  the summary text itself. An earlier import block or an unedited summary
  block is refreshed on `init` and `update`; a hand-edited one is kept and
  reported (task-0119, ADR-0092).
- The shadow receipt gate expects an audit receipt only when the branch
  changes a path listed under `auditPaths` in `.agentic/gates.json`, and
  counts a delta review (`Base-SHA:`) only when its base is an ancestor of
  its target and is covered by an earlier review; the workflow checkpoint
  asks for review of uncovered work and the delta after a fix, and an audit
  only for high-risk or uncovered risks (task-0117, ADR-0091).

### Fixed

- The `agentic-session` band's **AD handoff** button runs `/ad-handoff`; it
  did nothing in the desktop app, and a refused run now shows a toast
  (task-0116).

## [1.4.1] - 2026-10-09

### Fixed

- The work-in-progress briefing compares the work against the repository's
  default branch, as `/ad-project-state` resolves it, instead of a hard-coded
  `main`, so it names the active task and the plan-approval order in a
  repository whose default branch has another name (task-0114, ADR-0090).
- The `/ad-next` survey counts the commits ahead of that same base branch and
  names it as `git.base`, instead of always counting against `main`
  (task-0114).

## [1.4.0] - 2026-10-09

### Changed

- `/ad-audit`'s re-audit rebuilds every group handoff's rule text from the
  files at the re-audit target and names that SHA, instead of reusing a prior
  pass's handoff (task-0112, ADR-0047).
- `/ad-review` and `/ad-audit` write their handoffs with the host's file-write
  tool or a program that writes the bytes as given, never with `echo` or an
  unquoted heredoc, which can rewrite escapes or run an embedded diff's
  backtick spans (task-0098, ADR-0036).
- `/ad-project-state`'s packet reports the checkout's branch or detached
  state and how far it is ahead of or behind its default branch's
  remote-tracking ref, from local refs only; `/ad-next`, `/ad-roadmap` and
  `/ad-brief` carry a detached or behind checkout as a confidence limit
  (task-0100, ADR-0079).
- The `ad-hooks` workflow checkpoint ends with the installed kit version and
  scope, read from the nearest project install at or above the session's
  directory or else the user's state file, so an agent on a stale install
  sees it; a value that is not version-shaped is never echoed, and an
  unreadable state file is reported as unknown with its reason (task-0099,
  ADR-0074).

### Fixed

- `update` removes a file a kit skill no longer ships when the installed copy
  is unchanged, and keeps and reports one the user edited (`!`), instead of
  leaving the stale copy behind; a file that moved to another skill is left
  alone (task-0101).
- The repository's leak-guard reads the denylist from the main worktree as
  well as a linked one, and says so when it finds none or cannot locate the
  main worktree, so a commit from a worktree is checked against the same list
  (task-0113, ADR-0033).

## [1.3.0] - 2026-10-08

### Added

- `/ad-next` ships `scripts/briefing.mjs` on both hosts: one JSON briefing of
  the active task (and the rule that chose it), its open plan, acceptance and
  Definition of Done items, the deviations its Notes record, whether the plan
  approval preceded the first implementing commit, roadmap progress, and the
  session's receipt-gate shadow result; it says what it cannot tell instead of
  guessing. The `agentic-session` pane and `/ad-brief` read it
  (ADR-0090, GROUND-0043, task-0111).
- The `agentic-session` plugin adds `/agentic-briefing`, which opens that
  briefing in a pane: the task and its status, the next plan step, progress
  bars, health marks for plan approval, deviations and the gate, and the open
  items as checklists. It runs the installed script on session start, after
  each turn and after a compaction, and draws nothing when the script is absent
  or fails; the band keeps only the context reading (ADR-0090, task-0111).

## [1.2.0] - 2026-10-08

### Added

- `/ad-hooks` ships a shadow receipt gate on both hosts (ADR-0089): after the
  local CI-mirror command passes, `scripts/gate-run.mjs` records a receipt
  keyed to the working copy's git tree, and `scripts/sequence-gate.mjs`, wired
  on `PreToolUse` for Bash, logs before `git push` and `gh pr create` whether
  that receipt is fresh. It never blocks and prints nothing; enforcement waits
  on a measured shadow run (RESEARCH-0037, GROUND-0038, task-0107).
- The shadow receipt gate also checks review and audit receipts before `gh pr
create`, `gh pr ready` and `gh pr merge`, one evidence line per check. A
  review or audit counts when the commit it names has HEAD's tree or differs
  only in receipt-neutral paths, so rewording or amending a reviewed commit
  keeps it fresh. `.agentic/gates.json` can turn a check off, or replace the
  review receipt by a bounded local command that reads a bot's review for the
  head commit (GROUND-0040, task-0108). A chained command now runs the checks of
  every landing action in it, each once.
- The shadow receipt gate checks the publish receipt before `gh pr comment`,
  `gh issue comment`, `gh api` comment calls and a Slack chat send (wired from
  both hosts' documentation, not yet observed on a live send): after the
  owner approves a text, `/ad-publish` records the SHA-256 of its normalized
  body with `scripts/publish-receipt.mjs`, and the gate compares the outgoing
  body with it. `githubCommands` in `.agentic/gates.json` names the wrappers a
  repository runs `gh` under (GROUND-0041, task-0109).
- An optional Claude Code companion plugin, `agentic-session`, published from
  this repository's marketplace: a context band above the prompt that appears
  once the session reaches a configurable share of the auto-compact point (60%
  by default), with an **AD handoff** button that runs `/ad-handoff`. Install
  with `claude plugin marketplace add alexandremendoncaalvaro/agentic-development`
  and `claude plugin install agentic-session@agentic-development`; it is not
  part of the npm package (ADR-0088, amending ADR-0041; RESEARCH-0036;
  task-0104).

### Changed

- Practices from the kit's reference skill repositories, adapted in the kit's
  own words (RESEARCH-0032, task-0097): `/ad-diagnose` redacts secrets before
  showing commands or artifacts, minimises the repro until every element is
  load-bearing, and closes Phase 1 only on a red-capable command it has
  already run; `/ad-pr` bodies may carry before-and-after `Evidence`, a
  `Merge danger` line (one-way or two-way door, blast radius), and one small
  diagram; `/ad-tdd` names the tautological test; `WORKFLOW.md` §6 and
  `/ad-task` name expand–contract as the exception to vertical slicing;
  `/ad-level-up` reads session transcripts as a candidate source and routes a
  mechanically checkable violation to `/ad-hooks` or a lint rule instead of
  rule text.
- Codex skill bodies no longer say Codex has no structured-question tool; they
  use `request_user_input` where the session exposes it, with inline numbered
  text as the fallback (RESEARCH-0033 E10, task-0097).

## [1.1.0] - 2026-10-06

### Added

- `/ad-hooks` session-lifecycle tier gains a fourth member, the
  handoff-chip `PostToolUse` reminder on both hosts: when a handoff file is
  written under `agentic-handoffs/`, with or without `/ad-handoff`, the model
  is told to offer the one-click resume chip where the host has one, or the
  path and a fresh-session prompt where it does not (observed on Claude Code;
  documented, not yet observed, on Codex); `/ad-handoff` on Claude
  Code makes the chip a numbered report step (ADR-0087, GROUND-0034,
  task-0096).
- `/ad-commit` on Claude Code and Codex bundles `cited-records.mjs`, a
  read-only probe that reports, for every record a draft commit message
  cites (`GROUND-`, `RESEARCH-`, `PRISM-`, `ADR-`, task, and spec ids),
  whether it is already committed (and whether it carries an uncommitted
  edit), staged in this commit, only on disk, only in history, or not found. Phase 3 uses it so a message says a
  record was "recorded alongside" when it lands with the work, instead of
  claiming it came first (task-0092).
- `/ad-hooks` session-lifecycle tier gains a third member, the
  `PostToolUse` artifact-validator gate, wired on Claude Code and Codex:
  after a skill writes a `GROUND-` or `PRISM-` record under `doc/research/`,
  the gate runs the record's own validator and, on failure, shows the
  validator's message and a reproduction command to the model inside the
  turn (exit 2, stderr); a pass is silent, every governed firing leaves one
  evidence line outside the working tree, and `AD_ARTIFACT_GATE=0` turns it
  off (ADR-0083, Spec 0008, task-0083).

### Changed

- `/ad-audit` runs the repository's full verification gate once, before the
  reviewers start, and hands every group its result as a `Gate:` line; the
  `audit-group-reviewer` briefs on both hosts now cite that result and run
  only the narrowest tests for the files they ground, so parallel reviewers
  no longer each start the whole suite in one worktree (task-0093).
- `/ad-tdd` plans a stateful unit (a tracker, latch, observer or
  coordinator) with a state × event table that includes the same-instant,
  tie and boundary variant of each event, and sweeps operator mutations over
  that unit before its first publication, treating every survivor as a
  missing test until a distinguishing input has been searched for; the
  `/ad-prism` methodology asks that a measure drawn from an already-emitted
  instrument be computable from the fields that instrument actually carries;
  WORKFLOW.md §16 carries the same two TDD steps (task-0089).
- `/ad-pr` and `/ad-merge` are model-invocable again: the agent may run them
  when the work is ready, and each skill asks for the owner's approval before
  the outward step (push and draft for `/ad-pr`, the merge on every path for
  `/ad-merge`), instead of the host refusing the call outright; on Codex the
  `/ad-audit` and `/ad-review` descriptions lose a few redundant words so
  the listing budget still holds (ADR-0084, amending ADR-0073, task-0087).
- `/ad-ground` record validator messages now name the line that satisfies
  each rule (`- **A1:** <citation> (accessed <YYYY-MM-DD> via <method>)`,
  `### E1 — <claim>`, `**Strength:**`, `**Provenance:**`, the metadata
  lines and section headings), so a model that receives them through the
  artifact-validator gate, or a contributor reading the JSON report, can
  correct the record from the message alone (Spec 0008 R3, ADR-0070,
  task-0086).
- `/ad-review` now persists both reviewers' reports verbatim to
  `.agentic/reviews/<ISO>-<scope>-verdicts.md` at review time, beside the
  handoffs it already wrote, so a "review found X" claim has a contemporaneous
  artifact instead of a reconstruction (ADR-0007, task-0078).
- `/ad-prism` durable plans carry the research-layer header (`PRISM-NNNN`
  title, `Status`, `Decision ref`) and dated sources, the same provenance
  discipline as `/ad-ground` and `/ad-research` records (ADR-0077, ADR-0008,
  task-0078).
- `/ad-ground` record template asks a measurement on a locally installed
  third-party artifact to name the artifact's public release identity and
  version and a reproduction command that runs on the CI platforms' shells
  (ADR-0070, task-0078).

### Fixed

- Six skill descriptions (`/ad-adr`, `/ad-research`, `/ad-skill`, `/ad-spec`,
  `/ad-subagent`, `/ad-task`) on both hosts no longer carry angle-bracket path
  placeholders such as `<slug>`, which the Agent Skills field requirements
  forbid and which a claude.ai upload or marketplace sync rejects; a test now
  blocks tag-like text in every description, and `/ad-skill` tells authors the
  rule (task-0095).
- `/ad-spike` on Claude Code drafts the spike-outcome ADR from `/ad-adr`'s
  canonical template instead of its own skeleton, which lacked the
  `Status`, `Date`, and `Deciders` lines and the `Alternatives Considered`
  section; rejected techniques now go under `Alternatives Considered`, as on
  Codex (task-0090).
- The pre-commit `changelog-gate` now watches `package.json`, which npm
  publishes regardless of the `files` field, so a scripts, dependencies,
  engines, or bin change without a changelog entry gets the reminder
  (ADR-0081, amending ADR-0048).

## [1.0.0] - 2026-09-15

### Added

- `/ad-project-state` lets state-reading skills combine the repository baseline
  with explicitly configured, bounded GitHub issue and pull-request metadata.
  Machine mappings follow exact Git remotes across worktrees; project contracts
  may override them. Source roles, provenance, freshness, and partial failures
  remain visible, while no-configuration projects keep repository-only behavior.

### Changed

- Define the stable 1.0 quality boundary: Node 22.13+, Node 22/24 CI, supported GitHub Actions, stable SemVer release increments, and one local/CI/prepublish verification command (ADR-0078).
- Establish ESLint and Prettier as the maintained JavaScript baseline and correct the dead bindings, redundant assignment, and lost error causes that the first lint pass exposed.

- `/ad-prism` now selects evaluation setting, claim type, study design, evidence
  source, and assurance rigor independently, so a bounded local, staging, or
  field evaluation can stop when it answers its decision instead of implying a
  mandatory maturity ladder. Durable plans record each method source's
  contribution, adaptation, and retained limit, and a frozen three-arm protocol
  can compare replacement readiness without treating a reference skill as
  ground truth.

### Security

- Gate high- and critical-severity dependency advisories through `npm run verify`; record the existing GitHub secret-scanning, push-protection, and local leak-guard boundary (ADR-0078).

### Fixed

- `/ad-review` fresh-context reviewer contracts now direct verification
  artifacts outside the target repository, require temporary-file cleanup, and
  require repository status to remain unchanged.
- Optional Prism domain adapters apply only when an evaluation matches their
  declared scope. Out-of-scope requests use the generic method without echoing
  unrelated project vocabulary.

## [0.20.0-beta.11] - 2026-09-14

### Added

- `/ad-brief` provides a private, read-only decision-maker briefing for someone
  returning to a session. `/ad-roadmap`, `/ad-rules`, and `/ad-handoff` compose
  the same brief contract so project state, direction, blockers, and genuine
  owner decisions are explained consistently without turning private context
  into publication source material.
- `/ad-prism` adds a host-neutral, decision-focused evaluation method with
  explicit claims, evidence, measures, decision rules, assurance levels, and
  fit-for-purpose validation. Projects may add an optional local domain adapter;
  the generic method remains usable when no adapter exists.
- `/ad-hooks` session-lifecycle tier gains a `UserPromptSubmit` workflow
  checkpoint (ADR-0074): a zero-dependency script that prints the kit's
  pipeline as a short imperative checklist on every prompt (de-risk or
  sharpen, ground, TDD, review per slice, audit per block, commit, `/ad-handoff`),
  always exits 0, and is silenced with `AD_WORKFLOW_CHECKPOINT=0`. The
  scaffold now resolves hook script paths from the skill's installed directory
  instead of a project-relative constant that a user-scope install lacks.

### Changed

- `/ad-roadmap` now opens with a plain-language thirty-second overview of the
  main delivery front, current work, next front, progress, and blockers. Its
  full roadmap uses standard checked and open Markdown tasks, expands active
  work into nested completed and remaining steps, and keeps tiers,
  percentages, and artifact identifiers as supporting evidence. Unqualified
  requests use the project-wide roadmap; an explicit task request uses a
  separate task-and-subtask template without mixing in the rest of the plan.
- Personal voice profiles can now define a closed pair of BCP 47 language
  preferences: `conversation` for direct owner communication and approval
  previews, and `publication` for outward text. `/ad-voice`, `/ad-publish`, and
  `/ad-report` honor one-request overrides, adapt across languages with a
  meaning-preservation check, and require approval of the exact final outward
  text. Private owner-agent deliberation remains excluded unless explicitly
  promoted for publication.
- Every skill now declares its invocation class (ADR-0073). Nineteen
  user-invocable skills set `disable-model-invocation: true` (Claude Code) and
  `allow_implicit_invocation: false` (Codex), so their descriptions leave the
  host's skill listing; the twenty-six model-invocable skills carry trigger-first
  descriptions capped at 350 characters and about 7,500 characters in total, inside the
  8,000-character listing budget that previously truncated a third of the kit.
  Descriptions are held to the 1,024-character specification maximum.
- Claude Code skills now share the kit's Markdown workflow skeleton, explicit
  output and next-stage contracts, one numbered heading vocabulary per skill,
  and direct-tool pre-approvals that match the instructions. The authoring skill
  also distinguishes the 1,024-character specification limit from Claude Code's
  1,536-character listing cut and records both invocation classes.
- The bundled GitHub proposal template now treats its structure as a silent
  coverage check for straightforward reversible decisions. Already-complete
  short prose is preserved; headings, checklists, and explicit authorization
  framing appear only when they add decision-relevant clarity.

### Fixed

- `/ad-rules` now validates the composed decision-maker brief before returning,
  while `/ad-brief` distinguishes evidence-settled choices, genuine owner
  judgments, and completed decisions with an auditable evidence trail.
- Updated the test suite's `js-yaml` development dependency to 4.3.2, the first
  patched release for GHSA-2883-xcg3-v3hh.
- Skill `Next` breadcrumbs now expose the complete workflow routing chain on
  both hosts: grounding and tasks lead into TDD or TDG, implementation and
  review lead into commit, PR, audit, and merge, and domain, roadmap,
  diagnosis, and value-challenge hand-offs are reciprocal. A table-driven
  source test keeps every required edge present for Claude Code and Codex.
- The skill enumerator (`bundledSkills` and the test helper) ignores
  dot-directories under `src/skills/<host>/`; a plugin's `.slim/` state directory
  no longer installs or tests as a skill.
- `/ad-drift` now reads every repeated `Amends` and `Amended by` field on an ADR,
  avoiding false unpaired-relation findings when one decision amends multiple
  records.
- `/ad-spike` hands staging and DCO-signed commits to `/ad-commit`; host-specific
  subagent summaries, inline documentation references, and authoring metadata no
  longer advertise the wrong host or bypass the kit's commit discipline.

## [0.20.0-beta.10] - 2026-09-02

### Changed

- `/ad-release` now accepts one SHA-256-bound approval for the complete release
  plan. Unchanged direct steps and delegated PR/merge actions proceed without
  repeated confirmation, while target drift, technical gate failures, and
  irreversible-state ambiguity still stop execution. Per-stage approval remains
  available as a fallback.

## [0.20.0-beta.9] - 2026-09-02

### Changed

- `/ad-publish` now supports compact Slack, Discord, GitHub issue, and pull-request
  replies. It separates private owner-agent deliberation from publishable content,
  grounds material claims, answers the pending thread delta first, and selects
  only formatting supported by the exact posting surface. `/ad-voice` enforces the
  same context boundary and brevity after naturalization.

## [0.20.0-beta.8] - 2026-08-26

### Added

- `/ad-publish`, `/ad-report`, and `/ad-template-tune` add example-grounded
  publication and reporting workflows on both hosts. Drafting resolves approved
  project-over-machine-over-bundled templates, preserves factual invariants, and
  composes voice, research, PR, and artifact capabilities through their existing
  gates. Template curation remains a separate human-approved writer whose atomic
  changes bind the candidate, layer, and visibility; project templates stay
  machine-local by default through filename-scoped exclusions.

### Changed

- `/ad-publish` and `/ad-report` now repeat `/ad-voice` after every text change
  and return only the final naturalized result. `/ad-voice` always applies the
  confirmed personal profile plus either the installed Humanizer or a bundled
  compatibility baseline covering all 33 Humanizer 2.9.1 failure classes, with
  held-out receipts for both execution paths.

## [0.20.0-beta.7] - 2026-08-21

### Changed

- `/ad-voice` now silently audits every active personal-voice pattern before
  returning a draft, revising unmet instructions while preserving factual and
  destination constraints. The audit remains private unless an override would
  otherwise make the result misleading.

## [0.20.0-beta.6] - 2026-08-19

### Added

- `/ad-ground` now persists a versioned, claim-to-source evidence receipt for
  every material implementation decision. The receipt links to its governing
  task, spec, or ADR; its byte-identical host validator checks the source map
  and reports unreadable content instead of silently omitting it. A structural
  pass intentionally does not certify external source truth: review reopens
  every cited source.

### Changed

- `/ad-handoff` keeps the complete rules, artifacts, roadmap, and live state in
  its session packet while a resumed session shows only a short preparation
  receipt and a plain-language executive brief. The brief explains the final
  objective, roadmap position, current focus, definition of done, and only the
  judgment calls that genuinely need the maintainer.

## [0.20.0-beta.5] - 2026-08-14

### Changed

- `update --scope project --migrate-legacy` now gives prior project-local
  installations a safe, previewable path to the global kit: it removes only
  state-recorded pristine skills, exact historical Constitution copies, and
  the bounded generated skills section while preserving divergent files.

## [0.20.0-beta.4] - 2026-08-14

### Changed

- The default `init` and `update` installation is now user-scoped: skills and
  the Agentic Development constitution live in the user's global host
  directories, while a project-local materialization is an explicit
  `--scope project` exception. This prevents shared repositories from
  receiving kit-owned workflow files by default. Package-executed update
  commands also pin `@latest`, so a stale globally installed binary cannot
  shadow the published kit.

## [0.20.0-beta.3] - 2026-08-13

### Added

- `ad-voice` and `ad-voice-tune` add a private, machine-local personal voice
  layer on both hosts. Application is read-only and preserves factual invariants;
  calibration separates owner identity, community accommodation, and situational
  context behind source-read and per-delta write approvals. A shared deterministic
  script resolves, validates, and atomically writes the derived-only profile.
- `ad-community-docs` scaffolds or audits GitHub-conventional `CONTRIBUTING.md` and `SECURITY.md` on both hosts. It deterministically detects existing documents in the root, `.github/`, and `docs/`, preserves local policy, and asks maintainers only for security policy facts the repository cannot establish.
- `ad-drift` now reports deterministic AGENTS-to-GUIDELINES reciprocity facts for the four operational sections. It accepts designated pointers and identifies a mapped section that omits its pointer, while ignoring Markdown code examples and surfacing unreadable root documents.
- `agentic uninstall` removes only exact files recorded in the project state, preserves locally edited managed files by default, supports a no-write `--dry-run`, and requires both `--yes` and `--force` to remove a local edit unattended. It deliberately leaves host directories and project-facing root documentation in place for manual ownership review.
- `/ad-update` gives Claude Code and Codex a session-native path to preview and, when explicitly requested, safely apply the current project's Agentic Development update. It routes through the state-aware CLI, never infers `--force`, and exposes preserved edits or migration actions rather than hiding them.

### Changed

- The installer now materializes every bundled skill for each selected host (ADR-0064), rather than asking for a `poc` / `solo` / `team` / `mature` profile. Bare `init` still installs both hosts; `--agent` restricts hosts only. The profile command and state field are removed, legacy state is migrated on the next update, and skills choose relevance from the request and repository rather than installer metadata.
- Public onboarding documentation now leads with project installation, update, global CLI, user-level setup, and `/ad-next`; detailed installation, workflow, and skill references live under `doc/guides/`.
- Pre-1.0 `-beta.N` releases now publish on npm's default `latest` dist-tag
  (ADR-0066), so an ordinary package install receives the current kit version.

### Fixed

- `/ad-task` now requires a validated repository-local `Scope ref` before it
  creates a task (ADR-0067, both hosts). Its deterministic anchor probe lists
  only root definition documents, product artifacts, feature specs, and
  accepted ADRs; external paths and a Board ref alone cannot establish task
  ownership. `/ad-next` now reports unfinished tasks lacking a local Scope or
  Spec reference as orphans, while completed legacy records remain history.
- `update` now applies declared skill-name migrations safely: a retired skill is removed only when its exact known files still match a saved or historical kit fingerprint. A local edit preserves the whole retired skill rather than leaving a half-deleted customization.
- **Two bundled skill scripts behaved differently on Windows.** `ad-hooks`' `detect-hooks` emitted `.github\workflows\x.yml` into output it documents as stable JSON facts, where every other repo-relative string it reports is forward-slash, so a consumer comparing or quoting those strings got a different answer per platform. And the `AGENTIC_GH` wrapper seam in `ad-pr`/`ad-merge`'s `gh-preflight` was unusable on Windows at all: an executable wrapper cannot be authored there without compiling a binary, since a `.cmd` raises `EINVAL` when spawned without a shell (the CVE-2024-27980 mitigation) and reaching for a shell would re-parse arguments carrying user-supplied PR numbers and URLs. A Node script now counts as a wrapper and runs under the process's own node binary: still shell-free, and the same seam on both platforms.
- The `ad-audit` skill and its `audit-group-reviewer` brief (Claude Code) linked ADR-0052 with a path authored against this repo's source layout. It resolves here, where the source sits under `src/skills/claude-code/ad-audit/`, and points outside the target repo entirely once the skill installs to `.claude/skills/ad-audit/` — five levels up from an installed agent brief lands above the drive root. Both now carry the bare `ADR-0052` reference the Codex twins already used. A new guard fails any skill-source relative link that climbs above the skills root, which is the level installation flattens to, so the class cannot ship again unseen.

## [0.20.0-beta.2] - 2026-08-11

### Added

- Deterministic P2 workflow probes (ADR-0057, both hosts): `ad-hooks` detects the project stack, hook runner, and CI-versus-pre-push drift; `ad-adr`, `ad-spec`, `ad-task`, and `ad-spike` share next-artifact numbering; `ad-pr` and `ad-merge` share GitHub/Git preflight; `ad-architecture`, `ad-bootstrap`, `ad-diagnose`, and `ad-guidelines` read project signals; and `ad-rules` resolves the host's global rules. The zero-dependency Node scripts have expected-output coverage and preserve unreadable-file facts in structured output.
- `ad-release` (ADR-0063, both hosts, `solo` / `team` / `mature`): an explicitly confirmed npm release workflow around the configured local release script. It preserves the tagged release commit through `ad-merge --release`, checks local package and Git facts through byte-identical deterministic probes, publishes only from a disposable tag-pinned worktree, and resumes partial releases without retrying immutable npm publication.
- **Evidence-graded research & discovery methodology** (ADR-0058 / 0059 / 0060 / 0061, both hosts): a shared grade-of-evidence primitive plus two new skills. `WORKFLOW.md` gains §17 "Grade the Evidence, Not Just the Coverage" — a two-axis primitive (Axis 1: the E1–E5 source-strength hierarchy with provenance and a side-by-side contested block; Axis 2: a proportional Strong / Conditional / Insufficient-spike-first verdict whose bar scales with stakes × irreversibility). `ad-ground`'s confidence checkpoint consumes it additively (quick mode = the prior coverage behavior, still the default; full mode = the graded appraisal), with an explicit Insufficient → `ad-spike` seam. **`ad-research`** (Front A, spec-driven, `solo` / `team` / `mature`) turns an open question into an evidence-graded study at `doc/research/NNNN-<slug>.md` via the Evidence-Based loop (Ask / Acquire / Appraise / Apply / Assess) plus the scientific method when the question is measurable, reusing `ad-ground` for Acquire and graduating a binding conclusion into an ADR. **`ad-derisk`** (Front B, workflow-operational, `solo` / `team` / `mature`) is a pre-construction de-risking orchestrator — enumerate a defined task's unknowns into a risk register, retire each with the skill that fits (`ad-ground` / `ad-spike` / `ad-tdg` / `ad-grill-me`), grade per §17, and stop when residual technical risk falls below the non-technical risks; it adds no new research tools and writes no artifact of its own. `doc/research/` is added to the Documentation Discipline no-dates exemption (§2 rule 2).
- `ad-hooks` gains a **session-lifecycle hooks** tier (ADR-0055, task-0040, Claude Code): a `Stop` hook that, once per long session and only above a measured transcript-size threshold (~750 KB, env-overridable via `AD_HANDOFF_NUDGE_THRESHOLD_BYTES`), emits a user-facing `systemMessage` nudging the user to run `/ad-handoff` before context is compacted or lost — so the handoff no longer depends on remembering to ask for it. Verified against the official hooks docs: `PreCompact` cannot inject a message, and a `Stop` hook returning `systemMessage` on exit 0 with no `decision` stops the turn normally (no loop). Shipped as a Node zero-dependency skill script, byte-identical across host trees and fail-silent on any bad input; Codex wiring is out of scope (compact-hook context-injection parity is undocumented). The kit's own repo is dogfood-wired via `.claude/settings.json`.
- `ad-roadmap` (both hosts, ADR-0053, task-0038): a read-only progress rollup for a decision-maker. It reconciles the PRD `## Roadmap` tiers against implementing specs and tasks into an overall percentage plus a per-tier done / in progress / blocked / remaining breakdown, so the "how much is done, how much is left, are we on track" question has a self-contained, plain-language answer without reading a diff. A different question from `ad-next` (what to do next, for the practitioner) and `ad-prd` (which authors the roadmap); it routes to them rather than duplicating either. Installed at `solo` / `team` / `mature` (not `poc`, which has no plan to measure).
- `ad-question-me` (both hosts, ADR-0054, task-0039): a value-first questioner that renders no verdict. It absorbs the value the author intends, then raises the questions they cannot see from inside the work — obvious-thing-missed, drift-from-goal, weak grounding, unverified premise — ranked with the killer question first. Its defining rule: a question surfaces ONLY when it is the owner's judgment call or genuinely un-groundable after a real code / docs / references pass; anything answerable from the code, docs, or spec it resolves itself instead of asking. Distinct from `ad-grill-me` (pre-work, sharpening a fuzzy ask, with recommended answers) and from `ad-review` / `ad-audit` (which render verdicts at the gate); it raises questions and feeds them. Installed at `solo` / `team` / `mature` (not `poc`).
- `ad-audit` gains a serial, orchestrator-only **empirical-falsification lane** (ADR-0052, task-0037, both hosts): when a reviewer finding claims a specific test or suite _cannot fail_ on a specific production change, the orchestrator runs the mutation and watches the suite rather than settling the claim by argument — apply the minimal mutation, run the CI-exact filter, restore the tree, and trust a green only if the mutation demonstrably took effect and the run completed. It fires solely on that negative-coverage trigger, runs only after the parallel reviewers finish (never concurrent), and the reviewer briefs forbid mutation and hand the trigger up. Aligns with ADR-0045's cited differential-execution mitigation; determinism, not added adversarial pressure.
- The installer offers to keep its freshly-installed, still-untracked kit files out of a shared repo's commits by adding them to `.git/info/exclude` — per-clone and never committed, unlike `.gitignore` (ADR-0051 Decision 4). Entries are by filename, never by directory, so a mixed-ownership `.claude/agents/` never hides a team-owned file from git. Interactive `init`/`update` offer it; non-interactive leaves the files and says so. The install summary also notes when a user-level agentic install already covers the skills.

### Changed

- `ad-pr` and `ad-merge` reuse the GitHub executable validated by preflight for every later GitHub operation, including authentication recovery, draft handling, checks, reviews, and merge. Target-repository merge-policy lookup now uses the GitHub CLI's supported positional repository syntax.
- `init` no longer edits a shared root doc unattended (ADR-0051, task-0036). When a run is non-interactive and the project's `AGENTS.md` / `CLAUDE.md` is tracked by git, the managed `Skills installed by agentic` section is not written: the write is skipped, the reason goes to stderr, and the rest of the install proceeds. This covers both write paths — appending a new section and refreshing a stale one, the latter of which previously had no confirmation callback wired at all. For a tracked root doc, both interactive prompts — appending a new managed section and regenerating a stale one — now name the sharing risk (the section becomes visible to everyone who clones the repo) and default to declining instead of accepting; the previous wording spoke only to content being preserved, which reassures about the wrong risk. A root doc that is untracked, or a directory that is not a git repository at all, keeps the previous prompt and default. `--force-root-doc` is scoped to the tracked case: on an untracked doc it never overwrites a hand-edited section — only `--force` does. `init --force-root-doc` overrides the skip for callers that do want the section in a shared file; it is a distinct flag from `update --force`, which means "overwrite user-edited files on conflict".

### Removed

- Legacy top-level `prompts/` and `templates/` directories no longer ship. Their copies never installed into consumer skill directories and could leave dangling references, the failure class addressed by ADR-0056.

### Fixed

- Updated the development-only `js-yaml` dependency to 4.3.1, removing the audited high-severity quadratic CPU denial-of-service vulnerability in affected 4.x releases.
- Bare non-interactive `init` now installs both host trees (ADR-0062, task-0043). An empty repository or one with only `.claude/` previously received Claude Code skills only, silently omitting the supported Codex install at `.agents/skills`; explicit `--agent claude-code`, `codex`, and `both` selections remain unchanged.
- `ad-audit` SKILL.md on both hosts names the machine store by its canonical noun ("machine store", per CONTEXT.md) — four spots said "curated store", the alias the glossary exists to retire.

## [0.20.0-beta.1] - 2026-08-06

### Added

- A read contract in `WORKFLOW.md` §1 (_Reading order_), delivered by `ad-philosophy` on both hosts (ADR-0049 Decision 5, task-0034): the definition layer always, an area's decision records only when the change touches that area, the evidence behind a decision only when the decision looks wrong. Volume of reading is not comprehension, and nothing previously told an agent where to stop.
- `init` and `update` now write `WORKFLOW.md` and `WORKFLOW-FLOWS.md` to the target repository root (ADR-0049 Decision 6). Installed skills cite the constitution by section and the installer's own hints print those section numbers, so every one of those references previously pointed at a file the target did not have. A target copy you have edited is **reported and skipped**, never overwritten — `--force` replaces it, matching the default skill installs already hold. Project-specific rules stay in `AGENTS.md` / `GUIDELINES.md`.
- Partial supersession has a declared shape: `Amends:` and `Amended by:` header fields in the ADR template and `ad-adr` on both hosts (ADR-0049). `Status:` still covers whole-document supersession; the pair covers the case it cannot express, and being a pair is what makes the relation checkable without reading prose.
- `WORKFLOW.md` §2 rule 10 permits one state projection per append-only layer, inside that layer's own directory — a screen naming which records still bind and what corrected the rest. A projection that only lists records remains a forbidden duplicate index. First use: `doc/adr/PROJECTION.md` in this repo.
- `ad-drift` (both hosts): an amendment-pair integrity check, and a check for a state projection contradicting a live record. A missing projection is not a finding — rule 10 permits one, it does not require one.

- Skills can ship executable skill scripts (`scripts/` beside `SKILL.md`), installed with the skill and SHA-tracked like any skill file (ADR-0047 Decision 1, task-0031). First consumer: `ad-audit`'s deterministic rules-resolution probe now runs as `scripts/resolve-rules.mjs` (Node, zero dependencies, no shell assumed; deterministic locale-independent listings — matching the replaced shell block under C-locale collation) on both hosts; host copies are byte-parity-tested.
- `ad-audit` content anchors (task-0033, both hosts): the rules-resolution probe emits a sha256 anchor per machine-store and project-layer rule file (an unreadable file reports `UNREADABLE:<code>` instead of killing the probe), audit handoffs carry the expected anchors with each file's absolute path, each reviewer echoes `Anchors: <file>=<sha256>, target=<SHA>` alongside `Files grounded`, and aggregation treats an anchor mismatch or absence as UNVERIFIED verdicts (re-dispatch, or mark the group unaccounted). A stale or wrong-tree read fails the comparison mechanically; a matching echo is necessary, not sufficient, and the trail file keeps the expectations for re-checking. Framing per ADR-0045: verification directed at an artifact class — no new lens, no added pressure.

- `ad-hooks` (both hosts): advisory-first debut rule — deterministic toolchain gates may block from day one; heuristic or novel gates debut warn-only with an explicit flip-to-block criterion.
- Release discipline for the kit repo (task-0032, ADR-0048): `scripts/release.sh` (version bump + changelog rotation + release commit with DCO sign-off + annotated tag, stopping before push and publish), and three `lefthook.yml` gates — an advisory changelog reminder on npm-shipped content, a blocking over-72-char commit-subject check, and a blocking pre-push guard for `main`/`cli` — plus this changelog.

### Fixed

- `ad-philosophy` claimed eleven Documentation Discipline rules while `WORKFLOW.md` declared thirteen authoritative, so the contract an agent loaded each session was two rules short of the one that bound it — and one of the two (cite a commit range by tag, not by SHA) had no delivery anywhere in the kit. Both hosts now deliver all thirteen, and the count parity is pinned by test.

## [0.19.0-beta.1] - 2026-08-05

### Added

- `ad-audit` v2 (ADR-0046, both hosts): the file-coverage axis (`Files grounded:` lines, aggregated so a formally complete rule matrix can no longer hide an unread file), a `critical | major | minor | nit` severity scale, and the prose-vs-code posture ("the diff is what ships") in the reviewer contracts.
- Team-practice absorptions (ADR-0047, both hosts): deterministic rules-layer resolution probe in `ad-audit` Step 1; re-audit mode against persisted findings under `.agentic/reviews/`; opt-in pre-commit review-gate tier in `ad-hooks`; PR-history harvest as a first-class `ad-level-up` candidate source.

### Fixed

- `rootdoc`: managed AGENTS.md sections stored with CRLF line endings are recognized again; the repo also pins an LF checkout via `.gitattributes`.
- `leak-guard`: in-repo symlinks are no longer reported as escapes on Windows.
