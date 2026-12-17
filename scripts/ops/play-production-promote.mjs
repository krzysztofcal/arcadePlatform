import { appendFile, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { environmentFailures, ownerApproved } from '../www-release-actions.mjs';
import { digest, github, publisherTransport, verifyDispatch } from './play-stage-write.mjs';
import { parseRequest, verifyReceipt, verifySigningRun, verifySource } from './play-production-internal.mjs';

const owner = 'krzysztofcal';
const repo = 'krzysztofcal/arcadePlatform';
const environment = 'google-play-production-promote';
const workflow = repo + '/.github/workflows/' + environment + '.yml@refs/heads/main';
const writer = 'play-console-prod-promote@arcade-hub-stage-1100.iam.gserviceaccount.com';
const restricted = ['DZ','IR','KR','LY','QA','SY','YE'];
const positive = n => Number.isSafeInteger(n) && n > 0;
const matches = (s,re) => typeof s === 'string' && re.test(s);
const hash = /^[a-f0-9]{64}$/;
const sha = /^[a-f0-9]{40}$/;
const fields = (obj,list) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
  digest(Object.keys(obj).sort()) === digest(list.split(' ').sort());
function check(ok,code) {
  if (!ok) throw new Error(code);
}
function timestamp(value) {
  return matches(value,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/) ? Date.parse(value) : NaN;
}

export function preparePromotion(r,e,run,now=Date.now()) {
  check(fields(r,'operation workflowSha evidenceSha evidencePr evidenceDigest versionCode publicCode countries excludedOnEveryTrack notes checkedAt expiresAt access launch1140 cleanOverview exclusive')
    && r.operation === 'promote_full_update' && matches(run,/^[1-9]\d+$/)
    && matches(r.workflowSha,sha) && matches(r.evidenceSha,sha) && positive(r.evidencePr)
    && positive(r.versionCode) && r.versionCode <= 2100000000,'request_invalid');
  check(r.launch1140 === true && r.access === true && positive(r.publicCode),'first_launch_or_access_blocked');
  check(r.publicCode < r.versionCode,'upgrade_required');
  check(r.cleanOverview === true && r.exclusive === true,'publishing_overview_or_freeze_missing');
  check(timestamp(r.checkedAt) <= now && now < timestamp(r.expiresAt) &&
    timestamp(r.expiresAt)-timestamp(r.checkedAt) <= 30*60*1000,'console_check_stale');
  check(Array.isArray(r.countries) && r.countries.length > 0 &&
    r.countries.every((item,i) => matches(item,/^[A-Z]{2}$/) && (!i || item > r.countries[i-1])),
    'countries_invalid');
  check(Array.isArray(r.excludedOnEveryTrack) && digest(r.excludedOnEveryTrack) === digest(restricted),
    'market_exclusions_unconfirmed');
  check(!r.countries.some(code=>restricted.includes(code)),'restricted_market');
  check(fields(r.notes,'pl-PL en-US') && Object.values(r.notes).every(s =>
    typeof s === 'string' && s.trim() && s.length <= 500 && !/[\p{C}`<>]/u.test(s)),'notes_invalid');
  check(fields(e,'build track acceptedBy deviceAcceptedAt receipt') && digest(e) === r.evidenceDigest &&
    e.track === 'internal' && e.acceptedBy === owner && timestamp(e.deviceAcceptedAt) <= timestamp(r.checkedAt),
    'internal_acceptance_missing');
  const build = parseRequest(e.build);
  check(!Object.hasOwn(build,'track') && build.versionCode === r.versionCode &&
    fields(e.receipt,'runId runAttempt sourceSha appId channel versionName versionCode signed unsignedAabSha256 signedAabSha256 uploadCertificateSha256')
    && matches(e.receipt.unsignedAabSha256,hash),'evidence_invalid');
  verifyReceipt(build,e.receipt,build.aabSha256);
  const fingerprint = digest({run,request:r});
  const approval = 'PROMOTE ' + run + ' ' + fingerprint;
  const summary = ['## OWNER · Arcade Poker Production update',
    'Internal VC ' + build.versionCode + ' (' + build.versionName + ') replaces public VC ' + r.publicCode,
    '100% · existing markets only · ' + r.countries.join(', '), 'Countries SHA-256 `' + digest(r.countries) + '`',
    'OWNER device acceptance ' + e.deviceAcceptedAt + ' · Android Release run ' + build.runId,
    'Evidence PR #' + r.evidencePr + ' at `' + r.evidenceSha + '`', 'Source `' + build.sourceSha + '`',
    'Signed AAB `' + build.aabSha256 + '`', 'Main `' + r.workflowSha + '`',
    'PL · `' + r.notes['pl-PL'] + '`', 'EN · `' + r.notes['en-US'] + '`',
    'Confirm Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen remain excluded on every track. ' +
      'Do not appeal without a Korean GRAC rating.',
    'Confirm #1140, access, clean Publishing overview and exclusive window through verification.',
    'Checked ' + r.checkedAt + ' · expires ' + r.expiresAt, 'Exact approval comment', '`' + approval + '`'
  ].join('\n\n');
  return {digest:fingerprint,approval,summary};
}

export function verifyGate(env,r,prepared,{settings,branches,main,approvals},protectedJob) {
  verifyDispatch(env);
  check(env.GITHUB_WORKFLOW_REF === workflow && env.GITHUB_WORKFLOW_SHA === r.workflowSha &&
    env.GITHUB_SHA === r.workflowSha && main.sha === r.workflowSha,'main_or_workflow_changed');
  check(settings.name === environment && positive(settings.id) && branches.total_count === 1 &&
    environmentFailures(settings,branches,owner).length === 0,'environment_invalid');
  if (protectedJob) {
    check(env.PREFLIGHT_DIGEST === prepared.digest && ownerApproved(approvals,environment,owner) &&
      approvals.length === 1 && approvals[0].comment === prepared.approval &&
      approvals[0].environments.length === 1 && approvals[0].environments[0].id === settings.id,
      'exact_owner_approval_missing');
  }
}

// The owner attests to the exact receipt and Internal preflight request while
// the signed artifact is still available. A dispatch cannot supply either.
export async function verifyHistory(r,e,get=github,now=Date.now()) {
  const b = e.build;
  const path = 'actions/runs/' + b.runId;
  const pr = 'pulls/' + r.evidencePr;
  const [run,jobs,definition,approvals,review,history,file,ancestry] = await Promise.all([
    get(path),get(path+'/attempts/1/jobs'),get('actions/workflows/android-release-aab.yml'),
    get(path+'/approvals'),get(pr),get(pr+'/reviews?per_page=100'),
    get('contents/docs/play-release-evidence/'+r.versionCode+'.json?ref='+r.evidenceSha),
    get('compare/'+b.sourceSha+'...'+r.evidenceSha+'?per_page=1')
  ]);
  const signed = Date.parse(jobs.jobs.find(j => j.name === 'sign-aab')?.started_at);
  check(positive(definition.id) && Number.isFinite(signed),'signing_history_missing');
  const archiveDeadline = signed+7*86400000;
  if (now < archiveDeadline) {
    verifySource(b,run,jobs,await get('actions/artifacts/'+b.artifactId),definition);
  } else {
    verifySigningRun(b,run,jobs,definition);
  }
  check(ancestry.status === 'ahead' && run.status === 'completed' && jobs.total_count === jobs.jobs.length &&
    ['play-preflight','play-publish'].every(name => jobs.jobs.filter(j =>
      j.name === name && j.conclusion === 'success').length === 1) &&
    ownerApproved(approvals,'google-play-production-internal',owner),'internal_run_invalid');
  check(review.merged === true && review.base?.ref === 'main' && review.base.repo.full_name === repo &&
    review.merge_commit_sha === r.evidenceSha && matches(review.head?.sha,sha) &&
    file.type === 'file' && file.encoding === 'base64' &&
    digest(JSON.parse(Buffer.from(file.content,'base64').toString())) === r.evidenceDigest,
    'evidence_revision_invalid');
  const accepted = timestamp(e.deviceAcceptedAt);
  const reviews = history.filter(item => item.user?.login === owner && item.commit_id === review.head.sha);
  const last = reviews.at(-1);
  check(history.length < 100 && last?.state === 'APPROVED' && last.body === 'ACCEPT INTERNAL '+r.evidenceDigest &&
    Date.parse(run.updated_at) <= accepted && accepted <= Date.parse(last.submitted_at) &&
    Date.parse(last.submitted_at) <= Date.parse(review.merged_at) &&
    Date.parse(review.merged_at) < archiveDeadline,'owner_acceptance_unverified');
}

async function gate(env,protectedJob) {
  verifyDispatch(env);
  const r = JSON.parse(env.PLAY_REQUEST);
  check(JSON.stringify(r) === env.PLAY_REQUEST && positive(r?.versionCode),'compact_json_required');
  const raw = await readFile('docs/play-release-evidence/'+r.versionCode+'.json','utf8')
    .catch(()=>{throw new Error('reviewed_evidence_missing');});
  const e = JSON.parse(raw);
  const prepared = preparePromotion(r,e,env.GITHUB_RUN_ID);
  await verifyHistory(r,e);
  const path = 'environments/'+environment;
  const [settings,branches,approvals] = await Promise.all([
    github(path),github(path+'/deployment-branch-policies'),
    protectedJob && github('actions/runs/'+env.GITHUB_RUN_ID+'/approvals')
  ]);
  const main = await github('commits/main');
  verifyGate(env,r,prepared,{settings,branches,main,approvals},protectedJob);
  preparePromotion(r,e,env.GITHUB_RUN_ID);
  return {r,e,prepared};
}

const lifecycle = 'RELEASE_LIFECYCLE_STATE_';
function releases(data,track) {
  check(fields(data,'releases') && Array.isArray(data.releases) && data.releases.every(row =>
    row?.track === track && Object.keys(row).every(key =>
      ['track','releaseName','releaseLifecycleState','activeArtifacts'].includes(key)) &&
    Array.isArray(row.activeArtifacts) && row.activeArtifacts.length === 1 &&
    fields(row.activeArtifacts[0],'versionCode') && positive(row.activeArtifacts[0]?.versionCode) && typeof row.releaseLifecycleState === 'string'),
    'unexpected_release_state');
  return data.releases;
}
const codeOf = row => row.activeArtifacts[0].versionCode;
const published = row => row.releaseLifecycleState === lifecycle+'PUBLISHED';

export function classifyPublication(data,r,confirmation,now=Date.now()) {
  const rows = releases(data,'production');
  const target = rows.filter(row => codeOf(row) === r.versionCode);
  if (!target.length && rows.length === 1 && published(rows[0]) && codeOf(rows[0]) > r.versionCode)
    return 'superseded';
  if (target.length !== 1 || !(rows.length === 1 || (rows.length === 2 && !published(target[0]) &&
    rows.some(row => codeOf(row) === r.publicCode && published(row))))) return 'ambiguous';
  switch (target[0].releaseLifecycleState) {
    case lifecycle+'IN_REVIEW': return 'in_review';
    case lifecycle+'NOT_APPROVED': return 'rejected';
    case lifecycle+'APPROVED_NOT_PUBLISHED': return 'awaiting_owner_publish';
    case lifecycle+'PUBLISHED': {
      // Play also calls partial and halted releases published. Only the owner
      // can supply the missing Console evidence during manual reconciliation.
      const checked = timestamp(confirmation?.checkedAt);
      if (confirmation?.owner !== owner || confirmation?.versionCode !== r.versionCode ||
        !(checked > timestamp(r.checkedAt) && checked <= now && now-checked < 1800000))
        return 'published_needs_console';
      if (confirmation.status === 'halted') return 'halted';
      if (confirmation.status === 'completed' && confirmation.percent === 100 &&
        confirmation.countriesDigest === digest(r.countries)) return 'serving';
      return 'published_needs_console';
    }
    default: return 'ambiguous';
  }
}

function verifyTrack(data,track,code,notes) {
  check(fields(data,'track releases') && data.track === track &&
    Array.isArray(data.releases) && data.releases.length === 1,'unexpected_track');
  const row = data.releases[0];
  check(row?.status === 'completed' && Array.isArray(row.versionCodes) && row.versionCodes.length === 1 &&
    row.versionCodes[0] === String(code) && (!Object.hasOwn(row,'inAppUpdatePriority') || row.inAppUpdatePriority === 0)
    && Object.keys(row).every(key => ['name','versionCodes','status','releaseNotes','inAppUpdatePriority'].includes(key)),
    'track_baseline_changed');
  if (notes) check(Array.isArray(row.releaseNotes) && row.releaseNotes.length === 2 &&
    notes.every(expected => row.releaseNotes.some(note => digest(note) === digest(expected))),'release_notes_changed');
}

function verifyMarkets(data,r) {
  check(Array.isArray(data?.countries) && !data.countries.some(item=>restricted.includes(item?.countryCode)),
    'restricted_market_or_coverage_unknown');
  check(data.countries.every(item =>
    fields(item,'countryCode') && matches(item.countryCode,/^[A-Z]{2}$/)) &&
    digest(data.countries.map(item=>item.countryCode).sort()) === digest(r.countries) &&
    Object.keys(data).every(key => key === 'countries' ||
      (['syncWithProduction','restOfWorld'].includes(key) && data[key] === false)),'countries_changed');
}

// Restrict the shared HTTP client independently of the promotion sequence.
// Never hand its binary upload capability to this workflow.
function promotionApi(send) {
  return (method,path,body) => {
    check((method === 'GET' && (/^\/tracks\/(internal|production)\/releases$/.test(path) ||
      /^\/edits\/\d{1,40}\/(bundles|tracks\/(internal|production)|countryAvailability\/production)$/.test(path))) ||
      (method === 'POST' && (path === '/edits' ||
        /^\/edits\/\d{1,40}:(validate|commit\?changesInReviewBehavior=ERROR_IF_IN_REVIEW)$/.test(path))) ||
      (method === 'PUT' && /^\/edits\/\d{1,40}\/tracks\/production$/.test(path) && body?.track === 'production'),
      'promotion_endpoint_invalid');
    return send(method,path,body);
  };
}

function validEdit(edit,id) {
  return edit?.id === id && (fields(edit,'id') ||
    (fields(edit,'id expiryTimeSeconds') && matches(edit.expiryTimeSeconds,/^[1-9]\d*$/)));
}

const wait = () => new Promise(resolve=>setTimeout(resolve,5000));
export async function promoteExistingBundle(r,e,send,recheck,pause=wait) {
  const api = promotionApi(send);
  const read = path => api('GET',path);
  const production = '/tracks/production/releases';
  async function live() {
    const snapshots = [];
    for (const [track,code] of [['internal',r.versionCode],['production',r.publicCode]]) {
      const data = await read('/tracks/'+track+'/releases');
      const rows = releases(data,track);
      check(rows.length === 1 && published(rows[0]) && codeOf(rows[0]) === code,'live_'+track+'_changed');
      snapshots.push(data);
    }
    return digest(snapshots);
  }
  const baseline = await live();
  await recheck();
  const edit = await api('POST','/edits',{});
  check(matches(edit?.id,/^[0-9]{1,40}$/) && validEdit(edit,edit.id),'edit_id_invalid');
  const path = '/edits/'+edit.id;
  const target = path+'/tracks/production';
  const notes = Object.entries(r.notes).map(([language,text])=>({language,text}));
  async function snapshot(staged) {
    const inventory = await read(path+'/bundles');
    check(fields(inventory,'bundles'),'bundle_inventory_invalid');
    const {bundles} = inventory;
    check(Array.isArray(bundles) && bundles.every(item=>positive(item?.versionCode)) &&
      bundles.filter(item=>item.versionCode === r.versionCode).length === 1 &&
      bundles.find(item=>item.versionCode === r.versionCode).sha256 === e.build.aabSha256,'bundle_mismatch');
    verifyMarkets(await read(path+'/countryAvailability/production'),r);
    verifyTrack(await read(path+'/tracks/internal'),'internal',r.versionCode);
    verifyTrack(await read(target),'production',staged?r.versionCode:r.publicCode,staged && notes);
  }
  await snapshot(false);
  const release = {versionCodes:[String(r.versionCode)],status:'completed',releaseNotes:notes};
  verifyTrack(await api('PUT',target,{track:'production',releases:[release]}),'production',r.versionCode,notes);
  check(validEdit(await api('POST',path+':validate'),edit.id),'validation_failed');
  await snapshot(true);
  check(await live() === baseline,'live_state_changed');
  await recheck();
  let result = 'ambiguous';
  try {
    const receipt = await api('POST',path+':commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW');
    if (validEdit(receipt,edit.id)) result = 'submitted';
  } catch (error) {
    if ([400,403,409].includes(error.status)) result = 'uncommitted';
  }
  for (let attempt=0;attempt<3;attempt++) {
    if (attempt) await pause();
    try {
      const data = await read(production);
      const state = classifyPublication(data,r);
      if (state !== 'ambiguous') return result === 'uncommitted' ? 'ambiguous' : state;
      const rows = releases(data,'production');
      if (rows.length !== 1 || !published(rows[0]) || codeOf(rows[0]) !== r.publicCode) return 'ambiguous';
    } catch { return 'ambiguous'; }
  }
  return result;
}

async function main(mode,env) {
  check(['review','approved','submit'].includes(mode),'mode_invalid');
  const {r,e,prepared} = await gate(env,mode !== 'review');
  if (mode === 'review') {
    await appendFile(env.GITHUB_STEP_SUMMARY,prepared.summary+'\n');
    return appendFile(env.GITHUB_OUTPUT,'digest='+prepared.digest+'\n');
  }
  if (mode === 'approved') return;
  const {api} = await publisherTransport(JSON.parse(env.PLAY_PROMOTE_JSON),writer,e.receipt.appId);
  let phase = 'blocked';
  const send = (method,path,body) => {
    if (path === '/edits') phase = 'uncommitted';
    if (path.includes(':commit')) phase = 'ambiguous';
    return api(method,path,body);
  };
  let state;
  try {
    state = await promoteExistingBundle(r,e,send,()=>gate(env,true));
  } catch (error) {
    await appendFile(env.GITHUB_STEP_SUMMARY,'Production '+phase+' · Stop and reconcile before any fresh request.\n');
    throw error;
  }
  await appendFile(env.GITHUB_STEP_SUMMARY,'Production VC '+r.versionCode+' · '+state+
    ' · Check Publishing overview and rollout on device. Do not retry.\n');
  if (!['submitted','in_review','awaiting_owner_publish','published_needs_console'].includes(state))
    process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2],process.env).catch(error=>{
    console.error(matches(error?.message,/^[a-z][a-z0-9_]{2,80}$/) ? error.message : 'promotion_blocked');
    process.exitCode = 1;
  });
}
