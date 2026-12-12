import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import {
  GATE_MARKER, T0_CODEOWNERS_REOWNED, T0_CODEOWNERS_UNOWNED,
  classifyPath, classifyPr, evaluateGate, isSurelyOwnedPath,
  ownersFor, parseCodeowners, parseReviewRecord, renderDecisionPacket, runGate,
} from '../scripts/ops/pr-risk-tier.mjs';

const SHA_A = 'a'.repeat(40);
const SHA_B = 'b'.repeat(40);
const SHA_BASE = 'c'.repeat(40);
const BOT = 'arcade-code-agent[bot]';
const REAL_CODEOWNERS = fs.readFileSync(path.resolve('.github/CODEOWNERS'), 'utf8');

const makeReview = ({ head = SHA_A, reviewer = 'claude-code', p0 = 0, p1 = 0, p2 = 0 } = {}) =>
  `Body\n\n<!-- pr-risk-review\nhead: ${head}\nreviewer: ${reviewer}\np0: ${p0}\np1: ${p1}\np2: ${p2}\n-->`;
const makePr = (over = {}) => ({
  number: 42, draft: false, head: { sha: SHA_A }, base: { ref: 'main', sha: SHA_BASE },
  user: { login: BOT }, body: makeReview(), ...over,
});
const makeFile = (filename, extra = {}) => ({ filename, status: 'modified', additions: 10, deletions: 2, changes: 12, ...extra });

test('classifyPath and classifyPr handle T0/T1/T2, renames, deletions, and case tricks', () => {
  const cases = [
    ['docs/antigravity-evaluation.md', 'T0'], ['docs/new-feature-plan.md', 'T0'], ['docs/x-audit.md', 'T0'],
    ['specs/foo/plan.md', 'T1'], ['docs/development.md', 'T1'], ['docs/sub/feature-plan.md', 'T1'],
    ['js/xp.js', 'T1'], ['', 'T1'], [null, 'T1'], ['/docs/a-plan.md', 'T1'], ['./docs/a-plan.md', 'T1'],
    ['docs//a-plan.md', 'T1'], ['docs/../docs/a-plan.md', 'T1'], ['DOCS/a-plan.md', 'T1'],
    ['docs/a-PLAN.md', 'T1'], ['docs/Antigravity-Evaluation.md', 'T1'],
    ['docs/ops/x-plan.md', 'T2'], ['docs/ch-network-maintenance-stage-prod-implementation-plan.md', 'T2'],
    ['docs/PROD-plan.md', 'T2'], ['docs/my-CHIPS-audit.md', 'T2'], ['docs/release-records.md', 'T2'],
    ['ws-server/server.mjs', 'T2'], ['WS-SERVER/server.mjs', 'T2'], ['ws-tests/a.mjs', 'T2'],
    ['shared/a.mjs', 'T2'], ['poker/a.js', 'T2'], ['mobile/a.js', 'T2'], ['supabase/001.sql', 'T2'],
    ['netlify/a.mjs', 'T2'], ['netlify.toml', 'T2'], ['_headers', 'T2'], ['infra/a', 'T2'],
    ['.github/CODEOWNERS', 'T2'], ['.claude/x', 'T2'], ['.specify/x', 'T2'], ['.agents/x', 'T2'],
    ['scripts/a.mjs', 'T2'], ['package.json', 'T2'], ['package-lock.json', 'T2'], ['AGENTS.md', 'T2'],
    ['agents.md', 'T2'], ['CLAUDE.md', 'T2'], ['REVIEW.md', 'T2'], ['skills.md', 'T2'],
    ['.gitattributes', 'T2'], ['.gitmodules', 'T2'], ['guard.config.json', 'T2'],
    ['specs/1159-x/spec.md', 'T2'], ['specs/1229-x/spec.md', 'T2'], ['docs/Secret-notes.md', 'T2'],
    ['tests/Billing.test.mjs', 'T2'], ['docs/../ws-server/a.mjs', 'T2'],
  ];
  for (const [p, expected] of cases) assert.equal(classifyPath(p), expected, String(p));

  assert.equal(classifyPr([makeFile('docs/moved-plan.md', { status: 'renamed', previous_filename: 'ws-server/old.mjs' })]).tier, 'T2');
  assert.equal(classifyPr([makeFile('scripts/old.mjs', { status: 'removed' })]).tier, 'T2');
  assert.equal(classifyPr([makeFile('docs/old-plan.md', { status: 'removed' })]).tier, 'T0');
});

test('CODEOWNERS single source of truth matches classifyPath across git ls-files and synthetic samples', () => {
  const rules = parseCodeowners(REAL_CODEOWNERS);
  assert.deepEqual(rules.filter((r) => r.owners.length === 0).map((r) => r.pattern), [...T0_CODEOWNERS_UNOWNED]);
  assert.deepEqual(rules.filter((r) => r.pattern.startsWith('/docs/*') && r.owners.includes('@krzysztofcal')).map((r) => r.pattern), [...T0_CODEOWNERS_REOWNED]);

  const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const synthetic = [
    'docs/antigravity-evaluation.md', 'docs/sample-plan.md', 'docs/sample-audit.md', 'docs/ops/x-plan.md',
    'docs/sub/x-plan.md', 'docs/prod-plan.md', 'docs/chips-plan.md', 'docs/escrow-audit.md',
    'DOCS/sample-plan.md', 'docs/sample-PLAN.md', 'specs/foo/plan.md', 'specs/1159-t/p.md',
    'ws-server/a.mjs', 'js/app.js', '.github/CODEOWNERS', 'docs/\u017c\u00f3\u0142w-plan.md',
  ];
  for (const p of [...tracked, ...synthetic]) {
    if (/[^\x20-\x7e]/.test(p)) {
      // Non-ASCII paths fail closed: never T0 and never surely owned.
      assert.notEqual(classifyPath(p), 'T0', p);
      assert.equal(isSurelyOwnedPath(rules, p), false, p);
      continue;
    }
    assert.equal(classifyPath(p) === 'T0', ownersFor(rules, p, { caseInsensitive: false }).length === 0, p);
  }
});

test('CODEOWNERS ? matches one non-slash character, like GitHub', () => {
  const rules = parseCodeowners('* @o\n/docs/a?.md\n');
  assert.deepEqual(ownersFor(rules, 'docs/ab.md'), []);
  assert.deepEqual(ownersFor(rules, 'docs/abc.md'), ['@o']);
  assert.equal(isSurelyOwnedPath(rules, 'docs/ab.md'), false);
  const astral = parseCodeowners('* @o\n/docs/*\n/docs/a??.md @o\n');
  assert.equal(isSurelyOwnedPath(astral, 'docs/a\u{1F600}.md'), false);
  assert.equal(isSurelyOwnedPath(astral, 'docs/abc.md'), true);
  assert.equal(isSurelyOwnedPath(rules, 'docs/z\u00f3\u0142w.md'), false);
});

test('non-ASCII paths are never T0 and fail closed in enforce', () => {
  assert.equal(classifyPath('docs/\u017c\u00f3\u0142w-plan.md'), 'T1');
  const codeownersContent = fs.readFileSync(path.resolve('.github/CODEOWNERS'), 'utf8');
  const head = 'a'.repeat(40);
  const pr = { draft: false, base: { ref: 'main' }, head: { sha: head }, user: { login: 'arcade-code-agent[bot]' },
    body: `<!-- pr-risk-review\nhead: ${head}\nreviewer: r\np0: 0\np1: 0\np2: 0\n-->` };
  for (const files of [[{ filename: 'docs/\u017c\u00f3\u0142w-plan.md', additions: 1, deletions: 0 }],
    [{ filename: 'docs/x-plan.md', previous_filename: 'docs/\u017c\u00f3\u0142w-plan.md', additions: 1, deletions: 0 }]]) {
    const r = evaluateGate({ mode: 'enforce', pr, files, codeownersContent });
    assert.equal(r.t0AutoMergeEligible, false);
    assert.equal(r.conclusion, 'failure');
  }
});

test('parseReviewRecord validates strictly and applies last block', () => {
  assert.deepEqual(parseReviewRecord(makeReview({ reviewer: 'claude-code' })), {
    ok: true, head: SHA_A, reviewer: 'claude-code', p0: 0, p1: 0, p2: 0, error: null,
  });
  const multi = `${makeReview({ head: SHA_B, p2: 2 })}\n\n${makeReview({ head: SHA_A, reviewer: 'codex' })}`;
  assert.equal(parseReviewRecord(multi).head, SHA_A);

  const invalid = [
    null, 'plain', `<!-- pr-risk-review\nhead: ${SHA_A}`,
    `${makeReview()}\n<!-- pr-risk-review\nhead: bad\nreviewer: x\np0: 0\np1: 0\np2: 0\n-->`,
    makeReview({ head: 'abc' }), makeReview({ head: SHA_A.toUpperCase() }),
    makeReview({ reviewer: '' }), makeReview({ reviewer: 'r'.repeat(201) }),
    makeReview({ p0: -1 }), makeReview({ p1: '1.5' }), makeReview({ p2: '01' }), makeReview({ p2: 'none' }),
    `<!-- pr-risk-review\nhead: ${SHA_A}\nreviewer: x\np0: 0\np1: 0\n-->`,
    `<!-- pr-risk-review\nhead: ${SHA_A}\nreviewer: x\np0: 0\np1: 0\np2: 0\nextra: 1\n-->`,
    `<!-- pr-risk-review\nhead: ${SHA_A}\nreviewer: x\np0: 0\np1: 0\np2: 0\np2: 0\n-->`,
  ];
  for (const body of invalid) assert.equal(parseReviewRecord(body).ok, false);
});

test('evaluateGate enforces real CODEOWNERS ownership, T0 eligibility, case variants, renames, and shadow mode', () => {
  const t0 = [makeFile('docs/sample-plan.md')];
  const table = [
    ['T0 eligible', makePr(), t0, false, REAL_CODEOWNERS, 'T0', true, false, 'success'],
    ['draft', makePr({ draft: true }), t0, false, REAL_CODEOWNERS, 'T0', false, false, 'failure'],
    ['wrong base', makePr({ base: { ref: 'dev' } }), t0, false, REAL_CODEOWNERS, 'T0', false, false, 'failure'],
    ['wrong author', makePr({ user: { login: 'krzysztofcal' } }), t0, false, REAL_CODEOWNERS, 'T0', false, false, 'failure'],
    ['stale head', makePr({ body: makeReview({ head: SHA_B }) }), t0, false, REAL_CODEOWNERS, 'T0', false, false, 'failure'],
    ['p2>0', makePr({ body: makeReview({ p2: 1 }) }), t0, false, REAL_CODEOWNERS, 'T0', false, false, 'failure'],
    ['no record', makePr({ body: 'none' }), t0, false, REAL_CODEOWNERS, 'T0', false, false, 'failure'],
    ['>20 files', makePr(), Array.from({ length: 21 }, (_, i) => makeFile(`docs/d-${i}-plan.md`)), false, REAL_CODEOWNERS, 'T1', false, false, 'failure'],
    ['>800 lines', makePr(), [makeFile('docs/big-plan.md', { additions: 801, deletions: 0, changes: 801 })], false, REAL_CODEOWNERS, 'T1', false, false, 'failure'],
    ['truncated', makePr(), t0, true, REAL_CODEOWNERS, 'T1', false, false, 'failure'],
    ['empty files', makePr(), [], false, REAL_CODEOWNERS, 'T1', false, false, 'failure'],
    ['T1 owned', makePr(), [makeFile('js/xp.js')], false, REAL_CODEOWNERS, 'T1', false, true, 'success'],
    ['T2 owned', makePr(), [makeFile('ws-server/server.mjs')], false, REAL_CODEOWNERS, 'T2', false, true, 'success'],
    ['T0 owned consistency', makePr(), t0, false, '* @krzysztofcal\n', 'T0', false, true, 'success'],
    ['case-variant T2 Foo-PROD-plan', makePr({ body: 'none' }), [makeFile('docs/Foo-PROD-plan.md')], false, REAL_CODEOWNERS, 'T2', false, false, 'failure'],
    ['case-variant T1 foo-Plan', makePr(), [makeFile('docs/foo-Plan.md')], false, REAL_CODEOWNERS, 'T1', false, false, 'failure'],
    ['removed owned', makePr({ body: 'none' }), [makeFile('ws-server/old.mjs', { status: 'removed' })], false, REAL_CODEOWNERS, 'T2', false, true, 'success'],
    ['removed unowned T0', makePr(), [makeFile('docs/old-plan.md', { status: 'removed' })], false, REAL_CODEOWNERS, 'T0', true, false, 'success'],
    ['missing CODEOWNERS T0', makePr(), t0, false, '', 'T0', false, false, 'failure'],
    ['missing CODEOWNERS T2', makePr(), [makeFile('ws-server/server.mjs')], false, '', 'T2', false, false, 'failure'],
  ];

  for (const [label, pr, files, truncated, codeownersContent, tier, eligible, ownerReq, verdict] of table) {
    const enf = evaluateGate({ mode: 'enforce', pr, files, truncated, codeownersContent });
    assert.equal(enf.tier, tier, label);
    assert.equal(enf.t0AutoMergeEligible, eligible, label);
    assert.equal(enf.ownerReviewRequired, ownerReq, label);
    assert.equal(enf.conclusion, verdict, label);

    const shd = evaluateGate({ mode: 'shadow', pr, files, truncated, codeownersContent });
    assert.equal(shd.conclusion, 'success', `${label} shadow`);
    assert.match(shd.summary[0], new RegExp(`enforce would decide: ${verdict}`), label);
  }

  // Rename out of owned path into unowned T0 fails closed with exact bypass/split guidance
  assert.equal(isSurelyOwnedPath(parseCodeowners(REAL_CODEOWNERS), 'docs/Foo-PROD-plan.md'), false);
  const renameOut = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('docs/x-plan.md', { status: 'renamed', previous_filename: 'netlify/functions/x.js' })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(renameOut.tier, 'T2');
  assert.equal(renameOut.ownerReviewRequired, false);
  assert.equal(renameOut.conclusion, 'failure');
  assert.ok(renameOut.summary.some((s) => s.includes('split the PR or the OWNER merges via bypass')));
});

test('renderDecisionPacket sanitizes HTML/backticks, caps listed files at 10, and never echoes raw PR body', () => {
  const sentinel = 'RAW_PR_BODY_SENTINEL_123';
  const pr = makePr({ body: `${sentinel}\n${makeReview({ reviewer: 'rev<!--x--!>`<script>' })}` });
  const t0 = evaluateGate({ mode: 'enforce', pr, files: [makeFile('docs/ok-plan.md')], codeownersContent: REAL_CODEOWNERS });
  const p0 = renderDecisionPacket(t0, pr, 'enforce');
  assert.ok(p0.startsWith(GATE_MARKER) && !p0.includes(sentinel));
  assert.ok(p0.includes('OWNER review required by CODEOWNERS: no'));
  assert.ok(p0.includes('Coordinator may enable auto-merge (squash) as arcade-code-agent[bot]'));
  assert.ok(!p0.slice(GATE_MARKER.length).includes('<') && !p0.slice(GATE_MARKER.length).includes('>') && p0.includes('rev!--x--!script'));

  const many = Array.from({ length: 12 }, (_, i) => makeFile(`js/\`x\`<!--${i}--!>.js`));
  const t1 = evaluateGate({ mode: 'enforce', pr, files: many, codeownersContent: REAL_CODEOWNERS });
  const p1 = renderDecisionPacket(t1, pr, 'enforce');
  assert.ok(p1.includes('OWNER review required by CODEOWNERS: yes'));
  assert.ok(p1.includes('`js/x!--0--!.js`') && p1.includes('... and 2 more'));
});

test('runGate reads base CODEOWNERS via API, checks base/head SHAs, tolerates 403 comment, and fails closed', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-risk-gate-'));
  try {
    const eventPath = path.join(dir, 'event.json');
    const summaryPath = path.join(dir, 'summary.md');
    fs.writeFileSync(eventPath, JSON.stringify({ pull_request: { number: 42, head: { sha: SHA_A } } }));
    const env = {
      GITHUB_REPOSITORY: 'krzysztofcal/arcadePlatform', GITHUB_TOKEN: 'tok',
      GITHUB_EVENT_PATH: eventPath, GITHUB_STEP_SUMMARY: summaryPath,
      PR_RISK_GATE_MODE: 'enforce', PR_RISK_GATE_BASE_SHA: SHA_BASE,
    };
    const seen = [];
    const mockFetch = ({ existing = [], codeowners = REAL_CODEOWNERS, contentsStatus = 200, commentStatus = 201 } = {}) =>
      async (url, init = {}) => {
        const method = init.method || 'GET';
        seen.push(`${method} ${url}`);
        if (url.endsWith('/pulls/42')) return Response.json(makePr());
        if (url.includes('/pulls/42/files')) return Response.json([makeFile('docs/a-plan.md')]);
        if (url.includes('/contents/.github/CODEOWNERS')) {
          if (contentsStatus !== 200) return new Response('err', { status: contentsStatus });
          return Response.json({ encoding: 'base64', content: Buffer.from(codeowners, 'utf8').toString('base64') });
        }
        if (url.includes('/issues/42/comments') && method === 'GET') return Response.json(existing);
        if (commentStatus >= 400) return new Response('comment err', { status: commentStatus });
        return Response.json({ id: 777 }, { status: commentStatus });
      };

    const res = await runGate({ env, fetchImpl: mockFetch() });
    assert.equal(res.result.conclusion, 'success');
    assert.ok(seen.some((s) => s.endsWith(`/contents/.github/CODEOWNERS?ref=${SHA_BASE}`)));
    assert.ok(seen.some((s) => s.startsWith('POST ') && s.endsWith('/issues/42/comments')));
    assert.ok(fs.readFileSync(summaryPath, 'utf8').includes(GATE_MARKER));

    seen.length = 0;
    await runGate({ env, fetchImpl: mockFetch({ existing: [{ id: 777, user: { login: 'github-actions[bot]' }, body: `${GATE_MARKER}\nold` }] }) });
    assert.ok(seen.some((s) => s.startsWith('PATCH ') && s.endsWith('/issues/comments/777')));

    // Base API CODEOWNERS overrides local .github/CODEOWNERS (PR-modified local file is ignored)
    const apiOwned = await runGate({ env, fetchImpl: mockFetch({ codeowners: '* @krzysztofcal\n' }) });
    assert.equal(apiOwned.result.ownerReviewRequired, true);
    assert.equal(apiOwned.result.t0AutoMergeEligible, false);

    // Contents API error -> empty CODEOWNERS -> enforce failure (fail closed)
    const missing = await runGate({ env, fetchImpl: mockFetch({ contentsStatus: 500 }) });
    assert.equal(missing.result.codeownersValid, false);
    assert.equal(missing.result.conclusion, 'failure');

    // Fork PR 403 on comment POST/PATCH -> logs to step summary & stderr, keeps conclusion without throwing
    const forkSummary = path.join(dir, 'fork-summary.md');
    const forkPass = await runGate({ env: { ...env, GITHUB_STEP_SUMMARY: forkSummary }, fetchImpl: mockFetch({ commentStatus: 403 }) });
    assert.equal(forkPass.result.conclusion, 'success');
    assert.match(fs.readFileSync(forkSummary, 'utf8'), /HTTP 403/);
    const forkFail = await runGate({ env: { ...env, GITHUB_STEP_SUMMARY: forkSummary }, fetchImpl: mockFetch({ contentsStatus: 404, commentStatus: 403 }) });
    assert.equal(forkFail.result.conclusion, 'failure');

    // Non-403 comment error still throws
    await assert.rejects(() => runGate({ env, fetchImpl: mockFetch({ commentStatus: 500 }) }), /GitHub API POST/);

    // Base SHA mismatch throws
    await assert.rejects(
      () => runGate({ env: { ...env, PR_RISK_GATE_BASE_SHA: SHA_B }, fetchImpl: mockFetch() }),
      /differs from PR_RISK_GATE_BASE_SHA/
    );

    const staleEvent = path.join(dir, 'stale.json');
    fs.writeFileSync(staleEvent, JSON.stringify({ pull_request: { number: 42, head: { sha: SHA_B } } }));
    await assert.rejects(() => runGate({ env: { ...env, GITHUB_EVENT_PATH: staleEvent }, fetchImpl: mockFetch() }), /differs from event head SHA/);
    await assert.rejects(() => runGate({ env, fetchImpl: async () => new Response('err', { status: 500 }) }), /GitHub API GET/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
