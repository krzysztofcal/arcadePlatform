import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { parseRequest, digest, checkCsv, verifyDispatch, verifyApproval, submitDataSafety } from '../scripts/ops/play-production-policy.mjs';

const sha = text => createHash('sha256').update(text).digest('hex');
const csv = 'Question ID (machine readable),Response ID (machine readable),Response value,Answer requirement,Human-friendly question label\n'
  + 'PSL_DATA_COLLECTION_COLLECTS_PERSONAL_DATA,,true,REQUIRED,"Label, with comma"\n'
  + 'PSL_DATA_TYPES_PHOTOS_AND_VIDEOS,PSL_PHOTOS,true,MULTIPLE_CHOICE,Photos\n'
  + 'PSL_DATA_TYPES_PHOTOS_AND_VIDEOS,PSL_VIDEOS,,MULTIPLE_CHOICE,Videos\n'
  + 'PSL_ACCOUNT_DELETION_URL,,https://play.kcswh.pl/account.html#account-deletion,MAYBE_REQUIRED,URL\n';
const request = { operation: 'data-safety', csvPath: 'docs/play-store-listing/data-safety-2026-12-04-proposed.csv', csvSha256: sha(csv) };
const dispatch = { GITHUB_REPOSITORY: 'krzysztofcal/arcadePlatform', GITHUB_REF: 'refs/heads/main', GITHUB_EVENT_NAME: 'workflow_dispatch',
  GITHUB_RUN_ATTEMPT: '1', GITHUB_ACTOR: 'arcade-code-agent[bot]', GITHUB_TRIGGERING_ACTOR: 'arcade-code-agent[bot]', GITHUB_RUN_ID: '123' };

test('request accepts only one committed Data safety CSV with an exact SHA-256', () => {
  assert.deepEqual(parseRequest(request), request);
  for (const bad of [
    { ...request, operation: 'privacy-policy' },
    { ...request, csvPath: '../secrets.csv' },
    { ...request, csvPath: 'docs/play-store-listing/other.csv' },
    { ...request, csvSha256: 'abc' },
    { ...request, extra: 1 },
  ]) assert.throws(() => parseRequest(bad));
});

test('CSV must match the approved hash and export header; summary lists selected answers', () => {
  const selected = checkCsv(csv, request.csvSha256);
  assert.deepEqual(selected, ['PSL_DATA_COLLECTION_COLLECTS_PERSONAL_DATA = true', 'PSL_DATA_TYPES_PHOTOS_AND_VIDEOS = PSL_PHOTOS',
    'PSL_ACCOUNT_DELETION_URL = https://play.kcswh.pl/account.html#account-deletion']);
  assert.throws(() => checkCsv(csv + 'x', request.csvSha256), /csv_sha256_mismatch/);
  const noHeader = csv.replace('Question ID', 'Q');
  assert.throws(() => checkCsv(noHeader, sha(noHeader)), /csv_header_invalid/);
});

test('only the App dispatch from main, attempt 1, with OWNER approval of the same digest', () => {
  verifyDispatch(dispatch);
  for (const key of ['GITHUB_REF', 'GITHUB_ACTOR', 'GITHUB_RUN_ATTEMPT']) assert.throws(() => verifyDispatch({ ...dispatch, [key]: 'x' }), /dispatch_invalid/);
  const approved = [{ state: 'approved', user: { login: 'krzysztofcal' }, environments: [{ name: 'google-play-production-policy' }] }];
  verifyApproval(digest(request), digest(request), approved);
  assert.throws(() => verifyApproval(digest(request), 'other', approved), /owner_approval_missing/);
  assert.throws(() => verifyApproval(digest(request), digest(request), [{ ...approved[0], environments: [{ name: 'google-play-stage-write' }] }]), /owner_approval_missing/);
});

test('submission posts the CSV as safetyLabels and fails closed on provider errors', async () => {
  const calls = [];
  await submitDataSafety('tok', csv, async (url, init) => { calls.push({ url, body: JSON.parse(init.body) }); return { ok: true }; });
  assert.equal(calls[0].url, 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/pl.kcswh.arcadepoker/dataSafety');
  assert.deepEqual(calls[0].body, { safetyLabels: csv });
  await assert.rejects(submitDataSafety('tok', csv, async () => ({ ok: false, status: 403, json: async () => ({ error: { status: 'PERMISSION_DENIED' } }) })), /publisher_http_403_permission_denied/);
});
