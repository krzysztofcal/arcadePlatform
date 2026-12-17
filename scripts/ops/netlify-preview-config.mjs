import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const repo = 'krzysztofcal/arcadePlatform';
const owner = 'krzysztofcal';
const app = 'arcade-code-agent[bot]';
const site = 'f7e19a84-28f7-41f7-978a-f3b4552a404d';
const account = '68f2ba461a0b7c140142b210';
const stage = 'https://krydukthwdvccggbyjfw.supabase.co';
const suffix = '--playkcswh.netlify.app';
const shaPattern = /^[0-9a-f]{40}$/;
const deployPattern = /^[0-9a-f]{24}$/;
const scopes = ['builds', 'functions', 'post_processing', 'runtime'];
const rules = {
  deletion: { key: 'ACCOUNT_DELETION_ENABLED', baseline: '0', on: '1' },
  tracking: { key: 'ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED', baseline: '0', on: '1' },
  marker: { key: 'ACCOUNT_DELETION_AVATAR_TRACKING_MARKER', baseline: null, on: 'stage-avatar-authority-20261021' },
  ugc: { key: 'UGC_SAFETY_ENABLED', baseline: '0', on: '1', agent: true },
  googlePhoto: { key: 'GOOGLE_PHOTO_IMPORT_ENABLED', baseline: '0', on: '1', agent: true },
  tablePhoto: { key: 'POKER_TABLE_PHOTO_ENABLED', baseline: '0', on: '1', agent: true }
};

function requireCondition(ok, reason) {
  if (!ok) throw new Error(reason);
}

export function readRequest(env) {
  requireCondition(env.GITHUB_REPOSITORY === repo && env.GITHUB_REF === 'refs/heads/main' &&
    env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_RUN_ATTEMPT === '1' &&
    shaPattern.test(env.GITHUB_SHA ?? '') && [app, owner].includes(env.GITHUB_ACTOR) &&
    env.GITHUB_ACTOR === env.GITHUB_TRIGGERING_ACTOR, 'dispatch_refused');
  const raw = env.PREVIEW_REQUEST ?? '';
  requireCondition(raw.length <= 1200, 'invalid_request');
  let input;
  try { input = JSON.parse(raw); } catch { throw new Error('invalid_request'); }
  requireCondition(input && typeof input === 'object' && !Array.isArray(input), 'invalid_request');
  const { pr, expectedHeadSha: sha, operation, rule } = input;
  requireCondition(Number.isSafeInteger(pr) && pr > 0 && shaPattern.test(sha ?? '') &&
    Object.hasOwn(rules, rule), 'invalid_request');
  const authorization = rules[rule].agent ? [] : ['confirmation'];
  const fields = {
    inspect: [], verify: ['previousDeployId'],
    set: ['expected', ...authorization], restore: ['value', ...authorization],
    rebuild: ['previousDeployId', ...authorization], 'restore-1384-alias': ['confirmation']
  };
  requireCondition(Object.hasOwn(fields, operation) &&
    Object.keys(input).length === 4 + fields[operation].length &&
    fields[operation].every(field => Object.hasOwn(input, field)),
  authorization.length && ['set', 'restore', 'rebuild'].includes(operation) &&
    !Object.hasOwn(input, 'confirmation') ? 'owner_confirmation_required' : 'invalid_request');
  if (operation === 'verify' || operation === 'rebuild') {
    requireCondition(deployPattern.test(input.previousDeployId ?? ''), 'invalid_request');
  }
  if (operation === 'set') requireCondition(input.expected === null ||
    (rules[rule].baseline !== null && input.expected === rules[rule].baseline), 'invalid_request');
  if (operation === 'restore') requireCondition(input.value === null ||
    (rules[rule].baseline !== null && input.value === rules[rule].baseline), 'invalid_request');
  if (operation === 'restore-1384-alias') {
    requireCondition(!rules[rule].agent && pr === 1384 && sha === 'b56f80c0a0593b3295d4357cff563d4022180b27', 'legacy_scope_refused');
  }
  if (Object.hasOwn(input, 'confirmation')) {
    const state = operation === 'set' ? input.expected : operation === 'restore' ? input.value : input.previousDeployId ?? null;
    const scope = [operation, pr, sha, rule, state === null ? 'absent' : state,
      ...(operation === 'restore-1384-alias' ? [] : ['OWNER_VERIFIED_FREEZE_NO_BYPASS'])].join(' ');
    requireCondition(env.GITHUB_ACTOR === owner && input.confirmation === scope, 'owner_confirmation_required');
  }
  return input;
}

function readRetryDelay(response, rateLimited) {
  const retryAfter = response.headers.get('retry-after');
  const exhausted = response.headers.get('x-ratelimit-remaining') === '0';
  if (!rateLimited && ![408, 500, 502, 503, 504].includes(response.status)) return null;
  let wait = 500;
  if (retryAfter !== null) {
    const ms = /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now();
    wait = Math.max(wait, ms);
  }
  if (exhausted && rateLimited) {
    const reset = response.headers.get('x-ratelimit-reset');
    if (!/^\d+$/.test(reset ?? '')) return null;
    wait = Math.max(wait, Number(reset) * 1000 - Date.now() + 1000);
  } else if (rateLimited && retryAfter === null) {
    return null;
  }
  return Number.isFinite(wait) && wait <= 2000 ? wait : null;
}

function client(provider, base, token, fetchImpl, delay) {
  return async (path, { method = 'GET', body, optional = false } = {}) => {
    const operation = provider + '_' + method.toLowerCase();
    for (let attempt = 0; ; attempt++) {
      let response;
      try {
        response = await fetchImpl(base + path, {
          method, redirect: 'error', signal: AbortSignal.timeout(12000),
          headers: { Accept: 'application/json', Authorization: 'Bearer ' + token,
            ...(body ? { 'Content-Type': 'application/json' } : {}) },
          ...(body ? { body: JSON.stringify(body) } : {})
        });
      } catch (error) {
        if (method !== 'GET' || attempt !== 0 ||
          !(error instanceof TypeError || error?.name === 'TimeoutError')) {
          throw new Error(operation + '_transport');
        }
        await delay(500);
        continue;
      }
      if (optional && response.status === 404) return null;
      if (response.ok) {
        if (response.status === 204) return null;
        try { return await response.json(); } catch { throw new Error(operation + '_invalid_json'); }
      }
      const rateLimited = response.status === 429 || (provider === 'github' && response.status === 403 &&
        (response.headers.get('x-ratelimit-remaining') === '0' || response.headers.has('retry-after')));
      const wait = method === 'GET' && attempt === 0 ? readRetryDelay(response, rateLimited) : null;
      if (wait === null) throw new Error(operation + (rateLimited ? '_rate_limited_' : '_http_') + response.status);
      await response.body?.cancel().catch(() => {});
      await delay(wait);
    }
  };
}

async function resolvePr(input, github, env) {
  const [main, pr] = await Promise.all([github('/commits/main'), github('/pulls/' + input.pr)]);
  const branch = pr?.head?.ref;
  requireCondition(main?.sha === env.GITHUB_SHA && pr?.number === input.pr && pr.state === 'open' &&
    pr.draft === false && pr.base?.ref === 'main' && pr.base.repo?.full_name === repo &&
    pr.head?.repo?.full_name === repo && pr.head.sha === input.expectedHeadSha &&
    typeof branch === 'string' && /^[A-Za-z0-9][A-Za-z0-9/_-]{0,159}$/.test(branch) && branch !== 'main',
  'pr_target_refused');
  return branch;
}

async function checkEnvironment(github) {
  const name = 'netlify-preview-agent';
  const path = '/environments/' + name;
  const [env, policy] = await Promise.all([github(path), github(path + '/deployment-branch-policies')]);
  requireCondition(env?.name === name && env.can_admins_bypass === false &&
    env.deployment_branch_policy?.custom_branch_policies === true &&
    env.deployment_branch_policy.protected_branches === false &&
    Array.isArray(env.protection_rules) && env.protection_rules.every(rule => rule.type === 'branch_policy') &&
    policy?.total_count === 1 && policy.branch_policies?.length === 1 &&
    policy.branch_policies[0].type === 'branch' && policy.branch_policies[0].name === 'main',
  'environment_policy_refused');
}

const someTarget = (value, context, branch) =>
  value.context === context && (value.context_parameter ?? '') === (branch ?? '');

function getValues(entry) {
  requireCondition(entry?.is_secret === false && Array.isArray(entry.values) &&
    Array.isArray(entry.scopes) && JSON.stringify([...entry.scopes].sort()) === JSON.stringify(scopes),
  'environment_key_refused');
  return entry.values;
}

function singleValue(values, context, branch) {
  const found = values.filter(value => someTarget(value, context, branch));
  requireCondition(found.length <= 1, 'ambiguous_override');
  return found[0] ?? null;
}

function compareSnapshot(entry, target) {
  return JSON.stringify({
    scopes: [...entry.scopes].sort(), secret: entry.is_secret,
    others: entry.values.filter(value => !someTarget(value, 'branch', target))
      .map(value => JSON.stringify([value.id, value.context, value.context_parameter, value.value])).sort()
  });
}

async function publicBuild(origin, fetchImpl) {
  const result = await fetchImpl(origin + '/js/build-info.js', {
    redirect: 'error', signal: AbortSignal.timeout(10000), cache: 'no-store'
  });
  requireCondition(result.ok, 'preview_build_info_unavailable');
  const body = await result.text();
  const match = body.match(/window\.BUILD_INFO = (\{[\s\S]*\});\s*$/);
  requireCondition(match && body.length < 32768, 'preview_build_info_invalid');
  try { return JSON.parse(match[1]); } catch { throw new Error('preview_build_info_invalid'); }
}

async function preview(input, branch, netlify, fetchImpl) {
  const alias = 'https://deploy-preview-' + input.pr + suffix;
  const info = await publicBuild(alias, fetchImpl);
  const id = info.deployId;
  requireCondition(deployPattern.test(id ?? '') && info.commitHash === input.expectedHeadSha &&
    info.context === 'deploy-preview', 'preview_alias_unconfirmed');
  const deploy = await netlify('/sites/' + site + '/deploys/' + id);
  requireCondition(deploy?.id === id && deploy.site_id === site && deploy.review_id === input.pr &&
    deploy.branch === branch && deploy.context === 'deploy-preview' && deploy.state === 'ready' &&
    deploy.commit_ref === input.expectedHeadSha && deploy.deploy_ssl_url === alias, 'preview_deploy_refused');
  const origin = 'https://' + id + suffix;
  const immutable = await publicBuild(origin, fetchImpl);
  requireCondition(immutable.deployId === id && immutable.commitHash === input.expectedHeadSha &&
    immutable.context === 'deploy-preview', 'preview_immutable_unconfirmed');
  const config = await fetchImpl(origin + '/js/auth/supabase-config.js', {
    redirect: 'error', signal: AbortSignal.timeout(10000)
  });
  requireCondition(config.ok && /SUPABASE_URL:\s*"([^"]+)"/.exec(await config.text())?.[1] === stage,
    'preview_stage_unconfirmed');
  return { id, origin };
}

async function verifyExclusiveTarget(github, netlify, input, branch) {
  const query = new URLSearchParams({ state: 'open', head: owner + ':' + branch, per_page: '2' });
  const [prs, resource, deployed, history] = await Promise.all([
    github('/pulls?' + query), netlify('/sites/' + site),
    netlify('/sites/' + site + '/deployed-branches'),
    netlify('/sites/' + site + '/deploys?per_page=25&branch=' + encodeURIComponent(branch))
  ]);
  const policy = resource?.build_settings;
  requireCondition(resource?.id === site && resource.account_id === account &&
    policy?.repo_branch === 'main' && policy.repo_path === repo, 'preview_site_identity_unconfirmed');
  const allowed = policy.allowed_branches;
  // An empty list or a pattern does not establish branch exclusion.
  requireCondition(Array.isArray(allowed) && allowed.length > 0 &&
    allowed.every(value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9/_-]{0,159}$/.test(value)) &&
    !allowed.includes(branch), 'preview_branch_policy_unconfirmed');
  requireCondition(Array.isArray(prs) && prs.length === 1 && prs[0]?.number === input.pr, 'preview_single_pr_unconfirmed');
  requireCondition(Array.isArray(deployed) &&
    deployed.every(item => typeof item?.name === 'string' && item.name.length > 0 && item.name !== branch),
  'preview_deployed_branches_unconfirmed');
  requireCondition(Array.isArray(history) && history.length > 0 && history.length < 25 &&
    history.every(item => item?.branch === branch && item.context === 'deploy-preview' &&
      item.review_id === input.pr && ['ready', 'error'].includes(item.state)), 'preview_deploy_history_unconfirmed');
}

async function checkFreeze(github, branch) {
  // GitHub hides bypass actors from read-only callers. The OWNER must also
  // attest the exact freeze in the personally dispatched confirmation.
  const applicable = await github('/rules/branches/' + encodeURIComponent(branch));
  requireCondition(Array.isArray(applicable), 'branch_freeze_required');
  const update = applicable.find(rule => rule.type === 'update' && rule.ruleset_source_type === 'Repository');
  requireCondition(Number.isSafeInteger(update?.ruleset_id) && update.ruleset_id > 0, 'branch_freeze_required');
  const ruleSet = await github('/rulesets/' + update.ruleset_id);
  requireCondition(ruleSet.enforcement === 'active' && ruleSet.target === 'branch' &&
    (!Object.hasOwn(ruleSet, 'bypass_actors') ||
      (Array.isArray(ruleSet.bypass_actors) && ruleSet.bypass_actors.length === 0)) &&
    ruleSet.rules?.some(rule => rule.type === 'update' &&
      (!Object.hasOwn(rule, 'parameters') || (rule.parameters && !Array.isArray(rule.parameters) &&
        Object.keys(rule.parameters).length === 1 && rule.parameters.update_allows_fetch_and_merge === false))) &&
    ruleSet.conditions?.ref_name?.include?.length === 1 &&
    ruleSet.conditions.ref_name.include[0] === 'refs/heads/' + branch &&
    ruleSet.conditions.ref_name.exclude?.length === 0, 'branch_freeze_required');
}

async function readPublished(netlify, sourceId) {
  const resource = await netlify('/sites/' + site);
  const published = resource?.published_deploy;
  requireCondition(resource?.id === site && resource.account_id === account && resource.name === 'playkcswh' &&
    resource.build_settings?.repo_path === repo && resource.build_settings.repo_branch === 'main' &&
    published?.locked === true && deployPattern.test(published.id ?? '') && published.id !== sourceId,
  'production_lock_unconfirmed');
  return published.id;
}

async function readConfiguration(netlify, branch, selectedRule, agentOperation) {
  const selected = Object.values(rules).filter(rule => !rule.agent || rule === selectedRule);
  return Promise.all(selected.map(async rule => {
    const path = '/accounts/' + account + '/env/' + rule.key;
    const [own, shared] = await Promise.all([
      netlify(path + '?site_id=' + site), netlify(path, { optional: true })
    ]);
    requireCondition(shared === null && own.key === rule.key, 'inherited_configuration_unconfirmed');
    const values = getValues(own);
    requireCondition(values.filter(value => ['all', 'deploy-preview', 'branch-deploy'].includes(value.context))
      .every(value => value.value === rule.baseline ||
        (!rule.agent && value.value === '') ||
        (rule === rules.tablePhoto && ['deploy-preview', 'branch-deploy'].includes(value.context) && value.value === '') ||
        (rule === rules.tracking && value.context === 'deploy-preview' && value.value === '1') ||
        (rule.agent && value.value === rule.on)), 'inherited_configuration_unconfirmed');
    const override = singleValue(values, 'branch', branch)?.value ?? null;
    requireCondition(override === null || override === rule.baseline || override === rule.on, 'override_conflict');
    requireCondition(!agentOperation || rule.agent || override !== rule.on, 'owner_confirmation_required');
    return [rule.key, override, compareSnapshot(own, branch)];
  }));
}

async function verifyDeletion(netlify, branch, origin, fetchImpl) {
  const path = '/accounts/' + account + '/env/' + rules.deletion.key;
  const [entry, shared] = await Promise.all([
    netlify(path + '?site_id=' + site), netlify(path, { optional: true })
  ]);
  requireCondition(shared === null && entry.key === rules.deletion.key, 'inherited_configuration_unconfirmed');
  const values = getValues(entry);
  const setting = singleValue(values, 'branch', branch) ?? singleValue(values, 'deploy-preview') ??
    singleValue(values, 'all');
  const expected = setting ? setting.value : '0';
  requireCondition(expected === '' || expected === '0' || expected === '1', 'deletion_override_unconfirmed');
  const probe = await fetchImpl(origin + '/.netlify/functions/account-delete', {
    redirect: 'error', signal: AbortSignal.timeout(10000)
  });
  requireCondition((expected === '1' && probe.status === 401) ||
    (expected !== '1' && probe.status === 503 && (await probe.json())?.error === 'account_deletion_unavailable'),
  'preview_effect_unconfirmed');
}

async function rebuild({ input, branch, deployment, env, github, netlify, fetchImpl, delay }) {
  requireCondition(deployment.id === input.previousDeployId, 'preview_target_changed');
  const sourceId = deployment.id;
  const rule = rules[input.rule];
  const productionId = await readPublished(netlify, sourceId);
  const snapshot = await readConfiguration(netlify, branch, rule, rule.agent);
  await verifyExclusiveTarget(github, netlify, input, branch);
  await checkFreeze(github, branch);
  requireCondition(await resolvePr(input, github, env) === branch &&
    (await preview(input, branch, netlify, fetchImpl)).id === sourceId &&
    await readPublished(netlify, sourceId) === productionId &&
    JSON.stringify(await readConfiguration(netlify, branch, rule, rule.agent)) === JSON.stringify(snapshot),
  'preview_target_changed');

  let httpStatus = null;
  let requestId = null;
  let phase = 'post';
  try {
    const response = await fetchImpl('https://api.netlify.com/api/v1/deploys/' + sourceId + '/retry', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
      headers: { Authorization: 'Bearer ' + env.NETLIFY_AUTH_TOKEN, Accept: 'application/json' }
    });
    httpStatus = response.status;
    const correlation = response.headers.get('x-nf-request-id') ?? response.headers.get('x-request-id');
    if (/^[A-Za-z0-9_-]{8,96}$/.test(correlation ?? '') && !correlation.includes(env.NETLIFY_AUTH_TOKEN)) {
      requestId = correlation;
    }
    requireCondition(response.ok, 'http_rejected');
    // Provider response shape is undocumented. Prove success from readback.
    phase = 'readback';
    const alias = 'https://deploy-preview-' + input.pr + suffix;
    for (let tick = 0; tick < 24; tick++) {
      requireCondition(await resolvePr(input, github, env) === branch &&
        await readPublished(netlify, sourceId) === productionId, 'preview_target_changed');
      const observed = await publicBuild(alias, fetchImpl);
      requireCondition(observed.commitHash === input.expectedHeadSha && observed.context === 'deploy-preview', 'preview_target_changed');
      if (observed.deployId !== deployment.id) {
        const rebuilt = await preview(input, branch, netlify, fetchImpl);
        requireCondition(rebuilt.id === observed.deployId && rebuilt.id !== productionId, 'preview_target_changed');
        await checkFreeze(github, branch);
        requireCondition(JSON.stringify(await readConfiguration(netlify, branch, rule, rule.agent)) ===
          JSON.stringify(snapshot), 'preview_configuration_changed');
        if (!rule.agent) await verifyDeletion(netlify, branch, rebuilt.origin, fetchImpl);
        requireCondition(await readPublished(netlify, sourceId) === productionId, 'preview_target_changed');
        return { status: 'PREVIEW_REBUILT', oldDeployId: deployment.id, deployId: rebuilt.id,
          sha: input.expectedHeadSha, branch, productionId, httpStatus, requestId };
      }
      await delay(5000);
    }
    throw new Error('preview_alias_not_advanced');
  } catch (error) {
    const category = ['http_rejected', 'preview_target_changed', 'preview_alias_not_advanced'].includes(error?.message)
      ? error.message : phase === 'post' ? (error?.name === 'TimeoutError' ? 'timeout' : 'network_or_response_error')
        : 'readback_unconfirmed';
    const alias = await publicBuild('https://deploy-preview-' + input.pr + suffix, fetchImpl).catch(() => null);
    const observedProduction = await readPublished(netlify, sourceId).catch(() => null);
    return { status: 'REBUILD_UNCONFIRMED', phase, httpStatus, category, requestId,
      aliasDeployId: deployPattern.test(alias?.deployId ?? '') ? alias.deployId : null,
      productionUnchanged: observedProduction === null ? null : observedProduction === productionId };
  }
}

export async function runPreviewConfig(mode, env, fetchImpl = fetch, delay = sleep) {
  const input = readRequest(env);
  requireCondition(['preflight', 'operate'].includes(mode), 'invalid_mode');
  const githubBase = 'https://api.github.com/repos/' + repo;
  requireCondition(env.GH_READ_TOKEN, 'github_read_token_required');
  const github = client('github', githubBase, env.GH_READ_TOKEN, fetchImpl, delay);
  await checkEnvironment(github);
  const branch = await resolvePr(input, github, env);
  const digest = createHash('sha256').update(JSON.stringify([env.GITHUB_SHA, branch, input])).digest('hex');
  if (mode === 'preflight') return { digest };
  requireCondition(env.PREFLIGHT_DIGEST === digest && env.NETLIFY_AUTH_TOKEN, 'preflight_unconfirmed');
  const netlify = client('netlify', 'https://api.netlify.com/api/v1', env.NETLIFY_AUTH_TOKEN, fetchImpl, delay);
  const deployment = await preview(input, branch, netlify, fetchImpl);
  const { operation } = input;
  if (operation === 'rebuild') {
    return rebuild({ input, branch, deployment, env, github, netlify, fetchImpl, delay });
  }
  const rule = rules[input.rule];
  const sharedPath = '/accounts/' + account + '/env/' + rule.key;
  const keyPath = sharedPath + '?site_id=' + site;
  const target = operation === 'restore-1384-alias' ? 'deploy-preview-1384' : branch;
  if (operation === 'inspect' || operation === 'verify') {
    const entry = await netlify(keyPath);
    requireCondition(entry.key === rule.key, 'environment_key_refused');
    const current = singleValue(getValues(entry), 'branch', target);
    if (operation === 'inspect') {
      return { status: 'INSPECTED', deployId: deployment.id,
        override: !current ? 'absent' : current.value === rule.on ? 'on' :
          current.value === rule.baseline ? 'baseline' : 'unexpected' };
    }
  }
  if (operation === 'verify') {
    requireCondition(deployment.id !== input.previousDeployId, 'new_deploy_required');
    await verifyDeletion(netlify, branch, deployment.origin, fetchImpl);
    return { status: 'DELETION_ENDPOINT_VERIFIED', deployId: deployment.id, ruleObserved: input.rule === 'deletion' };
  }

  if (target === branch) {
    await verifyExclusiveTarget(github, netlify, input, branch);
    await checkFreeze(github, branch);
    await readConfiguration(netlify, branch, rule, env.GITHUB_ACTOR === app);
  } else {
    requireCondition(branch === 'codex/1285-account-delete', 'legacy_scope_refused');
    // The legacy alias is only removed if it is not an actual deployed branch.
    const [branches, oldTargets] = await Promise.all([
      netlify('/sites/' + site + '/deployed-branches'), github('/branches/' + target, { optional: true })
    ]);
    requireCondition(oldTargets === null && Array.isArray(branches) && branches.every(item => item.name !== target),
      'legacy_scope_refused');
  }
  const before = await netlify(keyPath);
  requireCondition(before.key === rule.key, 'environment_key_refused');
  const previous = singleValue(getValues(before), 'branch', target);
  const expected = operation === 'set' ? input.expected : rule.on;
  const desired = operation === 'set' ? rule.on : input.value ?? null;
  requireCondition((previous?.value ?? null) === expected, 'override_conflict');
  requireCondition(await resolvePr(input, github, env) === branch &&
    (await preview(input, branch, netlify, fetchImpl)).id === deployment.id, 'preview_target_changed');
  if (target === branch) await checkFreeze(github, branch);
  if (desired === null) {
    requireCondition(/^[A-Za-z0-9_-]{1,128}$/.test(previous?.id ?? ''), 'override_id_unconfirmed');
    await netlify(sharedPath + '/value/' + previous.id + '?site_id=' + site, { method: 'DELETE' });
  } else {
    await netlify(keyPath, { method: 'PATCH', body: { context: 'branch', context_parameter: target, value: desired } });
  }
  const after = await netlify(keyPath);
  requireCondition(after.key === rule.key && (singleValue(getValues(after), 'branch', target)?.value ?? null) === desired &&
    compareSnapshot(before, target) === compareSnapshot(after, target), 'override_readback_unconfirmed');
  requireCondition(await resolvePr(input, github, env) === branch &&
    (await preview(input, branch, netlify, fetchImpl)).id === deployment.id, 'preview_target_changed');
  if (target === branch) await checkFreeze(github, branch);
  return { status: 'CONFIG_SAVED_REBUILD_REQUIRED', deployId: deployment.id };
}

async function main() {
  const mode = process.argv[2];
  const result = await runPreviewConfig(mode, process.env);
  if (mode === 'preflight') appendFileSync(process.env.GITHUB_OUTPUT, 'digest=' + result.digest + '\n');
  else {
    const summary = JSON.stringify(result);
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, 'Netlify Preview: `' + summary + '`\n');
    process.stdout.write(summary + '\n');
    if (result.status === 'REBUILD_UNCONFIRMED') process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    const reason = /^[a-z0-9_]{1,48}$/.test(error?.message ?? '') ? error.message : 'operation_unconfirmed';
    process.stderr.write('Netlify Preview: ' + reason + '. Read back current state before any new dispatch.\n');
    process.exitCode = 1;
  });
}
