import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function run(skill, script, args, input, status) {
  const path = fileURLToPath(
    new URL('../src/skills/codex/' + skill + '/scripts/' + script + '.mjs', import.meta.url)
  );
  const result = spawnSync(process.execPath, [path, ...args], { input, encoding: 'utf8' });
  assert.equal(result.status, status, result.stderr + result.stdout);
  return JSON.parse(result.stdout);
}

function check(lines, notes = '', status = 1, target = 'build-7') {
  const task = [
    '# Task',
    '## Acceptance Criteria',
    ...lines,
    '## Plan',
    '- [x] Run',
    '## Notes',
    '### 2026-12-17',
    notes,
    '## Definition of Done',
    '- [ ] Merge',
  ].join('\r\n');
  return run('ad-task', 'check-proof', [target], task, status);
}

const item = '- [ ] One export';
test('missing evidence yields a key and the checkbox alone cannot satisfy it', () => {
  const [row] = check([item]);
  assert.equal(row.state, 'missing');
  assert.match(row.key, /^[a-f0-9]{64}$/);
  assert.deepEqual(check(['- [x] One export']), [row]);
});
test('the same proof covers only its expectation on its tested target', () => {
  const [{ key }] = check([item]);
  const note = '- Proof ' + key + ' build-7 pass tests/export:17';
  assert.equal(check([item], note, 0)[0].state, 'pass');
  assert.equal(check(['- [x] Two exports'], note)[0].state, 'missing');
  assert.equal(check([item], note, 1, 'build-8')[0].state, 'stale');
});
test('a later failed or pending result supersedes a pass only for its own criterion', () => {
  const lines = [item, '- [x] One import'];
  const notes = check(lines).map(({ key }) => '- Proof ' + key + ' build-7 ');
  for (const state of ['fail', 'pending']) {
    const log = [...notes.map((n) => n + 'pass run-2'), notes[1] + state + ' run-3'].join('\n');
    assert.deepEqual(
      check(lines, log).map((r) => r.state),
      ['pass', state]
    );
  }
});
test('ambiguous records cannot manufacture coverage or mask later evidence', () => {
  for (const lines of [
    [],
    [item, item],
    [item, 'continued expectation'],
    [item, '## Acceptance Criteria', item],
  ]) {
    assert.ok(check(lines, '', 2).error);
  }
  const [{ key }] = check([item]);
  const note = '- Proof ' + key + ' build-7 pass run';
  for (const suffix of [
    '\n- Proof ' + key + ' build-7 fail',
    '\n## Notes\n',
    '\n- Proof typo',
    '\n~~~',
  ]) {
    assert.ok(check([item], note + suffix, 2).error);
  }
  assert.ok(check([item], note, 2, '').error);
});
function owners(input, status) {
  return run('ad-subagent', 'check-owners', [], JSON.stringify(input), status);
}
test('parallel owners see every shared path, while readers and distinct writes pass', () => {
  const a = { worker: 'first', writes: ['src/a.js', 'src/b.js'] };
  const b = { worker: 'second', writes: ['src/c.js'] };
  assert.deepEqual(owners([a, b, { worker: 'reader', writes: [] }], 0), []);
  assert.deepEqual(owners([a, { ...b, writes: ['src/b.js', 'src/a.js'] }], 1), [
    { path: 'src/a.js', workers: ['first', 'second'] },
    { path: 'src/b.js', workers: ['first', 'second'] },
  ]);
});
test('parallel plans reject ambiguous owners and paths, and catch case aliases conservatively', () => {
  const a = { worker: 'a', writes: ['src/x.js'] };
  for (const invalid of [
    [],
    [a, a],
    [{ worker: 'b', writes: 'x' }],
    ...['../x', '/x', 'C:/x', './x', 'src/*', 'src//x', ''].map((path) => [
      { worker: 'a', writes: [path] },
    ]),
  ]) {
    assert.ok(owners(invalid, 2).error);
  }
  assert.deepEqual(owners([a, { worker: 'b', writes: ['SRC\\X.js', 'src/x.js'] }], 1), [
    { path: 'src/x.js', workers: ['a', 'b'] },
  ]);
});
import { readFileSync } from 'node:fs';
function instructions(host, skill) {
  return readFileSync(
    new URL('../src/skills/' + host + '/ad-' + skill + '/SKILL.md', import.meta.url),
    'utf8'
  );
}
test('static contract: invalidated assumptions reach acceptance and review on both hosts', () => {
  for (const host of ['codex', 'claude-code']) {
    assert.match(instructions(host, 'derisk'), /refuted assumption[\s\S]*no impact/i);
    assert.match(instructions(host, 'task'), /check-proof\.mjs/);
    assert.match(instructions(host, 'tdd'), /integrated result/);
    assert.match(instructions(host, 'review'), /stale evidence/);
  }
});
test('static contract: delegated work carries the inputs, verification and stop condition', () => {
  for (const host of ['codex', 'claude-code']) {
    const skill = instructions(host, 'subagent');
    assert.match(skill, /check-owners\.mjs/);
    assert.match(skill, /inputs actually checked/);
    assert.match(skill, /stop condition/);
  }
});
test('ambiguous proof markers cannot hide a later failure', () => {
  const [{ key }] = check([item]);
  for (const marker of ['* Proof', '+ Proof', '- proof', '1. Proof']) {
    const log =
      '- Proof ' + key + ' build-7 pass run-1\n' + marker + ' ' + key + ' build-7 fail run-2';
    assert.ok(check([item], log, 2).error);
  }
});
test('hidden proof inside a comment cannot establish coverage', () => {
  const [{ key }] = check([item]);
  assert.ok(check([item], '<!--\n- Proof ' + key + ' build-7 pass run\n-->', 2).error);
});
test('static contract: the pilot preserves existing records and controls', () => {
  for (const host of ['codex', 'claude-code']) {
    assert.match(instructions(host, 'derisk'), /optional pilot/i);
    assert.match(instructions(host, 'subagent'), /optional preflight/i);
    assert.match(instructions(host, 'task'), /missing and stale.*pending/i);
  }
});
test('static contract: boundary examples keep the contract for unaffected work', () => {
  for (const host of ['codex', 'claude-code']) {
    assert.match(instructions(host, 'spec'), /unaffected control[\s\S]*atomic batch/i);
  }
});
test('static contract: human judgment follows the artifact that was seen', () => {
  for (const host of ['codex', 'claude-code']) {
    assert.match(
      instructions(host, 'task'),
      /In the optional pilot,[\s\S]*decision role[\s\S]*version actually judged[\s\S]*changed capture/i
    );
  }
});
