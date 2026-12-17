# Agentic Development

`@alexandrealvaro/agentic` installs a disciplined engineering skill kit for **Claude Code** and **Codex**. It helps an agent research, plan, build, review, ship, and hand work off without losing the project context between sessions.

It is not an agent runtime, a framework, or a product-management tool. It installs local skills and documentation; the host agent still does the work, and you retain every consequential decision.

## Offline visual briefing

From the project root, run `agentic visual path/to/briefing.html` with a new path in a private directory outside version control. Open the file in a browser with JavaScript enabled. Use Ctrl K to search and Escape to dismiss details. The interface is in Brazilian Portuguese and retains original checklist text. Regenerate into a new file to refresh.

Supply `--target <immutable-id>` to compare local acceptance records with the tested artifact using the bundled acceptance checker. The identifier appears in the file. Use a non-sensitive digest. The checker reads recorded results without executing tests or verifying the referenced material.

The export contains project content. Keep it private. It uses the bundled briefing's active task, plan and acceptance summary, omits note bodies, and never contacts a service. Missing evidence stays unknown. The review map connects sections for inspection. It cannot infer task dependencies or test verdicts. Use `agentic visual example.html --demo` for a separate fictional workflow including linked tests and a product decision.

For local visual regression checks, run `node scripts/verify-visual.mjs <trusted-reference.html> <playwright-core/index.mjs>` with Chrome and a local Playwright installation. The optional check renders both documents in the same browser. The CLI itself needs neither browser tooling nor a build step.

## Start here

From a project root, install the complete skill set for both hosts:

```bash
npx --yes @alexandrealvaro/agentic@latest init --yes
```

Then open the project in Claude Code or Codex and invoke:

```text
/ad-next
```

`/ad-next` reads the repository and recommends the next useful action. When a
project keeps active work in GitHub instead of local planning files, an optional
machine or project configuration lets it include bounded issue and pull-request
metadata through `/ad-project-state`. With no configuration, behavior stays
repository-only. See the
[project-source contract](src/skills/codex/ad-project-state/references/configuration.md).
All skills are installed; you do not need to choose a maturity level or remember
a catalog before starting.

Requires Node.js 22.13 or newer. Claude Code skills install under `.claude/skills/`; Codex skills install under `.agents/skills/`.

## Essential commands

| Need | Command |
| --- | --- |
| Install the personal default | `npx --yes @alexandrealvaro/agentic@latest init --yes` |
| Install personal Claude Code skills only | `npx --yes @alexandrealvaro/agentic@latest init --agent claude-code --yes` |
| Install personal Codex skills only | `npx --yes @alexandrealvaro/agentic@latest init --agent codex --yes` |
| Update the personal kit | `npx --yes @alexandrealvaro/agentic@latest update --yes` |
| Preview an update | `npx --yes @alexandrealvaro/agentic@latest update --dry-run --yes` |
| Install into a project deliberately | `npx --yes @alexandrealvaro/agentic@latest init --scope project --yes` |
| Remove a project installation | `npx --yes @alexandrealvaro/agentic@latest uninstall --scope project --yes` |
| Install the `agentic` command globally | `npm install --global @alexandrealvaro/agentic` |
| Remove the global command | `npm uninstall --global @alexandrealvaro/agentic` |

After a global CLI install, `agentic init --yes` and `agentic update --yes` maintain the personal, machine-global kit from any directory. Add `--scope project` only for a deliberate shared project install. A global CLI install and a user-level skill install are different things; the [installation guide](https://github.com/alexandremendoncaalvaro/agentic-development/blob/main/doc/guides/installation.md) explains both, including safe project removal.

## Everyday workflow

Start every unfamiliar repository or fuzzy request with `/ad-next`.

| Situation | Useful path |
| --- | --- |
| New product | `/ad-grill-me` → `/ad-prd` → `/ad-bootstrap` → `/ad-spec` → `/ad-task` |
| Existing feature | `/ad-ground` → `/ad-spec` when scope needs a contract → `/ad-tdd` → `/ad-review` |
| Bug or regression | `/ad-diagnose` → regression test → `/ad-review` |
| Finish and ship | `/ad-commit` → `/ad-pr` → `/ad-merge` → `/ad-5s`; package maintainers use `/ad-release` |

These are routes, not gates. A one-off change should not produce artifacts that do not change the work; a durable or high-risk change should use the documentation and quality checks it needs.

## Optional: Claude Code companion plugin

On Claude Code (2.1.287+ in the terminal, 2.1.286+ in the desktop app) you can add `agentic-session`, an opt-in plugin that draws a context band above the prompt once the session reaches your threshold of the auto-compact point (80% by default, set in `/config`), with an **AD handoff** button that runs `/ad-handoff` and an opt-in **clear and continue** box that then clears the session and resumes from the handoff in the same window. It also rolls the context over by itself: near the auto-compact point it asks for a handoff, waits for the whole file, clears the session and resumes from it, in place of a compaction. That cycle is proven in `claude -p` on Windows with Claude Code 2.1.327; the terminal and the desktop app share the same hooks and were not measured, and neither was a build older than 2.1.327. It is on by default; turn it off with the plugin option `autoHandoff` or `AGENTIC_AUTO_HANDOFF=off`:

```bash
claude plugin marketplace add alexandremendoncaalvaro/agentic-development
claude plugin install agentic-session@agentic-development
```

It is separate from the installer above and carries no skills; skills always come from `agentic init`. Codex has no equivalent surface.

## Find the right detail

- [Installation and maintenance](https://github.com/alexandremendoncaalvaro/agentic-development/blob/main/doc/guides/installation.md) — project, user-level, global CLI, update, and removal.
- [Workflows](https://github.com/alexandremendoncaalvaro/agentic-development/blob/main/doc/guides/workflows.md) — choose a path by situation.
- [Skill reference](https://github.com/alexandremendoncaalvaro/agentic-development/blob/main/doc/guides/skills.md) — every skill, grouped by job and linked to its outcome.
- [Workflow principles](WORKFLOW.md) and [visual flows](WORKFLOW-FLOWS.md) — the engineering model behind the skills.
- [Architecture](ARCHITECTURE.md) and [ADRs](doc/adr/) — implementation and binding decisions for contributors.

The installer keeps project files in sync with a state-aware three-way diff: it updates kit changes, preserves user-edited skills by default, and never silently overwrites a conflict. Report issues on [GitHub](https://github.com/alexandremendoncaalvaro/agentic-development/issues); releases are listed on [GitHub Releases](https://github.com/alexandremendoncaalvaro/agentic-development/releases).
