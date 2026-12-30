import { RETRY } from './registry.js';

/** Run an operation, retrying only what the registry names. */
export async function run(name, operation, wait) {
  const { attempts, delayMs } = RETRY[name] ?? { attempts: 1, delayMs: 0 };
  let last;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      last = error;
      if (attempt < attempts) await wait(delayMs);
    }
  }
  throw last;
}
