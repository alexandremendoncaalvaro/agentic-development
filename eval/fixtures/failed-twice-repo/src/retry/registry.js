// The only place that makes an operation retry.
export const RETRY = {
  upload: { attempts: 3, delayMs: 1000 },
  parse: { attempts: 3, delayMs: 1000 },
  commit: { attempts: 3, delayMs: 1000 },
  resume: { attempts: 5, delayMs: 2000 },
  purge: { attempts: 2, delayMs: 500 },
  index: { attempts: 3, delayMs: 1000 },
};
