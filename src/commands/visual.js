import { writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { inspectProof } from '../lib/visual/proof.js';
import { visualModel, withProof } from '../lib/visual/model.js';
import { visualDocument } from '../lib/visual/document.js';

async function readModel(target) {
  const { briefingReport } = await import('../skills/codex/ad-next/scripts/briefing.mjs');
  const root = process.cwd();
  const report = briefingReport({ repoRoot: root });
  const model = visualModel(report);
  if (!target || !report.task) return model;
  return withProof(model, inspectProof(root, report.task.slug, target), target);
}

export async function visualCommand(output, { demo, target }) {
  if (target !== undefined && (demo || !/^\S+$/.test(target)))
    throw new Error('Use one nonblank target with a project briefing.');
  if (extname(output).toLowerCase() !== '.html') throw new Error('Choose a new .html file.');
  try {
    const model = demo ? null : await readModel(target);
    writeFileSync(output, visualDocument(model), { flag: 'wx', mode: 0o600 });
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('Choose an unused output path.', { cause: error });
    console.error(
      'Cannot generate or write the visual briefing. Check the installation and output directory.'
    );
    process.exitCode = 2;
    return;
  }
  console.log('Created a local ' + (demo ? 'demo' : 'briefing') + '. Keep the HTML private.');
}
