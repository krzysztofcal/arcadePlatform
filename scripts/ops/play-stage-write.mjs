import { readFileSync } from 'node:fs';
import { createHash, sign } from 'node:crypto';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { environmentFailures, ownerApproved } from '../www-release-actions.mjs';

const repo = 'krzysztofcal/arcadePlatform';
const stage = 'pl.kcswh.arcadepoker.stage';
const policy = JSON.parse(readFileSync(new URL('./play-catalog.json',import.meta.url),'utf8'));
const skus = ['supporter_bronze','supporter_silver','supporter_gold'];
const excluded = new Set(['DZ','IR','KR','LY','QA','SY','YE']);
const environment = 'google-play-stage-write';
const owner = 'krzysztofcal';
const root = 'https://androidpublisher.googleapis.com';
const versionPattern = /^[0-9]{4}\/(0[1-9]|1[0-2])$/;
const releasePath = '/tracks/internal/releases';
const sha256 = /^[a-f0-9]{64}$/;
function requireThat(ok, code) { if (!ok) throw new Error(code); }
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  return value;
}
export function digest(value) {
  return createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
}
function shape(value, fields) {
  const expected = fields.split(' ');
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === expected.length && expected.every(key=>Object.hasOwn(value,key));
}
function matches(value, regex) { return typeof value === 'string' && regex.test(value); }
function positive(n) { return Number.isSafeInteger(n) && n > 0; }
function money(value) {
  return value && Object.keys(value).every(key=>['currencyCode','units','nanos'].includes(key)) &&
    matches(value.currencyCode,/^[A-Z]{3}$/) && matches(Object.hasOwn(value,'units') ? value.units : '0', /^(0|[1-9][0-9]{0,5})$/) &&
    Number.isInteger(Object.hasOwn(value,'nanos') ? value.nanos : 0) && (value.nanos ?? 0) >= 0 && (value.nanos ?? 0) < 1e9 &&
    ((value.units ?? '0') !== '0' || (value.nanos ?? 0) > 0);
}
function normalizedPrice(value) {
  return {currencyCode:value.currencyCode,units:value.units ?? '0',nanos:value.nanos ?? 0};
}
function normalizedCatalog(product) {
  const copy = structuredClone(product);
  for (const option of copy.purchaseOptions ?? []) {
    for (const config of option.regionalPricingAndAvailabilityConfigs ?? []) {
      requireThat(money(config.price), 'readback_money_invalid');
      config.price = normalizedPrice(config.price);
    }
  }
  return copy;
}
function referencePrice(sku, price) {
  const {currencyCode,units,nanos} = normalizedPrice(price);
  return currencyCode === 'PLN' && units + '.' + String(nanos).padStart(9,'0') === policy.products[sku].grossPLN + '0000000';
}

export function parseInput(text) {
  // JSON.parse silently accepts repeated keys. Each syntactic key must survive parsing.
  const value = JSON.parse(text);
  const keys = input => Array.from(input.matchAll(/"(?:[^"\\]|\\.)*"\s*:?/g)).filter(m=>m[0].endsWith(':')).length;
  requireThat(keys(text) === keys(JSON.stringify(value)), 'duplicate_key');
  return parseRequest(value);
}
export function parseRequest(r) {
  const format = {
    diagnose: 'operation',
    create: 'operation sku title description region price regionsVersion',
    price: 'operation sku region from to snapshot',
    activate: 'operation sku snapshot',
    publish: 'operation runId artifactId artifactDigest aabSha256 versionCode snapshot'
  };
  requireThat(r && typeof r.operation === 'string' && Object.hasOwn(format,r.operation) && shape(r,format[r.operation]), 'request_invalid');
  if (r.operation === 'diagnose') return r;
  if (r.operation === 'publish') {
    requireThat(positive(r.runId) && positive(r.artifactId) && positive(r.versionCode) &&
      r.versionCode <= 2100000000 && [r.artifactDigest,r.aabSha256,r.snapshot].every(x=>matches(x,sha256)), 'publish_request_invalid');
  } else {
    requireThat(policy.stage.package === stage && skus.includes(r.sku), 'sku_invalid');
    if (r.operation === 'create') {
      requireThat(matches(r.title,/^[^\p{C}]{1,55}$/u) && matches(r.description,/^[^\p{C}]{1,200}$/u) &&
        r.title.trim() && r.description.trim() && r.region === 'PL' && money(r.price) &&
        referencePrice(r.sku,r.price) && matches(r.regionsVersion,versionPattern), 'draft_invalid');
    } else {
      requireThat(matches(r.snapshot,sha256), 'snapshot_invalid');
      if (r.operation === 'price') requireThat(matches(r.region,/^[A-Z]{2}$/) && !excluded.has(r.region) &&
        money(r.from) && money(r.to) && (r.region !== 'PL' || referencePrice(r.sku,r.to)) &&
        r.from.currencyCode === r.to.currencyCode && digest(normalizedPrice(r.from)) !== digest(normalizedPrice(r.to)), 'price_invalid');
    }
  }
  return r;
}

function checkProduct(product, sku) {
  requireThat(product.packageName === stage && product.productId === sku && Array.isArray(product.purchaseOptions), 'product_identity_changed');
}
async function confirmSibling(api, sku) {
  for (const peer of skus) {
    if (peer === sku) continue;
    try {
      checkProduct(await api('GET','/oneTimeProducts/'+peer),peer);
      return;
    } catch (error) {
      if (error.status !== 404 || error.providerStatus !== 'NOT_FOUND') throw error;
    }
  }
  throw new Error('all_products_missing');
}
async function regionVersion(api, price) {
  const result = await api('POST','/pricing:convertRegionPrices',{price});
  requireThat(shape(result.regionVersion,'version') && matches(result.regionVersion.version,versionPattern), 'regions_version_unconfirmed');
  return result.regionVersion;
}
export async function diagnosePrice(api) {
  const calls = [
    ['product_read', () => api('GET','/oneTimeProducts/supporter_bronze')],
    ['convert_region_prices', () => regionVersion(api,{currencyCode:'PLN',units:'4',nanos:990000000})]
  ];
  const results = {};
  for (const [phase,run] of calls) {
    try {
      const result = await run();
      if (phase === 'convert_region_prices') results.regionsVersion = result.version;
      results[phase] = 'ok';
    } catch (error) {
      results[phase] = Number.isInteger(error?.status) ? 'http_' + error.status : 'unconfirmed';
    }
  }
  return results;
}
export async function writeThenRead(write, read, accepted) {
  let writeFailure;
  try { await write(); } catch (error) {
    const code = Number.isInteger(error?.status) && error.status >= 400 && error.status <= 599
      ? 'mutation_http_' + error.status
      : 'mutation_unconfirmed';
    writeFailure = Object.assign(new Error(code),{google:error?.google});
  }
  let result;
  try { result = await read(); } catch {
    const code = writeFailure ? writeFailure.message + '_readback_unconfirmed' : 'mutation_readback_unconfirmed';
    throw Object.assign(new Error(code),{google:writeFailure?.google});
  }
  if (!accepted(result)) throw writeFailure ?? new Error('mutation_readback_mismatch');
  return result;
}
export async function catalog(r,api) {
  parseRequest(r);
  requireThat(['create','price','activate'].includes(r.operation),'unsupported_catalog_operation');
  const path = '/oneTimeProducts/' + r.sku;
  const read = async () => {
    const product = await api('GET',path);
    requireThat(product && typeof product === 'object','product_read_unconfirmed');
    return product;
  };
  const initial = await read().catch(error => {
    if (r.operation === 'create' && error.status === 404 && error.providerStatus === 'NOT_FOUND') return null;
    throw error;
  });
  const activation = r.operation === 'activate';
  let expected;
  let request;
  let version;
  if (r.operation === 'create') {
    requireThat(initial === null,'product_already_exists');
    // A package-level 404 alone cannot prove that a single SKU is missing.
    await confirmSibling(api,r.sku);
    const config = {regionCode:r.region,availability:'AVAILABLE',price:r.price};
    expected = {packageName:stage,productId:r.sku,listings:[{languageCode:'pl-PL',title:r.title,description:r.description}],
      purchaseOptions:[{purchaseOptionId:'buy',buyOption:{},regionalPricingAndAvailabilityConfigs:[config]}]};
    version = await regionVersion(api,r.price);
    requireThat(version.version === r.regionsVersion,'regions_version_changed');
    request = structuredClone(expected);
    expected.regionsVersion = version;
    expected.purchaseOptions[0].state = 'DRAFT';
  } else {
    checkProduct(initial,r.sku);
    requireThat(digest(initial) === r.snapshot,'snapshot_changed');
    expected = structuredClone(initial);
    const [option] = expected.purchaseOptions;
    requireThat(expected.purchaseOptions.length === 1 &&
      shape(option,'purchaseOptionId buyOption state regionalPricingAndAvailabilityConfigs') &&
      option.purchaseOptionId === 'buy' && ['ACTIVE','DRAFT','INACTIVE'].includes(option.state) &&
      option.buyOption && typeof option.buyOption === 'object' && !Array.isArray(option.buyOption) &&
      Object.entries(option.buyOption).every(([key,v])=>['legacyCompatible','multiQuantityEnabled'].includes(key) && typeof v === 'boolean'),
    'buy_option_unconfirmed');
    const configs = option.regionalPricingAndAvailabilityConfigs;
    requireThat(Array.isArray(configs) && new Set(configs.map(x=>x.regionCode)).size === configs.length &&
      configs.every(x=>shape(x,'regionCode availability price') && matches(x.regionCode,/^[A-Z]{2}$/) && money(x.price) &&
        ['AVAILABLE','NO_LONGER_AVAILABLE'].includes(x.availability) &&
        (!activation || !excluded.has(x.regionCode) || x.availability === 'NO_LONGER_AVAILABLE')), 'region_unconfirmed');
    requireThat(shape(initial.regionsVersion,'version') && matches(initial.regionsVersion.version,versionPattern), 'regions_version_unconfirmed');
    requireThat(Array.isArray(initial.listings) && initial.listings.some(x=>x.languageCode === 'pl-PL') &&
      new Set(initial.listings.map(x=>x.languageCode)).size === initial.listings.length &&
      initial.listings.every(x=>shape(x,'languageCode title description') && x.title?.trim() && x.description?.trim()),
    'product_listings_unconfirmed');
    if (activation) {
      requireThat(option.state === 'DRAFT','buy_option_not_draft');
      option.state = 'ACTIVE';
    } else {
      const regions = option.regionalPricingAndAvailabilityConfigs.filter(region => region.regionCode === r.region);
      requireThat(regions.length === 1 && money(regions[0].price) && digest(normalizedPrice(regions[0].price)) === digest(normalizedPrice(r.from)),'previous_price_changed');
      regions[0].price = r.to;
      version = initial.regionsVersion;
      request = {packageName:stage,productId:r.sku,listings:initial.listings,
        purchaseOptions:expected.purchaseOptions.map(({ state, ...writable }) => writable)};
    }
  }
  const polish = expected.purchaseOptions[0].regionalPricingAndAvailabilityConfigs.find(x=>x.regionCode === 'PL');
  requireThat(polish?.availability === 'AVAILABLE' && referencePrice(r.sku,polish.price),'polish_reference_required');
  // Recheck the approved state directly before the mutation.
  let current;
  try { current = await read(); } catch (error) {
    if (r.operation !== 'create' || error.status !== 404 || error.providerStatus !== 'NOT_FOUND') throw error;
    current = null;
  }
  requireThat(r.operation === 'create' ? current === null : digest(current) === r.snapshot,'snapshot_changed');
  await writeThenRead(
    () => activation ? api('POST',path + '/purchaseOptions:batchUpdateStates',{
      requests:[{activatePurchaseOptionRequest:{packageName:stage,productId:r.sku,purchaseOptionId:'buy'}}]
    }) : api('POST','/oneTimeProducts:batchUpdate',{requests:[{oneTimeProduct:request,
      updateMask:r.operation === 'create' ? 'listings,purchaseOptions' : 'purchaseOptions',
      regionsVersion:version,allowMissing:r.operation === 'create'}]}),
    read,
    result => digest(normalizedCatalog(result)) === digest(normalizedCatalog(expected))
  );
}
export function verifyRelease(state,r) {
  requireThat(digest(state) === r.snapshot,'snapshot_changed');
  const releases = state.releases ?? [];
  requireThat(Array.isArray(releases) && releases.length <= 1 && releases.every(release =>
    release.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_PUBLISHED' &&
    release.activeArtifacts?.length === 1 &&
    positive(release.activeArtifacts[0].versionCode) &&
    release.activeArtifacts[0].versionCode < r.versionCode),'internal_track_unconfirmed');
}
export async function publish(r,api,upload,accepted = data =>
  data.releases?.some(release =>
    release.releaseLifecycleState !== 'RELEASE_LIFECYCLE_STATE_UNSPECIFIED' &&
    release.activeArtifacts?.some(item => item.versionCode === r.versionCode))) {
  verifyRelease(await api('GET',releasePath),r);
  const edit = await api('POST','/edits',{});
  requireThat(matches(edit.id,/^[0-9]{1,40}$/),'edit_id_invalid');
  const path = '/edits/' + edit.id;
  const bundle = await upload(edit.id);
  requireThat(bundle.versionCode === r.versionCode,'uploaded_version_mismatch');
  await api('PUT',path + '/tracks/internal',{track:'internal',releases:[{versionCodes:[String(r.versionCode)],status:'completed'}]});
  await api('POST',path + ':validate');
  verifyRelease(await api('GET',releasePath),r);
  await writeThenRead(() => api('POST',path + ':commit'), () => api('GET',releasePath), accepted);
}

const githubHeaders = () => ({Authorization:'Bearer ' + process.env.GH_TOKEN,Accept:'application/vnd.github+json'});
export async function github(path) {
  const response = await fetch('https://api.github.com/repos/' + repo + '/' + path,{
    headers:githubHeaders(),redirect:'error',signal:AbortSignal.timeout(15000)
  });
  requireThat(response.ok,'github_http_' + response.status);
  return response.json();
}
export function googleErrorDetails(error) {
  const values = Array.isArray(error?.details) ? error.details : [];
  const info = values.find(detail => detail?.['@type'] === 'type.googleapis.com/google.rpc.ErrorInfo');
  const bad = values.find(detail => detail?.['@type'] === 'type.googleapis.com/google.rpc.BadRequest');
  const legacy = Array.isArray(error?.errors) ? error.errors : [];
  const violations = Array.isArray(bad?.fieldViolations) ? bad.fieldViolations : [];
  const safeReason = value => matches(value,/^[A-Za-z][A-Za-z0-9_]{0,62}$/);
  const fields = [...violations.slice(0,8).map(item=>item?.field),
    ...legacy.slice(0,8).filter(item=>item?.locationType === 'parameter').map(item=>item.location)]
    .filter(field => matches(field,/^[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*|\[[0-9]{1,4}\])*$/) &&
      field.length <= 120 && /^(requests|oneTimeProduct|listings|purchaseOptions|regionsVersion|updateMask|allowMissing|latencyTolerance|packageName|productId)(?:[.\[]|$)/.test(field));
  return {
    ...(matches(error?.status,/^[A-Z][A-Z_]{1,39}$/) && {status:error.status}),
    ...(safeReason(info?.reason) && {reason:info.reason}),
    ...(safeReason(legacy[0]?.reason) && {legacyReason:legacy[0].reason}),
    ...(fields.length && {fields:[...new Set(fields)].slice(0,8)})
  };
}
async function responseJson(response,phase) {
  if (response.ok) return response.json();
  const body = await response.json().catch(()=>null);
  const google = googleErrorDetails(body?.error);
  throw Object.assign(new Error(phase + '_http_' + response.status),{status:response.status,providerStatus:google.status,google});
}
export async function publisher(credentials,writer) {
  const expected = (writer ? 'play-console-stage-writer' : 'play-console-stage-mcp') +
    '@arcade-hub-stage-1100.iam.gserviceaccount.com';
  return publisherTransport(credentials,expected,stage);
}

export async function publisherTransport(credentials,expected,packageName) {
  const app = '/androidpublisher/v3/applications/' + packageName;
  requireThat(credentials?.type === 'service_account' && credentials.project_id === 'arcade-hub-stage-1100' &&
    credentials.client_email === expected,'publisher_identity_invalid');
  const endpoint = 'https://oauth2.googleapis.com/token';
  const base64 = value=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const iat = Math.floor(Date.now()/1000);
  const jwt = base64({alg:'RS256',typ:'JWT'}) + '.' + base64({
    iss:expected,aud:endpoint,scope:'https://www.googleapis.com/auth/androidpublisher',iat,exp:iat+300
  });
  const result = await responseJson(await fetch(endpoint,{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
    body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion:jwt+'.'+sign('RSA-SHA256',Buffer.from(jwt),credentials.private_key).toString('base64url')})
  }),'oauth');
  requireThat(matches(result.access_token,/^[\x21-\x7e]{1,4096}$/) &&
    String(result.token_type).toLowerCase() === 'bearer','oauth_response_invalid');
  const headers = {Authorization:'Bearer '+result.access_token};
  return {
    api:async (method,path,body)=>{
      const response = await fetch(root+app+path,{
        method,headers:{...headers,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(30000),
        body:body === undefined ? undefined : JSON.stringify(body)
      });
      if (method === 'DELETE' && /^\/edits\/[0-9]+$/.test(path) && response.ok) return;
      return responseJson(response,'publisher');
    },
    uploadScreenshot:async (editId,slot,binary)=>{
      requireThat(packageName === 'pl.kcswh.arcadepoker' &&
        expected === 'play-console-prod-screenshots@arcade-hub-stage-1100.iam.gserviceaccount.com' &&
        matches(editId,/^[0-9]{1,40}$/) &&
        matches(slot,/^(en-US|pl-PL)\/(phoneScreenshots|sevenInchScreenshots|tenInchScreenshots)$/),'image_endpoint_invalid');
      return responseJson(await fetch(root+'/upload'+app+'/edits/'+editId+'/listings/'+slot+'?uploadType=media',{
        method:'POST',headers:{...headers,'Content-Type':'image/png'},body:binary,
        redirect:'error',signal:AbortSignal.timeout(60000)
      }),'screenshot');
    },
    upload:async (editId,binary)=>responseJson(await fetch(root+'/upload'+app+'/edits/'+editId+'/bundles?uploadType=media',{
      method:'POST',headers:{...headers,'Content-Type':'application/octet-stream'},body:binary,
      redirect:'error',signal:AbortSignal.timeout(180000)
    }),'bundle')
  };
}

const stageCert = '2D:A0:0A:C8:DE:34:23:D8:1F:69:03:1B:75:73:BE:99:87:0E:3B:E6:2D:DA:D3:FD:02:C5:EC:54:B8:5B:98:15';
export function verifyArtifactMetadata(r,run,jobs,artifact,workflow) {
  requireThat(run.id === r.runId && run.workflow_id === workflow.id && workflow.path === '.github/workflows/android-poc.yml' &&
    run.event === 'workflow_dispatch' && run.head_branch === 'main' && run.head_repository?.full_name === repo &&
    run.run_attempt === 1 && run.conclusion === 'success' &&
    jobs.jobs?.filter(job=>job.name === 'sign-stage-aab' && job.conclusion === 'success').length === 1,
  'signing_run_unconfirmed');
  requireThat(artifact.id === r.artifactId && artifact.expired === false &&
    artifact.workflow_run?.id === r.runId && artifact.digest === 'sha256:'+r.artifactDigest &&
    matches(artifact.name,new RegExp('^arcade-poker-stage-aab-signed-'+r.versionCode+'-[a-f0-9]{40}$')),
  'signed_artifact_unconfirmed');
}

export async function downloadSignedArchive(r,dir,bundleName) {
  const archive = execFileSync('gh',['api','repos/'+repo+'/actions/artifacts/'+r.artifactId+'/zip'],
    {maxBuffer:128*1024*1024,stdio:'pipe'});
  requireThat(createHash('sha256').update(archive).digest('hex') === r.artifactDigest,'downloaded_artifact_digest_mismatch');
  await mkdir(dir);
  const zip = join(dir,'artifact.zip');
  await writeFile(zip,archive,{flag:'wx'});
  const entries = execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n').sort().join(',');
  requireThat(entries === ['SHA256SUMS', bundleName, 'signed-release-receipt.json'].sort().join(','),'signed_archive_invalid');
  for (const name of [bundleName,'signed-release-receipt.json']) {
    await writeFile(join(dir,name),execFileSync('unzip',['-p',zip,name],{maxBuffer:128*1024*1024}),{flag:'wx'});
  }
}

export function verifyBundleSignature(file,uploadCert) {
  const javaEnv = {...process.env, LANG:'C', LC_ALL:'C'};
  const sig = execFileSync('jarsigner',['-verify','-verbose',file],{encoding:'utf8',env:javaEnv,maxBuffer:10e6});
  requireThat(sig.includes('jar verified') && !/unsigned entries|jar is unsigned/i.test(sig),'signed_bundle_invalid');
  const cert = execFileSync('keytool',['-printcert','-jarfile',file],{encoding:'utf8',env:javaEnv});
  requireThat((cert.match(/^Signer #/gm) ?? []).length === 1 &&
    cert.match(/SHA256:\s+([A-F0-9:]{95})/)?.[1] === uploadCert,'signed_bundle_certificate_mismatch');
  return javaEnv;
}

async function signedArtifact(r,download) {
  const [run,jobs,artifact,workflow] = await Promise.all([
    github('actions/runs/'+r.runId),github('actions/runs/'+r.runId+'/attempts/1/jobs'),
    github('actions/artifacts/'+r.artifactId),github('actions/workflows/android-poc.yml')
  ]);
  verifyArtifactMetadata(r,run,jobs,artifact,workflow);
  if (!download) return;
  const dir = join(process.env.RUNNER_TEMP,'play-stage-aab');
  await downloadSignedArchive(r,dir,'arcade-poker-stage.aab');
  const file = join(dir,'arcade-poker-stage.aab');
  const binary = await readFile(file);
  const receipt = JSON.parse(await readFile(join(dir,'signed-release-receipt.json'),'utf8'));
  requireThat(createHash('sha256').update(binary).digest('hex') === r.aabSha256 &&
    receipt.signedAabSha256 === r.aabSha256 && receipt.signed === true &&
    receipt.runId === r.runId && receipt.runAttempt === 1 && receipt.appId === stage && receipt.channel === 'stage' &&
    Number(receipt.versionCode) === r.versionCode && receipt.uploadCertificateSha256 === stageCert &&
    artifact.name === 'arcade-poker-stage-aab-signed-'+r.versionCode+'-'+receipt.sha &&
    matches(receipt.sha,/^[a-f0-9]{40}$/) && matches(receipt.versionName,/^[0-9]+\.[0-9]+\.[0-9]+$/) &&
    positive(receipt.prNumber) && typeof receipt.stageBilling === 'boolean','signed_receipt_mismatch');
  const javaEnv = verifyBundleSignature(file,stageCert);
  // Caller exposes the Publisher credential only in a subsequent process.
  const unsignedReceipt = join(dir,'build-receipt.json');
  await writeFile(unsignedReceipt,JSON.stringify(receipt),{flag:'wx'});
  execFileSync('bash',['mobile/poker/verify-stage-aab.sh',file],{
    env:{...javaEnv,MOBILE_STAGE_AAB:'1',PR_NUMBER:String(receipt.prNumber),SOURCE_SHA:receipt.sha,
      MOBILE_VERSION_NAME:receipt.versionName,MOBILE_VERSION_CODE:String(r.versionCode),
      MOBILE_STAGE_BILLING:receipt.stageBilling ? '1' : '0'},stdio:'pipe'
  });
}
export function verifyDispatch(env) {
  requireThat(env.GITHUB_REPOSITORY === repo && env.GITHUB_REF === 'refs/heads/main' &&
    env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_RUN_ATTEMPT === '1' &&
    env.GITHUB_ACTOR === 'arcade-code-agent[bot]' && env.GITHUB_TRIGGERING_ACTOR === env.GITHUB_ACTOR &&
    matches(env.GITHUB_RUN_ID,/^[1-9][0-9]+$/),'dispatch_invalid');
}
export function verifyApproval(mode,requestDigest,preflightDigest,reviews) {
  requireThat(['prepare','operate'].includes(mode) && preflightDigest === requestDigest &&
    ownerApproved(reviews,environment,owner),'owner_approval_missing');
}
async function gate() {
  verifyDispatch(process.env);
  const [settings,branches] = await Promise.all([
    github('environments/'+environment),github('environments/'+environment+'/deployment-branch-policies')
  ]);
  requireThat(environmentFailures(settings,branches,owner).length === 0,'environment_protection_invalid');
}
async function main(mode) {
  if (mode === 'snapshot') {
    // Local read-only helper uses the existing MCP identity, never the writer.
    const path = process.argv[3];
    requireThat(path === releasePath || matches(path,/^\/oneTimeProducts\/supporter_[a-z0-9_]{1,48}$/),'snapshot_scope_invalid');
    const config = JSON.parse(await readFile('/home/copilot/.config/arcadeplatform/google-play-stage-mcp.json','utf8'));
    const {api} = await publisher(config,false);
    const data = await api('GET',path);
    const display = path === releasePath ? data : {sku:data.productId,options:data.purchaseOptions.map(option=>({
      id:option.purchaseOptionId,state:option.state,pl:option.regionalPricingAndAvailabilityConfigs.find(region=>region.regionCode==='PL')
    }))};
    console.log(JSON.stringify({snapshot:digest(data),...display}));
    return;
  }
  await gate();
  const request = parseInput(process.env.PLAY_REQUEST);
  const hash = digest(request);
  if (mode === 'preflight') {
    if (request.operation === 'publish') await signedArtifact(request,false);
    await appendFile(process.env.GITHUB_OUTPUT,'digest='+hash+'\n');
    await appendFile(process.env.GITHUB_STEP_SUMMARY,'## OWNER approval for Arcade Poker Stage\n\n' +
      'Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. ' +
      'Do not appeal without a Korean GRAC rating.\n\n' +
      'SHA-256 `'+hash+'`\n\n```json\n'+JSON.stringify(request,null,2)+'\n```\n');
    return;
  }
  verifyApproval(mode,hash,process.env.PREFLIGHT_DIGEST,
    await github('actions/runs/'+process.env.GITHUB_RUN_ID+'/approvals'));
  if (mode === 'prepare') {
    if (request.operation === 'publish') await signedArtifact(request,true);
    return;
  }
  const {api,upload} = await publisher(JSON.parse(process.env.PLAY_STAGE_WRITER_JSON),true);
  if (request.operation === 'diagnose') {
    const results = await diagnosePrice(api);
    const report = JSON.stringify(results);
    console.log(report);
    await appendFile(process.env.GITHUB_STEP_SUMMARY,'Stage price diagnostics: `'+report+'`\n');
    return;
  }
  if (request.operation === 'publish') {
    const binary = await readFile(join(process.env.RUNNER_TEMP,'play-stage-aab','arcade-poker-stage.aab'));
    requireThat(createHash('sha256').update(binary).digest('hex') === request.aabSha256,'prepared_aab_mismatch');
    await publish(request,api,editId=>upload(editId,binary));
  } else {
    await catalog(request,api);
  }
  await appendFile(process.env.GITHUB_STEP_SUMMARY,'STAGE_PLAY_WRITE_VERIFIED '+request.operation+' '+hash+'\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error=>{
    console.error(matches(error?.message,/^[a-z][a-z0-9_]{2,80}$/) ? error.message : 'stage_play_operation_unconfirmed');
    if (error?.google && Object.keys(error.google).length) console.error('google_error ' + JSON.stringify(error.google));
    process.exitCode = 1;
  });
}
