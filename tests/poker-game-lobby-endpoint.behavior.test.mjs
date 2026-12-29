import test from 'node:test';
import assert from 'node:assert/strict';
import './_setup/xp-test-env.mjs';
import { createPokerGameLobbyHandler } from '../netlify/functions/poker-game-lobby.mjs';

test('poker-game-lobby endpoint: public, the switch decides outside a preview, fails closed with no-store', async () => {
  const read = async (deps, httpMethod = 'GET') => {
    const response = await createPokerGameLobbyHandler({ buildContext: 'production', ...deps })({
      httpMethod, headers: { origin: 'https://arcade.test' }
    });
    assert.equal(response.headers['cache-control'], 'no-store');
    return httpMethod === 'GET' ? JSON.parse(response.body) : response.statusCode;
  };
  const off = { isSwitchEnabled: async () => false };
  assert.deepEqual(await read(off), { enabled: false });
  assert.deepEqual(await read({ isSwitchEnabled: async () => true }), { enabled: true });
  assert.deepEqual(await read({ isSwitchEnabled: async () => { throw new Error('db_down'); } }), { enabled: false });
  assert.deepEqual(await read({ ...off, buildContext: 'deploy-preview' }), { enabled: true });
  assert.equal(await read(off, 'POST'), 405);
});
