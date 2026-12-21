import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { FEATURE_SWITCH_NAMES } from "../../netlify/functions/_shared/feature-switches.mjs";

const REPO = "krzysztofcal/arcadePlatform";
const OWNER = "krzysztofcal";
// Independently pinned Supabase projects: a URL for another project is refused before any connection.
const PROJECT_REFS = Object.freeze({ stage: "krydukthwdvccggbyjfw", production: "otbqfijerkieoxwpxjnm" });
const ALLOWED_ACTORS = new Set(["krzysztofcal", "arcade-code-agent[bot]"]);
const ALLOWED_TARGETS = new Set(["stage", "production"]);
const ALLOWED_SWITCHES = new Set(FEATURE_SWITCH_NAMES);
const REVISION_RE = /^[1-9]\d{0,17}$/;
const CONTROL_CHAR_RE = /[\r\n\x00-\x1f\x7f]/;

function check(condition, code) {
  if (!condition) throw new Error(code);
}

function toIso(value) {
  const date = value instanceof Date ? value : new Date(value);
  const time = date.getTime();
  check(!Number.isNaN(time), "invalid_timestamp");
  return date.toISOString();
}

function formatSummaryCell(value) {
  return String(value).replaceAll("|", "\\|").replaceAll("`", "'");
}

export function validateFeatureSwitchRequest(env = process.env) {
  check(
    env.GITHUB_EVENT_NAME === "workflow_dispatch"
      && env.GITHUB_REPOSITORY === REPO
      && env.GITHUB_REF === "refs/heads/main"
      && env.GITHUB_RUN_ATTEMPT === "1"
      && typeof env.GITHUB_ACTOR === "string"
      && ALLOWED_ACTORS.has(env.GITHUB_ACTOR)
      && env.GITHUB_TRIGGERING_ACTOR === env.GITHUB_ACTOR,
    "unauthorized_dispatch"
  );

  const target = env.FEATURE_SWITCH_TARGET;
  const switchName = env.FEATURE_SWITCH_NAME;
  const enabledRaw = env.FEATURE_SWITCH_ENABLED;
  const expectedRevisionRaw = env.FEATURE_SWITCH_EXPECTED_REVISION;
  const reasonRaw = env.FEATURE_SWITCH_REASON;
  const confirmation = env.FEATURE_SWITCH_CONFIRMATION;

  check(ALLOWED_TARGETS.has(target), "invalid_target");
  check(ALLOWED_SWITCHES.has(switchName), "unknown_switch");
  check(enabledRaw === "true" || enabledRaw === "false", "invalid_enabled");
  check(typeof expectedRevisionRaw === "string" && REVISION_RE.test(expectedRevisionRaw), "invalid_expected_revision");
  check(typeof reasonRaw === "string" && !CONTROL_CHAR_RE.test(reasonRaw), "invalid_reason");

  const reason = reasonRaw.trim();
  check(reason.length >= 10 && reason.length <= 200, "invalid_reason");

  const expectedPhrase = `SWITCH ${target} ${switchName} ${enabledRaw} ${expectedRevisionRaw}`;
  check(confirmation === expectedPhrase, "confirmation_mismatch");

  return {
    target,
    switchName,
    enabled: enabledRaw === "true",
    enabledRaw,
    expectedRevision: BigInt(expectedRevisionRaw),
    expectedRevisionRaw,
    reason,
    actor: env.GITHUB_ACTOR,
    sha: env.GITHUB_SHA || "",
  };
}

async function github(url) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${url}`, {
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "X-GitHub-Api-Version": "2022-11-28" },
    signal: AbortSignal.timeout(15_000), redirect: "error",
  });
  check(r.ok, "github_read_failed");
  return r.json();
}

// Same guarantee as DB Stage Apply: before touching the database, prove the target environment is protected
// (OWNER as the only reviewer, main only, no admin bypass) and that the OWNER approved this exact run.
export async function verifyOwnerApproval(request, read = github, env = process.env) {
  const name = `feature-switch-${request.target}`;
  const endpoint = `/environments/${name}`;
  const policy = await read(endpoint);
  const reviewers = Array.isArray(policy?.protection_rules)
    ? policy.protection_rules.filter((rule) => rule?.type === "required_reviewers") : [];
  const reviewer = reviewers[0]?.reviewers?.[0];
  check(policy?.name === name && policy.can_admins_bypass === false
    && policy.deployment_branch_policy?.custom_branch_policies === true
    && policy.deployment_branch_policy.protected_branches === false
    && reviewers.length === 1 && reviewers[0].prevent_self_review === false
    && Array.isArray(reviewers[0].reviewers) && reviewers[0].reviewers.length === 1
    && reviewer?.type === "User" && reviewer.reviewer?.login === OWNER, "environment_protection_required");
  const branches = await read(`${endpoint}/deployment-branch-policies`);
  check(branches?.total_count === 1 && Array.isArray(branches.branch_policies) && branches.branch_policies.length === 1
    && branches.branch_policies[0]?.type === "branch" && branches.branch_policies[0].name === "main",
    "environment_branch_required");
  check(/^[1-9][0-9]*$/.test(env.GITHUB_RUN_ID ?? ""), "run_required");
  const reviews = await read(`/actions/runs/${env.GITHUB_RUN_ID}/approvals`);
  check(Array.isArray(reviews) && reviews.some((review) => review?.state === "approved"
    && review.user?.login === OWNER && Array.isArray(review.environments)
    && review.environments.some((e) => e?.name === name)), "owner_approval_required");
}

export function parseFeatureSwitchDbUrl(raw, target) {
  let url;
  try {
    url = new URL(raw || "");
  } catch {
    throw new Error("invalid_db_url");
  }
  check(
    (url.protocol === "postgres:" || url.protocol === "postgresql:")
      && Boolean(url.hostname)
      && Boolean(url.username)
      && Boolean(url.password)
      && url.pathname.length > 1,
    "invalid_db_url"
  );
  const ref = PROJECT_REFS[target];
  check(typeof ref === "string", "invalid_target");
  const user = decodeURIComponent(url.username);
  const host = url.hostname.toLowerCase();
  // Direct connection (db.<ref>.supabase.co, user postgres) or Supavisor pooler (user postgres.<ref>).
  const direct = host === `db.${ref}.supabase.co` && user === "postgres";
  const pooler = /\.pooler\.supabase\.com$/.test(host) && user === `postgres.${ref}`;
  check(direct || pooler, "db_url_project_mismatch");
  return url.toString();
}

const KNOWN_REFUSALS = new Set(["unknown_switch", "stale_revision", "no_change", "revision_mismatch", "readback_mismatch", "invalid_timestamp"]);

export async function applyFeatureSwitch(request, runTx) {
  const expectedNewRevision = request.expectedRevision + 1n;
  return runTx(async (tx) => {
    await tx.unsafe("set local lock_timeout = '3s'");
    await tx.unsafe("set local statement_timeout = '60s'");
    await tx.unsafe("set local idle_in_transaction_session_timeout = '60s'");

    const beforeRows = await tx.unsafe(
      "select name, enabled, revision, changed_at from private.feature_switches where name = $1 for update",
      [request.switchName]
    );
    check(Array.isArray(beforeRows) && beforeRows.length === 1, "unknown_switch");
    const before = beforeRows[0];
    check(BigInt(before.revision) === request.expectedRevision, "stale_revision");
    check(before.enabled !== request.enabled, "no_change");

    const setRows = await tx.unsafe(
      "select private.set_feature_switch($1, $2::bigint, $3::boolean, $4) as revision",
      [request.switchName, request.expectedRevisionRaw, request.enabled, request.reason]
    );
    check(
      Array.isArray(setRows) && setRows.length === 1 && BigInt(setRows[0].revision) === expectedNewRevision,
      "revision_mismatch"
    );

    const afterRows = await tx.unsafe(
      "select name, enabled, revision, changed_at from private.feature_switches where name = $1",
      [request.switchName]
    );
    const historyRows = await tx.unsafe(
      "select name, revision, enabled, reason, changed_by::text as changed_by, changed_at from private.feature_switch_history where name = $1 and revision = $2::bigint",
      [request.switchName, expectedNewRevision.toString()]
    );
    check(Array.isArray(afterRows) && afterRows.length === 1, "readback_mismatch");
    check(Array.isArray(historyRows) && historyRows.length === 1, "readback_mismatch");

    const after = afterRows[0];
    const history = historyRows[0];
    const afterChangedAt = toIso(after.changed_at);
    const historyChangedAt = toIso(history.changed_at);

    check(
      after.name === request.switchName
        && after.enabled === request.enabled
        && BigInt(after.revision) === expectedNewRevision
        && history.name === request.switchName
        && BigInt(history.revision) === expectedNewRevision
        && history.enabled === request.enabled
        && history.reason === request.reason
        && afterChangedAt === historyChangedAt,
      "readback_mismatch"
    );

    return {
      status: "APPLIED",
      target: request.target,
      switch: request.switchName,
      before: {
        enabled: before.enabled,
        revision: String(before.revision),
        changed_at: toIso(before.changed_at),
      },
      after: {
        enabled: after.enabled,
        revision: String(after.revision),
        changed_at: afterChangedAt,
      },
      history: {
        revision: String(history.revision),
        enabled: history.enabled,
        reason: history.reason,
        changed_by: history.changed_by,
        changed_at: historyChangedAt,
      },
    };
  });
}

export function formatValidateSummary(request) {
  return [
    "## Feature Switch Request",
    "",
    `| Field | Value |`,
    `| --- | --- |`,
    `| Target | \`${request.target}\` |`,
    `| Switch | \`${request.switchName}\` |`,
    `| Requested enabled | \`${request.enabledRaw}\` |`,
    `| Expected revision | \`${request.expectedRevisionRaw}\` |`,
    `| Reason | \`${formatSummaryCell(request.reason)}\` |`,
    `| Requested by | \`${formatSummaryCell(request.actor)}\` |`,
    `| Commit SHA | \`${formatSummaryCell(request.sha || "unknown")}\` |`,
    "",
  ].join("\n");
}

export function formatApplySummary(result) {
  return [
    "## Feature Switch Applied",
    "",
    `| Field | Value |`,
    `| --- | --- |`,
    `| Target | \`${result.target}\` |`,
    `| Switch | \`${result.switch}\` |`,
    `| Before | enabled=\`${result.before.enabled}\`, revision=\`${result.before.revision}\`, changed_at=\`${result.before.changed_at}\` |`,
    `| After | enabled=\`${result.after.enabled}\`, revision=\`${result.after.revision}\`, changed_at=\`${result.after.changed_at}\` |`,
    `| History | revision=\`${result.history.revision}\`, enabled=\`${result.history.enabled}\`, changed_by=\`${formatSummaryCell(result.history.changed_by)}\`, reason=\`${formatSummaryCell(result.history.reason)}\` |`,
    "",
  ].join("\n");
}

function writeSummary(env, content, append = fs.appendFileSync) {
  if (env.GITHUB_STEP_SUMMARY) append(env.GITHUB_STEP_SUMMARY, content);
}

export async function runFeatureSwitchCli(args = process.argv.slice(2), env = process.env, deps = {}) {
  const mode = args[0];
  check(args.length === 1 && (mode === "--validate" || mode === "--apply"), "explicit_mode_required");

  const request = validateFeatureSwitchRequest(env);
  if (mode === "--validate") {
    writeSummary(env, formatValidateSummary(request), deps.appendFileSync);
    const out = {
      status: "VALIDATED",
      target: request.target,
      switch: request.switchName,
      enabled: request.enabled,
      expectedRevision: request.expectedRevisionRaw,
      reason: request.reason,
      actor: request.actor,
      sha: request.sha,
    };
    (deps.writeStdout || ((s) => process.stdout.write(s)))(JSON.stringify(out) + "\n");
    return out;
  }

  await (deps.verifyOwnerApproval || verifyOwnerApproval)(request, undefined, env);
  let runTx = deps.runTx;
  let sql;
  if (!runTx) {
    const dbUrl = parseFeatureSwitchDbUrl(env.FEATURE_SWITCH_DB_URL, request.target);
    const { default: postgres } = await import("postgres");
    sql = postgres(dbUrl, { max: 1, ssl: "require", prepare: false, connect_timeout: 10 });
    runTx = (fn) => sql.begin(fn);
  }
  let result;
  try {
    result = await applyFeatureSwitch(request, runTx);
  } catch (error) {
    // Refusals raised by our own checks happen before COMMIT, so nothing changed. Anything else (lost connection,
    // COMMIT without an answer) leaves the outcome unknown: read the current revision and history before deciding.
    if (!KNOWN_REFUSALS.has(error?.message)) throw new Error("outcome_unknown_read_state_before_deciding");
    throw error;
  } finally {
    if (sql) await sql.end({ timeout: 5 }).catch(() => {});
  }
  try {
    (deps.writeStdout || ((s) => process.stdout.write(s)))(JSON.stringify(result) + "\n");
    writeSummary(env, formatApplySummary(result), deps.appendFileSync);
  } catch {
    throw new Error("applied_but_report_failed_read_state");
  }
  return result;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runFeatureSwitchCli().catch((error) => {
    const code = /^[a-z0-9_]{1,64}$/.test(error?.message || "") ? error.message : "operation_failed";
    const changed = code.startsWith("applied_") ? "The switch WAS changed; only the report failed."
      : code.startsWith("outcome_unknown") ? "The outcome is UNKNOWN; read the current revision and history first."
      : "Nothing was changed.";
    process.stderr.write(`Feature switch ${code}. ${changed} No retry.\n`);
    process.exitCode = 1;
  });
}
