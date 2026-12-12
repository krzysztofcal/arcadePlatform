import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { test } from 'node:test';
import {
  GATE_MARKER,
  T0_CODEOWNERS_REOWNED,
  T0_CODEOWNERS_UNOWNED,
  classifyPath,
  classifyPr,
  evaluateGate,
  isSurelyOwnedPath,
  ownersFor,
  parseCodeowners,
  parseReviewRecord,
  renderDecisionPacket,
  runGate,
} from '../scripts/ops/pr-risk-tier.mjs';

const REAL_CODEOWNERS = fs.readFileSync(path.resolve('.github/CODEOWNERS'), 'utf8');

const VALID_SHA = 'a'.repeat(40);
const OTHER_SHA = 'b'.repeat(40);
const BOT_AUTHOR = 'arcade-code-agent[bot]';

function makeReviewBody({ head = VALID_SHA, reviewer = 'claude-code', p0 = 0, p1 = 0, p2 = 0 } = {}) {
  return [
    'Summary of changes.',
    '',
    '<!-- pr-risk-review',
    `head: ${head}`,
    `reviewer: ${reviewer}`,
    `p0: ${p0}`,
    `p1: ${p1}`,
    `p2: ${p2}`,
    '-->',
  ].join('\n');
}

function makePr(overrides = {}) {
  return {
    number: 1401,
    draft: false,
    head: { sha: VALID_SHA },
    base: { ref: 'main' },
    user: { login: BOT_AUTHOR },
    body: makeReviewBody(),
    ...overrides,
  };
}

function makeFile(filename, extra = {}) {
  return {
    filename,
    status: 'modified',
    additions: 10,
    deletions: 2,
    changes: 12,
    ...extra,
  };
}

test('classifyPath classifies T0, T1, T2, renames, deletions, and case tricks', () => {
  // T0
  assert.equal(classifyPath('docs/antigravity-evaluation.md'), 'T0');
  assert.equal(classifyPath('docs/new-feature-plan.md'), 'T0');
  assert.equal(classifyPath('docs/something-audit.md'), 'T0');

  // T1
  assert.equal(classifyPath('specs/foo/plan.md'), 'T1');
  assert.equal(classifyPath('docs/development.md'), 'T1');
  assert.equal(classifyPath('docs/sub/feature-plan.md'), 'T1');
  assert.equal(classifyPath('js/xp.js'), 'T1');
  assert.equal(classifyPath('index.html'), 'T1');
  assert.equal(classifyPath('tests/poker-engine.test.mjs'), 'T1');

  // T1 fail-closed on empty / unknown / odd paths
  assert.equal(classifyPath(''), 'T1');
  assert.equal(classifyPath('   '), 'T1');
  assert.equal(classifyPath(null), 'T1');
  assert.equal(classifyPath(undefined), 'T1');
  assert.equal(classifyPath('/docs/new-feature-plan.md'), 'T1');
  assert.equal(classifyPath('./docs/new-feature-plan.md'), 'T1');
  assert.equal(classifyPath('docs//new-feature-plan.md'), 'T1');
  assert.equal(classifyPath('docs/../docs/new-feature-plan.md'), 'T1');
  assert.equal(classifyPath('DOCS/new-feature-plan.md'), 'T1');
  assert.equal(classifyPath('docs/new-feature-PLAN.md'), 'T1');
  assert.equal(classifyPath('docs/Antigravity-Evaluation.md'), 'T1');

  // T2
  assert.equal(classifyPath('docs/ops/x-plan.md'), 'T2');
  assert.equal(classifyPath('docs/ch-network-maintenance-stage-prod-implementation-plan.md'), 'T2');
  assert.equal(classifyPath('docs/PROD-plan.md'), 'T2');
  assert.equal(classifyPath('docs/my-CHIPS-audit.md'), 'T2');
  assert.equal(classifyPath('docs/release-records.md'), 'T2');
  assert.equal(classifyPath('ws-server/server.mjs'), 'T2');
  assert.equal(classifyPath('WS-SERVER/server.mjs'), 'T2');
  assert.equal(classifyPath('ws-tests/ws-mint-token.test.mjs'), 'T2');
  assert.equal(classifyPath('shared/poker-domain/leave.mjs'), 'T2');
  assert.equal(classifyPath('poker/poker.js'), 'T2');
  assert.equal(classifyPath('mobile/poker/runtime.js'), 'T2');
  assert.equal(classifyPath('supabase/migrations/001.sql'), 'T2');
  assert.equal(classifyPath('netlify/functions/xp.mjs'), 'T2');
  assert.equal(classifyPath('netlify.toml'), 'T2');
  assert.equal(classifyPath('_headers'), 'T2');
  assert.equal(classifyPath('infra/vps/Caddyfile'), 'T2');
  assert.equal(classifyPath('.github/CODEOWNERS'), 'T2');
  assert.equal(classifyPath('.claude/settings.json'), 'T2');
  assert.equal(classifyPath('.specify/memory/constitution.md'), 'T2');
  assert.equal(classifyPath('.agents/skills/x/SKILL.md'), 'T2');
  assert.equal(classifyPath('scripts/ops/pr-risk-tier.mjs'), 'T2');
  assert.equal(classifyPath('package.json'), 'T2');
  assert.equal(classifyPath('package-lock.json'), 'T2');
  assert.equal(classifyPath('AGENTS.md'), 'T2');
  assert.equal(classifyPath('agents.md'), 'T2');
  assert.equal(classifyPath('CLAUDE.md'), 'T2');
  assert.equal(classifyPath('REVIEW.md'), 'T2');
  assert.equal(classifyPath('skills.md'), 'T2');
  assert.equal(classifyPath('.gitattributes'), 'T2');
  assert.equal(classifyPath('.gitmodules'), 'T2');
  assert.equal(classifyPath('guard.config.json'), 'T2');
  assert.equal(classifyPath('specs/1159-ci-cd-release-safety/spec.md'), 'T2');
  assert.equal(classifyPath('specs/1229-agent-github-identity/spec.md'), 'T2');
  assert.equal(classifyPath('docs/something-Secret-notes.md'), 'T2');
  assert.equal(classifyPath('tests/Billing-check.test.mjs'), 'T2');
  assert.equal(classifyPath('docs/../ws-server/server.mjs'), 'T2');

  // Rename from T2 into docs/ -> T2; deletion of T2 -> T2; deletion of T0 -> T0
  const renamedFromT2 = classifyPr([
    makeFile('docs/moved-plan.md', { status: 'renamed', previous_filename: 'ws-server/old.mjs' }),
  ]);
  assert.equal(renamedFromT2.tier, 'T2');
  assert.deepEqual(renamedFromT2.byTier.T2, ['docs/moved-plan.md']);

  const deletedT2 = classifyPr([
    makeFile('scripts/old-helper.mjs', { status: 'removed', additions: 0, deletions: 20, changes: 20 }),
  ]);
  assert.equal(deletedT2.tier, 'T2');

  const deletedT0 = classifyPr([
    makeFile('docs/old-plan.md', { status: 'removed', additions: 0, deletions: 20, changes: 20 }),
  ]);
  assert.equal(deletedT0.tier, 'T0');
});

test('CODEOWNERS single source of truth matches classifyPath across git ls-files and synthetic samples', () => {
  const rules = parseCodeowners(REAL_CODEOWNERS);

  const unownedInFile = rules.filter((r) => r.owners.length === 0).map((r) => r.pattern);
  const reownedInFile = rules
    .filter((r) => r.pattern.startsWith('/docs/*') && r.owners.includes('@krzysztofcal'))
    .map((r) => r.pattern);

  assert.deepEqual(unownedInFile, [...T0_CODEOWNERS_UNOWNED]);
  assert.deepEqual(reownedInFile, [...T0_CODEOWNERS_REOWNED]);

  const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const synthetic = [
    'docs/antigravity-evaluation.md',
    'docs/sample-plan.md',
    'docs/sample-audit.md',
    'docs/ops/x-plan.md',
    'docs/sub/x-plan.md',
    'docs/prod-plan.md',
    'docs/release-audit.md',
    'docs/deploy-plan.md',
    'docs/restart-plan.md',
    'docs/recovery-plan.md',
    'docs/disaster-plan.md',
    'docs/runbook-plan.md',
    'docs/vps-plan.md',
    'docs/ledger-plan.md',
    'docs/migration-plan.md',
    'docs/secret-plan.md',
    'docs/billing-plan.md',
    'docs/security-plan.md',
    'docs/csp-plan.md',
    'docs/guard-plan.md',
    'docs/chips-plan.md',
    'docs/escrow-audit.md',
    'DOCS/sample-plan.md',
    'docs/sample-PLAN.md',
    'specs/foo/plan.md',
    'specs/1159-test/plan.md',
    'specs/1229-test/plan.md',
    'ws-server/a.mjs',
    'js/app.js',
    '.github/CODEOWNERS',
  ];

  for (const p of [...tracked, ...synthetic]) {
    const isT0 = classifyPath(p) === 'T0';
    const owners = ownersFor(rules, p, { caseInsensitive: false });
    const isUnowned = owners.length === 0;
    assert.equal(isT0, isUnowned, `Mismatch for "${p}": classifyPath=${classifyPath(p)}, owners=${JSON.stringify(owners)}`);
  }
});

test('parseReviewRecord validates strictly and takes last block', () => {
  const valid = parseReviewRecord(makeReviewBody({ reviewer: 'claude-code (round 1)' }));
  assert.deepEqual(valid, {
    ok: true,
    head: VALID_SHA,
    reviewer: 'claude-code (round 1)',
    p0: 0,
    p1: 0,
    p2: 0,
    error: null,
  });

  // Last block wins
  const multi = [
    makeReviewBody({ head: OTHER_SHA, p2: 2 }),
    '\nSome discussion\n',
    makeReviewBody({ head: VALID_SHA, reviewer: 'codex', p0: 0, p1: 0, p2: 0 }),
  ].join('\n');
  const lastWins = parseReviewRecord(multi);
  assert.equal(lastWins.ok, true);
  assert.equal(lastWins.head, VALID_SHA);
  assert.equal(lastWins.reviewer, 'codex');
  assert.equal(lastWins.p2, 0);

  // Last block malformed fails even if earlier block was valid
  const lastMalformed = [
    makeReviewBody({ head: VALID_SHA }),
    '<!-- pr-risk-review\nhead: badsha\nreviewer: x\np0: 0\np1: 0\np2: 0\n-->',
  ].join('\n');
  assert.equal(parseReviewRecord(lastMalformed).ok, false);

  // Malformed cases
  assert.equal(parseReviewRecord(null).ok, false);
  assert.equal(parseReviewRecord('no block here').ok, false);
  assert.equal(parseReviewRecord('<!-- pr-risk-review\nhead: ' + VALID_SHA).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ head: 'abc123' })).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ head: VALID_SHA.toUpperCase() })).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ reviewer: '' })).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ reviewer: 'r'.repeat(201) })).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ p0: -1 })).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ p1: '1.5' })).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ p2: '01' })).ok, false);
  assert.equal(parseReviewRecord(makeReviewBody({ p2: 'none' })).ok, false);

  // Missing field
  assert.equal(
    parseReviewRecord(`<!-- pr-risk-review\nhead: ${VALID_SHA}\nreviewer: x\np0: 0\np1: 0\n-->`).ok,
    false
  );
  // Unknown field
  assert.equal(
    parseReviewRecord(`<!-- pr-risk-review\nhead: ${VALID_SHA}\nreviewer: x\np0: 0\np1: 0\np2: 0\nextra: 1\n-->`).ok,
    false
  );
  // Duplicate field
  assert.equal(
    parseReviewRecord(`<!-- pr-risk-review\nhead: ${VALID_SHA}\nreviewer: x\np0: 0\np1: 0\np2: 0\np2: 0\n-->`).ok,
    false
  );
});

test('evaluateGate handles shadow and enforce across T0 eligible/ineligible and T1/T2', () => {
  const t0Files = [makeFile('docs/sample-plan.md')];
  const t1Files = [makeFile('js/xp.js')];
  const t2Files = [makeFile('ws-server/server.mjs')];

  // Enforce T0 eligible
  const eligible = evaluateGate({ mode: 'enforce', pr: makePr(), files: t0Files, codeownersContent: REAL_CODEOWNERS });
  assert.equal(eligible.tier, 'T0');
  assert.equal(eligible.t0AutoMergeEligible, true);
  assert.equal(eligible.ownerReviewRequired, false);
  assert.equal(eligible.conclusion, 'success');

  // Enforce T0 ineligible cases
  const ineligibleCases = [
    ['draft', makePr({ draft: true }), t0Files, false],
    ['wrong base', makePr({ base: { ref: 'develop' } }), t0Files, false],
    ['wrong author', makePr({ user: { login: 'krzysztofcal' } }), t0Files, false],
    ['stale head', makePr({ body: makeReviewBody({ head: OTHER_SHA }) }), t0Files, false],
    ['p2 > 0', makePr({ body: makeReviewBody({ p2: 1 }) }), t0Files, false],
    ['no record', makePr({ body: 'plain body' }), t0Files, false],
    ['>20 files', makePr(), Array.from({ length: 21 }, (_, i) => makeFile(`docs/doc-${i}-plan.md`)), false],
    ['>800 lines', makePr(), [makeFile('docs/big-plan.md', { additions: 801, deletions: 0, changes: 801 })], false],
    ['truncated', makePr(), t0Files, true],
    ['empty files', makePr(), [], false],
  ];

  for (const [label, pr, files, truncated] of ineligibleCases) {
    const enforced = evaluateGate({ mode: 'enforce', pr, files, truncated, codeownersContent: REAL_CODEOWNERS });
    assert.equal(enforced.t0AutoMergeEligible, false, `${label}: expected ineligible`);
    assert.equal(enforced.conclusion, 'failure', `${label}: expected enforce failure`);

    const shadowed = evaluateGate({ mode: 'shadow', pr, files, truncated, codeownersContent: REAL_CODEOWNERS });
    assert.equal(shadowed.t0AutoMergeEligible, false, `${label}: shadow expected ineligible`);
    assert.equal(shadowed.conclusion, 'success', `${label}: shadow must always succeed`);
    assert.match(shadowed.summary[0], /enforce would decide: failure/);
  }

  // T1 and T2 succeed in both shadow and enforce (surely owned in CODEOWNERS)
  for (const [label, files, expectedTier] of [['T1', t1Files, 'T1'], ['T2', t2Files, 'T2']]) {
    const enforced = evaluateGate({ mode: 'enforce', pr: makePr(), files, codeownersContent: REAL_CODEOWNERS });
    assert.equal(enforced.tier, expectedTier, label);
    assert.equal(enforced.t0AutoMergeEligible, false, label);
    assert.equal(enforced.ownerReviewRequired, true, label);
    assert.equal(enforced.conclusion, 'success', label);
    assert.ok(enforced.summary.some((s) => s.includes('OWNER code-owner review required (enforced by GitHub ruleset)')));

    const shadowed = evaluateGate({ mode: 'shadow', pr: makePr(), files, codeownersContent: REAL_CODEOWNERS });
    assert.equal(shadowed.conclusion, 'success', label);
    assert.match(shadowed.summary[0], /enforce would decide: success/);
  }
});

test('evaluateGate enforces real CODEOWNERS ownership and fails closed on case disagreements or missing CODEOWNERS', () => {
  const rules = parseCodeowners(REAL_CODEOWNERS);

  // 1. Case-variant T2 doc: docs/Foo-PROD-plan.md
  // Classifier sees T2, case-sensitive CODEOWNERS leaves it unowned under /docs/*-plan.md,
  // case-insensitive CODEOWNERS matches /docs/*prod* -> NOT surely owned -> enforce fails even without review record.
  assert.equal(classifyPath('docs/Foo-PROD-plan.md'), 'T2');
  assert.deepEqual(ownersFor(rules, 'docs/Foo-PROD-plan.md', { caseInsensitive: false }), []);
  assert.deepEqual(ownersFor(rules, 'docs/Foo-PROD-plan.md', { caseInsensitive: true }), ['@krzysztofcal']);
  assert.equal(isSurelyOwnedPath(rules, 'docs/Foo-PROD-plan.md'), false);

  const prodCaseEnforce = evaluateGate({
    mode: 'enforce',
    pr: makePr({ body: 'no review record' }),
    files: [makeFile('docs/Foo-PROD-plan.md')],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(prodCaseEnforce.tier, 'T2');
  assert.equal(prodCaseEnforce.ownerReviewRequired, false);
  assert.equal(prodCaseEnforce.t0AutoMergeEligible, false);
  assert.equal(prodCaseEnforce.conclusion, 'failure');

  const prodCaseShadow = evaluateGate({
    mode: 'shadow',
    pr: makePr({ body: 'no review record' }),
    files: [makeFile('docs/Foo-PROD-plan.md')],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(prodCaseShadow.conclusion, 'success');
  assert.match(prodCaseShadow.summary[0], /enforce would decide: failure/);

  // 2. T1 path under an unowned pattern only in case-insensitive mode: docs/foo-Plan.md
  assert.equal(classifyPath('docs/foo-Plan.md'), 'T1');
  assert.deepEqual(ownersFor(rules, 'docs/foo-Plan.md', { caseInsensitive: false }), ['@krzysztofcal']);
  assert.deepEqual(ownersFor(rules, 'docs/foo-Plan.md', { caseInsensitive: true }), []);
  assert.equal(isSurelyOwnedPath(rules, 'docs/foo-Plan.md'), false);

  const planCaseEnforce = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('docs/foo-Plan.md')],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(planCaseEnforce.tier, 'T1');
  assert.equal(planCaseEnforce.ownerReviewRequired, false);
  assert.equal(planCaseEnforce.t0AutoMergeEligible, false);
  assert.equal(planCaseEnforce.conclusion, 'failure');

  // 3. Rename from surely-owned T2 into unowned T0 -> ownership counts ONLY for current filename,
  // so rename out of an owned path must fail enforce even with a valid review record
  const renameOutOfOwned = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('docs/x-plan.md', { status: 'renamed', previous_filename: 'netlify/functions/x.js' })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(renameOutOfOwned.tier, 'T2');
  assert.equal(renameOutOfOwned.ownerReviewRequired, false);
  assert.equal(renameOutOfOwned.t0AutoMergeEligible, false);
  assert.equal(renameOutOfOwned.conclusion, 'failure');
  assert.ok(renameOutOfOwned.summary.some((s) => s.includes('rename out of an owned path')));

  // Removed owned file still counts as owned via its current filename
  const removedOwned = evaluateGate({
    mode: 'enforce',
    pr: makePr({ body: 'no review record' }),
    files: [makeFile('ws-server/old.mjs', { status: 'removed', additions: 0, deletions: 10, changes: 10 })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(removedOwned.tier, 'T2');
  assert.equal(removedOwned.ownerReviewRequired, true);
  assert.equal(removedOwned.conclusion, 'success');

  // Removed unowned T0 file stays unowned and T0-eligible with valid review record
  const removedT0 = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('docs/old-plan.md', { status: 'removed', additions: 0, deletions: 10, changes: 10 })],
    codeownersContent: REAL_CODEOWNERS,
  });
  assert.equal(removedT0.tier, 'T0');
  assert.equal(removedT0.ownerReviewRequired, false);
  assert.equal(removedT0.t0AutoMergeEligible, true);
  assert.equal(removedT0.conclusion, 'success');

  // 4. Consistency: if CODEOWNERS owns a classifier-T0 file, T0 auto-merge is ineligible
  const ownedT0 = evaluateGate({
    mode: 'enforce',
    pr: makePr(),
    files: [makeFile('docs/sample-plan.md')],
    codeownersContent: '* @krzysztofcal\n',
  });
  assert.equal(ownedT0.tier, 'T0');
  assert.equal(ownedT0.ownerReviewRequired, true);
  assert.equal(ownedT0.t0AutoMergeEligible, false);
  assert.equal(ownedT0.conclusion, 'success');

  // 5. Missing or empty CODEOWNERS fails closed in enforce mode for both T0 and T2
  for (const badCodeowners of ['', '   \n# comment only\n', undefined, null]) {
    for (const files of [[makeFile('docs/sample-plan.md')], [makeFile('ws-server/server.mjs')]]) {
      const missingRes = evaluateGate({
        mode: 'enforce',
        pr: makePr(),
        files,
        codeownersContent: badCodeowners,
      });
      assert.equal(missingRes.codeownersValid, false);
      assert.equal(missingRes.ownerReviewRequired, false);
      assert.equal(missingRes.t0AutoMergeEligible, false);
      assert.equal(missingRes.conclusion, 'failure');
    }
  }
});

test('renderDecisionPacket includes marker, strips backticks, limits to 15 files, never echoes raw PR body', () => {
  const secretSentinel = 'RAW_PR_BODY_SENTINEL_DO_NOT_ECHO_12345';
  const pr = makePr({
    body: `${secretSentinel}\n${makeReviewBody()}`,
  });

  // T0 eligible packet
  const t0Res = evaluateGate({ mode: 'enforce', pr, files: [makeFile('docs/ok-plan.md')], codeownersContent: REAL_CODEOWNERS });
  const t0Packet = renderDecisionPacket(t0Res, pr, 'enforce');
  assert.ok(t0Packet.startsWith(GATE_MARKER));
  assert.ok(!t0Packet.includes(secretSentinel));
  assert.ok(t0Packet.includes('OWNER review required by CODEOWNERS: no'));
  assert.ok(t0Packet.includes('Coordinator may enable auto-merge (squash) as arcade-code-agent[bot]'));

  // T1/T2 packet with 18 files and backticks in filename
  const manyFiles = Array.from({ length: 18 }, (_, i) => makeFile(`js/\`weird\`-file-${i}.js`));
  const t1Res = evaluateGate({ mode: 'enforce', pr, files: manyFiles, codeownersContent: REAL_CODEOWNERS });
  const t1Packet = renderDecisionPacket(t1Res, pr, 'enforce');
  assert.ok(t1Packet.startsWith(GATE_MARKER));
  assert.ok(!t1Packet.includes(secretSentinel));
  assert.ok(t1Packet.includes('OWNER review required by CODEOWNERS: yes'));
  assert.ok(t1Packet.includes('`js/weird-file-0.js`'));
  assert.ok(!t1Packet.includes('js/`weird`-file-0.js'));
  assert.ok(t1Packet.includes('... and 3 more'));
});

test('runGate creates or updates one comment, writes summary, and fails closed on API error', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-risk-gate-'));
  try {
    const eventPath = path.join(dir, 'event.json');
    const summaryPath = path.join(dir, 'summary.md');
    fs.writeFileSync(eventPath, JSON.stringify({ pull_request: { number: 42, head: { sha: VALID_SHA } } }));

    const env = {
      GITHUB_REPOSITORY: 'krzysztofcal/arcadePlatform',
      GITHUB_TOKEN: 'test-token',
      GITHUB_EVENT_PATH: eventPath,
      GITHUB_STEP_SUMMARY: summaryPath,
      PR_RISK_GATE_MODE: 'enforce',
    };

    const requests = [];
    const mockFetchCreate = async (url, init = {}) => {
      requests.push({ method: init.method || 'GET', url });
      if (url.endsWith('/pulls/42')) return Response.json(makePr({ number: 42 }));
      if (url.includes('/pulls/42/files')) return Response.json([makeFile('docs/a-plan.md')]);
      if (url.includes('/issues/42/comments')) {
        if ((init.method || 'GET') === 'GET') return Response.json([]);
        return Response.json({ id: 99 }, { status: 201 });
      }
      return Response.json({}, { status: 404 });
    };

    const created = await runGate({ env, fetchImpl: mockFetchCreate });
    assert.equal(created.result.conclusion, 'success');
    assert.ok(requests.some((r) => r.method === 'POST' && r.url.endsWith('/issues/42/comments')));
    assert.ok(fs.readFileSync(summaryPath, 'utf8').includes(GATE_MARKER));

    // Existing comment -> PATCH
    const patchRequests = [];
    const mockFetchPatch = async (url, init = {}) => {
      patchRequests.push({ method: init.method || 'GET', url });
      if (url.endsWith('/pulls/42')) return Response.json(makePr({ number: 42 }));
      if (url.includes('/pulls/42/files')) return Response.json([makeFile('docs/a-plan.md')]);
      if (url.includes('/issues/42/comments') && (init.method || 'GET') === 'GET') {
        return Response.json([{ id: 777, user: { login: 'github-actions[bot]' }, body: `${GATE_MARKER}\nold` }]);
      }
      if (url.endsWith('/issues/comments/777') && init.method === 'PATCH') {
        return Response.json({ id: 777 });
      }
      return Response.json({}, { status: 404 });
    };

    await runGate({ env, fetchImpl: mockFetchPatch });
    assert.ok(patchRequests.some((r) => r.method === 'PATCH' && r.url.endsWith('/issues/comments/777')));

    // Missing CODEOWNERS in workspace cwd fails closed in enforce mode
    const missingRes = await runGate({ env, fetchImpl: mockFetchCreate, cwd: dir });
    assert.equal(missingRes.result.codeownersValid, false);
    assert.equal(missingRes.result.conclusion, 'failure');

    // Re-fetched pr.head.sha differs from event.pull_request.head.sha -> throw (fail)
    const staleEventPath = path.join(dir, 'stale-event.json');
    fs.writeFileSync(staleEventPath, JSON.stringify({ pull_request: { number: 42, head: { sha: OTHER_SHA } } }));
    await assert.rejects(
      () => runGate({ env: { ...env, GITHUB_EVENT_PATH: staleEventPath }, fetchImpl: mockFetchCreate }),
      /differs from event head SHA/
    );

    // API error fails closed
    await assert.rejects(
      () => runGate({ env, fetchImpl: async () => new Response('boom', { status: 500 }) }),
      /GitHub API GET/
    );

    // classify CLI subcommand
    const cli = spawnSync(process.execPath, ['scripts/ops/pr-risk-tier.mjs', 'classify', 'docs/a-plan.md', 'ws-server/a.mjs'], {
      encoding: 'utf8',
    });
    assert.equal(cli.status, 0, cli.stderr);
    const parsed = JSON.parse(cli.stdout);
    assert.equal(parsed.summary.tier, 'T2');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
