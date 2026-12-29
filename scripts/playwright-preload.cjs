// Optional Node 22.15+ preload for agent shells, including scratch scripts
// outside the repository. Never replay a script that has already started.
const { enter, needsSlot, isCli } = require('./playwright-guard.cjs');
const { isMainThread } = require('node:worker_threads');
if (needsSlot() && isMainThread) {
  const { registerHooks } = require('node:module');
  const { fileURLToPath } = require('node:url');
  const { realpathSync } = require('node:fs');
  const imports = /\b(?:from\s*|import\s*\(?\s*|require\s*\(\s*)['"](?:[^'"]*\/node_modules\/)?(?:playwright(?:-core)?|@playwright\/test)(?:\/|['"])/;
  const args = process.execArgv;
  const evalIndex = args.findIndex(arg => arg === '-e' || arg === '--eval');
  if (evalIndex !== -1 && imports.test(args[evalIndex + 1])) enter();
  let entry;
  if (evalIndex === -1 && process.argv[1] && process.argv[1] !== '-') {
    try { entry = realpathSync(process.argv[1]); } catch { /* Let Node report missing scripts. */ }
  }
  const cli = entry && isCli(entry);
  if (cli && !['install', 'install-deps', '--version', '--help'].includes(process.argv[2])) enter();

  // Read only source that Node already loads. Unknown dynamic imports are
  // rejected with a runnable alternative instead of repeating prior side effects.
  if (!cli) registerHooks({
    load(url, context, nextLoad) {
      const result = nextLoad(url, context);
      if (url.startsWith('file:')) {
        const file = fileURLToPath(url);
        if (file === entry && result.source && imports.test(result.source.toString())) enter();
        if (file.endsWith('/node_modules/playwright-core/index.js')) {
          throw Error('Run standalone browser scripts with python3 -I scripts/playwright-job.py node SCRIPT');
        }
      }
      return result;
    },
  });
}
