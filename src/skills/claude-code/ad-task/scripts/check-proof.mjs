#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

function section(lines, title) {
  const heading = '## ' + title;
  const start = lines.indexOf(heading);
  if (start < 0 || start !== lines.lastIndexOf(heading))
    throw new Error('Expected one ' + title + ' section');
  const end = lines.findIndex((line, i) => i > start && /^#{1,2}(?:\s|$)/.test(line));
  return lines.slice(start + 1, end === -1 ? undefined : end).filter(Boolean);
}

function inspect(text, target) {
  if (!/^\S+$/.test(target ?? '')) throw new Error('Supply one immutable tested target');
  const lines = text.split(/\r?\n/).map((line) => line.trimEnd());
  if (text.includes('<!--') || lines.some((line) => /^\s*(?:```|~~~)/.test(line)))
    throw new Error('Comments and fenced examples require manual review');
  const criteria = section(lines, 'Acceptance Criteria');
  const notes = section(lines, 'Notes');
  const proofs = new Map();
  for (const line of notes) {
    if (!/^\s*(?:[-+*]|\d+[.)])\s+proof\b/i.test(line)) continue;
    const match = /^- Proof ([a-f0-9]{64}) (\S+) (pass|fail|pending) (\S.*)$/.exec(line);
    if (!match) throw new Error('Malformed Proof entry');
    proofs.set(match[1], match[2] === target ? match[3] : 'stale');
  }
  const seen = new Set();
  const rows = [];
  for (const line of criteria) {
    const match = /^- \[[ xX]\]\s+(\S.*)$/.exec(line);
    if (!match) throw new Error('Use one checkbox line per criterion');
    const key = createHash('sha256').update(match[1]).digest('hex');
    if (seen.has(key)) throw new Error('Duplicate criterion');
    seen.add(key);
    rows.push({ key, state: proofs.get(key) ?? 'missing' });
  }
  if (!rows.length) throw new Error('No acceptance criteria');
  return rows;
}

try {
  const rows = inspect(readFileSync(0, 'utf8'), process.argv.length === 3 ? process.argv[2] : null);
  console.log(JSON.stringify(rows));
  process.exitCode = rows.some((row) => row.state !== 'pass') ? 1 : 0;
} catch (error) {
  console.log(JSON.stringify({ error: error.message }));
  process.exitCode = 2;
}
