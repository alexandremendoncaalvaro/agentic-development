import assert from 'node:assert/strict';
import { test } from 'node:test';
import report from './fixtures/briefing/active-task.json' with { type: 'json' };
import { visualModel } from '../src/lib/visual/model.js';

test('plan progress counts only plan checkboxes, retaining the first open item', () => {
  const view = visualModel(report);
  assert.match(view.title, /0111/);
  assert.equal(view.status, 'Em andamento');
  assert.deepEqual(view.counts, { done: 2, total: 5 });
  assert.equal(view.tasks.length, 5);
  assert.equal(view.tasks[0].title, report.plan.open[0]);
  assert.equal(view.tasks[0].state, 'Em aberto');
  assert.equal(view.tasks.at(-1).state, 'Concluído');
});

test('completed criteria appear as a count while open criteria retain their source', () => {
  const { criteria } = visualModel(report);
  assert.equal(criteria.length, 8);
  assert.equal(criteria[0].title, report.acceptance.open[0]);
  assert.equal(criteria[3].title, 'Aceite · 2 concluídos');
  assert.equal(criteria[4].detail, 'Conclusão');
  assert.equal(criteria[4].title, report.definitionOfDone.open[0]);
});

test('ambiguous selection and unreadable sources leave an empty view with explicit limits', () => {
  const view = visualModel({
    task: null,
    plan: null,
    cannotTell: ['task', 'git', 'roadmap', 'gate'],
    unreadable: [{ path: 'private' }],
  });
  assert.equal(view.status, 'Indefinida');
  assert.equal(view.counts, null);
  assert.deepEqual([...view.tasks, ...view.criteria, ...view.history], []);
  assert.equal(view.unknowns.length, 5);
  assert.doesNotMatch(JSON.stringify(view), /private/);
});

test('history distinguishes approval order and counts deviations without disclosing notes or session data', () => {
  const view = visualModel({
    ...report,
    approval: { entry: 'private', precedesFirstImplementingCommit: false },
    deviations: [{ heading: 'private', text: 'private' }],
    gate: { last: { action: 'private' } },
  });
  assert.equal(view.history[0].tone, 'red');
  assert.match(view.history[1].title, /1 desvio/);
  assert.doesNotMatch(JSON.stringify(view), /private/);
  assert.equal(visualModel(report).history[0].tone, 'mint');
  const uncertain = visualModel({
    ...report,
    cannotTell: ['approval'],
    approval: { entry: 'private', precedesFirstImplementingCommit: null },
  });
  assert.equal(uncertain.history[0].tone, 'amber');
});

test('checklists omit absolute paths across platforms without escaping plain text', () => {
  const view = visualModel({
    ...report,
    plan: { done: ['Ver C:\\private\\repo'], open: ['Ver (/home/private)', '<ação> & teste'] },
    acceptance: { done: 0, open: ['Ver \\\\private\\share'] },
  });
  assert.doesNotMatch(JSON.stringify(view), /private/);
  assert.equal(view.tasks[1].title, '<ação> & teste');
  assert.deepEqual(view.counts, { done: 1, total: 3 });
});
test('distinguishes missing selection from an empty plan and preserves prose separators', () => {
  const missing = visualModel({ ...report, task: null, plan: null });
  assert.equal(missing.counts, null);
  const empty = visualModel({ ...report, plan: { open: [], done: [] } });
  assert.deepEqual(empty.counts, { done: 0, total: 0 });
  const text = ['Aceitar sim / não', 'No orphan `TODO`/`FIXME` introduced'];
  assert.deepEqual(
    visualModel({ ...report, plan: { done: [], open: text } }).tasks.map((x) => x.title),
    text
  );
});
