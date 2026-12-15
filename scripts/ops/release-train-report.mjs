#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { classifyCiImpact } from '../ci-impact.mjs';
import { classifyPath, classifyPathDetail, classifyPr } from './pr-risk-tier.mjs';

const CI_DOMAINS = ['core', 'web', 'chips_db', 'ws_poker', 'games', 'infra'];
const LANE_ORDER = ['docs', 'tests', 'frontend'];

function commitT0Lanes(fileItems) {
  if (!Array.isArray(fileItems) || fileItems.length === 0) return [];
  const lanes = new Set();
  for (const item of fileItems) {
    const cur = classifyPathDetail(item.filename);
    if (cur.tier !== 'T0' || !cur.lane) return [];
    if (item.previous_filename) {
      const prev = classifyPathDetail(item.previous_filename);
      if (prev.tier !== 'T0' || prev.lane === 'tests' || prev.lane !== cur.lane) return [];
    }
    if (cur.lane === 'tests' && item.filename !== 'scripts/test-all.mjs' && (item.status !== 'added' || item.previous_filename)) {
      return [];
    }
    lanes.add(cur.lane);
  }
  return LANE_ORDER.filter((l) => lanes.has(l));
}

function runGit(args, cwd) {
  const res = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (res.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed (${res.status}): ${(res.stderr || '').trim()}`);
  }
  return res.stdout;
}

function escapeCell(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').replaceAll('|', '\\|').trim();
}

function parseDiffTreeNameStatusZ(output) {
  const fileItems = [];
  const impactPaths = [];
  const migrationPaths = [];

  const tokens = output.split('\0');
  let i = 0;
  while (i < tokens.length) {
    const status = tokens[i++];
    if (!status) continue;
    if (status.startsWith('R') || status.startsWith('C')) {
      const previous_filename = tokens[i++] ?? '';
      const filename = tokens[i++] ?? '';
      if (!filename) continue;
      fileItems.push({
        filename,
        previous_filename,
        status: status.startsWith('R') ? 'renamed' : 'copied',
        additions: 0,
        deletions: 0,
        changes: 0,
      });
      impactPaths.push(filename);
      if (previous_filename) impactPaths.push(previous_filename);
      if (filename.startsWith('supabase/migrations/')) migrationPaths.push(filename);
      if (previous_filename.startsWith('supabase/migrations/')) migrationPaths.push(previous_filename);
    } else {
      const filename = tokens[i++] ?? '';
      if (!filename) continue;
      fileItems.push({
        filename,
        status: status === 'A' ? 'added' : status === 'D' ? 'removed' : 'modified',
        additions: 0,
        deletions: 0,
        changes: 0,
      });
      impactPaths.push(filename);
      if (filename.startsWith('supabase/migrations/')) migrationPaths.push(filename);
    }
  }

  return { fileItems, impactPaths, migrationPaths };
}

function hasParentCommit(sha, cwd) {
  const res = spawnSync('git', ['rev-parse', '--verify', '--quiet', `${sha}^`], { cwd, encoding: 'utf8' });
  return res.status === 0;
}

function formatAreas(impact) {
  const areas = CI_DOMAINS.filter((domain) => impact[domain]);
  if (impact.deploy_ws) areas.push('deploy_ws');
  return areas.length > 0 ? areas.join(', ') : 'none';
}

/**
 * Generate a Markdown release-train report for first-parent commits in from..to.
 * Uses local git only (no network calls).
 */
export function generateReleaseTrainReport({ from, to = 'origin/main', cwd = process.cwd() } = {}) {
  if (!from || typeof from !== 'string' || !from.trim()) {
    throw new Error('--from <git-ref> is required');
  }
  const fromRef = from.trim();
  const toRef = (typeof to === 'string' && to.trim()) ? to.trim() : 'origin/main';
  if (fromRef.startsWith('-')) {
    throw new Error('Invalid --from ref: must not start with "-"');
  }
  if (toRef.startsWith('-')) {
    throw new Error('Invalid --to ref: must not start with "-"');
  }

  const fromSha = runGit(['rev-parse', '--verify', `${fromRef}^{commit}`], cwd).trim();
  const toSha = runGit(['rev-parse', '--verify', `${toRef}^{commit}`], cwd).trim();

  const logOutput = runGit(
    ['log', '--first-parent', '--reverse', '--format=%H%x00%s', `${fromSha}..${toSha}`],
    cwd
  );

  const commits = [];
  const tierCounts = { T0: 0, T1: 0, T2: 0 };
  const allMigrations = new Set();

  for (const line of logOutput.split(/\r?\n/)) {
    if (!line) continue;
    const sep = line.indexOf('\0');
    if (sep === -1) continue;
    const sha = line.slice(0, sep);
    const subject = line.slice(sep + 1);

    const diffArgs = hasParentCommit(sha, cwd)
      ? ['-c', 'core.quotePath=false', 'diff-tree', '--no-commit-id', '-r', '--name-status', '-M', '-z', `${sha}^`, sha]
      : ['-c', 'core.quotePath=false', 'diff-tree', '--no-commit-id', '-r', '--name-status', '-M', '-z', '--root', sha];
    const diffOutput = runGit(diffArgs, cwd);
    const { fileItems, impactPaths, migrationPaths } = parseDiffTreeNameStatusZ(diffOutput);
    for (const m of migrationPaths) allMigrations.add(m);

    const prClassification = classifyPr(fileItems);
    const tier = prClassification.tier;
    tierCounts[tier] += 1;

    const impact = classifyCiImpact(impactPaths);
    const prMatches = [...subject.matchAll(/\(#(\d+)\)/g)];
    const pr = prMatches.length > 0 ? `#${prMatches.at(-1)[1]}` : 'direct';

    const t2Files = fileItems
      .filter((item) => classifyPath(item.filename) === 'T2' || (item.previous_filename && classifyPath(item.previous_filename) === 'T2'))
      .map((item) => item.previous_filename ? `${item.previous_filename} -> ${item.filename}` : item.filename);
    const t0Lanes = commitT0Lanes(fileItems);

    commits.push({
      sha,
      shortSha: sha.slice(0, 7),
      pr,
      title: subject,
      tier,
      impact,
      areas: formatAreas(impact),
      t2Files,
      t0Lanes,
    });
  }

  const wsDeployCommits = commits.filter((c) => c.impact.deploy_ws);
  const t2Commits = commits.filter((c) => c.tier === 'T2');
  const t0LaneCommits = commits.filter((c) => c.t0Lanes.length > 0);
  const wwwChanges = commits.some((c) => c.impact.web);
  const migrations = [...allMigrations].sort();

  const lines = [
    '# Release Train Report',
    '',
    `- **From:** \`${fromRef}\` (\`${fromSha.slice(0, 12)}\`)`,
    `- **To:** \`${toRef}\` (\`${toSha.slice(0, 12)}\`)`,
    `- **Commits:** ${commits.length} (T0: ${tierCounts.T0}, T1: ${tierCounts.T1}, T2: ${tierCounts.T2})`,
    `- **WWW changes:** ${wwwChanges ? 'yes' : 'no'}`,
    '',
    '| PR | Title | Tier | Areas |',
    '| --- | --- | --- | --- |',
  ];

  if (commits.length === 0) {
    lines.push('| - | (no commits in range) | - | - |');
  } else {
    for (const c of commits) {
      lines.push(`| ${escapeCell(c.pr)} | ${escapeCell(c.title)} | ${c.tier} | ${escapeCell(c.areas)} |`);
    }
  }

  lines.push('', '## WS Production deploy needed', '');
  if (wsDeployCommits.length === 0) {
    lines.push('No (`deploy_ws` not triggered in this range).');
  } else {
    lines.push(`Yes (${wsDeployCommits.length} commit(s) touch the WS deploy surface):`);
    for (const c of wsDeployCommits) {
      lines.push(`- ${c.pr} (\`${c.shortSha}\`): ${escapeCell(c.title)}`);
    }
  }

  lines.push('', '## DB migrations', '');
  if (migrations.length === 0) {
    lines.push('None.');
  } else {
    for (const m of migrations) {
      lines.push(`- \`${m}\``);
    }
  }

  lines.push('', '## T2 changes to check', '');
  if (t2Commits.length === 0) {
    lines.push('None.');
  } else {
    for (const c of t2Commits) {
      const filesPart = c.t2Files.length > 0 ? ` — ${c.t2Files.slice(0, 5).map((f) => `\`${f}\``).join(', ')}${c.t2Files.length > 5 ? ` (+${c.t2Files.length - 5} more)` : ''}` : '';
      lines.push(`- ${c.pr} (\`${c.shortSha}\`): ${escapeCell(c.title)}${filesPart}`);
    }
  }

  lines.push('', '## Merged through the T0 lanes (no OWNER code review)', '');
  if (t0LaneCommits.length === 0) {
    lines.push('None.');
  } else {
    for (const c of t0LaneCommits) {
      lines.push(`- ${c.pr} (\`${c.shortSha}\`, lanes: ${c.t0Lanes.join(', ')}): ${escapeCell(c.title)}`);
    }
  }

  lines.push('', '## WWW changes', '');
  lines.push(wwwChanges ? 'yes' : 'no');

  return {
    markdown: `${lines.join('\n')}\n`,
    fromSha,
    toSha,
    commits,
    tierCounts,
    wsDeployNeeded: wsDeployCommits.length > 0,
    migrations,
    t0LaneCommits,
    wwwChanges,
  };
}

function parseCliArgs(argv) {
  let from = '';
  let to = 'origin/main';
  let out = '';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--from') {
      from = argv[++i] ?? '';
    } else if (arg === '--to') {
      to = argv[++i] ?? '';
    } else if (arg === '--out') {
      out = argv[++i] ?? '';
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { from, to, out };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { from, to, out } = parseCliArgs(process.argv.slice(2));
    const report = generateReleaseTrainReport({ from, to });
    if (out) {
      fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
      fs.writeFileSync(out, report.markdown, 'utf8');
      process.stdout.write(`Wrote release train report to ${out} (${report.commits.length} commits)\n`);
    } else {
      process.stdout.write(report.markdown);
    }
  } catch (error) {
    process.stderr.write(`Release train report error: ${error?.message || String(error)}\n`);
    process.exitCode = 1;
  }
}
