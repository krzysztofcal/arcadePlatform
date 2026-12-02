import test from 'node:test';
import assert from 'node:assert/strict';
import { digest, catalog, parseRequest, verifyRelease } from '../scripts/ops/play-stage-write.mjs';

const packageName = 'pl.kcswh.arcadepoker.stage';
const money = (units, nanos) => ({ currencyCode: 'PLN', units, nanos });
const product = { packageName, productId: 'supporter_bronze', purchaseOptions: [{
  purchaseOptionId: 'buy', state: 'ACTIVE', buyOption: {},
  regionalPricingAndAvailabilityConfigs: [
    { regionCode: 'PL', availability: 'AVAILABLE', price: money('6', 90000000) },
    { regionCode: 'DE', availability: 'AVAILABLE', price: { currencyCode: 'EUR', units: '2' } }
  ]
}] };
const price = { operation:'price', sku:product.productId, region:'PL', from:money('6',90000000),
  to:money('4',990000000), snapshot:digest(product) };

test('price changes exactly one region and refuses drift before writing', async () => {
  const calls = [];
  let result = structuredClone(product);
  const api = async (method, path, body) => {
    calls.push([method,path]);
    if (path.endsWith('pricing:convertRegionPrices')) return { regionVersion:{version:'2022/02'} };
    if (method === 'POST') {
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
    if (path.endsWith('pricing:convertRegionPrices')) return {regionVersion:{version:'2022/02'}};
    if (method === 'GET') {
      if (!state) throw Object.assign(new Error('missing'),{status:404,providerStatus:'NOT_FOUND'});
      return state;
    }
    writes++;
    if (path.endsWith('oneTimeProducts:batchUpdate')) {
      state = body.requests[0].oneTimeProduct;
      state.purchaseOptions[0].state = 'DRAFT';
    } else if (rejection) {
      throw new Error('timeout');
    } else {
      state.purchaseOptions[0].state = 'ACTIVE';
    }
    return {};
  };
  await catalog({operation:'create',sku:product.productId,title:'Bronze',description:'Badge',region:'PL',price:price.to},api);
  assert.equal(state.purchaseOptions[0].state,'DRAFT');
  const activate = {operation:'activate',sku:product.productId,snapshot:digest(state)};
  rejection = true;
  await assert.rejects(catalog(activate,api),/mutation_unconfirmed/);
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
