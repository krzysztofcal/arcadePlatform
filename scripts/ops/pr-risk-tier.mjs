#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const GATE_MARKER = '<!-- pr-risk-gate -->';
const REVIEW_OPEN_RE = /<!--\s*pr-risk-review(?=\s|$)/g;
const SHA_RE = /^[0-9a-f]{40}$/;
const NON_NEG_INT_RE = /^(?:0|[1-9]\d*)$/;
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const BOT_AUTHOR = 'arcade-code-agent[bot]';
const COMMENT_BOT = 'github-actions[bot]';
const MAX_T0_FILES = 20;
const MAX_T0_CHANGED_LINES = 800;
const MAX_API_FILES = 3000;
const MAX_PACKET_LISTED_FILES = 15;

export const T0_CODEOWNERS_UNOWNED = Object.freeze([
  '/docs/antigravity-evaluation.md',
  '/docs/*-plan.md',
  '/docs/*-audit.md',
]);

const OPERATIONAL_WORDS = Object.freeze([
  'prod',
  'release',
  'deploy',
  'restart',
  'recovery',
  'disaster',
  'runbook',
  'vps',
  'ledger',
  'migration',
  'secret',
  'billing',
  'security',
  'csp',
  'guard',
]);

const CODEOWNERS_REOWNED_WORDS = Object.freeze([
  ...OPERATIONAL_WORDS,
  'chips',
  'escrow',
]);

export const T0_CODEOWNERS_REOWNED = Object.freeze(
  CODEOWNERS_REOWNED_WORDS.map((word) => `/docs/*${word}*`)
);

const T2_DIR_PREFIXES = Object.freeze([
  'ws-server/',
  'ws-tests/',
  'shared/',
  'poker/',
  'mobile/',
  'supabase/',
  'netlify/',
  'infra/',
  '.github/',
  '.claude/',
  '.specify/',
  '.agents/',
  'scripts/',
  'docs/ops/',
]);

const T2_EXACT_FILES = new Set([
  'netlify.toml',
  '_headers',
  'package.json',
  'package-lock.json',
  'agents.md',
  'claude.md',
  'review.md',
  'skills.md',
  '.gitattributes',
  '.gitmodules',
  'guard.config.json',
]);

const T2_SPEC_PREFIXES = Object.freeze(['specs/1159-', 'specs/1229-']);

const T2_SUBSTRING_WORDS = Object.freeze([
  'chips',
  'ledger',
  'billing',
  'escrow',
  'migration',
  'secret',
]);

const TIER_RANK = Object.freeze({ T0: 0, T1: 1, T2: 2 });

function maxTier(a, b) {
  return TIER_RANK[a] >= TIER_RANK[b] ? a : b;
}

function hasOddPathSyntax(raw) {
  if (/[\x00-\x1f\x7f\\]/.test(raw)) return true;
  if (raw !== raw.trim()) return true;
  if (raw.startsWith('/') || raw.endsWith('/')) return true;
  if (raw.includes('//')) return true;
  const segments = raw.split('/');
  return segments.some((s) => s === '' || s === '.' || s === '..');
}

function normalizeForT2(raw) {
  const slashed = raw.trim().replaceAll('\\', '/').replace(/^(?:\.\/|\/)+/, '');
  const normalized = path.posix.normalize(slashed).replace(/^\/+/, '');
  return normalized.toLowerCase();
}

/**
 * Classify a single repository-relative path into 'T0', 'T1', or 'T2'.
 * Unknown, empty, or odd paths fail safe to 'T1' or 'T2', never 'T0'.
 */
export function classifyPath(filePath) {
  if (typeof filePath !== 'string' || !filePath.trim()) return 'T1';

  const lower = normalizeForT2(filePath);
  if (!lower || lower === '.' || lower === '..' || lower.startsWith('../')) return 'T1';

  if (
    T2_EXACT_FILES.has(lower) ||
    T2_DIR_PREFIXES.some((prefix) => lower.startsWith(prefix)) ||
    T2_SPEC_PREFIXES.some((prefix) => lower.startsWith(prefix)) ||
    T2_SUBSTRING_WORDS.some((word) => lower.includes(word))
  ) {
    return 'T2';
  }

  const topDocMatch = /^docs\/([^/]+)$/.exec(lower);
  if (topDocMatch) {
    const basename = topDocMatch[1];
    if (OPERATIONAL_WORDS.some((word) => basename.includes(word))) {
      return 'T2';
    }
  }

  if (hasOddPathSyntax(filePath)) return 'T1';

  if (
    filePath === 'docs/antigravity-evaluation.md' ||
    /^docs\/[^/]*-plan\.md$/.test(filePath) ||
    /^docs\/[^/]*-audit\.md$/.test(filePath)
  ) {
    return 'T0';
  }

  return 'T1';
}

function computeFileChangedLines(item) {
  const additions = Number.isFinite(item?.additions) ? Math.max(0, item.additions) : 0;
  const deletions = Number.isFinite(item?.deletions) ? Math.max(0, item.deletions) : 0;
  const changes = Number.isFinite(item?.changes) ? Math.max(0, item.changes) : 0;
  return Math.max(changes, additions + deletions);
}

/**
 * Classify a PR's file list (GitHub REST "list PR files" items) into T0/T1/T2.
 */
export function classifyPr(files, { truncated = false } = {}) {
  const byTier = { T0: [], T1: [], T2: [] };
  const reasons = [];

  if (!Array.isArray(files) || files.length === 0) {
    if (truncated) {
      reasons.push('PR file list truncated (>=3000 files)');
    }
    reasons.push('empty or invalid PR file list; downgraded to T1 (fail-closed)');
    return { tier: 'T1', reasons, byTier, fileCount: 0, changedLines: 0 };
  }

  let changedLines = 0;
  let baseTier = 'T0';

  for (const item of files) {
    const filename = typeof item?.filename === 'string' ? item.filename : '';
    const prevFilename = typeof item?.previous_filename === 'string' ? item.previous_filename : '';
    const currentTier = classifyPath(filename);
    const prevTier = prevFilename ? classifyPath(prevFilename) : 'T0';
    const fileTier = maxTier(currentTier, prevTier);

    byTier[fileTier].push(filename || '(unknown)');
    baseTier = maxTier(baseTier, fileTier);
    changedLines += computeFileChangedLines(item);
  }

  const fileCount = files.length;
  let tier = baseTier;

  if (byTier.T2.length > 0) {
    reasons.push(`${byTier.T2.length} T2 high-risk file(s) matched`);
  }
  if (byTier.T1.length > 0) {
    reasons.push(`${byTier.T1.length} T1 file(s) require OWNER review`);
  }

  if (truncated) {
    if (baseTier === 'T0') {
      tier = 'T1';
      reasons.push(`PR file list truncated (>=${MAX_API_FILES} files); downgraded from T0 to T1`);
    } else {
      reasons.push(`PR file list truncated (>=${MAX_API_FILES} files)`);
    }
  }

  if (baseTier === 'T0' && fileCount > MAX_T0_FILES) {
    tier = 'T1';
    reasons.push(`file count ${fileCount} exceeds T0 limit (${MAX_T0_FILES}); downgraded from T0 to T1`);
  }

  if (baseTier === 'T0' && changedLines > MAX_T0_CHANGED_LINES) {
    tier = 'T1';
    reasons.push(`changed lines ${changedLines} exceeds T0 limit (${MAX_T0_CHANGED_LINES}); downgraded from T0 to T1`);
  }

  if (tier === 'T0' && reasons.length === 0) {
    reasons.push(`all ${fileCount} file(s) (${changedLines} changed lines) match unowned T0 docs patterns`);
  }

  return { tier, reasons, byTier, fileCount, changedLines };
}

function invalidReview(error) {
  return { ok: false, head: null, reviewer: null, p0: null, p1: null, p2: null, error };
}

/**
 * Strictly parse the LAST `<!-- pr-risk-review ... -->` block in a PR body.
 * Never echoes raw PR body content in error messages.
 */
export function parseReviewRecord(body) {
  if (typeof body !== 'string') return invalidReview('missing_pr_body');

  let lastMatch = null;
  REVIEW_OPEN_RE.lastIndex = 0;
  let match;
  while ((match = REVIEW_OPEN_RE.exec(body)) !== null) {
    lastMatch = match;
  }
  if (!lastMatch) return invalidReview('missing_review_record');

  const afterTag = lastMatch.index + lastMatch[0].length;
  const closeIdx = body.indexOf('-->', afterTag);
  if (closeIdx === -1) return invalidReview('unclosed_review_record');

  const inner = body.slice(afterTag, closeIdx);
  const firstNewline = inner.search(/\r?\n/);
  if (firstNewline === -1) return invalidReview('malformed_review_record_header');

  const openingTail = inner.slice(0, firstNewline);
  if (/[^\t ]/.test(openingTail)) return invalidReview('malformed_review_record_header');

  const lines = inner
    .slice(firstNewline)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const allowedKeys = new Set(['head', 'reviewer', 'p0', 'p1', 'p2']);
  const fields = Object.create(null);

  for (const line of lines) {
    const kv = /^([a-z0-9_]+):\s*(.*)$/.exec(line);
    if (!kv) return invalidReview('malformed_review_record_line');
    const [, key, rawValue] = kv;
    if (!allowedKeys.has(key)) return invalidReview('unknown_review_field');
    if (Object.hasOwn(fields, key)) return invalidReview('duplicate_review_field');
    fields[key] = rawValue.trim();
  }

  for (const key of allowedKeys) {
    if (!Object.hasOwn(fields, key)) return invalidReview('missing_review_field');
  }

  if (!SHA_RE.test(fields.head)) return invalidReview('invalid_review_head');

  const reviewer = fields.reviewer;
  if (
    reviewer.length < 1 ||
    reviewer.length > 200 ||
    /[\x00-\x1f\x7f]/.test(reviewer)
  ) {
    return invalidReview('invalid_review_reviewer');
  }

  const counts = {};
  for (const k of ['p0', 'p1', 'p2']) {
    if (!NON_NEG_INT_RE.test(fields[k])) return invalidReview('invalid_review_count');
    const parsed = Number(fields[k]);
    if (!Number.isSafeInteger(parsed) || parsed < 0) return invalidReview('invalid_review_count');
    counts[k] = parsed;
  }

  return {
    ok: true,
    head: fields.head,
    reviewer,
    p0: counts.p0,
    p1: counts.p1,
    p2: counts.p2,
    error: null,
  };
}

export function codeownersPatternToRegex(pattern, { caseInsensitive = false } = {}) {
  let pat = pattern;
  const dirOnly = pat.endsWith('/');
  if (dirOnly) pat = pat.slice(0, -1);

  const anchored = pat.startsWith('/');
  if (anchored) pat = pat.slice(1);
  else if (!pat.includes('/')) pat = `**/${pat}`;

  let regexStr = '^';
  for (let i = 0; i < pat.length; i++) {
    const ch = pat[i];
    if (ch === '*') {
      if (pat[i + 1] === '*') {
        if (pat[i + 2] === '/') {
          regexStr += '(?:.*/)?';
          i += 2;
        } else {
          regexStr += '.*';
          i += 1;
        }
      } else {
        regexStr += '[^/]*';
      }
    } else if (ch === '?') {
      regexStr += '[^/]';
    } else {
      regexStr += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }

  regexStr += dirOnly ? '/.*$' : '(?:/.*)?$';
  return new RegExp(regexStr, caseInsensitive ? 'i' : '');
}

/**
 * Parse `.github/CODEOWNERS` content into ordered rule objects.
 */
export function parseCodeowners(content) {
  if (typeof content !== 'string' || !content.trim()) return [];
  const rules = [];
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const parts = line.split(/\s+/);
    const pattern = parts[0];
    const owners = parts.slice(1);
    rules.push({
      pattern,
      owners,
      regex: codeownersPatternToRegex(pattern, { caseInsensitive: false }),
      regexCaseInsensitive: codeownersPatternToRegex(pattern, { caseInsensitive: true }),
    });
  }
  return rules;
}

/**
 * Return the owners from the LAST matching CODEOWNERS rule for `filePath`.
 */
export function ownersFor(rules, filePath, { caseInsensitive = false } = {}) {
  if (!Array.isArray(rules) || rules.length === 0 || typeof filePath !== 'string' || !filePath) {
    return [];
  }
  let matched = null;
  for (const rule of rules) {
    const regex = caseInsensitive ? rule.regexCaseInsensitive : rule.regex;
    if (regex && regex.test(filePath)) matched = rule;
  }
  return matched ? matched.owners : [];
}

/**
 * A path is surely owned only if the last matching CODEOWNERS rule has owners
 * under BOTH case-sensitive and case-insensitive matching.
 */
export function isSurelyOwnedPath(rules, filePath) {
  if (!Array.isArray(rules) || rules.length === 0 || typeof filePath !== 'string' || !filePath) {
    return false;
  }
  return (
    ownersFor(rules, filePath, { caseInsensitive: false }).length > 0 &&
    ownersFor(rules, filePath, { caseInsensitive: true }).length > 0
  );
}

/**
 * Evaluate the PR risk gate in 'shadow' (default) or 'enforce' mode.
 */
export function evaluateGate({ mode, pr, files, truncated = false, codeownersContent }) {
  const effectiveMode = mode === 'enforce' ? 'enforce' : 'shadow';
  const classification = classifyPr(files, { truncated });
  const tier = classification.tier;
  const review = parseReviewRecord(pr?.body ?? '');
  const codeownersRules = typeof codeownersContent === 'string' ? parseCodeowners(codeownersContent) : [];
  const codeownersValid = codeownersRules.length > 0;

  const surelyOwnedFiles = [];
  const unownedNonT0Files = [];
  const ownedT0Files = [];
  const renameOutOfOwnedFiles = [];

  if (codeownersValid && Array.isArray(files)) {
    for (const item of files) {
      const filename = typeof item?.filename === 'string' ? item.filename : '';
      const prevFilename = typeof item?.previous_filename === 'string' ? item.previous_filename : '';
      // GitHub CODEOWNERS evaluates only the current path on renames/deletions;
      // ownership via previous_filename does not trigger GitHub OWNER review.
      const ownedCurrent = filename ? isSurelyOwnedPath(codeownersRules, filename) : false;
      const ownedPrev = prevFilename ? isSurelyOwnedPath(codeownersRules, prevFilename) : false;
      const currentT0 = classifyPath(filename) === 'T0';
      const prevT0 = prevFilename ? classifyPath(prevFilename) === 'T0' : true;
      const fileIsT0 = currentT0 && prevT0;

      if (ownedCurrent) {
        surelyOwnedFiles.push(filename || '(unknown)');
        if (fileIsT0) ownedT0Files.push(filename || '(unknown)');
      } else {
        if (ownedPrev) {
          renameOutOfOwnedFiles.push(filename || '(unknown)');
        }
        if (!fileIsT0 || ownedPrev) {
          unownedNonT0Files.push(filename || '(unknown)');
        }
      }
    }
  }

  const ownerReviewRequired = codeownersValid && Array.isArray(files) && files.length > 0 && surelyOwnedFiles.length > 0;

  const headSha = typeof pr?.head?.sha === 'string' ? pr.head.sha : '';
  const baseRef = typeof pr?.base?.ref === 'string' ? pr.base.ref : '';
  const authorLogin = typeof pr?.user?.login === 'string' ? pr.user.login : '';

  const ineligibilityReasons = [];
  if (!codeownersValid) {
    ineligibilityReasons.push('CODEOWNERS file is missing, unreadable, or empty');
  }
  if (ownedT0Files.length > 0) {
    ineligibilityReasons.push('T0-classified file(s) are owned by CODEOWNERS');
  }
  if (renameOutOfOwnedFiles.length > 0) {
    ineligibilityReasons.push('rename out of an owned path – OWNER must approve and re-run');
  }
  if (pr?.draft !== false) {
    ineligibilityReasons.push('PR is a draft');
  }
  if (baseRef !== 'main') {
    ineligibilityReasons.push(`base branch is "${baseRef || '(unknown)'}" (must be "main")`);
  }
  if (authorLogin !== BOT_AUTHOR) {
    ineligibilityReasons.push(`PR author is "${authorLogin || '(unknown)'}" (must be "${BOT_AUTHOR}")`);
  }
  if (!SHA_RE.test(headSha)) {
    ineligibilityReasons.push('PR head SHA is missing or invalid');
  }
  if (!review.ok) {
    ineligibilityReasons.push(`review record missing or invalid (${review.error})`);
  } else {
    if (SHA_RE.test(headSha) && review.head !== headSha) {
      ineligibilityReasons.push(
        `review record head ${review.head.slice(0, 7)} does not match PR head ${headSha.slice(0, 7)}`
      );
    }
    if (review.p0 > 0 || review.p1 > 0 || review.p2 > 0) {
      ineligibilityReasons.push(
        `review record has unresolved findings (p0=${review.p0}, p1=${review.p1}, p2=${review.p2})`
      );
    }
  }

  const t0AutoMergeEligible =
    codeownersValid &&
    tier === 'T0' &&
    !ownerReviewRequired &&
    ineligibilityReasons.length === 0;

  let enforceConclusion;
  const enforceSummary = [];

  if (!codeownersValid) {
    enforceConclusion = 'failure';
    enforceSummary.push('PR gate failed: CODEOWNERS is missing, unreadable, or empty (fail-closed)');
  } else if (ownerReviewRequired) {
    enforceConclusion = 'success';
    enforceSummary.push('OWNER code-owner review required (enforced by GitHub ruleset)');
    enforceSummary.push(...classification.reasons);
  } else if (t0AutoMergeEligible) {
    enforceConclusion = 'success';
    enforceSummary.push('T0 auto-merge eligible: unowned docs only and verified independent review for current HEAD');
    enforceSummary.push(...classification.reasons);
  } else {
    enforceConclusion = 'failure';
    if (unownedNonT0Files.length > 0) {
      enforceSummary.push(
        `PR gate failed: ${unownedNonT0Files.length} non-T0 file(s) are not surely owned by CODEOWNERS`
      );
    } else {
      enforceSummary.push('T0 auto-merge gate failed: PR has no CODEOWNERS-owned files and is not T0-eligible');
    }
    if (tier !== 'T0') {
      enforceSummary.push(...classification.reasons);
    }
    enforceSummary.push(...ineligibilityReasons);
  }

  const conclusion = effectiveMode === 'enforce' ? enforceConclusion : 'success';
  const summary = effectiveMode === 'enforce'
    ? enforceSummary
    : [
        `Shadow mode (always success); enforce would decide: ${enforceConclusion}`,
        ...enforceSummary,
      ];

  return {
    tier,
    conclusion,
    t0AutoMergeEligible,
    ownerReviewRequired,
    codeownersValid,
    summary,
    mode: effectiveMode,
    classification,
    review,
  };
}

function sanitizeInline(value) {
  return String(value ?? '').replace(/[`\r\n]/g, '').replace(/<!--|-->/g, '').trim();
}

const TIER_MEANING = Object.freeze({
  T0: 'T0 — Low-risk unowned docs (eligible for auto-merge with verified review)',
  T1: 'T1 — Standard change (OWNER code-owner review required)',
  T2: 'T2 — High-risk runtime, security, financial, or governance surface (OWNER review required)',
});

/**
 * Render a concise, phone-readable Markdown decision packet for PR comments and step summaries.
 * Never echoes raw PR body text.
 */
export function renderDecisionPacket(result, pr, mode) {
  const effectiveMode = mode === 'enforce' ? 'enforce' : 'shadow';
  const { tier, conclusion, t0AutoMergeEligible, ownerReviewRequired, classification, review, summary } = result;
  const { byTier, fileCount, changedLines } = classification;
  const headSha = typeof pr?.head?.sha === 'string' && pr.head.sha ? pr.head.sha.slice(0, 7) : 'unknown';

  let reviewStatus;
  if (!review.ok) {
    reviewStatus = `invalid/missing (${review.error})`;
  } else {
    const reviewerClean = sanitizeInline(review.reviewer) || 'unknown';
    const headMatch = typeof pr?.head?.sha === 'string' && review.head === pr.head.sha ? 'matches HEAD' : `stale (${review.head.slice(0, 7)})`;
    reviewStatus = `ok (${reviewerClean}, ${headMatch}, p0=${review.p0}, p1=${review.p1}, p2=${review.p2})`;
  }

  const lines = [
    GATE_MARKER,
    `### PR Risk Gate — ${tier}`,
    `- **Tier:** ${TIER_MEANING[tier] ?? tier}`,
    `- **Mode / Verdict:** \`${effectiveMode}\` → **${conclusion}**`,
    `- OWNER review required by CODEOWNERS: ${ownerReviewRequired ? 'yes' : 'no'}`,
    `- **Head:** \`${headSha}\``,
    `- **Files / Lines:** ${fileCount} file(s) (T0: ${byTier.T0.length}, T1: ${byTier.T1.length}, T2: ${byTier.T2.length}), ${changedLines} changed line(s)`,
    `- **Review record:** ${reviewStatus}`,
  ];

  if (t0AutoMergeEligible) {
    lines.push(`- **Next step:** Coordinator may enable auto-merge (squash) as ${BOT_AUTHOR}`);
  } else if (Array.isArray(summary) && summary.length > 0) {
    lines.push(`- **Details:** ${sanitizeInline(summary[0])}`);
    for (const extra of summary.slice(1, 5)) {
      lines.push(`  - ${sanitizeInline(extra)}`);
    }
  }

  const ownedFiles = [...byTier.T2, ...byTier.T1];
  if (ownedFiles.length > 0) {
    const shown = ownedFiles.slice(0, MAX_PACKET_LISTED_FILES);
    lines.push(`- **T1/T2 files (${ownedFiles.length}):**`);
    for (const file of shown) {
      lines.push(`  - \`${sanitizeInline(file)}\``);
    }
    if (ownedFiles.length > shown.length) {
      lines.push(`  - ... and ${ownedFiles.length - shown.length} more`);
    }
  }

  return lines.join('\n');
}

function githubHeaders(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'arcade-pr-risk-gate',
  };
}

async function githubJson(fetchImpl, url, { method = 'GET', token, body } = {}) {
  const res = await fetchImpl(url, {
    method,
    headers: {
      ...githubHeaders(token),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GitHub API ${method} ${url} failed (${res.status}): ${text.slice(0, 200)}`);
  }
  return res.json();
}

async function fetchAllPrFiles(fetchImpl, apiBase, repo, prNumber, token) {
  const files = [];
  let truncated = false;
  const maxPages = MAX_API_FILES / 100;

  for (let page = 1; page <= maxPages; page++) {
    const url = `${apiBase}/repos/${repo}/pulls/${prNumber}/files?per_page=100&page=${page}`;
    const pageItems = await githubJson(fetchImpl, url, { token });
    if (!Array.isArray(pageItems)) {
      throw new Error(`Unexpected non-array response from PR files endpoint (page ${page})`);
    }
    for (const item of pageItems) {
      files.push(item);
      if (files.length >= MAX_API_FILES) {
        truncated = true;
        return { files, truncated };
      }
    }
    if (pageItems.length < 100) break;
  }

  return { files, truncated };
}

async function findExistingGateComment(fetchImpl, apiBase, repo, prNumber, token) {
  for (let page = 1; page <= 10; page++) {
    const url = `${apiBase}/repos/${repo}/issues/${prNumber}/comments?per_page=100&page=${page}`;
    const comments = await githubJson(fetchImpl, url, { token });
    if (!Array.isArray(comments)) {
      throw new Error(`Unexpected non-array response from issue comments endpoint (page ${page})`);
    }
    const found = comments.find(
      (c) =>
        c?.user?.login === COMMENT_BOT &&
        typeof c?.body === 'string' &&
        c.body.startsWith(GATE_MARKER)
    );
    if (found) return found;
    if (comments.length < 100) break;
  }
  return null;
}

function readBaseCodeowners(cwd) {
  try {
    return fs.readFileSync(path.join(cwd, '.github', 'CODEOWNERS'), 'utf8');
  } catch {
    return '';
  }
}

/**
 * Execute the GitHub Actions `gate` command. Fails closed on any missing input or API error.
 */
export async function runGate({
  env = process.env,
  fetchImpl = globalThis.fetch,
  apiBase = 'https://api.github.com',
  cwd = process.cwd(),
} = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('Global fetch is unavailable');
  }

  const repo = env.GITHUB_REPOSITORY;
  const token = env.GITHUB_TOKEN;
  const eventPath = env.GITHUB_EVENT_PATH;
  const mode = env.PR_RISK_GATE_MODE === 'enforce' ? 'enforce' : 'shadow';

  if (!repo || !REPO_RE.test(repo)) {
    throw new Error(`Invalid or missing GITHUB_REPOSITORY: "${repo ?? ''}"`);
  }
  if (!token) {
    throw new Error('Missing GITHUB_TOKEN');
  }
  if (!eventPath) {
    throw new Error('Missing GITHUB_EVENT_PATH');
  }

  const eventRaw = fs.readFileSync(eventPath, 'utf8');
  const event = JSON.parse(eventRaw);
  const prNumber = event?.pull_request?.number;
  if (!Number.isSafeInteger(prNumber) || prNumber <= 0) {
    throw new Error(`Invalid or missing pull_request.number in event payload`);
  }
  const eventHeadSha = event?.pull_request?.head?.sha;

  const pr = await githubJson(fetchImpl, `${apiBase}/repos/${repo}/pulls/${prNumber}`, { token });
  if (!pr || typeof pr !== 'object' || !SHA_RE.test(pr?.head?.sha ?? '')) {
    throw new Error('Re-fetched PR payload missing valid head.sha');
  }
  if (typeof eventHeadSha === 'string' && eventHeadSha.length > 0 && pr.head.sha !== eventHeadSha) {
    throw new Error(
      `Re-fetched PR head SHA (${pr.head.sha}) differs from event head SHA (${eventHeadSha}); awaiting synchronize`
    );
  }

  const { files, truncated } = await fetchAllPrFiles(fetchImpl, apiBase, repo, prNumber, token);
  const codeownersContent = readBaseCodeowners(cwd);
  const result = evaluateGate({ mode, pr, files, truncated, codeownersContent });
  const packet = renderDecisionPacket(result, pr, mode);

  const existing = await findExistingGateComment(fetchImpl, apiBase, repo, prNumber, token);
  if (existing) {
    await githubJson(fetchImpl, `${apiBase}/repos/${repo}/issues/comments/${existing.id}`, {
      method: 'PATCH',
      token,
      body: { body: packet },
    });
  } else {
    await githubJson(fetchImpl, `${apiBase}/repos/${repo}/issues/${prNumber}/comments`, {
      method: 'POST',
      token,
      body: { body: packet },
    });
  }

  if (env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${packet}\n`);
  }

  return { result, packet, prNumber };
}

async function main() {
  const [command, ...args] = process.argv.slice(2);

  if (command === 'classify') {
    if (args.length === 0) {
      process.stderr.write('Usage: node scripts/ops/pr-risk-tier.mjs classify <path...>\n');
      process.exitCode = 1;
      return;
    }
    const items = args.map((filePath) => ({ path: filePath, tier: classifyPath(filePath) }));
    const prSummary = classifyPr(args.map((filename) => ({ filename, additions: 0, deletions: 0, changes: 0 })));
    process.stdout.write(`${JSON.stringify({ files: items, summary: prSummary }, null, 2)}\n`);
    return;
  }

  if (command === 'gate') {
    try {
      const { result, prNumber } = await runGate();
      process.stdout.write(
        `PR #${prNumber}: tier=${result.tier} mode=${result.mode} conclusion=${result.conclusion} t0AutoMergeEligible=${result.t0AutoMergeEligible}\n`
      );
      if (result.conclusion === 'failure') {
        process.exitCode = 1;
      }
    } catch (error) {
      process.stderr.write(`PR Risk Gate error: ${error?.message || String(error)}\n`);
      process.exitCode = 1;
    }
    return;
  }

  process.stderr.write('Usage: node scripts/ops/pr-risk-tier.mjs <gate|classify> [...]\n');
  process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
