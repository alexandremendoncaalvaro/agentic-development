#!/usr/bin/env node
import { readFileSync } from 'node:fs';

function conflicts(plan) {
  if (!Array.isArray(plan) || !plan.length) throw new Error();
  const names = new Set();
  const paths = new Map();
  for (const { worker, writes } of plan) {
    if (
      typeof worker !== 'string' ||
      !worker.trim() ||
      worker !== worker.trim() ||
      names.has(worker) ||
      !Array.isArray(writes)
    )
      throw new Error();
    names.add(worker);
    for (const declared of writes) {
      const path = declared.replaceAll('\\', '/').toLowerCase();
      if (
        /[:*?[\]{}\p{Cc}]/u.test(path) ||
        path.split('/').some((p) => !p || p.trim() !== p || p.endsWith('.'))
      )
        throw new Error();
      if (!paths.has(path)) paths.set(path, new Set());
      paths.get(path).add(worker);
    }
  }
  return [...paths]
    .filter(([, workers]) => workers.size > 1)
    .map(([path, workers]) => ({ path, workers: [...workers] }));
}
try {
  const rows = conflicts(JSON.parse(readFileSync(0, 'utf8')));
  console.log(JSON.stringify(rows));
  process.exitCode = rows.length ? 1 : 0;
} catch {
  console.log(JSON.stringify({ error: 'Invalid ownership plan' }));
  process.exitCode = 2;
}
