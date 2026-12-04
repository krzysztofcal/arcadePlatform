// Google Play Production policy writes for Arcade Poker (OWNER-approved per run).
// Only operation: submit one committed Data safety CSV via applications.dataSafety.
import { createHash, sign } from 'node:crypto';
import { appendFile, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { environmentFailures, ownerApproved } from '../www-release-actions.mjs';

const repo = 'krzysztofcal/arcadePlatform';
const production = 'pl.kcswh.arcadepoker';
const environment = 'google-play-production-policy';
const owner = 'krzysztofcal';
const writer = 'play-console-production-policy@arcade-hub-stage-1100.iam.gserviceaccount.com';
const project = 'arcade-hub-stage-1100';
const endpoint = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + production + '/dataSafety';
const csvPath = /^docs\/play-store-listing\/data-safety-[0-9]{4}-[0-9]{2}-[0-9]{2}[a-z0-9-]*\.csv$/;
const sha256 = /^[a-f0-9]{64}$/;
const MAX_CSV_BYTES = 512 * 1024;

function requireThat(ok, code) { if (!ok) throw new Error(code); }
const matches = (value, regex) => typeof value === 'string' && regex.test(value);

export function parseRequest(r) {
  requireThat(r && typeof r === 'object' && !Array.isArray(r), 'request_invalid');
  requireThat(Object.keys(r).sort().join(',') === 'csvPath,csvSha256,operation', 'request_fields_invalid');
  requireThat(r.operation === 'data-safety', 'operation_invalid');
  requireThat(matches(r.csvPath, csvPath), 'csv_path_invalid');
  requireThat(matches(r.csvSha256, sha256), 'csv_sha256_invalid');
  return { operation: r.operation, csvPath: r.csvPath, csvSha256: r.csvSha256 };
}

export function digest(request) {
  return createHash('sha256').update(JSON.stringify([request.operation, request.csvPath, request.csvSha256])).digest('hex');
}

// Checks the committed export-format CSV and returns the selected answers for the OWNER summary.
export function checkCsv(text, expectedSha256) {
  const bytes = Buffer.byteLength(text, 'utf8');
  requireThat(bytes > 0 && bytes <= MAX_CSV_BYTES, 'csv_size_invalid');
  requireThat(createHash('sha256').update(text).digest('hex') === expectedSha256, 'csv_sha256_mismatch');
  requireThat(text.startsWith('Question ID (machine readable),Response ID (machine readable),Response value,'), 'csv_header_invalid');
  const selected = [];
  for (const line of text.split('\n').slice(1)) {
    const [question, response, value] = line.split(',', 3);
    if (value === 'true' || (question?.endsWith('_URL') && value)) selected.push(response ? question + ' = ' + response : question + ' = ' + value);
  }
  requireThat(selected.includes('PSL_DATA_COLLECTION_COLLECTS_PERSONAL_DATA = true'), 'csv_collection_answer_missing');
  return selected;
}

export function verifyDispatch(env) {
  requireThat(env.GITHUB_REPOSITORY === repo && env.GITHUB_REF === 'refs/heads/main' &&
    env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_RUN_ATTEMPT === '1' &&
    env.GITHUB_ACTOR === 'arcade-code-agent[bot]' && env.GITHUB_TRIGGERING_ACTOR === env.GITHUB_ACTOR &&
    matches(env.GITHUB_RUN_ID, /^[1-9][0-9]+$/), 'dispatch_invalid');
}

export function verifyApproval(requestDigest, preflightDigest, reviews) {
  requireThat(preflightDigest === requestDigest && ownerApproved(reviews, environment, owner), 'owner_approval_missing');
}

async function github(path) {
  const response = await fetch('https://api.github.com/repos/' + repo + '/' + path, {
    headers: { Authorization: 'Bearer ' + process.env.GH_TOKEN, Accept: 'application/vnd.github+json' },
    redirect: 'error', signal: AbortSignal.timeout(15000)
  });
  requireThat(response.ok, 'github_http_' + response.status);
  return response.json();
}

async function gate() {
  verifyDispatch(process.env);
  const [settings, branches] = await Promise.all([
    github('environments/' + environment), github('environments/' + environment + '/deployment-branch-policies')
  ]);
  requireThat(environmentFailures(settings, branches, owner).length === 0, 'environment_protection_invalid');
}

async function accessToken(credentials) {
  requireThat(credentials?.type === 'service_account' && credentials.project_id === project &&
    credentials.client_email === writer, 'publisher_identity_invalid');
  const tokenUrl = 'https://oauth2.googleapis.com/token';
  const base64 = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const iat = Math.floor(Date.now() / 1000);
  const jwt = base64({ alg: 'RS256', typ: 'JWT' }) + '.' + base64({
    iss: writer, aud: tokenUrl, scope: 'https://www.googleapis.com/auth/androidpublisher', iat, exp: iat + 300
  });
  const response = await fetch(tokenUrl, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt + '.' + sign('RSA-SHA256', Buffer.from(jwt), credentials.private_key).toString('base64url') })
  });
  requireThat(response.ok, 'oauth_http_' + response.status);
  const result = await response.json();
  requireThat(matches(result.access_token, /^[\x21-\x7e]{1,4096}$/) && String(result.token_type).toLowerCase() === 'bearer', 'oauth_response_invalid');
  return result.access_token;
}

export async function submitDataSafety(token, csv, fetchImpl = fetch) {
  const response = await fetchImpl(endpoint, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ safetyLabels: csv })
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const status = matches(body?.error?.status, /^[A-Z][A-Z_]{1,39}$/) ? ' ' + body.error.status : '';
    throw new Error('publisher_http_' + response.status + (status ? '_' + status.trim().toLowerCase() : ''));
  }
}

async function main(mode) {
  await gate();
  const request = parseRequest(JSON.parse(process.env.PLAY_REQUEST));
  const hash = digest(request);
  const csv = await readFile(request.csvPath, 'utf8');
  const selected = checkCsv(csv, request.csvSha256);
  if (mode === 'preflight') {
    await appendFile(process.env.GITHUB_OUTPUT, 'digest=' + hash + '\n');
    await appendFile(process.env.GITHUB_STEP_SUMMARY, '## OWNER approval: Arcade Poker Production Data safety\n\n' +
      'File `' + request.csvPath + '` SHA-256 `' + request.csvSha256 + '`\n\nRequest digest `' + hash + '`\n\n' +
      'Selected answers:\n\n```\n' + selected.join('\n') + '\n```\n');
    return;
  }
  requireThat(mode === 'operate', 'mode_invalid');
  verifyApproval(hash, process.env.PREFLIGHT_DIGEST, await github('actions/runs/' + process.env.GITHUB_RUN_ID + '/approvals'));
  const token = await accessToken(JSON.parse(process.env.PLAY_PRODUCTION_POLICY_WRITER_JSON));
  await submitDataSafety(token, csv);
  // The API has no read method: verify in Play Console (App content > Data safety > export).
  await appendFile(process.env.GITHUB_STEP_SUMMARY, 'PRODUCTION_DATA_SAFETY_SUBMITTED ' + hash + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error(matches(error?.message, /^[a-z][a-z0-9_]{2,80}$/) ? error.message : 'production_policy_operation_unconfirmed');
    process.exitCode = 1;
  });
}
