import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const checker = fileURLToPath(
  new URL('../../skills/codex/ad-task/scripts/check-proof.mjs', import.meta.url)
);

// The checker owns parsing and verdicts. Only bind labels whose digest matches its key.
export function inspectProof(root, slug, target) {
  const input = readFileSync(join(root, 'doc', 'tasks', slug + '.md'), 'utf8');
  const result = spawnSync(process.execPath, [checker, target], {
    input,
    encoding: 'utf8',
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status === 2) return null;
  if (![0, 1].includes(result.status)) throw new Error('Acceptance checker failed');
  const labels = new Map();
  let inCriteria = false;
  for (const line of input.split(/\r?\n/)) {
    if (/^#{1,2}(?:\s|$)/.test(line)) inCriteria = line.trimEnd() === '## Acceptance Criteria';
    if (!inCriteria) continue;
    const label = /^- \[[ xX]\]\s+(\S.*)$/.exec(line.trimEnd())?.[1];
    if (label)
      labels.set(createHash('sha256').update(label).digest('hex'), {
        title: label,
        checked: line[3] !== ' ',
      });
  }
  return JSON.parse(result.stdout).map(({ key, state }) => ({ ...labels.get(key), state }));
}
