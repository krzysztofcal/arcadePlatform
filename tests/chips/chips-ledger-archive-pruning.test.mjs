import { runProductionAutomation } from "../../scripts/ops/chips-ledger-production-automation.mjs";
import { PRODUCTION_PROJECT_REF, PRODUCTION_SYSTEM_IDENTIFIER, resolveProductionAutomaticContext } from "../../scripts/ops/_shared/chips-ledger-retention-profile.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  BOT_ONLY_RETENTION_POLICY_ID,
  PRODUCTION_BOT_ONLY_RETENTION_POLICY_ID,
  CLOSED_HUMAN_TABLE_RETENTION_POLICY_ID,
  PRODUCTION_CLOSED_HUMAN_TABLE_RETENTION_POLICY_ID,
  maxBatchSizeForTarget,
  buildArchiveBytes,
  buildExportRecord,
  buildManifest,
} from "../../scripts/ops/chips-ledger-archive-export.mjs";
import {
  buildObjectPath,
  verifyArchiveBytes,
} from "../../scripts/ops/chips-ledger-archive-store.mjs";
import {
  AUTOMATIC_CLEANUP_RETRY_BACKOFF_MS,
  STAGE_SYSTEM_IDENTIFIER,
  buildPruneEvidence,
  computeArchiveIdProofs,
  createPruneStore,
  pruneArchive,
} from "../../scripts/ops/chips-ledger-archive-prune.mjs";
import { ensurePrivateDirectory } from "../../scripts/ops/_shared/chips-ledger-archive-files.mjs";

const TX_A = "00000000-0000-4000-8000-00000000000a";
const TX_B = "00000000-0000-4000-8000-00000000000b";
const TABLE_ID = "00000000-0000-4000-8000-000000000020";
const SYSTEM_ID = "00000000-0000-4000-8000-000000000030";
const ESCROW_ID = "00000000-0000-4000-8000-000000000031";

function manifestDatabaseRow(projectRef) {
  return {
    object_path: "v1/sha256/archive.jsonl.gz",
    batch_id: "17",
    project_ref: projectRef,
    format_version: "1",
    transaction_count: "0",
    entry_count: "0",
    tx_types: "[]",
    raw_bytes: "0",
    compressed_bytes: "0",
    credits: "0",
    debits: "0",
    net_amount: "0",
  };
}

{
  const legacyManifestColumns = [
    "legacy_allowlist_sha256", "legacy_batch_table_ids_sha256", "legacy_master_table_ids",
    "legacy_master_table_count", "legacy_batch_number", "legacy_batch_table_count", "legacy_source_run",
    "legacy_query_sha256", "legacy_stage_system_identifier", "legacy_run_id", "legacy_plan_sha256",
  ];
  const stageCalls = [];
  const stageStore = createPruneStore({
    unsafe: async (query) => {
      stageCalls.push(query);
      return [manifestDatabaseRow("krydukthwdvccggbyjfw")];
    },
    begin: async () => { throw new Error("manifest read must not begin a transaction"); },
  });
  const stageRow = await stageStore.getManifest("v1/sha256/archive.jsonl.gz");
  assert.equal(stageRow.batch_id, "17");
  for (const column of legacyManifestColumns) assert.match(stageCalls[0], new RegExp(`\\b${column}\\b`));

  const productionCalls = [];
  const productionStore = createPruneStore({
    unsafe: async (query) => {
      productionCalls.push(query);
      return [manifestDatabaseRow("otbqfijerkieoxwpxjnm")];
    },
    begin: async () => { throw new Error("manifest read must not begin a transaction"); },
  }, "prod");
  const productionRow = await productionStore.getManifest("v1/sha256/archive.jsonl.gz");
  assert.equal(productionRow.project_ref, "otbqfijerkieoxwpxjnm");
  assert.equal(productionRow.format_version, 1);
  assert.equal(productionRow.legacy_master_table_count, null);
  const productionSelect = productionCalls[0].replace(/\bas\s+(legacy_[a-z0-9_]+)/gi, "");
  for (const column of legacyManifestColumns) {
    assert.doesNotMatch(productionSelect, new RegExp(`\\b${column}\\b`));
    assert.match(productionCalls[0], new RegExp(`\\bnull::(?:text|uuid\\[\\])\\s+as\\s+${column}\\b`));
  }
}

{
  const statements = [];
  const sql = {
    unsafe: async () => [],
    begin: async (callback) => callback({
      unsafe: async (query) => {
        statements.push(query);
        return [{ result: { state: "proof_registered" } }];
      },
    }),
  };
  const result = await createPruneStore(sql).registerBotOnlyProof(
    { object_path: "v1/sha256/archive.jsonl.gz" },
    { transactionIds: [], entryIds: [], tableId: TABLE_ID, registryKeys: [] },
  );
  assert.deepEqual(result, { state: "proof_registered" });
  assert.equal(statements[0], "set transaction isolation level repeatable read;");
  assert.equal(statements[1], "set local enable_nestloop = off;");
  assert.match(statements[2], /select public\.chips_register_bot_only_archive_proof/);
}

{
  const calls = [];
  const sql = {
    unsafe: async () => [],
    begin: async (callback) => callback({
      unsafe: async (query, params) => {
        calls.push({ query, params });
        return [{ result: { state: "adapter-boundary" } }];
      },
    }),
  };
  const store = createPruneStore(sql);
  const activated = await store.activateClosedHumanPolicy(
    17,
    "ACTIVATE production-ledger-closed-human-table-retention-30d-v1 CANARY 17",
  );
  assert.deepEqual(activated, { state: "adapter-boundary" });
  assert.match(calls[calls.length - 1].query, /chips_activate_closed_human_table_retention_policy/);
  assert.deepEqual(calls[calls.length - 1].params, [
    17,
    "ACTIVATE production-ledger-closed-human-table-retention-30d-v1 CANARY 17",
  ]);

  const productionStore = createPruneStore(sql, "prod");
  const botEvidence = {
    transactionIds: [TX_A],
    entryIds: [1],
    registryKeys: ["registry-key"],
    tableId: TABLE_ID,
  };

  calls.length = 0;
  await store.cleanupClosedHuman(
    "v1/sha256/closed-human.jsonl.gz",
    { transactionIds: [TX_A], entryIds: [1], closedHumanTableId: TABLE_ID },
    true,
    null,
    true,
    "prod",
  );
  assert.match(calls[calls.length - 1].query, /chips_auto_prune_closed_human_table_archive_batch/);

  calls.length = 0;
  await productionStore.cleanupBotOnly(
    "v1/sha256/bot-only.jsonl.gz",
    botEvidence,
    true,
    17,
    false,
    "prod",
  );
  const productionCanaryGucIndex = calls.findIndex(({ query }) => query === "set local chips.production_canary = '1';");
  const productionCleanupIndex = calls.findIndex(({ query }) => /chips_prune_and_cleanup_bot_only_archive_batch/.test(query));
  assert.notEqual(productionCanaryGucIndex, -1);
  assert.ok(productionCanaryGucIndex < productionCleanupIndex);
  assert.deepEqual(calls[productionCleanupIndex].params, [
    "v1/sha256/bot-only.jsonl.gz",
    [TX_A],
    [1],
    ["registry-key"],
    TABLE_ID,
    true,
    17,
  ]);

  calls.length = 0;
  await store.cleanupBotOnly(
    "v1/sha256/bot-only-stage.jsonl.gz",
    botEvidence,
    true,
    17,
    false,
    "stage",
  );
  assert.equal(calls.some(({ query }) => query === "set local chips.production_canary = '1';"), false);
  assert.match(calls[calls.length - 1].query, /chips_prune_and_cleanup_bot_only_archive_batch/);

  calls.length = 0;
  await productionStore.cleanupBotOnly(
    "v1/sha256/bot-only-dry-run.jsonl.gz",
    botEvidence,
    false,
    null,
    false,
    "prod",
  );
  assert.equal(calls.some(({ query }) => query === "set local chips.production_canary = '1';"), false);
  assert.match(calls[calls.length - 1].query, /chips_prune_and_cleanup_bot_only_archive_batch/);

  calls.length = 0;
  await productionStore.cleanupBotOnly(
    "v1/sha256/bot-only.jsonl.gz",
    botEvidence,
    true,
    null,
    true,
    "prod",
  );
  assert.equal(calls.some(({ query }) => query === "set local chips.production_canary = '1';"), false);
  assert.match(calls[calls.length - 1].query, /chips_auto_prune_and_cleanup_bot_only_archive_batch/);
}

const ENV = {
  EXPECTED_SUPABASE_STAGE_PROJECT_REF: "krydukthwdvccggbyjfw",
  EXPECTED_SUPABASE_PROD_PROJECT_REF: "otbqfijerkieoxwpxjnm",
  SUPABASE_STAGE_DB_URL: "postgresql://postgres.krydukthwdvccggbyjfw@db.krydukthwdvccggbyjfw.supabase.co:5432/postgres",
  SUPABASE_PROD_DB_URL: "postgresql://postgres.otbqfijerkieoxwpxjnm@db.otbqfijerkieoxwpxjnm.supabase.co:5432/postgres",
  SUPABASE_URL: "https://krydukthwdvccggbyjfw.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
};
const PROD_ENV = {
  EXPECTED_SUPABASE_PROD_PROJECT_REF: "otbqfijerkieoxwpxjnm",
  SUPABASE_PROD_DB_URL: ENV.SUPABASE_PROD_DB_URL,
  SUPABASE_PROD_URL: "https://otbqfijerkieoxwpxjnm.supabase.co",
  SUPABASE_PROD_SERVICE_ROLE_KEY: "production-test-service-role-key",
};

{
  const permissionTempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "chips-ledger-archive-private-dir-"));
  try {
    const goodDirectory = path.join(permissionTempRoot, "good");
    const badDirectory = path.join(permissionTempRoot, "bad");
    fs.mkdirSync(goodDirectory, { mode: 0o700 });
    fs.mkdirSync(badDirectory, { mode: 0o755 });
    assert.equal(fs.statSync(goodDirectory).mode & 0o777, 0o700);
    assert.equal(ensurePrivateDirectory(goodDirectory), path.resolve(goodDirectory));
    assert.equal(fs.statSync(goodDirectory).mode & 0o777, 0o700);
    assert.throws(
      () => ensurePrivateDirectory(badDirectory),
      /recovery directory permissions must be 0700/,
    );
  } finally {
    fs.rmSync(permissionTempRoot, { recursive: true, force: true });
  }
}

function candidate(id, createdAt, txType) {
  return {
    id,
    sequence: id === TX_A ? "1" : "2",
    tx_type: txType,
    idempotency_key: `archive-prune:${id}`,
    payload_hash: "a".repeat(64),
    user_id: null,
    reference: `table:${TABLE_ID}`,
    description: "technical table lifecycle",
    metadata: { actor: "BOT", tableId: TABLE_ID },
    created_by: SYSTEM_ID,
    created_at: createdAt,
    entry_count: "2",
    table_related: true,
    table_id: TABLE_ID,
    table_exists: false,
    table_status: null,
    escrow_account_id: ESCROW_ID,
    escrow_status: "active",
    escrow_balance: "0",
  };
}

function entry(id, transactionId, accountId, accountType, systemKey, amount) {
  return {
    id: String(id),
    transaction_id: transactionId,
    account_id: accountId,
    entry_seq: String(id),
    amount: String(amount),
    metadata: {},
    created_at: "2026-01-01T00:00:00.000000Z",
    account_row_id: accountId,
    account_type: accountType,
    account_user_id: null,
    account_system_key: systemKey,
    account_status: "active",
    account_label: null,
  };
}

function record(tx, firstEntryId, amount) {
  const buyIn = tx.tx_type === "TABLE_BUY_IN";
  return buildExportRecord(tx, [
    entry(firstEntryId, tx.id, SYSTEM_ID, "SYSTEM", "POKER_BOT_BANKROLL", buyIn ? -amount : amount),
    entry(firstEntryId + 1, tx.id, ESCROW_ID, "ESCROW", `POKER_TABLE:${TABLE_ID}`, buyIn ? amount : -amount),
  ]);
}

const records = [
  record(candidate(TX_A, "2026-01-01T00:00:00.000001Z", "TABLE_BUY_IN"), 1, 10),
  buildExportRecord(candidate(TX_B, "2026-01-01T00:00:00.000002Z", "TABLE_CASH_OUT"), [
    entry(10, TX_B, SYSTEM_ID, "SYSTEM", "POKER_BOT_BANKROLL", 10),
    entry("9007199254740993", TX_B, ESCROW_ID, "ESCROW", `POKER_TABLE:${TABLE_ID}`, -10),
  ]),
];
const archive = buildArchiveBytes(records);
const localManifest = buildManifest({
  target: "stage",
  cutoff: "2026-02-01T00:00:00.000000Z",
  batchSize: 5000,
  cursor: null,
  records,
  archive,
  outputPath: `/private/${archive.compressedSha256}.jsonl.gz`,
});
const objectPath = buildObjectPath(localManifest);
const proof = computeArchiveIdProofs(records);

assert.equal(proof.transactionIdsSha256, "726400e7a16ea9e7ca71ee707fb025934613059de29366a5ae7f626256b688fa");
assert.equal(proof.entryIdsSha256, "58eb8c6b6deb82261f809eb3277a61b010224ae0fe568f199ced00f51f7dd8ac");

function manifestRow(overrides = {}, sourceManifest = localManifest, sourceProof = proof) {
  const sourceObjectPath = buildObjectPath(sourceManifest);
  return {
    object_path: sourceObjectPath,
    batch_id: "1",
    project_ref: "krydukthwdvccggbyjfw",
    format_version: 1,
    cutoff: sourceManifest.cutoff.created_at,
    cursor_start_created_at: null,
    cursor_start_id: null,
    cursor_end_created_at: sourceManifest.cursor.end.created_at,
    cursor_end_id: sourceManifest.cursor.end.id,
    first_created_at: sourceManifest.time_range.first_created_at,
    last_created_at: sourceManifest.time_range.last_created_at,
    transaction_count: sourceManifest.batch.transactions,
    entry_count: sourceManifest.batch.entries,
    tx_types: sourceManifest.batch.tx_types,
    raw_bytes: sourceManifest.bytes.raw,
    compressed_bytes: sourceManifest.bytes.compressed,
    raw_sha256: sourceManifest.sha256.raw_jsonl,
    compressed_sha256: sourceManifest.sha256.compressed_artifact,
    credits: sourceManifest.amounts.credits,
    debits: sourceManifest.amounts.debits,
    net_amount: sourceManifest.amounts.net,
    status: "committed",
    committed_at: "2026-01-02T00:00:00.000000Z",
    archived_transaction_ids_sha256: sourceProof.transactionIdsSha256,
    archived_entry_ids_sha256: sourceProof.entryIdsSha256,
    archive_proof_verified_at: "2026-01-02T00:01:00.000000Z",
    pruned_at: null,
    pruned_transaction_count: null,
    pruned_entry_count: null,
    pruned_transaction_ids_sha256: null,
    pruned_entry_ids_sha256: null,
    ...overrides,
  };
}

const BOT_TABLE_ID = "00000000-0000-4000-8000-000000000040";
const BOT_TX_ID = "00000000-0000-4000-8000-000000000041";
const BOT_SYSTEM_ID = "00000000-0000-4000-8000-000000000042";
const BOT_ESCROW_ID = "00000000-0000-4000-8000-000000000043";
const BOT_CREATED_AT = "2026-01-01T00:00:00.000003Z";

function botOnlyFixture() {
  const botCandidate = {
    id: BOT_TX_ID,
    sequence: "1",
    tx_type: "TABLE_BUY_IN",
    idempotency_key: `bot-seed-buyin:${BOT_TABLE_ID}:1`,
    payload_hash: "b".repeat(64),
    user_id: null,
    reference: `BOT_SEED_BUY_IN:${BOT_TABLE_ID}:1`,
    description: "automatic cleanup retry contract",
    metadata: { tableId: BOT_TABLE_ID },
    created_by: BOT_SYSTEM_ID,
    created_at: BOT_CREATED_AT,
    entry_count: "2",
    table_related: true,
    table_id: BOT_TABLE_ID,
    table_exists: true,
    table_status: "CLOSED",
    escrow_account_id: BOT_ESCROW_ID,
    escrow_status: "active",
    escrow_balance: "0",
    has_human_participant: false,
    bot_only_proof_eligible: true,
    key_table_id: BOT_TABLE_ID,
    key_format_version: 1,
    key_format: "bot-seed-buyin",
    table_newest_created_at: BOT_CREATED_AT,
    table_identity_count: "1",
    table_eligible_count: "1",
    table_out_of_scope_keys_sha256: "c".repeat(64),
  };
  const botRecord = buildExportRecord(botCandidate, [
    {
      id: "100", transaction_id: BOT_TX_ID, account_id: BOT_ESCROW_ID, entry_seq: "1", amount: "100",
      metadata: {}, created_at: BOT_CREATED_AT, account_row_id: BOT_ESCROW_ID, account_type: "ESCROW",
      account_user_id: null, account_system_key: `POKER_TABLE:${BOT_TABLE_ID}`, account_status: "active", account_label: null,
    },
    {
      id: "101", transaction_id: BOT_TX_ID, account_id: BOT_SYSTEM_ID, entry_seq: "2", amount: "-100",
      metadata: {}, created_at: BOT_CREATED_AT, account_row_id: BOT_SYSTEM_ID, account_type: "SYSTEM",
      account_user_id: null, account_system_key: "TREASURY", account_status: "active", account_label: null,
    },
  ], { schemaVersion: 2 });
  const botArchive = buildArchiveBytes([botRecord]);
  const botManifest = buildManifest({
    target: "stage",
    cutoff: "2026-02-01T00:00:00.000000Z",
    batchSize: 5000,
    cursor: null,
    records: [botRecord],
    archive: botArchive,
    outputPath: `/private/${botArchive.compressedSha256}.jsonl.gz`,
    sourcePolicyId: BOT_ONLY_RETENTION_POLICY_ID,
    schemaVersion: 2,
  });
  const botVerified = verifyArchiveBytes({
    compressedBytes: botArchive.compressedBytes,
    manifest: botManifest,
    target: { target: "stage", projectRef: ENV.EXPECTED_SUPABASE_STAGE_PROJECT_REF },
    artifactName: `${botArchive.compressedSha256}.jsonl.gz`,
  });
  const botEvidence = buildPruneEvidence(botVerified);
  const botRow = manifestRow({
    batch_id: "17",
    format_version: 2,
    source_policy_id: BOT_ONLY_RETENTION_POLICY_ID,
    bot_only_table_id: botManifest.bot_only.table_id,
    bot_only_table_count: botManifest.bot_only.table_count,
    bot_only_newest_created_at: botManifest.bot_only.newest_created_at,
    bot_only_registry_keys_sha256: botManifest.bot_only.registry_keys_sha256,
    bot_only_out_of_scope_keys_sha256: botManifest.bot_only.out_of_scope_keys_sha256,
    bot_only_identity_count: botManifest.bot_only.identity_count,
    bot_only_eligible_count: botManifest.bot_only.eligible_count,
  }, botManifest, botEvidence);
  return { archive: botArchive, manifest: botManifest, evidence: botEvidence, row: botRow };
}

function fakeBotOnlyAutomaticStore(fixture, outcomes, { onCleanup = null } = {}) {
  let cleanupCalls = 0;
  let persistedMutations = 0;
  let proofCalls = 0;
  const verification = {
    pruned_at: "2026-01-02T00:02:00.000000Z",
    pruned_transaction_count: String(fixture.evidence.transactionCount),
    pruned_entry_count: String(fixture.evidence.entryCount),
    pruned_transaction_ids_sha256: fixture.evidence.transactionIdsSha256,
    pruned_entry_ids_sha256: fixture.evidence.entryIdsSha256,
    registry_cleaned_at: "2026-01-02T00:02:01.000000Z",
    registry_cleaned_key_count: String(fixture.evidence.registryKeys.length),
    registry_cleaned_keys_sha256: fixture.evidence.registryKeysSha256,
    remaining_mapping_count: "0",
    hot_transaction_count: "0",
    hot_entry_count: "0",
  };
  return {
    getIdentity: async () => STAGE_SYSTEM_IDENTIFIER,
    getManifest: async () => fixture.row,
    registerBotOnlyProof: async () => {
      proofCalls += 1;
      return { state: "proof_registered" };
    },
    cleanupBotOnly: async () => {
      cleanupCalls += 1;
      await onCleanup?.(cleanupCalls);
      const sqlstate = outcomes[cleanupCalls - 1];
      if (sqlstate) {
        const error = new Error(`simulated cleanup failure (${sqlstate})`);
        error.code = sqlstate;
        throw error;
      }
      persistedMutations += 1;
      return { state: "cleaned" };
    },
    verifyBotOnlyCommitted: async () => verification,
    get cleanupCalls() { return cleanupCalls; },
    get persistedMutations() { return persistedMutations; },
    get proofCalls() { return proofCalls; },
  };
}

function fakeStore(row, states = ["pruned"], { identity = STAGE_SYSTEM_IDENTIFIER, expectedExecute = true } = {}) {
  let pruneCalls = 0;
  return {
    getIdentity: async () => identity,
    getManifest: async () => row,
    registerProof: async () => ({ state: "proof_registered" }),
    prune: async (_path, _evidence, execute) => {
      assert.equal(execute, expectedExecute);
      const state = states[Math.min(pruneCalls, states.length - 1)];
      pruneCalls += 1;
      return { state };
    },
    verifyCommitted: async () => ({
      pruned_at: "2026-01-02T00:02:00.000000Z",
      pruned_transaction_count: "2",
      pruned_entry_count: "4",
      pruned_transaction_ids_sha256: proof.transactionIdsSha256,
      pruned_entry_ids_sha256: proof.entryIdsSha256,
      mapping_count: "2",
      extra_mapping_count: "0",
      hot_transaction_count: "0",
      hot_entry_count: "0",
    }),
    get pruneCalls() { return pruneCalls; },
  };
}

const baseArgs = ["--target", "stage", "--object-path", objectPath, "--confirm-sha", archive.compressedSha256, "--execute"];
await assert.rejects(
  () => pruneArchive({
    argv: ["--target", "prod", "--object-path", objectPath, "--confirm-sha", archive.compressedSha256],
    env: PROD_ENV,
    deps: {
      pruneStore: fakeStore(manifestRow(), ["ready"], { identity: STAGE_SYSTEM_IDENTIFIER, expectedExecute: false }),
      verifyBucket: async () => {},
      downloadArchive: async () => ({ bytes: archive.compressedBytes, downloadMs: 1 }),
      emit: false,
    },
  }),
  /database is not canonical Production/,
);
await assert.rejects(
  () => pruneArchive({ argv: baseArgs, env: ENV, deps: { emit: false } }),
  /--recovery-dir is required/,
);

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "chips-ledger-prune-test-"));
const recoveryDir = path.join(tempRoot, "recovery");
const store = fakeStore(manifestRow(), ["pruned", "already_pruned"]);
let archiveDownloads = 0;
let bucketChecks = 0;
const downloadArchive = async () => {
  archiveDownloads += 1;
  return { bytes: archive.compressedBytes, downloadMs: 1 };
};
const verifyBucket = async () => { bucketChecks += 1; };

try {
  const bucketRejectedStore = fakeStore(manifestRow());
  await assert.rejects(
    () => pruneArchive({
      argv: baseArgs.slice(0, -1),
      env: ENV,
      deps: {
        pruneStore: bucketRejectedStore,
        verifyBucket: async () => { throw new Error("Storage archive bucket must be private"); },
        downloadArchive: async () => { throw new Error("archive download must not run"); },
        emit: false,
      },
    }),
    /must be private/,
  );
  assert.equal(bucketRejectedStore.pruneCalls, 0);

  const first = await pruneArchive({
    argv: [...baseArgs, "--recovery-dir", recoveryDir],
    env: ENV,
    deps: { pruneStore: store, downloadArchive, verifyBucket, emit: false },
  });
  assert.equal(first.state, "pruned");
  assert.equal(first.evidence.userTransactions, 0);
  assert.equal(first.evidence.userEntries, 0);
  assert.equal(first.evidence.distinctTables, 1);
  assert.equal(fs.statSync(recoveryDir).mode & 0o777, 0o700);
  assert.equal(fs.statSync(first.recoveryBundle.artifactPath).mode & 0o777, 0o600);
  assert.equal(fs.statSync(first.recoveryBundle.manifestPath).mode & 0o777, 0o600);
  assert.equal(bucketChecks, 2, "execute must verify bucket configuration before and after commit");
  assert.equal(archiveDownloads, 2, "execute must download the private archive before and after commit");

  const retry = await pruneArchive({
    argv: [...baseArgs, "--recovery-dir", recoveryDir],
    env: ENV,
    deps: { pruneStore: store, downloadArchive, verifyBucket, emit: false },
  });
  assert.equal(retry.state, "already_pruned");
  assert.equal(retry.recoveryBundle.reused, true);
  assert.equal(store.pruneCalls, 2);
  assert.equal(bucketChecks, 4);
  assert.equal(archiveDownloads, 4);

  const failedRoot = fs.mkdtempSync(path.join(os.tmpdir(), "chips-ledger-prune-postcommit-"));
  const failedRecovery = path.join(failedRoot, "recovery");
  let downloads = 0;
  await assert.rejects(
    () => pruneArchive({
      argv: [...baseArgs, "--recovery-dir", failedRecovery],
      env: ENV,
      deps: {
        pruneStore: fakeStore(manifestRow()),
        verifyBucket,
        downloadArchive: async () => {
          downloads += 1;
          return { bytes: downloads === 1 ? archive.compressedBytes : Buffer.from("corrupt"), downloadMs: 1 };
        },
        emit: false,
      },
    }),
    (error) => error?.code === "post_commit_verification_failed",
  );
  assert.equal(fs.readdirSync(failedRecovery).length, 2, "post-commit failure must retain the recovery bundle");
  fs.rmSync(failedRoot, { recursive: true, force: true });
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

const productionManifest = buildManifest({
  target: "prod",
  cutoff: localManifest.cutoff.created_at,
  batchSize: 2,
  cursor: null,
  records,
  archive,
  outputPath: "/private/chips-ledger-prod.jsonl.gz",
});
const productionRow = manifestRow({
  project_ref: "otbqfijerkieoxwpxjnm",
}, productionManifest);
const productionRoot = fs.mkdtempSync(path.join(os.tmpdir(), "chips-ledger-prune-prod-test-"));
const productionRecovery = path.join(productionRoot, "recovery");
try {
  const productionStore = fakeStore(productionRow, ["pruned"], {
    identity: "7575202818581710058",
    expectedExecute: true,
  });
  let productionOutput = "";
  const originalWrite = process.stdout.write;
  process.stdout.write = (chunk) => { productionOutput += String(chunk); return true; };
  let productionResult;
  try {
    productionResult = await pruneArchive({
      argv: ["--target", "prod", "--object-path", objectPath, "--confirm-sha", archive.compressedSha256, "--execute", "--recovery-dir", productionRecovery],
      env: PROD_ENV,
      deps: { pruneStore: productionStore, downloadArchive, verifyBucket },
    });
  } finally {
    process.stdout.write = originalWrite;
  }
  assert.equal(productionResult.state, "pruned");
  assert.equal(productionResult.evidence.transactionCount, 2);
  assert.equal(JSON.parse(productionOutput).target, "prod");
  assert.equal(JSON.parse(fs.readFileSync(productionResult.recoveryBundle.manifestPath, "utf8")).target, "prod");

  const thirdTx = candidate("00000000-0000-4000-8000-00000000000c", "2026-01-01T00:00:00.000003Z", "TABLE_BUY_IN");
  const threeRecords = [...records, record(thirdTx, 20, 10)];
  const threeArchive = buildArchiveBytes(threeRecords);
  const threeManifest = buildManifest({
    target: "prod",
    cutoff: localManifest.cutoff.created_at,
    batchSize: 2,
    cursor: null,
    records: threeRecords,
    archive: threeArchive,
    outputPath: "/private/chips-ledger-prod-three.jsonl.gz",
  });
  const threeRow = manifestRow({ project_ref: "otbqfijerkieoxwpxjnm" }, threeManifest, computeArchiveIdProofs(threeRecords));
  await assert.rejects(
    () => pruneArchive({
      argv: ["--target", "prod", "--object-path", buildObjectPath(threeManifest), "--confirm-sha", threeManifest.sha256.compressed_artifact],
      env: PROD_ENV,
      deps: {
        pruneStore: fakeStore(threeRow, ["ready"], { identity: "7575202818581710058", expectedExecute: false }),
        verifyBucket,
        downloadArchive: async () => ({ bytes: threeArchive.compressedBytes, downloadMs: 1 }),
        emit: false,
      },
    }),
    /exceeds target batch limit|archive proof requires 1 to 2 transaction records/,
  );
} finally {
  fs.rmSync(productionRoot, { recursive: true, force: true });
}

// Exercise the Production orchestrator and its real prune retry loop together.
// Only the database, private Storage and the backoff clock are simulated.
async function productionBotRetry(outcomes, { dryOutcomes = [], expectedWaits, fault, errorPattern } = {}) {
  const fixture = botOnlyFixture();
  const policyId = PRODUCTION_BOT_ONLY_RETENTION_POLICY_ID;
  const row = { ...fixture.row, project_ref: PRODUCTION_PROJECT_REF, source_policy_id: policyId,
    bot_only_table_exists: true, bot_only_retention_complete_at: null };
  const state = {
    projectRef: PRODUCTION_PROJECT_REF, systemIdentifier: PRODUCTION_SYSTEM_IDENTIFIER, fenceActive: true,
    control: { enabled: true, max_transactions: 5000, activated_at: "2026-10-14", existing_30d_canary_batch_id: "2" },
    policies: [{ policy_id: policyId, enabled: true, activated_at: "2026-10-14", canary_batch_id: "3" }],
  };
  const env = {
    ...PROD_ENV, CHIPS_LEDGER_PRODUCTION_AUTOMATION_ENABLED: "1", DEPLOYED_COMMIT_SHA: "a".repeat(40),
    GITHUB_EVENT_NAME: "workflow_dispatch", GITHUB_REPOSITORY: "krzysztofcal/arcadePlatform",
    GITHUB_REF: "refs/heads/main", GITHUB_REPOSITORY_OWNER: "krzysztofcal", GITHUB_ACTOR: "krzysztofcal",
  };
  const store = fakeBotOnlyAutomaticStore(fixture, outcomes);
  const waits = [];
  let reads = 0, inspections = 0, dryRuns = 0, freshChecks = 0;
  const sql = {
    unsafe: async (query) => {
      if (query.includes("pg_try_advisory_lock")) return [{ acquired: true, backend_pid: "1" }];
      if (query.includes("pg_backend_pid")) return [{ backend_pid: (inspections > 1 && fault === "lock")
        || (waits.length && fault === "dry-lock") ? "2" : "1" }];
      if (query.includes("pg_advisory_unlock")) return [{ released: true }];
      if (query.includes("pg_control_system")) return [{ system_identifier: PRODUCTION_SYSTEM_IDENTIFIER }];
      if (query.includes("from public.chips_ledger_archive_batches")) return [row];
      if (query.includes("chips_assert_production_retention_control")) {
        if ((inspections > 1 && fault === "disabled") || (waits.length && fault === "dry-disabled")) throw new Error("control disabled");
        return [{ result: { max_transactions: 5000 } }];
      }
      throw new Error("unexpected SQL");
    },
    begin: async (callback) => callback(sql),
  };
  const deps = {
    sql, read: async () => state, sqlRead: async () => state,
    pruneStore: {
      ...store,
      getIdentity: async () => waits.length && fault === "dry-identity" ? "changed" : PRODUCTION_SYSTEM_IDENTIFIER,
      getManifest: async () => ({ ...row }),
      cleanupBotOnly: async (objectPath, evidence, execute, ...rest) => {
        assert.equal(objectPath, row.object_path);
        assert.deepEqual(rest, [null, execute, "prod"]);
        if (execute) return store.cleanupBotOnly(objectPath, evidence, execute, ...rest);
        dryRuns += 1;
        const code = dryOutcomes[dryRuns - 1];
        if (code) throw Object.assign(new Error("simulated dry-run failure"), { code });
        return { state: dryRuns > 1 && fault === "terminal" ? "already_cleaned" : "ready" };
      },
    },
    verifyBucket: async (_, options) => {
      if (options?.fresh) freshChecks += 1;
      if (waits.length && fault === "dry-bucket") throw new Error("bucket changed");
    },
    downloadArchive: async () => {
      reads += 1;
      return { bytes: reads > 1 && fault === "archive" ? Buffer.from("changed") : fixture.archive.compressedBytes };
    },
    inspectDurableRecoveryState: async () => ({ state: "complete" }),
    inspectDurableRecovery: async () => {
      inspections += 1;
      if (inspections > 1 && fault === "recovery") return null;
      if (inspections > 1 && fault === "receipt") row.registry_cleaned_at = "2026-01-02T00:02:00Z";
      return {
        state: "complete", archiveBytes: fixture.archive.compressedBytes,
        projectRef: row.project_ref, systemIdentifier: PRODUCTION_SYSTEM_IDENTIFIER, sourcePolicyId: policyId,
        batchId: row.batch_id, transactionIdsSha256: row.archived_transaction_ids_sha256, entryIdsSha256: row.archived_entry_ids_sha256,
        archive: { sha256: row.compressed_sha256 }, recoveryArchive: { sha256: row.compressed_sha256 },
        recoveryManifest: { sha256: "4".repeat(64) },
      };
    },
    waitForExecuteRetry: async ({ sqlstate }) => {
      waits.push(sqlstate);
      if (fault === "batch") row.batch_id = "18";
    },
  };
  const run = runProductionAutomation({ policy: "bot-only-7d", mode: "automatic", env, deps });
  if (errorPattern) {
    await assert.rejects(run, (error) => {
      assert.equal(error.executeAttempts, fault ? 1 : dryOutcomes.length || outcomes.length);
      assert.match(error.message, errorPattern);
      return true;
    });
    assert.equal(store.persistedMutations, 0);
    if (dryOutcomes.length) {
      assert.equal(dryRuns, fault ? 1 : dryOutcomes.length);
      assert.equal(reads, 1);
      assert.equal(inspections, 0);
      assert.equal(store.cleanupCalls, 0);
    } else {
      assert.equal(store.cleanupCalls, fault ? 1 : outcomes.length);
    }
  } else {
    assert.equal((await run).state, "cleaned");
    assert.equal(store.persistedMutations, 1);
    assert.equal(store.cleanupCalls, outcomes.length + 1);
    assert.equal(reads, 1 + outcomes.length);
    assert.equal(inspections, 1 + outcomes.length);
    const dryRetries = dryOutcomes.filter(Boolean).length;
    assert.equal(dryRuns, 1 + outcomes.length + dryRetries);
    assert.equal(freshChecks, 2 + 2 * outcomes.length + dryRetries);
  }
  assert.equal(store.proofCalls, 0);
  const retryWaits = codes => codes.filter(code => ["40001", "55P03"].includes(code)).slice(0, 2);
  assert.deepEqual(waits, expectedWaits ?? [...retryWaits(dryOutcomes), ...retryWaits(outcomes)]);
}
await productionBotRetry([]);
await productionBotRetry([], { dryOutcomes: ["40001"] });
await productionBotRetry(["40001"], { dryOutcomes: ["55P03", "40001"] });
// The dry run repeated during execute revalidation can also hit contention.
await productionBotRetry(["55P03"], { dryOutcomes: [null, "40001"], expectedWaits: ["55P03", "40001"] });
await productionBotRetry([], { dryOutcomes: ["40001", "40001", "40001"], errorPattern: /simulated dry-run failure/ });
await productionBotRetry([], { dryOutcomes: ["08006"], errorPattern: /simulated dry-run failure/ });
for (const [fault, errorPattern] of Object.entries({
  batch: /retry manifest changed/,
  "dry-bucket": /bucket changed/,
  "dry-identity": /database is not canonical Production/,
  "dry-lock": /advisory lock session changed/,
  "dry-disabled": /control disabled/,
})) {
  await productionBotRetry([], { dryOutcomes: ["40001"], fault, errorPattern });
}
await productionBotRetry(["40001", "55P03"]);
await productionBotRetry(["40001", "40001", "40001"], { errorPattern: /simulated cleanup failure.*40001/ });
await productionBotRetry(["08006"], { errorPattern: /simulated cleanup failure.*08006/ });
for (const [fault, errorPattern] of Object.entries({
  terminal: /retry dry-run differs/,
  archive: /compressed artifact does not match/,
  recovery: /durable recovery is not complete/,
  receipt: /retry manifest changed/,
  lock: /advisory lock session changed/,
  disabled: /control disabled/,
  batch: /retry dry-run differs/,
})) {
  await productionBotRetry(["40001"], { fault, errorPattern });
}

const botFixture = botOnlyFixture();
const botRetryRoot = fs.mkdtempSync(path.join(os.tmpdir(), "chips-ledger-bot-only-retry-test-"));
try {
  for (const sqlstate of ["40001", "55P03"]) {
    const recoveryDir = path.join(botRetryRoot, `recovery-${sqlstate}`);
    const store = fakeBotOnlyAutomaticStore(botFixture, [sqlstate, null]);
    const retryPreflights = [];
    const retryWaits = [];
    let storageReads = 0;
    let bucketChecks = 0;
    const result = await pruneArchive({
      argv: [
        "--target", "stage",
        "--object-path", botFixture.row.object_path,
        "--confirm-sha", botFixture.archive.compressedSha256,
        "--execute", "--automatic", "--recovery-dir", recoveryDir,
      ],
      env: ENV,
      deps: {
        pruneStore: store,
        verifyBucket: async () => { bucketChecks += 1; },
        downloadArchive: async () => {
          storageReads += 1;
          return { bytes: botFixture.archive.compressedBytes, downloadMs: 1 };
        },
        beforeExecuteRetry: async (details) => {
          retryPreflights.push(details);
          return {};
        },
        waitForExecuteRetry: async (details) => {
          retryWaits.push(details);
        },
        emit: false,
      },
    });
    assert.equal(result.state, "cleaned");
    assert.equal(store.cleanupCalls, 2, `${sqlstate} must retry the atomic cleanup once`);
    assert.equal(store.persistedMutations, 1, `${sqlstate} must persist one successful cleanup`);
    assert.equal(store.proofCalls, 0, `${sqlstate} retry must not repeat proof registration`);
    assert.equal(storageReads, 2, `${sqlstate} retry must only perform initial and post-commit Storage reads`);
    assert.equal(bucketChecks, 2, `${sqlstate} retry must not re-run Storage preflight per attempt`);
    assert.equal(result.executeAttempts, 2);
    assert.equal(result.executeRetryCount, 1);
    assert.deepEqual(result.executeSqlstates, [sqlstate]);
    assert.equal(retryPreflights.length, 1);
    assert.equal(retryWaits.length, 1);
    assert.equal(retryWaits[0].sqlstate, sqlstate);
    assert.equal(retryWaits[0].delayMs, AUTOMATIC_CLEANUP_RETRY_BACKOFF_MS[0]);
  }

  const exhaustedStore = fakeBotOnlyAutomaticStore(botFixture, ["40001", "40001", "40001"]);
  const exhaustedPreflights = [];
  const exhaustedWaits = [];
  let exhaustedReads = 0;
  let exhaustedError;
  await assert.rejects(
    () => pruneArchive({
      argv: [
        "--target", "stage",
        "--object-path", botFixture.row.object_path,
        "--confirm-sha", botFixture.archive.compressedSha256,
        "--execute", "--automatic", "--recovery-dir", path.join(botRetryRoot, "recovery-exhausted"),
      ],
      env: ENV,
      deps: {
        pruneStore: exhaustedStore,
        verifyBucket: async () => {},
        downloadArchive: async () => {
          exhaustedReads += 1;
          return { bytes: botFixture.archive.compressedBytes, downloadMs: 1 };
        },
        beforeExecuteRetry: async (details) => {
          exhaustedPreflights.push(details);
          return {};
        },
        waitForExecuteRetry: async (details) => {
          exhaustedWaits.push(details);
        },
        emit: false,
      },
    }),
    (error) => {
      exhaustedError = error;
      return error?.code === "40001";
    },
  );
  assert.equal(exhaustedStore.cleanupCalls, 3, "automatic cleanup retry budget is exactly three attempts");
  assert.equal(exhaustedStore.persistedMutations, 0, "exhausted cleanup must not report a persisted mutation");
  assert.equal(exhaustedStore.proofCalls, 0, "exhausted cleanup must not repeat proof registration");
  assert.equal(exhaustedReads, 1, "exhausted cleanup must not perform post-commit Storage verification");
  assert.equal(exhaustedPreflights.length, 2);
  assert.equal(exhaustedWaits.length, 2);
  assert.deepEqual(exhaustedWaits.map((wait) => wait.delayMs), [...AUTOMATIC_CLEANUP_RETRY_BACKOFF_MS]);
  assert.equal(exhaustedError.executeAttempts, 3);
  assert.equal(exhaustedError.executeRetryCount, 2);
  assert.deepEqual(exhaustedError.executeSqlstates, ["40001", "40001", "40001"]);

  const recoveryDir = path.join(botRetryRoot, "recovery-tampered-between-attempts");
  const tamperedManifestPath = path.join(
    recoveryDir,
    `chips-ledger-${botFixture.row.compressed_sha256}.recovery.json`,
  );
  const tamperedStore = fakeBotOnlyAutomaticStore(botFixture, ["40001", null], {
    onCleanup: async (call) => {
      if (call === 1) fs.writeFileSync(tamperedManifestPath, "{}\n");
    },
  });
  let tamperedReads = 0;
  await assert.rejects(
    () => pruneArchive({
      argv: [
        "--target", "stage",
        "--object-path", botFixture.row.object_path,
        "--confirm-sha", botFixture.archive.compressedSha256,
        "--execute", "--automatic", "--recovery-dir", recoveryDir,
      ],
      env: ENV,
      deps: {
        pruneStore: tamperedStore,
        verifyBucket: async () => {},
        downloadArchive: async () => {
          tamperedReads += 1;
          return { bytes: botFixture.archive.compressedBytes, downloadMs: 1 };
        },
        beforeExecuteRetry: async () => ({}),
        waitForExecuteRetry: async () => {},
        emit: false,
      },
    }),
    /recovery manifest no longer matches archive evidence/,
  );
  assert.equal(tamperedStore.cleanupCalls, 1, "a changed recovery bundle must block the next SQL attempt");
  assert.equal(tamperedStore.persistedMutations, 0);
  assert.equal(tamperedStore.proofCalls, 0);
  assert.equal(tamperedReads, 1, "a changed recovery bundle must block post-commit Storage verification");

  const nonRetryableStore = fakeBotOnlyAutomaticStore(botFixture, ["23505"]);
  let nonRetryableReads = 0;
  await assert.rejects(
    () => pruneArchive({
      argv: [
        "--target", "stage",
        "--object-path", botFixture.row.object_path,
        "--confirm-sha", botFixture.archive.compressedSha256,
        "--execute", "--automatic", "--recovery-dir", path.join(botRetryRoot, "recovery-non-retryable"),
      ],
      env: ENV,
      deps: {
        pruneStore: nonRetryableStore,
        verifyBucket: async () => {},
        downloadArchive: async () => {
          nonRetryableReads += 1;
          return { bytes: botFixture.archive.compressedBytes, downloadMs: 1 };
        },
        emit: false,
      },
    }),
    (error) => error?.code === "23505",
  );
  assert.equal(nonRetryableStore.cleanupCalls, 1, "non-retryable SQLSTATE must fail closed immediately");
  assert.equal(nonRetryableStore.persistedMutations, 0);
  assert.equal(nonRetryableStore.proofCalls, 0);
  assert.equal(nonRetryableReads, 1, "non-retryable cleanup must not perform post-commit Storage verification");
} finally {
  fs.rmSync(botRetryRoot, { recursive: true, force: true });
}

const localEvidence = buildPruneEvidence({ records, manifest: localManifest, summary: {
  credits: localManifest.amounts.credits,
  debits: localManifest.amounts.debits,
  netAmount: localManifest.amounts.net,
} });
assert.deepEqual(localEvidence.txTypes, { TABLE_BUY_IN: 1, TABLE_CASH_OUT: 1 });

// Closed human tables retain compact idempotency evidence, not replay
// snapshots. Both USER<->ESCROW directions must be admissible for pruning.
const humanUserId = "00000000-0000-4000-8000-000000000098";
const humanRecords = structuredClone(records);
for (const humanRecord of humanRecords) {
  humanRecord.transaction.user_id = humanUserId;
  const systemEntry = humanRecord.entries.find((candidateEntry) => candidateEntry.account.account_type === "SYSTEM");
  systemEntry.account.account_type = "USER";
  systemEntry.account.user_id = humanUserId;
  systemEntry.account.system_key = null;
}
const humanArchive = buildArchiveBytes(humanRecords);
const humanManifest = buildManifest({
  target: "stage",
  cutoff: "2026-02-01T00:00:00.000000Z",
  batchSize: 5000,
  cursor: null,
  records: humanRecords,
  archive: humanArchive,
  outputPath: `/private/${humanArchive.compressedSha256}.jsonl.gz`,
  sourcePolicyId: CLOSED_HUMAN_TABLE_RETENTION_POLICY_ID,
});
const humanEvidence = buildPruneEvidence({
  records: humanRecords,
  manifest: humanManifest,
  summary: {
    credits: humanManifest.amounts.credits,
    debits: humanManifest.amounts.debits,
    netAmount: humanManifest.amounts.net,
  },
});
assert.deepEqual(humanEvidence.txTypes, { TABLE_BUY_IN: 1, TABLE_CASH_OUT: 1 });
assert.equal(humanEvidence.userTransactions, 2);
assert.equal(humanEvidence.userEntries, 2);

for (const policyId of [CLOSED_HUMAN_TABLE_RETENTION_POLICY_ID, PRODUCTION_CLOSED_HUMAN_TABLE_RETENTION_POLICY_ID]) {
  const archive = { records: humanRecords, manifest: { ...humanManifest, source_policy_id: policyId }, summary: humanEvidence };
  assert.equal(buildPruneEvidence(archive).userEntries, 2);
  const invalidBinding = structuredClone(archive);
  invalidBinding.records[0].entries.find(e => e.account.account_type === "USER").account.user_id = TABLE_ID;
  assert.throws(() => buildPruneEvidence(invalidBinding), /USER binding/);
  const invalidDirection = structuredClone(archive);
  for (const entry of invalidDirection.records[0].entries) entry.amount = String(-BigInt(entry.amount));
  assert.throws(() => buildPruneEvidence(invalidDirection), /direction/);
  const invalidNet = structuredClone(archive);
  invalidNet.records[0].entries[0].amount = "-999";
  assert.throws(() => buildPruneEvidence(invalidNet), /conserv|binding/);
}
for (const policyId of [null, BOT_ONLY_RETENTION_POLICY_ID, "production-ledger-auto-retention-30d-v1", "unknown-policy"]) {
  assert.throws(() => buildPruneEvidence({ records: humanRecords, manifest: { ...humanManifest, source_policy_id: policyId }, summary: humanEvidence }), /cannot prune USER/);
}

const userRecords = structuredClone(records);
userRecords[0].transaction.user_id = "00000000-0000-4000-8000-000000000099";
userRecords[0].entries[0].account.account_type = "USER";
userRecords[0].entries[0].account.user_id = userRecords[0].transaction.user_id;
userRecords[0].entries[0].account.system_key = null;
assert.throws(
  () => buildPruneEvidence({ records: userRecords, manifest: localManifest, summary: localEvidence }),
  /cannot prune USER ledger history \(user_transactions=1, user_entries=1, distinct_tables=1\)/,
);

process.stdout.write("chips-ledger-archive-pruning tests passed\n");

const activatedProductionContext = resolveProductionAutomaticContext({
  projectRef: "otbqfijerkieoxwpxjnm", systemIdentifier: "7575202818581710058", fenceActive: true,
  control: { enabled: true, max_transactions: 5000, activated_at: "2026-10-14", existing_30d_canary_batch_id: "2" }, policies: [],
}, "production-ledger-auto-retention-30d-v1");
const boundedProofRecords=Array.from({length:5001},(_,i)=>({transaction:{id:`00000000-0000-4000-8000-${String(i+1).padStart(12,"0")}`},entries:[{id:String(i+1)}]}));
assert.equal(computeArchiveIdProofs(boundedProofRecords.slice(0,2),{maxBatchSize:maxBatchSizeForTarget("prod")}).transactionIds.length,2);
assert.throws(()=>computeArchiveIdProofs(boundedProofRecords.slice(0,3),{maxBatchSize:maxBatchSizeForTarget("prod")}),/1 to 2/);
assert.equal(computeArchiveIdProofs(boundedProofRecords.slice(0,5000),{maxBatchSize:maxBatchSizeForTarget("prod",activatedProductionContext)}).transactionIds.length,5000);
assert.throws(()=>computeArchiveIdProofs(boundedProofRecords,{maxBatchSize:maxBatchSizeForTarget("prod",activatedProductionContext)}),/1 to 5000/);
