import test from 'node:test';
import assert from 'node:assert/strict';
import { publishAlpha } from '../scripts/ops/play-alpha.mjs';
import { parseRequest, verifyApproval } from '../scripts/ops/play-production-internal.mjs';
import { digest } from '../scripts/ops/play-stage-write.mjs';

const request = {
  track:'alpha', runId:1, artifactId:2, previousVersionCode:0, versionCode:11, versionName:'1.0.10',
  sourceSha:'a'.repeat(40), artifactDigest:'b'.repeat(64), aabSha256:'c'.repeat(64)
};
const release = (versionCode, state = 'PUBLISHED') => ({
  track:'alpha', releaseLifecycleState:'RELEASE_LIFECYCLE_STATE_' + state, activeArtifacts:[{versionCode}]
});
const state = (...releases) => ({releases});

test('only explicit alpha permits zero and approval binds the requested track', () => {
  const {track,...internal} = request;
  assert.equal(parseRequest(request),request);
  assert.throws(() => parseRequest(internal),/request_invalid/);
  for (const track of ['beta','production','internal','Alpha']) {
    assert.throws(() => parseRequest({...request,track,previousVersionCode:10}),/request_invalid/);
  }
  const update = {...internal,previousVersionCode:10};
  const reviews = [{state:'approved',user:{login:'krzysztofcal'},environments:[{name:'google-play-production-internal'}]}];
  assert.throws(() => verifyApproval({...update,track},digest(update),reviews),/owner_approval_missing/);
});

const empty = {tracks:[{track:'internal'},{track:'alpha'}]};
const staged = {track:'alpha',releases:[{versionCodes:['11'],status:'completed'}]};

function fixture(reads, overrides = {}) {
  const calls = [];
  const transport = {
    waits:0,
    async wait() { transport.waits++; },
    async api(method,path,body) {
      calls.push(method + ' ' + path);
      if (method === 'GET') return reads.shift();
      if (path === '/edits') return {id:overrides.id ?? '12'};
      if (method === 'PUT') {
        assert.deepEqual(body,{track:'alpha',releases:[{versionCodes:['11'],status:'completed'}]});
        return overrides.staged ?? body;
      }
      if (path.endsWith(':commit') && overrides.timeout) throw new Error('timeout');
    },
    async upload(id) {
      calls.push('upload');
      assert.equal(id,'12');
      return {versionCode:11,sha256:overrides.hash ?? request.aabSha256};
    }
  };
  return {calls, transport, run:(r = request) => publishAlpha(r,transport,Buffer.alloc(0))};
}

test('empty Alpha sends only the approved release and distinguishes review from serving', async () => {
  for (const status of ['IN_REVIEW','APPROVED_NOT_PUBLISHED','PUBLISHED']) {
    const {calls,run} = fixture([empty,empty,staged,state(release(11,status))]);
    assert.equal(await run(),'RELEASE_LIFECYCLE_STATE_' + status);
    assert.deepEqual(calls, ['POST /edits','GET /edits/12/tracks','upload',
      'GET /edits/12/tracks','PUT /edits/12/tracks/alpha',
      'POST /edits/12:validate','GET /edits/12/tracks/alpha','POST /edits/12:commit','GET /tracks/alpha/releases']);
  }
});

test('replacement reconciles a timeout with an exact pending release and previous serving version', async () => {
  const old = release(9);
  const {calls,run} = fixture([state(old),state(old),state(old,release(11,'IN_REVIEW'))],{timeout:true});
  assert.equal(await run({...request,previousVersionCode:9}),'RELEASE_LIFECYCLE_STATE_IN_REVIEW');
  assert.equal(calls.filter(c => c.endsWith(':commit')).length,1);
});

test('invalid inputs, drift and upload or track mismatches stop before commit', async () => {
  for (const [reads,overrides,r] of [
    [[state(release(10))]], [[{releases:null}]], [[{nextPageToken:'more'}]], [[empty,{tracks:[{track:'alpha',releases:[{}]}]}]], [[empty,empty,{}]],
    [[{}],{id:'12/tracks/production'}], [[empty],{hash:'wrong'}], [[empty,empty],{staged:{track:'internal'}}],
    [[{}],{},{...request,track:'production'}], [[state(release(10,'DRAFT'))],{},{...request,previousVersionCode:10}]
  ]) {
    const {calls,run} = fixture(reads,overrides);
    await assert.rejects(run(r));
    assert.equal(calls.some(c => c.endsWith(':commit')),false);
  }
});

test('unconfirmed commit never triggers a second write', async () => {
  for (const row of [release(10), release(11,'DRAFT'),release(11,'NOT_SENT_FOR_REVIEW'),
    release(11,'NOT_APPROVED'),{...release(11),track:'internal'}]) {
    const {calls,run} = fixture([empty,empty,staged,state(row)],{timeout:true});
    await assert.rejects(run(),/mutation_unconfirmed/);
    assert.equal(calls.filter(c => c.endsWith(':commit')).length,1);
  }
});

test('first upload requires one explicitly identified empty Alpha in the edit', async () => {
  for (const result of [undefined,{}, {tracks:[]}, {tracks:[{track:'internal'}]},
    {tracks:[{track:'alpha'},{track:'alpha'}]}, {tracks:[{track:'alpha',releases:null}]},
    {tracks:[{track:'alpha',releases:[{status:'draft'}]}]}]) {
    const {calls,run} = fixture([result]);
    await assert.rejects(run(),/alpha_inventory_invalid|alpha_not_empty/);
    assert.deepEqual(calls,['POST /edits','GET /edits/12/tracks']);
  }
});

test('stale readback right after commit is re-read without a second commit', async () => {
  const old = release(9);
  const r = {...request,previousVersionCode:9};
  const {calls,transport,run} = fixture([state(old),state(old),state(old),state(old),state(old,release(11,'IN_REVIEW'))]);
  assert.equal(await run(r),'RELEASE_LIFECYCLE_STATE_IN_REVIEW');
  assert.equal(calls.filter(c => c.endsWith(':commit')).length,1);
  assert.equal(transport.waits,2);

  const stale = fixture(Array(8).fill(state(old)));
  await assert.rejects(stale.run(r),/mutation_readback_mismatch/);
  assert.equal(stale.calls.filter(c => c.endsWith(':commit')).length,1);
  assert.equal(stale.calls.filter(c => c === 'GET /tracks/alpha/releases').length,2 + 6);
});
