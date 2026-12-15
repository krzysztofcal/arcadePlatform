import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { generateReleaseTrainReport } from '../scripts/ops/release-train-report.mjs';

function makeGit(cwd) {
  return (args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

test('release-train-report summarizes first-parent commits, tiers, CI areas, migrations, and renames', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-train-'));
  const git = makeGit(dir);

  try {
    git(['init', '-q', '-b', 'main']);
    git(['config', 'user.name', 'Release Test']);
    git(['config', 'user.email', 'release@example.test']);

    // Baseline tagged commit
    fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'README.md'), 'base\n');
    fs.writeFileSync(path.join(dir, 'docs', 'legacy-plan.md'), 'old\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Initial baseline (#100)']);
    git(['tag', 'release-20261201-1']);

    // 1. T0 docs PR (with issue reference before PR number)
    fs.writeFileSync(path.join(dir, 'docs', 'feature-plan.md'), 'plan\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Add feature plan (#999) (#101)']);

    // 2. T1 WWW PR
    fs.mkdirSync(path.join(dir, 'css'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'css', 'portal.css'), 'body{}\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Update portal styles (#102)']);

    // 3. T2 WS + DB migration PR
    fs.mkdirSync(path.join(dir, 'ws-server'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'supabase', 'migrations'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'ws-server', 'server.mjs'), '// ws\n');
    fs.writeFileSync(path.join(dir, 'supabase', 'migrations', '20990101000000_fixture.sql'), 'select 1;\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Update WS runtime and add migration (#103)']);

    // 4. Direct commit renaming T0 doc
    git(['mv', 'docs/legacy-plan.md', 'docs/renamed-plan.md']);
    git(['commit', '-qm', 'Direct rename of plan doc']);

    // 5. Branch merge commit (testing first-parent diff-tree <c>^ <c>)
    git(['checkout', '-qb', 'feature/t2-rename']);
    fs.writeFileSync(path.join(dir, 'ws-server', 'temp.mjs'), '// temp\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Side branch commit']);
    git(['checkout', '-q', 'main']);
    git(['merge', '--no-ff', '-qm', 'Merge side branch (#104)', 'feature/t2-rename']);

    const report = generateReleaseTrainReport({ from: 'release-20261201-1', to: 'HEAD', cwd: dir });
    assert.equal(report.commits.length, 5);
    assert.deepEqual(report.tierCounts, { T0: 2, T1: 1, T2: 2 });
    assert.equal(report.wsDeployNeeded, true);
    assert.equal(report.wwwChanges, true);
    assert.deepEqual(report.migrations, ['supabase/migrations/20990101000000_fixture.sql']);

    assert.equal(report.commits[0].pr, '#101');
    assert.equal(report.commits[0].tier, 'T0');
    assert.equal(report.commits[1].pr, '#102');
    assert.equal(report.commits[1].tier, 'T1');
    assert.equal(report.commits[2].pr, '#103');
    assert.equal(report.commits[2].tier, 'T2');
    assert.equal(report.commits[3].pr, 'direct');
    assert.equal(report.commits[3].tier, 'T0');
    assert.equal(report.commits[4].pr, '#104');
    assert.equal(report.commits[4].tier, 'T2');

    assert.match(report.markdown, /\| #101 \| Add feature plan \(#999\) \(#101\) \| T0 \|/);
    assert.match(report.markdown, /\| direct \| Direct rename of plan doc \| T0 \|/);
    assert.match(report.markdown, /## WS Production deploy needed[\s\S]*Yes/);
    assert.match(report.markdown, /20990101000000_fixture\.sql/);
    assert.match(report.markdown, /## T2 changes to check[\s\S]*#103/);
    assert.match(report.markdown, /## WWW changes\s+yes/);

    // CLI execution with --out
    const outFile = path.join(dir, 'out', 'report.md');
    const script = path.resolve('scripts/ops/release-train-report.mjs');
    const cli = spawnSync(
      process.execPath,
      [script, '--from', 'release-20261201-1', '--to', 'HEAD', '--out', outFile],
      { cwd: dir, encoding: 'utf8' }
    );
    assert.equal(cli.status, 0, cli.stderr);
    assert.equal(fs.readFileSync(outFile, 'utf8'), report.markdown);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('release-train-report handles empty ranges cleanly', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-train-empty-'));
  const git = makeGit(dir);

  try {
    git(['init', '-q', '-b', 'main']);
    git(['config', 'user.name', 'Release Test']);
    git(['config', 'user.email', 'release@example.test']);
    fs.writeFileSync(path.join(dir, 'README.md'), 'base\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Initial (#1)']);
    git(['tag', 'release-empty']);

    const report = generateReleaseTrainReport({ from: 'release-empty', to: 'HEAD', cwd: dir });
    assert.equal(report.commits.length, 0);
    assert.deepEqual(report.tierCounts, { T0: 0, T1: 0, T2: 0 });
    assert.equal(report.wsDeployNeeded, false);
    assert.equal(report.wwwChanges, false);
    assert.deepEqual(report.migrations, []);
    assert.match(report.markdown, /\(no commits in range\)/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('release-train-report rejects option-like refs, handles -z paths with spaces, and supports root commits', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-train-root-'));
  const git = makeGit(dir);

  try {
    git(['init', '-q', '-b', 'main']);
    git(['config', 'user.name', 'Release Test']);
    git(['config', 'user.email', 'release@example.test']);

    // Unrelated orphan root commit as --from so main's root commit is included in from..main
    git(['checkout', '--orphan', 'orphan-base']);
    fs.writeFileSync(path.join(dir, 'base.txt'), 'orphan\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Orphan base']);

    git(['checkout', '--orphan', 'main']);
    git(['rm', '-rf', '.']);
    fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'docs', 'my space plan-plan.md'), 'root\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Root commit (#200)']);

    const report = generateReleaseTrainReport({ from: 'orphan-base', to: 'main', cwd: dir });
    assert.equal(report.commits.length, 1);
    assert.equal(report.commits[0].pr, '#200');
    assert.equal(report.commits[0].tier, 'T0');

    assert.throws(
      () => generateReleaseTrainReport({ from: '--upload-pack=evil', to: 'main', cwd: dir }),
      /must not start with "-"/
    );
    assert.throws(
      () => generateReleaseTrainReport({ from: 'orphan-base', to: '-n', cwd: dir }),
      /must not start with "-"/
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('release-train-report lists T0-lane commits with lane names in Merged through the T0 lanes section', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-train-lanes-'));
  const git = makeGit(dir);

  try {
    git(['init', '-q', '-b', 'main']);
    git(['config', 'user.name', 'Release Test']);
    git(['config', 'user.email', 'release@example.test']);

    fs.mkdirSync(path.join(dir, 'tests'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'tests', 'existing.test.mjs'), 'import assert from "node:assert/strict";\n');
    fs.writeFileSync(path.join(dir, 'scripts', 'test-all.mjs'), '// runner\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Baseline (#300)']);
    git(['tag', 'release-lanes-base']);

    // 1. T0 specs (docs lane)
    fs.mkdirSync(path.join(dir, 'specs', '010-demo'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'specs', '010-demo', 'spec.md'), '# demo\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Add demo spec (#301)']);

    // 2. T0 added test + test-all (tests lane)
    fs.writeFileSync(path.join(dir, 'tests', 'new-lane.test.mjs'), '// test\n');
    fs.writeFileSync(path.join(dir, 'scripts', 'test-all.mjs'), '// runner\nrun("node", ["tests/new-lane.test.mjs"], "new-lane");\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Add new lane test (#302)']);

    // 3. T0 frontend (css + safe js + webp)
    fs.mkdirSync(path.join(dir, 'css'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'js'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'css', 'portal.css'), '.a{color:#000}\n');
    fs.writeFileSync(path.join(dir, 'js', 'portal.js'), 'klog("hi");\n');
    fs.writeFileSync(path.join(dir, 'assets', 'icon.webp'), 'img');
    git(['add', '.']);
    git(['commit', '-qm', 'Polish portal UI (#303)']);

    // 4. Modified test file (NOT T0-lane)
    fs.writeFileSync(path.join(dir, 'tests', 'existing.test.mjs'), '// modified\n');
    git(['add', '.']);
    git(['commit', '-qm', 'Modify existing test (#304)']);

    // 5. Rename from tests lane to docs lane (NOT T0-lane)
    fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
    git(['mv', 'tests/existing.test.mjs', 'docs/moved-from-tests-plan.md']);
    git(['commit', '-qm', 'Move test into docs (#305)']);

    const report = generateReleaseTrainReport({ from: 'release-lanes-base', to: 'HEAD', cwd: dir });
    assert.deepEqual(
      report.t0LaneCommits.map((c) => ({ pr: c.pr, lanes: c.t0Lanes })),
      [
        { pr: '#301', lanes: ['docs'] },
        { pr: '#302', lanes: ['tests'] },
        { pr: '#303', lanes: ['frontend'] },
      ]
    );
    assert.match(
      report.markdown,
      /## Merged through the T0 lanes \(no OWNER code review\)\n\n- #301 \(`[0-9a-f]{7}`, lanes: docs\): Add demo spec \(#301\)\n- #302 \(`[0-9a-f]{7}`, lanes: tests\): Add new lane test \(#302\)\n- #303 \(`[0-9a-f]{7}`, lanes: frontend\): Polish portal UI \(#303\)/
    );
    assert.doesNotMatch(report.markdown, /## Merged through the T0 lanes[\s\S]*#304/);
    assert.doesNotMatch(report.markdown, /## Merged through the T0 lanes[\s\S]*#305/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
