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

function fixture({ drift = false, secret = false, frozen = true, otherBuild = false } = {}) {
  let override = null;
  const mutations = [];
  const preserved = { id: 'keep', value: '0', context: 'production' };
  const configScopes = ['builds', 'functions', 'post_processing', 'runtime'];
  const metadata = { id, site_id: site, review_id: 42, branch, commit_ref: sha, context: 'deploy-preview',
    state: 'ready', deploy_ssl_url: alias };
  const fetchImpl = async (url, init) => {
    const u = new URL(url);
    const reply = (data, status = 200) => Response.json(data, { status });
    if (u.hostname === 'api.github.com') {
      const path = u.pathname.replace('/repos/' + repo, '');
      if (path === '/commits/main') return reply({ sha: main });
      const target = { number: 42, state: 'open', draft: false, head: { ref: branch, sha, repo: { full_name: repo } },
        base: { ref: 'main', repo: { full_name: repo } } };
      if (path === '/pulls/42') return reply(target);
      if (path === '/pulls') return reply([target]);
      if (path.endsWith('/deployment-branch-policies')) return reply({ total_count: 1,
        branch_policies: [{ type: 'branch', name: 'main' }] });
      if (path.startsWith('/environments/')) return reply({ name: 'netlify-preview-agent', can_admins_bypass: false,
        protection_rules: [{ type: 'branch_policy' }],
        deployment_branch_policy: { custom_branch_policies: true, protected_branches: false } });
      if (path.startsWith('/rules/branches/')) return reply(frozen ?
        [{ type: 'update', ruleset_id: 10, ruleset_source_type: 'Repository' }] : []);
      if (path === '/rulesets/10') return reply({ target: 'branch', enforcement: 'active', bypass_actors: [],
        conditions: { ref_name: { include: ['refs/heads/' + branch], exclude: [] } },
        rules: [{ type: 'update', parameters: { update_allows_fetch_and_merge: false } }] });
    }
    if (u.hostname === 'api.netlify.com') {
      assert.equal(init.headers.Authorization, 'Bearer netlify-test-token');
      if (u.pathname.endsWith('/deploys/' + id)) return reply(metadata);
      if (u.pathname.endsWith('/deploys')) return reply([metadata, ...(otherBuild ? [{ ...metadata, state: 'building' }] : [])]);
      if (u.pathname.endsWith('/deployed-branches')) return reply([]);
      if (u.pathname.endsWith('/sites/' + site)) return reply({ id: site, account_id: account,
        build_settings: { repo_path: repo, repo_branch: 'main', allowed_branches: [] } });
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
      'window.BUILD_INFO = ' + JSON.stringify({ deployId: id, commitHash: sha, context: 'deploy-preview' }) + ';');
    if (u.pathname === '/js/auth/supabase-config.js') return new Response(
      'SUPABASE_URL: "https://krydukthwdvccggbyjfw.supabase.co"');
    if (u.pathname === '/.netlify/functions/account-delete') return reply({ error: 'account_deletion_unavailable' }, 503);
    throw new Error('unexpected_test_request');
  };
  const run = async (request, actor) => {
    const env = environment(request, actor);
    const { digest } = await runPreviewConfig('preflight', env, fetchImpl);
    return runPreviewConfig('operate', { ...env, PREFLIGHT_DIGEST: digest, NETLIFY_AUTH_TOKEN: 'netlify-test-token' }, fetchImpl);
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
    [{ otherBuild: true }, /preview_exclusivity_unconfirmed/]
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
