#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const GATE_MARKER = '<!-- pr-risk-gate -->';
const SHA_RE = /^[0-9a-f]{40}$/;
const INT_RE = /^(?:0|[1-9]\d*)$/;
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const BOT_AUTHOR = 'arcade-code-agent[bot]';
const OWNER_LOGIN = 'krzysztofcal';
const COMMENT_BOT = 'github-actions[bot]';
const MAX_T0_FILES = 20, MAX_T0_LINES = 800, MAX_FRONTEND_FILES = 10, MAX_FRONTEND_LINES = 300;
const MAX_API_FILES = 3000, MAX_LISTED_FILES = 10;

const OPERATIONAL_WORDS = Object.freeze([
  'prod', 'release', 'deploy', 'restart', 'recovery', 'disaster', 'runbook',
  'vps', 'ledger', 'migration', 'secret', 'billing', 'security', 'csp', 'guard',
]);
const SPECS_EXCLUDED_WORDS = Object.freeze([
  ...OPERATIONAL_WORDS, 'operation', 'activation', 'incident', 'legal', 'privacy', 'terms', 'consent',
]);
const JS_EXCLUDED_DIRS = Object.freeze([
  'js/auth/', 'js/chips/', 'js/vendor/', 'js/xp/', 'js/core/',
]);
const JS_EXCLUDED_KEYWORDS = Object.freeze([
  'consent', 'klaro', 'analytics', 'auth', 'supabase', 'xp', 'profile', 'privacy',
  'ugc', 'billing', 'chips', 'ledger', 'admin', 'recorder', 'secure', 'gate',
  'policy', 'security', 'csp',
]);
const FRONTEND_IMAGE_EXT_RE = /\.(?:png|webp|jpg|jpeg|gif)$/;
const T2_PREFIXES = Object.freeze([
  'ws-server/', 'ws-tests/', 'shared/', 'poker/', 'mobile/', 'supabase/', 'netlify/',
  'infra/', '.github/', '.claude/', '.specify/', '.agents/', 'scripts/', 'docs/ops/',
  'specs/1159-', 'specs/1229-',
]);
const T2_FILES = new Set([
  'netlify.toml', '_headers', 'package.json', 'package-lock.json', 'agents.md',
  'claude.md', 'review.md', 'skills.md', '.gitattributes', '.gitmodules', 'guard.config.json',
]);
const T2_KEYWORDS = Object.freeze(['chips', 'ledger', 'billing', 'escrow', 'migration', 'secret']);
const LANE_ORDER = Object.freeze(['docs', 'tests', 'frontend']);

export const T0_CODEOWNERS_UNOWNED = Object.freeze([
  '/docs/antigravity-evaluation.md', '/docs/*-plan.md', '/docs/*-audit.md',
  '/specs/', '/tests/', '/scripts/test-all.mjs', '/css/', '/js/', '/assets/', '/img/',
]);
const SPECS_REOWNED_KEYWORDS = Object.freeze([...SPECS_EXCLUDED_WORDS, 'chips', 'escrow']);
const JS_REOWNED_KEYWORDS = Object.freeze([...new Set([...JS_EXCLUDED_KEYWORDS, ...T2_KEYWORDS])]);
export const T0_CODEOWNERS_REOWNED = Object.freeze([
  ...[...OPERATIONAL_WORDS, 'chips', 'escrow'].map((w) => `/docs/*${w}*`),
  '/specs/1159-*/',
  '/specs/1229-*/',
  ...SPECS_REOWNED_KEYWORDS.flatMap((w) => [`/specs/**/*${w}*`, `/specs/**/*${w}*/`]),
  ...JS_EXCLUDED_DIRS.map((d) => `/${d}`),
  ...JS_REOWNED_KEYWORDS.flatMap((w) => [`/js/**/*${w}*`, `/js/**/*${w}*/`]),
  '*.svg',
]);

const TEST_ALL_LINE_RE = /^run\("node", \[(?:"--test", )?"tests\/([A-Za-z0-9._/-]+)\.test\.mjs"\], "([a-z0-9-]+)"\);$/;
const FRONTEND_FORBIDDEN_LITERALS = Object.freeze([
  '://', 'eval(', 'new Function', 'document.write', 'innerHTML', 'insertAdjacentHTML',
  'outerHTML', 'document.cookie', 'srcdoc', 'console.log', 'import(',
]);
const FRONTEND_FORBIDDEN_PATTERNS = Object.freeze([
  /<script/i,
  /srcdoc/i,
  /\beval\b/,
  /\bFunction\b/,
  /\bnew\s+Function\b/,
  /(?:^|[;{}]|\*\/)\s*(?:import|export)\b/,
  /\bimport\s*\(/,
  /\bset(?:Timeout|Interval)(?:\s*\?\.)?\s*\(\s*["'`]/,
  /\b(?:javascript|vbscript)\s*:/i,
  /\bdata:\s*(?:text\/|image\/svg\+xml|application\/)/i,
  /["'`(]\s*\/\/[^\s\/]/,
]);
const TIER_RANK = Object.freeze({ T0: 0, T1: 1, T2: 2 });
const maxTier = (a, b) => (TIER_RANK[a] >= TIER_RANK[b] ? a : b);

function hasOddPathSyntax(raw) {
  return /[^\x20-\x7e]|\\/.test(raw) || raw !== raw.trim() ||
    raw.startsWith('/') || raw.endsWith('/') || raw.includes('//') ||
    raw.split('/').some((s) => !s || s === '.' || s === '..');
}

export function classifyPathDetail(filePath) {
  if (typeof filePath !== 'string' || !filePath.trim()) return { tier: 'T1', lane: null };
  const slashed = filePath.trim().replaceAll('\\', '/').replace(/^(?:\.\/|\/)+/, '');
  const lower = path.posix.normalize(slashed).replace(/^\/+/, '').toLowerCase();
  if (!lower || lower === '.' || lower === '..' || lower.startsWith('../')) return { tier: 'T1', lane: null };
  const isTestAll = lower === 'scripts/test-all.mjs';
  if (
    T2_FILES.has(lower) ||
    T2_PREFIXES.some((p) => lower.startsWith(p) && !(isTestAll && p === 'scripts/')) ||
    T2_KEYWORDS.some((w) => lower.includes(w))
  ) {
    return { tier: 'T2', lane: null };
  }
  const topDoc = /^docs\/([^/]+)$/.exec(lower);
  if (topDoc && OPERATIONAL_WORDS.some((w) => topDoc[1].includes(w))) return { tier: 'T2', lane: null };
  if (hasOddPathSyntax(filePath)) return { tier: 'T1', lane: null };

  if (filePath === 'docs/antigravity-evaluation.md' || /^docs\/[^/]*-(?:plan|audit)\.md$/.test(filePath)) {
    return { tier: 'T0', lane: 'docs' };
  }
  if (/^specs\/.+\.md$/.test(filePath) && !SPECS_EXCLUDED_WORDS.some((w) => lower.includes(w))) {
    return { tier: 'T0', lane: 'docs' };
  }
  if (filePath === 'scripts/test-all.mjs' || /^tests\/.+$/.test(filePath)) {
    return { tier: 'T0', lane: 'tests' };
  }
  if (/^css\/.+\.css$/.test(filePath)) {
    return { tier: 'T0', lane: 'frontend' };
  }
  if (/^js\/.+\.js$/.test(filePath)) {
    if (JS_EXCLUDED_DIRS.some((d) => lower.startsWith(d))) return { tier: 'T1', lane: null };
    const jsSubpath = lower.slice('js/'.length);
    if (JS_EXCLUDED_KEYWORDS.some((w) => jsSubpath.includes(w))) return { tier: 'T1', lane: null };
    return { tier: 'T0', lane: 'frontend' };
  }
  if (/^(?:assets|img)\/.+$/.test(filePath) && FRONTEND_IMAGE_EXT_RE.test(filePath)) {
    return { tier: 'T0', lane: 'frontend' };
  }
  return { tier: 'T1', lane: null };
}

export const classifyPath = (filePath) => classifyPathDetail(filePath).tier;

function parseUnifiedPatch(patch) {
  if (typeof patch !== 'string' || !patch) return null;
  const added = [];
  let removedCount = 0;
  let inHunk = false;
  for (const line of patch.split(/\r?\n/)) {
    if (line.startsWith('@@')) { inHunk = true; continue; }
    if (!inHunk) continue;
    if (line.startsWith('+') ) added.push(line.slice(1));
    else if (line.startsWith('-')) removedCount++;
  }
  return inHunk ? { added, removedCount } : null;
}

function isValidTestAllPatch(patch) {
  const parsed = parseUnifiedPatch(patch);
  if (!parsed || parsed.removedCount > 0 || parsed.added.length === 0) return false;
  for (const line of parsed.added) {
    const m = TEST_ALL_LINE_RE.exec(line);
    if (!m) return false;
    const testPath = `tests/${m[1]}.test.mjs`;
    if (hasOddPathSyntax(testPath)) return false;
  }
  return true;
}

function findForbiddenFrontendToken(patch) {
  const parsed = parseUnifiedPatch(patch);
  if (!parsed) return 'missing or invalid patch';
  for (const line of parsed.added) {
    for (const tok of FRONTEND_FORBIDDEN_LITERALS) {
      if (line.includes(tok)) return tok;
    }
    for (const re of FRONTEND_FORBIDDEN_PATTERNS) {
      const m = re.exec(line);
      if (m) return m[0];
    }
  }
  // Also check the joined added text so calls split across lines (e.g. setTimeout(\n "x")) are caught.
  const joined = parsed.added.join('\n');
  for (const re of FRONTEND_FORBIDDEN_PATTERNS) {
    const m = re.exec(joined);
    if (m) return m[0];
  }
  return null;
}

export function classifyPr(files, { truncated = false } = {}) {
  const byTier = { T0: [], T1: [], T2: [] };
  const reasons = [];
  if (!Array.isArray(files) || files.length === 0) {
    if (truncated) reasons.push(`PR file list truncated (>=${MAX_API_FILES} files)`);
    reasons.push('empty or invalid PR file list; downgraded to T1 (fail-closed)');
    return { tier: 'T1', reasons, byTier, lanes: [], fileCount: 0, changedLines: 0, frontendFiles: 0, frontendLines: 0, fileResults: [] };
  }
  let changedLines = 0, frontendFiles = 0, frontendLines = 0, baseTier = 'T0';
  const lanesSet = new Set();
  const itemReasons = new Set();
  const fileResults = [];
  for (const item of files) {
    const fn = typeof item?.filename === 'string' ? item.filename : '';
    const prev = typeof item?.previous_filename === 'string' ? item.previous_filename : '';
    const status = typeof item?.status === 'string' ? item.status : '';
    const curDetail = classifyPathDetail(fn);
    const prevDetail = prev ? classifyPathDetail(prev) : { tier: 'T0', lane: null };
    let fileTier = maxTier(curDetail.tier, prevDetail.tier);
    let fileLane = fileTier === 'T0' ? curDetail.lane : null;

    if (fileTier === 'T0' && prev) {
      if (prevDetail.lane === 'tests') {
        fileTier = 'T1';
        fileLane = null;
        itemReasons.add('renaming or copying from tests lane requires OWNER review');
      } else if (prevDetail.lane !== curDetail.lane) {
        fileTier = 'T1';
        fileLane = null;
        itemReasons.add('cross-lane rename or copy requires OWNER review');
      }
    }

    const adds = Number.isFinite(item?.additions) ? Math.max(0, item.additions) : 0;
    const dels = Number.isFinite(item?.deletions) ? Math.max(0, item.deletions) : 0;
    const chg = Number.isFinite(item?.changes) ? Math.max(0, item.changes) : 0;
    const itemLines = Math.max(chg, adds + dels);
    changedLines += itemLines;

    if (fileTier === 'T0' && fileLane === 'tests') {
      if (fn === 'scripts/test-all.mjs') {
        if (prev || status === 'removed' || status === 'renamed' || !isValidTestAllPatch(item?.patch)) {
          fileTier = 'T1';
          fileLane = null;
          itemReasons.add('scripts/test-all.mjs requires a patch with zero removed lines and only valid run() test entries');
        }
      } else if (status !== 'added' || Boolean(prev)) {
        fileTier = 'T1';
        fileLane = null;
        itemReasons.add('tests/** files in T0 lane must have status "added" without previous_filename');
      }
    } else if (fileTier === 'T0' && fileLane === 'frontend') {
      const isTextFrontend = fn.endsWith('.css') || fn.endsWith('.js');
      const hasPatch = typeof item?.patch === 'string' && item.patch.length > 0;
      if (isTextFrontend || hasPatch) {
        const forbidden = findForbiddenFrontendToken(item?.patch);
        if (forbidden) {
          fileTier = 'T1';
          fileLane = null;
          itemReasons.add(`frontend file rejected by content check (${forbidden})`);
        }
      }
      if (fileTier === 'T0') {
        frontendFiles++;
        frontendLines += itemLines;
      }
    }

    byTier[fileTier].push(fn || '(unknown)');
    baseTier = maxTier(baseTier, fileTier);
    if (fileTier === 'T0' && fileLane) lanesSet.add(fileLane);
    fileResults.push({ filename: fn, tier: fileTier, lane: fileLane });
  }
  const lanes = LANE_ORDER.filter((l) => lanesSet.has(l));
  const fileCount = files.length;
  let tier = baseTier;
  if (byTier.T2.length > 0) reasons.push(`${byTier.T2.length} T2 high-risk file(s) matched`);
  if (byTier.T1.length > 0) reasons.push(`${byTier.T1.length} T1 file(s) require OWNER review`);
  for (const r of [...itemReasons].slice(0, 3)) reasons.push(r);
  if (truncated) { if (baseTier === 'T0') tier = 'T1'; reasons.push(`PR file list truncated (>=${MAX_API_FILES} files)`); }
  if (baseTier === 'T0' && frontendFiles > MAX_FRONTEND_FILES) { tier = 'T1'; reasons.push(`frontend file count ${frontendFiles} > ${MAX_FRONTEND_FILES}`); }
  if (baseTier === 'T0' && frontendLines > MAX_FRONTEND_LINES) { tier = 'T1'; reasons.push(`frontend changed lines ${frontendLines} > ${MAX_FRONTEND_LINES}`); }
  if (baseTier === 'T0' && fileCount > MAX_T0_FILES) { tier = 'T1'; reasons.push(`file count ${fileCount} > ${MAX_T0_FILES}`); }
  if (baseTier === 'T0' && changedLines > MAX_T0_LINES) { tier = 'T1'; reasons.push(`changed lines ${changedLines} > ${MAX_T0_LINES}`); }
  if (tier === 'T0' && reasons.length === 0) reasons.push(`all ${fileCount} file(s) (${changedLines} lines) match T0 lane(s): ${lanes.join(', ')}`);
  return { tier, reasons, byTier, lanes, fileCount, changedLines, frontendFiles, frontendLines, fileResults };
}

function patternToRegex(pattern, caseInsensitive = false) {
  let pat = pattern;
  const dirOnly = pat.endsWith('/');
  if (dirOnly) pat = pat.slice(0, -1);
  if (pat.startsWith('/')) pat = pat.slice(1);
  else if (!pat.includes('/')) pat = `**/${pat}`;
  let re = '^';
  for (let i = 0; i < pat.length; i++) {
    if (pat[i] === '*') {
      re += pat[i + 1] === '*' ? (pat[i + 2] === '/' ? ((i += 2), '(?:.*/)?') : ((i += 1), '.*')) : '[^/]*';
    } else if (pat[i] === '?') re += '[^/]';
    else re +=pat[i].replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(re + (dirOnly ? '/.*$' : '(?:/.*)?$'), caseInsensitive ? 'i' : '');
}

export function parseCodeowners(content) {
  if (typeof content !== 'string' || !content.trim()) return [];
  const rules = [];
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const [pattern, ...owners] = line.split(/\s+/);
    rules.push({ pattern, owners, regex: patternToRegex(pattern, false), regexCI: patternToRegex(pattern, true) });
  }
  return rules;
}

export function ownersFor(rules, filePath, { caseInsensitive = false } = {}) {
  if (!Array.isArray(rules) || rules.length === 0 || typeof filePath !== 'string' || !filePath) return [];
  let matched = null;
  for (const r of rules) if ((caseInsensitive ? r.regexCI : r.regex)?.test(filePath)) matched = r;
  return matched ? matched.owners : [];
}

// Non-printable-ASCII paths are never "surely owned": glob semantics (e.g. `?` vs UTF-16/UTF-8 units) may
// differ from GitHub, so such PRs fail closed in enforce mode.
export const isSurelyOwnedPath = (rules, filePath) =>
  typeof filePath === 'string' && !/[^\x20-\x7e]/.test(filePath) &&
  ownersFor(rules, filePath, { caseInsensitive: false }).length > 0 &&
  ownersFor(rules, filePath, { caseInsensitive: true }).length > 0;

const badReview = (error) => ({ ok: false, head: null, reviewer: null, p0: null, p1: null, p2: null, error });

export function parseReviewRecord(body) {
  if (typeof body !== 'string') return badReview('missing_pr_body');
  const opens = [...body.matchAll(/<!--\s*pr-risk-review(?=\s|$)/g)];
  if (opens.length === 0) return badReview('missing_review_record');
  const start = opens.at(-1).index + opens.at(-1)[0].length;
  const close = body.indexOf('-->', start);
  if (close === -1) return badReview('unclosed_review_record');
  const inner = body.slice(start, close);
  const nl = inner.search(/\r?\n/);
  if (nl === -1 || /[^\t ]/.test(inner.slice(0, nl))) return badReview('malformed_review_record_header');

  const allowed = new Set(['head', 'reviewer', 'p0', 'p1', 'p2']);
  const f = Object.create(null);
  for (const line of inner.slice(nl).split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const kv = /^([a-z0-9_]+):\s*(.*)$/.exec(line);
    if (!kv) return badReview('malformed_review_record_line');
    if (!allowed.has(kv[1])) return badReview('unknown_review_field');
    if (Object.hasOwn(f, kv[1])) return badReview('duplicate_review_field');
    f[kv[1]] = kv[2].trim();
  }
  for (const k of allowed) if (!Object.hasOwn(f, k)) return badReview('missing_review_field');
  if (!SHA_RE.test(f.head)) return badReview('invalid_review_head');
  if (f.reviewer.length < 1 || f.reviewer.length > 200 || /[\x00-\x1f\x7f]/.test(f.reviewer)) return badReview('invalid_review_reviewer');
  for (const k of ['p0', 'p1', 'p2']) if (!INT_RE.test(f[k]) || !Number.isSafeInteger(Number(f[k]))) return badReview('invalid_review_count');
  return { ok: true, head: f.head, reviewer: f.reviewer, p0: Number(f.p0), p1: Number(f.p1), p2: Number(f.p2), error: null };
}

function hasOwnerHeadApproval(reviews, headSha) {
  if (!Array.isArray(reviews) || !SHA_RE.test(headSha)) return false;
  let latestSubstantive = null;
  for (const r of reviews) {
    if (r?.user?.login !== OWNER_LOGIN) continue;
    const state = typeof r?.state === 'string' ? r.state.toUpperCase() : '';
    if (state === 'APPROVED' || state === 'CHANGES_REQUESTED' || state === 'DISMISSED') {
      latestSubstantive = r;
    }
  }
  return Boolean(
    latestSubstantive &&
    String(latestSubstantive.state).toUpperCase() === 'APPROVED' &&
    latestSubstantive.commit_id === headSha
  );
}

export function evaluateGate({ mode, pr, files, truncated = false, codeownersContent, reviews = [] }) {
  const effectiveMode = mode === 'enforce' ? 'enforce' : 'shadow';
  const classification = classifyPr(files, { truncated });
  const tier = classification.tier;
  const review = parseReviewRecord(pr?.body ?? '');
  const rules = typeof codeownersContent === 'string' ? parseCodeowners(codeownersContent) : [];
  const codeownersValid = rules.length > 0;
  const itemResults = classification.fileResults || [];

  let ownedCurrentCount = 0, ownedT0Count = 0, unownedNonT0Count = 0, renameOutCount = 0;
  if (codeownersValid && Array.isArray(files)) {
    for (let i = 0; i < files.length; i++) {
      const item = files[i];
      const fn = typeof item?.filename === 'string' ? item.filename : '';
      const prev = typeof item?.previous_filename === 'string' ? item.previous_filename : '';
      const ownedCur = fn ? isSurelyOwnedPath(rules, fn) : false;
      const ownedPrev = prev ? isSurelyOwnedPath(rules, prev) : false;
      const itemTier = itemResults[i]?.tier ?? maxTier(classifyPath(fn), prev ? classifyPath(prev) : 'T0');
      const isT0 = itemTier === 'T0' && (!prev || classifyPath(prev) === 'T0');
      if (ownedCur) { ownedCurrentCount++; if (isT0) ownedT0Count++; }
      else { if (ownedPrev) renameOutCount++; if (!isT0 || ownedPrev) unownedNonT0Count++; }
    }
  }

  const ownerReviewRequired = codeownersValid && Array.isArray(files) && files.length > 0 && ownedCurrentCount > 0;
  const headSha = typeof pr?.head?.sha === 'string' ? pr.head.sha : '';
  const baseRef = typeof pr?.base?.ref === 'string' ? pr.base.ref : '';
  const author = typeof pr?.user?.login === 'string' ? pr.user.login : '';
  const reasons = [];
  if (!codeownersValid) reasons.push('CODEOWNERS missing, unreadable, or empty');
  if (ownedT0Count > 0) reasons.push('T0-classified file(s) are owned by CODEOWNERS');
  if (renameOutCount > 0) reasons.push('rename out of an owned path – split the PR or the OWNER merges via bypass');
  if (pr?.draft !== false) reasons.push('PR is a draft');
  if (baseRef !== 'main') reasons.push(`base branch is "${baseRef || '(unknown)'}" (must be "main")`);
  if (author !== BOT_AUTHOR) reasons.push(`PR author is "${author || '(unknown)'}" (must be "${BOT_AUTHOR}")`);
  if (!SHA_RE.test(headSha)) reasons.push('PR head SHA missing or invalid');
  if (!review.ok) reasons.push(`review record missing or invalid (${review.error})`);
  else {
    if (SHA_RE.test(headSha) && review.head !== headSha) reasons.push('review record head does not match PR head');
    if (review.p0 > 0 || review.p1 > 0 || review.p2 > 0) reasons.push(`review has findings (p0=${review.p0}, p1=${review.p1}, p2=${review.p2})`);
  }

  const t0AutoMergeEligible = codeownersValid && tier === 'T0' && !ownerReviewRequired && reasons.length === 0;
  const ownerApproved = hasOwnerHeadApproval(reviews, headSha);
  const ownerApprovalUsed = codeownersValid && Array.isArray(files) && files.length > 0 && !ownerReviewRequired && !t0AutoMergeEligible && ownerApproved;

  let enforceConclusion = 'failure';
  const enforceSummary = [];
  if (!codeownersValid) {
    enforceSummary.push('PR gate failed: CODEOWNERS missing, unreadable, or empty (fail-closed)');
  } else if (ownerReviewRequired) {
    enforceConclusion = 'success';
    enforceSummary.push('OWNER code-owner review required (enforced by GitHub ruleset)', ...classification.reasons);
  } else if (t0AutoMergeEligible) {
    enforceConclusion = 'success';
    enforceSummary.push(`T0 auto-merge eligible: unowned T0 lane(s) (${classification.lanes.join(', ')}) and verified review record`, ...classification.reasons);
  } else if (ownerApprovalUsed) {
    enforceConclusion = 'success';
    enforceSummary.push(`OWNER approval (${OWNER_LOGIN}) verified for HEAD ${headSha.slice(0, 7)}`, ...classification.reasons);
  } else {
    enforceSummary.push(unownedNonT0Count > 0
      ? `PR gate failed: ${unownedNonT0Count} non-T0 file(s) not surely owned by CODEOWNERS`
      : 'T0 auto-merge gate failed: PR has no CODEOWNERS-owned files and is not T0-eligible');
    if (tier !== 'T0') enforceSummary.push(...classification.reasons);
    enforceSummary.push(...reasons);
  }

  const conclusion = effectiveMode === 'enforce' ? enforceConclusion : 'success';
  const summary = effectiveMode === 'enforce'
    ? enforceSummary : [`Shadow mode (always success); enforce would decide: ${enforceConclusion}`, ...enforceSummary];
  return {
    tier, conclusion, t0AutoMergeEligible, ownerReviewRequired, ownerApproved, ownerApprovalUsed,
    codeownersValid, summary, mode: effectiveMode, classification, review,
  };
}

// Single-character strip avoids CodeQL multi-character HTML filtering alerts.
const sanitizeInline = (value) => String(value ?? '').replace(/[`<>\r\n]/g, '').trim();

export function renderDecisionPacket(result, pr, mode) {
  const effectiveMode = mode === 'enforce' ? 'enforce' : 'shadow';
  const { tier, conclusion, t0AutoMergeEligible, ownerReviewRequired, ownerApproved, ownerApprovalUsed, classification, review, summary } = result;
  const { byTier, fileCount, changedLines, lanes = [] } = classification;
  const headSha = typeof pr?.head?.sha === 'string' && pr.head.sha ? pr.head.sha.slice(0, 7) : 'unknown';
  const reviewStatus = !review.ok ? `invalid/missing (${review.error})`
    : `ok (${sanitizeInline(review.reviewer) || 'unknown'}, ${review.head === pr?.head?.sha ? 'matches HEAD' : 'stale'}, p0=${review.p0}, p1=${review.p1}, p2=${review.p2})`;
  const lanesText = lanes.length > 0 ? lanes.join(', ') : 'none';
  const ownerApprovalText = ownerApprovalUsed
    ? `yes (${OWNER_LOGIN} approved HEAD)`
    : ownerApproved
      ? `present (${OWNER_LOGIN} approved HEAD, not needed)`
      : 'no';

  const lines = [
    GATE_MARKER, `### PR Risk Gate — ${tier}`,
    `- **Mode / Verdict:** \`${effectiveMode}\` → **${conclusion}**`,
    `- OWNER review required by CODEOWNERS: ${ownerReviewRequired ? 'yes' : 'no'}`,
    `- **T0 lanes:** ${lanesText} | **OWNER approval:** ${ownerApprovalText}`,
    `- **Head:** \`${headSha}\` | **Files:** ${fileCount} (T0:${byTier.T0.length}, T1:${byTier.T1.length}, T2:${byTier.T2.length}) | **Lines:** ${changedLines}`,
    `- **Review record:** ${reviewStatus}`,
  ];
  if (t0AutoMergeEligible) lines.push(`- **Next step:** Coordinator may enable auto-merge (squash) as ${BOT_AUTHOR}`);
  else if (Array.isArray(summary) && summary.length > 0) {
    lines.push(`- **Details:** ${sanitizeInline(summary[0])}`);
    for (const extra of summary.slice(1, 4)) lines.push(`  - ${sanitizeInline(extra)}`);
  }
  const ownedFiles = [...byTier.T2, ...byTier.T1];
  if (ownedFiles.length > 0) {
    lines.push(`- **T1/T2 files (${ownedFiles.length}):**`);
    for (const f of ownedFiles.slice(0, MAX_LISTED_FILES)) lines.push(`  - \`${sanitizeInline(f)}\``);
    if (ownedFiles.length > MAX_LISTED_FILES) lines.push(`  - ... and ${ownedFiles.length - MAX_LISTED_FILES} more`);
  }
  return lines.join('\n');
}

async function githubJson(fetchImpl, url, { method = 'GET', token, body } = {}) {
  const res = await fetchImpl(url, {
    method,
    headers: {
      Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'arcade-pr-risk-gate',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const err = new Error(`GitHub API ${method} ${url} failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function runGate({ env = process.env, fetchImpl = globalThis.fetch, apiBase = 'https://api.github.com' } = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('Global fetch is unavailable');
  const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, GITHUB_EVENT_PATH: eventPath, PR_RISK_GATE_BASE_SHA: envBaseSha } = env;
  const mode = env.PR_RISK_GATE_MODE === 'enforce' ? 'enforce' : 'shadow';
  if (!repo || !REPO_RE.test(repo)) throw new Error('Invalid or missing GITHUB_REPOSITORY');
  if (!token) throw new Error('Missing GITHUB_TOKEN');
  if (!eventPath) throw new Error('Missing GITHUB_EVENT_PATH');

  const event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  const prNumber = event?.pull_request?.number;
  if (!Number.isSafeInteger(prNumber) || prNumber <= 0) throw new Error('Invalid pull_request.number');
  const pr = await githubJson(fetchImpl, `${apiBase}/repos/${repo}/pulls/${prNumber}`, { token });
  if (!pr || !SHA_RE.test(pr?.head?.sha ?? '')) throw new Error('Re-fetched PR missing valid head.sha');
  if (!SHA_RE.test(pr?.base?.sha ?? '')) throw new Error('Re-fetched PR missing valid base.sha');
  if (typeof envBaseSha === 'string' && envBaseSha.length > 0 && pr.base.sha !== envBaseSha) {
    throw new Error(`Re-fetched PR base SHA (${pr.base.sha}) differs from PR_RISK_GATE_BASE_SHA (${envBaseSha})`);
  }
  const eventHeadSha = event?.pull_request?.head?.sha;
  if (typeof eventHeadSha === 'string' && eventHeadSha.length > 0 && pr.head.sha !== eventHeadSha) {
    throw new Error(`Re-fetched PR head SHA (${pr.head.sha}) differs from event head SHA (${eventHeadSha})`);
  }

  const files = [];
  let truncated = false;
  for (let page = 1; page <= MAX_API_FILES / 100; page++) {
    const items = await githubJson(fetchImpl, `${apiBase}/repos/${repo}/pulls/${prNumber}/files?per_page=100&page=${page}`, { token });
    if (!Array.isArray(items)) throw new Error('Unexpected PR files response');
    for (const item of items) { files.push(item); if (files.length >= MAX_API_FILES) { truncated = true; break; } }
    if (truncated || items.length < 100) break;
  }

  let codeownersContent = '';
  try {
    const data = await githubJson(fetchImpl, `${apiBase}/repos/${repo}/contents/.github/CODEOWNERS?ref=${pr.base.sha}`, { token });
    if (data?.encoding === 'base64' && typeof data?.content === 'string') {
      codeownersContent = Buffer.from(data.content, 'base64').toString('utf8');
    }
  } catch {}
  const preliminary = evaluateGate({ mode, pr, files, truncated, codeownersContent });
  let reviews = [];
  if (preliminary.codeownersValid && !preliminary.ownerReviewRequired && !preliminary.t0AutoMergeEligible) {
    for (let page = 1; page <= 10; page++) {
      const items = await githubJson(fetchImpl, `${apiBase}/repos/${repo}/pulls/${prNumber}/reviews?per_page=100&page=${page}`, { token });
      if (!Array.isArray(items)) throw new Error('Unexpected PR reviews response');
      reviews.push(...items);
      if (items.length < 100) break;
    }
  }
  const result = reviews.length > 0
    ? evaluateGate({ mode, pr, files, truncated, codeownersContent, reviews })
    : preliminary;
  const packet = renderDecisionPacket(result, pr, mode);

  let existing = null;
  for (let page = 1; page <= 10; page++) {
    const comments = await githubJson(fetchImpl, `${apiBase}/repos/${repo}/issues/${prNumber}/comments?per_page=100&page=${page}`, { token });
    if (!Array.isArray(comments)) throw new Error('Unexpected comments response');
    existing = comments.find((c) => c?.user?.login === COMMENT_BOT && typeof c?.body === 'string' && c.body.startsWith(GATE_MARKER));
    if (existing || comments.length < 100) break;
  }
  let commentNote = '';
  try {
    await githubJson(fetchImpl, existing ? `${apiBase}/repos/${repo}/issues/comments/${existing.id}` : `${apiBase}/repos/${repo}/issues/${prNumber}/comments`, {
      method: existing ? 'PATCH' : 'POST', token, body: { body: packet },
    });
  } catch (error) {
    if (error?.status !== 403) throw error;
    commentNote = 'PR Risk Gate note: unable to upsert PR comment (HTTP 403, read-only token on fork PR); continuing.';
    process.stderr.write(`${commentNote}\n`);
  }
  if (env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(env.GITHUB_STEP_SUMMARY, commentNote ? `${packet}\n\n${commentNote}\n` : `${packet}\n`);
  }
  return { result, packet, prNumber };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== 'gate') {
    process.stderr.write('Usage: node scripts/ops/pr-risk-tier.mjs gate\n');
    process.exitCode = 1;
  } else {
    try {
      const { result, prNumber } = await runGate();
      process.stdout.write(`PR #${prNumber}: tier=${result.tier} mode=${result.mode} conclusion=${result.conclusion}\n`);
      if (result.conclusion === 'failure') process.exitCode = 1;
    } catch (error) {
      process.stderr.write(`PR Risk Gate error: ${error?.message || String(error)}\n`);
      process.exitCode = 1;
    }
  }
}
