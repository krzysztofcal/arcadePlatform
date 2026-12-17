import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readRequest, runPreviewConfig } from '../scripts/ops/netlify-preview-config.mjs';

const repo = 'krzysztofcal/arcadePlatform';
const main = '1'.repeat(40);
const sha = '2'.repeat(40);
const id = 'a'.repeat(24);
const site = 'f7e19a84-28f7-41f7-978a-f3b4552a404d';
const account = '68f2ba461a0b7c140142b210';
const branch = 'codex/fixture';
const alias = 'https://deploy-preview-42--playkcswh.netlify.app';
const key = 'ACCOUNT_DELETION_ENABLED';
const base = { operation: 'inspect', pr: 42, expectedHeadSha: sha, rule: 'deletion' };
const owner = 'krzysztofcal';
const app = 'arcade-code-agent[bot]';
const environment = (request, actor = owner) => ({
  PREVIEW_REQUEST: JSON.stringify(request), GITHUB_REPOSITORY: repo, GITHUB_REF: 'refs/heads/main',
  GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_RUN_ATTEMPT: '1', GITHUB_SHA: main,
  GITHUB_ACTOR: actor, GITHUB_TRIGGERING_ACTOR: actor, GH_READ_TOKEN: 'github-test-token'
});

function fixture({ drift = false, secret = false, frozen = true, otherBuild = false, rejected = false, allowedBranches = ['main'], badBranchRecord = false, productionLocked = true, sensitiveOn = false, inherited = {}, environmentResponses = [], patchStatus = 200,
  updateRule = { type: 'update', parameters: { update_allows_fetch_and_merge: false } } } = {}) {
  let override = null;
  const mutations = [];
  const waits = [];
  const environmentAuth = [];
  const preserved = { id: 'keep', value: '0', context: 'production' };
  const configScopes = ['builds', 'functions', 'post_processing', 'runtime'];
  const target = { pr: 42, branch, sha, id, alias };
  const newId = 'b'.repeat(24);
  let publishedAlias = target.id;
  const metadata = { id: target.id, site_id: site, review_id: target.pr, branch: target.branch,
    commit_ref: target.sha, context: 'deploy-preview', state: 'ready', deploy_ssl_url: target.alias };
  const fetchImpl = async (url, init) => {
    const u = new URL(url);
    const reply = (data, status = 200) => Response.json(data, { status });
    if (u.hostname === 'api.github.com') {
      const path = u.pathname.replace('/repos/' + repo, '');
      if (path === '/commits/main') return reply({ sha: main });
      const pr = { number: target.pr, state: 'open', draft: false,
        head: { ref: target.branch, sha: target.sha, repo: { full_name: repo } },
        base: { ref: 'main', repo: { full_name: repo } } };
      if (path === '/pulls/' + target.pr) return reply(pr);
      if (path === '/pulls') return reply([pr]);
      if (path.endsWith('/deployment-branch-policies')) return reply({ total_count: 1,
        branch_policies: [{ type: 'branch', name: 'main' }] });
      if (path.startsWith('/environments/') && !path.endsWith('/deployment-branch-policies')) {
        environmentAuth.push(init.headers.Authorization);
        const scripted = environmentResponses.shift();
        if (scripted) return scripted;
      }
      if (path.startsWith('/environments/')) return reply({ name: 'netlify-preview-agent', can_admins_bypass: false,
        protection_rules: [{ type: 'branch_policy' }],
        deployment_branch_policy: { custom_branch_policies: true, protected_branches: false } });
      if (path.startsWith('/rules/branches/')) return reply(frozen ?
        [{ type: 'update', ruleset_id: 10, ruleset_source_type: 'Repository' }] : []);
      if (path === '/rulesets/' + (10)) return reply({ target: 'branch', enforcement: 'active', bypass_actors: [],
        conditions: { ref_name: { include: ['refs/heads/' + target.branch], exclude: [] } },
        rules: [updateRule] });
    }
    if (u.hostname === 'api.netlify.com') {
      assert.equal(init.headers.Authorization, 'Bearer netlify-test-token');
      if (u.pathname.endsWith('/deploys/' + target.id)) return reply(metadata);
      if (u.pathname.endsWith('/deploys/' + newId)) return reply({ ...metadata, id: newId });
      if (u.pathname === '/api/v1/deploys/' + target.id + '/retry') {
        assert.equal(init.method, 'POST');
        assert.equal(u.search, '');
        mutations.push(['POST', u.pathname]);
        if (rejected) return new Response(null, { status: 422, headers: { 'x-request-id': 'diagnostic-422' } });
        publishedAlias = newId;
        return reply({ id: newId });
      }
      if (u.pathname.endsWith('/deploys')) return reply([metadata, ...(otherBuild ? [{ ...metadata, state: 'building' }] : [])]);
      if (u.pathname.endsWith('/deployed-branches')) return reply(badBranchRecord ? [{}] : []);
      if (u.pathname.endsWith('/sites/' + site)) return reply({ id: site, account_id: account, name: 'playkcswh',
        published_deploy: { id: 'c'.repeat(24), locked: productionLocked },
        build_settings: { repo_path: repo, repo_branch: 'main', allowed_branches: allowedBranches } });
      if (u.pathname.includes('/env/')) {
        if (!u.searchParams.has('site_id')) return reply({}, 404);
        if (init.method === 'PATCH') {
          const body = JSON.parse(init.body);
          mutations.push([init.method, u.pathname, body]);
          if (patchStatus !== 200) return reply({}, patchStatus);
          override = { ...body, key: decodeURIComponent(u.pathname.split('/').at(-1)), id: 'one' };
          if (drift) preserved.value = 'changed';
        } else if (init.method === 'DELETE') {
          mutations.push([init.method, u.pathname]);
          override = null;
          return new Response(null, { status: 204 });
        }
        const name = decodeURIComponent(u.pathname.split('/').at(-1));
        return reply({ key: name, is_secret: secret, scopes: configScopes,
          values: [preserved, ...(inherited[name] ?? []), ...(override?.key === name ? [override] : []),
            ...(sensitiveOn && name === key ? [{ context: 'branch', context_parameter: branch, value: '1' }] : [])] });
      }
    }
    assert(!init.headers?.Authorization);
    if (u.pathname === '/js/build-info.js') return new Response(
      'window.BUILD_INFO = ' + JSON.stringify({ deployId: u.hostname.startsWith(newId) ? newId : u.origin === target.alias ? publishedAlias : target.id, commitHash: target.sha, context: 'deploy-preview' }) + ';');
    if (u.pathname === '/js/auth/supabase-config.js') return new Response(
      'SUPABASE_URL: "https://krydukthwdvccggbyjfw.supabase.co"');
    if (u.pathname === '/.netlify/functions/account-delete') return reply({ error: 'account_deletion_unavailable' }, 503);
    throw new Error('unexpected_test_request');
  };
  const run = async (request, actor) => {
    const env = environment(request, actor);
    const { digest } = await runPreviewConfig('preflight', env, fetchImpl, async ms => { waits.push(ms); });
    return runPreviewConfig('operate', { ...env, PREFLIGHT_DIGEST: digest, NETLIFY_AUTH_TOKEN: 'netlify-test-token' }, fetchImpl, async ms => { waits.push(ms); });
  };
  return { run, mutations, waits, environmentAuth };
}

const enable = { ...base, operation: 'set', expected: null,
  confirmation: 'set 42 ' + sha + ' deletion absent OWNER_VERIFIED_FREEZE_NO_BYPASS' };
const restore = { ...base, operation: 'restore', value: null,
  confirmation: 'restore 42 ' + sha + ' deletion absent OWNER_VERIFIED_FREEZE_NO_BYPASS' };

test('rejects unauthorized dispatch, agent activation, unsupported keys and unscoped rebuild', () => {
  assert.throws(() => readRequest({ ...environment(base), GITHUB_REF: 'refs/heads/feature' }), /dispatch_refused/);
  assert.throws(() => readRequest(environment(enable, app)), /owner_confirmation_required/);
  assert.throws(() => readRequest(environment({ ...base, rule: 'PLAY_SUPPORT_DB_URL' })), /invalid_request/);
  assert.throws(() => readRequest(environment({ ...base, operation: 'rebuild', rule: 'ugc' })), /invalid_request/);
});

test('scoped write and restore preserve other values and use only the exact value ID', async () => {
  const { run, mutations } = fixture();
  assert.equal((await run(base, app)).override, 'absent');
  assert.equal((await run(enable)).status, 'CONFIG_SAVED_REBUILD_REQUIRED');
  await assert.rejects(run(enable), /override_conflict/);
  assert.equal((await run(restore)).status, 'CONFIG_SAVED_REBUILD_REQUIRED');
  assert.equal((await run(base, app)).override, 'absent');
  assert.deepEqual(mutations, [
    ['PATCH', '/api/v1/accounts/' + account + '/env/' + key, { context: 'branch', context_parameter: branch, value: '1' }],
    ['DELETE', '/api/v1/accounts/' + account + '/env/' + key + '/value/one']
  ]);
});

test('fails before mutation on secret, missing freeze or concurrent build and detects unrelated drift', async () => {
  for (const [options, error] of [
    [{ secret: true }, /environment_key_refused/],
    [{ frozen: false }, /branch_freeze_required/],
    [{ otherBuild: true }, /preview_deploy_history_unconfirmed/]
  ]) {
    const { run, mutations } = fixture(options);
    await assert.rejects(run(enable), error);
    assert.equal(mutations.length, 0);
  }
  const { run, mutations } = fixture({ drift: true });
  await assert.rejects(run(enable), /override_readback_unconfirmed/);
  assert.equal(mutations.length, 1);
});

test('verify requires a new exact deploy and checks the function on its immutable origin', async () => {
  const { run, mutations } = fixture();
  await assert.rejects(run({ ...base, operation: 'verify', previousDeployId: id }), /new_deploy_required/);
  assert.equal((await run({ ...base, operation: 'verify', previousDeployId: 'b'.repeat(24) })).status,
    'DELETION_ENDPOINT_VERIFIED');
  assert.equal(mutations.length, 0);
});



const rebuild = { ...base, operation: 'rebuild', previousDeployId: id, rule: 'ugc' };

test('agent sets a permitted flag and retries only the pinned Preview once', async () => {
  const { run, mutations } = fixture();
  await run({ ...base, operation: 'set', rule: 'ugc', expected: null }, app);
  const result = await run(rebuild, app);
  assert.equal(result.status, 'PREVIEW_REBUILT');
  assert.equal(result.deployId, 'b'.repeat(24));
  await assert.rejects(run(rebuild, app), /preview_target_changed/);
  assert.deepEqual(mutations.map(item => item[0]), ['PATCH', 'POST']);
});

test('rebuild refuses unsafe targets and invalid freeze shapes before POST', async () => {
  assert.throws(() => readRequest(environment({ ...rebuild, rule: 'deletion' }, app)), /owner_confirmation_required/);
  const blocked = fixture({ sensitiveOn: true });
  await assert.rejects(blocked.run({ ...base, operation: 'set', rule: 'ugc', expected: null }, app),
    /owner_confirmation_required/);
  assert.deepEqual(blocked.mutations, []);
  for (const [options, error] of [
    [{ allowedBranches: [] }, /preview_branch_policy_unconfirmed/],
    [{ badBranchRecord: true }, /preview_deployed_branches_unconfirmed/],
    [{ otherBuild: true }, /preview_deploy_history_unconfirmed/],
    [{ productionLocked: false }, /production_lock_unconfirmed/],
    [{ sensitiveOn: true }, /owner_confirmation_required/],
    ...[null, {}, [], { update_allows_fetch_and_merge: true },
      { update_allows_fetch_and_merge: null }, { update_allows_fetch_and_merge: false, unknown: true }]
      .map(parameters => [{ updateRule: { type: 'update', parameters } }, /branch_freeze_required/])
  ]) {
    const { run, mutations } = fixture(options);
    await assert.rejects(run(rebuild, app), error);
    assert.deepEqual(mutations, []);
  }
  const { run } = fixture({ updateRule: { type: 'update' } });
  assert.equal((await run(rebuild, app)).status, 'PREVIEW_REBUILT');
});

test('rejected retry reports safe diagnostics and does not resend POST', async () => {
  const { run, mutations } = fixture({ rejected: true });
  const result = await run(rebuild, app);
  assert.equal(result.status, 'REBUILD_UNCONFIRMED');
  assert.equal(result.httpStatus, 422);
  assert.equal(result.requestId, 'diagnostic-422');
  assert.equal(result.productionUnchanged, true);
  assert.deepEqual(mutations, [['POST', '/api/v1/deploys/' + id + '/retry']]);
});


test('inherited empty deletion settings allow a scoped write and verify as OFF', async () => {
  const empty = ['deploy-preview', 'branch-deploy'].map(context => ({ context, value: '' }));
  const { run, mutations } = fixture({ inherited: {
    [key]: empty,
    ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED: [
      { context: 'deploy-preview', value: '1' }, { context: 'branch-deploy', value: '' }
    ],
    ACCOUNT_DELETION_AVATAR_TRACKING_MARKER: empty
  } });
  assert.equal((await run({ ...base, operation: 'verify', previousDeployId: 'b'.repeat(24) }, app)).status,
    'DELETION_ENDPOINT_VERIFIED');
  assert.equal((await run(enable)).status, 'CONFIG_SAVED_REBUILD_REQUIRED');
  assert.equal(mutations.length, 1);
});

test('unknown inherited deletion values fail closed before write or verification', async () => {
  for (const value of [' ', 'true', null]) {
    const { run, mutations } = fixture({ inherited: { [key]: [{ context: 'deploy-preview', value }] } });
    await assert.rejects(run(enable), /inherited_configuration_unconfirmed/);
    await assert.rejects(run({ ...base, operation: 'verify', previousDeployId: 'b'.repeat(24) }, app),
      /deletion_override_unconfirmed/);
    assert.deepEqual(mutations, []);
  }
});


test('uses the existing GitHub token and retries a throttled read once', async () => {
  const { run, waits, environmentAuth } = fixture({ environmentResponses: [
    new Response(null, { status: 403, headers: { 'Retry-After': '1' } })
  ] });
  assert.equal((await run(base, app)).status, 'INSPECTED');
  assert.deepEqual(waits, [1000]);
  assert.deepEqual(environmentAuth, Array(3).fill('Bearer github-test-token'));
});

test('rejects permission failures and long cooldowns without retrying', async () => {
  for (const [headers, expected] of [[{}, /github_get_http_403/],
    [{ 'Retry-After': '60' }, /github_get_rate_limited_403/]]) {
    const { run, waits, environmentAuth, mutations } = fixture({ environmentResponses: [
      new Response(null, { status: 403, headers })
    ] });
    await assert.rejects(run(enable), expected);
    assert.deepEqual(waits, []);
    assert.equal(environmentAuth.length, 1);
    assert.deepEqual(mutations, []);
  }
});

test('does not retry a failed Netlify write even on a transient status', async () => {
  const { run, mutations, waits } = fixture({ patchStatus: 503 });
  await assert.rejects(run(enable), /netlify_patch_http_503/);
  assert.equal(mutations.length, 1);
  assert.deepEqual(waits, []);
});

test('empty table photo Preview defaults allow a branch-only set, rebuild and restore', async () => {
  const inherited = { POKER_TABLE_PHOTO_ENABLED: [
    { context: 'deploy-preview', value: '' }, { context: 'branch-deploy', value: '' }
  ] };
  const { run, mutations } = fixture({ inherited });
  const request = { ...base, rule: 'tablePhoto' };
  await run({ ...request, operation: 'set', expected: null }, app);
  assert.deepEqual(mutations[0][2], { context: 'branch', context_parameter: branch, value: '1' });
  assert.equal((await run({ ...rebuild, rule: 'tablePhoto' }, app)).status, 'PREVIEW_REBUILT');
  await run({ ...request, operation: 'restore', value: null }, app);
  assert.equal((await run(request, app)).override, 'absent');
  assert.deepEqual(mutations.map(item => item[0]), ['PATCH', 'POST', 'DELETE']);
});

test('reject other empty settings and malformed table photo defaults before writing', async () => {
  for (const [rule, name, context, value] of [
    ['ugc', 'UGC_SAFETY_ENABLED', 'deploy-preview', ''],
    ['googlePhoto', 'GOOGLE_PHOTO_IMPORT_ENABLED', 'branch-deploy', ''],
    ['tablePhoto', 'POKER_TABLE_PHOTO_ENABLED', 'all', ''],
    ...[' ', 'true', null].map(v => ['tablePhoto', 'POKER_TABLE_PHOTO_ENABLED', 'deploy-preview', v])
  ]) {
    const { run, mutations } = fixture({ inherited: { [name]: [{ context, value }] } });
    await assert.rejects(run({ ...base, rule, operation: 'set', expected: null }, app),
      /inherited_configuration_unconfirmed/);
    assert.deepEqual(mutations, []);
  }
});
