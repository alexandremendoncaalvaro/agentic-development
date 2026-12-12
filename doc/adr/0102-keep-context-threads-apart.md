# ADR-0102: Keep context threads apart, as TL;DR principle 25

**Status:** accepted
**Date:** 2026-12-12
**Deciders:** Alexandre Alvaro
**Related:** ADR-0075 (principle 24, separate conversation and publication languages; the last TL;DR principle added), the source-role ledger in `src/skills/claude-code/ad-publish/SKILL.md` (the third-person case, already enforced for publications), `WORKFLOW.md` section 7

## Context

Reports to the owner kept carrying material the owner cannot use: references to files, ids and option labels the owner had never been shown, and, once, a step that was the agent's own work handed to the owner. The owner had made the same correction several times: the owner remembers their own instructions well and only the highlights of the agent's replies, and does not want to see the work itself.

Three threads of context are involved, each with its own reader, and the failures all come from letting context cross from one thread to another:

- the engineer's thread: the owner's conversation with the agent;
- the agent's work thread: files, commands, documents, evidence;
- a third person's thread: that person's conversation with the engineer, which the agent is asked to answer.

Before this decision the rules covered the parts, not the whole. `ad-publish` and `ad-voice` already keep private deliberation out of an outward text through the source-role ledger, so the third person is covered for publications. The owner side was covered only by one-line, per-owner statements ("the owner sees no terminal and no diff"), which say what the owner cannot see but not that the owner's memory holds only the highlights of the agent's side, nor that a task of the agent's must never be handed back as the owner's. `WORKFLOW.md` section 7 answers whether to ask, not what a report may carry, and principle 24 is gated on a confirmed voice profile.

The owner dictated the rule: context has three lines (the owner's conversation, the agent's work, and a third person's thread the agent is asked to answer), each line has its own reader, the rule belongs where it is read once and understood, and it must not be duplicated. The owner left the name open and conditioned approval on the kit's own process being followed with high confidence. A first name, "three readers", was rejected by the owner: it reads as three people reviewing the same thing, and it does not tell the agent which thread it is following. The owner named the idea instead: the thread of context, the line the agent follows.

## Decision

1. **We add TL;DR principle 25, "Three context threads, kept apart", to `WORKFLOW.md`, right after principle 24**, with this text:

   > 25. **Three context threads, kept apart.** Every piece of context belongs to one thread with one reader; before you write, name the thread you are writing into and who reads it. _The engineer's thread_ is your conversation with the engineer (the boss): they remember their own instructions and only the highlights of your replies, so every report must make sense from that thread alone, with no file, id, rule number or label they were not shown and no work of yours handed back as their task. _Your work thread_ holds the files, commands and evidence; it reaches the engineer only as what it means for their decision. _A third person's thread_ is that person's conversation with the engineer: read it before you answer them, stay consistent with it, and bring nothing from the other two threads that they have not seen.

2. **The TL;DR is the home.** `src/lib/global-rules.js` slices the `## TL;DR` section of `WORKFLOW.md` into the managed block of every machine's global instruction file (Claude Code and Codex) on `agentic update`. It is the only part of the Constitution that is always loaded, so a rule that must be read once, before any report is written, belongs there and nowhere else in the kit. No skill body restates it.
3. **The term is "Context thread"**, defined in `CONTEXT.md` with the aliases to avoid "three readers" (the rejected name), "context type" (`WORKFLOW.md` section 1 uses it for how context loads), "context line" (the unchanged lines around a change in a diff), "track" and "lane" (they name streams of work). It matches the kit's existing word: a third person's thread is the target-thread context of the source-role ledger.
4. **One reading is fixed here.** Evidence shown in the same reply (a `path:line`, a command block, a URL) counts as "shown" to the engineer. A gate that requires a question or a report to cite its evidence does not conflict with "no file the engineer was not shown": the citation is the showing.
5. **Sequencing of the de-duplication.** Per-owner statements that the principle now covers are trimmed only after every machine has run `agentic update`: a machine that has not updated would otherwise lose the clause and not yet have the principle. The trims (the owner's global instruction line stating the owner sees no terminal or diff, and a repository's own owner-report rule saying the same) belong to their owners' files, are outside this change, and happen in their own changes after the update.

## Consequences

- Every machine that runs `agentic update` carries the rule in its always-loaded global instruction file, in every repository, for Claude Code and Codex alike. Nothing else in the kit changes behaviour.
- The TL;DR grows by one principle and the managed block by about 140 words. The legacy-copy hash list in `src/lib/legacy-project-migration.js` records the new `WORKFLOW.md`, as the previous TL;DR change did.
- The rule is advice the agent reads; it is not a lock. No hook or gate enforces it, and none is added here.
- Until the trims land, the owner-side rule exists twice (principle 25 and the per-owner line). That is accepted for the interval, and removed by the trims.
- Reviewers can test a report against one question: does it make sense from the engineer's own thread alone?

## Alternatives Considered

- **Restate the three definitions in full, including the source-role ledger.** Rejected: the third-person case is already enforced by `ad-publish` and `ad-voice`, and a longer principle fails the cost of an always-loaded line.
- **A bullet only in the owner's global instruction file.** Rejected: it reaches no other machine and not Codex, and it is outside the kit.
- **A rule only in one repository's `AGENTS.md`.** Rejected: it binds that repository only.
- **Extend principle 24 or section 7.** Rejected: principle 24 is gated on a confirmed voice profile, and section 7 answers whether to ask, not what a report may carry.
- **Name it "three readers".** Rejected by the owner: it reads as three people reviewing the same thing and does not say which thread the agent is following.
- **Name it "three lines" or "context lines".** Rejected: "context lines" already names the unchanged lines around a change in a diff, and "line" collides with "track" and "lane" for work streams and with the "three context types" of `WORKFLOW.md` section 1.
- **Trim the per-owner lines in the same change.** Rejected: it would remove the clause on machines that have not yet updated.

## Review record

The candidate passed through the kit's rule-curation gates (recurrence or deliberate decision, generalisation, load-bearing root cause, proportionate cost) and three fresh-context reviewers, one lens each:

- **Already covered:** the third-person case is covered for publications by `ad-publish` and `ad-voice`; the owner and work threads were only partly covered by the one-line per-owner statements. Verdict: merge, trimming the duplicated clauses.
- **Coherence and necessity:** merge, or a shorter 25 that replaces rather than adds. Adopted: a stand-alone check, read the thread first, no work handed back as the engineer's task, the boss framing.
- **Placement:** the TL;DR is the right home, for the slicing reason in decision 2; not principle 24, not section 7; and the name must avoid "track", "lane" and "context types".

A delta review of the final text ran before this change was written, and a second one ran on the renamed text after the owner rejected "three readers". The owner approved the principle and the de-duplication on 2026-12-12, on the condition that the kit's process was followed with high confidence, and chose the thread framing the same day.
