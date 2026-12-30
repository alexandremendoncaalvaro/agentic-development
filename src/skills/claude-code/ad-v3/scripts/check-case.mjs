#!/usr/bin/env node
/**
 * Check the case for a third version (ADR-0103).
 *
 *   node <skill-base-dir>/scripts/check-case.mjs <case-directory>/case.json
 *
 * Offline. It proves what files can prove: the count, the coverage, that a
 * quote exists, that a check was made on the current text, and how much of a
 * failed version was carried over. It cannot prove that the concept changed or
 * that a claim is true; two fresh readers do that. An accepted case is
 * complete, not correct.
 *
 * Exit 0: accepted. Exit 1: refused (fix the case) or stop (write no version).
 * Exit 2: the record or a text cannot be read.
 */

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, posix, relative, resolve } from 'node:path';

const SCHEMA = 'agentic-v3-case/1';
const STEPS = ['request', 'grounding', 'concept', 'risk-analysis', 'writing', 'review'];
const VERDICTS = ['kept', 'wrong', 'unproven'];
const SIZES = ['whole', 'split', 'measure-first'];
const LEVELS = ['high', 'medium', 'low'];
const GRADES = ['High', 'Medium', 'Low', 'Very-low'];
const CLAIM_VERDICTS = ['confirmed', 'measured', 'cut', 'unconfirmed'];
const PROBLEM_KINDS = ['wording', 'evidence', 'approach'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ONE_SCREEN = 2500;
// Texts are compared in runs of this many letters, so common words do not count.
const RUN = 12;
// From this share on, a text is a failed version edited and not written again.
// Measured on this kit's records (task 0137): rewrites reach 0.16, unrelated
// documents 0.38, and edits start at 0.99.
const EDITED = 0.5;
// English only, as a backstop; the readers judge the rest.
const MORE_CARE =
  /\b(?:more|greater|extra|closer|better|enough)\s+(?:care|careful|carefully|attention|diligence|diligent|rigou?r|rigorous|thorough|thoroughly|thoroughness)\b|\bcareful\s+(?:enough|this time)\b|\bcarefully\b|\bclose attention\b|\bdouble[- ]check(?!ed[- ](?:lock|init))|\btry harder\b/i;
// The whole value says so; a source may have "memory" in its name.
const FROM_MEMORY =
  /^\W*(?:(?:listed|closed|written|derived|taken|recalled)\s+)?(?:(?:from|by|the|my|our|own|(?:author|team)(?:['’]?s?)?)\s+)*(?:memory|recall|recollection)(?:\s+of\s+(?:the|an?)\s+\w+)?\W*$/i;

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim() !== '';
const list = (value) => (Array.isArray(value) ? value : []);
const words = (text) =>
  String(text)
    .normalize('NFC')
    .toLowerCase()
    .match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const plain = (text) => words(text).join(' ');
const squeeze = (text) =>
  text
    .normalize('NFC')
    .replace(/^[ \t]*>[ \t>]*/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
const cleanPath = (path) => posix.normalize(path.replaceAll('\\', '/'));
const samePath = (a, b) => cleanPath(a) === cleanPath(b);

class Reasons {
  items = [];

  refuse(part, code, message, next) {
    this.items.push({ kind: 'refused', part, code, message, next });
  }

  stop(part, code, message, next) {
    this.items.push({ kind: 'stop', part, code, message, next });
  }

  missing(part, shape) {
    this.refuse(part, 'missing', `${part} is missing or empty.`, `Record ${shape}.`);
  }

  // Both return whether the value can be used by a later rule.
  text(part, value, shape) {
    if (isText(value)) return true;
    this.missing(part, shape);
    return false;
  }

  oneOf(part, value, allowed) {
    if (!this.text(part, value, `one of: ${allowed.join(', ')}`)) return false;
    if (allowed.includes(value)) return true;
    this.refuse(part, 'invalid', `${part} is "${value}".`, `Use one of: ${allowed.join(', ')}.`);
    return false;
  }

  entries(part, value, shape) {
    if (Array.isArray(value) && value.length > 0 && value.every(isRecord)) return value;
    this.missing(part, shape);
    return [];
  }

  care(part, value) {
    if (!isText(value) || !MORE_CARE.test(value)) return;
    this.refuse(
      part,
      'more-care',
      `${part} promises more care, which is neither a cause nor a difference.`,
      'Name the step that let the error through and what now works differently there.'
    );
  }
}

/**
 * Only the letters of a text. Spaces, marks, numbers and line breaks then change
 * nothing, and a script written without spaces works the same way.
 */
const letters = (text) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .match(/[\p{L}\p{M}]/gu) ?? [];

const runsOf = (entry) => entry.slice(RUN - 1).map((_, i) => entry.slice(i, i + RUN).join(''));

/** The share of a text's letters that stand in a run the other text also has. */
function shared(entry, runs) {
  const found = new Set();
  runsOf(entry).forEach((run, i) => {
    if (!runs.has(run)) return;
    for (let offset = 0; offset < RUN; offset += 1) found.add(i + offset);
  });
  return found.size / entry.length;
}

/** Both directions: what v3 took from the failed texts, and what is left of each in v3. */
function carryOver(candidate, failed) {
  const old = failed.map(letters);
  const now = letters(candidate);
  if ([now, ...old].some((entry) => entry.length < RUN)) return null;
  const runs = new Set(runsOf(now));
  return {
    taken: shared(now, new Set(old.flatMap(runsOf))),
    kept: Math.max(...old.map((entry) => shared(entry, runs))),
  };
}

function readText(root, name) {
  const path = resolve(root, name);
  const inside = relative(root, path);
  if (inside.startsWith('..') || isAbsolute(inside)) {
    throw new Error(`${name} must stay inside the case directory`);
  }
  const bytes = readFileSync(path);
  try {
    return { bytes, text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    throw new Error(`${name} is not UTF-8 text`);
  }
}

/** Later rules look versions and findings up by name, so each name is used once. */
function checkNames(versions, reasons) {
  const repeated = (names) => new Set(names.filter((name, i) => names.indexOf(name) !== i));
  const named = ['name', 'text'].flatMap((field) => [
    ...repeated(
      versions
        .map((version) => version[field])
        .filter(isText)
        .map((value) => (field === 'text' ? cleanPath(value) : value))
    ),
  ]);
  for (const name of named) {
    reasons.refuse(
      'history.versions',
      'duplicate-version',
      `Two versions share the name or the text file ${name}.`,
      'Give each its own name and its own frozen text, such as v1 and new-v1.'
    );
  }
  if (versions.some((version) => version.name === 'v3')) {
    reasons.refuse(
      'history.versions',
      'reserved-name',
      'A version in the history is called v3, the name of the version this case is for.',
      'Name it after its round in the record, such as v2b.'
    );
  }
  for (const id of repeated(versions.flatMap(findingsOf).filter(isText))) {
    reasons.refuse(
      'history.versions',
      'duplicate-finding',
      `Two findings have the id ${id}.`,
      'Number the findings across all versions, also when each review started again at 1.'
    );
  }
}

function checkHistory(record, reasons) {
  const history = isRecord(record.history) ? record.history : {};
  reasons.text('history.request', history.request, 'the original request, in its own words');
  const shape =
    'each version and review round, in order, with name, path, text, verdict, reviewedAt and findings';
  const versions = reasons.entries('history.versions', history.versions, shape);
  versions.forEach((version, index) => {
    const part = `history.versions[${index}]`;
    for (const field of ['name', 'path', 'text']) {
      reasons.text(`${part}.${field}`, version[field], `the version's ${field}`);
    }
    reasons.oneOf(`${part}.verdict`, version.verdict, ['failed', 'passed']);
    if (!DAY.test(version.reviewedAt ?? '')) {
      reasons.missing(`${part}.reviewedAt`, 'the review date as YYYY-MM-DD');
    }
    if (version.verdict !== 'failed') return;
    const findings = `${part}.findings`;
    reasons
      .entries(findings, version.findings, 'every finding with id and text')
      .forEach((f, i) => {
        reasons.text(`${findings}[${i}].id`, f.id, 'a finding id, such as F1');
        reasons.text(`${findings}[${i}].text`, f.text, 'the finding, as the review wrote it');
      });
  });
  checkNames(versions, reasons);
  const failed = versions.filter((version) => version.verdict === 'failed');
  if (versions.length > 0 && failed.length < 2) {
    reasons.refuse(
      'history',
      'too-early',
      `The history holds ${failed.length} failed version(s); this case needs two.`,
      'Address the findings in the ordinary review flow.'
    );
  }
  return failed;
}

/** A third version that failed ends the work, under any name. */
function checkAlreadyFailed(record, reasons) {
  const versions = list(record.history?.versions).filter((v) => v?.verdict === 'failed');
  const review = record.finalReview;
  const byReview = isRecord(review) && review.verdict === 'failed';
  if (versions.length < 3 && !byReview) return versions.length;
  const cause = byReview && isText(review.cause) ? ` Cause: ${review.cause}` : '';
  reasons.stop(
    'history',
    'third-version-failed',
    `A third version has already failed; ${versions.length} failed version(s) are on record.${cause}`,
    'Write no further version. Report the cause and propose a different strategy: measure first, split with approval, change the goal, or drop it.'
  );
  return versions.length;
}

const findingsOf = (version) => list(version.findings).map((finding) => finding?.id);

function checkCauses(record, failed, reasons) {
  const causes = reasons.entries('causes', record.causes, 'one cause per failed version');
  causes.forEach((cause, index) => {
    const part = `causes[${index}]`;
    reasons.text(`${part}.class`, cause.class, 'the class of the error');
    reasons.oneOf(`${part}.step`, cause.step, STEPS);
    reasons.text(`${part}.cause`, cause.cause, 'what let the error through');
    reasons.care(`${part}.cause`, cause.cause);
    const version = failed.find((entry) => entry.name === cause.version);
    if (version && !findingsOf(version).includes(cause.finding)) {
      reasons.refuse(
        `${part}.finding`,
        'unknown-finding',
        `${cause.finding} is not a finding of ${cause.version}.`,
        'Point the cause at a finding in the history.'
      );
    }
  });
  if (causes.length === 0) return;
  for (const { name } of failed) {
    if (causes.some((cause) => cause.version === name)) continue;
    reasons.refuse(
      'causes',
      'cause-missing',
      `${name} failed and has no cause.`,
      `Name the finding, its class and the step that let it through in ${name}.`
    );
  }
}

function isChanged(concept) {
  return isText(concept.replacement) && plain(concept.replacement) !== plain(concept.statement);
}

function checkConcepts(record, reasons) {
  const shape = 'every concept the work rests on, with id, statement, verdict and evidence';
  const concepts = reasons.entries('concepts', record.concepts, shape);
  concepts.forEach((concept, index) => {
    const part = `concepts[${index}]`;
    for (const field of ['id', 'statement', 'evidence']) {
      reasons.text(`${part}.${field}`, concept[field], `the concept's ${field}`);
    }
    reasons.care(`${part}.replacement`, concept.replacement);
    if (!reasons.oneOf(`${part}.verdict`, concept.verdict, VERDICTS)) return;
    if (concept.verdict === 'kept') return;
    if (isText(concept.replacement) || isText(concept.resolution)) return;
    reasons.refuse(
      part,
      'unresolved-concept',
      `${concept.id} is ${concept.verdict} and nothing replaces or resolves it.`,
      'Record its replacement, or a resolution: the test that settled it or the claim removed.'
    );
  });
  const changed = concepts.filter((concept) => concept.verdict !== 'kept' && isChanged(concept));
  if (concepts.length > 0 && changed.length === 0) {
    reasons.stop(
      'concepts',
      'no-changed-concept',
      'No concept or approach changes, so there is no case for a third version.',
      'Report the cause. Reopen the request or the review that failed the work, or measure what is unproven.'
    );
  }
  return changed;
}

function checkMeasures(record, failed, digest, reasons) {
  const shape = 'the check that missed the error, the new check and its runs';
  const measures = reasons.entries('measures', record.measures, shape);
  measures.forEach((measure, index) => {
    const part = `measures[${index}]`;
    reasons.text(`${part}.missed`, measure.missed, 'the check that missed the error');
    reasons.text(`${part}.check`, measure.check, 'the new check');
    reasons.care(`${part}.check`, measure.check);
    if (isText(measure.check) && plain(measure.check) === plain(measure.missed)) {
      reasons.refuse(
        part,
        'same-measure',
        'The new check is the one that missed the error.',
        'Choose a check that works differently and would have caught it.'
      );
    }
    const runs = reasons.entries(`${part}.runs`, measure.runs, 'each run with on, flagged, output');
    runs.forEach((run, i) =>
      reasons.text(`${part}.runs[${i}].output`, run.output, 'what the check reported')
    );
    if (runs.length === 0) return;
    const last = runs.filter((run) => run.on === 'v3').at(-1);
    if (last?.flagged === false) {
      checkDigest(`${part}.runs`, last.sha256, digest, reasons);
    } else {
      reasons.refuse(
        `${part}.runs`,
        'measure-flags-v3',
        'The last run of the new check on the third version is missing or not clean.',
        'Run it on v3. If it flags v3, the error is still there.'
      );
    }
  });
  if (measures.length === 0) return;
  const runs = measures.flatMap((measure) => list(measure.runs)).filter(isRecord);
  for (const version of failed) {
    const caught = runs.some(
      (run) =>
        run.on === version.name && run.flagged === true && findingsOf(version).includes(run.finding)
    );
    if (caught) continue;
    reasons.refuse(
      'measures',
      'measure-misses-failure',
      `No new check flags a known failure of ${version.name}.`,
      `Run the new check on ${version.name} first; if it stays silent, it is the wrong check.`
    );
  }
}

function checkEvidence(record, failed, reasons) {
  const evidence = isRecord(record.evidence) ? record.evidence : {};
  const lastFailure = failed
    .map((version) => version.reviewedAt)
    .filter((day) => DAY.test(day ?? ''))
    .sort()
    .at(-1);
  const shape = 'every fact v3 uses, with claim, source and reopenedAt';
  reasons.entries('evidence.facts', evidence.facts, shape).forEach((fact, index) => {
    const part = `evidence.facts[${index}]`;
    reasons.text(`${part}.claim`, fact.claim, 'the fact');
    reasons.text(`${part}.source`, fact.source, 'where it was read or measured');
    if (!DAY.test(fact.reopenedAt ?? '')) {
      reasons.missing(`${part}.reopenedAt`, 'the day the source was reopened, as YYYY-MM-DD');
    } else if (lastFailure && fact.reopenedAt < lastFailure) {
      reasons.refuse(
        part,
        'stale-fact',
        `The source was last opened on ${fact.reopenedAt}, before the failure of ${lastFailure}.`,
        'Reopen the source now and record what it says.'
      );
    }
  });
  const affected = isRecord(evidence.affected) ? evidence.affected : {};
  const source = affected.derivedFrom;
  if (reasons.text('evidence.affected.derivedFrom', source, 'what defines the affected set')) {
    if (FROM_MEMORY.test(source)) {
      reasons.refuse(
        'evidence.affected.derivedFrom',
        'set-from-memory',
        'The affected set was closed from memory.',
        'Derive it from what defines it: a registry, a schema, a search, a call graph.'
      );
    }
  }
  if (list(affected.items).length === 0) {
    reasons.missing('evidence.affected.items', 'what the change touches');
  }
  if (!Array.isArray(evidence.unknowns)) {
    reasons.missing('evidence.unknowns', 'the unknowns, or an empty list when none is left');
  }
  list(evidence.unknowns).forEach((unknown, index) => {
    if (isText(unknown?.unknown) && (isText(unknown.test) || isText(unknown.removed))) return;
    reasons.refuse(
      `evidence.unknowns[${index}]`,
      'open-unknown',
      'An unknown has neither a test nor a removed claim.',
      'Record its test, or the claim removed because it depended on it.'
    );
  });
}

function checkSize(record, failed, reasons) {
  const size = isRecord(record.size) ? record.size : {};
  reasons.oneOf('size.decision', size.decision, SIZES);
  reasons.text('size.reason', size.reason, 'why the request has the right size');
  if (size.decision === 'measure-first') {
    reasons.stop(
      'size',
      'measure-first',
      `The failures sit in a part that is not yet measured. ${size.reason ?? ''}`.trim(),
      'Measure that part (/ad-spike or /ad-prism), then open the case again with the result.'
    );
  }
  const approval = record.ownerApproval;
  const approved = isRecord(approval) && isText(approval.words) && DAY.test(approval.at ?? '');
  if (size.decision === 'split' && !approved) {
    reasons.refuse(
      'size',
      'unapproved-split',
      'The work is split without the owner approval on record.',
      'Ask the owner. Record their words and the day in ownerApproval; the history goes with every part.'
    );
  }

  const candidate = isRecord(record.candidate) ? record.candidate : {};
  const shape = 'the third version: name v3, its path and its text';
  const named = reasons.text('candidate.name', candidate.name, shape);
  if (named && candidate.name !== 'v3') {
    reasons.refuse(
      'candidate.name',
      'relabelled',
      `The third version is called "${candidate.name}".`,
      'Call it v3. A new label does not reset the count.'
    );
  }
  reasons.text('candidate.path', candidate.path, shape);
  const before = failed.at(-1)?.path;
  const moved = isText(candidate.path) && isText(before) && !samePath(candidate.path, before);
  if (moved && !approved) {
    reasons.refuse(
      'candidate.path',
      'renamed',
      `The work moved from ${before} to ${candidate.path} without the owner approval on record.`,
      'Keep the path, or record the owner approval in ownerApproval.'
    );
  }
}

function checkText(candidate, texts, reasons) {
  if (candidate === null || texts.size === 0) return null;
  const count = carryOver(candidate, [...texts.values()]);
  if (count === null) {
    reasons.refuse(
      'candidate.text',
      'no-text',
      'v3 or a failed version has no text to compare.',
      'Freeze the full text of every version.'
    );
  } else if (count.taken === 1) {
    reasons.refuse(
      'candidate.text',
      'trimmed',
      'Everything in v3 is already in a failed version.',
      'Write the whole version again from the reopened facts.'
    );
  } else if (Math.max(count.taken, count.kept) >= EDITED) {
    const percent = (share) => `${Math.round(share * 100)}%`;
    reasons.refuse(
      'candidate.text',
      'patched',
      `${percent(count.taken)} of v3 comes from a failed version, and ${percent(count.kept)} of a failed version is still in v3.`,
      'Write the whole version again from the reopened facts.'
    );
  }
  return count;
}

function checkDigest(part, value, digest, reasons) {
  if (!reasons.text(`${part}.sha256`, value, 'candidateSha256 as this script prints it')) return;
  if (digest === null || value.toLowerCase() === digest) return;
  reasons.refuse(
    part,
    'stale-check',
    `${part} was made on another text.`,
    'Repeat it on the current v3; a reading needs a fresh context.'
  );
}

function checkRounds(rounds, reasons) {
  const part = 'blindCheck.rounds';
  const seen = new Set();
  rounds.forEach((round, index) => {
    const open = new Set(
      list(round.earlierFailures)
        .filter((entry) => entry?.present === true)
        .map((entry) => entry.finding)
    );
    list(round.claims).forEach((claim, i) => {
      const at = `${part}[${index}].claims[${i}]`;
      reasons.oneOf(`${at}.verdict`, claim?.verdict, CLAIM_VERDICTS);
      if (!reasons.text(`${at}.claim`, claim?.claim, 'the claim, in its own words')) return;
      if (claim.verdict === 'unconfirmed') open.add(plain(claim.claim));
    });
    const where = `${part}[${index}].problems`;
    if (!Array.isArray(round.problems)) {
      reasons.missing(where, 'the problems the reader listed, or an empty list');
    }
    for (const problem of list(round.problems)) {
      reasons.text(`${where}.id`, problem?.id, 'an id kept across rounds for the same problem');
      reasons.oneOf(`${where}.kind`, problem?.kind, PROBLEM_KINDS);
      if (isText(problem?.id)) open.add(problem.id);
      if (problem?.kind !== 'approach') continue;
      reasons.stop(
        where,
        'wrong-approach',
        `The blind check shows the approach is wrong: ${problem.problem ?? problem.id}`,
        'Correct no further. Report the cause and propose another approach or a measurement.'
      );
    }
    for (const id of open) {
      if (seen.has(id)) {
        reasons.stop(
          part,
          'repeated-problem',
          `Still there after a correction round: ${id}`,
          'Correct no further. The cause is upstream of the text: reopen the concept or the request.'
        );
      }
      seen.add(id);
    }
  });
}

function checkBlind(record, failed, digest, reasons) {
  const blind = isRecord(record.blindCheck) ? record.blindCheck : {};
  reasons.text('blindCheck.reader', blind.reader, 'who read it: host, model and context');
  checkDigest('blindCheck', blind.sha256, digest, reasons);
  if (isRecord(record.blindCheck) && blind.sawEarlierVersions !== false) {
    reasons.refuse(
      'blindCheck.sawEarlierVersions',
      'not-blind',
      'The reader saw an earlier version, or the record does not say.',
      'Repeat the check with a reader who has only v3, the sources and the earlier findings.'
    );
  }
  const shape = 'each round with claims, earlierFailures and problems';
  const rounds = reasons.entries('blindCheck.rounds', blind.rounds, shape);
  if (rounds.length === 0) return;
  checkRounds(rounds, reasons);

  const part = `blindCheck.rounds[${rounds.length - 1}]`;
  const last = rounds.at(-1);
  const claims = reasons.entries(`${part}.claims`, last.claims, 'every factual claim of v3');
  claims.forEach((claim, index) => {
    const settled = ['confirmed', 'measured'].includes(claim.verdict) && isText(claim.source);
    if (settled || claim.verdict === 'cut') return;
    reasons.refuse(
      `${part}.claims[${index}]`,
      'unconfirmed-claim',
      `Not confirmed against a source: ${claim.claim ?? 'unnamed claim'}`,
      'Measure it, cite the source that confirms it, or cut it.'
    );
  });
  for (const finding of failed.flatMap(findingsOf)) {
    const asked = list(last.earlierFailures).find((entry) => entry?.finding === finding);
    if (asked?.present === false) continue;
    const code = asked?.present === true ? 'failure-present' : 'failure-not-asked';
    reasons.refuse(
      `${part}.earlierFailures`,
      code,
      asked?.present === true
        ? `The earlier failure ${finding} is in v3.`
        : `The last round did not ask about ${finding}.`,
      'Ask about it over the whole text, reworded forms included, and record present: false.'
    );
  }
  if (list(last.problems).length > 0) {
    reasons.refuse(
      `${part}.problems`,
      'open-problem',
      'The last round still has open problems.',
      'Correct them and run another round on the whole text.'
    );
  }
}

function checkConceptReading(record, context, reasons) {
  const { changed, texts, candidate, digest } = context;
  const reading = isRecord(record.conceptCheck) ? record.conceptCheck : {};
  const part = 'conceptCheck';
  reasons.text(`${part}.reader`, reading.reader, 'who read it: host, model and context');
  checkDigest(part, reading.sha256, digest, reasons);
  if (reading.changed === false) {
    reasons.stop(
      part,
      'concept-unchanged',
      'A fresh reader found the same concept in the last failed version and in v3.',
      'Write no further version on this concept. Report the cause and choose another approach.'
    );
  } else if (reading.changed !== true) {
    reasons.missing(`${part}.changed`, 'the reader verdict, true or false');
  }
  const known = reasons.text(`${part}.concept`, reading.concept, 'the id of the changed concept');
  if (known && changed.length > 0 && !changed.some((concept) => concept.id === reading.concept)) {
    reasons.refuse(
      `${part}.concept`,
      'wrong-concept',
      `${reading.concept} is not recorded as a changed concept.`,
      'Have the reader judge the concept that changed.'
    );
  }
  const lastFailed = [...texts.values()].at(-1);
  const holds = (text, quote) => squeeze(quote) !== '' && squeeze(text).includes(squeeze(quote));
  const quoted = (field, found, where) => {
    if (!reasons.text(`${part}.${field}`, reading[field], `a quote from ${where}`)) return;
    if (found(reading[field])) return;
    reasons.refuse(
      `${part}.${field}`,
      'quote-not-found',
      `The ${field} quote is not in ${where}.`,
      'Quote the text word for word.'
    );
  };
  if (lastFailed !== undefined) {
    quoted('before', (quote) => holds(lastFailed, quote), 'the last failed version');
  }
  if (candidate !== null) {
    const isNew = (quote) =>
      holds(candidate, quote) && ![...texts.values()].some((text) => holds(text, quote));
    quoted('after', isNew, 'v3 alone');
  }
}

function checkLastVersion(record, reasons) {
  const last = isRecord(record.lastVersion) ? record.lastVersion : {};
  const fields = {
    causes: 'what caused the failures',
    difference: 'what is different now',
    evidence: 'the evidence for it',
    remainingRisk: 'the risk that remains',
  };
  let size = 0;
  for (const [field, shape] of Object.entries(fields)) {
    if (reasons.text(`lastVersion.${field}`, last[field], shape)) size += last[field].length;
  }
  const confidence = isRecord(last.confidence) ? last.confidence : {};
  if (isText(confidence.reason)) size += confidence.reason.length;
  reasons.care('lastVersion.difference', last.difference);
  if (size > ONE_SCREEN) {
    reasons.refuse(
      'lastVersion',
      'too-long',
      `The case has ${size} characters; one screen holds ${ONE_SCREEN}.`,
      'Keep the causes, the difference, the evidence and the risk; link the rest.'
    );
  }
  const part = 'lastVersion.confidence';
  const levelled = reasons.oneOf(`${part}.level`, confidence.level, LEVELS);
  reasons.oneOf(`${part}.grade`, confidence.grade, GRADES);
  reasons.text(`${part}.reason`, confidence.reason, 'what the confidence rests on');
  if (levelled && confidence.level !== 'high') {
    reasons.stop(
      part,
      'low-confidence',
      `Confidence is ${confidence.level}. ${confidence.reason ?? ''}`.trim(),
      'Do not send v3 to its final review. Name what would raise the confidence and measure that first.'
    );
  } else if (levelled && ['Low', 'Very-low'].includes(confidence.grade)) {
    reasons.refuse(
      part,
      'weak-evidence',
      `Confidence is high on evidence graded ${confidence.grade}.`,
      'Raise the evidence with a measurement, or lower the confidence and stop.'
    );
  }
}

/** A case kept under .agentic/v3/<slug>/ is compared with the document it delivers. */
function checkDelivered(record, root, candidate, reasons) {
  const holder = dirname(root);
  const path = record.candidate?.path;
  if (basename(holder) !== 'v3' || basename(dirname(holder)) !== '.agentic') return;
  if (candidate === null || !isText(path)) return;
  const document = resolve(holder, '../..', path);
  const lines = (text) => text.replaceAll('\r\n', '\n');
  const same = existsSync(document) && lines(readFileSync(document, 'utf8')) === lines(candidate);
  if (same) return;
  reasons.refuse(
    'candidate.text',
    'copy-differs',
    `${path} does not hold the text that was checked.`,
    'Make the document and its copy in the case the same, and check that text.'
  );
}

function checkFinalReview(record, reasons) {
  if (record.finalReview === undefined) return;
  reasons.oneOf('finalReview.verdict', record.finalReview?.verdict, ['passed', 'failed']);
}

function check(record, root) {
  const reasons = new Reasons();
  const failedVersions = checkAlreadyFailed(record, reasons);
  if (reasons.items.length > 0) return { failedVersions, reasons: reasons.items };

  const failed = checkHistory(record, reasons);
  const texts = new Map();
  for (const version of failed) {
    if (isText(version.text)) texts.set(version.name, readText(root, version.text).text);
  }
  const file = record.candidate?.text;
  const read = reasons.text('candidate.text', file, 'the file that holds v3, beside case.json')
    ? readText(root, file)
    : null;
  const candidate = read === null ? null : read.text;
  const digest = read === null ? null : createHash('sha256').update(read.bytes).digest('hex');

  checkCauses(record, failed, reasons);
  const changed = checkConcepts(record, reasons);
  checkMeasures(record, failed, digest, reasons);
  checkEvidence(record, failed, reasons);
  checkSize(record, failed, reasons);
  const carriedOver = checkText(candidate, texts, reasons);
  checkBlind(record, failed, digest, reasons);
  checkConceptReading(record, { changed, texts, candidate, digest }, reasons);
  checkLastVersion(record, reasons);
  checkDelivered(record, root, candidate, reasons);
  checkFinalReview(record, reasons);
  return { failedVersions, candidateSha256: digest, carriedOver, reasons: reasons.items };
}

try {
  const path = process.argv[2];
  if (process.argv.length !== 3)
    throw new Error('Usage: check-case.mjs <case-directory>/case.json');
  const record = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  if (record?.schema !== SCHEMA) throw new Error(`The record must declare schema "${SCHEMA}"`);
  const { reasons, ...facts } = check(record, resolve(dirname(path)));
  const stopped = reasons.some((reason) => reason.kind === 'stop');
  const verdict = stopped ? 'stop' : reasons.length > 0 ? 'refused' : 'accepted';
  console.log(JSON.stringify({ verdict, ...facts, reasons }, null, 2));
  process.exitCode = verdict === 'accepted' ? 0 : 1;
} catch (error) {
  console.log(JSON.stringify({ error: error.message }));
  process.exitCode = 2;
}
