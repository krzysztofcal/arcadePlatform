import { publishAlpha } from './play-alpha.mjs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { verifyPackagedConfig } from '../../mobile/poker/configure-android.mjs';
import { environmentFailures, ownerApproved } from '../www-release-actions.mjs';
import {
  digest, downloadSignedArchive, github, publish, publisherTransport, verifyBundleSignature, verifyDispatch
} from './play-stage-write.mjs';

const packageName = 'pl.kcswh.arcadepoker';
const credential = 'play-console-prod-internal@arcade-hub-stage-1100.iam.gserviceaccount.com';
const environment = 'google-play-production-internal';
const owner = 'krzysztofcal';
const repo = 'krzysztofcal/arcadePlatform';
const workflow = 'android-release-aab.yml';
const releasePath = '/tracks/internal/releases';
const cert = '29:0D:12:CA:4B:AE:71:56:AC:36:35:AE:D9:7B:F8:3D:C1:E1:DC:B7:F5:21:4E:75:A2:6C:89:1C:F2:70:58:7E';
const sha256 = /^[a-f0-9]{64}$/;
const versionName = /^\d+\.\d+\.\d+$/;
const positive = value => Number.isSafeInteger(value) && value > 0;
const matches = (value, pattern) => typeof value === 'string' && pattern.test(value);
const checksum = bytes => createHash('sha256').update(bytes).digest('hex');

function requireThat(ok, code) {
  if (!ok) throw new Error(code);
}

export function parseRequest(r) {
  const alpha = r?.track === 'alpha';
  requireThat(r && Object.keys(r).sort().join(',') ===
    'aabSha256,artifactDigest,artifactId,previousVersionCode,runId,sourceSha,' +
    (alpha ? 'track,' : '') + 'versionCode,versionName' &&
    [r.runId,r.artifactId,r.versionCode].every(positive) &&
    (positive(r.previousVersionCode) || (alpha && r.previousVersionCode === 0)) &&
    r.previousVersionCode < r.versionCode && r.versionCode <= 2100000000 &&
    matches(r.versionName,versionName) && matches(r.sourceSha,/^[a-f0-9]{40}$/) &&
    [r.artifactDigest,r.aabSha256].every(value => matches(value,sha256)), 'request_invalid');
  return r;
}

export function verifyApproval(request, expectedDigest, approvals) {
  requireThat(digest(request) === expectedDigest && ownerApproved(approvals,environment,owner),
    'owner_approval_missing');
}

// sameRun: the one-workflow Android Release (#1560) publishes from the still-running build+sign run.
// The OWNER approval that gates Google Play is the publish environment approval (verifyApproval).
export function verifySigningRun(r, run, jobs, definition, sameRun = false) {
  requireThat(run.id === r.runId && run.workflow_id === definition.id &&
    definition.path === '.github/workflows/' + workflow && run.event === 'workflow_dispatch' &&
    run.head_branch === 'main' && run.head_repository?.full_name === repo && run.head_sha === r.sourceSha &&
    run.run_attempt === 1 && (sameRun ? run.status === 'in_progress' : run.conclusion === 'success') &&
    ['release-aab','sign-aab'].every(name =>
      jobs.jobs?.filter(job => job.name === name && job.conclusion === 'success').length === 1),
    'signing_run_unconfirmed');
}

export function verifySource(r, run, jobs, artifact, definition, sameRun = false) {
  verifySigningRun(r, run, jobs, definition, sameRun);
  requireThat(artifact.id === r.artifactId && artifact.expired === false &&
    artifact.workflow_run?.id === r.runId && artifact.digest === 'sha256:' + r.artifactDigest &&
    artifact.name === 'arcade-poker-production-aab-signed-' + r.versionCode + '-' + r.sourceSha,
    'signed_artifact_unconfirmed');
}

export function verifyReceipt(r, receipt, actualHash) {
  requireThat(actualHash === r.aabSha256 && receipt.signedAabSha256 === actualHash &&
    receipt.signed === true && receipt.runId === r.runId && receipt.runAttempt === 1 &&
    receipt.channel === 'production' && receipt.appId === packageName && receipt.sourceSha === r.sourceSha &&
    receipt.versionCode === r.versionCode && receipt.versionName === r.versionName &&
    receipt.uploadCertificateSha256 === cert, 'signed_receipt_mismatch');
}

export function verifyBilling(r, manifest, config, modules, pinned) {
  const manifestTag = manifest.match(/<manifest\b[^>]*>/)?.[0] ?? '';
  const billingMeta = [...manifest.matchAll(/<meta-data\b[^>]*\bandroid:name="poker_billing_[^"]+"[^>]*>/g)];
  const version = manifestTag.match(/\bandroid:versionName="([^"]+)"/)?.[1];
  requireThat(/\bpackage="pl\.kcswh\.arcadepoker"/.test(manifestTag) &&
    manifestTag.match(/\bandroid:versionCode="(\d+)"/)?.[1] === String(r.versionCode) &&
    version === r.versionName &&
    /<uses-permission\b[^>]*\bandroid:name="com\.android\.vending\.BILLING"/.test(manifest) &&
    billingMeta.length === 1 && billingMeta[0][0].includes('android:name="poker_billing_origin"') &&
    billingMeta[0][0].includes('android:value="' + pinned.apiOrigin + '"') &&
    modules.split('\n').filter(name => name === 'base/assets/public/mobile/support-billing.js').length === 1,
    'production_billing_manifest_mismatch');
  const packaged = verifyPackagedConfig(config,'production',{name:r.versionName,code:r.versionCode},true,r.sourceSha);
  requireThat(packaged.sha === r.sourceSha && ['apiOrigin','supabaseUrl','wsUrl','supabaseAnonKey']
    .every(field => packaged[field] === pinned[field]), 'production_billing_config_mismatch');
}

// Keep a separate wire-level allowlist even though the shared publisher targets Internal.
export function internalApi(api) {
  return (method,path,body) => {
    requireThat(
      (method === 'GET' && path === releasePath) ||
      (method === 'POST' && (path === '/edits' || /^\/edits\/\d{1,40}:(validate|commit)$/.test(path))) ||
      (method === 'PUT' && /^\/edits\/\d{1,40}\/tracks\/internal$/.test(path) && body?.track === 'internal'),
      'internal_endpoint_required');
    return api(method,path,body);
  };
}

function isPublished(state, code) {
  const releases = state?.releases;
  if (!Array.isArray(releases) || releases.length !== 1) return false;
  const [release] = releases;
  return release?.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_PUBLISHED' &&
    release.activeArtifacts?.length === 1 && release.activeArtifacts[0]?.versionCode === code;
}

export async function publishInternal(r, transport, binary) {
  const api = internalApi(transport.api);
  const state = await api('GET',releasePath);
  requireThat(isPublished(state,r.previousVersionCode), 'internal_baseline_changed');
  await publish({...r,snapshot:digest(state)},api,editId => transport.upload(editId,binary),
    result => isPublished(result,r.versionCode));
}

async function requireSource(r) {
  const run = 'actions/runs/' + r.runId;
  const [info,jobs,artifact,definition] = await Promise.all([
    github(run),github(run + '/attempts/1/jobs'),github('actions/artifacts/' + r.artifactId),
    github('actions/workflows/' + workflow)
  ]);
  verifySource(r,info,jobs,artifact,definition,String(r.runId) === process.env.GITHUB_RUN_ID);
}

// #1560: build the exact request from this run's own signed artifact, so nobody types IDs or hashes.
export function buildRequest(env, artifacts, aabSha256) {
  const track = env.PLAY_TRACK;
  requireThat(track === 'internal' || track === 'alpha','track_input_mismatch');
  const name = 'arcade-poker-production-aab-signed-' + env.MOBILE_VERSION_CODE + '-' + env.SOURCE_SHA;
  const found = (artifacts?.artifacts || []).filter(item => item.name === name && item.expired === false);
  requireThat(found.length === 1 && matches(found[0].digest,/^sha256:[a-f0-9]{64}$/),'signed_artifact_unconfirmed');
  const previous = env.PLAY_PREVIOUS_VERSION_CODE;
  requireThat(matches(previous,/^(0|[1-9][0-9]{0,9})$/),'request_invalid');
  const r = {
    runId: Number(env.GITHUB_RUN_ID), artifactId: found[0].id, artifactDigest: found[0].digest.slice(7), aabSha256,
    sourceSha: env.SOURCE_SHA, previousVersionCode: Number(previous), versionName: env.MOBILE_VERSION_NAME,
    versionCode: Number(env.MOBILE_VERSION_CODE)
  };
  if (track === 'alpha') r.track = 'alpha';
  return parseRequest(r);
}

async function writeRequest() {
  verifyDispatch(process.env);
  const artifacts = await github('actions/runs/' + process.env.GITHUB_RUN_ID + '/artifacts?per_page=100');
  const draft = buildRequest(process.env,artifacts,'0'.repeat(64));
  const dir = join(process.env.RUNNER_TEMP,'play-request');
  const name = bundleName(draft);
  await downloadSignedArchive(draft,dir,name);
  const r = buildRequest(process.env,artifacts,checksum(await readFile(join(dir,name))));
  await appendFile(process.env.GITHUB_OUTPUT,'request=' + JSON.stringify(r) + '\n');
}

function bundleName(r) {
  return `arcade-poker-production-${r.versionName}-${r.versionCode}-${r.sourceSha}-signed.aab`;
}

async function prepareArtifact(r, dir) {
  const name = bundleName(r);
  await downloadSignedArchive(r,dir,name);
  const file = join(dir,name);
  const hash = checksum(await readFile(file));
  verifyReceipt(r,JSON.parse(await readFile(join(dir,'signed-release-receipt.json'),'utf8')),hash);
  const sums = execFileSync('unzip',['-p',join(dir,'artifact.zip'),'SHA256SUMS'],{encoding:'utf8'});
  requireThat(sums.trim() === hash + '  ' + name,'signed_checksum_file_mismatch');
  verifyBundleSignature(file,cert);
  const jar = join(process.env.RUNNER_TEMP,'bundletool-all-1.18.3.jar');
  requireThat(checksum(await readFile(jar)) === 'a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29',
    'bundletool_checksum_mismatch');
  const manifest = execFileSync('java',['-jar',jar,'dump','manifest','--bundle',file],{encoding:'utf8'});
  const config = execFileSync('unzip',['-p',file,'base/assets/public/mobile/config.js'],{encoding:'utf8'});
  const modules = execFileSync('unzip',['-Z1',file],{encoding:'utf8'});
  const pinned = JSON.parse(await readFile(new URL('../../mobile/poker/production-public.json',import.meta.url),'utf8'));
  verifyBilling(r,manifest,config,modules,pinned);
}

async function main(mode) {
  if (mode === 'request') return writeRequest();
  verifyDispatch(process.env);
  const [settings, branches] = await Promise.all([
    github('environments/' + environment),github('environments/' + environment + '/deployment-branch-policies')
  ]);
  requireThat(environmentFailures(settings,branches,owner).length === 0,'environment_protection_invalid');
  const r = parseRequest(JSON.parse(process.env.PLAY_REQUEST));
  const alpha = r.track === 'alpha';
  requireThat(process.env.PLAY_TRACK === (alpha ? 'alpha' : 'internal'),'track_input_mismatch');
  await requireSource(r);
  if (mode === 'preflight') {
    await appendFile(process.env.GITHUB_OUTPUT,'digest=' + digest(r) + '\n');
    await appendFile(process.env.GITHUB_STEP_SUMMARY,'## OWNER approval for Arcade Poker ' + (alpha ? 'ALPHA (closed testing)' : 'Internal') + ' only\n\n' +
      'Request SHA-256 `' + digest(r) + '`\n\n```json\n' + JSON.stringify(r,null,2) + '\n```\n');
    return;
  }
  requireThat(mode === 'prepare' || mode === 'operate','mode_invalid');
  verifyApproval(r,process.env.PREFLIGHT_DIGEST,await github('actions/runs/' + process.env.GITHUB_RUN_ID + '/approvals'));
  const dir = join(process.env.RUNNER_TEMP,'play-production-internal');
  if (mode === 'prepare') return prepareArtifact(r,dir);
  const name = bundleName(r);
  const binary = await readFile(join(dir,name));
  requireThat(checksum(binary) === r.aabSha256,'prepared_aab_mismatch');
  if (alpha) console.log('alpha_authenticating');
  const transport = await publisherTransport(JSON.parse(process.env.PLAY_PRODUCTION_INTERNAL_JSON),credential,packageName);
  if (alpha) {
    // Only fixed stage markers, never provider messages, edit IDs or credentials.
    const state = await publishAlpha(r,transport,binary,stage => console.log('alpha_' + stage));
    await appendFile(process.env.GITHUB_STEP_SUMMARY,'ALPHA ' + state + ' ' + digest(r) + '\n');
    return;
  }
  await publishInternal(r,transport,binary);
  await appendFile(process.env.GITHUB_STEP_SUMMARY,'PRODUCTION_INTERNAL_PUBLISHED ' + digest(r) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error(matches(error?.message,/^[a-z][a-z0-9_]{2,80}$/) ? error.message :
      (process.env.PLAY_TRACK === 'alpha' ? 'alpha_unconfirmed' : 'production_internal_unconfirmed'));
    process.exitCode = 1;
  });
}
