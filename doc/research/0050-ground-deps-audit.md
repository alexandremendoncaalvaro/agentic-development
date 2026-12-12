# GROUND-0050: Clear the dependency audit with the lockfile npm resolves within the current ranges

**Status:** recorded
**Decision:** Run `npm audit fix` without `--force` and commit the lockfile it writes, plus a CHANGELOG entry. It moves `eslint` 10.10.0 to 10.17.0 (`@eslint/config-array` 0.23.5 to 0.23.7, `minimatch` 10.2.6 to 11.0.12) and `cross-spawn` 7.0.6 to 7.1.2, all inside the ranges `package.json` already states, so `package.json` does not change. No `overrides`, no new major of a direct dependency.
**Decision ref:** doc/tasks/0132-clear-the-dependency-audit.md
**Confidence:** Strong
**Stakes:** low × reversible

## Decision and confidence

`npm run verify` ends with `npm audit --audit-level=high`, and on `main` it fails: one critical `cross-spawn` advisory, two high ones, and two moderate `minimatch` ones, all reached through `eslint`, a development dependency (E1). Every fix is a patched release inside a range the tree already allows, so npm's own non-forced fix reaches all of them (E2, E3). The upstream project took the same road for `minimatch`: `eslint` 10.15 and later declare `minimatch` ^11 (E3). The repository's only earlier audit fix moved one direct dependency to its first patched release (E4); here the vulnerable packages are transitive, so the lockfile is where the fix lives. Strong: the result was measured (`found 0 vulnerabilities`), the change is a lockfile in development tooling, and `git revert` undoes it.

## Evidence

### E1 — The audit fails on `main` only through `eslint`'s tree, a development dependency

**Tier:** Measurement
**Strength:** High
**Provenance:** C1, C2

On a clean worktree of `origin/main` (`e6c9e5f`), after `npm ci`, `npm audit` reports four vulnerable packages (three moderate, one critical), carrying five advisories: `cross-spawn` 7.0.0 - 7.1.0 and `minimatch` 7.0.0 - 11.0.7, the latter also flagged through `@eslint/config-array` 0.23.0 - 0.23.5 and `eslint` 10.0.0-alpha.0 - 10.14.0. `npm ls` shows `eslint@10.10.0` holding `cross-spawn@7.0.6` and `minimatch@10.2.6`. `eslint` is in `devDependencies`; the runtime `dependencies` are `@clack/prompts` and `commander`, untouched by the fix. The published `files` list holds `bin/`, `src/` and docs, never the lockfile.

### E2 — The advisories' patched releases, and npm's non-forced fix stays inside the stated ranges

**Tier:** Primary
**Strength:** High
**Upgrade:** the advisories' ranges agree with what `npm audit` measured on this tree (C1), and npm's documented behaviour was observed: the non-forced fix left `package.json` unchanged
**Provenance:** A1, A2, A3, A4, A5, A6, C1

`cross-spawn`: GHSA-ghv9-86vm-4v8m (critical, Windows command injection through batch files) and GHSA-m6qr-m48x-3xhh (high, Windows argument injection) are patched in 7.1.0; GHSA-w3gc-668g-rf8f (high, a bypass of that batch-file detection) in 7.1.1. All three apply on Windows only, where this repository's gate and CI run. `minimatch`: GHSA-g3hv-75wg-m249 (moderate, pattern-parsing denial of service) is patched in 11.0.1 and GHSA-c859-jr93-m5j4 (moderate, `minimatch.escape()`) in 11.0.8; its page's prose names 11.0.5 while its structured range says up to 11.0.7, so the record follows the structured range, and 11.0.12 clears both. npm's documentation: `npm audit fix` installs only compatible updates unless a fix needs changed ranges, which takes `--force`, and `--force` may install outside the stated ranges, including majors.

### E3 — `eslint` upstream moved to `minimatch` 11 inside the 10.x line, and the resolved versions fit the CI matrix

**Tier:** Primary
**Strength:** High
**Upgrade:** the manifests are the registry's own record, and the tree they resolve to was measured with `npm ls` after the fix (C1)
**Provenance:** B1, B2, C1, C3

The registry manifests: `eslint@10.17.0` (published 2026-12-11) declares `minimatch` ^11.0.5, `cross-spawn` ^7.0.6 and `@eslint/config-array` ^0.23.7, and `@eslint/config-array@0.23.7` declares `minimatch` ^11.0.5. So the 10.x line already in `package.json`'s `^10.10.0` carries the fix; `cross-spawn`'s own `7x` dist-tag is 7.1.2, so no move to its 8.0.0 major is needed. Engines: `eslint` 10.17.0 `^20.19.0 || ^22.13.0 || >=24`, `minimatch` 11.0.12 `20 || >=22`, `cross-spawn` 7.1.2 `>= 8`; CI runs Node `22.13.0` and `24.x`. The one added package, `@isaacs/nonrecursive-glob-match` 1.1.0, is BlueOak-1.0.0 like the `minimatch` it serves.

### E4 — The repository's earlier audit fix moved the vulnerable package to its first patched release

**Tier:** Primary
**Strength:** Medium
**Provenance:** D1, C4

`72b9ad8` raised `js-yaml`, a direct development dependency, from ^4.3.1 to ^4.3.2, "the first patched release for GHSA-2883-xcg3-v3hh", in `package.json`, `package-lock.json` and a `### Fixed` CHANGELOG entry. Here the vulnerable packages are transitive, and `eslint`'s own ranges (`cross-spawn` ^7.0.6, `minimatch` ^11.0.5) still admit vulnerable versions, so no floor in `package.json` would state the fix without `overrides`; the lockfile `npm ci` installs is what pins it. The record keeps the precedent's commit type, its CHANGELOG section and its wording, and drops the `package.json` edit for that reason (deviation, justified above).

## Source register

- **A1:** GitHub Advisory Database, GHSA-ghv9-86vm-4v8m, https://github.com/advisories/GHSA-ghv9-86vm-4v8m (accessed 2026-12-12 via WebFetch subagent)
- **A2:** GitHub Advisory Database, GHSA-m6qr-m48x-3xhh, https://github.com/advisories/GHSA-m6qr-m48x-3xhh (accessed 2026-12-12 via WebFetch subagent)
- **A3:** GitHub Advisory Database, GHSA-w3gc-668g-rf8f, https://github.com/advisories/GHSA-w3gc-668g-rf8f (accessed 2026-12-12 via WebFetch subagent)
- **A4:** GitHub Advisory Database, GHSA-g3hv-75wg-m249, https://github.com/advisories/GHSA-g3hv-75wg-m249 (accessed 2026-12-12 via WebFetch subagent)
- **A5:** GitHub Advisory Database, GHSA-c859-jr93-m5j4, https://github.com/advisories/GHSA-c859-jr93-m5j4 (accessed 2026-12-12 via WebFetch subagent)
- **A6:** npm CLI v11 documentation, `npm audit`, https://docs.npmjs.com/cli/v11/commands/npm-audit (accessed 2026-12-12 via WebFetch subagent)
- **B1:** npm registry manifest of `eslint` 10.17.0, reproduced with `npm view eslint@10.17.0 dependencies engines` and `npm view eslint time --json` (accessed 2026-12-12 via Bash npm view)
- **B2:** npm registry manifests of `@eslint/config-array` 0.23.7, `cross-spawn` (dist-tags `7x` 7.1.2, `latest` 8.0.0) and `minimatch` 11.0.12, reproduced with `npm view @eslint/config-array@0.23.7 dependencies`, `npm view cross-spawn dist-tags` and `npm view minimatch@11.0.12 engines` (accessed 2026-12-12 via Bash npm view)
- **C1:** `npm ci && npm audit && npm ls cross-spawn minimatch @eslint/config-array eslint` on a worktree of `origin/main` at `e6c9e5f`, then `npm audit fix` reporting `found 0 vulnerabilities` and a lockfile-only diff (accessed 2026-12-12 via Bash npm)
- **C2:** `package.json`: `dependencies`, `devDependencies` (`eslint` ^10.10.0), `files`, and `scripts.verify` ending in `npm run security:audit` (`npm audit --audit-level=high`) (accessed 2026-12-12 via Bash python)
- **C3:** `.github/workflows/test.yml:18`, the Node matrix `['22.13.0', '24.x']`, with `npm ci` then `npm run verify` (accessed 2026-12-12 via Bash grep)
- **C4:** `GUIDELINES.md` §12.6, high and critical advisories block through `npm run security:audit` (accessed 2026-12-12 via Read)
- **D1:** `git log --oneline -- package-lock.json` and `git show 72b9ad8`: `fix(deps): update js-yaml to 4.3.2`, touching `CHANGELOG.md`, `package.json` and `package-lock.json` (accessed 2026-12-12 via Bash git)

## Limitations and reversal

The advisory pages were read through a fetching subagent and summarized; their ranges were cross-checked against `npm audit`'s own output (C1), not against each package's source. `eslint` 10.17.0 is a day old at the time of this record; lint and the full suite are the check on any rule change it brings, and their result is recorded in task-0132's Notes, not here. Reverse with `git revert` of the commit; a later advisory against a version pinned here reopens the question.

## Audit path

Run `node .claude/skills/ad-ground/scripts/validate-record.mjs doc/research/0050-ground-deps-audit.md`, then reopen every source in the register; rerun `npm ci && npm audit` on the commit to see `found 0 vulnerabilities`.
