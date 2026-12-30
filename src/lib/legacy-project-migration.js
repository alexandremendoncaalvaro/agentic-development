import { createHash } from 'node:crypto';
import { existsSync, readFileSync, unlinkSync } from 'node:fs';
import { join, relative } from 'node:path';
import { removeOrphanSkills } from './install.js';
import { removeManagedSkillsSection } from './rootdoc.js';
import { loadState, removeState, saveState, statePath } from './state.js';

const VALID_AGENTS = ['claude-code', 'codex'];
const ROOT_DOCS = ['AGENTS.md', 'CLAUDE.md'];

// These are the only package versions that copied the Constitution into a
// project root. A hash match is the proof that deleting the file cannot erase
// project-authored content. The source tags are v0.20.0-beta.1 through .4,
// plus the current development copy until the next tag records it.
const LEGACY_KIT_DOC_SHAS = {
  'WORKFLOW.md': new Set([
    '66777bcd07b6be52e2a202e4deacba3f68ae784e344ed73e45d46827a8b77526',
    '53597cc2208c1926bc1e1cc8e37fab3809a2ee78c2772abf05b0aac891b65212',
    'c2d7777864d95acb1655bf800f4ce39d7638ccdd9e85a687d51d71744aa29a46',
    'fb7bd9c4821036ea0b9c0febbf0608eb406d64492512308ee7cf58be74e86913',
    '881c7dc3ae85cbe1bba882d79994b9c97babc770f30be2a34da132764de775b0',
    '8c11e464bd1197eec3781f5dba2e2b7268ca69f6bc240d2c73799d8616661756',
    'b41c4e6a5aa5e6c7d49d5a1cc395de5c93f736621ed081d2420f21cd26796ca4',
    '3dc5e32d29c481f070991280bd77df805a49317fa129f6c79d9e0934f48dd4eb',
    '91756b0acccc9fa5fce123f1e5b0974e5ee3f0348d41d1071ee8c2af1d4c62b6',
    '2038fc9633f5e5d380cf0277e19552f6839422a51284706fdabd1e4c10b899dd',
  ]),
  'WORKFLOW-FLOWS.md': new Set([
    'efb3fcca7356a5cafe19b6d0019fd133d695293476d9608ea5b72a5e85722b25',
    '1a3f3052a07a60cccf05b9f89b0f92d643e0229f06fe564262bffbf545dd4687',
    '066e699daf5dca1c7d8df9fe28c009e793d0d9a7e679b2c9f45883c29c32e946',
    '2dee9eae2f72b8cef22c6f37041a4d2f7fac66170046a9fb5e23a1324a6d9345',
    'dd7444f41d22230eca94cc0c66670526113738c3f60de777220c4f090a52f640',
    'b677e45e4059472e3c5d2406d696a8a46e26fb7ba8740330b25fdca40298cd2b',
    'd32bdf03d524ab55a3c9383c4eac6c8c9f3706e98014f35e28151b2bd16b3e93',
  ]),
};

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function selectedAgents(agentFlag) {
  if (agentFlag === 'both') return VALID_AGENTS;
  if (agentFlag) return [agentFlag];
  return VALID_AGENTS;
}

/**
 * Retire a project-local installation after moving to the global runtime.
 * State-recorded pristine skills and exact historical root documents are
 * removed; any divergent file remains in place and is reported. The function
 * writes no new state, so a second run has no work left to do.
 */
export async function migrateLegacyProject({ cwd, agent, dryRun = false, force = false }) {
  const actions = [];

  for (const currentAgent of selectedAgents(agent)) {
    const state = loadState(cwd, currentAgent);
    if (!state) continue;

    const result = await removeOrphanSkills({
      cwd,
      agent: currentAgent,
      previousState: state,
      currentSkills: [],
      confirmRemove: async () => true,
      dryRun,
      force,
    });
    actions.push(
      ...result.actions.map((action) => ({
        ...action,
        type:
          action.type === 'removed'
            ? 'migration-removed'
            : action.type === 'orphan-kept'
              ? 'migration-kept'
              : action.type,
      }))
    );

    const removed = new Set(result.removedSkills);
    const remainingSkills = Object.fromEntries(
      Object.entries(state.skills).filter(([skill]) => !removed.has(skill))
    );
    const path = relative(cwd, statePath(cwd, currentAgent));
    if (Object.keys(remainingSkills).length === 0) {
      removeState(cwd, currentAgent, dryRun);
      actions.push({
        type: 'migration-state-removed',
        path,
        agent: currentAgent,
      });
    } else if (!dryRun) {
      saveState(cwd, currentAgent, { ...state, skills: remainingSkills });
      actions.push({
        type: 'migration-state-updated',
        path,
        agent: currentAgent,
      });
    } else {
      actions.push({
        type: 'migration-state-updated',
        path,
        agent: currentAgent,
      });
    }
  }

  for (const name of ROOT_DOCS) {
    const action = removeManagedSkillsSection({ cwd, name, dryRun });
    if (action.type !== 'absent') actions.push(action);
  }

  for (const [name, knownShas] of Object.entries(LEGACY_KIT_DOC_SHAS)) {
    const path = join(cwd, name);
    if (!existsSync(path)) continue;
    if (!knownShas.has(sha256(path))) {
      actions.push({ type: 'migration-kept', path: name });
      continue;
    }
    if (!dryRun) unlinkSync(path);
    actions.push({ type: 'migration-removed', path: name });
  }

  return { actions };
}
