import test from 'node:test';
import assert from 'node:assert/strict';
import { digest, catalog, parseInput, parseRequest, verifyRelease } from '../scripts/ops/play-stage-write.mjs';

const packageName = 'pl.kcswh.arcadepoker.stage';
const money = (units, nanos) => ({ currencyCode: 'PLN', units, nanos });
const product = { listings:[{languageCode:'pl-PL',title:'Bronze',description:'Badge'}], regionsVersion:{version:'2026/01'}, packageName, productId: 'supporter_bronze', purchaseOptions: [{
  purchaseOptionId: 'buy', state: 'ACTIVE', buyOption: {},
  regionalPricingAndAvailabilityConfigs: [
    { regionCode: 'PL', availability: 'AVAILABLE', price: money('6', 90000000) },
    { regionCode: 'DE', availability: 'AVAILABLE', price: { currencyCode: 'EUR', units: '2' } }
  ]
}] };
const price = { operation:'price', sku:product.productId, region:'PL', from:money('6',90000000),
  to:money('9',990000000), snapshot:digest(product) };

test('price changes exactly one region and refuses drift before writing', async () => {
  const calls = [];
  let result = structuredClone(product);
  const api = async (method, path, body) => {
    calls.push([method,path]);
    assert.notEqual(path,'/pricing:convertRegionPrices');
    if (method === 'POST') {
      assert.deepEqual(body.requests[0].regionsVersion,product.regionsVersion);
      assert.deepEqual(body.requests[0].oneTimeProduct.listings,product.listings);
      assert.equal(body.requests[0].updateMask,'purchaseOptions');
      assert.equal(body.requests[0].allowMissing,false);
      result.purchaseOptions = body.requests[0].oneTimeProduct.purchaseOptions;
      result.purchaseOptions[0].state = 'ACTIVE';
      return {};
    }
    return result;
  };
  await catalog(price,api);
  assert.deepEqual(result.purchaseOptions[0].regionalPricingAndAvailabilityConfigs[1],
    product.purchaseOptions[0].regionalPricingAndAvailabilityConfigs[1]);
  assert.deepEqual(result.purchaseOptions[0].regionalPricingAndAvailabilityConfigs[0].price, price.to);
  calls.length = 0;
  await assert.rejects(catalog(price,api), /snapshot_changed/);
  assert.deepEqual(calls.map(c=>c[0]), ['GET']);
});

test('rejects injection, invalid money and release drift', () => {
  assert.throws(()=>parseInput('{"operation":"price","operation":"diagnose"}'), /duplicate_key/);
  assert.throws(()=>parseRequest({...price, sku:'../other'}));
  assert.throws(()=>parseRequest({...price, packageName:'pl.kcswh.arcadepoker'}));
  assert.throws(()=>parseRequest({...price, to:money('4', 1000000000)}));
  assert.throws(()=>verifyRelease({releases:[]}, {snapshot:'bad',versionCode:3}), /snapshot_changed/);
});

test('draft creation and activation are distinct and never retry an ambiguous write', async () => {
  let state;
  let writes = 0;
  let rejection = false;
  const api = async (method,path,body) => {
    if (path.endsWith('pricing:convertRegionPrices')) return {regionVersion:{version:'2026/01'}};
    if (method === 'GET') {
      if (path.endsWith('supporter_gold')) return {...product,productId:'supporter_gold'};
      if (!state) throw Object.assign(new Error('missing'),{status:404,providerStatus:'NOT_FOUND'});
      return state;
    }
    writes++;
    if (path.endsWith('oneTimeProducts:batchUpdate')) {
      state = structuredClone(body.requests[0].oneTimeProduct);
      state.regionsVersion = body.requests[0].regionsVersion;
      state.purchaseOptions[0].state = 'DRAFT';
    } else if (rejection) {
      throw Object.assign(new Error('private upstream body'),{status:403,google:{status:'PERMISSION_DENIED'}});
    } else {
      state.purchaseOptions[0].state = 'ACTIVE';
    }
    return {};
  };
  await catalog({operation:'create',sku:product.productId,title:'Bronze',description:'Badge',region:'PL',price:price.to,regionsVersion:'2026/01'},api);
  assert.equal(state.purchaseOptions[0].state,'DRAFT');
  const activate = {operation:'activate',sku:product.productId,snapshot:digest(state)};
  rejection = true;
  await assert.rejects(catalog(activate,api),{message:'mutation_http_403',google:{status:'PERMISSION_DENIED'}});
  assert.equal(writes,2);
  rejection = false;
  await catalog(activate,api);
  assert.equal(state.purchaseOptions[0].state,'ACTIVE');
  assert.equal(writes,3);
});

test('release commits only to Internal and refuses a changed track before commit', async () => {
  const {publish} = await import('../scripts/ops/play-stage-write.mjs');
  const previous = {releases:[{releaseLifecycleState:'RELEASE_LIFECYCLE_STATE_PUBLISHED',activeArtifacts:[{versionCode:2}]}]};
  const next = {releases:[{releaseLifecycleState:'RELEASE_LIFECYCLE_STATE_PUBLISHED',activeArtifacts:[{versionCode:3}]}]};
  const r = {snapshot:digest(previous),versionCode:3};
  let reads = 0;
  let committed = false;
  const api = async (method,path) => {
    if (method === 'GET') return ++reads === 2 ? next : previous;
    if (path === '/edits') return {id:'123'};
    if (method === 'PUT') assert.equal(path,'/edits/123/tracks/internal');
    if (path.endsWith(':commit')) committed = true;
    return {};
  };
  await assert.rejects(publish(r,api,async()=>({versionCode:3})),/snapshot_changed/);
  assert.equal(committed,false);
});

test('normalizes omitted zero money fields and rejects nulls or equivalent prices', async () => {
  assert.throws(()=>parseRequest({...price,to:{currencyCode:'PLN',units:'5',nanos:null}}));
  assert.throws(()=>parseRequest({...price,from:money('5',0),to:{currencyCode:'PLN',units:'5'}}));
  let state = structuredClone(product);
  const api = async (method,path,body) => {
    if (method === 'GET') return state;
    if (path.endsWith('pricing:convertRegionPrices')) return {regionVersion:{version:'2026/01'}};
    state.purchaseOptions = structuredClone(body.requests[0].oneTimeProduct.purchaseOptions);
    state.purchaseOptions[0].state='ACTIVE';
    delete state.purchaseOptions[0].regionalPricingAndAvailabilityConfigs[1].price.nanos;
    return {};
  };
  state.purchaseOptions[0].regionalPricingAndAvailabilityConfigs[0].price = price.to;
  await catalog({...price,snapshot:digest(state),region:'DE',from:{currencyCode:'EUR',units:'2'},
    to:{currencyCode:'EUR',units:'5',nanos:0}},api);
  assert.deepEqual(state.purchaseOptions[0].regionalPricingAndAvailabilityConfigs[1].price,{currencyCode:'EUR',units:'5'});
});

test('rejects actor, approval, credential and artifact provenance drift', async () => {
  const {publisher,verifyApproval,verifyArtifactMetadata,verifyDispatch} = await import('../scripts/ops/play-stage-write.mjs');
  const repo = 'krzysztofcal/arcadePlatform';
  assert.throws(()=>verifyDispatch({GITHUB_REPOSITORY:repo,GITHUB_ACTOR:'krzysztofcal'}), /dispatch_invalid/);
  const approvals = [{state:'approved',user:{login:'krzysztofcal'},environments:[{name:'google-play-stage-write'}]}];
  verifyApproval('operate','approved','approved',approvals);
  assert.throws(()=>verifyApproval('operate','changed','approved',approvals), /owner_approval_missing/);
  assert.throws(()=>verifyApproval('operate','approved','approved',[]), /owner_approval_missing/);
  await assert.rejects(publisher({type:'service_account',project_id:'arcade-hub-stage-1100',
    client_email:'play-support-stage@arcade-hub-stage-1100.iam.gserviceaccount.com'},true), /publisher_identity_invalid/);
  const request = {runId:1,artifactId:2,versionCode:3,artifactDigest:'a'.repeat(64)};
  const run = {id:1,workflow_id:5,head_branch:'main',event:'workflow_dispatch',
    head_repository:{full_name:repo},run_attempt:1,conclusion:'success'};
  const jobs = {jobs:[{name:'sign-stage-aab',conclusion:'success'}]};
  const artifact = {id:2,expired:false,workflow_run:{id:1},digest:'sha256:'+request.artifactDigest,
    name:'arcade-poker-stage-aab-signed-3-'+'a'.repeat(40)};
  const workflow = {id:5,path:'.github/workflows/android-poc.yml'};
  verifyArtifactMetadata(request,run,jobs,artifact,workflow);
  assert.throws(()=>verifyArtifactMetadata(request,{...run,run_attempt:2},jobs,artifact,workflow), /signing_run_unconfirmed/);
  assert.throws(()=>verifyArtifactMetadata(request,run,jobs,{...artifact,digest:'wrong'},workflow), /signed_artifact_unconfirmed/);
});

test('writer diagnostic reports the blocked phase and cannot send a catalog mutation', async () => {
  const {diagnosePrice} = await import('../scripts/ops/play-stage-write.mjs');
  const calls = [];
  const result = await diagnosePrice(async (method,path) => {
    calls.push([method,path]);
    if (method === 'POST') throw Object.assign(new Error('private upstream body'),{status:403});
    return {};
  });
  assert.deepEqual(result,{product_read:'ok',convert_region_prices:'http_403'});
  assert.deepEqual(calls,[
    ['GET','/oneTimeProducts/supporter_bronze'],['POST','/pricing:convertRegionPrices']
  ]);
  assert.throws(()=>parseRequest({operation:'diagnose',sku:'another_sku'}));
  const ok = await diagnosePrice(async method=>method === 'GET' ? product : {regionVersion:product.regionsVersion});
  assert.equal(ok.regionsVersion,'2026/01');
});

test('price refuses a missing product regionsVersion before posting', async () => {
  const {regionsVersion, ...unversioned} = product;
  await assert.rejects(catalog({...price,snapshot:digest(unversioned)},async method => {
    assert.equal(method,'GET');
    return unversioned;
  }), /regions_version_unconfirmed/);
});

test('retains Google structured codes and field paths without response text or metadata', async () => {
  const {googleErrorDetails} = await import('../scripts/ops/play-stage-write.mjs');
  assert.deepEqual(googleErrorDetails({status:'INVALID_ARGUMENT',message:'private body',
    errors:[{reason:'invalid',locationType:'parameter',location:'updateMask'}],
    details:[
      {'@type':'type.googleapis.com/google.rpc.ErrorInfo',reason:'INVALID_FIELD',metadata:{private:'value'}},
      {'@type':'type.googleapis.com/google.rpc.BadRequest',fieldViolations:[
        {field:'requests[0].oneTimeProduct.listings',description:'private value'},
        {field:'private.token'},
        {field:'purchaseOptions["private"]'}
      ]}
    ]
  }),{status:'INVALID_ARGUMENT',reason:'INVALID_FIELD',legacyReason:'invalid',
    fields:['requests[0].oneTimeProduct.listings','updateMask']});
});

test('catalog rejects unsupported Stage requests and changed final reads before any mutation', async () => {
  for (const fields of [{sku:'supporter_other'}, {region:'KR'}, {to:money('4',990000000)}]) {
    assert.throws(()=>parseRequest({...price,...fields}));
  }
  for (const change of [
    p=>p.purchaseOptions.push(p.purchaseOptions[0]),
    p=>p.purchaseOptions[0].newRegionsConfig = {availability:'AVAILABLE'},
    p=>p.purchaseOptions[0].regionalPricingAndAvailabilityConfigs.push({regionCode:'PL'}),
    p=>p.packageName='pl.kcswh.arcadepoker'
  ]) {
    const source = structuredClone(product);
    change(source);
    await assert.rejects(catalog({...price,snapshot:digest(source)},async method=>{
      assert.equal(method,'GET');
      return source;
    }),/identity|option|region/);
  }
  let reads = 0;
  await assert.rejects(catalog(price,async method=>{
    assert.equal(method,'GET');
    return ++reads === 1 ? product : {...product,regionsVersion:{version:'2026/02'}};
  }),/snapshot_changed/);
  assert.equal(reads,2);
});

test('Stage reconciles a lost response once and refuses an unexpected readback', async () => {
  for (const drift of [false,true]) {
    let writes = 0;
    const result = structuredClone(product);
    const attempt = catalog(price,async method=>{
      if (method === 'GET') return result;
      writes++;
      result.purchaseOptions[0].regionalPricingAndAvailabilityConfigs[0].price = price.to;
      if (drift) result.listings[0].title = 'changed';
      throw new Error('private response');
    });
    if (drift) await assert.rejects(attempt, {message:'mutation_unconfirmed'});
    else await attempt;
    assert.equal(writes,1);
  }
});

test('Stage creation requires explicit absence on both reads', async () => {
  const request = {operation:'create',sku:product.productId,title:'Bronze',description:'Badge',region:'PL',price:price.to,regionsVersion:'2026/01'};
  for (const invalidRead of [1,2]) {
    let reads = 0;
    await assert.rejects(catalog(request,async (method,path)=>{
      if (path.endsWith('pricing:convertRegionPrices')) return {regionVersion:product.regionsVersion};
      assert.equal(method,'GET');
      if (path.endsWith('supporter_silver')) return {...product,productId:'supporter_silver'};
      if (++reads === invalidRead) return null;
      throw Object.assign(new Error('missing'),{status:404,providerStatus:'NOT_FOUND'});
    }),/product_read_unconfirmed/);
    assert.equal(reads,invalidRead);
  }
});

test('creation requires an identified sibling and the approved regions version before mutation', async () => {
  const request = {operation:'create',sku:product.productId,title:'Bronze',description:'Badge',
    region:'PL',price:price.to,regionsVersion:'2026/01'};
  const {regionsVersion, ...missing} = request;
  assert.throws(()=>parseRequest(missing),/request_invalid/);
  assert.throws(()=>parseRequest({...request,regionsVersion:'2026/13'}),/draft_invalid/);
  for (const [scenario,reason] of [['absent',/all_products_missing/],['denied',/forbidden/],
    ['wrong',/product_identity_changed/],['version',/regions_version_changed/]]) {
    const calls = [];
    await assert.rejects(catalog(request,async (method,path)=>{
      calls.push(path);
      if (path === '/pricing:convertRegionPrices') return {regionVersion:{version:'2026/02'}};
      assert.equal(method,'GET');
      if (path.endsWith('supporter_silver')) {
        if (scenario === 'denied') throw Object.assign(new Error('forbidden'),{status:403});
        if (scenario === 'wrong') return product;
        if (scenario === 'version') return {...product,productId:'supporter_silver'};
      }
      throw Object.assign(new Error('missing'),{status:404,providerStatus:'NOT_FOUND'});
    }),reason);
    assert.equal(calls.includes('/oneTimeProducts/supporter_gold'),scenario === 'absent');
    assert.equal(calls.includes('/pricing:convertRegionPrices'),scenario === 'version');
  }
});
