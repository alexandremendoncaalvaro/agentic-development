import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/agentic.js', import.meta.url));
function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'visual-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    run: (...args) =>
      spawnSync(process.execPath, [cli, 'visual', ...args], { cwd, encoding: 'utf8' }),
    read: () => readFileSync(join(cwd, 'report.html'), 'utf8'),
  };
}
test('visual exports only the selected task in an offline document and refuses overwrite', (t) => {
  const { cwd, run, read } = fixture(t);
  mkdirSync(join(cwd, 'doc/tasks'), { recursive: true });
  writeFileSync(
    join(cwd, 'doc/tasks/0001-export.md'),
    '**Status:** in-progress\n## Plan\n- [ ] Resize frames\n## Acceptance Criteria\n- [ ] Count frames\n## Notes\nPrivate note'
  );
  const out = run('report.html');
  assert.equal(out.status, 0, out.stderr);
  const html = read();
  assert.match(html, /Resize frames/);
  assert.match(html, /Count frames/);
  assert.doesNotMatch(html, /Private note|710 KB|Lumen/);
  assert.match(html, /data:font\/woff2/);
  assert.notEqual(run('report.html', '--demo').status, 0);
  assert.equal(read(), html);
});
test('demo is explicit and contains the reference flow without private project text', (t) => {
  const { run, read } = fixture(t);
  const result = run('report.html', '--demo');
  assert.equal(result.status, 0, result.stderr);
  assert.match(read(), /710 KB/);
  assert.match(read(), /Demonstração local/);
});
test('project markup stays inert and the report has no remote resource policy', (t) => {
  const { cwd, run, read } = fixture(t);
  mkdirSync(join(cwd, 'doc/tasks'), { recursive: true });
  writeFileSync(
    join(cwd, 'doc/tasks/0001-test.md'),
    '**Status:** in-progress\n## Plan\n- [ ] </script><img src=x onerror=alert(1)>'
  );
  assert.equal(run('report.html').status, 0);
  const html = read();
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /default-src 'none'/);
  assert.match(html, /script-src 'sha256-/);
});
test('serializer keeps the end tag as literal data', async () => {
  const { visualDocument } = await import('../src/lib/visual/document.js');
  const value = { title: '</script><img src=x>' };
  const html = visualDocument(value);
  const payload = html.match(/id="data">([\s\S]*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(payload), value);
});
test('visual documents and distinguishes invalid arguments and write errors', (t) => {
  const { run } = fixture(t);
  assert.equal(run('invalid.txt').status, 1);
  assert.equal(run('absent/report.html', '--demo').status, 2);
  assert.match(run('--help').stdout, /2 .*write/);
});
test('an explicit target uses the bundled acceptance checker and never exposes proof notes', async (t) => {
  const { createHash } = await import('node:crypto');
  const { cwd, run, read } = fixture(t);
  mkdirSync(join(cwd, 'doc/tasks'), { recursive: true });
  const key = createHash('sha256').update('Count frames').digest('hex');
  writeFileSync(
    join(cwd, 'doc/tasks/0001-export.md'),
    '**Status:** in-progress\n## Acceptance Criteria\n- [x] Count frames\n## Notes\n- Proof ' +
      key +
      ' old pass private-reference'
  );
  const result = run('report.html', '--target', 'new');
  assert.equal(result.status, 0, result.stderr);
  const model = JSON.parse(read().match(/id="data">([\s\S]*?)<\/script>/)[1]);
  assert.equal(model.criteria[0].state, 'Prova antiga');
  assert.doesNotMatch(read(), /private-reference/);
});
test('open with pass and checked with fail retain both independent states', async (t) => {
  const { createHash } = await import('node:crypto');
  const { cwd, run, read } = fixture(t);
  mkdirSync(join(cwd, 'doc/tasks'), { recursive: true });
  const proof = (s, result) =>
    '- Proof ' +
    createHash('sha256').update(s).digest('hex') +
    ' current ' +
    result +
    ' observation';
  writeFileSync(
    join(cwd, 'doc/tasks/0001-check.md'),
    [
      '**Status:** in-progress',
      '## Acceptance Criteria',
      '- [ ] Open',
      '- [x] Checked',
      '## Notes',
      proof('Open', 'pass'),
      proof('Checked', 'fail'),
    ].join('\n')
  );
  assert.equal(run('report.html', '--target', 'current').status, 0);
  const model = JSON.parse(read().match(/id="data">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(
    model.criteria.map((x) => [x.checked, x.state]),
    [
      [false, 'Registro positivo'],
      [true, 'Reprovado'],
    ]
  );
});
