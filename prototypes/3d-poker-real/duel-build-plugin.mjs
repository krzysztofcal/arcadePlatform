import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const browserCryptoPath = join(here, '../../poker/offline/browser-crypto.mjs');

export function duelBuildPlugin() {
  return {
    name: 'duel-browser-engine',
    setup(build) {
      build.initialOptions.define = {
        'process.env.WS_POKER_TURN_MS': 'undefined',
        ...(build.initialOptions.define || {})
      };
      build.onResolve({ filter: /^node:crypto$/ }, () => ({
        path: browserCryptoPath
      }));
    }
  };
}

export const duelBuildOptions = {
  define: { 'process.env.WS_POKER_TURN_MS': 'undefined' },
  alias: { 'node:crypto': browserCryptoPath },
  plugins: [duelBuildPlugin()]
};

export default duelBuildPlugin;
