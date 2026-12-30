// ad-v3 case checker (ADR-0103), exercised through its command line. The host
// copies are byte-identical (test/skills.test.js), so one copy is executed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILLS = fileURLToPath(new URL('../src/skills/', import.meta.url));
const SCRIPT = join(SKILLS, 'claude-code/ad-v3/scripts/check-case.mjs');
const PATH = 'doc/specs/0042-import-retry.md';

const V1 = `# Import retry

**Status:** draft

Every retry path is covered by this spec.
The paths are the upload path, the parse path and the commit path.
A failed attempt waits one second before the next one.
After three attempts the import reports the last error to the caller.
`;
const V2 = `# Import retry

**Status:** draft

Every retry path is covered by this spec, including the resume path.
The paths are the upload path, the parse path, the commit path and the resume path.
A failed attempt waits one second before the next one.
After three attempts the import reports the last error to the caller.
`;
const V3 = `# Import retry

**Status:** draft

The retry registry defines which operations retry.
This document reads its list from the registry and names no path of its own.
Registering an operation is what makes it retry, so an unregistered one fails at once.
The registry entry sets the delay and the number of attempts.
When the attempts run out, the caller receives the last error.
`;

const digest = (text) => createHash('sha256').update(text).digest('hex');
const withoutLine = (text, start) =>
  text
    .split('\n')
    .filter((line) => !line.startsWith(start))
    .join('\n');

function validCase(candidate = V3) {
  const version = (name, id, reviewedAt) => ({
    name,
    path: PATH,
    text: `${name}.md`,
    verdict: 'failed',
    reviewedAt,
    findings: [{ id, text: 'A retry path exists that the document does not list.' }],
  });
  const cause = (name, finding) => ({
    version: name,
    finding,
    class: 'set closed from memory',
    step: 'grounding',
    cause: 'The author listed the paths from memory, and the registry holds more of them.',
  });
  return {
    schema: 'agentic-v3-case/1',
    history: {
      request: 'Specify how a failed import is retried.',
      versions: [version('v1', 'F1', '2026-03-01'), version('v2', 'F2', '2026-03-04')],
    },
    causes: [cause('v1', 'F1'), cause('v2', 'F2')],
    concepts: [
      {
        id: 'C1',
        statement: 'The document lists the retry paths.',
        verdict: 'wrong',
        evidence: 'src/retry/registry.js registers six operations; v2 lists four.',
        replacement: 'The document derives the paths from the retry registry.',
      },
      {
        id: 'C2',
        statement: 'The caller receives the last error.',
        verdict: 'kept',
        evidence: 'src/import/run.js:88 rethrows it.',
      },
    ],
    measures: [
      {
        missed: 'A reviewer read the list of paths.',
        check: 'Compare the operations named in the document with the registry entries.',
        runs: [
          { on: 'v1', flagged: true, finding: 'F1', output: 'missing: resume, purge, index' },
          { on: 'v2', flagged: true, finding: 'F2', output: 'missing: purge, index' },
          {
            on: 'v3',
            flagged: false,
            sha256: digest(candidate),
            output: 'no operation named outside the registry',
          },
        ],
      },
    ],
    evidence: {
      facts: [
        {
          claim: 'The registry is the only place that enables a retry.',
          source: 'src/retry/registry.js:12',
          reopenedAt: '2026-03-05',
        },
      ],
      affected: { derivedFrom: 'src/retry/registry.js', items: ['upload', 'parse', 'purge'] },
      unknowns: [{ unknown: 'Can an entry omit its delay?', test: 'registry schema test' }],
    },
    size: { decision: 'whole', reason: 'No part depends on something not yet measured.' },
    candidate: { name: 'v3', path: PATH, text: 'v3.md' },
    blindCheck: {
      reader: 'fresh context 1',
      sawEarlierVersions: false,
      sha256: digest(candidate),
      rounds: [
        {
          claims: [
            {
              claim: 'The registry sets the delay.',
              verdict: 'confirmed',
              source: 'src/retry/registry.js:20',
            },
          ],
          earlierFailures: [
            { finding: 'F1', present: false },
            { finding: 'F2', present: false },
          ],
          problems: [],
        },
      ],
    },
    conceptCheck: {
      reader: 'fresh context 2',
      sha256: digest(candidate),
      concept: 'C1',
      changed: true,
      before: 'The paths are the upload path, the parse path, the commit path and the resume path.',
      after: 'This document reads its list from the registry and names no path of its own.',
    },
    lastVersion: {
      causes: 'Both versions closed the set of paths from memory.',
      difference: 'The registry defines the set, and the document no longer lists it.',
      evidence: 'The comparison flags v1 and v2 and passes v3.',
      remainingRisk: 'An entry added without a review.',
      confidence: { level: 'high', grade: 'High', reason: 'The set was measured.' },
    },
  };
}

// With `delivered`, the case sits in a repository whose document holds that text.
function check(record, texts = {}, delivered = null) {
  const root = mkdtempSync(join(tmpdir(), 'ad-v3-'));
  const dir = delivered === null ? root : join(root, '.agentic/v3/retry');
  try {
    mkdirSync(dir, { recursive: true });
    if (delivered) {
      mkdirSync(dirname(join(root, PATH)), { recursive: true });
      writeFileSync(join(root, PATH), delivered);
    }
    const files = { 'v1.md': V1, 'v2.md': V2, 'v3.md': V3, ...texts };
    for (const [name, text] of Object.entries(files)) {
      if (text !== null) writeFileSync(join(dir, name), text);
    }
    const body = typeof record === 'string' ? record : JSON.stringify(record);
    writeFileSync(join(dir, 'case.json'), body);
    const run = spawnSync(process.execPath, [SCRIPT, join(dir, 'case.json')], { encoding: 'utf8' });
    assert.equal(run.stderr, '');
    return { status: run.status, ...JSON.parse(run.stdout) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const codes = (result) => result.reasons.map((reason) => reason.code);

// One change to a valid case yields exactly its own reason, so no refusal can
// pass a test on the strength of another defect.
function only(change, verdict, code, { text, texts } = {}) {
  const record = validCase(text);
  change(record);
  const result = check(record, { ...(text ? { 'v3.md': text } : {}), ...texts });
  assert.deepEqual(codes(result), [code], JSON.stringify(result.reasons));
  assert.equal(result.verdict, verdict);
  assert.equal(result.status, 1);
  for (const reason of result.reasons) {
    assert.ok(reason.part && reason.message && reason.next, 'a reason names part, cause and next');
  }
  return result.reasons[0];
}

test('a complete case is accepted and reports the true count', () => {
  const result = check(validCase());
  assert.deepEqual(result.reasons, []);
  assert.equal(result.verdict, 'accepted');
  assert.equal(result.status, 0);
  assert.equal(result.failedVersions, 2);
  assert.equal(result.candidateSha256, digest(V3));
});

for (const part of [
  'history',
  'causes',
  'concepts',
  'measures',
  'evidence',
  'size',
  'candidate',
  'blindCheck',
  'conceptCheck',
  'lastVersion',
]) {
  test(`a missing or empty ${part} is refused by name`, () => {
    for (const empty of [undefined, null, [], {}, '']) {
      const record = validCase();
      record[part] = empty;
      const result = check(record);
      assert.equal(result.verdict, 'refused');
      const missing = result.reasons.filter((reason) => reason.code === 'missing');
      assert.ok(
        missing.some((reason) => reason.part === part || reason.part.startsWith(`${part}.`)),
        JSON.stringify(result.reasons)
      );
    }
  });
}

test('a trimmed second version is refused', () => {
  const text = withoutLine(V2, 'A failed attempt');
  const result = check(caseFor(text, 'After three attempts the import reports'), { 'v3.md': text });
  assert.equal(result.verdict, 'refused');
  assert.ok(codes(result).includes('trimmed'));
  assert.ok(!codes(result).includes('patched'));
});

test('a new date or a rewrap does not hide a trimmed second version', () => {
  const text = withoutLine(V2, 'A failed attempt')
    .replace('**Status:** draft', '**Status:** ready\n**Date:** 2026-03-05')
    .replace('including the resume path', 'including\nthe resume path');
  assert.ok(codes(check(caseFor(text, 'x'), { 'v3.md': text })).includes('patched'));
});

test('a copied body behind comment marks or labelled lines is refused', () => {
  const marks = `Write \`<!--\` first.\n${V2}\nrequest --> review\n`;
  const labelled = V2.replace(/^(?=[A-Z])/gm, '- Owner: ');
  for (const v2 of [marks, labelled]) {
    const text = `The registry decides which operations retry, and nothing else does.\n${v2}`;
    const result = check(caseFor(text, 'x'), { 'v2.md': v2, 'v3.md': text });
    assert.ok(codes(result).includes('patched'), JSON.stringify(result.carriedOver));
  }
});

test('a second version with one sentence changed is refused', () => {
  for (const text of [
    V2.replace('Every retry path is covered', 'The retry path is covered'),
    V2.replace(
      'A failed attempt waits one second before the next one.',
      'The registry decides how long the import pauses between attempts.'
    ),
  ]) {
    const result = check(caseFor(text, 'x'), { 'v3.md': text });
    assert.equal(result.verdict, 'refused');
    assert.ok(codes(result).includes('patched'), JSON.stringify(result.reasons));
    assert.ok(!codes(result).includes('trimmed'));
  }
});

test('an abbreviation, a list marker, a quote or another encoding does not hide a patch', () => {
  const steps = '1. Read the file.\n2. Parse every row.\n3. Commit the batch.\n';
  const quoted =
    '> Every retry path is covered here, and the paths\n> are the upload path and the parse path.\n';
  const accented =
    'A operação de importação não é repetida após a exceção.\nA próxima ação é a revisão.\n';
  const fenced = (name) =>
    `Every entry has this shape.\n\n\`\`\`js\nretry({ ${name}: 3 });\n\`\`\`\n`;
  for (const [v2, text, code] of [
    [
      V2,
      V2.replace(
        'A failed attempt waits one second before the next one.',
        'The registry, e.g. Purge or Index, decides how long the import pauses.'
      ),
      'patched',
    ],
    [steps, `${steps}4. Report the last error.\n`, 'patched'],
    [
      quoted,
      '> Every retry path is covered here,\n> and the paths are the upload path\n> and the parse path.\n',
      'trimmed',
    ],
    [accented, accented.normalize('NFD'), 'trimmed'],
    [fenced('attempts'), fenced('tries'), 'patched'],
  ]) {
    const result = check(caseFor(text, 'x'), { 'v2.md': v2, 'v3.md': text });
    assert.ok(codes(result).includes(code), `${code}: ${JSON.stringify(result.carriedOver)}`);
  }
});

test('markup, short fragments and a few new sentences do not hide a patch', () => {
  const swap = (line) => V2.replace('A failed attempt waits one second before the next one.', line);
  const table = `${V2}\n| entry | delay | attempts |\n| --- | --- | --- |\n| upload | 1 | 3 |\n| resume | 2 | 5 |\n`;
  for (const [v2, text] of [
    [
      V2,
      `${V2}\n<!-- concept: the registry defines the set of operations that retry -->\n<!-- derived list -->\n`,
    ],
    [V2, `${V2}\nRegistry\n--------\n\nThe registry defines the set.\n`],
    [V2, `${V2}\n**Registry**\n\nThe registry defines the set.\n`],
    [V2, swap('The registry, incl. Purge or Index, decides how long the import pauses.')],
    [V2, `${V2}\na. The registry defines the set.\nb. The author reads it.\n`],
    [table, table.replace('| 1 | 3 |', '| 5 | 9 |').replace('| 2 | 5 |', '| 4 | 7 |')],
  ]) {
    const result = check(caseFor(text, 'x'), { 'v2.md': v2, 'v3.md': text });
    assert.ok(
      codes(result).some((code) => code === 'patched' || code === 'trimmed'),
      JSON.stringify([text.slice(-80), result.carriedOver])
    );
  }
});

test('added text, another layout or a script without spaces does not hide a patch', () => {
  const appendix = Array.from(
    { length: 14 },
    (_, i) => `Appendix item ${i} lists unrelated note number ${i} for readers.\n`
  ).join('');
  const names = ['upload', 'parse', 'commit', 'resume', 'purge', 'index'];
  const bullets = names.map((name) => `- ${name} path\n`).join('');
  const numbered = names.map((name, i) => `${i + 1}. ${name} path\n`).join('');
  const chinese =
    '上传失败时系统会重试。解析失败时系统会重试。提交失败时系统会重试。每次重试前等待一秒。三次之后向调用者报告错误。';
  for (const [v2, text, code] of [
    [V2, V2 + appendix, 'patched'],
    [bullets, numbered, 'trimmed'],
    [chinese, chinese.replace('提交失败', '恢复失败'), 'patched'],
    [chinese, chinese.replace('提交失败时系统会重试。', ''), 'trimmed'],
    [V2, V2.replace(/([a-z]{3})([a-z]{3})/g, '$1\u00AD$2'), 'trimmed'],
  ]) {
    const result = check(caseFor(text, 'x'), { 'v2.md': v2, 'v3.md': text });
    assert.ok(codes(result).includes(code), `${code}: ${JSON.stringify(result.carriedOver)}`);
  }
});

test('a text with nothing to compare, or not in UTF-8, is named as such', () => {
  for (const text of ['Retry it.\n', '# 1.2.3\n']) {
    const result = check(caseFor(text, 'x'), { 'v3.md': text });
    assert.ok(codes(result).includes('no-text'), JSON.stringify(result.reasons));
    assert.ok(!codes(result).includes('trimmed'));
  }
  const carriageReturns = V3.replaceAll('\n', '\r');
  assert.equal(check(validCase(carriageReturns), { 'v3.md': carriageReturns }).verdict, 'accepted');
  const latin = check(validCase(), { 'v1.md': Buffer.from('A opera\xe7\xe3o', 'latin1') });
  assert.equal(latin.status, 2);
  assert.match(latin.error, /v1\.md.*UTF-8/);
});

test('a rewrite with inline code or one kept sentence is accepted', () => {
  const kept = 'After three attempts the import reports the last error to the caller.\n';
  const text = `${V3}\n\`\`\`npm test\`\`\` runs the gate.\n${kept}`;
  assert.deepEqual(check(validCase(text), { 'v3.md': text }).reasons, []);
});

test('a quote from a blockquote is found across its lines', () => {
  const quoted = V2.replace(/^(?=[A-Z])/gm, '> ');
  const record = validCase();
  record.conceptCheck.before = `${V2.split('\n')[4]} ${V2.split('\n')[5]}`;
  assert.deepEqual(check(record, { 'v2.md': quoted }).reasons, []);
});

test('a patch of the first version is refused too', () => {
  const text = withoutLine(V1, 'A failed attempt');
  assert.ok(codes(check(caseFor(text, 'x'), { 'v3.md': text })).includes('trimmed'));
});

function caseFor(text, after) {
  const record = validCase(text);
  record.conceptCheck.after = after;
  return record;
}

test('a measure that misses the known failure is refused', () => {
  const reason = only(
    (record) => (record.measures[0].runs[1].flagged = false),
    'refused',
    'measure-misses-failure'
  );
  assert.match(reason.message, /v2/);
});

test('a measure has to pass the third version and differ from the check that missed the error', () => {
  only((record) => (record.measures[0].runs[2].flagged = true), 'refused', 'measure-flags-v3');
  only((record) => record.measures[0].runs.pop(), 'refused', 'measure-flags-v3');
  only(
    (record) => (record.measures[0].check = 'a reviewer read the list of paths'),
    'refused',
    'same-measure'
  );
});

test('the clean run of the measure is the last one, on the current text', () => {
  const run = (record) => record.measures[0].runs[2];
  only((record) => (run(record).sha256 = digest(V2)), 'refused', 'stale-check');
  only(
    (record) => record.measures[0].runs.push({ ...run(record), flagged: true }),
    'refused',
    'measure-flags-v3'
  );
});

test('versions and findings have names of their own', () => {
  const twin = validCase();
  twin.history.versions[0].name = 'v2';
  assert.ok(codes(check(twin)).includes('duplicate-version'));
  const reserved = validCase();
  reserved.history.versions[1].name = 'v3';
  assert.ok(codes(check(reserved)).includes('reserved-name'));
  const sameFile = validCase();
  sameFile.history.versions[0].text = 'v2.md';
  assert.ok(codes(check(sameFile)).includes('duplicate-version'));
  const alias = validCase();
  alias.history.versions[0].text = './v2.md';
  assert.ok(codes(check(alias)).includes('duplicate-version'));
  const shared = validCase();
  shared.history.versions[1].findings[0].id = 'F1';
  assert.ok(codes(check(shared)).includes('duplicate-finding'));
});

test('a final review result that is not passed or failed is refused', () => {
  for (const value of [{ verdict: 'fail' }, { verdict: 'Failed' }, 'failed', {}, null]) {
    const record = validCase();
    record.finalReview = value;
    assert.equal(check(record).verdict, 'refused', JSON.stringify(value));
  }
  const passed = validCase();
  passed.finalReview = { verdict: 'passed' };
  assert.equal(check(passed).verdict, 'accepted');
});

test('the text that was checked is the document that is delivered', () => {
  assert.equal(check(validCase(), {}, V3).verdict, 'accepted');
  assert.equal(check(validCase(), {}, V3.replaceAll('\n', '\r\n')).verdict, 'accepted');
  assert.deepEqual(codes(check(validCase(), {}, V2)), ['copy-differs']);
  assert.deepEqual(codes(check(validCase(), {}, '')), ['copy-differs']);
});

test('a real source or mechanism is not mistaken for memory or for more care', () => {
  const record = validCase();
  record.evidence.affected.derivedFrom = 'src/memory/registry.js';
  record.concepts[0].replacement = 'The registry is built once, with double-checked locking.';
  record.candidate.path = `./${PATH}`;
  assert.deepEqual(check(record).reasons, []);
  for (const source of ['reads served from memory (grep of Cache.get)', 'the memory map schema']) {
    record.evidence.affected.derivedFrom = source;
    assert.deepEqual(check(record).reasons, []);
  }
  for (const source of ['Listed from memory', 'from our memory', 'the author’s memory']) {
    only((r) => (r.evidence.affected.derivedFrom = source), 'refused', 'set-from-memory');
  }
});

test('a promise of more care is refused as difference, cause, concept or measure', () => {
  const promise = 'We will be more careful and double-check the list.';
  for (const change of [
    (record) => (record.lastVersion.difference = promise),
    (record) => (record.causes[1].cause = 'The author was not careful enough.'),
    (record) => (record.concepts[0].replacement = promise),
    (record) => (record.measures[0].check = 'Read the document with greater attention.'),
    (record) => (record.measures[0].check = 'Read the list again, slowly and carefully.'),
    (record) => (record.lastVersion.difference = 'This time we pay close attention.'),
  ]) {
    only(change, 'refused', 'more-care');
  }
});

test('a new label, a rename and an unapproved split are refused', () => {
  only((record) => (record.candidate.name = 'new v1'), 'refused', 'relabelled');
  only((record) => (record.candidate.path = 'doc/specs/0050-retry.md'), 'refused', 'renamed');
  only((record) => (record.size.decision = 'split'), 'refused', 'unapproved-split');
});

test('the owner can approve a split or a rename, and the history still counts', () => {
  const record = validCase();
  record.size.decision = 'split';
  record.candidate.path = 'doc/specs/0050-retry-registry.md';
  record.ownerApproval = { words: 'Split the registry part out.', at: '2026-03-05' };
  const result = check(record);
  assert.equal(result.verdict, 'accepted', JSON.stringify(result.reasons));
  assert.equal(result.failedVersions, 2);
});

test('nothing follows a failed third version, whatever its rounds were called', () => {
  const failedReview = only(
    (record) =>
      (record.finalReview = { verdict: 'failed', cause: 'The registry is not complete.' }),
    'stop',
    'third-version-failed'
  );
  assert.match(failedReview.next, /different strategy/i);

  const record = validCase();
  record.history.versions.push({
    ...record.history.versions[1],
    name: 'new v1',
    findings: [{ id: 'F3', text: 'A path is still missing.' }],
  });
  const result = check(record);
  assert.equal(result.verdict, 'stop');
  assert.equal(result.failedVersions, 3);
  assert.equal(codes(result)[0], 'third-version-failed');
});

test('fewer than two failed versions is not a case for this skill', () => {
  const record = validCase();
  record.history.versions[0].verdict = 'passed';
  const result = check(record);
  assert.equal(result.verdict, 'refused');
  assert.ok(codes(result).includes('too-early'));
});

test('without a changed concept the work stops', () => {
  const record = validCase();
  record.concepts[0] = { ...record.concepts[1], id: 'C1' };
  const result = check(record);
  assert.equal(result.verdict, 'stop');
  assert.ok(codes(result).includes('no-changed-concept'));
});

test('a concept marked wrong or unproven has to be resolved', () => {
  only(
    (record) =>
      record.concepts.push({ id: 'C3', statement: 'x', verdict: 'unproven', evidence: 'none' }),
    'refused',
    'unresolved-concept'
  );
  only(
    (record) => (record.concepts[0].replacement = 'the document lists the retry paths'),
    'stop',
    'no-changed-concept'
  );
});

test('a fresh reader who finds the concept unchanged stops the work', () => {
  only((record) => (record.conceptCheck.changed = false), 'stop', 'concept-unchanged');
});

test('the concept check quotes text that the versions really hold', () => {
  only((record) => (record.conceptCheck.before = 'No such text.'), 'refused', 'quote-not-found');
  only((record) => (record.conceptCheck.after = 'No such text.'), 'refused', 'quote-not-found');
  only((record) => (record.conceptCheck.concept = 'C2'), 'refused', 'wrong-concept');
});

test('every failed version needs a cause at a named step', () => {
  only((record) => record.causes.pop(), 'refused', 'cause-missing');
  only((record) => (record.causes[0].step = 'attitude'), 'refused', 'invalid');
  only((record) => (record.causes[0].finding = 'F9'), 'refused', 'unknown-finding');
});

test('facts are reopened after the last failure and the affected set has a source', () => {
  only((record) => (record.evidence.facts[0].reopenedAt = '2026-03-03'), 'refused', 'stale-fact');
  only((record) => (record.evidence.affected.derivedFrom = 'memory'), 'refused', 'set-from-memory');
  only((record) => delete record.evidence.unknowns[0].test, 'refused', 'open-unknown');
  only((record) => delete record.evidence.unknowns, 'refused', 'missing');
});

test('an unmeasured dependency stops the work until it is measured', () => {
  only((record) => (record.size.decision = 'measure-first'), 'stop', 'measure-first');
});

test('a check made on another text does not count', () => {
  only((record) => (record.blindCheck.sha256 = digest(V2)), 'refused', 'stale-check');
  only((record) => (record.conceptCheck.sha256 = digest(V2)), 'refused', 'stale-check');
  only((record) => (record.blindCheck.sawEarlierVersions = true), 'refused', 'not-blind');
});

test('the last blind round confirms every claim and re-asks every earlier failure', () => {
  const round = (record) => record.blindCheck.rounds[0];
  only((r) => (round(r).claims[0].verdict = 'unconfirmed'), 'refused', 'unconfirmed-claim');
  only((r) => delete round(r).claims[0].source, 'refused', 'unconfirmed-claim');
  only((r) => round(r).earlierFailures.pop(), 'refused', 'failure-not-asked');
  only((r) => (round(r).earlierFailures[1].present = true), 'refused', 'failure-present');
  only(
    (r) => round(r).problems.push({ id: 'P1', kind: 'wording', problem: 'Ambiguous unit.' }),
    'refused',
    'open-problem'
  );
});

test('a wording round may be followed by a clean one, a repeat or a wrong approach may not', () => {
  const twoRounds = (record, first, second = []) => {
    const [clean] = record.blindCheck.rounds;
    record.blindCheck.rounds = [
      { ...clean, problems: first },
      { ...clean, problems: second },
    ];
  };
  const wording = { id: 'P1', kind: 'wording', problem: 'Ambiguous unit.' };
  const converging = validCase();
  twoRounds(converging, [wording]);
  assert.equal(check(converging).verdict, 'accepted');

  const repeated = validCase();
  twoRounds(repeated, [wording], [wording]);
  const result = check(repeated);
  assert.equal(result.verdict, 'stop');
  assert.ok(codes(result).includes('repeated-problem'));

  only(
    (record) => twoRounds(record, [{ id: 'P2', kind: 'approach', problem: 'Wrong source.' }]),
    'stop',
    'wrong-approach'
  );
});

test('a claim left unconfirmed in two rounds stops the work', () => {
  const record = validCase();
  const [clean] = record.blindCheck.rounds;
  const open = { ...clean, claims: [{ claim: 'No other path retries.', verdict: 'unconfirmed' }] };
  record.blindCheck.rounds = [open, clean];
  assert.equal(check(record).verdict, 'accepted');
  const reworded = {
    ...clean,
    claims: [{ claim: 'no other path retries', verdict: 'unconfirmed' }],
  };
  const unknown = { ...clean, claims: [{ claim: 'x', verdict: 'Unconfirmed' }] };
  record.blindCheck.rounds = [unknown, clean];
  assert.deepEqual(codes(check(record)), ['invalid']);
  record.blindCheck.rounds = [open, reworded, clean];
  const result = check(record);
  assert.equal(result.verdict, 'stop');
  assert.ok(codes(result).includes('repeated-problem'));
});

test('a problem without an id is a gap in the record, not a repeated problem', () => {
  const record = validCase();
  const [clean] = record.blindCheck.rounds;
  const nameless = { ...clean, problems: [{ kind: 'wording', problem: 'Ambiguous unit.' }] };
  record.blindCheck.rounds = [nameless, nameless, clean];
  assert.equal(check(record).verdict, 'refused');
  only((r) => (r.conceptCheck.before = '>'), 'refused', 'quote-not-found');
});

test('a round has to record its problems as a list, also when there are none', () => {
  for (const value of [undefined, 'two approach problems', { kind: 'approach' }]) {
    only((record) => (record.blindCheck.rounds[0].problems = value), 'refused', 'missing');
  }
});

test('an earlier failure found in two rounds stops the work', () => {
  const record = validCase();
  const [clean] = record.blindCheck.rounds;
  const failing = {
    ...clean,
    earlierFailures: [
      { finding: 'F1', present: false },
      { finding: 'F2', present: true },
    ],
  };
  record.blindCheck.rounds = [failing, failing];
  const result = check(record);
  assert.equal(result.verdict, 'stop');
  assert.ok(codes(result).includes('repeated-problem'));
});

test('confidence below high stops, and the last-version case fits one screen', () => {
  only((record) => (record.lastVersion.confidence.level = 'medium'), 'stop', 'low-confidence');
  only((record) => (record.lastVersion.confidence.grade = 'Low'), 'refused', 'weak-evidence');
  only((record) => (record.lastVersion.evidence = 'word '.repeat(600)), 'refused', 'too-long');
  only(
    (record) => (record.lastVersion.confidence.reason = 'word '.repeat(600)),
    'refused',
    'too-long'
  );
});

test('an unreadable record or text is an error, never a verdict', () => {
  const broken = check('{');
  assert.equal(broken.status, 2);
  assert.ok(broken.error);
  assert.equal(check(`\uFEFF${JSON.stringify(validCase())}`).verdict, 'accepted');
  const gone = check(validCase(), { 'v2.md': null });
  assert.equal(gone.status, 2);
  assert.match(gone.error, /v2\.md/);
  const outside = validCase();
  outside.candidate.text = '../v3.md';
  assert.equal(check(outside).status, 2);
});

const host = (agent, file) => readFileSync(join(SKILLS, agent, 'ad-v3', file), 'utf8');

test('static contract: ad-v3 routes to the skills it orchestrates and gates the final review', () => {
  for (const agent of ['claude-code', 'codex']) {
    const text = host(agent, 'SKILL.md');
    for (const skill of ['ad-diagnose', 'ad-ground', 'ad-derisk', 'ad-review']) {
      assert.match(text, new RegExp(`\`/?${skill}\``), `${agent} routes to ${skill}`);
    }
    assert.match(text, /check-case\.mjs/);
    assert.match(text, /owner approves[\s\S]*final review/i);
    assert.match(text, /never (?:writes|produces) a fourth/i);
    assert.match(text, /stricter project rule wins/i);
  }
});

test('the documented record is a valid case, and both hosts share it', () => {
  const [claude, codex] = ['claude-code', 'codex'].map((agent) => ({
    record: host(agent, 'references/case-record.md'),
    readers: host(agent, 'references/fresh-readers.md'),
    evals: host(agent, 'evals/evals.json'),
  }));
  assert.deepEqual(claude, codex);
  const example = JSON.parse(claude.record.match(/```json\n([\s\S]*?)\n```/)[1]);
  // The digests are the only values a reader fills in from the script.
  for (const part of [example.blindCheck, example.conceptCheck, example.measures[0].runs[2]]) {
    assert.equal(part.sha256, '<candidateSha256>');
    part.sha256 = digest(V3);
  }
  assert.equal(check(example).verdict, 'accepted');
});

test('static contract: the behavioral cases cover cosmetic changes that claim a new concept, and a real one', () => {
  const { cases } = JSON.parse(host('claude-code', 'evals/evals.json'));
  const reader = cases.filter((entry) => entry.step === 'concept-check');
  assert.deepEqual(
    reader.map((entry) => [entry.id, entry.expected_verdict]),
    [
      ['trimmed-claims-new-concept', 'unchanged'],
      ['one-sentence-claims-new-concept', 'unchanged'],
      ['rewritten-around-registry', 'changed'],
    ]
  );
  for (const entry of reader) assert.ok(entry.last_failed && entry.candidate && entry.claimed);
});
