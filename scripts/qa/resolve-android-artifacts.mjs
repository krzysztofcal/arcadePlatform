import { appendFileSync } from 'node:fs';
import {
  selectLatestArtifactRun,
  selectNewestMainPreviewCommit,
  verifyLiveNetlifyPreview,
} from './android-diagnostics-helpers.mjs';

const PR_RE = /^[1-9][0-9]*$/;
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

async function githubGet(url, token) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'arcade-platform-android-diagnostics-qa',
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} for ${url}`);
  }
  return response.json();
}

async function resolvePrHead({ repo, prNumber, token }) {
  if (!PR_RE.test(String(prNumber || ''))) {
    throw new Error(`Invalid PR number: ${prNumber}`);
  }
  const pr = await githubGet(`https://api.github.com/repos/${repo}/pulls/${prNumber}`, token);
  if (pr?.head?.repo?.full_name !== repo) {
    throw new Error(`PR #${prNumber} is not from same repository ${repo}`);
  }
  const headSha = pr?.head?.sha;
  if (!headSha || !/^[0-9a-f]{40}$/.test(headSha)) {
    throw new Error(`PR #${prNumber} has invalid head SHA`);
  }
  return { prNumber: String(prNumber), headSha };
}

async function resolvePrArtifact({ repo, prNumber, token }) {
  const { headSha } = await resolvePrHead({ repo, prNumber, token });

  const runsPayload = await githubGet(
    `https://api.github.com/repos/${repo}/actions/workflows/android-poc.yml/runs?head_sha=${headSha}&per_page=30`,
    token,
  );
  const runs = Array.isArray(runsPayload?.workflow_runs) ? runsPayload.workflow_runs : [];
  const successfulRuns = runs.filter(
    (r) => r && r.status === 'completed' && r.conclusion === 'success' && r.head_sha === headSha,
  );

  const artifactsByRunId = new Map();
  for (const run of successfulRuns) {
    const artPayload = await githubGet(
      `https://api.github.com/repos/${repo}/actions/runs/${run.id}/artifacts?per_page=50`,
      token,
    );
    artifactsByRunId.set(run.id, Array.isArray(artPayload?.artifacts) ? artPayload.artifacts : []);
  }

  try {
    const selected = selectLatestArtifactRun({
      runs: successfulRuns,
      artifactsByRunId,
      prNumber,
      headSha,
    });
    return {
      prNumber: String(prNumber),
      headSha,
      runId: selected.runId,
      artifactName: selected.artifactName,
    };
  } catch (err) {
    // android-poc.yml reuses the previous APK (klog mobile_apk_reused) when the head commit changes nothing that is
    // packaged, and then uploads no new artifact. Accept that only when android-poc succeeded for the exact head SHA,
    // and use the newest earlier artifact of the same PR whose commit is an ancestor of head. The returned headSha is
    // the APK's own source SHA, so console checks filter on the source_sha actually embedded in the APK.
    if (successfulRuns.length === 0) throw err;
    const prRuns = await githubGet(
      `https://api.github.com/repos/${repo}/actions/workflows/android-poc.yml/runs?event=pull_request&status=success&per_page=50`,
      token,
    );
    const candidates = (Array.isArray(prRuns?.workflow_runs) ? prRuns.workflow_runs : [])
      .filter((r) => r && r.head_sha && r.head_sha !== headSha
        && Array.isArray(r.pull_requests) && r.pull_requests.some((pr) => String(pr.number) === String(prNumber)))
      .sort((a, b) => Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0));
    for (const run of candidates) {
      const artPayload = await githubGet(`https://api.github.com/repos/${repo}/actions/runs/${run.id}/artifacts?per_page=50`, token);
      const expected = `arcade-poker-stage-pr-${prNumber}-${run.head_sha}`;
      const art = (Array.isArray(artPayload?.artifacts) ? artPayload.artifacts : []).find((a) => a && a.name === expected && !a.expired);
      if (!art) continue;
      const cmp = await githubGet(`https://api.github.com/repos/${repo}/compare/${run.head_sha}...${headSha}`, token);
      if (cmp?.status !== 'ahead' || cmp?.behind_by !== 0) continue;
      process.stdout.write(`PR #${prNumber} head ${headSha} reused APK from ancestor ${run.head_sha} (run ${run.id})\n`);
      return { prNumber: String(prNumber), headSha: run.head_sha, runId: String(run.id), artifactName: expected };
    }
    throw err;
  }
}

async function resolveMergedPrPreviewForCommit({ repo, commitSha, token }) {
  const pulls = await githubGet(
    `https://api.github.com/repos/${repo}/commits/${commitSha}/pulls?per_page=10`,
    token,
  );
  const candidates = (Array.isArray(pulls) ? pulls : []).filter(
    (p) => p && p.head?.repo?.full_name === repo && p.merged_at && /^[0-9a-f]{40}$/.test(p.head?.sha || ''),
  );
  // Prefer PR whose merge_commit_sha matches commitSha directly.
  candidates.sort((a, b) => Number(b.merge_commit_sha === commitSha) - Number(a.merge_commit_sha === commitSha));
  for (const pr of candidates) {
    const statusPayload = await githubGet(
      `https://api.github.com/repos/${repo}/commits/${pr.head.sha}/status`,
      token,
    );
    const expectedOrigin = `https://deploy-preview-${pr.number}--playkcswh.netlify.app`;
    const preview = (statusPayload?.statuses || []).find((s) => s && s.context === 'netlify/playkcswh/deploy-preview');
    if (preview?.state === 'success') {
      try {
        const parsed = new URL(preview.target_url);
        if (parsed.origin === expectedOrigin) {
          return {
            prNumber: String(pr.number),
            headSha: pr.head.sha,
            checkoutRef: `refs/pull/${pr.number}/head`,
          };
        }
      } catch {
        // Ignore invalid target_url and keep searching.
      }
    }
  }
  return null;
}

async function resolveMainWithPreview({ repo, t014Sha, token }) {
  const recentCommits = await githubGet(
    `https://api.github.com/repos/${repo}/commits?sha=main&per_page=20`,
    token,
  );
  const commits = Array.isArray(recentCommits) ? recentCommits : [];
  const mainHeadSha = commits[0]?.sha;
  if (!mainHeadSha || !/^[0-9a-f]{40}$/.test(mainHeadSha)) {
    throw new Error('Failed to resolve main HEAD SHA');
  }
  let mergeBaseSha = '';
  if (t014Sha) {
    const compare = await githubGet(`https://api.github.com/repos/${repo}/compare/${mainHeadSha}...${t014Sha}`, token);
    mergeBaseSha = compare?.merge_base_commit?.sha || '';
  }
  return selectNewestMainPreviewCommit({
    commits,
    mergeBaseSha,
    maxCommits: 20,
    resolveCommitPreview: (commitSha) => resolveMergedPrPreviewForCommit({ repo, commitSha, token }),
    verifyLivePreview: ({ prNumber, headSha }) => verifyLiveNetlifyPreview({ prNumber, headSha }),
  });
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  const gatePrRaw = process.env.GATE_PR;
  const t014PrRaw = process.env.T014_PR;
  const isGateMode = gatePrRaw !== undefined && String(gatePrRaw).trim() !== '';
  const isT014Mode = t014PrRaw !== undefined && String(t014PrRaw).trim() !== '';
  const outputPath = process.env.GITHUB_OUTPUT;

  if (!token) throw new Error('GITHUB_TOKEN is required');
  if (!repo || !REPO_RE.test(repo)) throw new Error('Valid GITHUB_REPOSITORY is required');

  if (isT014Mode) {
    const t014Pr = String(t014PrRaw).trim();
    const sourceOnly = process.env.T014_SOURCE_ONLY === '1';
    const resolveMain = process.env.RESOLVE_MAIN === '1';
    const lines = [];
    let resolvedT014Sha = '';
    if (sourceOnly) {
      const head = await resolvePrHead({ repo, prNumber: t014Pr, token });
      resolvedT014Sha = head.headSha;
      lines.push(`t014_pr=${head.prNumber}`, `t014_sha=${head.headSha}`);
      process.stdout.write(`Resolved T014 PR #${head.prNumber} (${head.headSha}) source-only\n`);
    } else {
      const t014 = await resolvePrArtifact({ repo, prNumber: t014Pr, token });
      resolvedT014Sha = t014.headSha;
      lines.push(
        `t014_pr=${t014.prNumber}`,
        `t014_sha=${t014.headSha}`,
        `t014_run_id=${t014.runId}`,
        `t014_artifact_name=${t014.artifactName}`,
      );
      process.stdout.write(`Resolved T014 PR #${t014.prNumber} (${t014.headSha}) run ${t014.runId} -> ${t014.artifactName}\n`);
    }
    if (resolveMain) {
      const mainInfo = await resolveMainWithPreview({ repo, t014Sha: resolvedT014Sha, token });
      if (mainInfo.found) {
        lines.push(
          'main_found=true',
          `main_sha=${mainInfo.mainSha}`,
          `main_head_sha=${mainInfo.mainHeadSha}`,
          `main_pr=${mainInfo.mainPr}`,
          `main_preview_sha=${mainInfo.mainPreviewSha}`,
          `main_checkout_ref=${mainInfo.mainCheckoutRef}`,
        );
        process.stdout.write(
          `Resolved main commit (${mainInfo.mainSha}, HEAD ${mainInfo.mainHeadSha}, walkedBack=${mainInfo.walkedBackCommits}) -> PR #${mainInfo.mainPr} preview SHA ${mainInfo.mainPreviewSha} (${mainInfo.mainCheckoutRef})\n`,
        );
      } else {
        const cleanReason = String(mainInfo.reason || 'No live Netlify Deploy Preview found on recent main commits').replace(/[\r\n]+/g, ' ');
        lines.push(
          'main_found=false',
          `main_head_sha=${mainInfo.mainHeadSha || ''}`,
          `main_reason=${cleanReason}`,
        );
        process.stdout.write(`D7 main preview unresolved (NOT_RUN): ${cleanReason}\n`);
      }
    }
    if (outputPath) {
      appendFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
    }
    return;
  }

  if (isGateMode) {
    const gatePr = String(gatePrRaw).trim();
    const gate = await resolvePrArtifact({ repo, prNumber: gatePr, token });
    const lines = [
      `gate_pr=${gate.prNumber}`,
      `gate_sha=${gate.headSha}`,
      `gate_run_id=${gate.runId}`,
      `gate_artifact_name=${gate.artifactName}`,
    ];
    if (outputPath) {
      appendFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
    }
    process.stdout.write(`Resolved GATE PR #${gate.prNumber} (${gate.headSha}) run ${gate.runId} -> ${gate.artifactName}\n`);
    return;
  }

  const offPr = (process.env.OFF_PR || '1308').trim();
  const onPr = (process.env.ON_PR || '1373').trim();

  const off = await resolvePrArtifact({ repo, prNumber: offPr, token });
  const on = await resolvePrArtifact({ repo, prNumber: onPr, token });

  const lines = [
    `off_pr=${off.prNumber}`,
    `off_sha=${off.headSha}`,
    `off_run_id=${off.runId}`,
    `off_artifact_name=${off.artifactName}`,
    `on_pr=${on.prNumber}`,
    `on_sha=${on.headSha}`,
    `on_run_id=${on.runId}`,
    `on_artifact_name=${on.artifactName}`,
  ];

  if (outputPath) {
    appendFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
  }
  process.stdout.write(`Resolved OFF PR #${off.prNumber} (${off.headSha}) run ${off.runId} -> ${off.artifactName}\n`);
  process.stdout.write(`Resolved ON  PR #${on.prNumber} (${on.headSha}) run ${on.runId} -> ${on.artifactName}\n`);
}

main().catch((err) => {
  process.stderr.write(`resolve-android-artifacts failed: ${err.message}\n`);
  process.exit(1);
});
