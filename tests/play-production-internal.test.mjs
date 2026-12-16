import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIdentity } from '../mobile/poker/configure-android.mjs';
import { digest, verifyDispatch } from '../scripts/ops/play-stage-write.mjs';
import {
  buildRequest,
  internalApi, parseRequest, publishInternal, verifyApproval, verifyBilling, verifyReceipt, verifySource
} from '../scripts/ops/play-production-internal.mjs';

const r = {
  runId: 7, artifactId: 8, versionName: '1.0.4', versionCode: 5, previousVersionCode: 4,
  artifactDigest: 'a'.repeat(64), aabSha256: 'b'.repeat(64), sourceSha: 'c'.repeat(40)
};
const approval = name => [{state:'approved',user:{login:'krzysztofcal'},environments:[{name}]}];

test('requires exact input and matching OWNER approval of an App attempt-1 dispatch', () => {
  const dispatch = {
    GITHUB_REPOSITORY:'krzysztofcal/arcadePlatform',GITHUB_REF:'refs/heads/main',
    GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_RUN_ATTEMPT:'1',GITHUB_RUN_ID:'12',
    GITHUB_ACTOR:'arcade-code-agent[bot]',GITHUB_TRIGGERING_ACTOR:'arcade-code-agent[bot]'
  };
  verifyDispatch(dispatch);
  assert.throws(() => verifyDispatch({...dispatch,GITHUB_RUN_ATTEMPT:'2'}), /dispatch_invalid/);
  assert.throws(() => verifyDispatch({...dispatch,GITHUB_TRIGGERING_ACTOR:'krzysztofcal'}), /dispatch_invalid/);
  assert.equal(parseRequest(r),r);
  for (const extra of [{track:'production'},{packageName:'pl.kcswh.arcadepoker.stage'},{operation:'publish'}]) {
    assert.throws(() => parseRequest({...r,...extra}), /request_invalid/);
  }
  verifyApproval(r,digest(r),approval('google-play-production-internal'));
  assert.throws(() => verifyApproval(r,digest(r),approval('google-play-stage-write')), /owner_approval_missing/);
  assert.throws(() => verifyApproval({...r,artifactId:9},digest(r),approval('google-play-production-internal')), /owner_approval_missing/);
});

test('accepts only the pinned Production workflow, signed artifact and receipt', () => {
  const definition = {id:9,path:'.github/workflows/android-release-aab.yml'};
  const run = {id:r.runId,workflow_id:9,event:'workflow_dispatch',head_branch:'main',
    head_repository:{full_name:'krzysztofcal/arcadePlatform'},head_sha:r.sourceSha,run_attempt:1,conclusion:'success'};
  const jobs = {jobs:['release-aab','sign-aab'].map(name => ({name,conclusion:'success'}))};
  const artifact = {id:r.artifactId,expired:false,workflow_run:{id:r.runId},digest:'sha256:' + r.artifactDigest,
    name:'arcade-poker-production-aab-signed-5-' + r.sourceSha};
  verifySource(r,run,jobs,artifact,definition);
  // #1560: the publish approval (verifyApproval) is the OWNER gate; both jobs must still have succeeded.
  assert.throws(() => verifySource(r,run,{jobs:[{name:'release-aab',conclusion:'success'},{name:'sign-aab',conclusion:'failure'}]},artifact,definition), /signing_run_unconfirmed/);
  assert.throws(() => verifySource(r,{...run,head_sha:'d'.repeat(40)},jobs,artifact,definition), /signing_run_unconfirmed/);
  assert.throws(() => verifySource(r,run,jobs,{...artifact,expired:true},definition), /signed_artifact_unconfirmed/);
  // Same-run publish: the build+sign run is still in progress; a finished run is accepted only as a separate publish.
  verifySource(r,{...run,conclusion:null,status:'in_progress'},jobs,artifact,definition,true);
  assert.throws(() => verifySource(r,{...run,conclusion:null,status:'in_progress'},jobs,artifact,definition), /signing_run_unconfirmed/);
  assert.throws(() => verifySource(r,{...run,status:'completed'},jobs,artifact,definition,true), /signing_run_unconfirmed/);
  const receipt = {runId:r.runId,runAttempt:1,signed:true,channel:'production',appId:'pl.kcswh.arcadepoker',
    sourceSha:r.sourceSha,versionName:r.versionName,versionCode:r.versionCode,signedAabSha256:r.aabSha256,
    uploadCertificateSha256:'29:0D:12:CA:4B:AE:71:56:AC:36:35:AE:D9:7B:F8:3D:C1:E1:DC:B7:F5:21:4E:75:A2:6C:89:1C:F2:70:58:7E'};
  verifyReceipt(r,receipt,r.aabSha256);
  assert.throws(() => verifyReceipt(r,{...receipt,channel:'stage'},r.aabSha256), /signed_receipt_mismatch/);
  assert.throws(() => verifyReceipt(r,receipt,'d'.repeat(64)), /signed_receipt_mismatch/);
});

test('checks Billing in the signed bundle without a Billing field in the receipt', () => {
  const pinned = {apiOrigin:'https://play.kcswh.pl',supabaseUrl:'https://example.supabase.co',
    wsUrl:'wss://example.test/ws',supabaseAnonKey:'public'};
  const manifest = '<manifest package="pl.kcswh.arcadepoker" android:versionCode="5" android:versionName="1.0.4">' +
    '<uses-permission android:name="com.android.vending.BILLING" />' +
    '<meta-data android:name="poker_billing_origin" android:value="https://play.kcswh.pl" /></manifest>';
  const config = billing => 'window.MOBILE_POKER_CONFIG = ' + JSON.stringify({...pinned,sha:r.sourceSha}) +
    ';\nwindow.MOBILE_POKER_BUILD = Object.freeze(' +
    JSON.stringify(buildIdentity('production',{name:r.versionName,code:r.versionCode},billing,r.sourceSha)) + ');\n';
  const module = 'base/assets/public/mobile/support-billing.js';
  verifyBilling(r,manifest,config(true),module,pinned);
  assert.throws(() => verifyBilling(r,manifest,config(false),module,pinned), /build_identity_mismatch/);
  assert.throws(() => verifyBilling(r,manifest.replace('poker_billing_origin','poker_billing_preview'),config(true),module,pinned), /billing_manifest_mismatch/);
  assert.throws(() => verifyBilling(r,manifest,config(true),'',pinned), /billing_manifest_mismatch/);
});

const state = (versionCode,status = 'PUBLISHED') => ({releases:[{
  releaseLifecycleState:'RELEASE_LIFECYCLE_STATE_' + status,activeArtifacts:[{versionCode}]
}]});

function fixture(reads, commitError = false) {
  const calls = [];
  return {calls,transport:{
    api:async (method,path) => {
      calls.push([method,path]);
      if (method === 'GET') return reads.shift();
      if (path === '/edits') return {id:'123'};
      if (path.endsWith(':commit') && commitError) throw new Error('network timeout');
      return {};
    },
    upload:async edit => {
      assert.equal(edit,'123');
      calls.push(['POST','bundle']);
      return {versionCode:r.versionCode};
    }
  }};
}

test('rejects other tracks and fails closed on baseline or precommit drift', async () => {
  const api = internalApi(() => assert.fail('API call escaped'));
  assert.throws(() => api('PUT','/edits/123/tracks/production',{track:'production'}), /internal_endpoint_required/);
  assert.throws(() => api('PUT','/edits/123/tracks/internal',{track:'beta'}), /internal_endpoint_required/);
  assert.throws(() => api('GET','/oneTimeProducts/supporter_bronze'), /internal_endpoint_required/);
  const wrong = fixture([state(3)]);
  await assert.rejects(publishInternal(r,wrong.transport,Buffer.alloc(0)), /internal_baseline_changed/);
  assert.equal(wrong.calls.length,1);
  const drift = fixture([state(4),state(4),{...state(4),changed:true}]);
  await assert.rejects(publishInternal(r,drift.transport,Buffer.alloc(0)), /snapshot_changed/);
  assert.equal(drift.calls.some(([,path]) => path.endsWith(':commit')),false);
});

test('a commit timeout reconciles through exact published readback without retry', async () => {
  for (const [result,accepted] of [[state(5),true],[state(5,'DRAFT'),false],[state(4),false]]) {
    const {calls,transport} = fixture([state(4),state(4),state(4),result],true);
    const attempt = publishInternal(r,transport,Buffer.alloc(0));
    if (accepted) await attempt;
    else await assert.rejects(attempt, /mutation_unconfirmed/);
    assert.deepEqual(calls.filter(([method]) => method === 'PUT'), [['PUT','/edits/123/tracks/internal']]);
    assert.equal(calls.filter(([,path]) => path.endsWith(':commit')).length,1);
  }
});

test('builds the exact request from this run\'s own signed artifact (#1560)', () => {
  const env = {PLAY_TRACK:'alpha',PLAY_PREVIOUS_VERSION_CODE:'17',GITHUB_RUN_ID:'49765544821',SOURCE_SHA:'a'.repeat(40),
    MOBILE_VERSION_NAME:'1.0.17',MOBILE_VERSION_CODE:'18'};
  const name = 'arcade-poker-production-aab-signed-18-' + 'a'.repeat(40);
  const artifacts = {artifacts:[{id:7,name:'arcade-poker-production-aab-unsigned-18-' + 'a'.repeat(40),expired:false,digest:'sha256:' + 'c'.repeat(64)},
    {id:8,name,expired:false,digest:'sha256:' + 'b'.repeat(64)}]};
  assert.deepEqual(buildRequest(env,artifacts,'e'.repeat(64)), {runId:49765544821,artifactId:8,artifactDigest:'b'.repeat(64),
    aabSha256:'e'.repeat(64),sourceSha:'a'.repeat(40),previousVersionCode:17,versionName:'1.0.17',versionCode:18,track:'alpha'});
  assert.equal(buildRequest({...env,PLAY_TRACK:'internal'},artifacts,'e'.repeat(64)).track, undefined);
  assert.throws(() => buildRequest({...env,PLAY_TRACK:'production'},artifacts,'e'.repeat(64)), /track_input_mismatch/);
  assert.throws(() => buildRequest({...env,PLAY_PREVIOUS_VERSION_CODE:''},artifacts,'e'.repeat(64)), /request_invalid/);
  assert.throws(() => buildRequest({...env,PLAY_PREVIOUS_VERSION_CODE:'18'},artifacts,'e'.repeat(64)), /request_invalid/);
  assert.throws(() => buildRequest(env,{artifacts:[...artifacts.artifacts,{id:9,name,expired:false,digest:'sha256:' + 'd'.repeat(64)}]},'e'.repeat(64)), /signed_artifact_unconfirmed/);
  assert.throws(() => buildRequest(env,{artifacts:[{id:8,name,expired:true,digest:'sha256:' + 'b'.repeat(64)}]},'e'.repeat(64)), /signed_artifact_unconfirmed/);
});
