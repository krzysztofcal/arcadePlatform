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
    ['specs/foo/plan.md', 'T0'], ['docs/development.md', 'T1'], ['docs/sub/feature-plan.md', 'T1'],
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
  assert.deepEqual(rules.filter((r) => r.pattern !== '*' && r.owners.includes('@krzysztofcal')).map((r) => r.pattern), [...T0_CODEOWNERS_REOWNED]);

  const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const synthetic = [
    'docs/antigravity-evaluation.md', 'docs/sample-plan.md', 'docs/sample-audit.md', 'docs/ops/x-plan.md',
    'docs/sub/x-plan.md', 'docs/prod-plan.md', 'docs/chips-plan.md', 'docs/escrow-audit.md',
    'DOCS/sample-plan.md', 'docs/sample-PLAN.md', 'specs/foo/plan.md', 'specs/1159-t/p.md',
    'specs/1229-t/p.md', 'specs/001-x/operation-note.md', 'specs/001-x/activation.md', 'specs/001-x/incident.md',
    'specs/001-x/legal.md', 'specs/001-x/privacy.md', 'specs/001-x/terms.md', 'specs/001-x/consent.md',
    'tests/new.test.mjs', 'scripts/test-all.mjs', 'css/portal.css', 'js/app.js', 'js/auth/a.js',
    'js/chips/a.js', 'js/vendor/a.js', 'js/xp/a.js', 'js/core/a.js', 'js/admin-page.js',
    'js/ui/xp-overlay.js', 'assets/a.webp', 'img/a.png', 'img/a.svg',
    'ws-server/a.mjs', '.github/CODEOWNERS', 'docs/\u017c\u00f3\u0142w-plan.md',
  ];
  const isUnownedDirNonT0Exception = (p) => {
    const t = classifyPath(p);
    if (t === 'T0') return false;
    // Unowned lane directories also hold non-T0 files not covered by CODEOWNERS re-owns
    // (e.g. js/games.json, non-.md files in specs/ without keywords, T2-keyword files in tests/);
    // evaluateGate catches them via unownedNonT0Count and fails closed unless OWNER approved HEAD.
    const lower = p.toLowerCase();
    const jsReowned = ['js/auth/', 'js/chips/', 'js/vendor/', 'js/xp/', 'js/core/'].some((d) => lower.startsWith(d));
    const specsReowned = lower.startsWith('specs/1159-') || lower.startsWith('specs/1229-') ||
      ['prod', 'release', 'deploy', 'restart', 'recovery', 'disaster', 'runbook', 'vps',
        'ledger', 'migration', 'secret', 'billing', 'security', 'csp', 'guard',
        'operation', 'activation', 'incident', 'legal', 'privacy', 'terms', 'consent',
        'chips', 'escrow'].some((w) => lower.includes(w));
    return (p.startsWith('js/') && !p.endsWith('.js') && !jsReowned) ||
      (p.startsWith('specs/') && !p.endsWith('.md') && !p.endsWith('.svg') && !specsReowned) ||
      (p.startsWith('tests/') && t === 'T2');
  };
  for (const p of [...tracked, ...synthetic]) {
    if (/[^\x20-\x7e]/.test(p)) {
      // Non-ASCII paths fail closed: never T0 and never surely owned.
      assert.notEqual(classifyPath(p), 'T0', p);
      assert.equal(isSurelyOwnedPath(rules, p), false, p);
      continue;
    }
    const unowned = ownersFor(rules, p, { caseInsensitive: false }).length === 0;
    if (classifyPath(p) === 'T0') {
      assert.equal(unowned, true, p);
    } else if (isUnownedDirNonT0Exception(p)) {
      assert.equal(unowned, true, p);
    } else {
      assert.equal(unowned, false, p);
    }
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

  const many = Array.from({ length: 12 }, (_, i) => makeFile(`js/xp/\`x\`<!--${i}--!>.js`));
  const t1 = evaluateGate({ mode: 'enforce', pr, files: many, codeownersContent: REAL_CODEOWNERS });
  const p1 = renderDecisionPacket(t1, pr, 'enforce');
  assert.ok(p1.includes('OWNER review required by CODEOWNERS: yes'));
  assert.ok(p1.includes('`js/xp/x!--0--!.js`') && p1.includes('... and 2 more'));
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

test('T0 docs lane admits safe specs/**/*.md and rejects operational/1159/1229 specs', () => {
  assert.equal(classifyPath('specs/001-feature/spec.md'), 'T0');
  assert.equal(classifyPath('specs/001-feature/operation-guide.md'), 'T1');
  assert.equal(classifyPath('specs/001-feature/activation.md'), 'T1');
  assert.equal(classifyPath('specs/001-feature/incident.md'), 'T1');
  assert.equal(classifyPath('specs/001-feature/legal.md'), 'T1');
  assert.equal(classifyPath('specs/001-feature/privacy.md'), 'T1');
  assert.equal(classifyPath('specs/001-feature/terms.md'), 'T1');
  assert.equal(classifyPath('specs/001-feature/consent.md'), 'T1');
  assert.equal(classifyPath('specs/001-feature/prod-notes.md'), 'T1');
  assert.equal(classifyPath('specs/1159-ci/spec.md'), 'T2');
  assert.equal(classifyPath('specs/1229-id/spec.md'), 'T2');

  const pr = makePr();
  const ok = evaluateGate({
    mode: 'enforce',
    pr,
    files: [makeFile('specs/001-feature/spec.md', { status: 'added', additions: 20, deletions: 0, changes: 20 })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(ok.tier, 'T0');
  assert.deepEqual(ok.classification.lanes, ['docs']);
  assert.equal(ok.t0AutoMergeEligible, true);
  assert.equal(ok.conclusion, 'success');
  assert.match(renderDecisionPacket(ok, pr, 'enforce'), /\*\*T0 lanes:\*\* docs/);

  const ownedOperational = evaluateGate({
    mode: 'enforce',
    pr,
    files: [makeFile('specs/001-feature/activation.md')],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(ownedOperational.tier, 'T1');
  assert.equal(ownedOperational.ownerReviewRequired, true);
  assert.equal(ownedOperational.t0AutoMergeEligible, false);

  for (const legalSpec of [
    'specs/001-feature/legal.md', 'specs/001-feature/privacy.md',
    'specs/001-feature/terms.md', 'specs/001-feature/consent.md',
  ]) {
    const res = evaluateGate({ mode: 'enforce', pr, files: [makeFile(legalSpec)], codeownersContent: REAL_CODEOWNERS });
    assert.equal(res.tier, 'T1', legalSpec);
    assert.equal(res.ownerReviewRequired, true, legalSpec);
    assert.equal(res.t0AutoMergeEligible, false, legalSpec);
  }
});

test('T0 tests lane accepts added tests/** and valid scripts/test-all.mjs additions, rejecting modifications/removals', () => {
  const validTestAllPatch = [
    '@@ -31,3 +31,5 @@ run("node", ["--test", "tests/a.test.mjs"], "a");',
    ' run("node", ["--test", "tests/b.test.mjs"], "b");',
    '+run("node", ["tests/new-unit.test.mjs"], "new-unit");',
    '+run("node", ["--test", "tests/sub/feature-1.test.mjs"], "feature-1");',
  ].join('\n');

  const okPr = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [
      makeFile('tests/new-unit.test.mjs', { status: 'added', additions: 30, deletions: 0, changes: 30 }),
      makeFile('scripts/test-all.mjs', { status: 'modified', additions: 2, deletions: 0, changes: 2, patch: validTestAllPatch }),
    ],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(okPr.tier, 'T0');
  assert.deepEqual(okPr.classification.lanes, ['tests']);
  assert.equal(okPr.t0AutoMergeEligible, true);
  assert.equal(okPr.conclusion, 'success');

  // Reject: modified test file -> T1 and fail closed in enforce (unowned non-T0)
  const modifiedTest = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('tests/existing.test.mjs', { status: 'modified' })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(modifiedTest.tier, 'T1');
  assert.equal(modifiedTest.t0AutoMergeEligible, false);
  assert.equal(modifiedTest.conclusion, 'failure');

  // Reject: renamed / previous_filename on tests/** or cross-lane renames
  for (const renamedFile of [
    makeFile('tests/b.test.mjs', { status: 'renamed', previous_filename: 'tests/a.test.mjs' }),
    makeFile('tests/b.test.mjs', { status: 'added', previous_filename: 'tests/a.test.mjs' }),
    makeFile('docs/x-plan.md', { status: 'renamed', previous_filename: 'tests/existing.test.mjs' }),
    makeFile('specs/001-a/x.md', { status: 'renamed', previous_filename: 'scripts/test-all.mjs' }),
    makeFile('docs/x-plan.md', { status: 'renamed', previous_filename: 'css/a.css' }),
  ]) {
    const res = evaluateGate({ mode: 'enforce', pr: makePr(), files: [renamedFile], codeownersContent: REAL_CODEOWNERS });
    assert.equal(res.tier, 'T1', `${renamedFile.previous_filename} -> ${renamedFile.filename}`);
    assert.equal(res.t0AutoMergeEligible, false, `${renamedFile.previous_filename} -> ${renamedFile.filename}`);
    assert.equal(res.conclusion, 'failure', `${renamedFile.previous_filename} -> ${renamedFile.filename}`);
  }

  // Reject: removed line in scripts/test-all.mjs -> T1, fail closed
  const removedLinePatch = [
    '@@ -31,2 +31,2 @@',
    '-run("node", ["--test", "tests/a.test.mjs"], "a");',
    '+run("node", ["--test", "tests/b.test.mjs"], "b");',
  ].join('\n');
  const removedInTestAll = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('scripts/test-all.mjs', { patch: removedLinePatch })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(removedInTestAll.tier, 'T1');
  assert.equal(removedInTestAll.conclusion, 'failure');

  // Reject: missing patch or disallowed line in scripts/test-all.mjs
  for (const badFile of [
    makeFile('scripts/test-all.mjs'),
    makeFile('scripts/test-all.mjs', { patch: '@@ -1,1 +1,2 @@\n+console.log("x");' }),
    makeFile('scripts/test-all.mjs', { patch: '@@ -1,1 +1,2 @@\n+run("node", ["tests/../evil.test.mjs"], "evil");' }),
  ]) {
    const res = evaluateGate({ mode: 'enforce', pr: makePr(), files: [badFile], codeownersContent: REAL_CODEOWNERS });
    assert.equal(res.tier, 'T1');
    assert.equal(res.conclusion, 'failure');
  }
});

test('T0 frontend lane enforces path exclusions, patch content checks, svg exclusion, and lane size limits', async () => {
  const cleanCss = makeFile('css/portal.css', {
    status: 'modified', additions: 2, deletions: 1, changes: 3,
    patch: '@@ -1,1 +1,2 @@\n-body{color:#000}\n+body{color:#111}\n+.card{padding:8px}',
  });
  const cleanJs = makeFile('js/portal.js', {
    status: 'modified', additions: 4, deletions: 0, changes: 4,
    patch: '@@ -1,1 +1,5 @@\n+// safe comment\n+const fn = () => {};\n+setTimeout(fn, 10);\n+klog("// ready");',
  });
  const cleanWebp = makeFile('assets/avatars/arcade/new.webp', { status: 'added', additions: 0, deletions: 0, changes: 0 });
  const cleanPng = makeFile('img/games/badge.png', { status: 'added', additions: 0, deletions: 0, changes: 0 });

  const okPr = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [cleanCss, cleanJs, cleanWebp, cleanPng],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(okPr.tier, 'T0');
  assert.deepEqual(okPr.classification.lanes, ['frontend']);
  assert.equal(okPr.t0AutoMergeEligible, true);
  assert.equal(okPr.conclusion, 'success');

  // Reject: URL, protocol-relative URL, and other forbidden tokens in js/css added lines, or missing patch
  for (const badPatch of [
    '@@ -1,1 +1,2 @@\n+const u = "https://evil.example/x.js";',
    '@@ -1,1 +1,2 @@\n+const u = "//evil.example/x.js";',
    "@@ -1,1 +1,2 @@\n+const u = '//evil.example/x.js';",
    '@@ -1,1 +1,2 @@\n+const u = `//evil.example/x.js`;',
    '@@ -1,1 +1,2 @@\n+Function?.("return 1")();',
    '@@ -1,1 +1,2 @@\n+(0, Function)("return 1")();',
    '@@ -1,1 +1,2 @@\n+new (Function)("return 1")();',
    '@@ -1,1 +1,2 @@\n+setTimeout?.("run()", 0);',
    '@@ -1,1 +1,2 @@\n+/* c */ import x from "./x.js";',
    '@@ -1,1 +1,2 @@\n+const a = 1; export { a };',
    '@@ -1,1 +1,4 @@\n+setTimeout(\n+  "doSomething()",\n+  0);',
    "@@ -1,1 +1,3 @@\n+setInterval(\n+  'tick()', 100);",
    '@@ -1,1 +1,2 @@\n+el.href = "javascript:void(0)";',
    '@@ -1,1 +1,2 @@\n+el.href = "VBScript:x";',
    '@@ -1,1 +1,2 @@\n+el.src = "data:text/html,<b>x</b>";',
    '@@ -1,1 +1,2 @@\n+.bg{background:url("data:image/svg+xml,x")}',
    '@@ -1,1 +1,2 @@\n+el.src = "data:application/javascript,x";',
    '@@ -1,1 +1,2 @@\n+const u = "//[::1]/x.js";',
    '@@ -1,1 +1,2 @@\n+eval("1+1");',
    '@@ -1,1 +1,2 @@\n+(0, eval)("1+1");',
    '@@ -1,1 +1,2 @@\n+Function("return 1")();',
    '@@ -1,1 +1,2 @@\n+new Function("return 1");',
    '@@ -1,1 +1,2 @@\n+import x from "./x.js";',
    '@@ -1,1 +1,2 @@\n+export const x = 1;',
    '@@ -1,1 +1,2 @@\n+setTimeout("x()", 0);',
    "@@ -1,1 +1,2 @@\n+setInterval('x()', 10);",
    '@@ -1,1 +1,2 @@\n+setTimeout(`x()`, 10);',
    '@@ -1,1 +1,2 @@\n+document.write("x");',
    '@@ -1,1 +1,2 @@\n+const c = document.cookie;',
    '@@ -1,1 +1,2 @@\n+el.innerHTML = "x";',
    '@@ -1,1 +1,2 @@\n+el.insertAdjacentHTML("beforeend", "x");',
    '@@ -1,1 +1,2 @@\n+el.outerHTML = "x";',
    '@@ -1,1 +1,2 @@\n+iframe.srcdoc = "<p>x</p>";',
    '@@ -1,1 +1,2 @@\n+console.log("debug");',
    '@@ -1,1 +1,2 @@\n+import("./x.js");',
    '@@ -1,1 +1,2 @@\n+const s = "<SCRIPT>";',
    undefined,
  ]) {
    const badRes = evaluateGate({
      mode: 'enforce',
      pr: makePr(),
      files: [makeFile('js/portal.js', { patch: badPatch })],
      codeownersContent: REAL_CODEOWNERS,
    });
    assert.equal(badRes.tier, 'T1', String(badPatch));
    assert.equal(badRes.conclusion, 'failure', String(badPatch));
  }

  const badCssUrl = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('css/portal.css', { patch: '@@ -1,1 +1,2 @@\n+.bg{background:url(//evil.example/bg.png)}' })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(badCssUrl.tier, 'T1');
  assert.equal(badCssUrl.conclusion, 'failure');

  // Reject: excluded js directories, keyword dirs/filenames, and svg images (surely owned by CODEOWNERS)
  const rules = parseCodeowners(REAL_CODEOWNERS);
  for (const excludedPath of [
    'js/auth/helper.js', 'js/vendor/lib.js', 'js/xp/score.js', 'js/core/app.js',
    'js/consent-banner.js', 'js/admin-helper.js', 'js/admin/helper.js', 'js/ui/xp-overlay.js',
    'specs/001-prod/spec.md', 'img/games/icon.svg',
  ]) {
    assert.equal(classifyPath(excludedPath), 'T1', excludedPath);
    assert.equal(isSurelyOwnedPath(rules, excludedPath), true, excludedPath);
    const res = evaluateGate({
      mode: 'enforce',
      pr: makePr(),
      files: [makeFile(excludedPath, { patch: '@@ -1,1 +1,2 @@\n+klog("ok");' })],
      codeownersContent: REAL_CODEOWNERS,
    });
    assert.equal(res.ownerReviewRequired, true, excludedPath);
    assert.equal(res.t0AutoMergeEligible, false, excludedPath);
  }
  assert.equal(classifyPath('js/chips/client.js'), 'T2');

  // Gate run with only js/admin/helper.js or specs/001-prod/spec.md never reports t0AutoMergeEligible
  const ownedDirDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-risk-gate-owned-dir-'));
  try {
    const eventPath = path.join(ownedDirDir, 'event.json');
    fs.writeFileSync(eventPath, JSON.stringify({ pull_request: { number: 42, head: { sha: SHA_A } } }));
    const env = {
      GITHUB_REPOSITORY: 'krzysztofcal/arcadePlatform', GITHUB_TOKEN: 'tok',
      GITHUB_EVENT_PATH: eventPath, PR_RISK_GATE_MODE: 'enforce', PR_RISK_GATE_BASE_SHA: SHA_BASE,
    };
    for (const ownedFile of ['js/admin/helper.js', 'specs/001-prod/spec.md']) {
      const gateRun = await runGate({
        env,
        fetchImpl: async (url, init = {}) => {
          const method = init.method || 'GET';
          if (url.endsWith('/pulls/42')) return Response.json(makePr());
          if (url.includes('/pulls/42/files')) return Response.json([makeFile(ownedFile, { patch: '@@ -1,1 +1,2 @@\n+ok' })]);
          if (url.includes('/contents/.github/CODEOWNERS')) {
            return Response.json({ encoding: 'base64', content: Buffer.from(REAL_CODEOWNERS, 'utf8').toString('base64') });
          }
          if (url.includes('/issues/42/comments') && method === 'GET') return Response.json([]);
          return Response.json({ id: 999 }, { status: 201 });
        },
      });
      assert.equal(gateRun.result.tier, 'T1', ownedFile);
      assert.equal(gateRun.result.ownerReviewRequired, true, ownedFile);
      assert.equal(gateRun.result.t0AutoMergeEligible, false, ownedFile);
    }
  } finally {
    fs.rmSync(ownedDirDir, { recursive: true, force: true });
  }

  // Reject: oversized frontend change (>10 files or >300 lines), while 10 files / 300 lines passes
  const tenFilesAt300 = Array.from({ length: 10 }, (_, i) =>
    makeFile(`css/f-${i}.css`, { additions: 30, deletions: 0, changes: 30, patch: '@@ -1,1 +1,2 @@\n+.a{color:#000}' })
  );
  const boundaryOk = evaluateGate({ mode: 'enforce', pr: makePr(), files: tenFilesAt300, codeownersContent: REAL_CODEOWNERS });
  assert.equal(boundaryOk.tier, 'T0');
  assert.equal(boundaryOk.t0AutoMergeEligible, true);

  const elevenFiles = [...tenFilesAt300, makeFile('css/f-10.css', { additions: 1, deletions: 0, changes: 1, patch: '@@ -1,1 +1,2 @@\n+.b{color:#000}' })];
  const tooManyFiles = evaluateGate({ mode: 'enforce', pr: makePr(), files: elevenFiles, codeownersContent: REAL_CODEOWNERS });
  assert.equal(tooManyFiles.tier, 'T1');
  assert.equal(tooManyFiles.conclusion, 'failure');

  const over300Lines = [
    makeFile('css/big-a.css', { additions: 200, deletions: 0, changes: 200, patch: '@@ -1,1 +1,2 @@\n+.a{color:#000}' }),
    makeFile('css/big-b.css', { additions: 101, deletions: 0, changes: 101, patch: '@@ -1,1 +1,2 @@\n+.b{color:#000}' }),
  ];
  const tooManyLines = evaluateGate({ mode: 'enforce', pr: makePr(), files: over300Lines, codeownersContent: REAL_CODEOWNERS });
  assert.equal(tooManyLines.tier, 'T1');
  assert.equal(tooManyLines.conclusion, 'failure');
});

test('evaluateGate and runGate support OWNER approval on current HEAD for unowned non-T0 PRs', async () => {
  const unownedNonT0 = [makeFile('tests/existing.test.mjs', { status: 'modified' })];
  const pr = makePr({ body: 'no review record needed when OWNER approved' });

  // Old head approval fails in enforce
  const staleApproval = evaluateGate({
    mode: 'enforce',
    pr,
    files: unownedNonT0,
    codeownersContent: REAL_CODEOWNERS,
    reviews: [{ user: { login: 'krzysztofcal' }, state: 'APPROVED', commit_id: SHA_B }],
  });
  assert.equal(staleApproval.ownerApproved, false);
  assert.equal(staleApproval.ownerApprovalUsed, false);
  assert.equal(staleApproval.conclusion, 'failure');

  // Non-OWNER approval fails in enforce
  const nonOwner = evaluateGate({
    mode: 'enforce',
    pr,
    files: unownedNonT0,
    codeownersContent: REAL_CODEOWNERS,
    reviews: [{ user: { login: 'someone-else' }, state: 'APPROVED', commit_id: SHA_A }],
  });
  assert.equal(nonOwner.ownerApproved, false);
  assert.equal(nonOwner.conclusion, 'failure');

  // Approval superseded by CHANGES_REQUESTED fails
  const changesRequested = evaluateGate({
    mode: 'enforce',
    pr,
    files: unownedNonT0,
    codeownersContent: REAL_CODEOWNERS,
    reviews: [
      { user: { login: 'krzysztofcal' }, state: 'APPROVED', commit_id: SHA_A },
      { user: { login: 'krzysztofcal' }, state: 'CHANGES_REQUESTED', commit_id: SHA_A },
    ],
  });
  assert.equal(changesRequested.ownerApproved, false);
  assert.equal(changesRequested.conclusion, 'failure');

  // Current head approval by krzysztofcal succeeds in enforce (even with subsequent COMMENTED review)
  const headApproval = evaluateGate({
    mode: 'enforce',
    pr,
    files: unownedNonT0,
    codeownersContent: REAL_CODEOWNERS,
    reviews: [
      { user: { login: 'krzysztofcal' }, state: 'APPROVED', commit_id: SHA_A },
      { user: { login: 'krzysztofcal' }, state: 'COMMENTED', commit_id: SHA_A },
    ],
  });
  assert.equal(headApproval.t0AutoMergeEligible, false);
  assert.equal(headApproval.ownerReviewRequired, false);
  assert.equal(headApproval.ownerApproved, true);
  assert.equal(headApproval.ownerApprovalUsed, true);
  assert.equal(headApproval.conclusion, 'success');
  const comment = renderDecisionPacket(headApproval, pr, 'enforce');
  assert.match(comment, /\*\*OWNER approval:\*\* yes \(krzysztofcal approved HEAD\)/);

  // Shadow mode remains success regardless, reporting enforce verdict
  const shadowNoApproval = evaluateGate({
    mode: 'shadow',
    pr,
    files: unownedNonT0,
    codeownersContent: REAL_CODEOWNERS,
    reviews: [{ user: { login: 'krzysztofcal' }, state: 'APPROVED', commit_id: SHA_B }],
  });
  assert.equal(shadowNoApproval.conclusion, 'success');
  assert.match(shadowNoApproval.summary[0], /enforce would decide: failure/);

  // runGate fetches /pulls/42/reviews when unowned and not T0-eligible
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-risk-gate-rev-'));
  try {
    const eventPath = path.join(dir, 'event.json');
    fs.writeFileSync(eventPath, JSON.stringify({ pull_request: { number: 42, head: { sha: SHA_A } } }));
    const env = {
      GITHUB_REPOSITORY: 'krzysztofcal/arcadePlatform', GITHUB_TOKEN: 'tok',
      GITHUB_EVENT_PATH: eventPath, PR_RISK_GATE_MODE: 'enforce', PR_RISK_GATE_BASE_SHA: SHA_BASE,
    };
    const mockFetch = (reviews) => async (url, init = {}) => {
      const method = init.method || 'GET';
      if (url.endsWith('/pulls/42')) return Response.json(pr);
      if (url.includes('/pulls/42/files')) return Response.json(unownedNonT0);
      if (url.includes('/pulls/42/reviews')) return Response.json(reviews);
      if (url.includes('/contents/.github/CODEOWNERS')) {
        return Response.json({ encoding: 'base64', content: Buffer.from(REAL_CODEOWNERS, 'utf8').toString('base64') });
      }
      if (url.includes('/issues/42/comments') && method === 'GET') return Response.json([]);
      return Response.json({ id: 888 }, { status: 201 });
    };

    const passRun = await runGate({ env, fetchImpl: mockFetch([{ user: { login: 'krzysztofcal' }, state: 'APPROVED', commit_id: SHA_A }]) });
    assert.equal(passRun.result.conclusion, 'success');
    assert.equal(passRun.result.ownerApprovalUsed, true);

    const failRun = await runGate({ env, fetchImpl: mockFetch([{ user: { login: 'krzysztofcal' }, state: 'APPROVED', commit_id: SHA_B }]) });
    assert.equal(failRun.result.conclusion, 'failure');
    assert.equal(failRun.result.ownerApprovalUsed, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
