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

function fixture({ drift = false, secret = false, frozen = true, otherBuild = false, proof = false, repeat = false, rejected = false, allowedBranches = ['main'], badBranchRecord = false,
  updateRule = { type: 'update', parameters: { update_allows_fetch_and_merge: false } } } = {}) {
  let override = null;
  const mutations = [];
  const preserved = { id: 'keep', value: '0', context: 'production' };
  const configScopes = ['builds', 'functions', 'post_processing', 'runtime'];
  const target = proof ? {
    pr: 1388, branch: 'codex/1385-activation', sha: '0c04cdee4441ebaa89ec5344befc9b0ecc8604d2',
    id: '6b0d55524e6296940118bb6a', alias: 'https://deploy-preview-1388--playkcswh.netlify.app'
  } : { pr: 42, branch, sha, id, alias };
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
      if (path.startsWith('/environments/')) return reply({ name: 'netlify-preview-agent', can_admins_bypass: false,
        protection_rules: [{ type: 'branch_policy' }],
        deployment_branch_policy: { custom_branch_policies: true, protected_branches: false } });
      if (path.startsWith('/rules/branches/')) return reply(frozen ?
        [{ type: 'update', ruleset_id: proof ? 28392207 : 10, ruleset_source_type: 'Repository' }] : []);
      if (path === '/rulesets/' + (proof ? 28392207 : 10)) return reply({ target: 'branch', enforcement: 'active', bypass_actors: [],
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
        published_deploy: { id: 'c'.repeat(24), locked: true },
        build_settings: { repo_path: repo, repo_branch: 'main', allowed_branches: allowedBranches } });
      if (u.pathname.includes('/env/')) {
        if (!u.searchParams.has('site_id')) return reply({}, 404);
        if (init.method === 'PATCH') {
          const body = JSON.parse(init.body);
          mutations.push([init.method, u.pathname, body]);
          override = { ...body, id: 'one' };
          if (drift) preserved.value = 'changed';
        } else if (init.method === 'DELETE') {
          mutations.push([init.method, u.pathname]);
          override = null;
          return new Response(null, { status: 204 });
        }
        const name = decodeURIComponent(u.pathname.split('/').at(-1));
        return reply({ key: name, is_secret: secret, scopes: configScopes,
          values: [preserved, ...(name === key && override ? [override] : [])] });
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
    const env = { ...environment(request, actor), GITHUB_RUN_NUMBER: repeat ? '6' : '5',
      GITHUB_WORKFLOW_REF: repo + '/.github/workflows/netlify-preview-config.yml@refs/heads/main' };
    const { digest } = await runPreviewConfig('preflight', env, fetchImpl);
    return runPreviewConfig('operate', { ...env, PREFLIGHT_DIGEST: digest, NETLIFY_AUTH_TOKEN: 'netlify-test-token' }, fetchImpl, async () => {});
  };
  return { run, mutations };
}

const enable = { ...base, operation: 'set', expected: null,
  confirmation: 'set 42 ' + sha + ' deletion absent OWNER_VERIFIED_FREEZE_NO_BYPASS' };
const restore = { ...base, operation: 'restore', value: null,
  confirmation: 'restore 42 ' + sha + ' deletion absent OWNER_VERIFIED_FREEZE_NO_BYPASS' };

test('rejects unauthorized dispatch, agent activation, unsupported keys and rebuild', () => {
  assert.throws(() => readRequest({ ...environment(base), GITHUB_REF: 'refs/heads/feature' }), /dispatch_refused/);
  assert.throws(() => readRequest(environment(enable, app)), /owner_confirmation_required/);
  assert.throws(() => readRequest(environment({ ...base, rule: 'PLAY_SUPPORT_DB_URL' })), /invalid_request/);
  assert.throws(() => readRequest(environment({ ...base, operation: 'rebuild' })), /api_rebuild_disabled/);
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


const proofRequest = { operation: 'prove-retry', pr: 1388,
  expectedHeadSha: '0c04cdee4441ebaa89ec5344befc9b0ecc8604d2', rule: 'deletion',
  confirmation: 'prove-retry 1388 0c04cdee4441ebaa89ec5344befc9b0ecc8604d2 6b0d55524e6296940118bb6a OWNER_VERIFIED_FREEZE_NO_BYPASS' };

test('retry proof is OWNER-only, consumes the first dispatch and performs one exact POST', async () => {
  for (const [options, actor, pattern] of [
    [{}, app, /owner_confirmation_required/], [{ repeat: true }, owner, /proof_run_not_reserved/],

  ]) {
    const { run, mutations } = fixture({ ...options, proof: true });
    await assert.rejects(run(proofRequest, actor), pattern);
    assert.deepEqual(mutations, []);
  }
  const blocked = fixture({ proof: true, frozen: false });
  assert.equal((await blocked.run(proofRequest)).checks.branch_freeze, false);
  assert.deepEqual(blocked.mutations, []);
  const { run, mutations } = fixture({ proof: true });
  const result = await run(proofRequest);
  assert.equal(result.status, 'RETRY_PROVED');
  assert.deepEqual(mutations, [['POST', '/api/v1/deploys/6b0d55524e6296940118bb6a/retry']]);
});

test('rejected retry reports sanitized diagnostics and only reads back afterward', async () => {
  const { run, mutations } = fixture({ proof: true, rejected: true });
  const result = await run(proofRequest);
  assert.deepEqual(result, { status: 'RETRY_PROOF_UNCONFIRMED', phase: 'post', httpStatus: 422,
    category: 'http_rejected', requestId: 'diagnostic-422', aliasDeployId: '6b0d55524e6296940118bb6a',
    productionUnchanged: true });
  assert.equal(mutations.length, 1);
});


test('proof inspect is agent-readable without its POST slot and reports precise policy and shape failures', async () => {
  const { confirmation, ...request } = proofRequest;
  const inspect = { ...request, operation: 'inspect', proof: true };
  const pass = fixture({ proof: true, repeat: true });
  assert.equal((await pass.run(inspect, app)).status, 'PROOF_PREFLIGHT_PASS');
  assert.deepEqual(pass.mutations, []);
  for (const [options, key] of [
    [{ allowedBranches: [] }, 'branch_policy'],
    [{ allowedBranches: ['codex/*'] }, 'branch_policy'],
    [{ allowedBranches: ['codex/1385-activation'] }, 'branch_policy'],
    [{ badBranchRecord: true }, 'deployed_branches'],
    [{ otherBuild: true }, 'deploy_history']
  ]) {
    const failure = fixture({ proof: true, ...options });
    const diagnosis = await failure.run(inspect, app);
    assert.equal(diagnosis.status, 'PROOF_PREFLIGHT_BLOCKED');
    assert.equal(diagnosis.checks[key], false);
    assert.equal((await failure.run(proofRequest)).status, 'PROOF_PREFLIGHT_BLOCKED');
    assert.deepEqual(failure.mutations, []);
  }
});


test('freeze accepts GitHub update rules with the default omitted or explicitly false', async () => {
  const { confirmation, ...request } = proofRequest;
  const inspect = { ...request, operation: 'inspect', proof: true };
  for (const updateRule of [
    { type: 'update' },
    { type: 'update', parameters: { update_allows_fetch_and_merge: false } }
  ]) {
    const { run } = fixture({ proof: true, updateRule });
    assert.equal((await run(inspect, app)).status, 'PROOF_PREFLIGHT_PASS');
  }
  for (const parameters of [null, {}, [], { update_allows_fetch_and_merge: true },
    { update_allows_fetch_and_merge: null }, { update_allows_fetch_and_merge: false, unknown: true }]) {
    const { run, mutations } = fixture({ proof: true, updateRule: { type: 'update', parameters } });
    const result = await run(proofRequest);
    assert.equal(result.status, 'PROOF_PREFLIGHT_BLOCKED');
    assert.equal(result.checks.branch_freeze, false);
    assert.deepEqual(mutations, []);
  }
});
