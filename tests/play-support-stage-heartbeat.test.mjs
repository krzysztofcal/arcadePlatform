import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStageRecoveryHeartbeat } from '../netlify/functions/_shared/play-support-stage-heartbeat.mjs';

test('Stage heartbeat is scoped to one deploy and SHA and expires with the runner', async () => {
  let now = 1700000000000;
  let fail = false;
  const build = { context: 'deploy-preview', deployId: 'a'.repeat(24), sha: 'b'.repeat(40) };
  const env = { PLAY_SUPPORT_STAGE_SOURCE_SHA: build.sha, PLAY_SUPPORT_STAGE_RUNNER_TOKEN: 'd'.repeat(64),
    PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS: String(now + 41000) };
  const expiry = Number(env.PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS);
  const rows = new Map();
  const redis = {
    async setex(key, ttl, value) {
      if (fail) throw new Error('unavailable');
      rows.set(key, { until: now + ttl * 1000, value });
      return 'OK';
    },
    async get(key) {
      if (fail) throw new Error('unavailable');
      const row = rows.get(key);
      return row?.until > now ? row.value : null;
    }
  };
  const create = (target = build, config = env) =>
    createStageRecoveryHeartbeat(target, config, { now: () => now, getRedis: async () => redis });
  const heartbeat = create();
  assert.equal(await heartbeat.healthy(), false);
  assert.equal(await heartbeat.refresh(expiry), true);
  assert.equal(await heartbeat.healthy(), true);
  assert.equal(await create({ ...build, deployId: 'e'.repeat(24) }).healthy(), false);
  const nextSha = 'f'.repeat(40);
  assert.equal(await create({ ...build, sha: nextSha }, { ...env, PLAY_SUPPORT_STAGE_SOURCE_SHA: nextSha }).healthy(), false);
  assert.equal(await create({ ...build, context: 'production' }).healthy(), false);

  now += 30000;
  assert.equal(await heartbeat.healthy(), false);
  assert.equal(await heartbeat.refresh(expiry), true);
  assert.equal([...rows.values()][0].until, expiry);
  assert.equal(await heartbeat.healthy(), true);
  fail = true;
  assert.equal(await heartbeat.healthy(), false);
  assert.equal(await heartbeat.refresh(expiry), false);
  fail = false;
  now = expiry;
  assert.equal(await heartbeat.healthy(), false);
  assert.equal(await heartbeat.refresh(expiry), false);
});
