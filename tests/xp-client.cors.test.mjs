import assert from 'node:assert/strict';
import { buildApiCorsPolicy, buildCorsHeaders } from '../netlify/functions/_shared/api-cors.mjs';

process.env.XP_DAILY_SECRET = 'test-secret-for-sessions-32chars!';

const normalizedPolicy = buildApiCorsPolicy({
  configuredOrigins: 'https://allowed.test,not-a-url,https://user:pass@example.test,https://allowed.test/path',
  buildContext: 'deploy-preview',
  buildDeployOrigin: 'https://current-preview.netlify.app',
});
assert.deepEqual(normalizedPolicy.origins, ['https://allowed.test', 'https://current-preview.netlify.app']);
assert.equal(normalizedPolicy.invalidConfiguredOriginCount, 3);
const credentialedHeaders = buildCorsHeaders({ origin: 'https://allowed.test', policy: normalizedPolicy, credentials: true });
assert.equal(credentialedHeaders['access-control-allow-credentials'], 'true');
assert.equal(buildCorsHeaders({ origin: 'https://allowed.test:443', policy: normalizedPolicy })['access-control-allow-origin'], 'https://allowed.test');
assert.equal(buildCorsHeaders({ origin: 'https://allowed.test', policy: normalizedPolicy, baseHeaders: { Vary: 'Accept-Encoding' } }).Vary, 'Accept-Encoding, Origin');
assert.equal(buildCorsHeaders({ origin: 'https://allowed.test', policy: normalizedPolicy, baseHeaders: { vary: 'Accept-Encoding, origin' } }).vary, 'Accept-Encoding, origin');
assert.equal(buildCorsHeaders({ origin: 'https://other-preview.netlify.app', policy: normalizedPolicy }), null);
assert.equal(buildCorsHeaders({ origin: 'https://allowed.test/path', policy: normalizedPolicy }), null);

// Production-only native CORS origin tests (#1140 T2b)
const prodFunctionsPolicy = buildApiCorsPolicy({
  buildContext: 'production',
  buildArtifactIdentity: 'netlify-functions',
  buildDeployOrigin: 'https://main--playkcswh.netlify.app',
  configuredOrigins: '',
});
assert.ok(prodFunctionsPolicy.origins.includes('https://localhost'), 'production netlify-functions includes https://localhost');

const prodWsPolicy = buildApiCorsPolicy({
  buildContext: 'production',
  buildArtifactIdentity: 'ws-server',
  buildDeployOrigin: 'https://main--playkcswh.netlify.app',
  configuredOrigins: '',
});
assert.ok(!prodWsPolicy.origins.includes('https://localhost'), 'production ws-server does not include https://localhost');

const previewNonStagePolicy = buildApiCorsPolicy({
  buildContext: 'deploy-preview',
  buildArtifactIdentity: 'netlify-functions',
  buildDeployOrigin: 'https://deploy-preview-999--other.netlify.app',
  configuredOrigins: '',
});
assert.ok(!previewNonStagePolicy.origins.includes('https://localhost'), 'deploy-preview non-Stage does not include https://localhost');

const branchNonStagePolicy = buildApiCorsPolicy({
  buildContext: 'branch-deploy',
  buildArtifactIdentity: 'netlify-functions',
  buildDeployOrigin: 'https://other-branch--playkcswh.netlify.app',
  configuredOrigins: '',
});
assert.ok(!branchNonStagePolicy.origins.includes('https://localhost'), 'branch-deploy non-Stage does not include https://localhost');

const devPolicy = buildApiCorsPolicy({
  buildContext: 'dev',
  buildArtifactIdentity: 'netlify-functions',
  buildDeployOrigin: 'http://localhost:8888',
  configuredOrigins: '',
});
assert.ok(!devPolicy.origins.includes('https://localhost'), 'dev does not include https://localhost');

const unknownPolicy = buildApiCorsPolicy({
  buildContext: 'unknown',
  buildArtifactIdentity: 'netlify-functions',
  buildDeployOrigin: null,
  configuredOrigins: '',
});
assert.ok(!unknownPolicy.origins.includes('https://localhost'), 'unknown does not include https://localhost');

const stagePreviewPolicy = buildApiCorsPolicy({
  buildContext: 'deploy-preview',
  buildArtifactIdentity: 'netlify-functions',
  buildDeployOrigin: 'https://deploy-preview-123--playkcswh.netlify.app',
  configuredOrigins: '',
});
assert.ok(stagePreviewPolicy.origins.includes('https://localhost'), 'stage deploy-preview includes https://localhost');

async function createHandler(ns = 'test:cors') {
  process.env.XP_DEBUG = '0';
  process.env.XP_KEY_NS = ns;
  process.env.XP_CORS_ALLOW = 'https://allowed.test';
  const { legacyHandler: handler } = await import('../netlify/functions/calculate-xp.mjs?cors=' + ns);
  return handler;
}

(async () => {
  const handler = await createHandler();

  // Test 1: Allowed origin should work
  const options = await handler({ httpMethod: 'OPTIONS', headers: { origin: 'https://allowed.test' } });
  assert.equal(options.statusCode, 204);
  assert.equal(options.headers['access-control-allow-origin'], 'https://allowed.test');
  assert.equal(options.headers['access-control-max-age'], '7200');
  assert.equal(options.headers.Vary, 'Origin');

  // Test 1b: Pinned https://localhost origin + OPTIONS skips DB init until SQL is actually executed
  assert.equal(
    buildCorsHeaders({ origin: 'https://localhost', policy: prodFunctionsPolicy })['access-control-max-age'],
    '7200'
  );
  const previousDbUrl = process.env.SUPABASE_DB_URL;
  const previousChips = process.env.CHIPS_ENABLED;
  const previousCors = process.env.XP_CORS_ALLOW;
  const previousLog = console.log;
  const klogs = [];
  process.env.SUPABASE_DB_URL = 'postgresql://postgres:test@127.0.0.1:59999/test';
  process.env.CHIPS_ENABLED = '1';
  process.env.XP_CORS_ALLOW = 'https://allowed.test';
  console.log = (...args) => klogs.push(args.join(' '));
  let adminMod;
  try {
    const cacheTag = '?b1=' + Date.now();
    adminMod = await import('../netlify/functions/_shared/supabase-admin.mjs' + cacheTag);
    const onboarding = await import('../netlify/functions/profile-onboarding.mjs' + cacheTag);
    const campaigns = await import('../netlify/functions/bonus-campaigns.mjs' + cacheTag);
    const profileMe = await import('../netlify/functions/profile-me.mjs' + cacheTag);
    for (const fn of [onboarding.legacyHandler, campaigns.legacyHandler, profileMe.legacyHandler]) {
      const res = await fn({ httpMethod: 'OPTIONS', headers: { origin: 'https://allowed.test' } });
      assert.equal(res.statusCode, 204);
      assert.equal(res.headers['access-control-allow-origin'], 'https://allowed.test');
      assert.equal(res.headers['access-control-max-age'], '7200');
    }
    assert.equal(
      klogs.some((line) => line.includes('chips_db_client_init') || line.includes('chips_db_url_missing') || line.includes('auth_jwt_secret_missing')),
      false,
      'OPTIONS preflight must not initialize DB client or emit auth secret missing logs'
    );
    await assert.rejects(adminMod.executeSql('select 1'), /ECONNREFUSED|connect/i);
    assert.equal(
      klogs.some((line) => line.includes('chips_db_client_init')),
      true,
      'lazy DB client initializes on first non-OPTIONS SQL call'
    );
  } finally {
    console.log = previousLog;
    if (adminMod?.closeSql) await adminMod.closeSql();
    if (previousDbUrl === undefined) delete process.env.SUPABASE_DB_URL; else process.env.SUPABASE_DB_URL = previousDbUrl;
    if (previousChips === undefined) delete process.env.CHIPS_ENABLED; else process.env.CHIPS_ENABLED = previousChips;
    if (previousCors === undefined) delete process.env.XP_CORS_ALLOW; else process.env.XP_CORS_ALLOW = previousCors;
  }

  // Test 2: Blocked origin should be rejected with 403
  const blocked = await handler({
    httpMethod: 'POST',
    headers: { origin: 'https://blocked.test' },
    body: JSON.stringify({ anonId: 'cors-user', operation: 'status' }),
  });
  assert.equal(blocked.statusCode, 403);
  const blockedPayload = JSON.parse(blocked.body);
  assert.equal(blockedPayload.error, 'forbidden');
  assert.equal(blockedPayload.message, 'origin_not_allowed');
  assert.equal(blocked.headers['access-control-allow-origin'], undefined);
  assert.equal(blocked.headers['access-control-allow-credentials'], undefined);

  const unrelatedPreview = await handler({
    httpMethod: 'OPTIONS',
    headers: { origin: 'https://unrelated-preview.netlify.app' },
  });
  assert.equal(unrelatedPreview.statusCode, 403);

  // Test 3: Allowed origin should get proper response
  const allowed = await handler({
    httpMethod: 'POST',
    headers: { origin: 'https://allowed.test' },
    body: JSON.stringify({ anonId: 'cors-user', operation: 'status' }),
  });
  assert.equal(allowed.statusCode, 200);
  const allowedPayload = JSON.parse(allowed.body);
  assert.equal(allowedPayload.status, 'statusOnly');
  assert.equal(allowed.headers['access-control-allow-origin'], 'https://allowed.test');

  // Test 4: No origin (same-origin/local) should work
  const noOrigin = await handler({
    httpMethod: 'POST',
    headers: {},
    body: JSON.stringify({ anonId: 'cors-user2', operation: 'status' }),
  });
  assert.equal(noOrigin.statusCode, 200);
  const noOriginPayload = JSON.parse(noOrigin.body);
  assert.equal(noOriginPayload.status, 'statusOnly');
  // No CORS headers for same-origin requests
  assert.equal(noOrigin.headers['access-control-allow-origin'], undefined);

  console.log('xp-client CORS tests passed');
})();
