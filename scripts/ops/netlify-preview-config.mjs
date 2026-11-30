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
const proof = Object.freeze({
  pr: 1388, sha: '0c04cdee4441ebaa89ec5344befc9b0ecc8604d2',
  branch: 'codex/1385-activation', deployId: '6b0d55524e6296940118bb6a',
  runNumber: '5', ruleset: 28392207
});
const scopes = ['builds', 'functions', 'post_processing', 'runtime'];
const rules = {
  deletion: { key: 'ACCOUNT_DELETION_ENABLED', baseline: '0', on: '1' },
  tracking: { key: 'ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED', baseline: '0', on: '1' },
  marker: { key: 'ACCOUNT_DELETION_AVATAR_TRACKING_MARKER', baseline: null, on: 'stage-avatar-authority-20261021' }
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
  requireCondition(operation !== 'rebuild', 'api_rebuild_disabled');
  const fields = {
    inspect: Object.hasOwn(input, 'proof') ? ['proof'] : [], verify: ['previousDeployId'],
    set: ['expected', 'confirmation'], restore: ['value', 'confirmation'],
    'restore-1384-alias': ['confirmation'], 'prove-retry': ['confirmation']
  };
  requireCondition(Object.hasOwn(fields, operation) &&
    Object.keys(input).length === 4 + fields[operation].length &&
    fields[operation].every(field => Object.hasOwn(input, field)), 'invalid_request');
  if (Object.hasOwn(input, 'proof')) requireCondition(operation === 'inspect' && input.proof === true &&
    pr === proof.pr && sha === proof.sha && rule === 'deletion', 'proof_scope_refused');
  if (operation === 'verify') requireCondition(deployPattern.test(input.previousDeployId ?? ''), 'invalid_request');
  if (operation === 'set') requireCondition(input.expected === null ||
    (rules[rule].baseline !== null && input.expected === rules[rule].baseline), 'invalid_request');
  if (operation === 'restore') requireCondition(input.value === null ||
    (rules[rule].baseline !== null && input.value === rules[rule].baseline), 'invalid_request');
  if (operation === 'restore-1384-alias') {
    requireCondition(pr === 1384 && sha === 'b56f80c0a0593b3295d4357cff563d4022180b27', 'legacy_scope_refused');
  }
  if (operation === 'prove-retry') {
    requireCondition(pr === proof.pr && sha === proof.sha && rule === 'deletion', 'proof_scope_refused');
    // Reserve exactly one GitHub-assigned run number. Removing old run
    // records cannot make a new dispatch reuse that number.
    requireCondition(env.GITHUB_RUN_NUMBER === proof.runNumber &&
      env.GITHUB_WORKFLOW_REF === repo + '/.github/workflows/netlify-preview-config.yml@refs/heads/main',
    'proof_run_not_reserved');
    requireCondition(env.GITHUB_ACTOR === owner &&
      input.confirmation === `prove-retry ${proof.pr} ${proof.sha} ${proof.deployId} OWNER_VERIFIED_FREEZE_NO_BYPASS`,
    'owner_confirmation_required');
    return input;
  }
  if (Object.hasOwn(input, 'confirmation')) {
    const state = operation === 'set' ? input.expected : operation === 'restore' ? input.value : null;
    const scope = [operation, pr, sha, rule, state === null ? 'absent' : state,
      ...(operation === 'restore-1384-alias' ? [] : ['OWNER_VERIFIED_FREEZE_NO_BYPASS'])].join(' ');
    requireCondition(env.GITHUB_ACTOR === owner && input.confirmation === scope, 'owner_confirmation_required');
  }
  return input;
}

function client(base, token, fetchImpl) {
  return async (path, { method = 'GET', body, optional = false } = {}) => {
    const response = await fetchImpl(base + path, {
      method, redirect: 'error', signal: AbortSignal.timeout(12000),
      headers: { Accept: 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    if (optional && response.status === 404) return null;
    requireCondition(response.ok, 'provider_http_' + response.status);
    return response.status === 204 ? null : response.json();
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

async function exclusiveTargetChecks(github, netlify, input, branch) {
  const query = new URLSearchParams({ state: 'open', head: owner + ':' + branch, per_page: '2' });
  const reads = await Promise.allSettled([
    github('/pulls?' + query), netlify('/sites/' + site),
    netlify('/sites/' + site + '/deployed-branches'),
    netlify('/sites/' + site + '/deploys?per_page=25&branch=' + encodeURIComponent(branch))
  ]);
  const [prs, resource, deployed, history] = reads.map(result =>
    result.status === 'fulfilled' ? result.value : null);
  const policy = resource?.build_settings;
  const allowed = policy?.allowed_branches;
  const explicitList = Array.isArray(allowed) && allowed.length > 0 &&
    allowed.every(value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9/_-]{0,159}$/.test(value));
  // An empty allowlist can mean all branches. Unknown shapes or patterns
  // cannot prove that the selected branch is excluded.
  const branchPolicy = explicitList && !allowed.includes(branch);
  return {
    checks: {
      site_identity: resource?.id === site && resource.account_id === account &&
        policy?.repo_branch === 'main' && policy.repo_path === repo,
      branch_policy: branchPolicy,
      single_pr: Array.isArray(prs) && prs.length === 1 && prs[0]?.number === input.pr,
      deployed_branches: Array.isArray(deployed) &&
        deployed.every(item => typeof item?.name === 'string' && item.name.length > 0 && item.name !== branch),
      deploy_history: Array.isArray(history) && history.length > 0 && history.length < 25 &&
        history.every(item => item?.branch === branch && item.context === 'deploy-preview' &&
          item.review_id === input.pr && ['ready', 'error'].includes(item.state))
    },
    shape: {
      reads: reads.map(result => result.status),
      buildSettingsPresent: !!policy && typeof policy === 'object',
      allowedBranchesType: Array.isArray(allowed) ? 'array' : allowed === null ? 'null' : typeof allowed,
      allowedBranchesCount: Array.isArray(allowed) ? allowed.length : null,
      allowedBranchesIncludesTarget: Array.isArray(allowed) ? allowed.includes(branch) : null,
      branchDeployFlag: typeof policy?.branch_deploy === 'boolean' ? policy.branch_deploy : null,
      deployedBranchesCount: Array.isArray(deployed) ? deployed.length : null,
      deployedBranchesMissingName: Array.isArray(deployed) ? deployed.filter(item => typeof item?.name !== 'string' || !item.name).length : null,
      deployedBranchesIncludesTarget: Array.isArray(deployed) ? deployed.some(item => item?.name === branch) : null,
      deployHistoryCount: Array.isArray(history) ? history.length : null,
      deployHistoryOtherBranch: Array.isArray(history) ? history.filter(item => item?.branch !== branch).length : null
    }
  };
}

async function verifyExclusiveTarget(github, netlify, input, branch) {
  const { checks } = await exclusiveTargetChecks(github, netlify, input, branch);
  for (const [key, ok] of Object.entries(checks)) requireCondition(ok, 'preview_' + key + '_unconfirmed');
}

async function checkFreeze(github, branch, rulesetId) {
  // GitHub hides bypass actors from read-only callers. The OWNER must also
  // attest the exact freeze in the personally dispatched confirmation.
  const applicable = await github('/rules/branches/' + encodeURIComponent(branch));
  requireCondition(Array.isArray(applicable), 'branch_freeze_required');
  const update = applicable.find(rule => rule.type === 'update' && rule.ruleset_source_type === 'Repository' &&
    (rulesetId === undefined || rule.ruleset_id === rulesetId));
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

async function readPublished(netlify) {
  const resource = await netlify('/sites/' + site);
  const published = resource?.published_deploy;
  requireCondition(resource?.id === site && resource.account_id === account && resource.name === 'playkcswh' &&
    resource.build_settings?.repo_path === repo && resource.build_settings.repo_branch === 'main' &&
    published?.locked === true && deployPattern.test(published.id ?? '') && published.id !== proof.deployId,
  'proof_production_lock_unconfirmed');
  return published.id;
}

async function checkProofOff(netlify, origin, fetchImpl) {
  for (const rule of Object.values(rules)) {
    const path = '/accounts/' + account + '/env/' + rule.key;
    const [own, shared] = await Promise.all([netlify(path + '?site_id=' + site), netlify(path, { optional: true })]);
    requireCondition(shared === null && own.key === rule.key &&
      getValues(own).filter(value => ['all', 'deploy-preview', 'branch-deploy'].includes(value.context) ||
        someTarget(value, 'branch', proof.branch)).every(value =>
        value.value === '' || value.value === rule.baseline ||
        (rule === rules.tracking && value.context === 'deploy-preview' && value.value === '1')),
    'proof_benign_config_unconfirmed');
  }
  const result = await fetchImpl(origin + '/.netlify/functions/account-delete', {
    redirect: 'error', signal: AbortSignal.timeout(10000)
  });
  requireCondition(result.status === 503 && (await result.json())?.error === 'account_deletion_unavailable',
    'proof_deletion_not_off');
}

async function proofPreflight({ input, branch, deployment, env, github, netlify, fetchImpl }) {
  requireCondition(branch === proof.branch && deployment.id === proof.deployId, 'proof_deploy_refused');
  const result = await exclusiveTargetChecks(github, netlify, input, branch);
  const check = async (name, fn) => {
    try {
      const value = await fn();
      result.checks[name] = true;
      return value;
    } catch {
      result.checks[name] = false;
      return null;
    }
  };
  const productionId = await check('production_lock', () => readPublished(netlify));
  await check('benign_configuration', () => checkProofOff(netlify, deployment.origin, fetchImpl));
  await check('branch_freeze', () => checkFreeze(github, branch, proof.ruleset));
  await check('target_recheck', async () => {
    requireCondition(await resolvePr(input, github, env) === branch &&
      (await preview(input, branch, netlify, fetchImpl)).id === proof.deployId &&
      productionId !== null && await readPublished(netlify) === productionId, 'proof_target_changed');
  });
  return { status: Object.values(result.checks).every(Boolean) ? 'PROOF_PREFLIGHT_PASS' : 'PROOF_PREFLIGHT_BLOCKED',
    ...result, deployId: deployment.id, productionId };
}

async function proveRetry({ input, branch, deployment, env, github, netlify, fetchImpl, delay }) {
  const preflight = await proofPreflight({ input, branch, deployment, env, github, netlify, fetchImpl });
  if (preflight.status !== 'PROOF_PREFLIGHT_PASS') return preflight;
  const { productionId } = preflight;

  let httpStatus = null;
  let requestId = null;
  let phase = 'post';
  try {
    const response = await fetchImpl('https://api.netlify.com/api/v1/deploys/' + proof.deployId + '/retry', {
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
    const alias = 'https://deploy-preview-' + proof.pr + suffix;
    for (let tick = 0; tick < 24; tick++) {
      requireCondition(await resolvePr(input, github, env) === branch &&
        await readPublished(netlify) === productionId, 'proof_target_changed');
      const observed = await publicBuild(alias, fetchImpl);
      requireCondition(observed.commitHash === proof.sha && observed.context === 'deploy-preview', 'proof_target_changed');
      if (observed.deployId !== deployment.id) {
        const rebuilt = await preview(input, branch, netlify, fetchImpl);
        requireCondition(rebuilt.id === observed.deployId && rebuilt.id !== productionId, 'proof_target_changed');
        await checkFreeze(github, branch, proof.ruleset);
        await checkProofOff(netlify, rebuilt.origin, fetchImpl);
        requireCondition(await readPublished(netlify) === productionId, 'proof_target_changed');
        return { status: 'RETRY_PROVED', oldDeployId: deployment.id, deployId: rebuilt.id,
          sha: proof.sha, branch, productionId, httpStatus, requestId };
      }
      await delay(5000);
    }
    throw new Error('proof_alias_not_advanced');
  } catch (error) {
    const category = ['http_rejected', 'proof_target_changed', 'proof_alias_not_advanced'].includes(error?.message)
      ? error.message : phase === 'post' ? (error?.name === 'TimeoutError' ? 'timeout' : 'network_or_response_error')
        : 'readback_unconfirmed';
    const alias = await publicBuild('https://deploy-preview-' + proof.pr + suffix, fetchImpl).catch(() => null);
    const observedProduction = await readPublished(netlify).catch(() => null);
    return { status: 'RETRY_PROOF_UNCONFIRMED', phase, httpStatus, category, requestId,
      aliasDeployId: deployPattern.test(alias?.deployId ?? '') ? alias.deployId : null,
      productionUnchanged: observedProduction === null ? null : observedProduction === productionId };
  }
}

export async function runPreviewConfig(mode, env, fetchImpl = fetch, delay = sleep) {
  const input = readRequest(env);
  requireCondition(['preflight', 'operate'].includes(mode), 'invalid_mode');
  const githubBase = 'https://api.github.com/repos/' + repo;
  const github = client(githubBase, env.GH_READ_TOKEN, fetchImpl);
  const publicGithub = client(githubBase, null, fetchImpl);
  await checkEnvironment(publicGithub);
  const branch = await resolvePr(input, github, env);
  if (input.operation === 'prove-retry') requireCondition(branch === proof.branch, 'proof_scope_refused');
  const digest = createHash('sha256').update(JSON.stringify([env.GITHUB_SHA, branch, input])).digest('hex');
  if (mode === 'preflight') return { digest };
  requireCondition(env.PREFLIGHT_DIGEST === digest && env.NETLIFY_AUTH_TOKEN, 'preflight_unconfirmed');
  const netlify = client('https://api.netlify.com/api/v1', env.NETLIFY_AUTH_TOKEN, fetchImpl);
  const deployment = await preview(input, branch, netlify, fetchImpl);
  const { operation } = input;
  if (operation === 'inspect' && input.proof === true) {
    return proofPreflight({ input, branch, deployment, env, github, netlify, fetchImpl });
  }
  if (operation === 'prove-retry') {
    return proveRetry({ input, branch, deployment, env, github, netlify, fetchImpl, delay });
  }
  const rule = rules[input.rule];
  const sharedPath = '/accounts/' + account + '/env/' + rule.key;
  const keyPath = sharedPath + '?site_id=' + site;
  const target = operation === 'restore-1384-alias' ? 'deploy-preview-1384' : branch;
  const currentEntry = await netlify(keyPath);
  requireCondition(currentEntry.key === rule.key, 'environment_key_refused');
  const current = singleValue(getValues(currentEntry), 'branch', target);
  if (operation === 'inspect') {
    return { status: 'INSPECTED', deployId: deployment.id,
      override: !current ? 'absent' : current.value === rule.on ? 'on' :
        current.value === rule.baseline ? 'baseline' : 'unexpected' };
  }
  if (operation === 'verify') {
    requireCondition(deployment.id !== input.previousDeployId, 'new_deploy_required');
    const deletionPath = '/accounts/' + account + '/env/' + rules.deletion.key;
    const [deletion, shared] = await Promise.all([
      netlify(deletionPath + '?site_id=' + site), netlify(deletionPath, { optional: true })
    ]);
    requireCondition(shared === null && deletion.key === rules.deletion.key, 'inherited_configuration_unconfirmed');
    const values = getValues(deletion);
    const setting = singleValue(values, 'branch', branch) ?? singleValue(values, 'deploy-preview') ??
      singleValue(values, 'all');
    const expected = setting ? setting.value : '0';
    requireCondition(expected === '0' || expected === '1', 'deletion_override_unconfirmed');
    const probe = await fetchImpl(deployment.origin + '/.netlify/functions/account-delete', {
      redirect: 'error', signal: AbortSignal.timeout(10000)
    });
    requireCondition((expected === '1' && probe.status === 401) ||
      (expected === '0' && probe.status === 503 && (await probe.json())?.error === 'account_deletion_unavailable'),
    'preview_effect_unconfirmed');
    return { status: 'DELETION_ENDPOINT_VERIFIED', deployId: deployment.id, ruleObserved: input.rule === 'deletion' };
  }

  if (target === branch) {
    await verifyExclusiveTarget(github, netlify, input, branch);
    await checkFreeze(github, branch);
    for (const sensitive of Object.values(rules)) {
      const path = '/accounts/' + account + '/env/' + sensitive.key;
      const [own, shared] = await Promise.all([
        netlify(path + '?site_id=' + site), netlify(path, { optional: true })
      ]);
      requireCondition(shared === null && getValues(own).filter(value =>
        ['all', 'deploy-preview', 'branch-deploy'].includes(value.context)).every(value =>
        value.value === sensitive.baseline ||
        (sensitive === rules.tracking && value.context === 'deploy-preview' && value.value === '1')),
      'inherited_configuration_unconfirmed');
    }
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
    if (['RETRY_PROOF_UNCONFIRMED', 'PROOF_PREFLIGHT_BLOCKED'].includes(result.status)) process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    const reason = /^[a-z0-9_]{1,48}$/.test(error?.message ?? '') ? error.message : 'operation_unconfirmed';
    process.stderr.write('Netlify Preview: ' + reason + '. Read back current state before any new dispatch.\n');
    process.exitCode = 1;
  });
}
