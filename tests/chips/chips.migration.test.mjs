import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { createPlaySupportCheckout } from "../../netlify/functions/_shared/play-support-checkout.mjs";
import { createStagePlayClientEntry } from "../../netlify/functions/_shared/play-support-stage-client.mjs";
import { createPlaySupportTokenCodec } from "../../netlify/functions/_shared/play-support-token.mjs";
import { createPlaySupportWorkStore } from "../../netlify/functions/_shared/play-support-work-store.mjs";
import { runPlaySupportWork } from "../../netlify/functions/_shared/play-support-work.mjs";
import { createPruneStore } from "../../scripts/ops/chips-ledger-archive-prune.mjs";
import { collectExecutionSnapshot } from "../../scripts/ops/chips-ledger-legacy-stage-allowlist-execute.mjs";
import {
  assertLegacyStageAllowlistRegistryRows,
  hashLegacyStageAllowlistRegistryKeys,
  legacyStageAllowlistRegistryPredicate,
} from "../../scripts/ops/chips-ledger-legacy-stage-allowlist-registry.mjs";
import { LEGACY_STAGE_ALLOWLIST_AUDIT_SQL } from "../../scripts/ops/chips-ledger-legacy-stage-allowlist-audit.mjs";

const dbUrl = process.env.CHIPS_MIGRATIONS_TEST_DB_URL;
const allowDrop = process.env.CHIPS_MIGRATIONS_ALLOW_DROP === "1";

if (!dbUrl) {
  console.log("Skipping chips migration tests: CHIPS_MIGRATIONS_TEST_DB_URL not set.");
  process.exit(0);
}

process.env.SUPABASE_DB_URL = dbUrl;

const seedKey = "seed:treasury:v1";
const seedAmount = 1000000;
const botBankrollSeedKey = "seed:poker-bot-bankroll:v1";
const botBankrollSeedAmount = 1000000;
const primaryUserId = "00000000-0000-4000-8000-000000000001";
const idempotentUserId = "00000000-0000-4000-8000-000000000002";
const conflictUserId = "00000000-0000-4000-8000-000000000003";
const crossUserId = "00000000-0000-4000-8000-000000000004";
const assertTestDatabase = async (sql) => {
  const rows = await sql`select current_database() as name;`;
  const name = rows?.[0]?.name || "";
  const isTestDb = /_test$/i.test(name) || name === "chips_test_db";
  if (!allowDrop && !isTestDb) {
    throw new Error(
      `Refusing to drop non-test database (${name}). Set CHIPS_MIGRATIONS_ALLOW_DROP=1 to override.`
    );
  }
};
const systemBalances = async (sql, key) => {
  const rows = await sql`
    select balance
    from public.chips_accounts
    where account_type = 'SYSTEM'
      and system_key = ${key}
    limit 1;
  `;
  return Number(rows?.[0]?.balance ?? 0);
};

const accountNextSeq = async (sql, key) => {
  const rows = await sql`
    select next_entry_seq
    from public.chips_accounts
    where account_type = 'SYSTEM'
      and system_key = ${key}
    limit 1;
  `;
  return Number(rows?.[0]?.next_entry_seq ?? 0);
};

const seedTxCount = async (sql) => {
  const rows = await sql`select count(*) as count from public.chips_transactions where idempotency_key = ${seedKey};`;
  return Number(rows?.[0]?.count ?? 0);
};

const seedEntryCount = async (sql) => {
  const rows = await sql`
    select count(*) as count
    from public.chips_entries e
    join public.chips_transactions t on t.id = e.transaction_id
    where t.idempotency_key = ${seedKey};
  `;
  return Number(rows?.[0]?.count ?? 0);
};

const botBankrollSeedTxCount = async (sql) => {
  const rows = await sql`select count(*) as count from public.chips_transactions where idempotency_key = ${botBankrollSeedKey};`;
  return Number(rows?.[0]?.count ?? 0);
};

const botBankrollSeedEntryCount = async (sql) => {
  const rows = await sql`
    select count(*) as count
    from public.chips_entries e
    join public.chips_transactions t on t.id = e.transaction_id
    where t.idempotency_key = ${botBankrollSeedKey};
  `;
  return Number(rows?.[0]?.count ?? 0);
};

const expectNegativeBalanceGuard = async (sql) => {
  const genesisBefore = await systemBalances(sql, "GENESIS");
  const ROLLBACK = new Error("rollback");
  await sql
    .begin(async (tx) => {
      await tx`update public.chips_accounts set balance = -1 where system_key = 'GENESIS' and account_type = 'SYSTEM';`;
      const genesisAfter = await systemBalances(tx, "GENESIS");
      assert.equal(genesisAfter, -1, "GENESIS should be allowed to go negative");
      throw ROLLBACK;
    })
    .catch((error) => {
      if (error !== ROLLBACK) {
        throw error;
      }
    });
  assert.equal(await systemBalances(sql, "GENESIS"), genesisBefore, "GENESIS balance should rollback after test");

  try {
    await sql`update public.chips_accounts set balance = -1 where system_key = 'TREASURY' and account_type = 'SYSTEM';`;
    assert.fail("Non-GENESIS accounts must not go negative");
  } catch (error) {
    assert.equal(error?.code, "P0001", "Non-GENESIS negative balance must raise P0001");
    const message = (error?.message || "").toLowerCase();
    assert.ok(message.includes("insufficient_funds"), "Error should mention insufficient_funds");
  }
};

const dropAndRecreateSchema = async (sql) => {
  await assertTestDatabase(sql);
  await assertDisposableRoleFixtureCluster(sql);
  // Reset role and schema state created by the Stage migrations in this
  // disposable cluster before replaying the migration sequence.
  await sql.unsafe("drop schema if exists arcade_ws_api, arcade_play_api, private, public cascade;");
  for (const role of ["play_support_owner", "arcade_ws_runtime", "play_support_writer"]) {
    if ((await sql`select 1 from pg_catalog.pg_roles where rolname = ${role}`).length) {
      await sql.unsafe(`drop owned by "${role}"`);
      await sql.unsafe(`drop role "${role}"`);
    }
  }
  await sql.unsafe("create schema public;");
  await sql.unsafe("grant usage on schema public to public;");
};

const migrationsDir = path.join(process.cwd(), "supabase", "migrations");
const migrationFiles = fs
  .readdirSync(migrationsDir)
  .filter((file) => file.endsWith(".sql"))
  .sort();
const seedMigration = migrationFiles.find((file) => file.includes("seed_treasury_genesis"));
if (!seedMigration) {
  console.log("Seed migration not found; cannot run tests.");
  process.exit(1);
}
const seedMigrationContent = fs.readFileSync(path.join(migrationsDir, seedMigration), "utf8");
if (seedMigrationContent.includes("raise_insufficient_funds")) {
  console.log("Seed migration depends on raise_insufficient_funds; aborting.");
  process.exit(1);
}
const botBankrollMigration = migrationFiles.find((file) => file.includes("poker_bot_bankroll"));
if (!botBankrollMigration) {
  throw new Error("Bounded bot bankroll migration not found; cannot run tests.");
}
const idempotencyGapMigration = migrationFiles.find((file) => file.includes("chips_transaction_idempotency_backfill_gap"));
if (!idempotencyGapMigration) {
  throw new Error("Idempotency gap migration not found; cannot run tests.");
}
const profileContractMigration=migrationFiles.find(file=>file.endsWith('_profile_phase_a_bio_contract.sql'));
// Historical contracts deliberately remain on their pre-contract schema. The guarded
// forward contract is applied and validated explicitly after normalization below.
const migrationsWithoutBootstrapSeeds = migrationFiles.filter((file) => file !== seedMigration && file !== botBankrollMigration && file !== profileContractMigration);

const runMigration = async (sql, file) => {
  const content = fs.readFileSync(path.join(migrationsDir, file), "utf8");
  await sql.unsafe(content);
};

const runMigrations = async (sql, files) => {
  for (const file of files) {
    await runMigration(sql, file);
  }
};

async function assertPlaySupportProcessor(sql) {
  const user = crypto.randomUUID();
  const other = crypto.randomUUID();
  const sku = "supporter_gold";
  const token = "synthetic-processor-proof-token";
  const tokenHash = crypto.createHash("sha256").update(token).digest();
  const attemptProof = "c".repeat(64);
  const packageName = "pl.kcswh.arcadepoker.stage";
  const environment = "stage";
  const beginSupportSql = fn => sql.begin(async tx => {
    await tx.unsafe("set local role play_support_writer");
    return fn(tx);
  });
  const store = createPlaySupportWorkStore(beginSupportSql);
  const codec = createPlaySupportTokenCodec({ activeVersion: 1, keys: new Map([[1, Buffer.alloc(32, 7)]]) });
  const observer = postgres(dbUrl, { max: 1 });
  let accountBinding;
  let purchaseState = "PENDING";
  let acknowledgements = 0;
  let acknowledged = false;
  const publisher = {
    async readPurchase(purchaseToken) {
      assert.equal(purchaseToken, token);
      return {
        obfuscatedExternalAccountId: accountBinding,
        testPurchaseContext: { fopType: "TEST" },
        purchaseStateContext: { purchaseState },
        acknowledgementState: acknowledged ? "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED" : "ACKNOWLEDGEMENT_STATE_PENDING",
        orderId: purchaseState === "PURCHASED" ? "synthetic-processor-proof-order" : undefined,
        purchaseCompletionTime: new Date().toISOString(),
        productLineItem: [{ productId: sku, productOfferDetails: {
          quantity: 1, consumptionState: "CONSUMPTION_STATE_YET_TO_BE_CONSUMED"
        } }]
      };
    },
    async acknowledge(product, purchaseToken) {
      acknowledgements++;
      assert.equal(product, sku);
      assert.equal(purchaseToken, token);
      // A separate connection must see the committed grant before the provider call.
      const [grant] = await observer`
        select e.user_id, r.fulfilment, r.ack_state
        from private.play_support_entitlements e
        join private.play_support_receipts r on r.id = e.source_receipt_id
        where r.token_hash = ${tokenHash}
      `;
      assert.deepEqual({ ...grant }, { user_id: user, fulfilment: "GRANTED", ack_state: "IN_FLIGHT" });
      assert.equal(await store.claim(packageName, tokenHash), null, "A second claim cannot steal the ACK lease");
      acknowledged = true;
    }
  };

  const target = {
    context: "deploy-preview", deployId: "a".repeat(24), sha: "b".repeat(40),
    origin: "https://synthetic-processor-proof.example"
  };
  const env = {
    SUPABASE_URL: "https://krydukthwdvccggbyjfw.supabase.co",
    PLAY_SUPPORT_STAGE_SOURCE_SHA: target.sha,
    PLAY_SUPPORT_STAGE_TEST_USER_IDS: [user, other].join(","),
    PLAY_SUPPORT_STAGE_SALES_ENABLED: "1",
    PLAY_SUPPORT_STAGE_RUNNER_TOKEN: "a".repeat(64),
    PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS: String(Date.now() + 120000),
    PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(32, 9).toString("base64")
  };
  const deps = {
    target, env,
    playSalesEnabled: async () => true,
    verifyJwt: async actor => ({
      valid: actor === user || actor === other, userId: actor,
      user: { claims: { aud: "authenticated", role: "authenticated" } }
    }),
    getRedis: async () => ({ get: async () => String(Date.now() + 25000) }),
    createRuntime: () => ({ beginSupportSql, store, codec, publisher })
  };
  const context = {
    site: { id: "f7e19a84-28f7-41f7-978a-f3b4552a404d" },
    deploy: { context: target.context, id: target.deployId }
  };
  const intentPath = "/.netlify/functions/play-support-intent";
  const verifyPath = "/.netlify/functions/play-support-verify";
  const intent = createStagePlayClientEntry(intentPath, "intent", deps);
  const verify = createStagePlayClientEntry(verifyPath, "verify", deps);
  const request = (path, body, bearer) => new Request(target.origin + path, {
    method: "POST", headers: { authorization: "Bearer " + bearer }, body: JSON.stringify(body)
  });
  const checkout = (actor, body) => intent(request(intentPath, body, actor), context);
  const submit = async permit => {
    const response = await verify(request(verifyPath, { token }, permit), context);
    assert.equal(response.status, 202);
    assert.equal(await response.text(), "");
  };

  try {
    await sql`insert into auth.users (id) values (${user}), (${other})`;
    const attempts = [0, 1].map(() => ({ action: "begin", sku, attemptId: crypto.randomUUID(), attemptProof }));
    const launches = await Promise.all(attempts.map(async attempt => (await checkout(user, attempt)).json()));
    assert.deepEqual(launches.map(result => result.outcome).sort(), ["AUTHORIZED", "RESERVED"]);
    const winner = launches.findIndex(result => result.outcome === "AUTHORIZED");
    const launch = attempts[winner];
    const authorized = launches[winner];
    accountBinding = authorized.accountBinding;
    const reissued = await (await checkout(user, launch)).json();
    assert.equal(reissued.outcome, "AUTHORIZED");
    assert.equal(reissued.accountBinding, accountBinding);
    assert.equal((await checkout(other, launch)).status, 409);

    await submit((await (await checkout(user, { action: "restore" })).json()).permit);
    const [pending] = await observer`
      select r.provider_state, r.fulfilment, i.next_check_at, i.lease_until
      from private.play_support_receipts r join private.play_support_inbox i using (token_hash)
      where r.token_hash = ${tokenHash}
    `;
    assert.equal(pending.provider_state, "PENDING");
    assert.equal(pending.fulfilment, "NOT_GRANTED");
    assert.ok(pending.next_check_at);
    assert.equal(pending.lease_until, null);
    assert.equal(acknowledgements, 0);
    assert.equal((await observer`select 1 from private.play_support_entitlements where user_id = ${user}`).length, 0);

    purchaseState = "PURCHASED";
    // Make the durable retry due without sleeping or replacing the claim routine.
    await sql`update private.play_support_inbox set next_check_at = clock_timestamp() where token_hash = ${tokenHash}`;
    assert.deepEqual(await runPlaySupportWork({ environment, packageName, store, codec, publisher }),
      { state: "COMPLETE" });
    assert.equal(acknowledgements, 1);
    const [original] = await observer`
      select e.grant_event_id, r.ack_state
      from private.play_support_entitlements e join private.play_support_receipts r on e.source_receipt_id = r.id
      where r.token_hash = ${tokenHash} and e.user_id = ${user}
    `;
    assert.equal(original.ack_state, "CONFIRMED");

    const restore = await (await checkout(user, { action: "restore" })).json();
    await submit(restore.permit);
    assert.equal((await (await checkout(other, { ...launch, attemptId: crypto.randomUUID() })).json()).outcome, "AUTHORIZED");
    const foreign = await (await checkout(other, { action: "restore" })).json();
    await submit(foreign.permit);
    const grants = await observer`
      select user_id, grant_event_id from private.play_support_entitlements where user_id in (${user}, ${other})
    `;
    assert.deepEqual(grants.map(row => ({ ...row })), [{ user_id: user, grant_event_id: original.grant_event_id }]);
    assert.equal(acknowledgements, 1);
  } finally {
    await observer.end({ timeout: 5 });
    await sql.begin(async tx => {
      await tx`delete from private.play_support_entitlements where source_receipt_id in (
        select id from private.play_support_receipts where token_hash = ${tokenHash})`;
      await tx`delete from private.play_support_inbox where token_hash = ${tokenHash}`;
      await tx`delete from private.play_support_receipts where token_hash = ${tokenHash}`;
      await tx`delete from private.play_support_intents where binding_id in (
        select id from private.play_support_bindings where environment = ${environment} and user_id in (${user}, ${other}))`;
      await tx`delete from private.play_support_bindings where environment = ${environment} and user_id in (${user}, ${other})`;
      await tx`delete from auth.users where id in (${user}, ${other})`;
    });
  }
  console.log("Play Support processor: PostgreSQL checkout, pending recovery, committed ACK, restore and isolation PASS");
}

async function assertPlaySupportAttemptContract(sql) {
  const user = "00000000-0000-4000-8000-000000000001";
  const other = "00000000-0000-4000-8000-000000000002";
  const attempt = "10000000-0000-4000-8000-000000000001";
  const proof = Buffer.alloc(32, 1);
  const sku = "supporter_bronze";
  const packageName = "pl.kcswh.arcadepoker.stage";
  const rollback = new Error("rollback attempt fixture");
  try {
    await sql.begin(async tx => {
      const begin = async (actor, native, hash = proof) => {
        const rows = await tx`select * from arcade_play_api.play_support_checkout(
          ${actor}::uuid,${sku},${native}::uuid,${hash}::bytea)`;
        assert.equal(rows.length, 1);
        return rows[0];
      };
      await tx.unsafe("set local role play_support_writer");
      const authorized = await begin(user, attempt);
      assert.equal(authorized.outcome, "AUTHORIZED");
      assert.equal((await begin(user, attempt)).outcome, "AUTHORIZED");
      assert.equal((await begin(other, attempt)).outcome, "DENIED");
      assert.equal((await begin(user, attempt, Buffer.alloc(32, 2))).outcome, "DENIED");
      assert.equal((await begin(user, crypto.randomUUID())).outcome, "RESERVED");

      await tx.unsafe("reset role");
      const [initial] = await tx`
        select created_at, permit_expires_at, reservation_expires_at
        from private.play_support_intents where id = ${attempt}`;
      assert.equal(initial.permit_expires_at - initial.created_at, 60_000);
      assert.equal(initial.reservation_expires_at - initial.created_at, 300_000);
      const nearEnd = new Date(Date.now() + 25_000);
      await tx`update private.play_support_intents set reservation_expires_at = ${nearEnd},
        permit_expires_at = clock_timestamp() where id = ${attempt}`;
      await tx.unsafe("set local role play_support_writer");
      assert.equal((await begin(user, attempt)).expires_at.valueOf(), nearEnd.valueOf());

      await tx.unsafe("reset role");
      const historical = crypto.randomUUID();
      await tx`insert into private.play_support_intents
        (id, binding_id, sku, state, native_attempt_id, attempt_proof_hash, permit_expires_at)
        select ${historical}, id, ${sku}, 'LAUNCH_UNRESOLVED', ${historical}, ${proof}, clock_timestamp() - interval '1 day'
        from private.play_support_bindings where user_id = ${other} and environment = 'stage'`;
      await tx`update private.play_support_intents set reservation_expires_at = clock_timestamp(),
        permit_expires_at = clock_timestamp() - interval '1 second' where id = ${attempt}`;
      const hash = Buffer.alloc(32, 4);
      await tx`insert into private.play_support_receipts (package_name, token_hash, binding_id, sku, provider_state, is_test)
        values (${packageName}, ${hash}, ${authorized.account_binding}, ${sku}, 'UNKNOWN', true)`;
      await tx.unsafe("set local role play_support_writer");
      assert.equal((await begin(user, crypto.randomUUID())).outcome, "DENIED");
      assert.equal((await begin(other, historical)).outcome, "DENIED");
      await tx.unsafe("reset role");
      await tx`update private.play_support_receipts set provider_state = 'PENDING' where token_hash = ${hash}`;
      await tx.unsafe("set local role play_support_writer");
      assert.equal((await begin(user, attempt)).outcome, "DENIED");
      await tx.unsafe("reset role");
      await tx`update private.play_support_receipts set provider_state = 'CANCELLED' where token_hash = ${hash}`;
      await tx.unsafe("set local role play_support_writer");
      assert.equal((await begin(user, attempt, Buffer.alloc(32, 2))).outcome, "DENIED");
      assert.equal((await begin(user, attempt)).outcome, "EXPIRED");
      const retry = crypto.randomUUID();
      assert.equal((await begin(user, retry)).outcome, "AUTHORIZED");
      assert.equal((await begin(user, attempt)).outcome, "EXPIRED");
      await tx.unsafe("reset role");
      const [retired] = await tx`select state, close_reason from private.play_support_intents where id = ${attempt}`;
      assert.deepEqual({ ...retired }, { state: "CLOSED", close_reason: "RESERVATION_EXPIRED" });
      const [retained] = await tx`select state, reservation_expires_at from private.play_support_intents where id = ${historical}`;
      assert.deepEqual({ ...retained }, { state: "LAUNCH_UNRESOLVED", reservation_expires_at: null });

      const [writer] = await tx`select has_function_privilege('play_support_writer',
        'private.play_support_close_stage_intent(uuid,uuid,text,text)', 'EXECUTE') as allowed`;
      assert.equal(writer.allowed, false);
      const [audit] = await tx`select private.play_support_close_stage_intent(
        ${other}::uuid, ${historical}::uuid, 'operator', 'SUPPORT-123') as closed`;
      assert.equal(audit.closed, true);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

async function assertPlaySupportAckDeadline(sql, stage) {
  const rollback = new Error("rollback ACK fixture");
  try {
    await sql.begin(async tx => {
      const user = "00000000-0000-4000-8000-000000000001";
      const binding = "a".repeat(32);
      const packageName = stage ? "pl.kcswh.arcadepoker.stage" : "pl.kcswh.arcadepoker";
      const deadlineMs = stage ? 180000 : 3 * 86400000;
      const urgent = Buffer.alloc(32, 1);
      const ordinary = Buffer.alloc(32, 2);
      const completed = new Date(Date.now() - deadlineMs + (stage ? 55000 : 4 * 60000));
      await tx`insert into private.play_support_bindings values (${binding}, ${stage ? 'stage' : 'production'}, ${user}::uuid)`;
      await tx.unsafe("set local role play_support_writer");
      for (const hash of [ordinary, urgent]) {
        await tx`select arcade_play_api.play_support_enqueue_inbox(${packageName}, ${hash}, 1,
          ${Buffer.alloc(12)}, ${Buffer.alloc(1)}, ${Buffer.alloc(16)}, null, null)`;
      }
      const [claimed] = await tx`select * from arcade_play_api.play_support_claim_inbox(${packageName}, ${urgent})`;
      const [receipt] = await tx`select * from arcade_play_api.play_support_apply_purchase(
        ${packageName}, ${urgent}, ${claimed.generation}::bigint, ${binding}, 'supporter_bronze',
        'PURCHASED', ${stage}, 'synthetic-ack-order', ${completed}::timestamptz, false)`;
      assert.equal(receipt.outcome, "GRANTED");
      await tx`select arcade_play_api.play_support_reschedule_inbox(
        ${packageName}, ${urgent}, ${claimed.generation}::bigint, clock_timestamp(), false)`;
      const [next] = await tx`select * from arcade_play_api.play_support_claim_inbox(${packageName}, null::bytea)`;
      assert.deepEqual(next.token_hash, urgent);
      await tx.unsafe("reset role");
      const [row] = await tx`select ack_deadline_at from private.play_support_inbox where token_hash = ${urgent}`;
      assert.equal(row.ack_deadline_at.valueOf(), completed.valueOf() + deadlineMs);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

async function assertPlaySupportIncidentHandoff(sql) {
  const rollback = new Error("rollback Play incident fixture");
  try {
    await sql.begin(async tx => {
      const pkg = "pl.kcswh.arcadepoker.stage";
      const binding = "a".repeat(32);
      const hash = Buffer.alloc(32, 4);
      await tx`insert into private.play_support_bindings values
        (${binding}, 'stage', '00000000-0000-4000-8000-000000000001')`;
      await tx`insert into private.play_support_inbox (package_name, token_hash, generation, lease_until)
        values (${pkg}, ${hash}, 1, clock_timestamp() + interval '30 seconds')`;
      const [acl] = await tx`select has_function_privilege('play_support_writer',
        'private.play_support_accept_incident(bytea,text,text)', 'EXECUTE') as allowed`;
      assert.equal(acl.allowed, false);
      await tx.unsafe("set local role play_support_writer");
      const safe = async () => (await tx`select arcade_play_api.play_support_stage_checkout_safe() as safe`)[0].safe;
      const record = async generation => (await tx`select arcade_play_api.play_support_record_incident(
        ${pkg}, ${hash}, ${generation}::bigint, 'REAL_STAGE_PURCHASE', ${binding}) as done`)[0].done;
      assert.equal(await record(2), false);
      assert.equal(await safe(), true);
      assert.equal(await record(1), true);
      assert.equal(await safe(), false);
      await tx.unsafe("reset role");
      const [accepted] = await tx`select private.play_support_accept_incident(
        ${hash}, 'REAL_STAGE_PURCHASE', 'fixture-operator') as done`;
      assert.equal(accepted.done, true);
      const [row] = await tx`select support_operator, generation from private.play_support_inbox where token_hash = ${hash}`;
      assert.equal(row.support_operator, "fixture-operator");
      assert.equal(Number(row.generation), 1);
      assert.equal(await safe(), false);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

async function assertPlaySupportVerifiedVoid(sql) {
  const rollback = new Error("rollback verified void fixture");
  try {
    await sql.begin(async tx => {
      const user = "00000000-0000-4000-8000-000000000001";
      const binding = "f".repeat(32);
      const pkg = "pl.kcswh.arcadepoker.stage";
      const old = Buffer.alloc(32, 5);
      const replacement = Buffer.alloc(32, 6);
      await tx`insert into private.play_support_bindings values (${binding}, 'stage', ${user}::uuid)`;
      await tx.unsafe("set local role play_support_writer");
      const [cursor] = await tx`select * from arcade_play_api.play_support_void_cursor(${pkg})`;
      const checkpoint = async (current, end, next) => (await tx`
        select arcade_play_api.play_support_advance_void_cursor(${pkg}, ${current.checked_through},
          ${current.window_end}, ${current.page_token}, ${end}, ${next}) as ok`)[0].ok;
      const end = new Date(Date.now() - 5000);
      assert.equal(await checkpoint(cursor, end, "next"), true);
      assert.equal(await checkpoint(cursor, end, null), false);
      const [page] = await tx`select * from arcade_play_api.play_support_void_cursor(${pkg})`;
      assert.equal(page.page_token, "next");
      assert.equal(await checkpoint(page, end, null), true);
      const claim = async (hash) => {
        await tx`select arcade_play_api.play_support_enqueue_inbox(${pkg}, ${hash}, 1,
          ${Buffer.alloc(12)}, ${Buffer.alloc(1)}, ${Buffer.alloc(16)}, null, null)`;
        return (await tx`select * from arcade_play_api.play_support_claim_with_void(${pkg}, ${hash})`)[0];
      };
      const apply = async (work, order, state) => (await tx`select * from arcade_play_api.play_support_apply_purchase(
        ${pkg}, ${work.token_hash}, ${work.generation}::bigint, ${binding}, 'supporter_bronze',
        ${state}, true, ${order}, clock_timestamp(), false)`)[0];
      const absent = Buffer.alloc(32, 7);
      const absentWork = await claim(absent);
      const [hint] = await tx`select arcade_play_api.play_support_record_void_hint(${pkg}, ${absent}, 'absent-order') as ok`;
      assert.equal(hint.ok, true);
      assert.equal((await apply(absentWork, "absent-order", "PURCHASED")).outcome, "STALE");
      const complete = async (hash, order) => (await tx`select
        arcade_play_api.play_support_void_complete(${pkg}, ${hash}, ${order}) as ok`)[0].ok;
      assert.equal(await complete(absent, "absent-order"), false);
      await tx`select arcade_play_api.play_support_record_verified_void(${pkg}, ${absent}, 'absent-order')`;
      const [absentResult] = await tx`select * from arcade_play_api.play_support_apply_verified_void(
        ${pkg}, ${absent}, ${absentWork.generation}::bigint)`;
      assert.equal(absentResult.outcome, "VOID_WITHOUT_RECEIPT");
      assert.equal(await complete(absent, "absent-order"), true);
      assert.equal(await complete(absent, "different-order"), false);
      const pending = Buffer.alloc(32, 8);
      const pendingWork = await claim(pending);
      assert.equal((await apply(pendingWork, null, "PENDING")).outcome, "PENDING");
      await tx`select arcade_play_api.play_support_record_verified_void(${pkg}, ${pending}, 'pending-order')`;
      const [pendingVoid] = await tx`select * from arcade_play_api.play_support_apply_verified_void(
        ${pkg}, ${pending}, ${pendingWork.generation}::bigint)`;
      assert.equal(pendingVoid.outcome, "ALREADY_ABSENT");
      assert.equal(await complete(pending, "pending-order"), true);
      const begin = async () => (await tx`select * from arcade_play_api.play_support_checkout(
        ${user}::uuid, 'supporter_bronze', ${crypto.randomUUID()}::uuid, ${Buffer.alloc(32, 1)}::bytea)`)[0].outcome;
      const voidReceipt = async (work, order) => {
        await tx`select arcade_play_api.play_support_record_verified_void(${pkg}, ${work.token_hash}, ${order})`;
        return (await tx`select * from arcade_play_api.play_support_apply_verified_void(
          ${pkg}, ${work.token_hash}, ${work.generation}::bigint)`)[0].outcome;
      };
      const oldWork = await claim(old);
      const original = await apply(oldWork, "old-order", "PURCHASED");
      assert.equal(original.outcome, "GRANTED");
      assert.equal((await apply(oldWork, "old-order", "PURCHASED")).outcome, "ALREADY_GRANTED");
      assert.equal(await begin(), "DENIED");
      const duplicate = await claim(Buffer.alloc(32, 9));
      assert.equal((await apply(duplicate, "duplicate-order", "PURCHASED")).outcome, "DUPLICATE_SKU");
      assert.equal(await voidReceipt(duplicate, "duplicate-order"), "ALREADY_ABSENT");
      await tx.unsafe("reset role");
      const [retained] = await tx`select source_receipt_id from private.play_support_entitlements where user_id = ${user}`;
      assert.equal(retained.source_receipt_id, original.receipt_id);
      await tx.unsafe("set local role play_support_writer");
      const liveDuplicate = await claim(Buffer.alloc(32, 10));
      assert.equal((await apply(liveDuplicate, "live-duplicate-order", "PURCHASED")).outcome, "DUPLICATE_SKU");
      assert.equal((await apply(oldWork, "old-order", "CANCELLED")).outcome, "VOID_UNRESOLVED");
      assert.equal(await voidReceipt(oldWork, "old-order"), "REVOKED");
      assert.equal(await begin(), "DENIED");
      assert.equal(await voidReceipt(liveDuplicate, "live-duplicate-order"), "ALREADY_ABSENT");
      assert.equal(await begin(), "AUTHORIZED");
      const newWork = await claim(replacement);
      const newer = await apply(newWork, "new-order", "PURCHASED");
      assert.equal(newer.outcome, "GRANTED");
      assert.equal((await apply(oldWork, "old-order", "PURCHASED")).outcome, "STALE");
      await tx.unsafe("reset role");
      const [entitlement] = await tx`select source_receipt_id from private.play_support_entitlements where user_id = ${user}`;
      assert.equal(entitlement.source_receipt_id, newer.receipt_id);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

async function assertPlaySupportAccountDeletion(sql) {
  const rollback = new Error("rollback Play deletion fixture");
  try {
    await sql.begin(async tx => {
      const user = "00000000-0000-4000-8000-000000000001";
      const other = "00000000-0000-4000-8000-000000000002";
      const request = "30000000-0000-4000-8000-000000000001";
      const binding = "d".repeat(32);
      const pkg = "pl.kcswh.arcadepoker.stage";
      const skus = ["supporter_bronze", "supporter_silver", "supporter_gold"];
      const receipts = [];
      await tx`insert into private.play_support_bindings values (${binding}, 'stage', ${user})`;
      await tx`insert into private.play_support_preferences(user_id, selected_sku) values (${user}, ${skus[0]})`;
      await tx`insert into private.play_support_intents(binding_id, sku, state, permit_expires_at)
        values (${binding}, ${skus[0]}, 'PREPARED', clock_timestamp())`;
      await tx.unsafe("set local role play_support_writer");
      for (const [index, sku] of skus.entries()) {
        const hash = Buffer.alloc(32, 20 + index);
        await tx`select arcade_play_api.play_support_enqueue_inbox(${pkg}, ${hash}, 1,
          ${Buffer.alloc(12)}, ${Buffer.alloc(1)}, ${Buffer.alloc(16)}, null, null)`;
        const [job] = await tx`select * from arcade_play_api.play_support_claim_with_void(${pkg}, ${hash})`;
        const [receipt] = await tx`select * from arcade_play_api.play_support_apply_purchase(
          ${pkg}, ${hash}, ${job.generation}::bigint, ${binding}, ${sku}, 'PURCHASED', true,
          ${'deletion-order-' + index}, clock_timestamp(), ${index === 2})`;
        assert.equal(receipt.outcome, "GRANTED");
        receipts.push({ id: receipt.receipt_id, hash, generation: job.generation });
      }
      const inflight = receipts[1];
      const [attempt] = await tx`select arcade_play_api.play_support_begin_ack(${inflight.id},
        ${inflight.generation}::bigint) as id`;
      assert.ok(attempt.id);
      await tx.unsafe("reset role");
      await tx`insert into public.account_deletion_requests(request_id, old_user_id, status, phase, lease_generation, lease_until)
        values (${request}, ${user}, 'PROCESSING', 'poker', 2, clock_timestamp() + interval '2 minutes')`;
      const cleanup = (runner, owner = user, generation = 2) => runner`
        select private.play_support_delete_account(${owner}::uuid, ${request}::uuid, ${generation}::bigint)`;
      const denied = (owner, generation) => assert.rejects(
        tx.savepoint(inner => cleanup(inner, owner, generation)), /deletion_lease_lost/);
      await denied(user, 2);
      await tx`update public.account_deletion_requests set phase = 'cleanup' where request_id = ${request}`;
      await denied(other, 2);
      await denied(user, 1);
      await tx`update public.account_deletion_requests set lease_until = clock_timestamp() where request_id = ${request}`;
      await denied(user, 2);
      await tx`update public.account_deletion_requests set lease_until = clock_timestamp() + interval '2 minutes'
        where request_id = ${request}`;
      await cleanup(tx);
      await cleanup(tx);
      assert.equal((await tx`select user_id from private.play_support_bindings where id = ${binding}`)[0].user_id, null);
      assert.equal((await tx`select close_reason from private.play_support_intents where binding_id = ${binding}`)[0].close_reason, "SUPPORT");
      assert.equal((await tx`select 1 from private.play_support_entitlements where user_id = ${user}`).length, 0);
      assert.equal((await tx`select 1 from private.play_support_preferences where user_id = ${user}`).length, 0);
      const states = await tx`select fulfilment, ack_state, support_required_at is not null as support
        from private.play_support_receipts where binding_id = ${binding} order by order_id`;
      assert.deepEqual([...states], [
        { fulfilment: "REMOVED", ack_state: "NOT_ELIGIBLE", support: true },
        { fulfilment: "REMOVED", ack_state: "IN_FLIGHT", support: true },
        { fulfilment: "REMOVED", ack_state: "CONFIRMED", support: false }
      ]);
      await tx.unsafe("set local role play_support_writer");
      const [late] = await tx`select arcade_play_api.play_support_finish_ack(${inflight.id},
        ${inflight.generation}::bigint, ${attempt.id}, 'CONFIRMED') as state`;
      assert.equal(late.state, "CONFIRMED");
      const [first] = receipts;
      const [deniedAck] = await tx`select arcade_play_api.play_support_begin_ack(${first.id}, ${first.generation}::bigint) as id`;
      assert.equal(deniedAck.id, null);
      const [replay] = await tx`select * from arcade_play_api.play_support_apply_purchase(
        ${pkg}, ${first.hash}, ${first.generation}::bigint, ${binding}, ${skus[0]}, 'PURCHASED', true,
        'deletion-order-0', clock_timestamp(), false)`;
      assert.equal(replay.outcome, "ACCOUNT_INACTIVE");
      await tx.unsafe("reset role");
      assert.equal((await tx`select 1 from private.play_support_entitlements where user_id = ${user}`).length, 0);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

async function assertPlaySupportEnvelopeUpgrade(sql) {
  const rollback = new Error("rollback Play envelope upgrade fixture");
  try {
    await sql.begin(async tx => {
      const user = "00000000-0000-4000-8000-000000000001";
      const binding = "e".repeat(32);
      const pkg = "pl.kcswh.arcadepoker.stage";
      const hash = Buffer.alloc(32, 31);
      const env = (version, seed) => ({
        version,
        nonce: Buffer.alloc(12, seed),
        ciphertext: Buffer.alloc(16 + version, seed + 1),
        tag: Buffer.alloc(16, seed + 2)
      });
      const v1 = env(1, 10);
      const v2 = env(2, 20);
      const v2Same = env(2, 30);
      const v1Lower = env(1, 40);
      const v3OtherPkg = env(3, 50);

      await tx`insert into private.play_support_bindings values (${binding}, 'stage', ${user}::uuid)`;
      await tx.unsafe("set local role play_support_writer");
      const enqueue = async (targetPkg, e) => (await tx`select arcade_play_api.play_support_enqueue_inbox(
        ${targetPkg}, ${hash}, ${e.version}::integer, ${e.nonce}, ${e.ciphertext}, ${e.tag}, null, null) as ok`)[0].ok;
      assert.equal(await enqueue(pkg, v1), true);
      const [claimed] = await tx`select * from arcade_play_api.play_support_claim_inbox(${pkg}, ${hash})`;
      const [receipt] = await tx`select * from arcade_play_api.play_support_apply_purchase(
        ${pkg}, ${hash}, ${claimed.generation}::bigint, ${binding}, 'supporter_bronze',
        'PURCHASED', true, 'envelope-upgrade-order', clock_timestamp(), true)`;
      assert.equal(receipt.outcome, "GRANTED");

      await tx.unsafe("reset role");
      const snapshot = async () => {
        const [inbox] = await tx`select package_name, token_key_version, token_nonce, token_ciphertext, token_tag,
          generation, lease_until from private.play_support_inbox where token_hash = ${hash}`;
        const [rcpt] = await tx`select id, binding_id, sku, provider_state, fulfilment, ack_state, order_id
          from private.play_support_receipts where id = ${receipt.receipt_id}`;
        const [bind] = await tx`select id, environment, user_id from private.play_support_bindings where id = ${binding}`;
        return { inbox: { ...inbox }, rcpt: { ...rcpt }, bind: { ...bind } };
      };
      const before = await snapshot();
      assert.ok(before.inbox.lease_until);

      const assertEnvelope = (actual, expected) => {
        assert.equal(actual.token_key_version, expected.version);
        assert.deepEqual(actual.token_nonce, expected.nonce);
        assert.deepEqual(actual.token_ciphertext, expected.ciphertext);
        assert.deepEqual(actual.token_tag, expected.tag);
      };

      for (const [targetPkg, candidate, expectedOk, expectedEnv] of [
        [pkg, v2, true, v2],
        [pkg, v2Same, true, v2],
        [pkg, v1Lower, true, v2],
        ["pl.kcswh.arcadepoker", v3OtherPkg, false, v2]
      ]) {
        await tx.unsafe("set local role play_support_writer");
        assert.equal(await enqueue(targetPkg, candidate), expectedOk);
        await tx.unsafe("reset role");
        const after = await snapshot();
        assertEnvelope(after.inbox, expectedEnv);
        assert.equal(after.inbox.package_name, pkg);
        assert.equal(after.inbox.generation, before.inbox.generation);
        assert.equal(after.inbox.lease_until.valueOf(), before.inbox.lease_until.valueOf());
        assert.deepEqual(after.rcpt, before.rcpt);
        assert.deepEqual(after.bind, before.bind);
      }
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

const assertPokerBotQuarantineSchema = async (sql) => {
  const requiredColumns = await sql`
    select table_name, column_name, is_nullable, column_default
    from information_schema.columns
    where table_schema = 'public'
      and ((table_name = 'chips_accounts' and column_name in ('poker_auto_class', 'poker_access_override', 'poker_access_revision', 'poker_auto_slow_at', 'poker_access_updated_at', 'poker_access_updated_by'))
        or (table_name = 'poker_tables' and column_name = 'is_slow_only'))
    order by table_name, column_name;
  `;
  const columnKeys = new Set(requiredColumns.map((row) => `${row.table_name}.${row.column_name}`));
  for (const key of [
    "chips_accounts.poker_auto_class",
    "chips_accounts.poker_access_override",
    "chips_accounts.poker_access_revision",
    "chips_accounts.poker_auto_slow_at",
    "chips_accounts.poker_access_updated_at",
    "chips_accounts.poker_access_updated_by",
    "poker_tables.is_slow_only",
  ]) {
    assert.equal(columnKeys.has(key), true, `missing #1018 column ${key}`);
  }
  assert.equal(requiredColumns.find((row) => row.table_name === "chips_accounts" && row.column_name === "poker_auto_class")?.is_nullable, "NO");
  assert.equal(requiredColumns.find((row) => row.table_name === "chips_accounts" && row.column_name === "poker_access_override")?.is_nullable, "NO");
  assert.equal(requiredColumns.find((row) => row.table_name === "poker_tables" && row.column_name === "is_slow_only")?.is_nullable, "NO");

  const overrideConstraintRows = await sql`
    select pg_get_constraintdef(oid) as definition
    from pg_constraint
    where conrelid = 'public.chips_accounts'::regclass
      and conname = 'chips_accounts_poker_access_override_chk';
  `;
  assert.equal(overrideConstraintRows.length, 1, "#1018 access override CHECK must exist");
  assert.match(overrideConstraintRows[0].definition, /FORCE_RESTRICTED/i, "manual RESTRICTED override must be migration-backed");

  const indexRows = await sql`
    select indexname, indexdef
    from pg_indexes
    where schemaname = 'public'
      and indexname in ('poker_seats_user_id_active_human_idx', 'poker_tables_created_by_pending_standard_idx', 'chips_transactions_poker_pool_refill_lookup_idx');
  `;
  const indexByName = new Map(indexRows.map((row) => [row.indexname, row.indexdef]));
  assert.match(indexByName.get("poker_seats_user_id_active_human_idx") || "", /\(user_id, table_id\)/i);
  assert.match(indexByName.get("poker_tables_created_by_pending_standard_idx") || "", /\(created_by, id\)/i);
  assert.match(indexByName.get("chips_transactions_poker_pool_refill_lookup_idx") || "", /metadata/i);
  assert.equal((await sql`select to_regclass('public.chips_transactions_poker_pool_bucket_uidx') as old;`)[0].old, null);
  assert.doesNotMatch(indexByName.get("chips_transactions_poker_pool_refill_lookup_idx"), /CREATE UNIQUE INDEX/i);
  const tableIdIndexRows = await sql`
    select indexname, indexdef
    from pg_indexes
    where schemaname = 'public' and indexname = 'chips_transactions_poker_table_id_idx';
  `;
  assert.match(tableIdIndexRows?.[0]?.indexdef || "", /metadata.*tableId/i);

  const policyRows = await sql`
    select id, slow_threshold_ch, slow_hysteresis_bps, slow_recovery_threshold_ch, revision from public.poker_access_policy where id = 1;
  `;
  assert.equal(policyRows.length, 1);
  assert.equal(Number(policyRows[0].slow_threshold_ch), 1_000_000_000);
  assert.equal(Number(policyRows[0].slow_hysteresis_bps), 500);
  assert.equal(Number(policyRows[0].slow_recovery_threshold_ch), 950_000_000);
  assert.equal(Number(policyRows[0].revision), 2);
  const tierRows = await sql`
    select buy_in, enabled, normal_refill_threshold_ch, normal_refill_amount_ch,
           slow_refill_threshold_ch, slow_refill_amount_ch, revision
    from public.poker_bot_tier_policy
    where buy_in in (100, 500)
    order by buy_in;
  `;
  assert.deepEqual(tierRows.map((row) => Number(row.buy_in)), [100, 500]);
  assert.equal(tierRows.every((row) => row.enabled === false && Number(row.revision) === 1), true);
  assert.equal(tierRows.every((row) => [row.normal_refill_threshold_ch, row.normal_refill_amount_ch, row.slow_refill_threshold_ch, row.slow_refill_amount_ch].every((value) => Number(value) > 0)), true);

  const accountRows = await sql`
    select system_key, balance
    from public.chips_accounts
    where account_type = 'SYSTEM'
      and system_key in ('POKER_BOT_BANKROLL_100', 'POKER_BOT_BANKROLL', 'POKER_BOT_SLOW_BANKROLL_100', 'POKER_BOT_SLOW_BANKROLL_500')
    order by system_key;
  `;
  const accountsByKey = new Map(accountRows.map((row) => [row.system_key, row]));
  for (const key of ["POKER_BOT_BANKROLL_100", "POKER_BOT_BANKROLL", "POKER_BOT_SLOW_BANKROLL_100", "POKER_BOT_SLOW_BANKROLL_500"]) {
    assert.equal(accountsByKey.has(key), true, `missing exact bot pool ${key}`);
  }
  assert.equal(Number(accountsByKey.get("POKER_BOT_BANKROLL").balance) >= 0, true);

  const rlsRows = await sql`
    select relname, relrowsecurity
    from pg_class
    where relnamespace = 'public'::regnamespace
      and relname in ('poker_access_policy', 'poker_bot_tier_policy', 'poker_bot_refill_control')
    order by relname;
  `;
  assert.deepEqual(rlsRows.map((row) => [row.relname, row.relrowsecurity]), [
    ["poker_access_policy", true],
    ["poker_bot_refill_control", true],
    ["poker_bot_tier_policy", true],
  ]);

  const refillControl = await sql`
    select id, enabled, expected_system_identifier
    from public.poker_bot_refill_control;
  `;
  assert.deepEqual(refillControl.map((row) => [Number(row.id), row.enabled, row.expected_system_identifier]), [
    [1, false, "7656985631720456337"],
  ], "Stage demand refill control remains the singleton kill switch bound to canonical Stage identity");
  const refillFunctions = await sql`
    select
      to_regprocedure('public.poker_bot_pool_refill_demand(bigint,text,text,bigint)')::text as demand_function,
      to_regprocedure('public.poker_bot_pool_refill_hourly()')::text as hourly_function;
  `;
  assert.equal(refillFunctions[0].demand_function, "poker_bot_pool_refill_demand(bigint,text,text,bigint)");
  assert.equal(refillFunctions[0].hourly_function, null, "temporary hourly wrapper must be absent from final Stage schema");
  const demandFunction = await sql`
    select p.prosecdef, p.proconfig
    from pg_proc p
    where p.oid = 'public.poker_bot_pool_refill_demand(bigint,text,text,bigint)'::regprocedure;
  `;
  assert.equal(demandFunction.length, 1);
  assert.equal(demandFunction[0].prosecdef, false, "demand refill function must be SECURITY INVOKER");
  assert.deepEqual(demandFunction[0].proconfig, ["search_path=\"\"", "lock_timeout=5s", "statement_timeout=10s"]);
  for (const role of ["anon", "authenticated", "service_role"]) {
    const acl = await sql.unsafe("select has_function_privilege($1, 'public.poker_bot_pool_refill_demand(bigint,text,text,bigint)', 'EXECUTE') as allowed;", [role]);
    assert.equal(acl[0].allowed, false, `${role} must not execute the demand refill function`);
    const tableAcl = await sql.unsafe("select has_table_privilege($1, 'public.poker_bot_refill_control', 'SELECT,INSERT,UPDATE,DELETE') as allowed;", [role]);
    assert.equal(tableAcl[0].allowed, false, `${role} must not access the refill control table`);
  }
  const publicAcl = await sql`
    select exists (
      select 1
      from pg_proc p
      cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) privilege
      where p.oid = 'public.poker_bot_pool_refill_demand(bigint,text,text,bigint)'::regprocedure
        and privilege.grantee = 0
        and privilege.privilege_type = 'EXECUTE'
    ) as allowed;
  `;
  assert.equal(publicAcl[0].allowed, false, "PUBLIC must not execute the demand refill function");
  const cronObjects = await sql`
    select
      exists (select 1 from pg_extension where extname = 'pg_cron') as cron_extension,
      to_regclass('cron.job') is not null as cron_job_table,
      (select count(*)::int from public.chips_transactions where metadata ->> 'purpose' = 'poker_pool_refill') as refill_mints;
  `;
  assert.deepEqual(cronObjects.map((row) => [row.cron_extension, row.cron_job_table, Number(row.refill_mints)]), [[false, false, 0]],
    "final migration chain must not install pg_cron/job or mint during migration");
};

const runProductionEquivalentFixture = async (sql) => {
  const productionBaselineFiles = migrationFiles
    .slice(0, 54)
    .filter((file) => file !== seedMigration && file !== botBankrollMigration);
  const productionMigrationDir = path.join(process.cwd(), "supabase", "production-migrations");
  const e1File = "20260914090000_chips_ledger_production_retention_contract.sql";
  const e2File = "20260914091000_chips_ledger_production_table_fence_activation.sql";
  const p1File = "20260929201500_poker_bot_quarantine_production_contract.sql";
  const p2File = "20260930211624_poker_bot_pool_refill_hourly.sql";
  const canonicalProductionSystemIdentifier = "7575202818581710058";

  await dropAndRecreateSchema(sql);
  await runMigrations(sql, productionBaselineFiles);
  const identityRows = await sql.unsafe("select system_identifier::text from pg_catalog.pg_control_system();");
  const fixtureSystemIdentifier = identityRows[0]?.system_identifier;
  assert.match(fixtureSystemIdentifier || "", /^[0-9]+$/, "fixture database identity must be readable");

  // The disposable fixture substitutes only the local system identifier. It
  // never changes the checked-in Production identity or applies anything to a
  // remote database.
  const fixtureSql = (file) => fs
    .readFileSync(path.join(productionMigrationDir, file), "utf8")
    .replaceAll(canonicalProductionSystemIdentifier, fixtureSystemIdentifier);
  await sql.unsafe("set chips.production_project_ref = 'otbqfijerkieoxwpxjnm';");
  await sql.unsafe(fixtureSql(e1File));

  const contractRows = await sql.unsafe(`
    select
      (select enabled from public.chips_production_retention_control where control_id is true) as retention_enabled,
      (select max_transactions from public.chips_production_retention_control where control_id is true) as max_transactions,
      (select enforcement_active from public.chips_table_fence_control where control_id is true) as fence_active,
      (select column_name from information_schema.columns where table_schema = 'public' and table_name = 'poker_tables' and column_name = 'bot_only_retention_complete_at') as lifecycle_column;
  `);
  assert.equal(contractRows[0].retention_enabled, false, "Production E1 automation must be OFF");
  assert.equal(Number(contractRows[0].max_transactions), 2, "Production E1 cap must remain 2");
  assert.equal(contractRows[0].fence_active, false, "Production E1 TABLE fence must remain OFF");
  assert.equal(contractRows[0].lifecycle_column, "bot_only_retention_complete_at");
  const policyRows = await sql.unsafe(`
    select policy_id from public.chips_production_bot_only_retention_policy
    union all select policy_id from public.chips_production_closed_human_table_retention_policy
    union all select policy_id from public.chips_production_escrow_account_retention_policy
    order by policy_id;
  `);
  assert.deepEqual(policyRows.map((row) => row.policy_id), [
    "production-ledger-bot-only-retention-7d-v1",
    "production-ledger-closed-human-table-retention-30d-v1",
    "production-ledger-escrow-account-retention-v1",
  ]);
  const automaticStateRows = await sql.unsafe(`select
    public.chips_production_bot_only_retention_automatic_active() as bot_automatic,
    public.chips_production_closed_human_retention_automatic_active() as human_automatic;`);
  assert.equal(automaticStateRows[0].bot_automatic, false, "Production bot automatic path must remain dark in E1");
  assert.equal(automaticStateRows[0].human_automatic, false, "Production closed-human automatic path must remain dark in E1");

  await sql.unsafe("set chips.production_fence_confirmation = ''; set chips.production_runtime_evidence_sha256 = '';");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(e2File)),
    (error) => error?.code === "P8916",
    "E2 must reject activation without exact runtime evidence",
  );
  await sql.unsafe("rollback;");
  const evidenceSha = "a".repeat(64);
  await sql.unsafe(`set chips.production_fence_confirmation = 'ACTIVATE TABLE FENCE otbqfijerkieoxwpxjnm ${evidenceSha}';`);
  await sql.unsafe(`set chips.production_runtime_evidence_sha256 = '${evidenceSha}';`);
  await sql.unsafe(fixtureSql(e2File));
  const activatedRows = await sql.unsafe(`
    select
      public.chips_table_fence_is_active() as fence_active,
      (select bot_only_proof_eligible from public.poker_tables limit 1) as existing_eligibility,
      (select column_default from information_schema.columns where table_schema = 'public' and table_name = 'poker_tables' and column_name = 'bot_only_proof_eligible') as eligibility_default,
      (select enabled from public.chips_production_retention_control where control_id is true) as retention_enabled,
      (select max_transactions from public.chips_production_retention_control where control_id is true) as max_transactions;
  `);
  assert.equal(activatedRows[0].fence_active, true, "valid disposable E2 evidence must activate the fixture fence");
  assert.equal(activatedRows[0].existing_eligibility, null, "empty fixture must not backfill historical eligibility");
  assert.match(activatedRows[0].eligibility_default || "", /true/i, "E2 must make future bot eligibility default true");
  assert.equal(activatedRows[0].retention_enabled, false, "E2 must not activate cleanup");
  assert.equal(Number(activatedRows[0].max_transactions), 2, "E2 must preserve the cap2 pre-activation contract");
  // Exercise the deployed catalog, whose prosrc differs from authored E1 SQL.
  await sql.unsafe(fs.readFileSync(path.join(process.cwd(), "tests/fixtures/chips-production-pre-e3-catalog.sql"), "utf8")
    .replaceAll(canonicalProductionSystemIdentifier, fixtureSystemIdentifier));
  await assertProductionRetentionSafetyContracts(sql);
  await assertProductionClosedHumanAutomaticP9273RegistryBinding(sql);
  await assertProductionQuarantineContract(sql, {
    productionMigrationDir,
    p1File,
    fixtureSql,
    canonicalProductionSystemIdentifier,
    fixtureSystemIdentifier,
  });

  // The P1 contract fixture removes its temporary history schema on cleanup.
  // Recreate only the applied P1 marker so the independent P2 prerequisite is
  // exercised without weakening the Production migration's version checks.
  await sql.unsafe(`
    create schema supabase_migrations;
    create table supabase_migrations.schema_migrations (
      version text primary key,
      inserted_at timestamptz not null default now()
    );
    insert into supabase_migrations.schema_migrations (version) values ('20260929201500');
  `);

  const productionMintsBeforeHourly = Number((await sql.unsafe("select count(*) as c from public.chips_transactions where metadata ->> 'purpose' = 'poker_pool_refill';"))[0].c);
  const productionEntriesBeforeHourly = Number((await sql.unsafe("select count(*) as c from public.chips_entries;"))[0].c);
  await sql.unsafe(fixtureSql(p2File));
  const hourlyControl = await sql.unsafe("select id, enabled, expected_system_identifier from public.poker_bot_refill_control;");
  assert.deepEqual(hourlyControl.map((row) => [Number(row.id), row.enabled, row.expected_system_identifier]), [
    [1, false, fixtureSystemIdentifier],
  ], "Production equivalent is dark and bound to the local fixture identity substitution");
  const hourlyFunction = await sql.unsafe(`
    select p.prosecdef,
      has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
      has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
      has_function_privilege('service_role', p.oid, 'EXECUTE') as service_execute
    from pg_proc p where p.oid = 'public.poker_bot_pool_refill_hourly()'::regprocedure;
  `);
  assert.deepEqual(hourlyFunction.map((row) => [row.prosecdef, row.anon_execute, row.authenticated_execute, row.service_execute]), [[false, false, false, false]]);
  const productionDarkState = await sql.unsafe(`
    select exists (select 1 from pg_extension where extname = 'pg_cron') as cron_extension,
      pg_catalog.to_regclass('cron.job') is not null as cron_job_table,
      (select count(*)::int from public.chips_transactions where metadata ->> 'purpose' = 'poker_pool_refill') as refill_mints,
      (select count(*)::int from public.chips_entries) as entry_count,
      exists (select 1 from supabase_migrations.schema_migrations where version = '20260930211624') as p2_recorded;
  `);
  assert.deepEqual(productionDarkState.map((row) => [row.cron_extension, row.cron_job_table, Number(row.refill_mints), Number(row.entry_count), row.p2_recorded]), [
    [false, false, productionMintsBeforeHourly, productionEntriesBeforeHourly, true],
  ], "Production equivalent creates no scheduler or ledger mutation and records only its own migration version");
  await assertProductionE3Activation(sql, fixtureSql);
};

// All mutations below target the disposable baseline fixture only.
async function assertProductionE3Activation(sql, fixtureSql) {
  const rejectSql = (tx, query, values, pattern) => assert.rejects(() => tx.savepoint(sp => sp.unsafe(query, values)), pattern);
  const file = "20260914092000_chips_ledger_production_retention_activation.sql";
  const e3 = fixtureSql(file);
  const before = JSON.parse(e3.match(/\$before\$(.*?)\$before\$/s)[1]);
  assert.equal(Object.keys(before).length, 18, "Keep all required pre-E3 routines");
  for (const [signature, expected] of Object.entries(before)) {
    const [row] = await sql.unsafe(`select encode(extensions.digest(convert_to(replace(prosrc,$2,'<production-system-identifier>'),'UTF8'),'sha256'),'hex') as hash from pg_catalog.pg_proc where oid=to_regprocedure($1)`, [signature, (await sql.unsafe("select system_identifier::text from pg_control_system()"))[0].system_identifier]);
    assert.equal(row?.hash, expected, `Deployed catalog fingerprint: ${signature}`);
  }
  // Exact production pins seed a disposable receipt fixture, never a remote DB.
  const pins = JSON.parse(e3.match(/\$pins\$(.*?)\$pins\$/s)[1]);
  assert.deepEqual(pins.map(b => b.compressed_sha256), [
    "5e4ce1100e82555135bd761951beaaa83095a13d966306c003b7f474bf55f367",
    "bec1c7db4fd65a3af000ee943c71cc100208af4a7f7cd1ab15706f9826d06ce1",
    "28a2a4332723d3e60a7dfd04ab48f73132091782109780cb21c1696be39f947e",
  ]);
  await sql.unsafe("insert into supabase_migrations.schema_migrations(version) values('20260914090000'),('20260914091000') on conflict do nothing;");
  const catalogGuard = e3.match(/do \$catalog\$.*?\$catalog\$;/s)[0];
  await sql.unsafe(catalogGuard);
  // Even harmless raw-source drift must fail; no normalization fallback.
  await sql.begin(async tx => {
    const [routine] = await tx.unsafe("select pg_get_functiondef('public.chips_assert_production_retention_control(text,bigint,boolean)'::regprocedure) as definition");
    await tx.unsafe(routine.definition.replace("begin", "begin /* catalog drift */"));
    await rejectSql(tx, catalogGuard, [], /E3 contract fingerprint mismatch/);
    await tx.unsafe(routine.definition);
    await tx.unsafe(catalogGuard);
  });
  await sql.unsafe("set chips.production_activation_confirmation=''; set chips.production_preflight_sha256=''; set chips.production_preflight_at='';");
  await assert.rejects(() => sql.unsafe(e3), /attestation/);
  await sql.unsafe("rollback;");
  assert.equal((await sql.unsafe("select enabled from public.chips_production_retention_control"))[0].enabled, false);
  assert.equal((await sql.unsafe("select to_regprocedure('public.chips_assert_production_retention_control(text,bigint,boolean,boolean)') as f"))[0].f, null, "Rejected E3 must rollback all routine changes");
  await sql.unsafe("set session_replication_role='replica';");
  for (const b of pins) {
    const row = { ...b, ...(b.batch_id===3?{bot_only_newest_created_at:"2026-09-14"}:{}), committed_at: b.archive_proof_verified_at, raw_bytes: 200, compressed_bytes: 200,
      credits: 200, debits: 200, net_amount: 0, tx_types: { TABLE_BUY_IN: 1, TABLE_CASH_OUT: 1 },
      cursor_end_created_at: "2026-07-01", cursor_end_id: "00000000-0000-4000-8000-000000000999", first_created_at: "2026-06-01", last_created_at: "2026-07-01" };
    await sql.unsafe(`insert into public.chips_ledger_archive_batches (${Object.keys(row).join(",")}) overriding system value values (${Object.keys(row).map((key, i) => "$"+(i+1)+(/_at$|^cutoff$/.test(key)?"::timestamptz":"")).join(",")})`, Object.entries(row).map(([key,x]) => x && /_at$|^cutoff$/.test(key) ? sql.typed(x,25) : x));
  }
  const tableId="7f3d73e4-36c5-4b66-afe6-d1d41bea13e2";
  await sql.unsafe("insert into public.poker_tables(id,status,has_human_participant,human_retention_complete_at) values($1,'CLOSED',true,'2026-10-14T20:39:44.985066Z')",[tableId]);
  await sql.unsafe("insert into public.poker_state(table_id,state) values($1,'{\"phase\":\"HAND_DONE\",\"handId\":\"\"}'::jsonb)",[tableId]);
  await sql.unsafe("insert into public.chips_accounts(account_type,system_key,status,balance,next_entry_seq) values('ESCROW',$1,'active',0,3)",["POKER_TABLE:"+tableId]);
  for (const [batchId, ids] of [[2,["26899ac1-d3c2-4382-8954-06d98823278a","5815f81f-870a-4c3c-9879-ddeef0db4b1e"]],[4,["8948e05e-ca00-4fc4-97ec-baff3ce710a1","f9529116-fc6f-419c-a563-90487d6845ef"]]]) {
    for (const id of ids) await sql.unsafe("insert into public.chips_transaction_idempotency(idempotency_key,transaction_id,payload_hash,tx_type,user_id,transaction_created_at,archive_batch_id,table_id,key_format_version,key_format) values($1,$2,$3,'TABLE_BUY_IN',$4,'2026-07-01',$5,$6,1,'fixture')",["e3:"+id,id,"a".repeat(64),primaryUserId,batchId,batchId===4?tableId:"3cf6fd0f-181a-4e5a-9e63-78ba98e436a8"]);
  }
  await sql.unsafe("update public.chips_production_retention_control set existing_30d_canary_batch_id=2;");
  await sql.unsafe("update public.chips_production_bot_only_retention_policy set canary_batch_id=3,canary_confirmation='GO 3';");
  await sql.unsafe("update public.chips_production_closed_human_table_retention_policy set canary_batch_id=4,canary_confirmation='GO 4';");
  await sql.unsafe("update public.chips_production_escrow_account_retention_policy set canary_batch_id=3,canary_account_ids_sha256='c342d5eb1395883fa642c17839a5a251438e59355ee9cba4c7f1fc6dffc0112f',canary_confirmation='GO 3';");
  await sql.unsafe("set session_replication_role='origin';");
  const sha="a".repeat(64);
  await sql.unsafe(`set chips.production_preflight_sha256='${sha}'; set chips.production_activation_confirmation='ACTIVATE PRODUCTION RETENTION otbqfijerkieoxwpxjnm ${sha}';`);
  await sql.unsafe("select set_config('chips.production_preflight_at',(clock_timestamp()-interval '16 minutes')::text,false)");
  await assert.rejects(() => sql.unsafe(e3), /attestation/);
  await sql.unsafe("rollback;");
  await sql.unsafe("select set_config('chips.production_preflight_at',clock_timestamp()::text,false)");
  // Receipt drift must rollback routine installation and control activation.
  await sql.unsafe("set session_replication_role='replica'; update public.chips_ledger_archive_batches set destructive_go_at=null,destructive_go_batch_id=null where batch_id=4; set session_replication_role='origin';");
  await assert.rejects(() => sql.unsafe(e3), /evidence drift|timestamp drift/);
  await sql.unsafe("rollback;");
  await sql.unsafe("set session_replication_role='replica'; update public.chips_ledger_archive_batches set destructive_go_at='2026-10-14T19:39:17.466354Z',destructive_go_batch_id=4 where batch_id=4; set session_replication_role='origin';");
  for (const [change,restore] of [
    ["update public.chips_ledger_archive_batches set archived_entry_ids_sha256=repeat('0',64),pruned_entry_ids_sha256=repeat('0',64) where batch_id=4", "update public.chips_ledger_archive_batches set archived_entry_ids_sha256='05ae84b7b64161c146501c8c114e6637cd65c6eef7c1373905ed92e87e241eda',pruned_entry_ids_sha256='05ae84b7b64161c146501c8c114e6637cd65c6eef7c1373905ed92e87e241eda' where batch_id=4"],
    ["update public.chips_ledger_archive_batches set cutoff='2026-09-13' where batch_id=4", "update public.chips_ledger_archive_batches set cutoff='2026-09-14T18:39:21.779Z' where batch_id=4"],
    ["update public.chips_ledger_archive_batches set account_retirement_recovery_object_sha256=repeat('0',64),account_retirement_recovery_object_path='account-recovery/v1/sha256/'||repeat('0',64)||'.json.gz' where batch_id=3", "update public.chips_ledger_archive_batches set account_retirement_recovery_object_sha256='ae887c5e1b3d9441089d53604a7fb49a9fdb33ec9f3a264051db0acff3b6dc87',account_retirement_recovery_object_path='account-recovery/v1/sha256/ae887c5e1b3d9441089d53604a7fb49a9fdb33ec9f3a264051db0acff3b6dc87.json.gz' where batch_id=3"],
    ["update public.poker_tables set human_retention_complete_at=null where id='7f3d73e4-36c5-4b66-afe6-d1d41bea13e2'", "update public.poker_tables set human_retention_complete_at='2026-10-14T20:39:44.985066Z' where id='7f3d73e4-36c5-4b66-afe6-d1d41bea13e2'"],
  ]) {
    await sql.unsafe("set session_replication_role='replica'; "+change+"; set session_replication_role='origin';");
    await assert.rejects(()=>sql.unsafe(e3),/E3 canary|E3 human/);
    await sql.unsafe("rollback");
    assert.equal((await sql.unsafe("select enabled from public.chips_production_retention_control"))[0].enabled,false);
    await sql.unsafe("set session_replication_role='replica'; "+restore+"; set session_replication_role='origin';");
  }
  const accountingBefore=await sql.unsafe("select id,balance::text,next_entry_seq::text from public.chips_accounts order by id");
  await assertProductionE3NonSuperuserDelegation(sql, e3, fixtureSql("20261016120000_chips_ledger_production_human_lifecycle_receipts.sql"));
  assert.deepEqual(Array.from(await sql.unsafe("select enabled,max_transactions from public.chips_production_retention_control")), [{enabled:true,max_transactions:5000}]);
  assert.deepEqual(await sql.unsafe("select id,balance::text,next_entry_seq::text from public.chips_accounts order by id"),accountingBefore);
  await sql.begin(async tx => {
    await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('chips-ledger-production-automation-v1:otbqfijerkieoxwpxjnm',0))");
    for (const n of [2,5000]) {
      const x=await tx.unsafe("select public.chips_assert_production_retention_control('production-ledger-auto-retention-30d-v1',$1,false,true) as r",[n]);
      assert.equal(x[0].r.max_transactions,5000);
    }
    for (const [n,auto] of [[3,false],[5000,false],[5001,true]]) {
      await rejectSql(tx,"select public.chips_assert_production_retention_control('production-ledger-auto-retention-30d-v1',$1,false,$2)",[n,auto], /cap/);
    }
    assert.equal((await tx.unsafe("select public.chips_assert_production_retention_control('production-ledger-auto-retention-30d-v1',2,false) as r"))[0].r.max_transactions,2);
    await rejectSql(tx,"select public.chips_assert_archive_prune_target('otbqfijerkieoxwpxjnm',3)", [], /2/);
    await rejectSql(tx,"select public.chips_assert_production_retention_control(null,3,false,true)", [], /context/);
    await tx.unsafe("set local chips.production_automatic='1'; set local role authenticated");
    await rejectSql(tx,"select public.chips_assert_production_retention_control('production-ledger-auto-retention-30d-v1',5000,false,true)", [], /permission/);
    await tx.unsafe("reset role");
  });
  // Exercise the real shared prune core above the manual cap, not just its
  // numeric guard. Exact whole-table SYSTEM/ESCROW history conserves balances.
  await sql.begin(async tx => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('chips-ledger-production-automation-v1:otbqfijerkieoxwpxjnm',0))");
    await tx.unsafe("set local session_replication_role='replica'");
    const table="00000000-0000-4000-8000-00000000ba01";
    const system="00000000-0000-4000-8000-00000000ba02";
    const escrow="00000000-0000-4000-8000-00000000ba03";
    const ids=["00000000-0000-4000-8000-00000000ba11","00000000-0000-4000-8000-00000000ba12","00000000-0000-4000-8000-00000000ba13"];
    await tx.unsafe("insert into public.poker_tables(id,status,has_human_participant,bot_only_proof_eligible) values($1,'CLOSED',false,false)",[table]);
    await tx.unsafe("insert into public.chips_accounts(id,account_type,system_key,status,balance,next_entry_seq) values($1,'SYSTEM','E3_AUTOMATIC_TEST','active',0,4),($2,'ESCROW',$3,'active',0,4)",[system,escrow,"POKER_TABLE:"+table]);
    const entries=[];
    for (let i=0;i<3;i++) {
      const amount=[100,-40,-60][i]; const type=i===0?"TABLE_BUY_IN":"TABLE_CASH_OUT";
      const at=`2026-08-0${i+1}T00:00:00Z`; const key=`poker:deferred-leave:v1:${table}:fixture${i}`;
      await tx.unsafe("insert into public.chips_transactions(id,reference,metadata,idempotency_key,payload_hash,tx_type,user_id,created_at) values($1,$2,$3::jsonb,$4,$5,$6,null,$7::timestamptz)",[ids[i],"table:"+table,JSON.stringify({tableId:table}),key,"a".repeat(64),type,at]);
      const rows=await tx.unsafe("insert into public.chips_entries(transaction_id,account_id,entry_seq,amount,metadata,created_at) values($1,$2,$3,$4,'{}',$6::timestamptz),($1,$5,$3,-$4,'{}',$6::timestamptz) returning id::text",[ids[i],escrow,i+1,amount,system,at]);
      entries.push(...rows.map(x=>x.id));
      await tx.unsafe("insert into public.chips_transaction_idempotency(idempotency_key,transaction_id,payload_hash,tx_type,user_id,transaction_created_at,table_id,key_format_version,key_format) values($1,$2,$3,$4,null,$5::timestamptz,$6,1,'fixture')",[key,ids[i],"a".repeat(64),type,at,table]);
    }
    const archivePath=`v1/sha256/${"9".repeat(64)}.jsonl.gz`;
    await tx.unsafe(`insert into public.chips_ledger_archive_batches(batch_id,object_path,project_ref,format_version,source_policy_id,cutoff,cursor_end_created_at,cursor_end_id,first_created_at,last_created_at,transaction_count,entry_count,tx_types,raw_bytes,compressed_bytes,raw_sha256,compressed_sha256,credits,debits,net_amount,status,committed_at,archive_proof_verified_at,archived_transaction_ids_sha256,archived_entry_ids_sha256)
      overriding system value values(9000,$1,'otbqfijerkieoxwpxjnm',1,'production-ledger-auto-retention-30d-v1','2026-09-14','2026-08-03',$2,'2026-08-01','2026-08-03',3,6,'{"TABLE_BUY_IN":1,"TABLE_CASH_OUT":2}',1,1,$3,$4,200,200,0,'committed',now(),now(),public.chips_archive_uuid_ids_sha256($5::uuid[]),public.chips_archive_bigint_ids_sha256($6::bigint[]))`,[archivePath,ids[2],"8".repeat(64),"9".repeat(64),ids,entries]);
    await tx.unsafe("set local session_replication_role='origin'");
    const before=await tx.unsafe("select id,balance::text,next_entry_seq::text from public.chips_accounts order by id");
    await rejectSql(tx,"select public.chips_prune_committed_archive_batch($1,$2::uuid[],$3::bigint[],false)",[archivePath,ids,entries],/cap/);
    const dry=await tx.unsafe("select public.chips_prune_committed_archive_batch($1,$2::uuid[],$3::bigint[],false,true) as r",[archivePath,ids,entries]);
    assert.equal(dry[0].r.state,"ready");
    const result=await tx.unsafe("select public.chips_auto_prune_production_existing_30d_archive_batch($1,$2::uuid[],$3::bigint[]) as r",[archivePath,ids,entries]);
    assert.equal(result[0].r.state,"pruned");
    assert.equal(result[0].r.transactions,3); assert.equal(result[0].r.entries,6);
    assert.deepEqual(await tx.unsafe("select id,balance::text,next_entry_seq::text from public.chips_accounts order by id"),before);
    assert.equal((await tx.unsafe("select count(*)::int as n from public.chips_transaction_idempotency where archive_batch_id=9000"))[0].n,3);
    const replay=await tx.unsafe("select public.chips_auto_prune_production_existing_30d_archive_batch($1,$2::uuid[],$3::bigint[]) as r",[archivePath,ids,entries]);
    assert.equal(replay[0].r.state,"already_pruned");
  });
  await sql.unsafe("select public.chips_set_production_retention_enabled(false,2,'DISABLE PRODUCTION RETENTION')");
  await sql.unsafe(e3);
  assert.equal((await sql.unsafe("select enabled from public.chips_production_retention_control"))[0].enabled,false,"E3 replay must not reactivate");
}

// #1157: Shared dry-run helper for p_execute NULL regression tests.
// Rolled back; old batch 9000 + old poker_request, control enabled;
// expects expire.state "eligible", run.state "diagnosed", snapshot unchanged.
async function assertNullExecuteIsDryRun(sql, label, prepare = null) {
  const nullRollback = new Error(`${label} null execute fixture rollback`);
  await assert.rejects(() => sql.begin(async (tx) => {
    if (prepare) await prepare(tx);
    await tx.unsafe("set local session_replication_role = 'replica';");
    await tx.unsafe("update public.chips_ledger_archive_batches set first_created_at = now() - interval '14 months', last_created_at = now() - interval '13 months' where batch_id = 9000;");
    const [table] = await tx.unsafe("select id from public.poker_tables limit 1;");
    assert.ok(table, "fixture needs a poker table");
    await tx.unsafe(`insert into public.poker_requests (table_id, user_id, request_id, kind, result_json, created_at)
      values ($1::uuid, gen_random_uuid(), 'r-null-execute-old', 'JOIN', '{"ok":true}'::jsonb, now() - interval '13 months');`, [table.id]);
    await tx.unsafe("set local session_replication_role = 'origin';");
    await tx.unsafe("update public.chips_settled_retention_control set enabled = true, activated_at = now() where control_id;");
    const snapshot = async () => (await tx.unsafe(`select
        (select objects_expired_at is null from public.chips_ledger_archive_batches where batch_id = 9000) as batch_live,
        (select count(*)::int from public.chips_transaction_idempotency where archive_batch_id = 9000) as registry,
        (select count(*)::int from public.poker_requests where request_id = 'r-null-execute-old') as old_request;`))[0];
    const before = await snapshot();
    assert.deepEqual(before, { batch_live: true, registry: 3, old_request: 1 });
    const [result] = await tx.unsafe(`select public.chips_expire_archive_batch('otbqfijerkieoxwpxjnm', 9000, null, null, null) as expire,
      public.chips_settled_retention_12m_run(5000, null, null) as run;`);
    assert.equal(result.expire.state, "eligible", "NULL execute on an eligible batch only reports it");
    assert.equal(result.run.state, "diagnosed", "NULL execute only counts table rows");
    assert.ok(Number(result.run.poker_requests) >= 1);
    assert.deepEqual(await snapshot(), before, "NULL execute mutates nothing");
    throw nullRollback;
  }), (error) => error === nullRollback);
}

// #1157: Stage functions NULL execute guard: p_execute NULL is a dry run,
// even with the control enabled and an eligible batch and request. Rolled back.
async function assertStageSettledRetentionNullExecute(sql) {
  const stripTx = (s) => s.replace(/^\s*begin;\s*$/m, "").replace(/^\s*commit;\s*$/m, "");
  const stage1 = stripTx(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261105160000_chips_settled_retention_12m.sql"), "utf8"));
  const stage2 = stripTx(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261111213000_chips_settled_retention_12m_null_execute_guard.sql"), "utf8"));
  await assertNullExecuteIsDryRun(sql, "stage", async (tx) => {
    await tx.unsafe(stage1);
    await tx.unsafe(stage2);
  });
}

// #1157 Production equivalent: exact confirmation, dark install, no deletion, no replay.
async function assertProductionSettledRetentionInstall(sql) {
  const [identity] = await sql.unsafe("select system_identifier::text from pg_catalog.pg_control_system();");
  const install = fs.readFileSync(path.join(process.cwd(), "supabase", "production-migrations", "20261105160500_chips_settled_retention_12m_production_contract.sql"), "utf8")
    .replaceAll("7575202818581710058", identity.system_identifier);
  await sql.unsafe("set chips.production_project_ref = 'otbqfijerkieoxwpxjnm';");
  await sql.unsafe("set chips.production_settled_retention_confirmation = '';");
  await assert.rejects(() => sql.unsafe(install), /exact owner confirmation/);
  await sql.unsafe("rollback;");
  await sql.unsafe("set chips.production_settled_retention_confirmation = 'INSTALL SETTLED RETENTION 12M otbqfijerkieoxwpxjnm';");
  await sql.unsafe(install);
  const [state] = await sql.unsafe(`select (select enabled from public.chips_settled_retention_control) as enabled,
      (select count(*)::int from public.chips_ledger_archive_batches where objects_expired_at is not null) as expired,
      (select count(*)::int from public.chips_transaction_idempotency where archive_batch_id = 9000) as registry,
      (select public.chips_expire_archive_batch('otbqfijerkieoxwpxjnm', 9000, null, false, null)->>'state') as batch_9000;`);
  assert.deepEqual([state.enabled, state.expired, state.registry, state.batch_9000], [false, 0, 3, "not_eligible"],
    "install is dark and a batch younger than 12 months is never eligible");
  await assert.rejects(() => sql.unsafe("select public.chips_expire_archive_batch('otbqfijerkieoxwpxjnm', 9000, now() - interval '1 day', false, null);"), /only on canonical Stage/);
  // #1157 T051 review: p_execute NULL is a dry run, even with the control
  // enabled and an eligible batch and request. Rolled back.
  await assertNullExecuteIsDryRun(sql, "production");
  await assert.rejects(() => sql.unsafe(install), /own migration absent/);
  await sql.unsafe("rollback;");
  await sql.unsafe("set chips.production_settled_retention_confirmation = '';");
}

// #1119: real Production-equivalent marker and the unchanged WS cleanup SQL.
// The orchestration/immutable Storage cases live in the existing automation suite.
async function assertProductionHumanCompletedCleanup(sql, observer) {
  const { persistHumanLifecycleReceipt, verifyAbsentHumanLifecycle } = await import("../../scripts/ops/chips-ledger-production-automation.mjs");
  const tableId = "7f3d73e4-36c5-4b66-afe6-d1d41bea13e2";
  const [{updated_at:originalAge}] = await sql.unsafe("select updated_at::text from public.poker_tables where id=$1",[tableId]);
  await observer.unsafe("update public.poker_tables set updated_at=now()-interval '8 days' where id=$1",[tableId]);
  const { createClosedTableCleanup } = await import("../../ws-server/poker/persistence/closed-table-cleanup.mjs");
  const rollback = new Error("human-completed-cleanup-fixture-rollback");
  try {
    await sql.begin(async tx => {
      const tableId = "7f3d73e4-36c5-4b66-afe6-d1d41bea13e2";
      const incomplete = "00000000-0000-4000-8000-00000000cb19";

      await tx.unsafe("insert into public.poker_tables(id,status,has_human_participant,updated_at) values($1,'CLOSED',true,now()-interval '8 days')",[incomplete]);
      await tx.unsafe("insert into public.poker_state(table_id,state) values($1,'{\"phase\":\"HAND_DONE\",\"handId\":\"\"}'::jsonb)",[incomplete]);
      await tx.unsafe("insert into public.chips_accounts(account_type,system_key,status,balance,next_entry_seq) values('ESCROW',$1,'active',0,1)",["POKER_TABLE:"+incomplete]);
      const accountingBefore=await tx.unsafe("select id,balance::text,next_entry_seq::text from public.chips_accounts order by id");
      const ledgerBefore=await tx.unsafe("select to_jsonb(t) data from public.chips_transactions t order by id");
      const entriesBefore=await tx.unsafe("select to_jsonb(e) data from public.chips_entries e order by id");
      const batchBefore=await tx.unsafe("select to_jsonb(b) as data from public.chips_ledger_archive_batches b where batch_id=4");
      const registryBefore=await tx.unsafe("select to_jsonb(r) as data from public.chips_transaction_idempotency r where archive_batch_id=4 order by transaction_id");
      const markerBefore=(await tx.unsafe("select human_retention_complete_at::text as marker from public.poker_tables where id=$1",[tableId]))[0].marker;
      assert.ok(markerBefore);
      const completion=await tx.unsafe("select public.chips_complete_closed_human_table_retention($1,$2::timestamptz) as result",[tableId,sql.typed("2026-09-14T18:39:21.779Z",25)]);
      assert.equal(completion[0].result.state,"human_retention_complete");
      const [row]=await tx.unsafe("select *, cutoff::text,pruned_at::text from public.chips_ledger_archive_batches where batch_id=4");
      await assert.rejects(()=>tx.savepoint(async sp=>{
        await sp.unsafe("select public.chips_complete_closed_human_table_retention($1,$2::timestamptz)",[incomplete,sp.typed(row.cutoff,25)]);
        const [{marker:newMarker}]=await sp.unsafe("select human_retention_complete_at::text marker from public.poker_tables where id=$1",[incomplete]);
        assert.ok(newMarker,"real new marker is visible only inside the receipt transaction");
        await persistHumanLifecycleReceipt({tx:sp,row,tableId:incomplete,marker:newMarker});
      }),/retained binding mismatch/);
      assert.equal((await tx.unsafe("select human_retention_complete_at marker from public.poker_tables where id=$1",[incomplete]))[0].marker,null,"receipt rejection rolls the new marker back");
      assert.equal((await tx.unsafe("select count(*)::int n from public.chips_production_human_lifecycle_receipts"))[0].n,0);
      const marker=(await tx.unsafe("select human_retention_complete_at::text marker from public.poker_tables where id=$1 for update",[tableId]))[0].marker;
      assert.equal(await persistHumanLifecycleReceipt({tx,row,tableId,marker}),1);
      assert.equal(await persistHumanLifecycleReceipt({tx,row,tableId,marker}),0,"receipt insertion is idempotent");
      for(const query of ["update public.chips_production_human_lifecycle_receipts set marker_at=now()", "delete from public.chips_production_human_lifecycle_receipts"]) {
        const rejected=await tx.unsafe(query);
        assert.equal(rejected.count,0,"forced RLS denies owner UPDATE/DELETE without a mutation policy");
      }
      await assert.rejects(()=>tx.savepoint(sp=>sp.unsafe("truncate public.chips_production_human_lifecycle_receipts")),/immutable/);
      const denied=await tx.unsafe("select has_table_privilege('anon','public.chips_production_human_lifecycle_receipts','SELECT') s,has_table_privilege('authenticated','public.chips_production_human_lifecycle_receipts','INSERT') i,has_table_privilege('service_role','public.chips_production_human_lifecycle_receipts','INSERT') w");
      assert.deepEqual(denied.map(r=>[r.s,r.i,r.w]),[[false,false,false]]);
      const competingCleanup=createClosedTableCleanup({env:{SUPABASE_URL:"https://otbqfijerkieoxwpxjnm.supabase.co"},beginSql:fn=>observer.begin(fn)});
      const competing=await competingCleanup.sweep({claimTableIds:ids=>({claimed:ids.filter(id=>id===tableId),skipped:ids.filter(id=>id!==tableId)})});
      assert.equal(competing.ok,true);assert.equal(competing.claimed,1);assert.equal(competing.deleted,0,"WS SKIP LOCKED cannot delete before receipt transaction commits");
      const cleanup=createClosedTableCleanup({env:{SUPABASE_URL:"https://otbqfijerkieoxwpxjnm.supabase.co"},beginSql:fn=>fn(tx)});
      const swept=await cleanup.sweep({claimTableIds:ids=>({claimed:ids.filter(id=>id===tableId),skipped:ids.filter(id=>id!==tableId)})});
      assert.equal(swept.deleted,1);assert.equal(swept.ok,true);
      const terminal=await verifyAbsentHumanLifecycle({tx,row,tableId,cutoff:sql.typed(row.cutoff,25)});
      assert.equal(terminal.state,"already_pruned_table_absent");
      assert.equal(terminal.completionEvidence,"immutable_database_lifecycle_receipt","execute actual new SQL-backed terminal path, not legacy anchor");
      assert.equal((await tx.unsafe("select count(*)::int n from public.chips_transactions where id in (select transaction_id from public.chips_transaction_idempotency where archive_batch_id=4)"))[0].n,0);
      assert.equal((await tx.unsafe("select count(*)::int n from public.poker_tables where id=$1",[incomplete]))[0].n,1,"unmarked table must remain protected");
      await assert.rejects(()=>tx.savepoint(sp=>sp.unsafe("select public.chips_assert_closed_human_table_lifecycle_gate($1,$2::timestamptz,null)",[tableId,sql.typed("2026-09-14T18:39:21.779Z",25)])),e=>e.code==="P9231","old live-table gate rejects legally removed completed history");
      assert.deepEqual(await tx.unsafe("select to_jsonb(b) as data from public.chips_ledger_archive_batches b where batch_id=4"),batchBefore);
      assert.deepEqual(await tx.unsafe("select to_jsonb(r) as data from public.chips_transaction_idempotency r where archive_batch_id=4 order by transaction_id"),registryBefore);
      assert.deepEqual(await tx.unsafe("select id,balance::text,next_entry_seq::text from public.chips_accounts order by id"),accountingBefore);
      assert.deepEqual(await tx.unsafe("select to_jsonb(t) data from public.chips_transactions t order by id"),ledgerBefore);
      assert.deepEqual(await tx.unsafe("select to_jsonb(e) data from public.chips_entries e order by id"),entriesBefore);
      throw rollback;
    });
  } catch(error) { if(error!==rollback)throw error; }
  finally { await observer.unsafe("update public.poker_tables set updated_at=$2::timestamptz where id=$1",[tableId,observer.typed(originalAge,25)]); }
  assert.equal((await sql.unsafe("select count(*)::int n from public.chips_production_human_lifecycle_receipts"))[0].n,0,"rollback leaves no completion receipt");
}

const disposableClusterConfirmation = "I_CONFIRM_THIS_CLUSTER_IS_DEDICATED_AND_DISPOSABLE";
async function assertDisposableRoleFixtureCluster(sql, env = process.env) {
  const target = new URL(dbUrl);
  assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(target.hostname), "Global role fixture requires a local dedicated disposable cluster");
  assert.equal(env.CHIPS_MIGRATIONS_DISPOSABLE_CLUSTER_CONFIRMATION,disposableClusterConfirmation,
    "Global role fixture requires explicit confirmation of a dedicated disposable cluster");
  assert.match(env.CHIPS_MIGRATIONS_EXPECTED_SYSTEM_IDENTIFIER || "", /^[0-9]+$/,
    "Global role fixture requires the approved disposable cluster identity");
  const [cluster] = await sql.unsafe(`select system_identifier::text,
    (select coalesce(rolpassword like 'md5%',false) from pg_catalog.pg_authid where rolname='postgres') postgres_password_is_md5
    from pg_catalog.pg_control_system()`);
  assert.equal(cluster?.system_identifier,env.CHIPS_MIGRATIONS_EXPECTED_SYSTEM_IDENTIFIER,"Disposable cluster identity mismatch");
  assert.equal(cluster?.postgres_password_is_md5,false,"Refusing to rename an MD5-password role, even in a disposable cluster");
}

// #1157 T050 regression: Supabase runs migrations as a non-superuser postgres.
// The ownership transfer to the archive pruner must carry its own temporary
// membership and schema CREATE grant, and must leave both as it found them.
async function assertSettledRetentionOwnerTransferAsNonSuperuser(sql) {
  await assertDisposableRoleFixtureCluster(sql);
  const signature = "public.chips_expire_archive_batch(text,bigint,timestamptz,boolean,text)";
  const block = (file, dir) => {
    const text = fs.readFileSync(path.join(process.cwd(), dir, file), "utf8");
    const match = text.match(/^grant chips_ledger_archive_pruner to postgres[^;]*;\n[\s\S]*?^revoke chips_ledger_archive_pruner from postgres[^;]*;$/m);
    assert.ok(match, `${file}: pruner ownership transfer block`);
    assert.match(match[0], /owner to chips_ledger_archive_pruner;/);
    return match[0];
  };
  const blocks = [
    block("20261105160000_chips_settled_retention_12m.sql", "supabase/migrations"),
    block("20261111213000_chips_settled_retention_12m_null_execute_guard.sql", "supabase/migrations"),
    block("20261105160500_chips_settled_retention_12m_production_contract.sql", "supabase/production-migrations"),
  ];
  const password = crypto.randomBytes(24).toString("hex");
  await sql.unsafe(`create role chips_settled_fixture_admin login superuser password '${password}'`);
  const adminUrl = new URL(dbUrl); adminUrl.username = "chips_settled_fixture_admin"; adminUrl.password = password;
  const admin = postgres(adminUrl.toString(), { max: 1, prepare: false });
  const ownerUrl = new URL(dbUrl); ownerUrl.password = password;
  let owner = null, renamed = false, created = false;
  const [{ schema_owner: schemaOwner }] = await admin.unsafe("select nspowner::regrole::text schema_owner from pg_namespace where nspname='public'");
  const state = async () => ({
    owner: (await admin.unsafe("select proowner::regrole::text owner from pg_proc where oid=to_regprocedure($1)", [signature]))[0].owner,
    membership: Array.from(await admin.unsafe("select grantor::regrole::text grantor,admin_option,inherit_option,set_option from pg_auth_members where roleid='chips_ledger_archive_pruner'::regrole and member=to_regrole('postgres') order by 1")),
    create: (await admin.unsafe("select has_schema_privilege('chips_ledger_archive_pruner','public','CREATE') allowed"))[0].allowed,
    execute: Array.from(await admin.unsafe(`select coalesce(nullif(a.grantee, 0)::regrole::text, 'PUBLIC') grantee from pg_proc p,
      aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where p.oid=to_regprocedure($1) and a.privilege_type='EXECUTE'
      and coalesce(nullif(a.grantee, 0)::regrole::text, 'PUBLIC') in ('PUBLIC','anon','authenticated','service_role','postgres')`, [signature])).map((row) => row.grantee).sort(),
  });
  try {
    await admin.unsafe("alter role postgres rename to chips_settled_fixture_bootstrap"); renamed = true;
    await admin.unsafe(`create role postgres login nosuperuser inherit password '${password}'`); created = true;
    await admin.unsafe("alter schema public owner to postgres");
    await admin.unsafe("revoke create on schema public from chips_ledger_archive_pruner");
    await admin.unsafe("grant chips_ledger_archive_pruner to postgres with admin true, inherit false, set false");
    owner = postgres(ownerUrl.toString(), { max: 1, prepare: false });
    assert.equal((await owner.unsafe("select rolsuper from pg_roles where rolname=current_user"))[0].rolsuper, false);
    for (const [index, sqlBlock] of blocks.entries()) {
      await admin.unsafe(`alter function ${signature} owner to postgres`);
      // Re-open the API so the block must close it with the owner's rights.
      await admin.unsafe(`grant execute on function ${signature} to public, anon, authenticated, service_role`);
      await admin.unsafe(`revoke execute on function ${signature} from postgres`);
      const baseline = await state();
      assert.deepEqual(baseline.execute, ["PUBLIC", "anon", "authenticated", "service_role"]);
      assert.equal(baseline.owner, "postgres");
      assert.equal(baseline.create, false);
      const withoutDelegation = sqlBlock.split("\n").filter((line) => !line.startsWith("grant ")).join("\n");
      await assert.rejects(() => owner.begin((tx) => tx.unsafe(withoutDelegation)), /must be able to SET ROLE|must be member|permission denied/,
        `block ${index}: the ownership transfer needs the temporary delegation`);
      assert.deepEqual(await state(), baseline, `block ${index}: a failed transfer leaks nothing`);
      await owner.begin((tx) => tx.unsafe(sqlBlock));
      assert.deepEqual(await state(), { ...baseline, owner: "chips_ledger_archive_pruner", execute: ["postgres"] },
        `block ${index}: transfer succeeds, closes the API and restores membership and schema CREATE`);
    }
  } finally {
    if (owner) await owner.end({ timeout: 5 });
    await admin.unsafe(`alter function ${signature} owner to chips_ledger_archive_pruner`);
    if (created) {
      await admin.unsafe(`alter schema public owner to ${schemaOwner === "postgres" ? "chips_settled_fixture_bootstrap" : schemaOwner}`);
      await admin.unsafe("revoke chips_ledger_archive_pruner from postgres cascade");
      await admin.unsafe("drop owned by postgres; drop role postgres");
    }
    if (renamed) await admin.unsafe("alter role chips_settled_fixture_bootstrap rename to postgres");
    await admin.end({ timeout: 5 });
    await sql.unsafe("drop role chips_settled_fixture_admin");
  }
}

// Only the disposable local PG16+ service is allowed to change fixture roles.
async function assertProductionE3NonSuperuserDelegation(sql, e3, receiptSql) {
  await assertDisposableRoleFixtureCluster(sql);
  const password = crypto.randomBytes(24).toString("hex");
  await sql.unsafe(`create role chips_e3_fixture_admin login superuser password '${password}'`);
  const adminUrl = new URL(dbUrl); adminUrl.username = "chips_e3_fixture_admin"; adminUrl.password = password;
  const admin = postgres(adminUrl.toString(), { max: 1, prepare: false });
  const ownerUrl = new URL(dbUrl); ownerUrl.password = password;
  const owner = postgres(ownerUrl.toString(), { max: 1, prepare: false });
  const settings = await sql.unsafe("select name,current_setting(name,true) value from unnest(array['chips.production_project_ref','chips.production_preflight_sha256','chips.production_activation_confirmation','chips.production_preflight_at']) name");
  // PostgreSQL's bootstrap superuser cannot become NOSUPERUSER. Rename it
  // temporarily and create the real postgres identity, without rewriting E3.
  const moveFixtureObjects = async (from, to) => {
    const commands = await admin.unsafe(`
      select format('alter %s %I.%I owner to %I',case relkind when 'S' then 'sequence' when 'v' then 'view' when 'm' then 'materialized view' else 'table' end,n.nspname,c.relname,$2::text) command
      from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relowner=to_regrole($1) and n.nspname in ('public','supabase_migrations') and c.relkind in ('r','p','S','v','m') order by c.relkind='S'
    `, [from,to]);
    for (const row of commands) await admin.unsafe(row.command);
    const routines = await admin.unsafe("select format('alter function %s owner to %I',p.oid::regprocedure,$2::text) command from pg_proc p where p.proowner=to_regrole($1) and p.pronamespace='public'::regnamespace", [from,to]);
    for (const row of routines) await admin.unsafe(row.command);
    const schemas = await admin.unsafe("select format('alter schema %I owner to %I',nspname,$2::text) command from pg_namespace where nspowner=to_regrole($1) and nspname in ('public','supabase_migrations','extensions')", [from,to]);
    for (const row of schemas) await admin.unsafe(row.command);
    const [database] = await admin.unsafe("select format('alter database %I owner to %I',current_database(),$1::text) command", [to]);
    await admin.unsafe(database.command);
  };
  const permissions = async () => ({
    membership: Array.from(await admin.unsafe("select grantor::regrole::text grantor,admin_option,inherit_option,set_option from pg_auth_members where roleid='chips_ledger_archive_pruner'::regrole and member='postgres'::regrole order by grantor::regrole::text")),
    schema: Array.from(await admin.unsafe("select has_schema_privilege('chips_ledger_archive_pruner','public','USAGE') usage,has_schema_privilege('chips_ledger_archive_pruner','public','CREATE') create_privilege")),
    schemaAcl: Array.from(await admin.unsafe("select nspacl::text from pg_namespace where nspname='public'")),
  });
  let renamed = false, created = false;
  try {
    await admin.unsafe("alter role postgres rename to chips_e3_fixture_bootstrap"); renamed = true;
    await admin.unsafe(`create role postgres login nosuperuser inherit password '${password}'`); created = true;
    await moveFixtureObjects("chips_e3_fixture_bootstrap", "postgres");
    // Renaming the bootstrap role preserves its old API ACL OID. Copy that
    // existing Production owner access to the temporary non-superuser identity.
    const ownerApiGrants=await admin.unsafe("select format('grant execute on function %s to postgres',p.oid::regprocedure) command from pg_proc p where p.pronamespace='public'::regnamespace and exists(select 1 from aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a where a.grantee='chips_e3_fixture_bootstrap'::regrole and a.privilege_type='EXECUTE')");
    for(const row of ownerApiGrants)await admin.unsafe(row.command);
    await admin.unsafe("grant execute on function pg_catalog.pg_control_system() to postgres");
    await admin.unsafe("grant chips_ledger_archive_pruner to postgres with admin true,inherit false,set false");
    await admin.unsafe("revoke create on schema public from chips_ledger_archive_pruner");
    const baseline = await permissions();
    assert.deepEqual(baseline.schema, [{ usage: true, create_privilege: false }]);
    assert.deepEqual(baseline.membership, [{grantor:"chips_e3_fixture_bootstrap",admin_option:true,inherit_option:false,set_option:false}]);
    assert.deepEqual(Array.from(await owner.unsafe("select current_user,session_user,rolsuper from pg_roles where rolname=current_user")), [{current_user:"postgres",session_user:"postgres",rolsuper:false}]);
    assert.equal((await owner.unsafe("select pg_has_role('postgres','chips_ledger_archive_pruner','SET') allowed"))[0].allowed, false);
    for (const row of settings) await owner.unsafe("select set_config($1,$2,false)", [row.name,row.value]);
    const withoutCreate = e3.replace("grant create on schema public to chips_ledger_archive_pruner;", "-- missing CREATE delegation regression");
    await assert.rejects(() => owner.unsafe(withoutCreate), /permission denied for schema public/);
    await owner.unsafe("rollback");
    assert.deepEqual(await permissions(), baseline, "DDL failure leaks no grant");
    const withoutSet = e3.replace("grant chips_ledger_archive_pruner to postgres with admin false, inherit true, set true granted by postgres;", "-- missing role delegation regression");
    await assert.rejects(() => owner.unsafe(withoutSet), /must be able to SET ROLE|must be owner|permission denied/);
    await owner.unsafe("rollback");
    assert.deepEqual(await permissions(), baseline, "missing SET/ownership privilege leaks no CREATE");
    await owner.unsafe("select set_config('chips.production_preflight_at',(clock_timestamp()-interval '16 minutes')::text,false)");
    await assert.rejects(() => owner.unsafe(e3), /attestation/);
    await owner.unsafe("rollback");
    assert.deepEqual(await permissions(), baseline, "late activation failure leaks no grant");
    assert.equal((await owner.unsafe("select enabled from chips_production_retention_control"))[0].enabled, false);
    await owner.unsafe("select set_config('chips.production_preflight_at',clock_timestamp()::text,false)");
    await owner.unsafe(e3);
    const afterPins = JSON.parse(e3.match(/\$after\$(.*?)\$after\$/s)[1]);
    for (const [signature,expected] of Object.entries(afterPins)) {
      const [routine] = await owner.unsafe("select encode(extensions.digest(convert_to(replace(prosrc,(select system_identifier::text from pg_control_system()),'<production-system-identifier>'),'UTF8'),'sha256'),'hex') hash from pg_proc where oid=to_regprocedure($1)", [signature]);
      assert.equal(routine?.hash,expected, `non-superuser E3 after fingerprint: ${signature}`);
    }
    assert.deepEqual(await permissions(), baseline, "success preserves original grantor and all membership options");
    assert.equal((await owner.unsafe("select pg_has_role('postgres','chips_ledger_archive_pruner','SET') allowed"))[0].allowed, false);
    assert.deepEqual(Array.from(await owner.unsafe("select enabled,max_transactions from chips_production_retention_control")), [{enabled:true,max_transactions:5000}]);
    await assert.rejects(()=>owner.unsafe(receiptSql),/exact owner confirmation/);
    await owner.unsafe("rollback");
    await owner.unsafe("set chips.production_lifecycle_receipts_confirmation='INSTALL PRODUCTION HUMAN LIFECYCLE RECEIPTS otbqfijerkieoxwpxjnm'");
    await owner.unsafe(receiptSql);
    assert.deepEqual(await permissions(),baseline,"additive receipts need no CREATE/INHERIT/SET delegation");
    await assertProductionHumanCompletedCleanup(owner,admin);
  } finally {
    await owner.end({timeout:5});
    if (created) {
      await moveFixtureObjects("postgres", "chips_e3_fixture_bootstrap");
      // Restore fixture API grants to the original bootstrap identity too.
      const grants = await admin.unsafe("select format('grant execute on function %s to chips_e3_fixture_bootstrap',p.oid::regprocedure) command from pg_proc p where p.pronamespace='public'::regnamespace and has_function_privilege('postgres',p.oid,'EXECUTE')");
      for (const row of grants) await admin.unsafe(row.command);
      await admin.unsafe("revoke chips_ledger_archive_pruner from postgres");
      await admin.unsafe("drop owned by postgres; drop role postgres");
    }
    if (renamed) await admin.unsafe("alter role chips_e3_fixture_bootstrap rename to postgres");
    await admin.end({timeout:5});
    await sql.unsafe("drop role chips_e3_fixture_admin");
  }
}

const assertProductionRetentionSafetyContracts = async (sql) => {
  const existingTableId = "00000000-0000-4000-8000-00000000e901";
  const existingSystemAccountId = "00000000-0000-4000-8000-00000000e902";
  const existingEscrowAccountId = "00000000-0000-4000-8000-00000000e903";
  const existingTransactionId = "00000000-0000-4000-8000-00000000e904";
  const humanTableId = "00000000-0000-4000-8000-00000000e911";
  const humanEscrowAccountId = "00000000-0000-4000-8000-00000000e912";
  const humanRequestUserId = "00000000-0000-4000-8000-00000000e913";
  const escrowTableId = "00000000-0000-4000-8000-00000000e921";
  const escrowAccountId = "00000000-0000-4000-8000-00000000e922";
  const escrowProofTransactionId = "00000000-0000-4000-8000-00000000e923";
  const botTableId = "00000000-0000-4000-8000-00000000e931";
  const botSystemAccountId = "00000000-0000-4000-8000-00000000e932";
  const botEscrowAccountId = "00000000-0000-4000-8000-00000000e933";
  const botTransactionId = "00000000-0000-4000-8000-00000000e934";
  const cutoff = "2026-09-10T00:00:00.000Z";
  const createdAt = "2026-09-01T00:00:00.000Z";
  const lockKey = "chips-ledger-production-automation-v1:otbqfijerkieoxwpxjnm";
  const recoverySha = "c".repeat(64);
  const snapshotSha = "d".repeat(64);
  const recoveryPath = `account-recovery/v1/sha256/${recoverySha}.json.gz`;
  let existingEntryIds = [];
  let existingBatchId = null;
  let escrowBatchId = null;
  let botEntryIds = [];
  let botBatchId = null;
  const botRegistryKey = `poker:deferred-leave:v1:${botTableId}:fixture`;

  const productionAclRows = await sql.unsafe(`
    select
      exists (
        select 1
          from pg_catalog.pg_auth_members memberships
          join pg_catalog.pg_roles granted_role on granted_role.oid = memberships.roleid
          join pg_catalog.pg_roles member_role on member_role.oid = memberships.member
         where granted_role.rolname = 'chips_ledger_archive_pruner'
           and member_role.rolname = 'postgres'
      ) as postgres_pruner_membership,
      exists (
        select 1
          from pg_catalog.pg_proc procedures
          cross join lateral pg_catalog.aclexplode(coalesce(procedures.proacl, pg_catalog.acldefault('f', procedures.proowner))) privileges
         where procedures.oid = 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)'::regprocedure
           and privileges.grantee = 'postgres'::regrole::oid
           and privileges.privilege_type = 'EXECUTE'
      ) as postgres_internal_execute,
      exists (
        select 1
          from pg_catalog.pg_proc procedures
          cross join lateral pg_catalog.aclexplode(coalesce(procedures.proacl, pg_catalog.acldefault('f', procedures.proowner))) privileges
         where procedures.oid = 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)'::regprocedure
           and privileges.grantee = 'chips_ledger_archive_pruner'::regrole::oid
           and privileges.privilege_type = 'EXECUTE'
      ) as pruner_internal_execute,
      exists (
        select 1
          from pg_catalog.pg_proc procedures
          cross join lateral pg_catalog.aclexplode(coalesce(procedures.proacl, pg_catalog.acldefault('f', procedures.proowner))) privileges
         where procedures.oid = 'public.chips_prune_committed_archive_batch(text,uuid[],bigint[],boolean)'::regprocedure
           and privileges.grantee = 'postgres'::regrole::oid
           and privileges.privilege_type = 'EXECUTE'
      ) as postgres_public_execute;
  `);
  assert.equal(productionAclRows[0].postgres_pruner_membership, false, "Production E1 must revoke temporary pruner membership from postgres");
  assert.equal(productionAclRows[0].postgres_internal_execute, false, "postgres must not execute the internal Production prune function");
  assert.equal(productionAclRows[0].pruner_internal_execute, true, "the pruner owner must retain internal prune execution");
  assert.equal(productionAclRows[0].postgres_public_execute, true, "postgres must enter Production pruning through the reviewed public wrapper");

  try {
    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant, bot_only_proof_eligible)
        values ($1::uuid, 'CLOSED', false, false);`, [existingTableId]);
      await tx.unsafe(`insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
        values ($1::uuid, 'SYSTEM', $2, 'active', 0, 1),
               ($3::uuid, 'ESCROW', $4, 'active', 0, 1);`, [
        existingSystemAccountId,
        `PROD_TEST_SYSTEM:${existingTableId}`,
        existingEscrowAccountId,
        `POKER_TABLE:${existingTableId}`,
      ]);
      await tx.unsafe(`insert into public.chips_transactions
        (id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at)
        values ($1::uuid, $2, $3::jsonb, $4, $5, 'TABLE_BUY_IN', null, $6::timestamptz);`, [
        existingTransactionId,
        `table:${existingTableId}`,
        JSON.stringify({ tableId: existingTableId }),
        `poker:deferred-leave:v1:${existingTableId}:fixture`,
        "3".repeat(64),
        createdAt,
      ]);
      const entryRows = await tx.unsafe(`insert into public.chips_entries
        (transaction_id, account_id, entry_seq, amount, metadata, created_at)
        values ($1::uuid, $2::uuid, 1, -10, '{}'::jsonb, $3::timestamptz),
               ($1::uuid, $4::uuid, 1, 10, '{}'::jsonb, $3::timestamptz)
        returning id::text;`, [existingTransactionId, existingSystemAccountId, createdAt, existingEscrowAccountId]);
      existingEntryIds = entryRows.map((row) => row.id);
      await tx.unsafe(`insert into public.chips_transaction_idempotency
        (idempotency_key, transaction_id, payload_hash, tx_type, user_id, transaction_created_at, table_id, key_format_version, key_format)
        values ($1, $2::uuid, $3, 'TABLE_BUY_IN', null, $4::timestamptz, $5::uuid, 1, 'poker:deferred-leave:v1');`, [
        `poker:deferred-leave:v1:${existingTableId}:fixture`,
        existingTransactionId,
        "3".repeat(64),
        createdAt,
        existingTableId,
      ]);
      const proofRows = await tx.unsafe(`select
        public.chips_archive_uuid_ids_sha256($1::uuid[]) as transaction_hash,
        public.chips_archive_bigint_ids_sha256($2::bigint[]) as entry_hash;`, [[existingTransactionId], existingEntryIds]);
      const compressedSha = "1".repeat(64);
      const rawSha = "2".repeat(64);
      const batchRows = await tx.unsafe(`insert into public.chips_ledger_archive_batches
        (object_path, project_ref, format_version, cutoff, cursor_end_created_at, cursor_end_id,
         first_created_at, last_created_at, transaction_count, entry_count, tx_types, raw_bytes,
         compressed_bytes, raw_sha256, compressed_sha256, credits, debits, net_amount, status,
         committed_at, source_policy_id)
        values ($1, 'otbqfijerkieoxwpxjnm', 1, $2::timestamptz, $3::timestamptz, $4::uuid,
         $3::timestamptz, $3::timestamptz, 1, 2, '{"TABLE_BUY_IN": 1}'::jsonb, 1, 1,
         $5, $6, 10, 10, 0, 'committed', $7::timestamptz,
         'production-ledger-auto-retention-30d-v1')
        returning batch_id;`, [
        `v1/sha256/${compressedSha}.jsonl.gz`,
        cutoff,
        createdAt,
        existingTransactionId,
        rawSha,
        compressedSha,
        createdAt,
      ]);
      existingBatchId = batchRows[0].batch_id;
      await tx.unsafe(`update public.chips_ledger_archive_batches
        set archived_transaction_ids_sha256 = $2,
            archived_entry_ids_sha256 = $3,
            archive_proof_verified_at = $4::timestamptz
        where batch_id = $1::bigint;`, [
        existingBatchId,
        proofRows[0].transaction_hash,
        proofRows[0].entry_hash,
        createdAt,
      ]);
    });

    const existingDryRun = await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level serializable;");
      const rows = await tx.unsafe(`select public.chips_prune_committed_archive_batch_internal(
        $1, $2::uuid[], $3::bigint[], false
      ) as result;`, [
        `v1/sha256/${"1".repeat(64)}.jsonl.gz`,
        [existingTransactionId],
        existingEntryIds,
      ]);
      return rows[0]?.result;
    });
    assert.equal(existingDryRun.state, "ready", "Production existing-30d dry-run must complete through the final prune contract");
    assert.equal(Number(existingDryRun.transactions), 1);
    assert.equal(Number(existingDryRun.entries), 2);
    assert.equal(existingDryRun.net, "0");

    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant, bot_only_proof_eligible)
        values ($1::uuid, 'CLOSED', false, true);`, [botTableId]);
      await tx.unsafe(`insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
        values ($1::uuid, 'SYSTEM', $2, 'active', 0, 1),
               ($3::uuid, 'ESCROW', $4, 'active', 0, 1);`, [
        botSystemAccountId,
        `PROD_TEST_SYSTEM:${botTableId}`,
        botEscrowAccountId,
        `POKER_TABLE:${botTableId}`,
      ]);
      await tx.unsafe(`insert into public.chips_transactions
        (id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at)
        values ($1::uuid, $2, $3::jsonb, $4, $5, 'TABLE_BUY_IN', null, $6::timestamptz);`, [
        botTransactionId,
        `table:${botTableId}`,
        JSON.stringify({ actor: "BOT", tableId: botTableId }),
        botRegistryKey,
        "9".repeat(64),
        createdAt,
      ]);
      const entryRows = await tx.unsafe(`insert into public.chips_entries
        (transaction_id, account_id, entry_seq, amount, metadata, created_at)
        values ($1::uuid, $2::uuid, 1, -10, '{}'::jsonb, $3::timestamptz),
               ($1::uuid, $4::uuid, 1, 10, '{}'::jsonb, $3::timestamptz)
        returning id::text;`, [botTransactionId, botSystemAccountId, createdAt, botEscrowAccountId]);
      botEntryIds = entryRows.map((row) => row.id);
      await tx.unsafe(`insert into public.chips_transaction_idempotency
        (idempotency_key, transaction_id, payload_hash, tx_type, user_id, transaction_created_at, table_id, key_format_version, key_format)
        values ($1, $2::uuid, $3, 'TABLE_BUY_IN', null, $4::timestamptz, $5::uuid, 1, 'poker:deferred-leave:v1');`, [
        botRegistryKey,
        botTransactionId,
        "9".repeat(64),
        createdAt,
        botTableId,
      ]);
    });
    const botRegistryHashRows = await sql.unsafe(
      "select public.chips_archive_text_ids_sha256($1::text[]) as hash;",
      [[botRegistryKey]],
    );
    const botEmptyScopeHashRows = await sql.unsafe(
      "select public.chips_archive_text_ids_sha256(ARRAY[]::text[]) as hash;",
    );
    const botCompressedSha = "6".repeat(64);
    const botRawSha = "7".repeat(64);
    const botObjectPath = `v1/sha256/${botCompressedSha}.jsonl.gz`;
    const botBatchRows = await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      return tx.unsafe(`insert into public.chips_ledger_archive_batches
        (object_path, project_ref, format_version, cutoff, cursor_end_created_at, cursor_end_id,
         first_created_at, last_created_at, transaction_count, entry_count, tx_types, raw_bytes,
         compressed_bytes, raw_sha256, compressed_sha256, credits, debits, net_amount, status,
         committed_at, source_policy_id, bot_only_table_id, bot_only_table_count,
         bot_only_newest_created_at, bot_only_registry_keys_sha256, bot_only_out_of_scope_keys_sha256,
         bot_only_identity_count, bot_only_eligible_count)
        values ($1, 'otbqfijerkieoxwpxjnm', 2, $2::timestamptz, $3::timestamptz, $4::uuid,
         $3::timestamptz, $3::timestamptz, 1, 2, '{"TABLE_BUY_IN": 1}'::jsonb, 1, 1,
         $5, $6, 10, 10, 0, 'committed', $7::timestamptz,
         'production-ledger-bot-only-retention-7d-v1', $8::uuid, 1, $3::timestamptz,
         $9, $10, 1, 1)
        returning batch_id;`, [
        botObjectPath,
        cutoff,
        createdAt,
        botTransactionId,
        botRawSha,
        botCompressedSha,
        createdAt,
        botTableId,
        botRegistryHashRows[0].hash,
        botEmptyScopeHashRows[0].hash,
      ]);
    });
    botBatchId = botBatchRows[0].batch_id;
    const botProof = await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level repeatable read;");
      const rows = await tx.unsafe(`select public.chips_register_bot_only_archive_proof(
        $1, $2::uuid[], $3::bigint[], $4::uuid, $5::text[], $6::text
      ) as result;`, [
        botObjectPath,
        [botTransactionId],
        botEntryIds,
        botTableId,
        [botRegistryKey],
        botEmptyScopeHashRows[0].hash,
      ]);
      return rows[0]?.result;
    });
    assert.equal(botProof.state, "proof_registered", "Production bot-only proof must register before cleanup");
    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe(`update public.chips_production_retention_control
        set enabled = true, max_transactions = 5000,
            activated_at = $1::timestamptz,
            activation_confirmation = 'disposable Production automatic contract'
        where control_id is true;`, [createdAt]);
      await tx.unsafe(`update public.chips_production_bot_only_retention_policy
        set enabled = true,
            canary_batch_id = $1::bigint,
            canary_confirmation = 'GO ' || $1::text,
            activation_go_at = $2::timestamptz,
            activation_confirmation = 'ACTIVATE production-ledger-bot-only-retention-7d-v1 CANARY ' || $1::text,
            activated_at = $2::timestamptz
        where policy_id = 'production-ledger-bot-only-retention-7d-v1';`, [botBatchId, createdAt]);
    });
    const botCleanup = await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level serializable;");
      const rows = await tx.unsafe(`select public.chips_auto_prune_and_cleanup_bot_only_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::text[], $5::uuid
      ) as result;`, [
        botObjectPath,
        [botTransactionId],
        botEntryIds,
        [botRegistryKey],
        botTableId,
      ]);
      return rows[0]?.result;
    });
    assert.equal(botCleanup.state, "cleaned", "Production bot-only cleanup must complete its full path");
    assert.equal(botCleanup.automatic_policy, "production-ledger-bot-only-retention-7d-v1");
    const botPostCleanupRows = await sql.unsafe(`select
      (select count(*)::int from public.chips_transaction_idempotency where table_id = $1::uuid) as registry_count,
      (select count(*)::int from public.chips_transactions where id = $2::uuid) as transaction_count,
      (select count(*)::int from public.chips_entries where transaction_id = $2::uuid) as entry_count,
      (select bot_only_retention_complete_at from public.poker_tables where id = $1::uuid) as lifecycle_marker,
      (select registry_cleaned_key_count from public.chips_ledger_archive_batches where batch_id = $3::bigint) as cleaned_count;`, [
      botTableId,
      botTransactionId,
      botBatchId,
    ]);
    assert.equal(Number(botPostCleanupRows[0].registry_count), 0, "bot-only cleanup must delete the exact registry row");
    assert.equal(Number(botPostCleanupRows[0].transaction_count), 0, "bot-only cleanup must delete the hot transaction");
    assert.equal(Number(botPostCleanupRows[0].entry_count), 0, "bot-only cleanup must delete the hot entries");
    assert.ok(botPostCleanupRows[0].lifecycle_marker, "bot-only cleanup must persist the lifecycle marker");
    assert.equal(Number(botPostCleanupRows[0].cleaned_count), 1, "bot-only cleanup receipt must count the deleted registry row");
    await sql.unsafe("delete from public.poker_tables where id = $1::uuid;", [botTableId]);
    const deletedTableRows = await sql.unsafe(
      "select count(*)::int as count from public.poker_tables where id = $1::uuid;",
      [botTableId],
    );
    assert.equal(Number(deletedTableRows[0].count), 0, "terminal closed-table cleanup must remain allowed after E1");
    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe(`update public.chips_production_bot_only_retention_policy
        set enabled = false, canary_batch_id = null, canary_confirmation = null,
            activation_go_at = null, activation_confirmation = null, activated_at = null
        where policy_id = 'production-ledger-bot-only-retention-7d-v1';`);
      await tx.unsafe(`update public.chips_production_retention_control
        set enabled = false, max_transactions = 2,
            activated_at = null, activation_confirmation = null
        where control_id is true;`);
    });

    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant, bot_only_proof_eligible)
        values ($1::uuid, 'CLOSED', true, false);`, [humanTableId]);
      await tx.unsafe(`insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
        values ($1::uuid, 'ESCROW', $2, 'active', 0, 1);`, [
        humanEscrowAccountId,
        `POKER_TABLE:${humanTableId}`,
      ]);
      await tx.unsafe(`insert into public.poker_state (table_id, version, state)
        values ($1::uuid, 1, $2::jsonb);`, [humanTableId, JSON.stringify({ phase: "BETTING", handId: "live-hand" })]);
    });
    await assert.rejects(
      () => sql.unsafe(`select public.chips_assert_closed_human_table_lifecycle_gate(
        $1::uuid, $2::timestamptz, null::bigint
      );`, [humanTableId, cutoff]),
      (error) => error?.code === "P9231",
      "closed-human retention must reject a non-HAND_DONE table",
    );
    await sql.unsafe(`update public.poker_state set state = $2::jsonb where table_id = $1::uuid;`, [
      humanTableId,
      JSON.stringify({ phase: "HAND_DONE", handId: "" }),
    ]);
    await sql.unsafe(`insert into public.poker_requests (table_id, user_id, request_id, kind, result_json)
      values ($1::uuid, $2::uuid, 'production-safety-unresolved', 'LEAVE', null);`, [humanTableId, humanRequestUserId]);
    await assert.rejects(
      () => sql.unsafe(`select public.chips_assert_closed_human_table_lifecycle_gate(
        $1::uuid, $2::timestamptz, null::bigint
      );`, [humanTableId, cutoff]),
      (error) => error?.code === "P9231",
      "closed-human retention must reject an unresolved poker request",
    );

    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe(`insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
        values ($1::uuid, 'ESCROW', $2, 'active', 0, 1);`, [
        escrowAccountId,
        `POKER_TABLE:${escrowTableId}`,
      ]);
      const proofRows = await tx.unsafe(`select
        public.chips_archive_uuid_ids_sha256($1::uuid[]) as transaction_hash,
        public.chips_archive_bigint_ids_sha256($2::bigint[]) as entry_hash;`, [[escrowProofTransactionId], ["1"]]);
      const compressedSha = "4".repeat(64);
      const rawSha = "5".repeat(64);
      const batchRows = await tx.unsafe(`insert into public.chips_ledger_archive_batches
        (object_path, project_ref, format_version, cutoff, cursor_end_created_at, cursor_end_id,
         first_created_at, last_created_at, transaction_count, entry_count, tx_types, raw_bytes,
         compressed_bytes, raw_sha256, compressed_sha256, credits, debits, net_amount, status,
         committed_at, source_policy_id, bot_only_table_id, bot_only_table_count,
         bot_only_newest_created_at, bot_only_registry_keys_sha256, bot_only_out_of_scope_keys_sha256,
         bot_only_identity_count, bot_only_eligible_count)
        values ($1, 'otbqfijerkieoxwpxjnm', 2, $2::timestamptz, $3::timestamptz, $4::uuid,
         $3::timestamptz, $3::timestamptz, 1, 1, '{"TABLE_BUY_IN": 1}'::jsonb, 1, 1,
         $5, $6, 10, 10, 0, 'committed', $7::timestamptz,
         'production-ledger-bot-only-retention-7d-v1', $8::uuid, 1, $3::timestamptz,
         $9, $10, 1, 1)
        returning batch_id;`, [
        `v1/sha256/${compressedSha}.jsonl.gz`,
        cutoff,
        createdAt,
        escrowProofTransactionId,
        rawSha,
        compressedSha,
        createdAt,
        escrowTableId,
        "6".repeat(64),
        "7".repeat(64),
      ]);
      escrowBatchId = batchRows[0].batch_id;
      await tx.unsafe(`update public.chips_ledger_archive_batches
        set archived_transaction_ids_sha256 = $2,
            archived_entry_ids_sha256 = $3,
            archive_proof_verified_at = $4::timestamptz,
            pruned_at = $4::timestamptz,
            pruned_transaction_count = 1,
            pruned_entry_count = 1,
            pruned_transaction_ids_sha256 = $2,
            pruned_entry_ids_sha256 = $3,
            registry_cleaned_at = $4::timestamptz,
            registry_cleaned_key_count = 1,
            registry_cleaned_keys_sha256 = $5,
            destructive_go_at = $4::timestamptz,
            destructive_go_batch_id = $1::bigint
        where batch_id = $1::bigint;`, [
        escrowBatchId,
        proofRows[0].transaction_hash,
        proofRows[0].entry_hash,
        createdAt,
        "8".repeat(64),
      ]);
    });

    const escrowAccountHashRows = await sql.unsafe(
      "select public.chips_archive_uuid_ids_sha256($1::uuid[]) as hash;",
      [[escrowAccountId]],
    );
    const escrowAccountHash = escrowAccountHashRows[0].hash;
    const canaryResult = await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level serializable;");
      const rows = await tx.unsafe(`select public.chips_authorize_production_escrow_account_retirement_canary(
        $1::bigint, $2::text, $3::text
      ) as result;`, [escrowBatchId, escrowAccountHash, `GO ${escrowBatchId}`]);
      return rows[0]?.result;
    });
    assert.equal(canaryResult.state, "canary_authorized", "cleaned bot-only batch must authorize the escrow canary");

    const escrowPrepared = await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level repeatable read, read only;");
      const rows = await tx.unsafe(`select public.chips_retire_production_escrow_accounts(
        $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, false, null::text
      ) as result;`, [escrowBatchId, [escrowAccountId], recoveryPath, recoverySha, snapshotSha]);
      return rows[0]?.result;
    });
    assert.equal(escrowPrepared.state, "eligible", "cleaned bot-only batch must pass escrow prepare");
    assert.equal(escrowPrepared.read_only, true);

    await sql.unsafe("update public.chips_accounts set balance = 1 where id = $1::uuid;", [escrowAccountId]);
    await assert.rejects(
      () => sql.begin(async (tx) => {
        await tx.unsafe("set transaction isolation level serializable;");
        await tx.unsafe(`select pg_advisory_xact_lock(hashtextextended($1, 0));`, [lockKey]);
        await tx.unsafe("set local chips.production_canary = '1';");
        await tx.unsafe(`select public.chips_retire_production_escrow_accounts(
          $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, true, $6::text
        );`, [escrowBatchId, [escrowAccountId], recoveryPath, recoverySha, snapshotSha, `GO ${escrowBatchId}`]);
      }),
      (error) => error?.code === "P8960",
      "escrow execute must reject a mutable account state changed after prepare",
    );
    await sql.unsafe("update public.chips_accounts set balance = 0 where id = $1::uuid;", [escrowAccountId]);

    const escrowRetired = await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level serializable;");
      await tx.unsafe(`select pg_advisory_xact_lock(hashtextextended($1, 0));`, [lockKey]);
      await tx.unsafe("set local chips.production_canary = '1';");
      const rows = await tx.unsafe(`select public.chips_retire_production_escrow_accounts(
        $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, true, $6::text
      ) as result;`, [escrowBatchId, [escrowAccountId], recoveryPath, recoverySha, snapshotSha, `GO ${escrowBatchId}`]);
      return rows[0]?.result;
    });
    assert.equal(escrowRetired.state, "retired", "cleaned bot-only batch must retire its exact escrow account");

    const escrowReplay = await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level serializable;");
      await tx.unsafe(`select pg_advisory_xact_lock(hashtextextended($1, 0));`, [lockKey]);
      await tx.unsafe("set local chips.production_canary = '1';");
      const rows = await tx.unsafe(`select public.chips_retire_production_escrow_accounts(
        $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, true, $6::text
      ) as result;`, [escrowBatchId, [escrowAccountId], recoveryPath, recoverySha, snapshotSha, `GO ${escrowBatchId}`]);
      return rows[0]?.result;
    });
    assert.equal(escrowReplay.state, "already_retired", "escrow retirement must have a terminal replay state");
    const receiptRows = await sql.unsafe(`select source_policy_id, account_retirement_account_count,
      account_retirement_account_ids_sha256, account_retirement_recovery_object_path,
      account_retirement_recovery_object_sha256, account_retirement_snapshot_sha256
      from public.chips_ledger_archive_batches where batch_id = $1::bigint;`, [escrowBatchId]);
    assert.equal(receiptRows[0].source_policy_id, "production-ledger-bot-only-retention-7d-v1");
    assert.equal(Number(receiptRows[0].account_retirement_account_count), 1);
    assert.equal(receiptRows[0].account_retirement_account_ids_sha256, escrowAccountHash);
    assert.equal(receiptRows[0].account_retirement_recovery_object_path, recoveryPath);
    assert.equal(receiptRows[0].account_retirement_recovery_object_sha256, recoverySha);
    assert.equal(receiptRows[0].account_retirement_snapshot_sha256, snapshotSha);
    const retiredAccountRows = await sql.unsafe(
      "select count(*)::int as count from public.chips_accounts where id = $1::uuid;",
      [escrowAccountId],
    );
    assert.equal(Number(retiredAccountRows[0].count), 0);
  } finally {
    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe("update public.chips_production_escrow_account_retention_policy set canary_batch_id = null, canary_account_ids_sha256 = null, canary_confirmation = null where policy_id = 'production-ledger-escrow-account-retention-v1';");
      await tx.unsafe(`update public.chips_production_bot_only_retention_policy
        set enabled = false, canary_batch_id = null, canary_confirmation = null,
            activation_go_at = null, activation_confirmation = null, activated_at = null
        where policy_id = 'production-ledger-bot-only-retention-7d-v1';`);
      await tx.unsafe(`update public.chips_production_retention_control
        set enabled = false, max_transactions = 2,
            activated_at = null, activation_confirmation = null
        where control_id is true;`);
      if (existingBatchId) await tx.unsafe("delete from public.chips_ledger_archive_batches where batch_id = $1::bigint;", [existingBatchId]);
      if (escrowBatchId) await tx.unsafe("delete from public.chips_ledger_archive_batches where batch_id = $1::bigint;", [escrowBatchId]);
      if (botBatchId) await tx.unsafe("delete from public.chips_ledger_archive_batches where batch_id = $1::bigint;", [botBatchId]);
      await tx.unsafe("delete from public.chips_transaction_idempotency where transaction_id = $1::uuid;", [existingTransactionId]);
      await tx.unsafe("delete from public.chips_entries where transaction_id = $1::uuid;", [existingTransactionId]);
      await tx.unsafe("delete from public.chips_transactions where id = $1::uuid;", [existingTransactionId]);
      await tx.unsafe("delete from public.chips_transaction_idempotency where transaction_id = $1::uuid;", [botTransactionId]);
      await tx.unsafe("delete from public.chips_entries where transaction_id = $1::uuid;", [botTransactionId]);
      await tx.unsafe("delete from public.chips_transactions where id = $1::uuid;", [botTransactionId]);
      await tx.unsafe("delete from public.poker_requests where table_id = $1::uuid;", [humanTableId]);
      await tx.unsafe("delete from public.poker_state where table_id = $1::uuid;", [humanTableId]);
      await tx.unsafe("delete from public.poker_tables where id in ($1::uuid, $2::uuid, $3::uuid, $4::uuid);", [existingTableId, humanTableId, escrowTableId, botTableId]);
      await tx.unsafe("delete from public.chips_accounts where id in ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::uuid, $6::uuid);", [existingSystemAccountId, existingEscrowAccountId, humanEscrowAccountId, escrowAccountId, botSystemAccountId, botEscrowAccountId]);
    });
  }
};

async function assertProductionClosedHumanAutomaticP9273RegistryBinding(sql) {
  const tableId = "00000000-0000-4000-8000-00000000f951";
  const userAccountId = "00000000-0000-4000-8000-00000000f952";
  const escrowAccountId = "00000000-0000-4000-8000-00000000f953";
  const transactionIds = [
    "00000000-0000-4000-8000-00000000f954",
    "00000000-0000-4000-8000-00000000f955",
  ];
  const foreignTransactionId = "00000000-0000-4000-8000-00000000f956";
  const createdAt = ["2026-09-01T00:00:01.000Z", "2026-09-01T00:00:02.000Z"];
  const cutoff = "2026-09-10T00:00:00.000Z";
  const ROLLBACK = new Error("production-closed-human-p9273-rollback");

  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe("set local session_replication_role = 'replica';");
    await tx.unsafe(`insert into public.poker_tables
      (id, status, has_human_participant, bot_only_proof_eligible)
      values ($1::uuid, 'CLOSED', true, false);`, [tableId]);
    await tx.unsafe(`insert into public.chips_accounts
      (id, user_id, system_key, account_type, status, balance, next_entry_seq)
      values ($1::uuid, $2::uuid, null, 'USER', 'active', 100, 1),
             ($3::uuid, null, $4, 'ESCROW', 'active', 0, 1);`, [
      userAccountId,
      primaryUserId,
      escrowAccountId,
      "POKER_TABLE:" + tableId,
    ]);
    await tx.unsafe(`insert into public.poker_state (table_id, version, state)
      values ($1::uuid, 1, '{"phase":"HAND_DONE","handId":""}'::jsonb);`, [tableId]);

    const registryKeys = [
      "join-buyin:" + tableId + ":" + primaryUserId + ":p9273-production",
      "poker:human-terminal-cashout:v1:" + tableId + ":p9273-production",
    ];
    const entryIds = [];
    for (let index = 0; index < transactionIds.length; index += 1) {
      const isBuyIn = index === 0;
      await tx.unsafe(`insert into public.chips_transactions (
          id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
        ) values ($1::uuid, $2, $3::jsonb, $4, $5, $6, $7::uuid, $8::timestamptz);`, [
        transactionIds[index],
        "table:" + tableId,
        JSON.stringify({ tableId }),
        registryKeys[index],
        (isBuyIn ? "a" : "b").repeat(64),
        isBuyIn ? "TABLE_BUY_IN" : "TABLE_CASH_OUT",
        primaryUserId,
        createdAt[index],
      ]);
      const rows = await tx.unsafe(`insert into public.chips_entries
          (transaction_id, account_id, entry_seq, amount, metadata, created_at)
        values ($1::uuid, $2::uuid, $3, $4, '{}'::jsonb, $5::timestamptz),
               ($1::uuid, $6::uuid, $7, $8, '{}'::jsonb, $5::timestamptz)
        returning id::text;`, [
        transactionIds[index],
        userAccountId,
        index + 1,
        isBuyIn ? -100 : 100,
        createdAt[index],
        escrowAccountId,
        index + 1,
        isBuyIn ? 100 : -100,
      ]);
      entryIds.push(...rows.map((row) => row.id));
      await tx.unsafe(`insert into public.chips_transaction_idempotency (
          idempotency_key, transaction_id, payload_hash, tx_type, user_id,
          transaction_created_at, table_id, key_format_version, key_format
        ) values ($1, $2::uuid, $3, $4, $5::uuid, $6::timestamptz,
          $7::uuid, 1, $8);`, [
        registryKeys[index],
        transactionIds[index],
        (isBuyIn ? "a" : "b").repeat(64),
        isBuyIn ? "TABLE_BUY_IN" : "TABLE_CASH_OUT",
        primaryUserId,
        createdAt[index],
        tableId,
        isBuyIn ? "join-buyin" : "poker:human-terminal-cashout:v1",
      ]);
    }

    const hashRows = await tx.unsafe(`select
        public.chips_archive_uuid_ids_sha256($1::uuid[]) as transaction_hash,
        public.chips_archive_bigint_ids_sha256($2::bigint[]) as entry_hash;`, [
      transactionIds,
      entryIds,
    ]);
    const transactionHash = hashRows[0].transaction_hash;
    const entryHash = hashRows[0].entry_hash;
    const compressedSha = "1".repeat(64);
    const rawSha = "2".repeat(64);
    const objectPath = "v1/sha256/" + compressedSha + ".jsonl.gz";
    const batchRows = await tx.unsafe(`insert into public.chips_ledger_archive_batches (
        object_path, project_ref, format_version, source_policy_id, cutoff,
        cursor_end_created_at, cursor_end_id, first_created_at, last_created_at,
        transaction_count, entry_count, tx_types, raw_bytes, compressed_bytes,
        raw_sha256, compressed_sha256, credits, debits, net_amount, status,
        committed_at, archive_proof_verified_at, archived_transaction_ids_sha256,
        archived_entry_ids_sha256
      ) values (
        $1, 'otbqfijerkieoxwpxjnm', 1,
        'production-ledger-closed-human-table-retention-30d-v1',
        $2::timestamptz, $3::timestamptz, $4::uuid, $5::timestamptz,
        $6::timestamptz, 2, 4, '{"TABLE_BUY_IN":1,"TABLE_CASH_OUT":1}'::jsonb,
        200, 200, $7, $8, 200, 200, 0, 'committed', $9::timestamptz,
        $9::timestamptz, $10, $11
      ) returning batch_id;`, [
      objectPath,
      cutoff,
      createdAt[1],
      transactionIds[1],
      createdAt[0],
      createdAt[1],
      rawSha,
      compressedSha,
      createdAt[1],
      transactionHash,
      entryHash,
    ]);
    const batchId = batchRows[0].batch_id;

    await tx.unsafe(`update public.chips_production_retention_control
      set enabled = true, max_transactions = 5000,
          activated_at = $1::timestamptz,
          activation_confirmation = 'Production P9273 fixture'
      where control_id is true;`, [createdAt[1]]);
    await tx.unsafe(`update public.chips_production_closed_human_table_retention_policy
      set enabled = true,
          canary_batch_id = $1::bigint,
          canary_confirmation = 'GO ' || $1::text,
          activation_go_at = $2::timestamptz,
          activation_confirmation = 'ACTIVATE production-ledger-closed-human-table-retention-30d-v1 CANARY ' || $1::text,
          activated_at = $2::timestamptz
      where policy_id = 'production-ledger-closed-human-table-retention-30d-v1';`, [
      batchId,
      createdAt[1],
    ]);
    await tx.unsafe("set local session_replication_role = 'origin';");
    const freshMappingRows = await tx.unsafe(`select
      count(*) filter (where archive_batch_id is null) as fresh_mappings,
      count(*) as registry_rows
      from public.chips_transaction_idempotency
      where transaction_id = any($1::uuid[]);`, [transactionIds]);
    assert.equal(Number(freshMappingRows[0].fresh_mappings), 2, "Production fresh fixture must start with NULL archive mappings");
    assert.equal(Number(freshMappingRows[0].registry_rows), 2, "Production fresh fixture must contain the complete registry identity set");


    const executeRows = await tx.unsafe(`select public.chips_auto_prune_closed_human_table_archive_batch(
      $1, $2::uuid[], $3::bigint[], $4::uuid
    ) as result;`, [objectPath, transactionIds, entryIds, tableId]);
    assert.equal(executeRows[0].result.state, "pruned", "Production fresh NULL registry mappings must prune");

    const postExecuteRows = await tx.unsafe(`select
      (select count(*) from public.chips_transactions where id = any($1::uuid[])) as hot_transactions,
      (select count(*) from public.chips_entries where transaction_id = any($1::uuid[])) as hot_entries,
      (select count(*) from public.chips_transaction_idempotency where transaction_id = any($1::uuid[])) as registry_rows,
      (select count(*) from public.chips_transaction_idempotency
        where transaction_id = any($1::uuid[]) and archive_batch_id = $2::bigint) as mapped_rows
      ;`, [transactionIds, batchId]);
    assert.equal(Number(postExecuteRows[0].hot_transactions), 0);
    assert.equal(Number(postExecuteRows[0].hot_entries), 0);
    assert.equal(Number(postExecuteRows[0].registry_rows), 2);
    assert.equal(Number(postExecuteRows[0].mapped_rows), 2);

    const retryRows = await tx.unsafe(`select public.chips_auto_prune_closed_human_table_archive_batch(
      $1, $2::uuid[], $3::bigint[], $4::uuid
    ) as result;`, [objectPath, transactionIds, entryIds, tableId]);
    assert.equal(retryRows[0].result.state, "already_pruned", "Production retry must be already_pruned");

    const foreignCompressedSha = "3".repeat(64);
    const foreignObjectPath = "v1/sha256/" + foreignCompressedSha + ".jsonl.gz";
    await tx.unsafe(`insert into public.chips_ledger_archive_batches (
        object_path, project_ref, format_version, source_policy_id, cutoff,
        transaction_count, entry_count, tx_types, raw_bytes, compressed_bytes,
        raw_sha256, compressed_sha256, credits, debits, net_amount, status,
        committed_at
      ) values (
        $1, 'otbqfijerkieoxwpxjnm', 1,
        'production-ledger-closed-human-table-retention-30d-v1',
        $2::timestamptz, 1, 1, '{"TABLE_BUY_IN":1}'::jsonb, 1, 1,
        $3, $4, 1, 1, 0, 'committed', $5::timestamptz
      );`, [
      foreignObjectPath,
      cutoff,
      "4".repeat(64),
      foreignCompressedSha,
      createdAt[1],
    ]);
    await tx.unsafe(`insert into public.chips_transaction_idempotency (
        idempotency_key, transaction_id, payload_hash, tx_type, user_id,
        transaction_created_at, archive_batch_id, table_id, key_format_version, key_format
      ) values (
        'p9273-production-foreign', $1::uuid, $6, 'TABLE_BUY_IN',
        $2::uuid, $3::timestamptz, $4::bigint, $5::uuid, 1, 'fixture'
      );`, [
      foreignTransactionId,
      primaryUserId,
      createdAt[0],
      batchId,
      tableId,
      "5".repeat(64),
    ]);

    await tx.unsafe("savepoint production_p9273_foreign_mapping;");
    let caught = null;
    try {
      await tx.unsafe(`select public.chips_auto_prune_closed_human_table_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::uuid
      );`, [foreignObjectPath, [foreignTransactionId], ["9999991"], tableId]);
    } catch (error) {
      caught = error;
    }
    assert.equal(caught?.code, "P9273", "Production foreign registry mapping must be rejected");
    await tx.unsafe("rollback to savepoint production_p9273_foreign_mapping;");
    await tx.unsafe("release savepoint production_p9273_foreign_mapping;");

    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertProductionQuarantineContract(sql, {
  productionMigrationDir,
  p1File,
  fixtureSql,
  canonicalProductionSystemIdentifier,
  fixtureSystemIdentifier,
}) {
  const existingUserId = primaryUserId;
  const existingUserAccountId = "00000000-0000-4000-8000-00000000e991";
  await sql.unsafe(`
    insert into public.chips_accounts (id, user_id, account_type, status, balance, next_entry_seq)
    values ('${existingUserAccountId}', '${existingUserId}', 'USER', 'active', 500, 1)
    on conflict (id) do nothing;
  `);

  const assertNoQuarantineDdl = async () => {
    const tableCheck = await sql.unsafe(`
      select count(*) as c from pg_class
      where relnamespace = 'public'::regnamespace
        and relname in ('poker_access_policy', 'poker_bot_tier_policy');
    `);
    assert.equal(Number(tableCheck[0].c), 0, "No quarantine tables must exist after rejected preflight");

    const columnCheck = await sql.unsafe(`
      select count(*) as c from pg_catalog.pg_attribute
      where attrelid = 'public.chips_accounts'::pg_catalog.regclass
        and attname in (
          'poker_auto_class', 'poker_access_override', 'poker_access_revision',
          'poker_auto_slow_at', 'poker_access_updated_at', 'poker_access_updated_by'
        )
        and not attisdropped;
    `);
    assert.equal(Number(columnCheck[0].c), 0, "No quarantine columns on chips_accounts must exist after rejected preflight");

    const tableColCheck = await sql.unsafe(`
      select count(*) as c from pg_catalog.pg_attribute
      where attrelid = 'public.poker_tables'::pg_catalog.regclass
        and attname = 'is_slow_only'
        and not attisdropped;
    `);
    assert.equal(Number(tableColCheck[0].c), 0, "is_slow_only column must not exist after rejected preflight");

    const poolCheck = await sql.unsafe(`
      select count(*) as c from public.chips_accounts
      where account_type = 'SYSTEM'
        and (
          system_key like 'POKER_BOT_BANKROLL_%'
          or system_key like 'POKER_BOT_SLOW_BANKROLL_%'
        );
    `);
    assert.equal(Number(poolCheck[0].c), 0, "No new quarantine pool accounts must exist after rejected preflight");
  };

  // 1. Missing schema_migrations table fails closed before DDL
  await sql.unsafe("drop schema if exists supabase_migrations cascade;");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /Production schema migrations table supabase_migrations\.schema_migrations is missing/i.test(err?.message || ""),
    "P1 must fail closed if supabase_migrations.schema_migrations is missing",
  );
  await sql.unsafe("rollback;");
  await assertNoQuarantineDdl();

  // Create schema_migrations table
  await sql.unsafe(`
    create schema if not exists supabase_migrations;
    create table if not exists supabase_migrations.schema_migrations (
      version text primary key,
      inserted_at timestamptz not null default now()
    );
  `);

  // 2. Missing E1/E2 entries fail closed before DDL
  // 2a. Missing E1 (only E2 present)
  await sql.unsafe("insert into supabase_migrations.schema_migrations (version) values ('20260914091000');");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /Production schema migrations prerequisite versions E1\/E2 are missing/i.test(err?.message || ""),
    "P1 must fail closed if prerequisite version E1 is missing",
  );
  await sql.unsafe("rollback;");
  await assertNoQuarantineDdl();

  // 2b. Missing E2 (only E1 present)
  await sql.unsafe("delete from supabase_migrations.schema_migrations;");
  await sql.unsafe("insert into supabase_migrations.schema_migrations (version) values ('20260914090000');");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /Production schema migrations prerequisite versions E1\/E2 are missing/i.test(err?.message || ""),
    "P1 must fail closed if prerequisite version E2 is missing",
  );
  await sql.unsafe("rollback;");
  await assertNoQuarantineDdl();

  // 3. Pre-recorded P1 (20260929201500) upon unapplied schema fails closed as drift
  await sql.unsafe("insert into supabase_migrations.schema_migrations (version) values ('20260914091000'), ('20260929201500');");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /version 20260929201500 is already recorded/i.test(err?.message || ""),
    "P1 must fail closed if P1 version is already recorded without schema applied",
  );
  await sql.unsafe("rollback;");
  await assertNoQuarantineDdl();

  // Remove pre-recorded P1; now E1 and E2 are properly present
  await sql.unsafe("delete from supabase_migrations.schema_migrations where version = '20260929201500';");

  // 4. Missing POKER_BOT_BANKROLL prerequisite must fail closed before DDL
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /Required existing POKER_BOT_BANKROLL account is missing/i.test(err?.message || ""),
    "P1 must fail closed if required POKER_BOT_BANKROLL is missing",
  );
  await sql.unsafe("rollback;");
  await assertNoQuarantineDdl();

  // Provision POKER_BOT_BANKROLL to represent production baseline (1,000,490 CH)
  const existingBotBankrollId = "00000000-0000-4000-8000-00000000e992";
  await sql.unsafe(`
    insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
    values ('${existingBotBankrollId}', 'SYSTEM', 'POKER_BOT_BANKROLL', 'active', 1000490, 1)
    on conflict (id) do nothing;
  `);

  // 5. Wrong project ref must fail closed before DDL
  await sql.unsafe("set chips.production_project_ref = 'wrong-ref';");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /identity preflight failed/i.test(err?.message || ""),
    "P1 must fail closed on invalid project ref",
  );
  await sql.unsafe("rollback;");
  await assertNoQuarantineDdl();
  await sql.unsafe("set chips.production_project_ref = 'otbqfijerkieoxwpxjnm';");

  // 6. Mismatched system identifier must fail closed before DDL
  const rawP1Sql = fs.readFileSync(path.join(productionMigrationDir, p1File), "utf8");
  if (fixtureSystemIdentifier !== canonicalProductionSystemIdentifier) {
    await assert.rejects(
      () => sql.unsafe(rawP1Sql),
      (err) => err?.code === "P8910" && /identity preflight failed/i.test(err?.message || ""),
      "P1 must fail closed on mismatched system identifier",
    );
    await sql.unsafe("rollback;");
    await assertNoQuarantineDdl();
  }

  // 7. Unexpected partial / drifted #1018 schema must fail closed
  await sql.unsafe("create table public.poker_access_policy (dummy int);");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /unexpected drifted state/i.test(err?.message || ""),
    "P1 must fail closed if partial #1018 schema already exists",
  );
  await sql.unsafe("rollback;");
  await sql.unsafe("drop table if exists public.poker_access_policy;");
  await assertNoQuarantineDdl();

  // 7b. Unexpected drifted higher-tier pool account must fail closed
  await sql.unsafe("insert into public.chips_accounts (account_type, system_key, status, balance) values ('SYSTEM', 'POKER_BOT_BANKROLL_1000', 'active', 0);");
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /unexpected drifted state/i.test(err?.message || ""),
    "P1 must fail closed if higher-tier quarantine pool account already exists as drift",
  );
  await sql.unsafe("rollback;");
  await sql.unsafe("delete from public.chips_accounts where system_key = 'POKER_BOT_BANKROLL_1000';");
  await assertNoQuarantineDdl();

  // Record baseline counts before applying P1
  const txCountBefore = Number((await sql.unsafe("select count(*) as c from public.chips_transactions;"))[0].c);
  const entryCountBefore = Number((await sql.unsafe("select count(*) as c from public.chips_entries;"))[0].c);
  const tableCountBefore = Number((await sql.unsafe("select count(*) as c from public.poker_tables;"))[0].c);

  // 5. Apply valid P1
  await sql.unsafe(fixtureSql(p1File));

  // 6. Zero financial transactions, entries, or poker tables created by P1
  const txCountAfter = Number((await sql.unsafe("select count(*) as c from public.chips_transactions;"))[0].c);
  const entryCountAfter = Number((await sql.unsafe("select count(*) as c from public.chips_entries;"))[0].c);
  const tableCountAfter = Number((await sql.unsafe("select count(*) as c from public.poker_tables;"))[0].c);
  assert.equal(txCountAfter, txCountBefore, "P1 must produce zero chips_transactions");
  assert.equal(entryCountAfter, entryCountBefore, "P1 must produce zero chips_entries");
  assert.equal(tableCountAfter, tableCountBefore, "P1 must produce zero poker_tables");

  // 7. Existing USER rows receive NORMAL/AUTO defaults without a financial write
  const userAccountRows = await sql.unsafe(`
    select poker_auto_class, poker_access_override, poker_access_revision, balance
    from public.chips_accounts
    where id = '${existingUserAccountId}';
  `);
  assert.equal(userAccountRows[0].poker_auto_class, "NORMAL");
  assert.equal(userAccountRows[0].poker_access_override, "AUTO");
  assert.equal(Number(userAccountRows[0].poker_access_revision), 1);
  assert.equal(Number(userAccountRows[0].balance), 500, "User balance must remain unchanged after P1");

  // 8. Existing POKER_BOT_BANKROLL preserved byte-for-byte; 21 new pools provisioned at balance 0
  const botAccounts = await sql.unsafe(`
    select system_key, balance, status, id
    from public.chips_accounts
    where account_type = 'SYSTEM'
      and (
        system_key = 'POKER_BOT_BANKROLL'
        or system_key like 'POKER_BOT_BANKROLL_%'
        or system_key like 'POKER_BOT_SLOW_BANKROLL_%'
      )
    order by system_key;
  `);
  assert.equal(botAccounts.length, 22, "Exactly 22 bot accounts must exist (1 preserved + 21 provisioned)");
  const botAccountMap = new Map(botAccounts.map((a) => [a.system_key, a]));
  assert.equal(botAccountMap.get("POKER_BOT_BANKROLL")?.id, existingBotBankrollId, "POKER_BOT_BANKROLL ID must be preserved");
  assert.equal(Number(botAccountMap.get("POKER_BOT_BANKROLL")?.balance), 1000490, "POKER_BOT_BANKROLL balance must be preserved");
  assert.equal(botAccountMap.get("POKER_BOT_BANKROLL")?.status, "active");
  for (const account of botAccounts) {
    if (account.system_key === "POKER_BOT_BANKROLL") continue;
    assert.equal(Number(account.balance), 0, `${account.system_key} must be provisioned at 0`);
    assert.equal(account.status, "active", `${account.system_key} status must be active`);
  }

  // 9. Access policy singleton shape and values
  const accessPolicyRows = await sql.unsafe(`
    select id, slow_threshold_ch, slow_hysteresis_bps, slow_recovery_threshold_ch, revision
    from public.poker_access_policy;
  `);
  assert.equal(accessPolicyRows.length, 1, "poker_access_policy must have exactly 1 row");
  assert.equal(Number(accessPolicyRows[0].id), 1);
  assert.equal(Number(accessPolicyRows[0].slow_threshold_ch), 1000000000, "slow_threshold_ch default must be 1,000,000,000");
  assert.equal(Number(accessPolicyRows[0].slow_hysteresis_bps), 500, "slow_hysteresis_bps default must be 500 bps");
  assert.equal(Number(accessPolicyRows[0].slow_recovery_threshold_ch), 950000000, "slow_recovery_threshold_ch derived must be 950,000,000");
  assert.equal(Number(accessPolicyRows[0].revision), 1, "initial revision must be 1");

  // 10. Tier policies exist disabled for all 11 canonical tiers
  const tierPolicyRows = await sql.unsafe(`
    select buy_in, enabled, normal_refill_threshold_ch, normal_refill_amount_ch,
           slow_refill_threshold_ch, slow_refill_amount_ch, revision
    from public.poker_bot_tier_policy
    order by buy_in;
  `);
  assert.deepEqual(tierPolicyRows.map((r) => Number(r.buy_in)), [
    100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000, 5000000, 10000000
  ]);
  assert.equal(tierPolicyRows.length, 11);
  assert.equal(tierPolicyRows.every((r) => r.enabled === false), true, "All tier policies must be disabled in P1");
  assert.equal(tierPolicyRows.every((r) => Number(r.revision) === 1), true, "Tier policy revision must be 1");
  const tierPolicyMap = new Map(tierPolicyRows.map((r) => [Number(r.buy_in), r]));
  assert.equal(Number(tierPolicyMap.get(100).normal_refill_threshold_ch), 2000);
  assert.equal(Number(tierPolicyMap.get(100).normal_refill_amount_ch), 5000);
  assert.equal(Number(tierPolicyMap.get(100).slow_refill_threshold_ch), 1000);
  assert.equal(Number(tierPolicyMap.get(100).slow_refill_amount_ch), 2000);
  assert.equal(Number(tierPolicyMap.get(500).normal_refill_threshold_ch), 5000);
  assert.equal(Number(tierPolicyMap.get(500).normal_refill_amount_ch), 10000);
  assert.equal(Number(tierPolicyMap.get(500).slow_refill_threshold_ch), 2000);
  assert.equal(Number(tierPolicyMap.get(500).slow_refill_amount_ch), 5000);
  assert.equal(Number(tierPolicyMap.get(1000).normal_refill_threshold_ch), 10000);
  assert.equal(Number(tierPolicyMap.get(1000).normal_refill_amount_ch), 20000);
  assert.equal(Number(tierPolicyMap.get(1000).slow_refill_threshold_ch), 4000);
  assert.equal(Number(tierPolicyMap.get(1000).slow_refill_amount_ch), 10000);
  assert.equal(Number(tierPolicyMap.get(10000000).normal_refill_threshold_ch), 100000000);
  assert.equal(Number(tierPolicyMap.get(10000000).normal_refill_amount_ch), 200000000);
  assert.equal(Number(tierPolicyMap.get(10000000).slow_refill_threshold_ch), 40000000);
  assert.equal(Number(tierPolicyMap.get(10000000).slow_refill_amount_ch), 100000000);

  // 11. FORCE_RESTRICTED satisfies final override CHECK constraint
  await sql.unsafe(`
    update public.chips_accounts
    set poker_access_override = 'FORCE_RESTRICTED'
    where id = '${existingUserAccountId}';
  `);
  const restrictedRow = await sql.unsafe(`select poker_access_override from public.chips_accounts where id = '${existingUserAccountId}';`);
  assert.equal(restrictedRow[0].poker_access_override, "FORCE_RESTRICTED");

  await assert.rejects(
    () => sql.unsafe(`update public.chips_accounts set poker_access_override = 'INVALID_OVERRIDE' where id = '${existingUserAccountId}';`),
    (err) => err?.code === "23514",
    "Invalid poker_access_override must fail CHECK constraint",
  );

  // 12. Sticky is_slow_only cannot revert true -> false
  const testTableId = "00000000-0000-4000-8000-00000000e993";
  await sql.unsafe(`
    insert into public.poker_tables (id, status, is_slow_only)
    values ('${testTableId}', 'OPEN', false);
  `);
  await sql.unsafe(`update public.poker_tables set is_slow_only = true where id = '${testTableId}';`);
  const slowTableRow = await sql.unsafe(`select is_slow_only from public.poker_tables where id = '${testTableId}';`);
  assert.equal(slowTableRow[0].is_slow_only, true);

  await assert.rejects(
    () => sql.unsafe(`update public.poker_tables set is_slow_only = false where id = '${testTableId}';`),
    (err) => err?.code === "P1018" && /is_slow_only is one-way/i.test(err?.message || ""),
    "Reverting is_slow_only from true to false must fail with P1018",
  );
  await sql.unsafe(`delete from public.poker_tables where id = '${testTableId}';`);

  // 13. Required indexes and RLS
  const indexRows = await sql.unsafe(`
    select indexname from pg_indexes
    where schemaname = 'public'
      and indexname in (
        'poker_seats_user_id_active_human_idx',
        'poker_tables_created_by_pending_standard_idx',
        'chips_transactions_poker_table_id_idx',
        'chips_transactions_poker_pool_bucket_uidx'
      );
  `);
  assert.equal(indexRows.length, 4, "All 4 #1018 indexes must exist");

  const rlsRows = await sql.unsafe(`
    select relname, relrowsecurity from pg_class
    where relnamespace = 'public'::regnamespace
      and relname in ('poker_access_policy', 'poker_bot_tier_policy');
  `);
  assert.equal(rlsRows.every((r) => r.relrowsecurity === true), true, "RLS must be enabled on policy tables");

  // 14. History: only P1 recorded; 5 Stage versions are intentional gaps
  const migrationHistory = await sql.unsafe(`
    select version from supabase_migrations.schema_migrations
    where version in (
      '20260929201500',
      '20260927100000',
      '20260927110000',
      '20260929130000',
      '20260929163000',
      '20260930075513'
    );
  `);
  const recordedVersions = new Set(migrationHistory.map((r) => r.version));
  assert.equal(recordedVersions.has("20260929201500"), true, "P1 version must be recorded");
  assert.equal(recordedVersions.has("20260927100000"), false, "Stage version 20260927100000 must not be recorded");
  assert.equal(recordedVersions.has("20260927110000"), false, "Stage version 20260927110000 must not be recorded");
  assert.equal(recordedVersions.has("20260929130000"), false, "Stage version 20260929130000 must not be recorded");
  assert.equal(recordedVersions.has("20260929163000"), false, "Stage version 20260929163000 must not be recorded");
  assert.equal(recordedVersions.has("20260930075513"), false, "Stage version 20260930075513 must not be recorded");

  // 15. Re-running P1 fails closed because version 20260929201500 is already recorded
  await assert.rejects(
    () => sql.unsafe(fixtureSql(p1File)),
    (err) => err?.code === "P8910" && /version 20260929201500 is already recorded/i.test(err?.message || ""),
    "Re-running P1 must fail closed because P1 version is already recorded",
  );
  await sql.unsafe("rollback;");

  // Clean up fixture-only rows and history schema
  await sql.unsafe(`delete from public.chips_accounts where id in ('${existingUserAccountId}', '${existingBotBankrollId}');`);
  await sql.unsafe("drop schema if exists supabase_migrations cascade;");
}

const ensureGenesisFixture = async (sql) => {
  await sql`
    insert into public.chips_accounts (account_type, system_key, status, balance, next_entry_seq)
    select 'SYSTEM', 'GENESIS', 'active', 0, 1
    where not exists (
      select 1 from public.chips_accounts where account_type = 'SYSTEM' and system_key = 'GENESIS'
    );
  `;
};

const withLedger = async () => {
  const module = await import("../../netlify/functions/_shared/chips-ledger.mjs");
  return module;
};

async function expectInsufficientBuyIn(sql) {
  const { postTransaction } = await withLedger();
  const key = `buyin-${Date.now()}`;
  try {
    await postTransaction({
      userId: primaryUserId,
      txType: "BUY_IN",
      idempotencyKey: key,
      entries: [
        { accountType: "USER", amount: 10 },
        { accountType: "SYSTEM", systemKey: "TREASURY", amount: -10 },
      ],
      createdBy: null,
    });
    assert.fail("BUY_IN should fail when treasury is empty");
  } catch (error) {
    const message = (error?.message || "").toLowerCase();
    assert.ok(message.includes("insufficient_funds"), "Error should report insufficient_funds");
    assert.equal(error?.code, "P0001", "Insufficient funds should surface with P0001");
  }
}

async function expectInvalidMetadata(sql) {
  const { postTransaction } = await withLedger();
  const key = `badmeta-${Date.now()}`;
  const before = await systemBalances(sql, "TREASURY");
  const circular = {};
  circular.self = circular;
  let caught = null;
  try {
    await postTransaction({
      userId: primaryUserId,
      txType: "BUY_IN",
      idempotencyKey: key,
      metadata: circular,
      entries: [
        { accountType: "USER", amount: 1 },
        { accountType: "SYSTEM", systemKey: "TREASURY", amount: -1 },
      ],
      createdBy: null,
    });
  } catch (error) {
    caught = error;
  }

  assert.ok(caught, "Circular metadata must reject the transaction");
  assert.equal(caught?.status, 400, "Invalid metadata should surface as bad request");
  assert.equal(caught?.code, "invalid_metadata", "Invalid metadata should map to invalid_metadata");
  const after = await systemBalances(sql, "TREASURY");
  assert.equal(after, before, "Balances must remain unchanged when metadata is invalid");
  const txRows = await sql`
    select count(*) as count
    from public.chips_transactions
    where idempotency_key = ${key};
  `;
  assert.equal(Number(txRows?.[0]?.count || 0), 0, "Invalid metadata must not create a transaction");
}

async function expectInvalidEntryMetadata(sql) {
  const { postTransaction } = await withLedger();
  const key = `bad-entry-meta-${Date.now()}`;
  const before = await systemBalances(sql, "TREASURY");
  let caught = null;
  try {
    await postTransaction({
      userId: primaryUserId,
      txType: "BUY_IN",
      idempotencyKey: key,
      metadata: {},
      entries: [
        { accountType: "USER", amount: 1, metadata: { a: 1n } },
        { accountType: "SYSTEM", systemKey: "TREASURY", amount: -1 },
      ],
      createdBy: null,
    });
  } catch (error) {
    caught = error;
  }

  assert.ok(caught, "Non-serializable entry metadata must reject the transaction");
  assert.equal(caught?.status, 400, "Invalid entry metadata should surface as bad request");
  assert.equal(caught?.code, "invalid_entry_metadata", "Entry metadata should map to invalid_entry_metadata");
  const after = await systemBalances(sql, "TREASURY");
  assert.equal(after, before, "Balances must remain unchanged when entry metadata is invalid");
  const txRows = await sql`
    select count(*) as count
    from public.chips_transactions
    where idempotency_key = ${key};
  `;
  assert.equal(Number(txRows?.[0]?.count || 0), 0, "Invalid entry metadata must not create a transaction");
}

async function expectInvalidMetadataShape(sql) {
  const { postTransaction } = await withLedger();
  const shapes = [[], "x"];
  for (let i = 0; i < shapes.length; i += 1) {
    const key = `badmeta-shape-${i}-${Date.now()}`;
    const before = await systemBalances(sql, "TREASURY");
    let caught = null;
    try {
      await postTransaction({
        userId: primaryUserId,
        txType: "BUY_IN",
        idempotencyKey: key,
        metadata: shapes[i],
        entries: [
          { accountType: "USER", amount: 1 },
          { accountType: "SYSTEM", systemKey: "TREASURY", amount: -1 },
        ],
        createdBy: null,
      });
    } catch (error) {
      caught = error;
    }

    assert.ok(caught, "Non-object metadata must reject the transaction");
    assert.equal(caught?.status, 400, "Invalid metadata shape should surface as bad request");
    assert.equal(caught?.code, "invalid_metadata", "Invalid metadata should map to invalid_metadata");
    const after = await systemBalances(sql, "TREASURY");
    assert.equal(after, before, "Balances must remain unchanged when metadata shape is invalid");
    const txRows = await sql`
      select count(*) as count
      from public.chips_transactions
      where idempotency_key = ${key};
    `;
    assert.equal(Number(txRows?.[0]?.count || 0), 0, "Invalid metadata shape must not create a transaction");
  }
}

async function expectInvalidEntryMetadataShape(sql) {
  const { postTransaction } = await withLedger();
  const shapes = [[], "x"];
  for (let i = 0; i < shapes.length; i += 1) {
    const key = `bad-entry-shape-${i}-${Date.now()}`;
    const before = await systemBalances(sql, "TREASURY");
    let caught = null;
    try {
      await postTransaction({
        userId: primaryUserId,
        txType: "BUY_IN",
        idempotencyKey: key,
        metadata: {},
        entries: [
          { accountType: "USER", amount: 1, metadata: shapes[i] },
          { accountType: "SYSTEM", systemKey: "TREASURY", amount: -1 },
        ],
        createdBy: null,
      });
    } catch (error) {
      caught = error;
    }

    assert.ok(caught, "Non-object entry metadata must reject the transaction");
    assert.equal(caught?.status, 400, "Invalid entry metadata shape should surface as bad request");
    assert.equal(caught?.code, "invalid_entry_metadata", "Entry metadata should map to invalid_entry_metadata");
    const after = await systemBalances(sql, "TREASURY");
    assert.equal(after, before, "Balances must remain unchanged when entry metadata shape is invalid");
    const txRows = await sql`
      select count(*) as count
      from public.chips_transactions
      where idempotency_key = ${key};
    `;
    assert.equal(Number(txRows?.[0]?.count || 0), 0, "Invalid entry metadata shape must not create a transaction");
  }
}

async function expectIdempotentReplaySamePayload(sql) {
  const { postTransaction } = await withLedger();
  const key = `idem-same-${Date.now()}`;
  const amount = 15;
  const beforeTreasury = await systemBalances(sql, "TREASURY");
  const beforeSeq = await accountNextSeq(sql, "TREASURY");
  const first = await postTransaction({
    userId: idempotentUserId,
    txType: "BUY_IN",
    idempotencyKey: key,
    entries: [
      { accountType: "USER", amount },
      { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
    ],
    createdBy: null,
  });

  const afterFirstSeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterFirstSeq, beforeSeq + 1, "First idempotent call should advance TREASURY sequence once");
  const firstEntries = await sql`
    select account_id, amount, entry_seq
    from public.chips_entries
    where transaction_id = ${first.transaction.id}
    order by entry_seq;
  `;

  const second = await postTransaction({
    userId: idempotentUserId,
    txType: "BUY_IN",
    idempotencyKey: key,
    entries: [
      { accountType: "USER", amount },
      { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
    ],
    createdBy: null,
  });

  const afterSecondSeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterSecondSeq, afterFirstSeq, "Idempotent replay must not advance TREASURY sequence");
  const secondEntries = await sql`
    select account_id, amount, entry_seq
    from public.chips_entries
    where transaction_id = ${second.transaction.id}
    order by entry_seq;
  `;

  assert.equal(first?.transaction?.id, second?.transaction?.id, "Idempotent replay should return same transaction");
  const afterTreasury = await systemBalances(sql, "TREASURY");
  assert.equal(afterTreasury, beforeTreasury - amount, "Treasury should only be charged once for idempotent replay");
  const entryCountRows = await sql`
    select count(*) as count
    from public.chips_entries
    where transaction_id = ${first.transaction.id};
  `;
  assert.equal(Number(entryCountRows?.[0]?.count || 0), 2, "Idempotent replay must keep single set of entries");

  const pluck = (row) => ({
    account_id: row.account_id,
    amount: Number(row.amount || 0),
    entry_seq: Number(row.entry_seq || 0),
  });
  assert.deepEqual(
    secondEntries.map(pluck),
    firstEntries.map(pluck),
    "Replay response must match original entries"
  );

  const normalizeResp = (row) => ({
    account_id: row.account_id,
    amount: Number(row.amount || 0),
    entry_seq: Number(row.entry_seq || 0),
  });
  assert.deepEqual(
    (second.entries || []).map(normalizeResp),
    (first.entries || []).map(normalizeResp),
    "Idempotent replay must return identical snapshot entries"
  );

  return { amountSpent: amount, treasurySeqDelta: afterFirstSeq - beforeSeq };
}

async function expectIdempotentReplayDifferentPayload(sql) {
  const { postTransaction } = await withLedger();
  const key = `idem-conflict-${Date.now()}`;
  const amount = 5;
  const beforeTreasury = await systemBalances(sql, "TREASURY");
  const beforeSeq = await accountNextSeq(sql, "TREASURY");

  const first = await postTransaction({
    userId: conflictUserId,
    txType: "BUY_IN",
    idempotencyKey: key,
    entries: [
      { accountType: "USER", amount },
      { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
    ],
    createdBy: null,
  });

  const afterFirstSeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterFirstSeq, beforeSeq + 1, "First conflict call should advance TREASURY sequence once");
  const firstEntries = await sql`
    select account_id, amount, entry_seq
    from public.chips_entries
    where transaction_id = ${first.transaction.id}
    order by entry_seq;
  `;

  let caught = null;
  try {
    await postTransaction({
      userId: conflictUserId,
      txType: "BUY_IN",
      idempotencyKey: key,
      entries: [
        { accountType: "USER", amount: amount + 1 },
        { accountType: "SYSTEM", systemKey: "TREASURY", amount: -(amount + 1) },
      ],
      createdBy: null,
    });
  } catch (error) {
    caught = error;
  }

  assert.ok(caught, "Different payload must raise idempotency conflict");
  assert.equal(caught?.status, 409, "Idempotency conflict should surface with 409");
  const afterTreasury = await systemBalances(sql, "TREASURY");
  assert.equal(afterTreasury, beforeTreasury - amount, "Conflict replay should not re-apply balances");
  const afterSecondSeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterSecondSeq, afterFirstSeq, "Conflict replay must not advance TREASURY sequence");
  const entryCountRows = await sql`
    select count(*) as count
    from public.chips_entries
    where transaction_id = ${first.transaction.id};
  `;
  assert.equal(Number(entryCountRows?.[0]?.count || 0), 2, "Conflict replay must retain original entries only");

  const entryRows = await sql`
    select account_id, amount, entry_seq
    from public.chips_entries
    where transaction_id = ${first.transaction.id}
    order by entry_seq;
  `;
  const pluck = (row) => ({
    account_id: row.account_id,
    amount: Number(row.amount || 0),
    entry_seq: Number(row.entry_seq || 0),
  });
  assert.deepEqual(
    entryRows.map(pluck),
    firstEntries.map(pluck),
    "Conflict replay must keep original entry ordering"
  );

  const replayOriginal = await postTransaction({
    userId: conflictUserId,
    txType: "BUY_IN",
    idempotencyKey: key,
    entries: [
      { accountType: "USER", amount },
      { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
    ],
    createdBy: null,
  });
  const afterReplaySeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterReplaySeq, afterSecondSeq, "Replay after conflict must not advance TREASURY sequence");
  assert.equal(
    replayOriginal?.transaction?.id,
    first.transaction.id,
    "Original payload should replay to the original transaction after conflict"
  );

  return { amountSpent: amount, treasurySeqDelta: afterFirstSeq - beforeSeq };
}

async function expectCrossUserIdempotencyConflict(sql) {
  const { postTransaction } = await withLedger();
  const key = `idem-cross-${Date.now()}`;
  const amount = 7;
  const beforeTreasury = await systemBalances(sql, "TREASURY");
  const beforeSeq = await accountNextSeq(sql, "TREASURY");

  const first = await postTransaction({
    userId: idempotentUserId,
    txType: "BUY_IN",
    idempotencyKey: key,
    entries: [
      { accountType: "USER", amount },
      { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
    ],
    createdBy: null,
  });

  const afterFirstSeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterFirstSeq, beforeSeq + 1, "Cross-user first call should advance TREASURY sequence once");

  let caught = null;
  try {
    await postTransaction({
      userId: crossUserId,
      txType: "BUY_IN",
      idempotencyKey: key,
      entries: [
        { accountType: "USER", amount },
        { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
      ],
      createdBy: null,
    });
  } catch (error) {
    caught = error;
  }

  assert.ok(caught, "Cross-user reuse must raise idempotency conflict");
  assert.equal(caught?.status, 409, "Cross-user idempotency conflict should surface with 409");
  const afterTreasury = await systemBalances(sql, "TREASURY");
  assert.equal(afterTreasury, beforeTreasury - amount, "Cross-user conflict must not re-apply balances");
  const afterSecondSeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterSecondSeq, afterFirstSeq, "Cross-user conflict must not advance TREASURY sequence");

  const entryCountRows = await sql`
    select count(*) as count
    from public.chips_entries
    where transaction_id = ${first.transaction.id};
  `;
  assert.equal(Number(entryCountRows?.[0]?.count || 0), 2, "Cross-user conflict must keep original entries only");

  const replayOriginal = await postTransaction({
    userId: idempotentUserId,
    txType: "BUY_IN",
    idempotencyKey: key,
    entries: [
      { accountType: "USER", amount },
      { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
    ],
    createdBy: null,
  });
  assert.equal(
    replayOriginal?.transaction?.id,
    first.transaction.id,
    "Original user replay should still return the original transaction"
  );

  const afterReplaySeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterReplaySeq, afterSecondSeq, "Replay after cross-user conflict must not advance TREASURY sequence");

  return { amountSpent: amount, treasurySeqDelta: afterFirstSeq - beforeSeq };
}

async function expectSuccessfulBuyIn(sql) {
  const { postTransaction, getUserBalance } = await withLedger();
  const key = `buyin-ok-${Date.now()}`;
  const amount = 25;
  let result = null;
  let caught = null;
  const beforeTreasury = await systemBalances(sql, "TREASURY");
  const beforeUser = await getUserBalance(primaryUserId);
  try {
    result = await postTransaction({
      userId: primaryUserId,
      txType: "BUY_IN",
      idempotencyKey: key,
      entries: [
        { accountType: "USER", amount },
        { accountType: "SYSTEM", systemKey: "TREASURY", amount: -amount },
      ],
      createdBy: null,
    });
  } catch (error) {
    caught = error;
  }

  assert.ok(!caught, `BUY_IN should succeed without errors (got ${caught?.code || caught?.message || "unknown"})`);
  assert.notEqual(caught?.code, "27000", "Posting must not raise tuple-already-modified trigger errors");
  assert.ok(result?.transaction?.id, "BUY_IN should record a transaction");
  const balance = await getUserBalance(primaryUserId);
  assert.equal(balance.balance, beforeUser.balance + amount, "User balance should increase by BUY_IN amount");
  const treasury = await systemBalances(sql, "TREASURY");
  assert.equal(treasury, beforeTreasury - amount, "Treasury should decrease by buy-in amount");
  const registryRows = await sql`
    select transaction_id, payload_hash, replay_transaction, replay_entries, replay_completed_at
    from public.chips_transaction_idempotency
    where idempotency_key = ${key};
  `;
  assert.equal(registryRows.length, 1, "New transaction must create one registry row atomically");
  assert.equal(registryRows[0].transaction_id, result.transaction.id, "Registry must preserve transaction id");
  assert.ok(registryRows[0].replay_transaction, "BUY_IN registry replay transaction must be complete");
  assert.ok(registryRows[0].replay_entries, "BUY_IN registry replay entries must be complete");
  assert.ok(registryRows[0].replay_completed_at, "BUY_IN registry replay completion timestamp is required");
  return { amountSpent: amount, treasurySeqDelta: 1 };
}

async function assertSeedSequencing(sql) {
  const txRows = await sql`select id from public.chips_transactions where idempotency_key = ${seedKey} limit 1;`;
  const txId = txRows?.[0]?.id;
  assert.ok(txId, "Seed transaction should exist");

  const entries = await sql`
    select account_id, amount, entry_seq
    from public.chips_entries
    where transaction_id = ${txId}
    order by account_id, entry_seq;
  `;

  assert.equal(entries.length, 2, "Seed transaction must create two entries");
  assert.equal(entries.reduce((sum, row) => sum + Number(row.amount || 0), 0), 0, "Entries must balance to zero");
  entries.forEach((row) => {
    assert.ok(Number(row.entry_seq) > 0, "Entries require positive sequence");
  });

  const accountRows = await sql`
    select system_key, next_entry_seq
    from public.chips_accounts
    where account_type = 'SYSTEM'
      and system_key in ('GENESIS', 'TREASURY', 'POKER_BOT_BANKROLL');
  `;
  const seqByKey = new Map(accountRows.map((row) => [row.system_key, Number(row.next_entry_seq || 0)]));
  assert.equal(seqByKey.get("GENESIS"), 3, "GENESIS next_entry_seq should advance after both genesis allocations");
  assert.equal(seqByKey.get("TREASURY"), 2, "TREASURY next_entry_seq should advance after seed entry");
  assert.equal(seqByKey.get("POKER_BOT_BANKROLL"), 2, "POKER_BOT_BANKROLL next_entry_seq should advance after its seed entry");
}

async function assertBotBankrollSeed(sql) {
  assert.equal(await botBankrollSeedTxCount(sql), 1, "Bounded bot bankroll seed transaction should exist once");
  assert.equal(await botBankrollSeedEntryCount(sql), 2, "Bounded bot bankroll seed must create two entries");
  assert.equal(await systemBalances(sql, "POKER_BOT_BANKROLL"), botBankrollSeedAmount, "Bounded bot bankroll should start with 1,000,000 CH");
  const rows = await sql`
    select a.system_key, e.amount
    from public.chips_entries e
    join public.chips_transactions t on t.id = e.transaction_id
    join public.chips_accounts a on a.id = e.account_id
    where t.idempotency_key = ${botBankrollSeedKey}
    order by a.system_key;
  `;
  assert.deepEqual(rows.map((row) => [row.system_key, Number(row.amount)]), [
    ["GENESIS", -botBankrollSeedAmount],
    ["POKER_BOT_BANKROLL", botBankrollSeedAmount]
  ]);
}

async function assertIdempotencyRegistryParity(sql) {
  const rows = await sql`
    select
      (select count(*) from public.chips_transactions) as transaction_count,
      (select count(*) from public.chips_transaction_idempotency) as registry_count,
      (select count(*)
       from public.chips_transactions t
       left join public.chips_transaction_idempotency r on r.idempotency_key = t.idempotency_key
       where r.idempotency_key is null
          or r.transaction_id <> t.id
          or r.payload_hash <> t.payload_hash
          or r.tx_type <> t.tx_type
          or r.user_id is distinct from t.user_id
          or r.transaction_created_at <> t.created_at) as mismatch_count,
      (select count(*)
       from public.chips_transaction_idempotency r
       join public.chips_transactions t on t.id = r.transaction_id
       where t.tx_type::text in ('BUY_IN', 'CASH_OUT', 'WELCOME_BONUS', 'PROMO_BONUS', 'POKER_REFERRAL_REWARD', 'POKER_MISSION_REWARD', 'POKER_RESCUE_BONUS', 'ADMIN_ADJUST')
         and (r.replay_transaction is null or r.replay_entries is null or r.replay_completed_at is null)) as incomplete_full_replay_count;
  `;
  const row = rows?.[0] || {};
  assert.equal(Number(row.transaction_count), Number(row.registry_count), "Registry row count must match transaction row count");
  assert.equal(Number(row.mismatch_count), 0, "Registry identity must match every transaction");
  assert.equal(Number(row.incomplete_full_replay_count), 0, "Full-replay transaction types require complete snapshots");
  return {
    transactionCount: Number(row.transaction_count),
    registryCount: Number(row.registry_count),
    mismatchCount: Number(row.mismatch_count),
    incompleteFullReplayCount: Number(row.incomplete_full_replay_count),
  };
}

async function expectFrozenLegacyAllowlistHashGuard(sql) {
  const canonicalHash = "611ab69ba8ee160a4957f8fe9514c919b9f4129bc1ea7842778b04d28ea6ca05";
  const allowlistPath = path.join(
    process.cwd(),
    "data/chips-ledger/legacy-stage-allowlist-v1/legacy-stage-allowlist-v1.master.ids",
  );
  const masterIds = fs.readFileSync(allowlistPath, "utf8").trim().split(/\r?\n/);
  assert.equal(masterIds.length, 974, "DB hash regression must use all frozen master UUIDs");
  const canonicalRows = await sql.unsafe(
    "select public.chips_archive_uuid_ids_sha256($1::uuid[]) as hash;",
    [masterIds],
  );
  assert.equal(canonicalRows[0]?.hash, canonicalHash, "checked-in UUID list must match the frozen DB hash");
  const accepted = await sql.unsafe(
    "select public.chips_assert_legacy_stage_allowlist_master_hash($1) as accepted;",
    [canonicalRows[0].hash],
  );
  assert.equal(accepted[0]?.accepted, true, "canonical frozen allowlist hash must be accepted by DB");

  const replacedIds = [...masterIds];
  replacedIds[replacedIds.length - 1] = "ffffffff-ffff-4fff-8fff-ffffffffffff";
  const replacedRows = await sql.unsafe(
    "select public.chips_archive_uuid_ids_sha256($1::uuid[]) as hash;",
    [replacedIds],
  );
  assert.notEqual(replacedRows[0]?.hash, canonicalHash, "one UUID replacement must change the DB-computed hash");
  let caught = null;
  try {
    await sql.unsafe(
      "select public.chips_assert_legacy_stage_allowlist_master_hash($1) as accepted;",
      [replacedRows[0].hash],
    );
  } catch (error) {
    caught = error;
  }
  assert.ok(caught, "DB must reject a master hash produced after replacing one UUID");
  assert.equal(caught?.code, "P8936", "wrong frozen allowlist hash must raise P8936");
}

async function expectSavepointError(tx, savepoint, operation, expectedMessage) {
  assert.match(savepoint, /^[a-z_]+$/);
  await tx.unsafe(`savepoint ${savepoint};`);
  let caught = null;
  try {
    await operation();
  } catch (error) {
    caught = error;
  }
  await tx.unsafe(`rollback to savepoint ${savepoint};`);
  await tx.unsafe(`release savepoint ${savepoint};`);
  assert.match(caught?.message || "", expectedMessage);
}

async function assertArchivePrunerRoleContracts(sql) {
  const hashes = await sql`
    select
      public.chips_archive_uuid_ids_sha256(array[
        '00000000-0000-4000-8000-00000000000a'::uuid,
        '00000000-0000-4000-8000-00000000000b'::uuid
      ]) as transaction_hash,
      public.chips_archive_bigint_ids_sha256(array[1::bigint, 2, 10, 9007199254740993]) as entry_hash;
  `;
  assert.equal(hashes[0].transaction_hash, "726400e7a16ea9e7ca71ee707fb025934613059de29366a5ae7f626256b688fa");
  assert.equal(hashes[0].entry_hash, "58eb8c6b6deb82261f809eb3277a61b010224ae0fe568f199ced00f51f7dd8ac");

  const roleRows = await sql`
    select rolsuper, rolcreatedb, rolcreaterole, rolreplication,
           rolbypassrls, rolcanlogin, rolinherit
      from pg_catalog.pg_roles
      where rolname = 'chips_ledger_archive_pruner';
  `;
  assert.deepEqual(roleRows[0], {
    rolsuper: false,
    rolcreatedb: false,
    rolcreaterole: false,
    rolreplication: false,
    rolbypassrls: false,
    rolcanlogin: false,
    rolinherit: false,
  }, "archive pruner must remain a least-privilege NOLOGIN role");

  const functionOwners = await sql`
    select
      pg_catalog.pg_get_userbyid((
        select proowner from pg_catalog.pg_proc
        where oid = 'public.chips_assert_archive_prune_stage()'::regprocedure
      )) as gate_owner,
      (
        select pg_catalog.pg_get_function_identity_arguments(procedures.oid)
          from pg_catalog.pg_proc procedures
         where procedures.oid = 'public.chips_assert_bot_only_table_lifecycle_gate(uuid,bigint,timestamptz,text[])'::regprocedure
      ) as lifecycle_gate_arguments,
      (
        select coalesce(array_to_string(procedures.proacl, ','), '<default>')
          from pg_catalog.pg_proc procedures
         where procedures.oid = 'public.chips_assert_bot_only_table_lifecycle_gate(uuid,bigint,timestamptz,text[])'::regprocedure
      ) as lifecycle_gate_acl,
      (
        select coalesce(array_to_string(procedures.proconfig, ','), '<none>')
          from pg_catalog.pg_proc procedures
         where procedures.oid = 'public.chips_assert_bot_only_table_lifecycle_gate(uuid,bigint,timestamptz,text[])'::regprocedure
      ) as lifecycle_gate_config,
      pg_catalog.pg_get_userbyid((
        select proowner from pg_catalog.pg_proc
        where oid = 'public.chips_assert_archive_prune_target(text,bigint)'::regprocedure
      )) as target_gate_owner,
      pg_catalog.pg_get_userbyid((
        select proowner from pg_catalog.pg_proc
        where oid = 'public.chips_prune_committed_archive_batch(text,uuid[],bigint[],boolean)'::regprocedure
      )) as prune_owner,
      pg_catalog.pg_get_userbyid((
        select proowner from pg_catalog.pg_proc
        where oid = 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)'::regprocedure
      )) as prune_internal_owner,
      (select proisstrict from pg_catalog.pg_proc
       where oid = 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)'::regprocedure) as prune_internal_strict,
      pg_catalog.to_regclass('public.chips_transaction_idempotency_archive_batch_idx') is not null as archive_mapping_index_exists,
      (
        select pg_catalog.pg_get_indexdef(indexes.indexrelid)
          from pg_catalog.pg_index indexes
          join pg_catalog.pg_class relations on relations.oid = indexes.indexrelid
          join pg_catalog.pg_namespace namespaces on namespaces.oid = relations.relnamespace
         where namespaces.nspname = 'public'
           and relations.relname = 'chips_transaction_idempotency_archive_batch_lookup_idx'
      ) as archive_batch_lookup_index_definition,
      exists (
        select 1
          from pg_catalog.pg_auth_members memberships
          join pg_catalog.pg_roles granted_role on granted_role.oid = memberships.roleid
          join pg_catalog.pg_roles member_role on member_role.oid = memberships.member
          join pg_catalog.pg_roles grantor_role on grantor_role.oid = memberships.grantor
          where granted_role.rolname = 'chips_ledger_archive_pruner'
            and not (
              member_role.rolname = 'postgres'
              and grantor_role.rolname = 'supabase_admin'
              and memberships.admin_option
              and not memberships.inherit_option
              and not memberships.set_option
            )
      ) as unsafe_membership,
      pg_catalog.has_schema_privilege('chips_ledger_archive_pruner', 'public', 'usage') as public_schema_usage,
      pg_catalog.has_schema_privilege('chips_ledger_archive_pruner', 'public', 'create') as public_schema_create;
  `;
  assert.equal(functionOwners[0].gate_owner, "postgres", "read-only Stage identity gate must retain its privileged owner");
  assert.equal(functionOwners[0].lifecycle_gate_arguments, "p_table_id uuid, p_batch_id bigint, p_cutoff timestamp with time zone, p_registry_keys text[]", "lifecycle gate signature must remain unchanged");
  assert.equal(functionOwners[0].lifecycle_gate_acl, "chips_ledger_archive_pruner=X/chips_ledger_archive_pruner", "lifecycle gate ACL must remain pruner-only");
  assert.equal(functionOwners[0].lifecycle_gate_config, "search_path=\"\"", "lifecycle gate search_path must remain empty");
  assert.equal(functionOwners[0].target_gate_owner, "postgres", "target identity gate must retain a privileged owner");
  assert.equal(functionOwners[0].prune_owner, "chips_ledger_archive_pruner", "destructive function must use the NOLOGIN owner");
  assert.equal(functionOwners[0].prune_internal_owner, "chips_ledger_archive_pruner", "internal pruning implementation must use the NOLOGIN owner");
  assert.equal(functionOwners[0].prune_internal_strict, true, "internal pruning implementation must never receive NULL arguments");
  assert.equal(functionOwners[0].archive_mapping_index_exists, false, "initial pruning measurement must not add an archive mapping index");
  assert.match(functionOwners[0].archive_batch_lookup_index_definition, /on public\.chips_transaction_idempotency using btree \(archive_batch_id\)/i, "durable archive-batch lookups must use the exact partial-index column");
  assert.match(functionOwners[0].archive_batch_lookup_index_definition, /where \(archive_batch_id is not null\)/i, "durable archive-batch lookup index must remain partial");
  assert.equal(functionOwners[0].unsafe_membership, false, "only the managed non-inheriting ADMIN membership may remain");
  assert.equal(functionOwners[0].public_schema_usage, true, "pruner needs schema usage for qualified objects");
  assert.equal(functionOwners[0].public_schema_create, false, "temporary schema CREATE must be revoked");

  const acl = await sql`
    select
      has_function_privilege('service_role', 'public.chips_prune_committed_archive_batch(text,uuid[],bigint[],boolean)', 'execute') as service_role_execute,
      has_function_privilege('anon', 'public.chips_prune_committed_archive_batch(text,uuid[],bigint[],boolean)', 'execute') as anon_execute,
      has_function_privilege('authenticated', 'public.chips_prune_committed_archive_batch(text,uuid[],bigint[],boolean)', 'execute') as authenticated_execute,
      has_function_privilege('service_role', 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)', 'execute') as service_role_internal_execute,
      has_function_privilege('anon', 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)', 'execute') as anon_internal_execute,
      has_function_privilege('authenticated', 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)', 'execute') as authenticated_internal_execute,
      has_function_privilege('service_role', 'public.chips_register_archive_id_proof(text,uuid[],bigint[],text,integer,timestamptz,timestamptz,uuid,timestamptz,uuid,timestamptz,timestamptz,jsonb,bigint,bigint,text,text,numeric,numeric,numeric)', 'execute') as service_role_proof_execute,
      has_function_privilege('anon', 'public.chips_register_archive_id_proof(text,uuid[],bigint[],text,integer,timestamptz,timestamptz,uuid,timestamptz,uuid,timestamptz,timestamptz,jsonb,bigint,bigint,text,text,numeric,numeric,numeric)', 'execute') as anon_proof_execute,
      has_function_privilege('authenticated', 'public.chips_register_archive_id_proof(text,uuid[],bigint[],text,integer,timestamptz,timestamptz,uuid,timestamptz,uuid,timestamptz,timestamptz,jsonb,bigint,bigint,text,text,numeric,numeric,numeric)', 'execute') as authenticated_proof_execute,
      has_function_privilege('service_role', 'public.chips_assert_archive_prune_target(text,bigint)', 'execute') as service_role_target_gate_execute,
      has_function_privilege('anon', 'public.chips_assert_archive_prune_target(text,bigint)', 'execute') as anon_target_gate_execute,
      has_function_privilege('authenticated', 'public.chips_assert_archive_prune_target(text,bigint)', 'execute') as authenticated_target_gate_execute,
      exists (
        select 1 from pg_catalog.pg_proc procedures
        cross join lateral pg_catalog.aclexplode(coalesce(procedures.proacl, pg_catalog.acldefault('f', procedures.proowner))) privileges
        where procedures.oid = 'public.chips_prune_committed_archive_batch(text,uuid[],bigint[],boolean)'::regprocedure
          and privileges.grantee = 'postgres'::regrole::oid
          and privileges.privilege_type = 'EXECUTE'
      ) as postgres_execute,
      exists (
        select 1 from pg_catalog.pg_proc procedures
        cross join lateral pg_catalog.aclexplode(coalesce(procedures.proacl, pg_catalog.acldefault('f', procedures.proowner))) privileges
        where procedures.oid = 'public.chips_prune_committed_archive_batch_internal(text,uuid[],bigint[],boolean)'::regprocedure
          and privileges.grantee = 'postgres'::regrole::oid
          and privileges.privilege_type = 'EXECUTE'
      ) as postgres_internal_execute;
  `;
  assert.equal(acl[0].service_role_execute, false, "service_role must not execute the destructive function");
  assert.equal(acl[0].anon_execute, false, "anon must not execute the destructive function");
  assert.equal(acl[0].authenticated_execute, false, "authenticated must not execute the destructive function");
  assert.equal(acl[0].service_role_internal_execute, false, "service_role must not execute the internal destructive function");
  assert.equal(acl[0].anon_internal_execute, false, "anon must not execute the internal destructive function");
  assert.equal(acl[0].authenticated_internal_execute, false, "authenticated must not execute the internal destructive function");
  assert.equal(acl[0].service_role_proof_execute, false, "service_role must not register immutable archive proof");
  assert.equal(acl[0].anon_proof_execute, false, "anon must not register immutable archive proof");
  assert.equal(acl[0].authenticated_proof_execute, false, "authenticated must not register immutable archive proof");
  assert.equal(acl[0].service_role_target_gate_execute, false, "service_role must not call the target identity gate");
  assert.equal(acl[0].anon_target_gate_execute, false, "anon must not call the target identity gate");
  assert.equal(acl[0].authenticated_target_gate_execute, false, "authenticated must not call the target identity gate");
  assert.equal(acl[0].postgres_execute, true, "the explicit operations role must execute the destructive function");
  assert.equal(acl[0].postgres_internal_execute, false, "the operations role must not bypass the NULL-safe wrapper");

  const ROLLBACK = new Error("archive-pruner-probe-rollback");
  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
      returns text language sql security definer set search_path = ''
      as $override$ select '7656985631720456337'::text $override$;`);
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_target(p_project_ref text, p_transaction_count bigint)
      returns text language plpgsql security definer set search_path = ''
      as $override$
      begin
        if p_project_ref = 'krydukthwdvccggbyjfw' and p_transaction_count between 1 and 5000 then
          return '7656985631720456337';
        elsif p_project_ref = 'otbqfijerkieoxwpxjnm' and p_transaction_count between 1 and 2 then
          return '7575202818581710058';
        end if;
        raise exception 'test target gate rejected request';
      end
      $override$;`);
    const tableId = "00000000-0000-4000-8000-00000000b401";
    const escrowId = "00000000-0000-4000-8000-00000000b402";
    const transactionIds = [
      "00000000-0000-4000-8000-00000000b403",
      "00000000-0000-4000-8000-00000000b404",
    ];
    const cursorStartId = "00000000-0000-4000-8000-00000000b400";
    const cutoff = "2026-02-01T00:00:00.123456Z";
    const cursorStartCreatedAt = "2025-12-31T23:59:59.654321Z";
    const createdAt = ["2026-01-01T00:00:00.000001Z", "2026-01-01T00:00:00.000002Z"];
    await tx`insert into public.poker_tables (id, status) values (${tableId}, 'ACTIVE');`;
    await tx`
      insert into public.chips_accounts (id, account_type, system_key, status)
      values (${escrowId}, 'ESCROW', ${`POKER_TABLE:${tableId}`}, 'active');
    `;
    for (let index = 0; index < transactionIds.length; index += 1) {
      await tx.unsafe(`insert into public.chips_transactions (
        id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
      ) values ($1::uuid, $2, $3::jsonb, $4, $5, $6, null, $7::timestamptz);`, [
        transactionIds[index], `table:${tableId}`, { tableId }, `archive-pruner-probe:${index}`,
        (index === 0 ? "a" : "b").repeat(64), index === 0 ? "TABLE_BUY_IN" : "TABLE_CASH_OUT", sql.typed(createdAt[index], 25),
      ]);
    }
    const entryIds = [];
    for (let index = 0; index < transactionIds.length; index += 1) {
      const entryRows = await tx.unsafe(`with accounts as (
        select id, system_key from public.chips_accounts
        where (account_type = 'SYSTEM' and system_key = 'GENESIS') or id = $2::uuid
      )
      insert into public.chips_entries (transaction_id, account_id, amount, metadata)
      select $1::uuid, id,
             case
               when $3::boolean and system_key = 'GENESIS' then -10
               when $3::boolean then 10
               when system_key = 'GENESIS' then 10
               else -10
             end,
             '{}'::jsonb
      from accounts order by system_key returning id;`, [transactionIds[index], escrowId, index === 0]);
      entryIds.push(...entryRows.map((row) => String(row.id)).sort((left, right) => BigInt(left) < BigInt(right) ? -1 : 1));
    }
    const accountsBefore = await tx`
      select id, balance, next_entry_seq from public.chips_accounts
      where system_key in ('GENESIS', ${`POKER_TABLE:${tableId}`}) order by id;
    `;
    const compressedHash = "2".repeat(64);
    const manifestRows = await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      object_path, project_ref, format_version, cutoff, cursor_start_created_at, cursor_start_id,
      cursor_end_created_at, cursor_end_id,
      first_created_at, last_created_at, transaction_count, entry_count, tx_types,
      raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits,
      net_amount, status, committed_at
    ) values (
      $1, 'krydukthwdvccggbyjfw', 1, $2::timestamptz, $3::timestamptz, $4::uuid,
      $5::timestamptz, $6::uuid, $7::timestamptz, $5::timestamptz,
      2, 4, '{"TABLE_BUY_IN":1,"TABLE_CASH_OUT":1}'::jsonb,
      100, 80, $8, $9, 20, 20, 0, 'committed', timezone('utc', now())
    ) returning batch_id;`, [
      `v1/sha256/${compressedHash}.jsonl.gz`, sql.typed(cutoff, 25), sql.typed(cursorStartCreatedAt, 25), cursorStartId,
      sql.typed(createdAt[1], 25), transactionIds[1], sql.typed(createdAt[0], 25), "1".repeat(64), compressedHash,
    ]);
    const batchId = String(manifestRows[0].batch_id);
    const objectPath = `v1/sha256/${compressedHash}.jsonl.gz`;
    const generatedHashes = await tx.unsafe(`select
      public.chips_archive_uuid_ids_sha256($1::uuid[]) as transaction_hash,
      public.chips_archive_bigint_ids_sha256($2::bigint[]) as entry_hash;`, [transactionIds, entryIds]);
    const transactionHash = generatedHashes[0].transaction_hash;
    const entryHash = generatedHashes[0].entry_hash;

    await expectSavepointError(tx, "archive_direct_proof", () => tx.unsafe(`update public.chips_ledger_archive_batches
      set archived_transaction_ids_sha256 = $2,
          archived_entry_ids_sha256 = $3,
          archive_proof_verified_at = timezone('utc', now())
      where batch_id = $1;`, [batchId, transactionHash, entryHash]), /proof may only be written by the archive pruner/i);
    await expectSavepointError(tx, "archive_direct_mapping", () => tx.unsafe(`update public.chips_transaction_idempotency
      set archive_batch_id = $2
      where transaction_id = $1::uuid;`, [transactionIds[0], batchId]), /mapping may only be written by the archive pruner/i);
    await expectSavepointError(tx, "archive_combined_transition", async () => {
      await tx.unsafe("set local role chips_ledger_archive_pruner;");
      await tx.unsafe(`update public.chips_ledger_archive_batches
        set archived_transaction_ids_sha256 = $2,
            archived_entry_ids_sha256 = $3,
            archive_proof_verified_at = timezone('utc', now()),
            pruned_at = timezone('utc', now()),
            pruned_transaction_count = 2,
            pruned_entry_count = 4,
            pruned_transaction_ids_sha256 = $2,
            pruned_entry_ids_sha256 = $3
        where batch_id = $1;`, [batchId, transactionHash, entryHash]);
    }, /proof and prune receipt require separate transitions/i);

    const untouchedGuardState = await tx.unsafe(`select
      (select archive_proof_verified_at from public.chips_ledger_archive_batches where batch_id = $1) as proof_at,
      (select pruned_at from public.chips_ledger_archive_batches where batch_id = $1) as pruned_at,
      (select count(*) from public.chips_transaction_idempotency where archive_batch_id = $1) as mappings;`, [batchId]);
    assert.equal(untouchedGuardState[0].proof_at, null);
    assert.equal(untouchedGuardState[0].pruned_at, null);
    assert.equal(Number(untouchedGuardState[0].mappings), 0);

    const pruneStore = createPruneStore({
      unsafe: (...args) => tx.unsafe(...args),
      begin: async (callback) => callback({
        unsafe: (query, parameters) => query === "set transaction isolation level repeatable read;"
          ? Promise.resolve([])
          : tx.unsafe(query, parameters),
      }),
      typed: (value, type) => sql.typed(value, type),
    });
    const adapterManifest = await pruneStore.getManifest(objectPath);
    assert.deepEqual([
      adapterManifest.cutoff, adapterManifest.cursor_start_created_at,
      adapterManifest.cursor_end_created_at, adapterManifest.first_created_at, adapterManifest.last_created_at,
    ], [
      "2026-02-01 00:00:00.123456+00", "2025-12-31 23:59:59.654321+00",
      "2026-01-01 00:00:00.000002+00", "2026-01-01 00:00:00.000001+00", "2026-01-01 00:00:00.000002+00",
    ], "real PostgreSQL adapter must preserve manifest microseconds");
    const proofResult = await pruneStore.registerProof(adapterManifest, { transactionIds, entryIds });
    assert.equal(proofResult.state, "proof_registered", "real PostgreSQL adapter must preserve microseconds when registering proof");

    await tx`update public.poker_tables set status = 'CLOSED' where id = ${tableId};`;
    const productionCompressedHash = "3".repeat(64);
    const productionRawHash = "4".repeat(64);
    const productionObjectPath = `v1/sha256/${productionCompressedHash}.jsonl.gz`;
    await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      object_path, project_ref, format_version, cutoff, cursor_start_created_at, cursor_start_id,
      cursor_end_created_at, cursor_end_id, first_created_at, last_created_at,
      transaction_count, entry_count, tx_types, raw_bytes, compressed_bytes,
      raw_sha256, compressed_sha256, credits, debits, net_amount, status, committed_at
    ) values (
      $1, 'otbqfijerkieoxwpxjnm', 1, $2::timestamptz, $3::timestamptz, $4::uuid,
      $5::timestamptz, $6::uuid, $7::timestamptz, $5::timestamptz,
      2, 4, '{"TABLE_BUY_IN":1,"TABLE_CASH_OUT":1}'::jsonb,
      100, 80, $8, $9, 20, 20, 0, 'committed', timezone('utc', now())
    );`, [
      productionObjectPath, sql.typed(cutoff, 25), sql.typed(cursorStartCreatedAt, 25), cursorStartId,
      sql.typed(createdAt[1], 25), transactionIds[1], sql.typed(createdAt[0], 25), productionRawHash, productionCompressedHash,
    ]);
    const productionManifest = await pruneStore.getManifest(productionObjectPath);
    const productionProof = await pruneStore.registerProof(productionManifest, { transactionIds, entryIds });
    assert.equal(productionProof.state, "proof_registered", "Production canary proof must work for two transactions");
    const productionDryRows = await tx.unsafe(
      "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], false) as result;",
      [productionObjectPath, transactionIds, entryIds],
    );
    assert.equal(productionDryRows[0].result.state, "ready", "Production canary must accept exactly two transactions");
    await expectSavepointError(tx, "production_three_transaction_cap", () => tx.unsafe(
      "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], false) as result;",
      [productionObjectPath, [...transactionIds, cursorStartId], entryIds],
    ), /test target gate rejected request/);
    await expectSavepointError(tx, "mixed_identity_pair", () => tx.unsafe(
      "select public.chips_assert_archive_prune_target($1, 2);",
      ["unknown-project-ref"],
    ), /test target gate rejected request/);
    await tx`update public.poker_tables set status = 'ACTIVE' where id = ${tableId};`;

    await expectSavepointError(tx, "archive_direct_receipt", () => tx.unsafe(`update public.chips_ledger_archive_batches
      set pruned_at = timezone('utc', now()),
          pruned_transaction_count = 2,
          pruned_entry_count = 4,
          pruned_transaction_ids_sha256 = $2,
          pruned_entry_ids_sha256 = $3
      where batch_id = $1;`, [batchId, transactionHash, entryHash]), /receipt may only be written by the archive pruner/i);

    await tx.unsafe("savepoint archive_active_table_probe;");
    let activeTableError = null;
    try {
      await tx.unsafe(
        "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], false) as result;",
        [objectPath, transactionIds, entryIds],
      );
    } catch (error) {
      activeTableError = error;
    }
    await tx.unsafe("rollback to savepoint archive_active_table_probe;");
    await tx.unsafe("release savepoint archive_active_table_probe;");
    assert.match(activeTableError?.message || "", /active table or non-zero\/missing escrow/i);
    await tx`update public.poker_tables set status = 'CLOSED' where id = ${tableId};`;

    await expectSavepointError(tx, "archive_null_execute", () => tx.unsafe(
      "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], $4::boolean) as result;",
      [objectPath, transactionIds, entryIds, null],
    ), /execute flag must not be NULL/i);
    const nullExecuteState = await tx.unsafe(`select
      (select count(*) from public.chips_transactions where id = any($1::uuid[])) as hot_transactions,
      (select count(*) from public.chips_entries where id = any($2::bigint[])) as hot_entries,
      (select count(*) from public.chips_transaction_idempotency where transaction_id = any($1::uuid[]) and archive_batch_id is not null) as mappings,
      (select pruned_at from public.chips_ledger_archive_batches where batch_id = $3) as pruned_at;`,
      [transactionIds, entryIds, batchId]);
    assert.equal(Number(nullExecuteState[0].hot_transactions), 2, "NULL execute must not delete transactions");
    assert.equal(Number(nullExecuteState[0].hot_entries), 4, "NULL execute must not delete entries");
    assert.equal(Number(nullExecuteState[0].mappings), 0, "NULL execute must not create archive mappings");
    assert.equal(nullExecuteState[0].pruned_at, null, "NULL execute must not write a prune receipt");

    const dryRows = await tx.unsafe(
      "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], false) as result;",
      [objectPath, transactionIds, entryIds],
    );
    assert.equal(dryRows[0].result.state, "ready", "validated batch must be ready before DELETE");
    const executeRows = await tx.unsafe(
      "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], true) as result;",
      [objectPath, transactionIds, entryIds],
    );
    assert.equal(executeRows[0].result.state, "pruned", "real destructive function must pass through owner-role RLS");
    await tx.unsafe("set constraints all immediate;");
    const retryRows = await tx.unsafe(
      "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], true) as result;",
      [objectPath, transactionIds, entryIds],
    );
    assert.equal(retryRows[0].result.state, "already_pruned", "retry must not require deleted hot rows");

    const accountsAfter = await tx`
      select id, balance, next_entry_seq from public.chips_accounts
      where system_key in ('GENESIS', ${`POKER_TABLE:${tableId}`}) order by id;
    `;
    assert.deepEqual(accountsAfter, accountsBefore, "pruning must preserve balances and account sequences exactly");
    const receiptRows = await tx.unsafe(`select
      (select count(*) from public.chips_transactions where id = any($1::uuid[])) as hot_transactions,
      (select count(*) from public.chips_entries where id = any($2::bigint[])) as hot_entries,
      (select count(*) from public.chips_transaction_idempotency where transaction_id = any($1::uuid[]) and archive_batch_id = $3) as mappings,
      (select pruned_transaction_count from public.chips_ledger_archive_batches where batch_id = $3) as receipt_count;`,
      [transactionIds, entryIds, batchId]);
    assert.equal(Number(receiptRows[0].hot_transactions), 0);
    assert.equal(Number(receiptRows[0].hot_entries), 0);
    assert.equal(Number(receiptRows[0].mappings), 2);
    assert.equal(Number(receiptRows[0].receipt_count), 2);

    // #981: reuse the real prune above, then the #980 protected retirement
    // transition. Only historical identity classification is fixture setup.
    await tx.unsafe("set local session_replication_role = 'replica';");
    await tx.unsafe(`update public.chips_ledger_archive_batches
      set source_policy_id = 'stage-ledger-auto-retention-30d-v1' where batch_id = $1;`, [batchId]);
    for (let index = 0; index < transactionIds.length; index += 1) {
      const format = index === 0 ? "bot-seed-buyin" : "poker:bot-terminal-cashout:v1";
      await tx.unsafe(`update public.chips_transaction_idempotency
        set idempotency_key = $2, table_id = $3::uuid, key_format_version = 1, key_format = $4
        where transaction_id = $1::uuid;`, [transactionIds[index], `${format}:${tableId}:981`, tableId, format]);
    }
    await tx.unsafe("delete from public.poker_tables where id = $1::uuid;", [tableId]);
    await tx.unsafe("set local session_replication_role = 'origin';");
    await tx.unsafe("select public.chips_set_table_fence_active(true);");
    const registryHashRows = await tx.unsafe(`select public.chips_archive_text_ids_sha256(
      array_agg(idempotency_key order by idempotency_key)) as hash
      from public.chips_transaction_idempotency where archive_batch_id = $1;`, [batchId]);
    await tx.unsafe(`create temporary table cleanup_registry_fixture on commit drop as
      select * from public.chips_transaction_idempotency where transaction_id = $1::uuid;`, [transactionIds[0]]);
    const retired = await tx.unsafe(`select public.chips_retire_missing_table_bot_registry_batch(
      $1::bigint, 2::bigint, $2, true, $3) as result;`, [batchId, registryHashRows[0].hash, `GO ${batchId}`]);
    assert.equal(retired[0].result.state, "retired");
    assert.equal(Number(retired[0].result.remaining_registry_count), 0);
    for (const execute of [false, true]) {
      const cleanedRetry = await tx.unsafe(`select public.chips_prune_committed_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::boolean) as result;`, [objectPath, transactionIds, entryIds, execute]);
      assert.deepEqual(cleanedRetry[0].result, { state: "already_pruned", transactions: 2, entries: 4 });
    }
    // Deliberately corrupt only disposable savepoint fixtures, bypassing
    // receipt immutability/CHECKs so the pruner itself must reject bad evidence.
    const invalidUpdates = [
      "registry_cleaned_at = null, registry_cleaned_key_count = null, registry_cleaned_keys_sha256 = null",
      "registry_cleaned_at = null",
      "registry_cleaned_key_count = null",
      "registry_cleaned_keys_sha256 = null",
      "registry_cleaned_key_count = 1",
      "registry_cleaned_keys_sha256 = 'invalid'",
      "source_policy_id = null",
      "source_policy_id = 'stage-ledger-closed-human-table-retention-30d-v1'",
      "format_version = 2",
      "project_ref = 'otbqfijerkieoxwpxjnm'",
    ];
    for (const [index, update] of invalidUpdates.entries()) {
      await tx.unsafe(`savepoint cleanup_invalid_${index};`);
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe(`alter table public.chips_ledger_archive_batches
        drop constraint chips_ledger_archive_batches_cleanup_receipt_check,
        drop constraint chips_ledger_archive_batches_bot_only_evidence_check,
        drop constraint chips_ledger_archive_batches_bot_only_policy_check;`);
      await tx.unsafe(`update public.chips_ledger_archive_batches set ${update} where batch_id = $1;`, [batchId]);
      await tx.unsafe("set local session_replication_role = 'origin';");
      await expectSavepointError(tx, "invalid_cleanup_retry", () => tx.unsafe(
        "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], false);",
        [objectPath, transactionIds, entryIds]), /Archive already-pruned state is inconsistent/);
      await tx.unsafe(`rollback to savepoint cleanup_invalid_${index};`);
    }
    for (const update of [
      "archive_batch_id = archive_batch_id",
      "archive_batch_id = null",
      "archive_batch_id = (select batch_id from public.chips_ledger_archive_batches where object_path = $1)",
      "transaction_id = '00000000-0000-4000-8000-00000000b499'::uuid",
    ]) {
      await tx.unsafe("savepoint cleanup_residual;");
      await tx.unsafe(`update cleanup_registry_fixture set ${update};`, update.includes("$1") ? [productionObjectPath] : []);
      await tx.unsafe("set local session_replication_role = 'replica';");
      await tx.unsafe("insert into public.chips_transaction_idempotency select * from cleanup_registry_fixture;");
      await tx.unsafe("set local session_replication_role = 'origin';");
      await expectSavepointError(tx, "residual_cleanup_retry", () => tx.unsafe(
        "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], true);",
        [objectPath, transactionIds, entryIds]), /Archive already-pruned state is inconsistent/);
      await tx.unsafe("rollback to savepoint cleanup_residual;");
    }
    const finalAccounts = await tx`select id, balance, next_entry_seq from public.chips_accounts
      where system_key in ('GENESIS', ${`POKER_TABLE:${tableId}`}) order by id;`;
    assert.deepEqual(finalAccounts, accountsBefore, "cleanup retries must preserve balances and sequences");
    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertClosedHumanPolicyRls(sql) {
  const policyTable = "public.chips_stage_closed_human_table_retention_policy";
  const policyId = "stage-ledger-closed-human-table-retention-30d-v1";
  const policyRows = await sql`
    select policyname, roles::text as roles, cmd, qual, with_check
      from pg_catalog.pg_policies
     where schemaname = 'public'
       and tablename = 'chips_stage_closed_human_table_retention_policy';
  `;
  assert.equal(policyRows.length, 1, "closed-human policy table must have exactly one RLS policy");
  assert.equal(policyRows[0].policyname, "chips_stage_closed_human_table_retention_policy_pruner_select");
  assert.equal(policyRows[0].roles, "{chips_ledger_archive_pruner}");
  assert.equal(policyRows[0].cmd, "SELECT");
  assert.match(policyRows[0].qual || "", new RegExp(`policy_id = '${policyId}'`));
  assert.equal(policyRows[0].with_check, null);

  const privileges = await sql`
    select
      has_table_privilege('chips_ledger_archive_pruner', ${policyTable}, 'select') as pruner_select,
      has_table_privilege('anon', ${policyTable}, 'select') as anon_select,
      has_table_privilege('authenticated', ${policyTable}, 'select') as authenticated_select,
      has_table_privilege('service_role', ${policyTable}, 'select') as service_role_select,
      (select relrowsecurity
         from pg_catalog.pg_class
        where oid = ${policyTable}::regclass) as rls_enabled;
  `;
  assert.equal(privileges[0].rls_enabled, true, "closed-human policy table must retain RLS");
  assert.equal(privileges[0].pruner_select, true, "archive pruner must retain SELECT privilege");
  assert.equal(privileges[0].anon_select, false, "anon must not read the closed-human policy table");
  assert.equal(privileges[0].authenticated_select, false, "authenticated must not read the closed-human policy table");
  assert.equal(privileges[0].service_role_select, false, "service_role must not read the closed-human policy table");

  const prunerRows = await sql.begin(async (tx) => {
    await tx.unsafe("set local role chips_ledger_archive_pruner;");
    return tx.unsafe(`select policy_id from ${policyTable} order by policy_id;`);
  });
  assert.deepEqual(
    prunerRows.map((row) => row.policy_id),
    [policyId],
    "archive pruner must see exactly the closed-human singleton",
  );

  for (const role of ["anon", "authenticated", "service_role"]) {
    let caught = null;
    try {
      await sql.begin(async (tx) => {
        await tx.unsafe(`set local role ${role};`);
        await tx.unsafe(`select policy_id from ${policyTable};`);
      });
    } catch (error) {
      caught = error;
    }
    assert.ok(caught, `${role} must not read the closed-human policy table`);
  }
}

async function assertClosedHumanLifecycleMarkerRls(sql) {
  const tableId = "00000000-0000-4000-8000-00000000e501";
  const escrowId = "00000000-0000-4000-8000-00000000e502";
  const transactionId = "00000000-0000-4000-8000-00000000e503";
  const userId = primaryUserId;
  const cutoff = "2026-08-01T00:00:00Z";
  const createdAt = "2026-07-01T00:00:00Z";
  const compressedSha = "a".repeat(64);
  const proofTransactionSha = "b".repeat(64);
  const proofEntrySha = "c".repeat(64);
  const objectPath = `v1/sha256/${compressedSha}.jsonl.gz`;
  const registryKey = `poker:human-lifecycle-rls:${tableId}`;
  const ROLLBACK = new Error("closed-human-lifecycle-marker-rls-rollback");

  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    const callerRows = await tx.unsafe(`select current_user::text as caller_name, session_user::text as session_name;`);
    assert.equal(callerRows[0]?.caller_name, "postgres", "lifecycle integration must use the workflow DB caller without SET ROLE");
    assert.equal(callerRows[0]?.session_name, "postgres", "lifecycle integration must use the canonical workflow session");

    const lifecycleFunctionRows = await tx.unsafe(`select pg_catalog.pg_get_userbyid(proowner) as owner, prosecdef
      from pg_catalog.pg_proc
      where oid = 'public.chips_complete_closed_human_table_retention(uuid,timestamptz)'::pg_catalog.regprocedure;`);
    assert.equal(lifecycleFunctionRows.length, 1);
    assert.equal(lifecycleFunctionRows[0].owner, "chips_ledger_archive_pruner");
    assert.equal(lifecycleFunctionRows[0].prosecdef, true, "lifecycle completion must remain SECURITY DEFINER");

    const lifecycleAclRows = await tx.unsafe(`select coalesce(grantee.rolname, 'PUBLIC') as grantee, privileges.privilege_type
      from pg_catalog.pg_proc functions
      cross join lateral pg_catalog.aclexplode(
        coalesce(functions.proacl, pg_catalog.acldefault('f', functions.proowner))
      ) privileges
      left join pg_catalog.pg_roles grantee on grantee.oid = privileges.grantee
      where functions.oid = 'public.chips_complete_closed_human_table_retention(uuid,timestamptz)'::pg_catalog.regprocedure
        and privileges.privilege_type = 'EXECUTE'
      order by 1;`);
    assert.deepEqual(
      lifecycleAclRows.map((row) => ({
        grantee: row.grantee,
        privilege_type: row.privilege_type,
      })),
      [
        { grantee: "chips_ledger_archive_pruner", privilege_type: "EXECUTE" },
        { grantee: "postgres", privilege_type: "EXECUTE" },
      ],
      "lifecycle completion EXECUTE must be explicit for only the pruner and workflow caller",
    );

    const apiExecuteRows = await tx.unsafe(`select rolname,
        pg_catalog.has_function_privilege(
          rolname,
          'public.chips_complete_closed_human_table_retention(uuid,timestamptz)',
          'execute'
        ) as can_execute
      from pg_catalog.pg_roles
      where rolname in ('anon', 'authenticated', 'service_role')
      order by rolname;`);
    assert.deepEqual(
      apiExecuteRows.map((row) => ({
        rolname: row.rolname,
        can_execute: row.can_execute,
      })),
      [
        { rolname: "anon", can_execute: false },
        { rolname: "authenticated", can_execute: false },
        { rolname: "service_role", can_execute: false },
      ],
      "API roles must not execute lifecycle completion",
    );

    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
      returns text language sql security definer set search_path = ''
      as $override$ select '7656985631720456337'::text $override$;`);

    const botPolicyBefore = await tx.unsafe(`select policyname, roles::text as roles, cmd, qual, with_check
      from pg_catalog.pg_policies
      where schemaname = 'public' and tablename = 'poker_tables'
        and policyname = 'chips_archive_pruner_tables_marker_update';`);
    assert.equal(botPolicyBefore.length, 1, "existing bot-only marker policy must remain present");
    assert.equal(botPolicyBefore[0].roles, "{chips_ledger_archive_pruner}");
    assert.equal(botPolicyBefore[0].cmd, "UPDATE");
    assert.equal(botPolicyBefore[0].qual, "true");
    assert.match(botPolicyBefore[0].with_check || "", /has_human_participant\s+is\s+not\s+true/i);
    assert.match(botPolicyBefore[0].with_check || "", /bot_only_retention_complete_at\s+is\s+not\s+null/i);

    const rlsRows = await tx.unsafe(`select relrowsecurity
      from pg_catalog.pg_class where oid = 'public.poker_tables'::regclass;`);
    assert.equal(rlsRows[0]?.relrowsecurity, true, "poker_tables RLS must be enabled");

    await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant)
      values ($1::uuid, 'CLOSED', true);`, [tableId]);
    await tx.unsafe(`insert into public.chips_accounts (id, account_type, status, balance, next_entry_seq, system_key)
      values ($1::uuid, 'ESCROW', 'active', 0, 1, $2);`, [escrowId, `POKER_TABLE:${tableId}`]);
    await tx.unsafe(`insert into public.poker_state (table_id, state)
      values ($1::uuid, '{"phase":"HAND_DONE","handId":""}'::jsonb);`, [tableId]);

    const batchRows = await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      object_path, project_ref, format_version, source_policy_id, cutoff,
      first_created_at, last_created_at, transaction_count, entry_count, tx_types,
      raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits, net_amount,
      status, committed_at, archive_proof_verified_at, archived_transaction_ids_sha256,
      archived_entry_ids_sha256, pruned_at, pruned_transaction_count, pruned_entry_count,
      pruned_transaction_ids_sha256, pruned_entry_ids_sha256
    ) values (
      $1, 'krydukthwdvccggbyjfw', 1, 'stage-ledger-closed-human-table-retention-30d-v1', $2::timestamptz,
      $3::timestamptz, $3::timestamptz, 1, 2, '{"TABLE_BUY_IN":1}'::jsonb,
      100, 80, $4, $5, 10, 10, 0, 'committed', timezone('utc', now()), timezone('utc', now()),
      $6, $7, timezone('utc', now()), 1, 2, $6, $7
    ) returning batch_id::text as batch_id;`, [
      objectPath,
      cutoff,
      createdAt,
      "d".repeat(64),
      compressedSha,
      proofTransactionSha,
      proofEntrySha,
    ]);
    const batchId = batchRows[0].batch_id;
    await tx.unsafe(`insert into public.chips_transaction_idempotency (
      idempotency_key, transaction_id, payload_hash, tx_type, user_id,
      transaction_created_at, archive_batch_id, table_id, key_format_version, key_format
    ) values ($1, $2::uuid, $3, 'TABLE_BUY_IN', $4::uuid, $5::timestamptz, $6::bigint, $7::uuid, 1, 'table');`, [
      registryKey,
      transactionId,
      "e".repeat(64),
      userId,
      createdAt,
      batchId,
      tableId,
    ]);

    await expectSavepointError(
      tx,
      "human_marker_direct_update",
      () => tx.unsafe(`update public.poker_tables
        set human_retention_complete_at = timezone('utc', now()) where id = $1::uuid;`, [tableId]),
      /row-level security|policy|immutable|lifecycle-controlled/i,
    );

    const completionRows = await tx.unsafe(`select public.chips_complete_closed_human_table_retention(
      $1::uuid, $2::timestamptz
    ) as result;`, [tableId, cutoff]);
    assert.equal(completionRows.length, 1);
    assert.equal(completionRows[0].result.state, "human_retention_complete");
    assert.equal(completionRows[0].result.table_id, tableId);

    const markerRows = await tx.unsafe(`select human_retention_complete_at
      from public.poker_tables where id = $1::uuid;`, [tableId]);
    assert.ok(markerRows[0]?.human_retention_complete_at, "valid lifecycle function must persist the human marker");

    const botPolicyAfter = await tx.unsafe(`select policyname, roles::text as roles, cmd, qual, with_check
      from pg_catalog.pg_policies
      where schemaname = 'public' and tablename = 'poker_tables'
        and policyname = 'chips_archive_pruner_tables_marker_update';`);
    assert.deepEqual(botPolicyAfter, botPolicyBefore, "human policy must not modify bot-only policy");

    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertClosedHumanPostPruneActivation(sql) {
  const tableId = "ec3f4897-c7bb-4d92-b63d-a38401e9a5c4";
  const escrowId = "00000000-0000-4000-8000-00000000f402";
  const transactionIds = [
    "00000000-0000-4000-8000-00000000f403",
    "00000000-0000-4000-8000-00000000f404",
  ];
  const entryIds = ["9000001", "9000002", "9000003", "9000004"];
  const cutoff = "2026-08-05 16:33:12.024+00";
  const createdAt = "2026-08-04 00:00:00+00";
  const compressedSha = "a".repeat(64);
  const rawSha = "b".repeat(64);
  const objectPath = `v1/sha256/${compressedSha}.jsonl.gz`;
  const ROLLBACK = new Error("closed-human-post-prune-activation-rollback");

  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
      returns text language sql security definer set search_path = ''
      as $post_prune_stage_gate$ select '7656985631720456337'::text $post_prune_stage_gate$;`);
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_target(p_project_ref text, p_transaction_count bigint)
      returns text language plpgsql security definer set search_path = ''
      as $post_prune_target_gate$
      begin
        if p_project_ref = 'krydukthwdvccggbyjfw' and p_transaction_count between 1 and 5000 then
          return '7656985631720456337';
        end if;
        raise exception 'test target gate rejected request';
      end
      $post_prune_target_gate$;`);

    await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant)
      values ($1::uuid, 'CLOSED', true);`, [tableId]);
    await tx.unsafe(`insert into public.chips_accounts (
      id, account_type, system_key, status, balance, next_entry_seq
    ) values ($1::uuid, 'ESCROW', $2, 'active', 0, 1);`, [
      escrowId,
      `POKER_TABLE:${tableId}`,
    ]);
    await tx.unsafe(`insert into public.poker_state (table_id, state)
      values ($1::uuid, '{"phase":"HAND_DONE","handId":""}'::jsonb);`, [tableId]);

    const hashRows = await tx.unsafe(
      `select
        public.chips_archive_uuid_ids_sha256($1::uuid[]) as transaction_hash,
        public.chips_archive_bigint_ids_sha256($2::bigint[]) as entry_hash;`,
      [transactionIds, entryIds],
    );
    const transactionHash = hashRows[0].transaction_hash;
    const entryHash = hashRows[0].entry_hash;
    await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      batch_id, object_path, project_ref, format_version, source_policy_id, cutoff,
      first_created_at, last_created_at, transaction_count, entry_count, tx_types,
      raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits,
      net_amount, status, committed_at, archive_proof_verified_at,
      archived_transaction_ids_sha256, archived_entry_ids_sha256
    ) overriding system value values (
      334, $1, 'krydukthwdvccggbyjfw', 1,
      'stage-ledger-closed-human-table-retention-30d-v1', $2::timestamptz,
      $3::timestamptz, $3::timestamptz, 2, 4, '{"TABLE_BUY_IN":2}'::jsonb,
      100, 80, $4, $5, 20, 20, 0, 'committed', timezone('utc', now()),
      timezone('utc', now()), $6, $7
    );`, [objectPath, cutoff, createdAt, rawSha, compressedSha, transactionHash, entryHash]);

    for (let index = 0; index < transactionIds.length; index += 1) {
      await tx.unsafe(`insert into public.chips_transaction_idempotency (
        idempotency_key, transaction_id, payload_hash, tx_type, user_id,
        transaction_created_at, archive_batch_id, table_id, key_format_version, key_format
      ) values ($1, $2::uuid, $3, 'TABLE_BUY_IN', $4::uuid, $5::timestamptz,
        334, $6::uuid, 1, 'table');`, [
        `poker:closed-human-post-prune:${tableId}:${index}`,
        transactionIds[index],
        (index === 0 ? "c" : "d").repeat(64),
        primaryUserId,
        createdAt,
        tableId,
      ]);
    }

    const hotRows = await tx.unsafe(`select
      (select count(*) from public.chips_transactions where id = any($1::uuid[])) as transactions,
      (select count(*) from public.chips_entries where transaction_id = any($1::uuid[])) as entries,
      (select count(*) from public.chips_transaction_idempotency where archive_batch_id = 334) as registry_rows;`, [transactionIds]);
    assert.equal(Number(hotRows[0].transactions), 0, "post-prune canary must have no hot transactions");
    assert.equal(Number(hotRows[0].entries), 0, "post-prune canary must have no hot entries");
    assert.equal(Number(hotRows[0].registry_rows), 2, "post-prune canary must retain its registry");

    const authorizationRows = await tx.unsafe(
      `select public.chips_authorize_closed_human_table_retention_canary(
        334, 'GO 334'
      ) as result;`,
    );
    assert.equal(authorizationRows[0].result.state, "authorized");

    await tx.unsafe("set local role chips_ledger_archive_pruner;");
    await tx.unsafe(`update public.chips_ledger_archive_batches
      set pruned_at = timezone('utc', now()),
          pruned_transaction_count = 2,
          pruned_entry_count = 4,
          pruned_transaction_ids_sha256 = archived_transaction_ids_sha256,
          pruned_entry_ids_sha256 = archived_entry_ids_sha256
      where batch_id = 334;`);
    await tx.unsafe("reset role;");

    const lifecycleRows = await tx.unsafe(
      `select public.chips_complete_closed_human_table_retention(
        $1::uuid, $2::timestamptz
      ) as result;`,
      [tableId, cutoff],
    );
    assert.equal(lifecycleRows[0].result.state, "human_retention_complete");

    const activationRows = await tx.unsafe(
      `select public.chips_activate_closed_human_table_retention_policy(
        334, 'ACTIVATE stage-ledger-closed-human-table-retention-30d-v1 CANARY 334'
      ) as result;`,
    );
    assert.equal(activationRows[0].result.state, "active", "valid post-prune canary activation must pass");

    const finalRows = await tx.unsafe(`select
      enabled,
      canary_batch_id::text as canary_batch_id,
      canary_confirmation,
      activated_at,
      (select human_retention_complete_at from public.poker_tables where id = $1::uuid) as marker,
      (select count(*) from public.chips_transactions where id = any($2::uuid[])) as hot_transactions,
      (select count(*) from public.chips_entries where transaction_id = any($2::uuid[])) as hot_entries,
      (select count(*) from public.chips_transaction_idempotency where archive_batch_id = 334) as registry_rows
      from public.chips_stage_closed_human_table_retention_policy
      where policy_id = 'stage-ledger-closed-human-table-retention-30d-v1';`, [tableId, transactionIds]);
    assert.equal(finalRows[0].enabled, true);
    assert.equal(finalRows[0].canary_batch_id, "334");
    assert.equal(finalRows[0].canary_confirmation, "GO 334");
    assert.ok(finalRows[0].activated_at);
    assert.ok(finalRows[0].marker);
    assert.equal(Number(finalRows[0].hot_transactions), 0);
    assert.equal(Number(finalRows[0].hot_entries), 0);
    assert.equal(Number(finalRows[0].registry_rows), 2);

    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertClosedHumanAutomaticP9273RegistryBinding(sql) {
  const tableId = "7af59a48-5804-4c78-b8c3-d81e5e721d6c";
  const userAccountId = "00000000-0000-4000-8000-00000000f668";
  const escrowId = "00000000-0000-4000-8000-00000000f669";
  const transactionIds = [
    "2f4bbd34-b313-46cd-af44-20908814d4c8",
    "2ad26bec-abc1-40df-a667-8d5e9b56f7fa",
  ];
  const cutoff = "2026-08-08T15:06:08.598Z";
  const createdAt = ["2026-07-23T21:51:07.945476Z", "2026-07-24T19:54:53.206093Z"];
  const ROLLBACK = new Error("closed-human-automatic-p9273-rollback");

  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe("select public.chips_set_table_fence_active(false);");
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
      returns text language sql security definer set search_path = ''
      as $p9273_stage_gate$ select '7656985631720456337'::text $p9273_stage_gate$;`);
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_target(p_project_ref text, p_transaction_count bigint)
      returns text language plpgsql security definer set search_path = ''
      as $p9273_target_gate$
      begin
        if p_project_ref = 'krydukthwdvccggbyjfw' and p_transaction_count between 1 and 5000 then
          return '7656985631720456337';
        end if;
        raise exception 'test target gate rejected request';
      end
      $p9273_target_gate$;`);
    await tx.unsafe(`create or replace function public.chips_assert_closed_human_table_lifecycle_gate(
        p_table_id uuid, p_cutoff timestamptz, p_current_batch_id bigint default null
      ) returns void language plpgsql security definer set search_path = ''
      as $p9273_lifecycle_gate$
      begin
        return;
      end
      $p9273_lifecycle_gate$;`);

    // The automatic wrapper's policy read must see the same activated shape as
    // Stage.  The fixture is rollback-only; disabling triggers for this setup
    // avoids manufacturing canary batch 334 while leaving the production
    // policy guard and the automatic function itself under test.
    await tx.unsafe("set local session_replication_role = 'replica';");
    await tx.unsafe(`update public.chips_stage_closed_human_table_retention_policy
      set enabled = true,
          canary_batch_id = 334,
          canary_confirmation = 'GO 334',
          activation_go_at = timezone('utc', now()),
          activation_confirmation = 'ACTIVATE stage-ledger-closed-human-table-retention-30d-v1 CANARY 334',
          activated_at = timezone('utc', now())
      where policy_id = 'stage-ledger-closed-human-table-retention-30d-v1';`);
    await tx.unsafe("set local session_replication_role = 'origin';");

    await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant)
      values ($1::uuid, 'CLOSED', true);`, [tableId]);
    await tx.unsafe(`insert into public.chips_accounts (id, user_id, system_key, account_type, status, balance, next_entry_seq)
      values ($1::uuid, $2::uuid, null, 'USER', 'active', 100, 1);`, [userAccountId, primaryUserId]);
    await tx.unsafe(`insert into public.chips_accounts (id, user_id, system_key, account_type, status, balance, next_entry_seq)
      values ($1::uuid, null, $2, 'ESCROW', 'active', 0, 1);`, [escrowId, `POKER_TABLE:${tableId}`]);
    await tx.unsafe(`insert into public.poker_state (table_id, state)
      values ($1::uuid, '{"phase":"HAND_DONE","handId":""}'::jsonb);`, [tableId]);

    const entryIds = [];
    for (let index = 0; index < transactionIds.length; index += 1) {
      const isBuyIn = index === 0;
      const registryKey = isBuyIn
        ? `join-buyin:${tableId}:${primaryUserId}:p9273-fresh`
        : `poker:human-terminal-cashout:v1:${tableId}:p9273-fresh`;
      await tx.unsafe(`insert into public.chips_transactions (
        id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
      ) values ($1::uuid, $2, $3::jsonb, $4, $5, $6, $7::uuid, $8::timestamptz);`, [
        transactionIds[index],
        `table:${tableId}`,
        JSON.stringify({ tableId }),
        registryKey,
        (isBuyIn ? "a" : "b").repeat(64),
        isBuyIn ? "TABLE_BUY_IN" : "TABLE_CASH_OUT",
        primaryUserId,
        sql.typed(createdAt[index], 25),
      ]);
      const rows = await tx.unsafe(`with accounts as (
        select id, account_type from public.chips_accounts
        where id = $2::uuid or id = $3::uuid
      )
      insert into public.chips_entries (transaction_id, account_id, amount, metadata)
      select $1::uuid, id,
             case
               when $4::boolean and account_type = 'USER' then -100
               when $4::boolean and account_type = 'ESCROW' then 100
               when not $4::boolean and account_type = 'USER' then 100
               when not $4::boolean and account_type = 'ESCROW' then -100
             end,
             '{}'::jsonb
      from accounts order by account_type::text returning id;`, [
        transactionIds[index], userAccountId, escrowId, isBuyIn,
      ]);
      entryIds.push(...rows.map((row) => String(row.id)));
    }
    entryIds.sort((left, right) => (BigInt(left) < BigInt(right) ? -1 : 1));

    const hashRows = await tx.unsafe(
      `select public.chips_archive_uuid_ids_sha256($1::uuid[]) as transaction_hash,
              public.chips_archive_bigint_ids_sha256($2::bigint[]) as entry_hash;`,
      [transactionIds, entryIds],
    );
    const transactionHash = hashRows[0].transaction_hash;
    const entryHash = hashRows[0].entry_hash;
    const compressedSha = "6".repeat(64);
    const objectPath = `v1/sha256/${compressedSha}.jsonl.gz`;
    await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      batch_id, object_path, project_ref, format_version, source_policy_id, cutoff,
      cursor_end_created_at, cursor_end_id, first_created_at, last_created_at,
      transaction_count, entry_count, tx_types, raw_bytes, compressed_bytes,
      raw_sha256, compressed_sha256, credits, debits, net_amount, status,
      committed_at, archive_proof_verified_at, archived_transaction_ids_sha256,
      archived_entry_ids_sha256
    ) overriding system value values (
      669, $1, 'krydukthwdvccggbyjfw', 1,
      'stage-ledger-closed-human-table-retention-30d-v1', $2::timestamptz,
      $3::timestamptz, $4::uuid, $5::timestamptz, $6::timestamptz,
      2, 4, '{"TABLE_BUY_IN":1,"TABLE_CASH_OUT":1}'::jsonb,
      200, 80, $7, $8, 200, 200, 0, 'committed', timezone('utc', now()),
      timezone('utc', now()), $9, $10
    );`, [
      objectPath,
      sql.typed(cutoff, 25),
      sql.typed(createdAt[1], 25), transactionIds[1],
      sql.typed(createdAt[0], 25), sql.typed(createdAt[1], 25),
      "7".repeat(64), compressedSha, transactionHash, entryHash,
    ]);

    const beforeRows = await tx.unsafe(`select
      count(*) as registry_count,
      count(distinct transaction_id) as distinct_transaction_count,
      count(distinct table_id) as distinct_table_count,
      count(*) filter (where table_id is null) as null_table_count,
      count(*) filter (where table_id = $2::uuid) as exact_table_count,
      count(*) filter (where archive_batch_id is null) as fresh_mapping_count
      from public.chips_transaction_idempotency
      where transaction_id = any($1::uuid[]);`, [transactionIds, tableId]);
    assert.equal(Number(beforeRows[0].registry_count), 2, "batch 669 fixture must have two registry rows");
    assert.equal(Number(beforeRows[0].distinct_transaction_count), 2);
    assert.equal(Number(beforeRows[0].distinct_table_count), 1);
    assert.equal(Number(beforeRows[0].null_table_count), 0);
    assert.equal(Number(beforeRows[0].exact_table_count), 2);
    assert.equal(Number(beforeRows[0].fresh_mapping_count), 2, "batch 669 fixture must have two NULL mappings before execute");

    const executeRows = await tx.unsafe(
      `select public.chips_auto_prune_closed_human_table_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::uuid
      ) as result;`,
      [objectPath, transactionIds, entryIds, tableId],
    );
    assert.equal(executeRows[0].result.state, "pruned", "fresh NULL registry mappings must pass P9273 and prune");

    const postExecuteRows = await tx.unsafe(`select
      (select count(*) from public.chips_transactions where id = any($1::uuid[])) as hot_transactions,
      (select count(*) from public.chips_entries where transaction_id = any($1::uuid[])) as hot_entries,
      (select count(*) from public.chips_transaction_idempotency where transaction_id = any($1::uuid[])) as registry_rows,
      (select count(*) from public.chips_transaction_idempotency where transaction_id = any($1::uuid[])
        and archive_batch_id = 669) as mapped_rows,
      (select pruned_at from public.chips_ledger_archive_batches where batch_id = 669) as pruned_at,
      (select destructive_go_batch_id from public.chips_ledger_archive_batches where batch_id = 669) as go_batch_id;`,
      [transactionIds],
    );
    assert.equal(Number(postExecuteRows[0].hot_transactions), 0);
    assert.equal(Number(postExecuteRows[0].hot_entries), 0);
    assert.equal(Number(postExecuteRows[0].registry_rows), 2);
    assert.equal(Number(postExecuteRows[0].mapped_rows), 2);
    assert.ok(postExecuteRows[0].pruned_at);
    assert.equal(String(postExecuteRows[0].go_batch_id), "669");

    const retryRows = await tx.unsafe(
      `select public.chips_auto_prune_closed_human_table_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::uuid
      ) as result;`,
      [objectPath, transactionIds, entryIds, tableId],
    );
    assert.equal(retryRows[0].result.state, "already_pruned", "already-pruned automatic retry must remain idempotent");

    const expectP9273 = async (savepoint, operation) => {
      await tx.unsafe(`savepoint ${savepoint};`);
      let caught = null;
      try {
        await operation();
      } catch (error) {
        caught = error;
      }
      assert.equal(caught?.code, "P9273", `${savepoint} must fail with P9273`);
      assert.match(caught?.message || "", /Automatic closed-human target registry binding is not exact/);
      await tx.unsafe(`rollback to savepoint ${savepoint};`);
      await tx.unsafe(`release savepoint ${savepoint};`);
    };

    const insertGuardFixture = async ({ batchId, tableId: guardTableId, mode }) => {
      const guardTransactionIds = [
        `00000000-0000-4000-8000-${String(batchId).padStart(12, "0")}`,
        `00000000-0000-4000-8000-${String(batchId + 1).padStart(12, "0")}`,
      ];
      const guardEntryIds = [
        String(9700000 + batchId), String(9700100 + batchId),
        String(9700200 + batchId), String(9700300 + batchId),
      ];
      const compressedShaForGuard = String(batchId % 10).repeat(64);
      const guardPath = `v1/sha256/${compressedShaForGuard}.jsonl.gz`;
      await tx.unsafe(`insert into public.chips_ledger_archive_batches (
        batch_id, object_path, project_ref, format_version, source_policy_id, cutoff,
        first_created_at, last_created_at, transaction_count, entry_count, tx_types,
        raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits,
        net_amount, status, committed_at, archive_proof_verified_at,
        archived_transaction_ids_sha256, archived_entry_ids_sha256
      ) overriding system value values (
        $1, $2, 'krydukthwdvccggbyjfw', 1,
        'stage-ledger-closed-human-table-retention-30d-v1', $3::timestamptz,
        $4::timestamptz, $4::timestamptz, 2, 4, '{"TABLE_BUY_IN":2}'::jsonb,
        100, 80, $5, $6, 20, 20, 0, 'committed', timezone('utc', now()),
        timezone('utc', now()), $5, $6
      );`, [
        batchId, guardPath, sql.typed(cutoff, 25), sql.typed(createdAt[0], 25),
        "8".repeat(64), compressedShaForGuard,
      ]);
      const registryRows = guardTransactionIds.map((transactionId, index) => ({
        transactionId,
        tableId: mode === "wrong_table"
          ? "00000000-0000-4000-8000-00000000ffff"
          : mode === "null_table" && index === 0 ? null : guardTableId,
        archiveBatchId: mode === "foreign" ? 669 : null,
      }));
      for (let index = 0; index < registryRows.length; index += 1) {
        const row = registryRows[index];
        await tx.unsafe(`insert into public.chips_transaction_idempotency (
          idempotency_key, transaction_id, payload_hash, tx_type, user_id,
          transaction_created_at, archive_batch_id, table_id, key_format_version, key_format
        ) values ($1, $2::uuid, $3, 'TABLE_BUY_IN', null, $4::timestamptz,
          $5::bigint, $6::uuid, 1, 'fixture');`, [
          `p9273-${mode}-${batchId}-${index}`,
          row.transactionId,
          (index === 0 ? "9" : "a").repeat(64),
          sql.typed(createdAt[index], 25),
          row.archiveBatchId,
          row.tableId,
        ]);
      }
      return { guardPath, guardTransactionIds, guardEntryIds };
    };

    const foreign = await insertGuardFixture({
      batchId: 670,
      tableId: "00000000-0000-4000-8000-00000000f670",
      mode: "foreign",
    });
    await expectP9273("p9273_foreign_mapping", () => tx.unsafe(
      `select public.chips_auto_prune_closed_human_table_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::uuid
      );`,
      [foreign.guardPath, foreign.guardTransactionIds, foreign.guardEntryIds, "00000000-0000-4000-8000-00000000f670"],
    ));

    const wrongTable = await insertGuardFixture({
      batchId: 671,
      tableId: "00000000-0000-4000-8000-00000000f671",
      mode: "wrong_table",
    });
    await expectP9273("p9273_wrong_table", () => tx.unsafe(
      `select public.chips_auto_prune_closed_human_table_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::uuid
      );`,
      [wrongTable.guardPath, wrongTable.guardTransactionIds, wrongTable.guardEntryIds, "00000000-0000-4000-8000-00000000f671"],
    ));

    const nullTable = await insertGuardFixture({
      batchId: 672,
      tableId: "00000000-0000-4000-8000-00000000f672",
      mode: "null_table",
    });
    await expectP9273("p9273_null_table", () => tx.unsafe(
      `select public.chips_auto_prune_closed_human_table_archive_batch(
        $1, $2::uuid[], $3::bigint[], $4::uuid
      );`,
      [nullTable.guardPath, nullTable.guardTransactionIds, nullTable.guardEntryIds, "00000000-0000-4000-8000-00000000f672"],
    ));

    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertClosedHumanPruneEvidence(sql) {
  const closedHumanPolicyId = "stage-ledger-closed-human-table-retention-30d-v1";
  const ROLLBACK = new Error("closed-human-prune-evidence-rollback");
  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
      returns text language sql security definer set search_path = ''
      as $override$ select '7656985631720456337'::text $override$;`);
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_target(p_project_ref text, p_transaction_count bigint)
      returns text language plpgsql security definer set search_path = ''
      as $override$
      begin
        if p_project_ref = 'krydukthwdvccggbyjfw' and p_transaction_count between 1 and 5000 then
          return '7656985631720456337';
        elsif p_project_ref = 'otbqfijerkieoxwpxjnm' and p_transaction_count between 1 and 2 then
          return '7575202818581710058';
        end if;
        raise exception 'test target gate rejected request';
      end
      $override$;`);

    const tableId = "00000000-0000-4000-8000-00000000e401";
    const userId = primaryUserId;
    const userAccountId = "00000000-0000-4000-8000-00000000e402";
    const escrowId = "00000000-0000-4000-8000-00000000e403";
    const transactionIds = [
      "00000000-0000-4000-8000-00000000e404",
      "00000000-0000-4000-8000-00000000e405",
    ];
    const cutoff = "2026-08-01T00:00:00Z";
    const createdAt = ["2026-07-01T00:00:00Z", "2026-07-02T00:00:00Z"];

    await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant)
      values ($1::uuid, 'CLOSED', true);`, [tableId]);
    await tx.unsafe(`insert into public.chips_accounts (id, user_id, system_key, account_type, status, balance)
      values ($1::uuid, $2::uuid, null, 'USER', 'active', 10);`, [userAccountId, userId]);
    await tx.unsafe(`insert into public.chips_accounts (id, user_id, system_key, account_type, status, balance)
      values ($1::uuid, null, $2, 'ESCROW', 'active', 0);`, [escrowId, `POKER_TABLE:${tableId}`]);
    await tx.unsafe(`insert into public.poker_state (table_id, state)
      values ($1::uuid, '{"phase":"HAND_DONE","handId":""}'::jsonb);`, [tableId]);

    const entryIds = [];
    for (let index = 0; index < transactionIds.length; index += 1) {
      await tx.unsafe(`insert into public.chips_transactions (
        id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
      ) values ($1::uuid, $2, $3::jsonb, $4, $5, $6, $7::uuid, $8::timestamptz);`, [
        transactionIds[index],
        `table:${tableId}`,
        JSON.stringify({ tableId }),
        `poker:human-terminal-cashout:v1:${tableId}:closed-human-prune-evidence-${index}`,
        (index === 0 ? "a" : "b").repeat(64),
        index === 0 ? "TABLE_BUY_IN" : "TABLE_CASH_OUT",
        userId,
        sql.typed(createdAt[index], 25),
      ]);
      const rows = await tx.unsafe(`with accounts as (
        select id, account_type from public.chips_accounts
        where id = $2::uuid or id = $3::uuid
      )
      insert into public.chips_entries (transaction_id, account_id, amount, metadata)
      select $1::uuid, id,
             case
               when $4::boolean and account_type = 'USER' then -10
               when $4::boolean and account_type = 'ESCROW' then 10
               when not $4::boolean and account_type = 'USER' then 10
               when not $4::boolean and account_type = 'ESCROW' then -10
             end,
             '{}'::jsonb
      from accounts order by account_type returning id;`, [
        transactionIds[index], userAccountId, escrowId, index === 0,
      ]);
      entryIds.push(...rows.map((row) => String(row.id)).sort((left, right) => (BigInt(left) < BigInt(right) ? -1 : 1)));
    }

    const compressedHash = "2".repeat(64);
    const objectPath = `v1/sha256/${compressedHash}.jsonl.gz`;
    await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      object_path, project_ref, format_version, source_policy_id, cutoff,
      cursor_start_created_at, cursor_start_id, cursor_end_created_at, cursor_end_id,
      first_created_at, last_created_at, transaction_count, entry_count, tx_types,
      raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits,
      net_amount, status, committed_at
    ) values (
      $1, 'krydukthwdvccggbyjfw', 1, $2, $3::timestamptz, $4::timestamptz, $5::uuid,
      $6::timestamptz, $7::uuid, $8::timestamptz, $6::timestamptz,
      2, 4, '{"TABLE_BUY_IN":1,"TABLE_CASH_OUT":1}'::jsonb,
      100, 80, $9, $10, 20, 20, 0, 'committed', timezone('utc', now())
    );`, [
      objectPath, closedHumanPolicyId, sql.typed(cutoff, 25), sql.typed("2026-06-30T23:59:59Z", 25),
      transactionIds[0], sql.typed(createdAt[1], 25), transactionIds[1],
      sql.typed(createdAt[0], 25), "1".repeat(64), compressedHash,
    ]);

    const pruneStore = createPruneStore({
      unsafe: (...args) => tx.unsafe(...args),
      begin: async (callback) => callback({
        unsafe: (query, parameters) => query === "set transaction isolation level repeatable read;"
          ? Promise.resolve([])
          : tx.unsafe(query, parameters),
      }),
      typed: (value, type) => sql.typed(value, type),
    });
    const manifest = await pruneStore.getManifest(objectPath);
    assert.equal(manifest.source_policy_id, closedHumanPolicyId, "closed-human dry-run manifest must retain its source policy");
    const proofResult = await pruneStore.registerProof(manifest, { transactionIds, entryIds });
    assert.equal(proofResult.state, "proof_registered", "closed-human USER/ESCROW archive must register immutable proof");

    const validDryRows = await tx.unsafe(
      "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], false) as result;",
      [objectPath, transactionIds, entryIds],
    );
    assert.equal(validDryRows[0].result.state, "ready", "closed-human USER/ESCROW BUY_IN + CASH_OUT must pass dry-run");
    assert.equal(Number(validDryRows[0].result.user_transactions), 2, "closed-human dry-run must report two user transactions");
    assert.equal(Number(validDryRows[0].result.user_entries), 2, "closed-human dry-run must report two USER entries");

    const closedHumanDryRows = await tx.unsafe(
      "select public.chips_prune_closed_human_table_archive_batch($1, $2::uuid[], $3::bigint[], $4::uuid, $5::boolean, $6::bigint) as result;",
      [objectPath, transactionIds, entryIds, tableId, false, null],
    );
    assert.equal(closedHumanDryRows[0].result.state, "ready", "closed-human exact dry-run must pass the policy RLS gate");
    assert.equal(closedHumanDryRows[0].result.policy_id, closedHumanPolicyId);
    assert.equal(closedHumanDryRows[0].result.table_id, tableId);

    const malformedTableId = "00000000-0000-4000-8000-00000000e411";
    const malformedUserId = idempotentUserId;
    const malformedUserAccountId = "00000000-0000-4000-8000-00000000e412";
    const malformedEscrowId = "00000000-0000-4000-8000-00000000e413";
    const malformedTransactionId = "00000000-0000-4000-8000-00000000e414";
    const malformedCreatedAt = "2026-07-03T00:00:00Z";

    await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant)
      values ($1::uuid, 'CLOSED', true);`, [malformedTableId]);
    await tx.unsafe(`insert into public.chips_accounts (id, user_id, system_key, account_type, status, balance)
      values ($1::uuid, $2::uuid, null, 'USER', 'active', 10);`, [malformedUserAccountId, malformedUserId]);
    await tx.unsafe(`insert into public.chips_accounts (id, user_id, system_key, account_type, status, balance)
      values ($1::uuid, null, $2, 'ESCROW', 'active', 0);`, [malformedEscrowId, `POKER_TABLE:${malformedTableId}`]);
    await tx.unsafe(`insert into public.chips_transactions (
      id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
    ) values ($1::uuid, $2, $3::jsonb, $4, $5, $6, $7::uuid, $8::timestamptz);`, [
      malformedTransactionId,
      `table:${malformedTableId}`,
      JSON.stringify({ tableId: malformedTableId }),
      "closed-human-prune-malformed",
      "c".repeat(64),
      "TABLE_BUY_IN",
      malformedUserId,
      sql.typed(malformedCreatedAt, 25),
    ]);
    const malformedEntryRows = await tx.unsafe(`with accounts as (
      select id, account_type from public.chips_accounts
      where id = $2::uuid or id = $3::uuid
    )
    insert into public.chips_entries (transaction_id, account_id, amount, metadata)
    select $1::uuid, id,
           case when account_type = 'USER' then 10 else -10 end,
           '{}'::jsonb
    from accounts order by account_type returning id;`, [
      malformedTransactionId, malformedUserAccountId, malformedEscrowId,
    ]);
    const malformedEntryIds = malformedEntryRows.map((row) => String(row.id))
      .sort((left, right) => (BigInt(left) < BigInt(right) ? -1 : 1));
    await tx.unsafe("update public.chips_accounts set balance = 0 where id = $1::uuid;", [malformedEscrowId]);
    const malformedCompressedHash = "3".repeat(64);
    const malformedObjectPath = `v1/sha256/${malformedCompressedHash}.jsonl.gz`;
    await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      object_path, project_ref, format_version, source_policy_id, cutoff,
      cursor_start_created_at, cursor_start_id, cursor_end_created_at, cursor_end_id,
      first_created_at, last_created_at, transaction_count, entry_count, tx_types,
      raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits,
      net_amount, status, committed_at
    ) values (
      $1, 'krydukthwdvccggbyjfw', 1, $2, $3::timestamptz, $4::timestamptz, $5::uuid,
      $6::timestamptz, $7::uuid, $6::timestamptz, $6::timestamptz,
      1, 2, '{"TABLE_BUY_IN":1}'::jsonb,
      100, 80, $8, $9, 10, 10, 0, 'committed', timezone('utc', now())
    );`, [
      malformedObjectPath, closedHumanPolicyId, sql.typed(cutoff, 25), sql.typed("2026-06-30T23:59:59Z", 25),
      malformedTransactionId, sql.typed(malformedCreatedAt, 25), malformedTransactionId,
      "4".repeat(64), malformedCompressedHash,
    ]);
    const malformedManifest = await pruneStore.getManifest(malformedObjectPath);
    const malformedProof = await pruneStore.registerProof(malformedManifest, {
      transactionIds: [malformedTransactionId],
      entryIds: malformedEntryIds,
    });
    assert.equal(malformedProof.state, "proof_registered", "malformed closed-human archive must register proof before fail-closed dry-run");
    await expectSavepointError(
      tx,
      "closed_human_malformed_shape",
      () => tx.unsafe(
        "select public.chips_prune_committed_archive_batch($1, $2::uuid[], $3::bigint[], false) as result;",
        [malformedObjectPath, [malformedTransactionId], malformedEntryIds],
      ),
      /outside the technical TABLE_BUY_IN\/TABLE_CASH_OUT whitelist/,
    );

    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertLegacyAllowlistCleanupContracts(sql) {
  const masterIds = fs.readFileSync(
    path.join(process.cwd(), "data/chips-ledger/legacy-stage-allowlist-v1/legacy-stage-allowlist-v1.master.ids"),
    "utf8",
  ).trim().split("\n").map((value) => value.trim()).filter(Boolean).sort();
  assert.equal(masterIds.length, 974, "legacy cleanup contract must use the frozen master allowlist");
  const tableId = masterIds[0];
  const escrowId = "00000000-0000-4000-8000-00000000c402";
  const transactionIds = [
    "00000000-0000-4000-8000-00000000c403",
    "00000000-0000-4000-8000-00000000c404",
  ];
  const replayTransactionId = "00000000-0000-4000-8000-00000000c405";
  const cursorStartId = "00000000-0000-4000-8000-00000000c400";
  const cutoff = "2026-08-17T16:51:28.074Z";
  const cursorStartCreatedAt = "2026-08-16T23:59:59.000001Z";
  const createdAt = ["2026-08-17T00:00:00.000001Z", "2026-08-17T00:00:00.000002Z"];
  const registryKeys = [
    `join-buyin:${tableId}:legacy-cleanup:0`,
    `poker:bot-terminal-cashout:v1:${tableId}:legacy-cleanup-1`,
  ].sort();
  const ROLLBACK = new Error("legacy-allowlist-cleanup-rollback");

  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    const dryRunDefinitions = await tx.unsafe(`
      select
        pg_catalog.pg_get_functiondef('public.chips_assert_legacy_stage_allowlist_batch(text,uuid[],bigint[],uuid[],uuid[],text,text,bigint,bigint,text,text,text,timestamptz)'::regprocedure) as assertion_definition,
        pg_catalog.pg_get_functiondef('public.chips_prune_legacy_stage_allowlist_batch(text,uuid[],bigint[],uuid[],text,text,text[],boolean,bigint)'::regprocedure) as batch_definition,
        pg_catalog.pg_get_functiondef('public.chips_prune_legacy_stage_allowlist_orchestrated_batch(bigint,text,text,uuid[],bigint[],uuid[],text,text,text[],boolean)'::regprocedure) as orchestrated_definition;
    `);
    assert.match(dryRunDefinitions[0].assertion_definition, /current_setting\('transaction_read_only'\)[\s\S]*for update;/i, "proof and execute must retain the assertion lock outside read-only transactions");
    assert.match(dryRunDefinitions[0].batch_definition, /if p_execute then[\s\S]*for update;[\s\S]*else[\s\S]*select batches\.\* into batch[\s\S]*where batches\.object_path = p_object_path\s*;/i, "execute must retain the manifest lock while dry-run reads it");
    assert.doesNotMatch(dryRunDefinitions[0].batch_definition, /chips_prune_committed_archive_batch_internal\([^;]*,\s*false\)/i, "dry-run must not call the lock-bearing generic pruner");
    assert.match(dryRunDefinitions[0].orchestrated_definition, /if p_execute then[\s\S]*for share;[\s\S]*else[\s\S]*select runs\.\* into run_row[\s\S]*where runs\.run_id = p_run_id/i, "execute must retain the run lock while dry-run reads it");
    assert.match(dryRunDefinitions[0].orchestrated_definition, /if p_execute then[\s\S]*for update;[\s\S]*else[\s\S]*select batches\.\* into batch[\s\S]*where batches\.object_path = p_object_path/i, "execute must retain the batch lock while dry-run reads it");
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
      returns text language sql security definer set search_path = ''
      as $override$ select '7656985631720456337'::text $override$;`);
    await tx.unsafe(`create or replace function public.chips_assert_archive_prune_target(p_project_ref text, p_transaction_count bigint)
      returns text language plpgsql security definer set search_path = ''
      as $override$
      begin
        if p_project_ref = 'krydukthwdvccggbyjfw' and p_transaction_count between 1 and 5000 then
          return '7656985631720456337';
        end if;
        raise exception 'legacy cleanup target gate rejected request';
      end
      $override$;`);

    await tx.unsafe("select public.chips_set_table_fence_active(false);");
    await tx.unsafe(`insert into public.poker_tables (id, status, has_human_participant, bot_only_proof_eligible)
      values ($1::uuid, 'OPEN', false, false);`, [tableId]);
    await tx.unsafe(`insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
      values ($1::uuid, 'ESCROW', $2, 'active', 0, 1);`, [escrowId, `POKER_TABLE:${tableId}`]);

    for (let index = 0; index < transactionIds.length; index += 1) {
      await tx.unsafe(`insert into public.chips_transactions (
        id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
      ) values ($1::uuid, $2, $3::jsonb, $4, $5, $6, null, $7::timestamptz);`, [
        transactionIds[index],
        `table:${tableId}`,
        { tableId },
        registryKeys[index],
        (index === 0 ? "c" : "d").repeat(64),
        index === 0 ? "TABLE_BUY_IN" : "TABLE_CASH_OUT",
        sql.typed(createdAt[index], 25),
      ]);
    }
    const entryIds = [];
    for (let index = 0; index < transactionIds.length; index += 1) {
      const entryRows = await tx.unsafe(`with accounts as (
        select id, system_key from public.chips_accounts
        where (account_type = 'SYSTEM' and system_key = 'GENESIS') or id = $2::uuid
      )
      insert into public.chips_entries (transaction_id, account_id, amount, metadata)
      select $1::uuid, id,
             case
               when $3::boolean and system_key = 'GENESIS' then -10
               when $3::boolean then 10
               when system_key = 'GENESIS' then 10
               else -10
             end,
             '{}'::jsonb
      from accounts order by system_key returning id;`, [transactionIds[index], escrowId, index === 0]);
      entryIds.push(...entryRows.map((row) => String(row.id)).sort((left, right) => BigInt(left) < BigInt(right) ? -1 : 1));
    }
    await tx.unsafe("set constraints all immediate;");
    await tx.unsafe("select public.chips_set_table_fence_active(true);");
    await tx.unsafe("update public.poker_tables set status = 'CLOSED' where id = $1::uuid;", [tableId]);

    const batchHashRows = await tx.unsafe(
      "select public.chips_archive_uuid_ids_sha256($1::uuid[]) as hash;",
      [[tableId]],
    );
    const batchTableIdsSha256 = batchHashRows[0].hash;
    const compressedHash = "c".repeat(64);
    const rawHash = "b".repeat(64);
    const objectPath = `v1/sha256/${compressedHash}.jsonl.gz`;
    const manifestRows = await tx.unsafe(`insert into public.chips_ledger_archive_batches (
      batch_id, object_path, project_ref, format_version, source_policy_id, cutoff,
      cursor_start_created_at, cursor_start_id, cursor_end_created_at, cursor_end_id,
      first_created_at, last_created_at, transaction_count, entry_count, tx_types,
      raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits, net_amount,
      status, committed_at, legacy_allowlist_sha256, legacy_batch_table_ids_sha256,
      legacy_master_table_ids, legacy_master_table_count, legacy_batch_number,
      legacy_batch_table_count, legacy_source_run, legacy_query_sha256,
      legacy_stage_system_identifier
    ) overriding system value values (
      13, $1, 'krydukthwdvccggbyjfw', 2, 'legacy_stage_allowlist_v1', $2::timestamptz,
      $3::timestamptz, $4::uuid, $5::timestamptz, $6::uuid,
      $7::timestamptz, $8::timestamptz, 2, 4, '{"TABLE_BUY_IN":1,"TABLE_CASH_OUT":1}'::jsonb,
      100, 80, $9, $10, 20, 20, 0, 'committed', timezone('utc', now()),
      '611ab69ba8ee160a4957f8fe9514c919b9f4129bc1ea7842778b04d28ea6ca05', $11,
      $12::uuid[], 974, 1, 1, '32753223679',
      '9bd27ff7a2749a879707e823982f708e6abf86beffcdf8f97c5deac05f00ca09',
      '7656985631720456337'
    ) returning batch_id;`, [
      objectPath,
      sql.typed(cutoff, 25),
      sql.typed(cursorStartCreatedAt, 25),
      cursorStartId,
      sql.typed(createdAt[1], 25),
      transactionIds[1],
      sql.typed(createdAt[0], 25),
      sql.typed(createdAt[1], 25),
      rawHash,
      compressedHash,
      batchTableIdsSha256,
      masterIds,
    ]);
    const batchId = String(manifestRows[0].batch_id);
    const pruneStore = createPruneStore({
      unsafe: (...args) => tx.unsafe(...args),
      begin: async (callback) => callback({
        unsafe: (query, parameters = []) => /^\s*set (transaction|local) /i.test(query)
          ? Promise.resolve([])
          : tx.unsafe(query, parameters),
      }),
      typed: (value, type) => sql.typed(value, type),
    });
    const adapterManifest = await pruneStore.getManifest(objectPath);
    const evidence = {
      transactionIds,
      entryIds,
      registryKeys,
      legacyTableIds: [tableId],
      legacyMasterTableIds: masterIds,
      legacyAllowlistSha256: "611ab69ba8ee160a4957f8fe9514c919b9f4129bc1ea7842778b04d28ea6ca05",
      legacyBatchTableIdsSha256: batchTableIdsSha256,
    };
    const proofResult = await pruneStore.registerLegacyStageAllowlistProof(adapterManifest, evidence);
    assert.equal(proofResult.state, "proof_registered", "legacy proof must register before cleanup");

    const idProofRows = await tx.unsafe(`select
      archived_transaction_ids_sha256, archived_entry_ids_sha256, archive_proof_verified_at
      from public.chips_ledger_archive_batches where batch_id = $1;`, [batchId]);
    assert.ok(idProofRows[0].archive_proof_verified_at, "legacy proof must create the immutable archive ID receipt");
    const legacyTransactionHash = idProofRows[0].archived_transaction_ids_sha256;
    const legacyEntryHash = idProofRows[0].archived_entry_ids_sha256;

    const authorizationRows = await tx.unsafe(
      "select public.chips_authorize_legacy_stage_allowlist_batch($1::bigint, $2, $3) as result;",
      [batchId, `GO ${batchId}`, evidence.legacyAllowlistSha256],
    );
    assert.equal(authorizationRows[0].result.state, "authorized");
    const authorizationReceipt = await tx.unsafe(`select
      destructive_go_at,
      destructive_go_batch_id::text as destructive_go_batch_id
      from public.chips_ledger_archive_batches where batch_id = $1;`, [batchId]);
    assert.ok(authorizationReceipt[0].destructive_go_at, "authorization must persist destructive_go_at");
    assert.equal(authorizationReceipt[0].destructive_go_batch_id, batchId, "authorization must persist the exact batch ID");
    await tx.unsafe("select set_config('chips.bot_only_go', '', true);");

    const balancesBefore = await tx.unsafe(`select id, balance, next_entry_seq
      from public.chips_accounts where id = $1::uuid;`, [escrowId]);
    const scopedAccountIds = balancesBefore.map((row) => row.id);
    const economicsBefore = await tx.unsafe(`select
      coalesce((select sum(balance) from public.chips_accounts where id = any($1::uuid[])), 0)::text as balance_total,
      coalesce((select sum(next_entry_seq) from public.chips_accounts where id = any($1::uuid[])), 0)::text as next_entry_seq_total,
      coalesce((select sum(amount) from public.chips_entries where transaction_id = any($2::uuid[])), 0)::text as conservation;`,
      [scopedAccountIds, transactionIds]);
    await tx.unsafe("select public.chips_set_table_fence_active(false);");
    await expectSavepointError(tx, "legacy_fence_off", () => pruneStore.cleanupLegacyStageAllowlist(
      objectPath, evidence, true, batchId,
    ), /Active TABLE fence is required|active TABLE fence/i);
    const fenceOffState = await tx.unsafe(`select
      (select count(*) from public.chips_transactions where id = any($1::uuid[])) as hot_transactions,
      (select count(*) from public.chips_entries where transaction_id = any($1::uuid[])) as hot_entries,
      (select count(*) from public.chips_transaction_idempotency where idempotency_key = any($2::text[])) as registry_rows,
      (select pruned_at from public.chips_ledger_archive_batches where batch_id = $3) as pruned_at;`, [transactionIds, registryKeys, batchId]);
    assert.equal(Number(fenceOffState[0].hot_transactions), 2);
    assert.equal(Number(fenceOffState[0].hot_entries), 4);
    assert.equal(Number(fenceOffState[0].registry_rows), 2);
    assert.equal(fenceOffState[0].pruned_at, null);
    await tx.unsafe("select public.chips_set_table_fence_active(true);");
    const cleanupResult = await pruneStore.cleanupLegacyStageAllowlist(objectPath, evidence, true, batchId);
    assert.equal(cleanupResult.state, "pruned");
    assert.equal(Number(cleanupResult.registry_keys), 2);
    assert.equal(cleanupResult.remaining_registry_count, 0);

    const postRows = await tx.unsafe(`select
      (select count(*) from public.chips_transactions where id = any($1::uuid[])) as hot_transactions,
      (select count(*) from public.chips_entries where transaction_id = any($1::uuid[])) as hot_entries,
      (select count(*) from public.chips_transaction_idempotency where archive_batch_id = $2) as remaining_registry,
      (select count(*) from public.chips_transaction_idempotency where idempotency_key = any($3::text[])) as replay_keys,
      (select pruned_at from public.chips_ledger_archive_batches where batch_id = $2) as pruned_at,
      (select registry_cleaned_at from public.chips_ledger_archive_batches where batch_id = $2) as registry_cleaned_at,
      (select pruned_transaction_count from public.chips_ledger_archive_batches where batch_id = $2) as pruned_transaction_count,
      (select pruned_entry_count from public.chips_ledger_archive_batches where batch_id = $2) as pruned_entry_count,
      (select pruned_transaction_ids_sha256 from public.chips_ledger_archive_batches where batch_id = $2) as pruned_transaction_ids_sha256,
      (select pruned_entry_ids_sha256 from public.chips_ledger_archive_batches where batch_id = $2) as pruned_entry_ids_sha256,
      (select registry_cleaned_key_count from public.chips_ledger_archive_batches where batch_id = $2) as receipt_count,
      (select registry_cleaned_keys_sha256 from public.chips_ledger_archive_batches where batch_id = $2) as receipt_hash;`,
      [transactionIds, batchId, registryKeys]);
    assert.equal(Number(postRows[0].hot_transactions), 0);
    assert.equal(Number(postRows[0].hot_entries), 0);
    assert.equal(Number(postRows[0].remaining_registry), 0);
    assert.equal(Number(postRows[0].replay_keys), 0);
    assert.ok(postRows[0].pruned_at, "cleanup must write pruned_at");
    assert.ok(postRows[0].registry_cleaned_at, "cleanup must write registry_cleaned_at");
    assert.equal(Number(postRows[0].pruned_transaction_count), 2);
    assert.equal(Number(postRows[0].pruned_entry_count), 4);
    assert.equal(postRows[0].pruned_transaction_ids_sha256, legacyTransactionHash);
    assert.equal(postRows[0].pruned_entry_ids_sha256, legacyEntryHash);
    assert.equal(Number(postRows[0].receipt_count), 2);
    assert.equal(postRows[0].receipt_hash, cleanupResult.registry_keys_sha256);

    await expectSavepointError(tx, "legacy_replay_old_key", () => tx.unsafe(`insert into public.chips_transactions (
      id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
    ) values ($1::uuid, $2, $3::jsonb, $4, $5, 'TABLE_BUY_IN', null, $6::timestamptz);`, [
      replayTransactionId,
      `table:${tableId}`,
      { tableId },
      registryKeys[0],
      "e".repeat(64),
      sql.typed("2026-08-17T00:00:00.000003Z", 25),
    ]), /P8903|closed or missing/i);

    const retryResult = await pruneStore.cleanupLegacyStageAllowlist(objectPath, evidence, true, batchId);
    assert.equal(retryResult.state, "already_pruned", "legacy cleanup retry must be idempotent");
    assert.equal(Number(retryResult.remaining_registry_count), 0);
    const balancesAfter = await tx.unsafe(`select id, balance, next_entry_seq
      from public.chips_accounts where id = $1::uuid;`, [escrowId]);
    assert.deepEqual(balancesAfter, balancesBefore, "legacy cleanup must not change balances or next_entry_seq");
    const economicsAfter = await tx.unsafe(`select
      coalesce((select sum(balance) from public.chips_accounts where id = any($1::uuid[])), 0)::text as balance_total,
      coalesce((select sum(next_entry_seq) from public.chips_accounts where id = any($1::uuid[])), 0)::text as next_entry_seq_total,
      coalesce((select sum(amount) from public.chips_entries where transaction_id = any($2::uuid[])), 0)::text as conservation;`,
      [scopedAccountIds, transactionIds]);
    assert.deepEqual(economicsAfter, economicsBefore, "legacy cleanup must preserve economic snapshot");

    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertLegacyUnprunedRegistrySelectorContract(sql) {
  const tableIds = Array.from({ length: 10 }, (_, index) =>
    `00000000-0000-4000-8000-${String(0xe601 + index).padStart(12, "0")}`);
  const transactionIds = Array.from({ length: 60 }, (_, index) =>
    `00000000-0000-4000-8000-${String(0xe701 + index).padStart(12, "0")}`);
  const registryKeys = transactionIds.map((_, index) =>
    `bot-seed-buyin:${tableIds[index % tableIds.length]}:legacy-unpruned-${String(index).padStart(2, "0")}`);
  const ROLLBACK = new Error("legacy-unpruned-registry-selector-rollback");

  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe("select public.chips_set_table_fence_active(false);");
    for (let index = 0; index < tableIds.length; index += 1) {
      const tableId = tableIds[index];
      await tx.unsafe(`insert into public.poker_tables (
        id, status, has_human_participant, bot_only_proof_eligible
      ) values ($1::uuid, 'CLOSED', false, false);`, [tableId]);
      await tx.unsafe(`insert into public.chips_accounts (
        id, account_type, system_key, status, balance, next_entry_seq
      ) values ($1::uuid, 'ESCROW', $2, 'active', 0, 1);`, [
        `00000000-0000-4000-8000-${String(0xe801 + index).padStart(12, "0")}`,
        `POKER_TABLE:${tableId}`,
      ]);
    }
    for (let index = 0; index < transactionIds.length; index += 1) {
      const tableId = tableIds[index % tableIds.length];
      await tx.unsafe(`insert into public.chips_transactions (
        id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id, created_at
      ) values ($1::uuid, $2, $3::jsonb, $4, $5, $6, null, $7::timestamptz);`, [
        transactionIds[index],
        `BOT_SEED_BUY_IN:${tableId}:${index}`,
        { tableId },
        registryKeys[index],
        crypto.createHash("sha256").update(registryKeys[index]).digest("hex"),
        index % 2 === 0 ? "TABLE_BUY_IN" : "TABLE_CASH_OUT",
        sql.typed(`2026-08-17T00:00:${String(index % 60).padStart(2, "0")}.000001Z`, 25),
      ]);
    }
    await tx.unsafe("select public.chips_set_table_fence_active(true);");

    // Exercise the exact production snapshot queries on disposable PostgreSQL.
    // The fixture transaction is rollback-only; production wraps this helper in
    // REPEATABLE READ, READ ONLY before using either state.
    const escrowAccountIds = tableIds.map((_, index) =>
      `00000000-0000-4000-8000-${String(0xe801 + index).padStart(12, "0")}`);
    const snapshotPlan = { batchTableIds: tableIds };
    const unprunedSnapshot = await collectExecutionSnapshot(
      tx,
      snapshotPlan,
      escrowAccountIds,
      "unpruned",
    );
    assert.equal(unprunedSnapshot.registryCount, 60);
    assert.equal(unprunedSnapshot.transactionCount, 60);
    assert.equal(unprunedSnapshot.entryCount, 0);
    assert.equal(unprunedSnapshot.conservation.entryCount, 0);
    assert.equal(unprunedSnapshot.conservation.entrySum, "0");

    const prunedSnapshot = await collectExecutionSnapshot(
      tx,
      snapshotPlan,
      escrowAccountIds,
      "pruned",
    );
    assert.equal(prunedSnapshot.registryCount, 0);
    assert.equal(prunedSnapshot.transactionCount, 0);
    assert.equal(prunedSnapshot.entryCount, 0);
    assert.equal(prunedSnapshot.conservation.entryCount, 0);
    assert.equal(prunedSnapshot.conservation.entrySum, "0");

    const rows = await tx.unsafe(`
      select
        registry.idempotency_key,
        registry.transaction_id::text as transaction_id,
        registry.table_id::text as table_id,
        registry.tx_type::text as tx_type,
        registry.user_id::text as user_id,
        registry.archive_batch_id::text as archive_batch_id
      from public.chips_transaction_idempotency registry
      where ${legacyStageAllowlistRegistryPredicate("$1")}
      order by registry.idempotency_key;
    `, [tableIds]);
    assert.equal(rows.length, 60, "unpruned selector must return all 60 registry rows");
    const expectedKeysSha256 = hashLegacyStageAllowlistRegistryKeys([...registryKeys].sort());
    const selection = assertLegacyStageAllowlistRegistryRows(rows, {
      tableIds,
      expectedCount: 60,
      expectedKeysSha256,
    });
    assert.equal(selection.keysSha256, expectedKeysSha256);
    assert.equal(new Set(rows.map((row) => row.table_id)).size, 10);
    assert.ok(rows.every((row) => row.archive_batch_id === null));

    // Execute the production audit query against disposable PostgreSQL with
    // its actual one-parameter binding. This must not be reduced to a mock.
    const auditRows = await tx.unsafe(LEGACY_STAGE_ALLOWLIST_AUDIT_SQL.registry, [tableIds]);
    assert.equal(auditRows.length, 60, "audit registry query must return all 60 rows");
    assert.deepEqual(
      auditRows.map((row) => row.idempotency_key),
      rows.map((row) => row.idempotency_key),
      "audit registry query must use the same exact table selector",
    );
    assertLegacyStageAllowlistRegistryRows(auditRows, {
      tableIds,
      expectedCount: 60,
      expectedKeysSha256,
    });
    throw ROLLBACK;
  }).catch((error) => {
    if (error !== ROLLBACK) throw error;
  });
}

async function assertScopedSnapshotIgnoresParallelUnrelatedActivity(sql) {
  const snapshotSql = postgres(dbUrl, { max: 1 });
  const activitySql = postgres(dbUrl, { max: 1 });
  let scopedAccountId = null;
  let genesisBefore = null;
  const parallelTableId = "00000000-0000-4000-8000-00000000cafe";
  try {
    const accountRows = await sql`
      insert into public.chips_accounts (account_type, system_key, status, balance, next_entry_seq)
      values ('ESCROW', ${`POKER_TABLE:${parallelTableId}`}, 'active', 100, 7)
      returning id::text as id;
    `;
    scopedAccountId = accountRows[0].id;
    const scopedIds = [scopedAccountId];
    const genesisRows = await sql`
      select balance::text as balance, next_entry_seq::text as next_entry_seq
      from public.chips_accounts
      where account_type = 'SYSTEM' and system_key = 'GENESIS';
    `;
    assert.equal(genesisRows.length, 1, "GENESIS fixture must exist for scoped snapshot regression");
    genesisBefore = genesisRows[0];
    const result = await snapshotSql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level repeatable read, read only;");
      const before = await tx.unsafe(`
        select id::text as id, balance::text as balance, next_entry_seq::text as next_entry_seq
        from public.chips_accounts
        where id = any($1::uuid[])
        order by id;
      `, [scopedIds]);
      const beforeConservation = await tx.unsafe(`
        select coalesce(sum(amount), 0)::text as entry_sum
        from public.chips_entries
        where account_id = any($1::uuid[]);
      `, [scopedIds]);
      await activitySql`
        update public.chips_accounts
        set balance = balance + 1, next_entry_seq = next_entry_seq + 1
        where account_type = 'SYSTEM' and system_key = 'GENESIS';
      `;
      const after = await tx.unsafe(`
        select id::text as id, balance::text as balance, next_entry_seq::text as next_entry_seq
        from public.chips_accounts
        where id = any($1::uuid[])
        order by id;
      `, [scopedIds]);
      const afterConservation = await tx.unsafe(`
        select coalesce(sum(amount), 0)::text as entry_sum
        from public.chips_entries
        where account_id = any($1::uuid[]);
      `, [scopedIds]);
      return { before, after, beforeConservation, afterConservation };
    });
    assert.deepEqual(result.after, result.before, "unrelated account activity must not change scoped account snapshots");
    assert.deepEqual(result.afterConservation, result.beforeConservation, "unrelated activity must not change scoped conservation");
    const genesisChanged = await sql`
      select balance::text as balance, next_entry_seq::text as next_entry_seq
      from public.chips_accounts
      where account_type = 'SYSTEM' and system_key = 'GENESIS';
    `;
    assert.deepEqual(genesisChanged[0], {
      balance: String(Number(genesisBefore.balance) + 1),
      next_entry_seq: String(Number(genesisBefore.next_entry_seq) + 1),
    });
  } finally {
    if (genesisBefore) {
      await sql`
        update public.chips_accounts
        set balance = ${genesisBefore.balance}, next_entry_seq = ${genesisBefore.next_entry_seq}
        where account_type = 'SYSTEM' and system_key = 'GENESIS';
      `;
    }
    if (scopedAccountId) {
      await sql`
        update public.chips_accounts
        set account_type = 'SYSTEM', system_key = ${`TEST_CLEANUP:${scopedAccountId}`}
        where id = ${scopedAccountId}::uuid;
      `;
      await sql.unsafe("delete from public.chips_accounts where id = $1::uuid;", [scopedAccountId]);
    }
    await snapshotSql.end({ timeout: 5 });
    await activitySql.end({ timeout: 5 });
  }
}

async function assertBuyInSequencing(sql, expectedTreasurySeq) {
  const { getUserBalance, listUserLedger } = await withLedger();
  const userId = primaryUserId;
  const ledger = await listUserLedger(userId, { limit: 10 });
  assert.ok(Array.isArray(ledger.items), "User ledger should return items after buy-in");
  assert.ok(ledger.items.length > 0, "User ledger should include entries after buy-in");

  const userBalance = await getUserBalance(userId);
  assert.equal(userBalance.nextEntrySeq, 2, "User next_entry_seq should advance after first entry");
  const treasurySeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(treasurySeq, expectedTreasurySeq, "TREASURY next_entry_seq should advance as expected after buy-in");
  return { treasurySeq };
}

async function expectAtomicSequenceAllocation(sql, startingSeq) {
  const treasuryRows = await sql`
    select id, next_entry_seq
    from public.chips_accounts
    where account_type = 'SYSTEM'
      and system_key = 'TREASURY'
    limit 1;
  `;
  const treasuryId = treasuryRows?.[0]?.id;
  const beforeSeq = Number(treasuryRows?.[0]?.next_entry_seq || 0);
  assert.ok(treasuryId, "TREASURY account must exist before sequence allocation test");
  if (typeof startingSeq === "number") {
    assert.equal(beforeSeq, startingSeq, "TREASURY next_entry_seq should match expected starting value");
  }

  const seqKey = `sequence-${Date.now()}`;
  const seqHash = crypto.createHash("sha256").update(seqKey).digest("hex");

  const txIdRows = await sql`
    insert into public.chips_transactions (
      reference,
      description,
      metadata,
      idempotency_key,
      payload_hash,
      tx_type,
      created_by
    ) values (
      'sequence-check',
      'ensure atomic entry sequencing',
      '{}'::jsonb,
      ${seqKey},
      ${seqHash},
      'MINT',
      null
    )
    returning id;
  `;
  const txId = txIdRows?.[0]?.id;
  assert.ok(txId, "Sequence test requires a transaction id");

  let caught = null;
  try {
    await sql.begin(async (tx) => {
      await tx`
        insert into public.chips_entries (transaction_id, account_id, amount, metadata)
        select ${txId}, ${treasuryId}, v.amount, '{}'::jsonb
        from (values (1::bigint), (-1::bigint)) as v(amount);
      `;
    });
  } catch (error) {
    caught = error;
  }

  assert.ok(!caught, `Sequence allocation should not throw (got ${caught?.code || caught?.message || "unknown"})`);

  const entries = await sql`
    select entry_seq
    from public.chips_entries
    where transaction_id = ${txId}
    order by entry_seq;
  `;
  const entrySeqs = entries.map((row) => Number(row.entry_seq || 0));
  assert.deepEqual(
    entrySeqs,
    [beforeSeq, beforeSeq + 1],
    "Multi-row insert must assign distinct, contiguous entry_seq values"
  );

  const afterSeq = await accountNextSeq(sql, "TREASURY");
  assert.equal(afterSeq, beforeSeq + 2, "TREASURY next_entry_seq should advance for each inserted entry");
  return afterSeq;
}

async function assertEscrowAccountRetirementContracts(sql) {
  const tableId = "00000000-0000-4000-8000-00000000d401";
  const accountId = "00000000-0000-4000-8000-00000000d402";
  const archiveSha = "9".repeat(64);
  const rawSha = "8".repeat(64);
  const proofTxSha = "7".repeat(64);
  const proofEntrySha = "6".repeat(64);
  const registrySha = "5".repeat(64);
  const recoverySha = "4".repeat(64);
  const snapshotSha = "3".repeat(64);
  const objectPath = `v1/sha256/${archiveSha}.jsonl.gz`;
  const recoveryPath = `account-recovery/v1/sha256/${recoverySha}.json.gz`;
  const accountIds = [accountId];
  const stageGateRows = await sql.unsafe(
    "select pg_catalog.pg_get_functiondef('public.chips_assert_archive_prune_stage()'::regprocedure) as definition;",
  );

  const functionRows = await sql`
    select
      pg_catalog.pg_get_userbyid((select proowner from pg_catalog.pg_proc where oid = 'public.chips_retire_stage_escrow_accounts(bigint,uuid[],text,text,text,boolean,text)'::regprocedure)) as owner,
      has_function_privilege('service_role', 'public.chips_retire_stage_escrow_accounts(bigint,uuid[],text,text,text,boolean,text)', 'execute') as service_role_execute,
      has_table_privilege('chips_ledger_archive_pruner', 'public.chips_accounts', 'delete') as pruner_delete,
      (select enabled from public.chips_stage_escrow_account_retention_policy where policy_id = 'stage-ledger-escrow-account-retention-v1') as enabled;
  `;
  assert.equal(functionRows[0].owner, "chips_ledger_archive_pruner");
  assert.equal(functionRows[0].service_role_execute, false);
  assert.equal(functionRows[0].pruner_delete, true, "the SQL function owner needs DELETE, but its guard must reject a direct DELETE");
  assert.equal(functionRows[0].enabled, false, "account retirement must be disabled by default");

  await sql`
    insert into public.poker_tables (id, status, has_human_participant, bot_only_proof_eligible)
    values (${tableId}::uuid, 'CLOSED', false, true);
  `;
  await sql`
    insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
    values (${accountId}::uuid, 'ESCROW', ${`POKER_TABLE:${tableId}`}, 'active', 0, 19);
  `;
  const batchRows = await sql.unsafe(`
    insert into public.chips_ledger_archive_batches (
      object_path, project_ref, format_version, source_policy_id, cutoff, first_created_at, last_created_at,
      transaction_count, entry_count, tx_types, raw_bytes, compressed_bytes, raw_sha256,
      compressed_sha256, credits, debits, net_amount, status, committed_at,
      archive_proof_verified_at, archived_transaction_ids_sha256, archived_entry_ids_sha256,
      pruned_at, pruned_transaction_count, pruned_entry_count, pruned_transaction_ids_sha256,
      pruned_entry_ids_sha256, registry_cleaned_at, registry_cleaned_key_count,
      registry_cleaned_keys_sha256, bot_only_table_id, bot_only_table_count,
      bot_only_newest_created_at, bot_only_registry_keys_sha256, bot_only_out_of_scope_keys_sha256,
      bot_only_identity_count, bot_only_eligible_count
    ) values (
      $1, 'krydukthwdvccggbyjfw', 2, 'stage-ledger-bot-only-retention-7d-v1', $2::timestamptz, $2::timestamptz, $2::timestamptz,
      1, 1, '{"TABLE_BUY_IN":1}'::jsonb, 1, 1, $3, $4, 0, 0, 0, 'committed', timezone('utc', now()),
      timezone('utc', now()), $5, $6, timezone('utc', now()), 1, 1, $5, $6,
      timezone('utc', now()), 1, $7, $8::uuid, 1, $2::timestamptz, $7, $9, 1, 1
    ) returning batch_id::text as batch_id;
  `, [objectPath, "2026-09-01T00:00:00.000Z", rawSha, archiveSha, proofTxSha, proofEntrySha, registrySha, tableId, "a".repeat(64)]);
  const batchId = batchRows[0].batch_id;
  await sql.begin(async (tx) => {
    await tx.unsafe("select pg_catalog.set_config('chips.bot_only_go', '1', true);");
    await tx.unsafe(`update public.chips_ledger_archive_batches
      set destructive_go_at = timezone('utc', now()), destructive_go_batch_id = $1::bigint
      where batch_id = $1::bigint;`, [batchId]);
  });
  await sql.unsafe("delete from public.poker_tables where id = $1::uuid;", [tableId]);
  await sql.unsafe("select public.chips_set_table_fence_active(true);");

  const accountHashRows = await sql.unsafe("select public.chips_archive_uuid_ids_sha256($1::uuid[]) as hash;", [accountIds]);
  const accountHash = accountHashRows[0].hash;
  await sql.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
    returns text language sql security definer set search_path = ''
    as $escrow_stage_gate$ select '7656985631720456337'::text $escrow_stage_gate$;`);

  const wrongCanaryHash = accountHash.startsWith("0")
    ? `1${accountHash.slice(1)}`
    : `0${accountHash.slice(1)}`;
  let wrongCanaryError = null;
  try {
    await sql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level serializable;");
      await tx.unsafe("select public.chips_authorize_stage_escrow_account_retirement_canary($1::bigint, $2::text, $3::text);", [batchId, wrongCanaryHash, `GO ${batchId}`]);
    });
  } catch (error) {
    wrongCanaryError = error;
  }
  assert.match(wrongCanaryError?.message || "", /does not match current candidate/);
  assert.equal(wrongCanaryError?.code, "P8979");
  const unauthorizedCanaryRows = await sql.unsafe(`select canary_batch_id::text as canary_batch_id,
      canary_account_ids_sha256,
      canary_confirmation
    from public.chips_stage_escrow_account_retention_policy
    where policy_id = 'stage-ledger-escrow-account-retention-v1';`);
  assert.equal(unauthorizedCanaryRows[0].canary_batch_id, null, "a wrong hash must not immutably authorize the canary");
  assert.equal(unauthorizedCanaryRows[0].canary_account_ids_sha256, null);
  assert.equal(unauthorizedCanaryRows[0].canary_confirmation, null);

  let directDeleteError = null;
  try {
    await sql.unsafe("delete from public.chips_accounts where id = $1::uuid;", [accountId]);
  } catch (error) {
    directDeleteError = error;
  }
  assert.match(directDeleteError?.message || "", /Direct chips_accounts DELETE is forbidden/);

  let directReceiptError = null;
  try {
    await sql.begin(async (tx) => {
      await tx.unsafe("set local role chips_ledger_archive_pruner;");
      await tx.unsafe("select pg_catalog.set_config('chips.escrow_account_retirement_receipt', '1', true);");
      await tx.unsafe(`update public.chips_ledger_archive_batches
        set account_retirement_at = timezone('utc', now()),
            account_retirement_account_count = 1,
            account_retirement_account_ids_sha256 = $1,
            account_retirement_recovery_object_path = $2,
            account_retirement_recovery_object_sha256 = $3,
            account_retirement_snapshot_sha256 = $4
        where batch_id = $5::bigint;`, [accountHash, recoveryPath, recoverySha, snapshotSha, batchId]);
    });
  } catch (error) {
    directReceiptError = error;
  }
  assert.match(directReceiptError?.message || "", /Account-retirement receipt requires the archive pruner function/);

  // Keep canary authorization unchanged: establish exact GO while dependency-free.
  await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    await tx.unsafe("select public.chips_authorize_stage_escrow_account_retirement_canary($1::bigint, $2::text, $3::text);", [batchId, accountHash, `GO ${batchId}`]);
  });

  // Use the real producer: funding context contains the historical table ID,
  // but accounting belongs exclusively to SYSTEM GENESIS and bankroll.
  const refillControl = await sql`select * from public.poker_bot_refill_control where id = 1;`;
  await sql`update public.poker_bot_refill_control set enabled = true,
    expected_system_identifier = (select system_identifier::text from pg_catalog.pg_control_system()) where id = 1;`;
  const refillTier = await sql`select enabled from public.poker_bot_tier_policy where buy_in = 100;`;
  await sql`update public.poker_bot_tier_policy set enabled = true where buy_in = 100;`;
  const refillRows = await sql.unsafe("select public.poker_bot_pool_refill_demand(100, 'NORMAL', $1, 1) as result;", [`managed-bot-seed-buyin:${tableId}:1`]);
  await sql.unsafe("update public.poker_bot_refill_control set enabled = $1, expected_system_identifier = $2 where id = 1;",
    [refillControl[0].enabled, refillControl[0].expected_system_identifier]);
  await sql`update public.poker_bot_tier_policy set enabled = ${refillTier[0].enabled} where buy_in = 100;`;
  assert.equal(refillRows[0].result.status, "refilled");
  const refillId = refillRows[0].result.transactionId;
  const refillSnapshot = () => sql.unsafe(`select
    (select to_jsonb(t) from public.chips_transactions t where id = $1::uuid) as transaction,
    (select to_jsonb(r) from public.chips_transaction_idempotency r where transaction_id = $1::uuid) as registry,
    (select jsonb_agg(to_jsonb(e) order by e.id) from public.chips_entries e where transaction_id = $1::uuid) as entries,
    (select jsonb_agg(to_jsonb(a) order by a.id) from public.chips_accounts a
      where id in (select account_id from public.chips_entries where transaction_id = $1::uuid)) as accounts;`, [refillId]);
  const refillBefore = await refillSnapshot();
  assert.equal(refillBefore[0].entries.length, 2);
  assert.ok(refillBefore[0].entries.every((entry) => entry.account_id !== accountId));

  const readOnlySql = postgres(dbUrl, { max: 1, prepare: false });
  try {
    await sql.unsafe(`create table public.chips_escrow_retirement_unknown_fk_probe (
      account_id uuid references public.chips_accounts(id)
    );`);
    let unknownFkError = null;
    try {
      await readOnlySql.begin(async (tx) => {
        await tx.unsafe("set transaction isolation level repeatable read, read only;");
        await tx.unsafe(`select public.chips_retire_stage_escrow_accounts(
          $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, false, null
        ) as result;`, [batchId, accountIds, recoveryPath, recoverySha, snapshotSha]);
      });
    } catch (error) {
      unknownFkError = error;
    } finally {
      await sql.unsafe("drop table public.chips_escrow_retirement_unknown_fk_probe;");
    }
    assert.match(unknownFkError?.message || "", /Unknown foreign key dependency/);

    const prepare = () => readOnlySql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level repeatable read, read only;");
      return tx.unsafe(`select public.chips_retire_stage_escrow_accounts(
        $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, false, null
      ) as result;`, [batchId, accountIds, recoveryPath, recoverySha, snapshotSha]);
    });
    // Deliberately corrupt one fixture field on this disposable database only.
    // Re-enable immutable guards before prepare, then restore in finally.
    const rejectCorruption = async (table, column, value, code) => {
      const keyColumn = table === "chips_transaction_idempotency"
        ? (column === "transaction_id" ? "idempotency_key" : "transaction_id")
        : table === "chips_ledger_archive_batches" ? "batch_id" : "id";
      const key = keyColumn === "idempotency_key" ? refillBefore[0].registry.idempotency_key
        : table === "chips_entries" ? refillBefore[0].entries.find((e) => e.amount > 0).id
        : table === "chips_ledger_archive_batches" ? batchId : refillId;
      const original = await sql.unsafe(`select ${column} as value from public.${table} where ${keyColumn} = $1;`, [key]);
      const setValue = (next) => sql.begin(async (tx) => {
        await tx.unsafe(`alter table public.${table} disable trigger user;`);
        await tx.unsafe(`update public.${table} set ${column} = $1 where ${keyColumn} = $2;`,
          [next, key]);
        await tx.unsafe(`alter table public.${table} enable trigger user;`);
      });
      await setValue(value);
      try {
        await assert.rejects(prepare(), (error) => error.code === code,
          `${table}.${column} must fail closed with ${code}`);
      } finally {
        await setValue(original[0].value);
      }
    };
    const unknownLinkedKey = `unknown:${tableId}`;
    await sql.unsafe(`insert into public.chips_transaction_idempotency
      (idempotency_key, transaction_id, payload_hash, tx_type, transaction_created_at)
      values ($1, $2::uuid, $3, 'TABLE_BUY_IN', now());`, [unknownLinkedKey, refillId, "0".repeat(64)]);
    try {
      await assert.rejects(prepare(), (error) => error.code === "P8964",
        "a noncanonical registry row pointing to a valid refill is still a dependency");
    } finally {
      await sql.begin(async (tx) => {
        await tx.unsafe("alter table public.chips_transaction_idempotency disable trigger user;");
        await tx.unsafe("delete from public.chips_transaction_idempotency where idempotency_key = $1;", [unknownLinkedKey]);
        await tx.unsafe("alter table public.chips_transaction_idempotency enable trigger user;");
      });
    }
    await rejectCorruption("chips_transaction_idempotency", "table_id", tableId, "P8964");
    await rejectCorruption("chips_transaction_idempotency", "archive_batch_id", batchId, "P8964");
    await rejectCorruption("chips_transaction_idempotency", "tx_type", "TABLE_BUY_IN", "P8964");
    await rejectCorruption("chips_transaction_idempotency", "transaction_id", primaryUserId, "P8964");
    await rejectCorruption("chips_transaction_idempotency", "payload_hash", "0".repeat(64), "P8964");
    await rejectCorruption("chips_transactions", "metadata", {}, "P8964");
    await rejectCorruption("chips_transactions", "metadata", { ...refillBefore[0].transaction.metadata, tableId }, "P8964");
    await rejectCorruption("chips_transactions", "tx_type", "TABLE_BUY_IN", "P8964");
    await rejectCorruption("chips_transactions", "payload_hash", "0".repeat(64), "P8964");
    await rejectCorruption("chips_entries", "amount", Number(refillBefore[0].transaction.metadata.amount) + 1, "P8964");
    await rejectCorruption("chips_entries", "account_id", accountId, "P8962");
    // Without the text-matching registry row, the unverified live MINT must
    // still block P8965; a MINT label alone cannot bypass transaction identity.
    await rejectCorruption("chips_transaction_idempotency", "idempotency_key", "unrelated-registry-key", "P8965");
    await rejectCorruption("chips_ledger_archive_batches", "bot_only_eligible_count", null, "P8950");
    await sql`insert into public.chips_account_snapshot (account_id, balance, last_entry_seq) values (${accountId}::uuid, 0, 18);`;
    try {
      await assert.rejects(prepare(), (error) => error.code === "P8963");
    } finally {
      await sql`delete from public.chips_account_snapshot where account_id = ${accountId}::uuid;`;
    }
    await assert.rejects(readOnlySql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level repeatable read, read only;");
      await tx.unsafe(`select public.chips_retire_stage_escrow_accounts(
        $1::bigint, $2::uuid[], 'invalid-recovery', $3, $4, false, null
      );`, [batchId, accountIds, recoverySha, snapshotSha]);
    }), (error) => error.code === "P8946");

    const dryRows = await readOnlySql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level repeatable read, read only;");
      return tx.unsafe(`select public.chips_retire_stage_escrow_accounts(
        $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, false, null
      ) as result;`, [batchId, accountIds, recoveryPath, recoverySha, snapshotSha]);
    });
    assert.equal(dryRows[0].result.state, "eligible", "prepare must execute on a stable read-only snapshot");
    assert.equal(dryRows[0].result.read_only, true);
    assert.deepEqual(await refillSnapshot(), refillBefore, "read-only prepare must preserve refill accounting");
  } finally {
    await readOnlySql.end({ timeout: 5 });
  }

  const lockKey = "chips-ledger-stage-automation-v1:krydukthwdvccggbyjfw";
  const lockRows = await sql.unsafe(
    "select pg_catalog.pg_backend_pid()::text as backend_pid, pg_catalog.pg_try_advisory_lock(pg_catalog.hashtextextended($1, 0)) as acquired;",
    [lockKey],
  );
  assert.equal(lockRows[0].acquired, true, "execute contract must run while the Stage advisory lock is held");
  const executeRows = await sql.begin(async (tx) => {
    await tx.unsafe("set transaction isolation level serializable;");
    const retired = await tx.unsafe(`select public.chips_retire_stage_escrow_accounts(
      $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, true, $6::text
    ) as result;`, [batchId, accountIds, recoveryPath, recoverySha, snapshotSha, `GO ${batchId}`]);
    const replay = await tx.unsafe(`select public.chips_retire_stage_escrow_accounts(
      $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, true, $6::text
    ) as result;`, [batchId, accountIds, recoveryPath, recoverySha, snapshotSha, `GO ${batchId}`]);
    return { retired: retired[0].result, replay: replay[0].result };
  });
  await sql.unsafe("select pg_catalog.pg_advisory_unlock(pg_catalog.hashtextextended($1, 0));", [lockKey]);
  assert.equal(executeRows.retired.state, "retired");
  assert.equal(executeRows.replay.state, "already_retired");
  assert.deepEqual(await refillSnapshot(), refillBefore, "escrow retirement must preserve the unrelated MINT, registry, entries and SYSTEM balances");
  const stateRows = await sql.unsafe(`select
    (select count(*) from public.chips_accounts where id = $1::uuid) as account_count,
    account_retirement_account_count::text as receipt_count,
    account_retirement_account_ids_sha256 as receipt_hash,
    account_retirement_recovery_object_path as recovery_path,
    account_retirement_recovery_object_sha256 as recovery_sha,
    account_retirement_snapshot_sha256 as snapshot_sha
    from public.chips_ledger_archive_batches where batch_id = $2::bigint;`, [accountId, batchId]);
  assert.equal(Number(stateRows[0].account_count), 0);
  assert.equal(Number(stateRows[0].receipt_count), 1);
  assert.equal(stateRows[0].receipt_hash, accountHash);
  assert.equal(stateRows[0].recovery_path, recoveryPath);
  assert.equal(stateRows[0].recovery_sha, recoverySha);
  assert.equal(stateRows[0].snapshot_sha, snapshotSha);

  // Remove only this disposable fixture.  The trigger bypass is confined to
  // the local test transaction so the shared test database can run the
  // existing bot-only contracts with the TABLE fence initially inactive.
  await sql.begin(async (tx) => {
    await tx.unsafe("set local session_replication_role = 'replica';");
    await tx.unsafe(`update public.chips_stage_escrow_account_retention_policy
      set canary_batch_id = null,
          canary_account_ids_sha256 = null,
          canary_confirmation = null
      where policy_id = 'stage-ledger-escrow-account-retention-v1';`);
    await tx.unsafe("delete from public.chips_ledger_archive_batches where batch_id = $1::bigint;", [batchId]);
  });
  await sql.unsafe(stageGateRows[0].definition);
  await sql.unsafe("select public.chips_set_table_fence_active(false);");
}

async function assertEscrowDryRunReadOnlyConcurrency(sql) {
  const tableId = "00000000-0000-4000-8000-00000000d411";
  const accountId = "00000000-0000-4000-8000-00000000d412";
  const secondTableId = "00000000-0000-4000-8000-00000000d413";
  const archiveSha = "1".repeat(64);
  const secondArchiveSha = "2".repeat(64);
  const rawSha = "3".repeat(64);
  const proofTxSha = "4".repeat(64);
  const proofEntrySha = "5".repeat(64);
  const registrySha = "6".repeat(64);
  const recoverySha = "7".repeat(64);
  const snapshotSha = "8".repeat(64);
  const cutoff = "2026-09-01T00:00:00.000Z";
  const recoveryPath = `account-recovery/v1/sha256/${recoverySha}.json.gz`;
  const accountIds = [accountId];
  let batchId;
  let secondBatchId;
  let readerSql;
  let writerSql;
  let observerSql;
  let readerPromise;
  let writerPromise;
  const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((resolvePromise, rejectPromise) => {
      resolve = resolvePromise;
      reject = rejectPromise;
    });
    return { promise, resolve, reject };
  };
  const snapshotReady = deferred();
  const writerStarted = deferred();
  const readerDone = deferred();
  const writerFinished = deferred();
  const rollback = new Error("escrow dry-run concurrency rollback");
  let writerHasStarted = false;
  const stageGateRows = await sql.unsafe(
    "select pg_catalog.pg_get_functiondef('public.chips_assert_archive_prune_stage()'::regprocedure) as definition;",
  );

  try {
    await sql.unsafe(`create or replace function public.chips_assert_archive_prune_stage()
      returns text language sql security definer set search_path = ''
      as $escrow_concurrency_stage_gate$ select '7656985631720456337'::text $escrow_concurrency_stage_gate$;`);
    await sql`
      insert into public.chips_accounts (id, account_type, system_key, status, balance, next_entry_seq)
      values (${accountId}::uuid, 'ESCROW', ${`POKER_TABLE:${tableId}`}, 'active', 0, 23);
    `;
    const batchRows = await sql.unsafe(`
      insert into public.chips_ledger_archive_batches (
        object_path, project_ref, format_version, source_policy_id, cutoff, first_created_at, last_created_at,
        transaction_count, entry_count, tx_types, raw_bytes, compressed_bytes, raw_sha256,
        compressed_sha256, credits, debits, net_amount, status, committed_at,
        archive_proof_verified_at, archived_transaction_ids_sha256, archived_entry_ids_sha256,
        pruned_at, pruned_transaction_count, pruned_entry_count, pruned_transaction_ids_sha256,
        pruned_entry_ids_sha256, registry_cleaned_at, registry_cleaned_key_count,
        registry_cleaned_keys_sha256, bot_only_table_id, bot_only_table_count,
        bot_only_newest_created_at, bot_only_registry_keys_sha256, bot_only_out_of_scope_keys_sha256,
        bot_only_identity_count, bot_only_eligible_count
      ) values (
        $1, 'krydukthwdvccggbyjfw', 2, 'stage-ledger-bot-only-retention-7d-v1', $2::timestamptz, $2::timestamptz, $2::timestamptz,
        1, 1, '{"TABLE_BUY_IN":1}'::jsonb, 1, 1, $3, $4, 0, 0, 0, 'committed', timezone('utc', now()),
        timezone('utc', now()), $5, $6, timezone('utc', now()), 1, 1, $5, $6,
        timezone('utc', now()), 1, $7, $8::uuid, 1, $2::timestamptz, $7, $9, 1, 1
      ) returning batch_id::text as batch_id;
    `, [`v1/sha256/${archiveSha}.jsonl.gz`, cutoff, rawSha, archiveSha, proofTxSha, proofEntrySha, registrySha, tableId, "a".repeat(64)]);
    batchId = batchRows[0].batch_id;
    await sql.begin(async (tx) => {
      await tx.unsafe("select pg_catalog.set_config('chips.bot_only_go', '1', true);");
      await tx.unsafe(`update public.chips_ledger_archive_batches
        set destructive_go_at = timezone('utc', now()), destructive_go_batch_id = $1::bigint
        where batch_id = $1::bigint;`, [batchId]);
    });
    const secondBatchRows = await sql.unsafe(`
      insert into public.chips_ledger_archive_batches (
        object_path, project_ref, format_version, source_policy_id, cutoff, first_created_at, last_created_at,
        transaction_count, entry_count, tx_types, raw_bytes, compressed_bytes, raw_sha256,
        compressed_sha256, credits, debits, net_amount, status, committed_at,
        archive_proof_verified_at, archived_transaction_ids_sha256, archived_entry_ids_sha256,
        pruned_at, pruned_transaction_count, pruned_entry_count, pruned_transaction_ids_sha256,
        pruned_entry_ids_sha256, registry_cleaned_at, registry_cleaned_key_count,
        registry_cleaned_keys_sha256, bot_only_table_id, bot_only_table_count,
        bot_only_newest_created_at, bot_only_registry_keys_sha256, bot_only_out_of_scope_keys_sha256,
        bot_only_identity_count, bot_only_eligible_count
      ) values (
        $1, 'krydukthwdvccggbyjfw', 2, 'stage-ledger-bot-only-retention-7d-v1', $2::timestamptz, $2::timestamptz, $2::timestamptz,
        1, 1, '{"TABLE_BUY_IN":1}'::jsonb, 1, 1, $3, $4, 0, 0, 0, 'committed', timezone('utc', now()),
        timezone('utc', now()), $5, $6, timezone('utc', now()), 1, 1, $5, $6,
        timezone('utc', now()), 1, $7, $8::uuid, 1, $2::timestamptz, $7, $9, 1, 1
      ) returning batch_id::text as batch_id;
    `, [`v1/sha256/${secondArchiveSha}.jsonl.gz`, cutoff, rawSha, secondArchiveSha, proofTxSha, proofEntrySha, registrySha, secondTableId, "b".repeat(64)]);
    secondBatchId = secondBatchRows[0].batch_id;

    await sql.unsafe("delete from public.poker_tables where id = $1::uuid;", [tableId]);
    await sql.unsafe("select public.chips_set_table_fence_active(true);");

    readerSql = postgres(dbUrl, { max: 1, prepare: false, idle_timeout: 0 });
    writerSql = postgres(dbUrl, { max: 1, prepare: false, idle_timeout: 0 });
    observerSql = postgres(dbUrl, { max: 1, prepare: false, idle_timeout: 0 });
    readerPromise = readerSql.begin(async (tx) => {
      await tx.unsafe("set transaction isolation level repeatable read, read only;");
      const pidRows = await tx.unsafe("select pg_catalog.pg_backend_pid()::text as backend_pid;");
      const backendPid = pidRows[0].backend_pid;
      snapshotReady.resolve(backendPid);
      await writerStarted.promise;
      let outcome;
      try {
        const rows = await tx.unsafe(`select public.chips_retire_stage_escrow_accounts(
          $1::bigint, $2::uuid[], $3::text, $4::text, $5::text, false, null
        ) as result;`, [batchId, accountIds, recoveryPath, recoverySha, snapshotSha]);
        outcome = { rows, error: null };
      } catch (error) {
        outcome = { rows: null, error };
      }
      readerDone.resolve({ backendPid, outcome });
      await writerFinished.promise;
      if (outcome.error) throw outcome.error;
      return outcome.rows;
    });

    await snapshotReady.promise;
    writerPromise = writerSql.begin(async (tx) => {
      try {
        await tx.unsafe("select pg_catalog.set_config('chips.bot_only_go', '1', true);");
        await tx.unsafe(`update public.chips_ledger_archive_batches
          set destructive_go_at = timezone('utc', now()), destructive_go_batch_id = $1::bigint
          where batch_id = $1::bigint;`, [secondBatchId]);
        await tx.unsafe("insert into public.poker_tables (id, status, has_human_participant, bot_only_proof_eligible) values ($1::uuid, 'OPEN', false, true);", [tableId]);
        await tx.unsafe("update public.chips_accounts set balance = 1 where id = $1::uuid;", [accountId]);
        const systemRows = await tx.unsafe(`select system_key, id::text as id
          from public.chips_accounts where account_type::text = 'SYSTEM' and system_key in ('HOUSE', 'TREASURY');`);
        const systemIds = new Map(systemRows.map((row) => [row.system_key, row.id]));
        const transactionId = crypto.randomUUID();
        await tx.unsafe(`insert into public.chips_transactions
          (id, reference, metadata, idempotency_key, payload_hash, tx_type, user_id)
          values ($1::uuid, 'concurrent-dry-run', '{}'::jsonb, $2, $3, 'MINT', null);`, [
          transactionId,
          `concurrent-dry-run-${transactionId}`,
          "d".repeat(64),
        ]);
        await tx.unsafe(`insert into public.chips_entries (transaction_id, account_id, amount, metadata)
          values ($1::uuid, $2::uuid, 1, '{}'::jsonb), ($1::uuid, $3::uuid, -1, '{}'::jsonb);`, [
          transactionId,
          systemIds.get("HOUSE"),
          systemIds.get("TREASURY"),
        ]);
        writerHasStarted = true;
        writerStarted.resolve();
        await readerDone.promise;
        throw rollback;
      } catch (error) {
        if (!writerHasStarted) writerStarted.reject(error);
        throw error;
      }
    }).catch((error) => {
      if (error !== rollback) throw error;
    }).finally(() => writerFinished.resolve());

    const readerResult = await readerDone.promise;
    const tupleLocks = await observerSql.unsafe(
      "select count(*)::int as count from pg_catalog.pg_locks where pid = $1::integer and locktype = 'tuple';",
      [readerResult.backendPid],
    );
    assert.equal(readerResult.outcome.error, null, `read-only dry-run must not fail (got ${readerResult.outcome.error?.code || readerResult.outcome.error?.message || "unknown"})`);
    assert.equal(readerResult.outcome.rows[0].result.state, "eligible");
    assert.equal(Number(tupleLocks[0].count), 0, "read-only dry-run must not retain tuple locks");
    await writerPromise;
    await readerPromise;
  } finally {
    // Resolve waiters during cleanup so a setup error cannot create an
    // unhandled rejection that hides the original fixture failure.
    snapshotReady.resolve(null);
    writerStarted.resolve();
    readerDone.resolve({});
    writerFinished.resolve();
    await Promise.all([
      writerPromise?.catch(() => {}),
      readerPromise?.catch(() => {}),
    ]);
    await Promise.all([
      readerSql?.end({ timeout: 5 }),
      writerSql?.end({ timeout: 5 }),
      observerSql?.end({ timeout: 5 }),
    ]);
    await sql.begin(async (tx) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      if (batchId) await tx.unsafe("delete from public.chips_ledger_archive_batches where batch_id = $1::bigint;", [batchId]);
      if (secondBatchId) await tx.unsafe("delete from public.chips_ledger_archive_batches where batch_id = $1::bigint;", [secondBatchId]);
      await tx.unsafe("delete from public.chips_accounts where id = $1::uuid;", [accountId]);
      await tx.unsafe("delete from public.poker_tables where id = $1::uuid;", [tableId]);
    });
    await sql.unsafe(stageGateRows[0].definition);
    await sql.unsafe("select public.chips_set_table_fence_active(false);");
  }
}

// Fundamental real-driver regression: JSON strings must not be serialized twice.
async function assertDeletionDriverReceipts(sql) {
  const previous=process.env.ACCOUNT_DELETION_ENABLED;
  process.env.ACCOUNT_DELETION_ENABLED="1";
  try {
    const {postTransaction,retireUserForDeletion}=await withLedger();
    const {requestDeletion,advanceDeletion}=await import("../../shared/account-deletion.mjs");
    const userId=crypto.randomUUID();
    await sql.unsafe("insert into auth.users(id) values($1)",[userId]);
    const beginSql=fn=>sql.begin(fn);
    await beginSql(tx=>postTransaction({userId,txType:"MINT",idempotencyKey:"deletion-driver:"+userId,
      entries:[{accountType:"SYSTEM",systemKey:"GENESIS",amount:-75},{accountType:"USER",amount:75}],tx}));
    const request=await beginSql(tx=>requestDeletion(tx,userId));
    const steps={preparing:async()=>({done:true}),poker:async()=>({done:true}),
      burn:context=>beginSql(tx=>retireUserForDeletion({tx,userId,requestId:request.request_id,assertLease:context.assertLease})),
      cleanup:async()=>{throw Error("not part of this receipt regression");},auth:async()=>{throw Error("not part of this receipt regression");}};
    for(let i=0;i<3;i++)assert.equal((await advanceDeletion({beginSql,requestId:request.request_id,steps})).advanced,true);
    const [row]=await sql.unsafe("select progress,phase from public.account_deletion_requests where request_id=$1",[request.request_id]);
    assert.equal(row.phase,"cleanup");assert.equal(row.progress.preparing.done,true);assert.equal(row.progress.poker.done,true);
    assert.equal(row.progress.walletRetirement.amount,75);assert.ok(row.progress.walletRetirement.retiredAt);
    const [burn]=await sql.unsafe("select count(*)::int n from public.chips_transactions where idempotency_key=$1",["account-delete:"+request.request_id+":burn:v1"]);assert.equal(burn.n,1);
    await sql.unsafe("delete from auth.users where id=$1",[userId]);
  } finally { if(previous===undefined)delete process.env.ACCOUNT_DELETION_ENABLED;else process.env.ACCOUNT_DELETION_ENABLED=previous; }
}

// #1157: archive objects expiry and the small-table 12-month cleanup. All
// fixtures live in one rolled-back transaction.
async function assertSettledRetention12mContracts(sql) {
  const rollback = new Error("settled retention fixture rollback");
  await sql.begin(async (tx) => {
    const old = "now() - interval '13 months'";
    const insertBatch = async (sha, { lastCreatedAt = old, pruned = true, projectRef = "krydukthwdvccggbyjfw", botOnlyTable = null, policy = null } = {}) => {
      await tx.unsafe("set local session_replication_role = 'replica';");
      const receipt = pruned ? "now(), 1, 2, $3, $3" : "null, null, null, null, null";
      const botOnly = botOnlyTable
        ? "2, 'stage-ledger-bot-only-retention-7d-v1', $4::uuid, 1, now(), $3, $3, 1, 1"
        : `1, ${policy ? "'" + policy + "'" : "null"}, null, null, null, null, null, null, null`;
      const [row] = await tx.unsafe(`insert into public.chips_ledger_archive_batches (
          object_path, project_ref, cutoff, first_created_at, last_created_at, transaction_count, entry_count,
          tx_types, raw_bytes, compressed_bytes, raw_sha256, compressed_sha256, credits, debits, net_amount, status, committed_at,
          archived_transaction_ids_sha256, archived_entry_ids_sha256, archive_proof_verified_at,
          pruned_at, pruned_transaction_count, pruned_entry_count, pruned_transaction_ids_sha256, pruned_entry_ids_sha256,
          format_version, source_policy_id, bot_only_table_id, bot_only_table_count, bot_only_newest_created_at,
          bot_only_registry_keys_sha256, bot_only_out_of_scope_keys_sha256, bot_only_identity_count, bot_only_eligible_count
        ) values ($1, $2, now(), ${lastCreatedAt}, ${lastCreatedAt}, 1, 2, '{"MINT":1}'::jsonb, 10, 8, $3, $3, 1, 1, 0,
          'committed', now(), $3, $3, now(), ${receipt}, ${botOnly}) returning batch_id::text;`,
      [`v1/sha256/${sha}.jsonl.gz`, projectRef, sha, ...(botOnlyTable ? [botOnlyTable] : [])]);
      await tx.unsafe("set local session_replication_role = 'origin';");
      return row.batch_id;
    };
    const expire = (batchId, execute, confirmation = null, cutoff = null) => tx.unsafe(
      "select public.chips_expire_archive_batch('krydukthwdvccggbyjfw', $1::bigint, $2::timestamptz, $3, $4) as result;",
      [batchId, cutoff, execute, confirmation]).then((rows) => rows[0].result);

    const eligible = await insertBatch("a".repeat(64));
    await tx.unsafe("set local session_replication_role = 'replica';");
    await tx.unsafe(`insert into public.chips_transaction_idempotency (idempotency_key, transaction_id, payload_hash, tx_type,
        transaction_created_at, archive_batch_id) values ('settled-12m:a', gen_random_uuid(), $1, 'MINT', now() - interval '13 months', $2::bigint);`,
    ["c".repeat(64), eligible]);
    await tx.unsafe("set local session_replication_role = 'origin';");
    assert.equal((await expire(eligible, false)).state, "eligible");
    await assert.rejects(() => tx.savepoint((sp) => sp.unsafe(
      "select public.chips_expire_archive_batch('krydukthwdvccggbyjfw', $1::bigint, null, true, null);", [eligible])), /P8959|enabled control/);
    await assert.rejects(() => tx.savepoint((sp) => sp.unsafe(
      "update public.chips_ledger_archive_batches set objects_expired_at = now() where batch_id = $1::bigint;", [eligible])), /objects expiry/);
    await assert.rejects(() => tx.savepoint(async (sp) => {
      await sp.unsafe("set local role chips_ledger_archive_pruner;");
      await sp.unsafe("set local chips.settled_retention_12m = '1';");
      await sp.unsafe("update public.chips_ledger_archive_batches set objects_expired_at = now() where batch_id = $1::bigint;", [eligible]);
    }), /objects expiry/, "only the expiry function may set the marker, even as the pruner with the GUC");
    await assert.rejects(() => tx.savepoint((sp) => sp.unsafe(
      "select public.chips_expire_archive_batch('krydukthwdvccggbyjfw', $1::bigint, now() - interval '1 day', false, null);", [eligible])), /only on canonical Stage/);
    const expired = await expire(eligible, true, `EXPIRE ARCHIVE ${eligible}`);
    assert.deepEqual([expired.state, Number(expired.registry_deleted)], ["expired", 1]);
    const [marked] = await tx.unsafe("select objects_expired_at is not null as marked, (select count(*)::int from public.chips_transaction_idempotency where archive_batch_id = $1::bigint) as registry from public.chips_ledger_archive_batches where batch_id = $1::bigint;", [eligible]);
    assert.deepEqual([marked.marked, marked.registry], [true, 0]);
    assert.equal((await expire(eligible, true, `EXPIRE ARCHIVE ${eligible}`)).state, "already_expired");

    assert.equal((await expire(await insertBatch("b".repeat(64), { lastCreatedAt: "now() - interval '11 months'" }), false)).state, "not_eligible");
    assert.equal((await expire(await insertBatch("d".repeat(64), { pruned: false }), false)).state, "not_eligible");
    assert.equal((await expire(await insertBatch("e".repeat(64), { botOnlyTable: crypto.randomUUID() }), false)).state, "not_eligible");
    assert.equal((await expire(await insertBatch("f".repeat(64), { projectRef: "otbqfijerkieoxwpxjnm" }), false)).state, "not_found");

    const [humanTable] = await tx.unsafe("insert into public.poker_tables (status) values ('CLOSED') returning id::text;");
    const human = await insertBatch("9".repeat(64), { policy: "stage-ledger-closed-human-table-retention-30d-v1" });
    await tx.unsafe("set local session_replication_role = 'replica';");
    await tx.unsafe(`insert into public.chips_transaction_idempotency (idempotency_key, transaction_id, payload_hash, tx_type,
        transaction_created_at, archive_batch_id, table_id) values ('settled-12m:h', gen_random_uuid(), $1, 'MINT', now() - interval '13 months', $2::bigint, $3::uuid);`,
    ["c".repeat(64), human, humanTable.id]);
    await tx.unsafe("set local session_replication_role = 'origin';");
    assert.equal((await expire(human, false)).state, "not_eligible", "closed-human archive stays while WS still holds the table");
    await tx.unsafe("delete from public.poker_tables where id = $1::uuid;", [humanTable.id]);
    assert.equal((await expire(human, false)).state, "eligible");

    const [closedTable] = await tx.unsafe("insert into public.poker_tables (status) values ('CLOSED') returning id::text;");
    const [openTable] = await tx.unsafe("insert into public.poker_tables (status) values ('OPEN') returning id::text;");
    const gift = (key, tableId, age) => tx.unsafe(`insert into public.poker_gift_purchases (purchase_key, payment_source, payment_reference,
        buyer_user_id, sender_seat_no, sender_joined_at, recipient_user_id, recipient_seat_no, recipient_joined_at, table_id, gift_key, amount_ch, created_at)
      values ($1, 'CH', 'ref', gen_random_uuid(), 1, now(), gen_random_uuid(), 2, now(), $2::uuid, 'coffee', 1, now() - $3::interval);`, [key, tableId, age]);
    await gift("g-old-closed", closedTable.id, "13 months");
    await gift("g-old-missing", crypto.randomUUID(), "13 months");
    await gift("g-old-open", openTable.id, "13 months");
    await gift("g-young", closedTable.id, "1 month");
    const requestIds = await tx.unsafe(`insert into public.account_deletion_requests (request_id, old_user_id, status, phase, accepted_at, completed_at, progress, status_token_hash)
      values (gen_random_uuid(), gen_random_uuid(), 'COMPLETED', 'completed', now() - interval '13 months', now() - interval '13 months', '{"cleanup":{"done":true}}', 'hash'),
             (gen_random_uuid(), gen_random_uuid(), 'COMPLETED', 'completed', now() - interval '1 month', now() - interval '1 month', '{"cleanup":{"done":true}}', 'hash'),
             (gen_random_uuid(), gen_random_uuid(), 'PROCESSING', 'cleanup', now() - interval '13 months', null, '{"cleanup":{"done":false}}', null)
      returning request_id;`).then((rows) => rows.map((row) => row.request_id));
    const pokerRequest = (id, kind, result, age) => tx.unsafe(`insert into public.poker_requests (table_id, user_id, request_id, kind, result_json, created_at)
      values ($1::uuid, gen_random_uuid(), $2, $3, $4::jsonb, now() - $5::interval);`, [openTable.id, id, kind, result, age]);
    await pokerRequest("r-old-done", "JOIN", '{"ok":true}', "13 months");
    await pokerRequest("r-old-act-open", "ACT", null, "13 months");
    await pokerRequest("r-old-act-done", "ACT", '{"ok":true}', "13 months");
    await pokerRequest("r-young", "JOIN", '{"ok":true}', "1 month");

    const run = (limit, execute) => tx.unsafe("select public.chips_settled_retention_12m_run($1, null, $2) as result;", [limit, execute]).then((rows) => rows[0].result);
    const diagnosed = await run(100, false);
    assert.deepEqual([diagnosed.gifts, diagnosed.deletion_requests, diagnosed.poker_requests].map(Number), [2, 1, 2]);
    await assert.rejects(() => tx.savepoint((sp) => sp.unsafe("select public.chips_settled_retention_12m_run(100, null, true);")), /control is disabled/);
    await tx.unsafe("update public.chips_settled_retention_control set enabled = true, activated_at = now() where control_id;");
    const limited = await run(3, true);
    assert.equal(Number(limited.gifts) + Number(limited.deletion_requests) + Number(limited.poker_requests), 3, "one shared row budget per run");
    const rest = await run(100, true);
    assert.equal(Number(limited.gifts) + Number(rest.gifts), 2);
    const [left] = await tx.unsafe(`select
        (select array_agg(purchase_key order by purchase_key) from public.poker_gift_purchases where purchase_key like 'g-%') as gifts,
        (select array_agg(request_id order by request_id) from public.poker_requests where request_id like 'r-%') as requests,
        (select array_agg(progress = '{}'::jsonb and status_token_hash is null order by array_position($1::uuid[], request_id))
          from public.account_deletion_requests where request_id = any($1::uuid[])) as minimized;`, [requestIds]);
    assert.deepEqual(left.gifts, ["g-old-open", "g-young"]);
    assert.deepEqual(left.requests, ["r-old-act-open", "r-young"]);
    assert.deepEqual(left.minimized, [true, false, false], "only the old COMPLETED request is minimized");
    assert.deepEqual([(await run(100, true)).gifts, (await run(100, false)).poker_requests].map(Number), [0, 0]);
    throw rollback;
  }).catch((error) => { if (error !== rollback) throw error; });
}

// #1140: Production equivalents for UGC reports/blocks, UGC moderation and Google photo consent.
async function assertProductionUgcEquivalents(sql, dbUrl) {
  const [identity] = await sql.unsafe("select system_identifier::text from pg_catalog.pg_control_system();");
  const fixtureSystemIdentifier = identity.system_identifier;
  const canonicalSystemIdentifier = "7575202818581710058";

  const prodDir = path.join(process.cwd(), "supabase", "production-migrations");
  const file1Name = "20261107120000_ugc_reports_blocks.sql";
  const file2Name = "20261107130000_ugc_moderation.sql";
  const file3Name = "20261107140000_google_photo_consent.sql";

  const raw1 = fs.readFileSync(path.join(prodDir, file1Name), "utf8");
  const raw2 = fs.readFileSync(path.join(prodDir, file2Name), "utf8");
  const raw3 = fs.readFileSync(path.join(prodDir, file3Name), "utf8");

  const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
  const hash1 = sha256(raw1);
  const hash2 = sha256(raw2);
  const hash3 = sha256(raw3);

  // Read manifest to verify manifest sha256 matches
  const manifest = JSON.parse(fs.readFileSync(path.join(prodDir, "manifest.json"), "utf8"));
  const m1 = manifest.replacement_migrations.find(m => m.file === file1Name);
  const m2 = manifest.replacement_migrations.find(m => m.file === file2Name);
  const m3 = manifest.replacement_migrations.find(m => m.file === file3Name);
  assert.equal(m1?.sha256, hash1, "manifest hash mismatch for file 1");
  assert.equal(m2?.sha256, hash2, "manifest hash mismatch for file 2");
  assert.equal(m3?.sha256, hash3, "manifest hash mismatch for file 3");

  const file1 = raw1.replaceAll(canonicalSystemIdentifier, fixtureSystemIdentifier);
  const file2 = raw2.replaceAll(canonicalSystemIdentifier, fixtureSystemIdentifier);
  const file3 = raw3.replaceAll(canonicalSystemIdentifier, fixtureSystemIdentifier);

  const plain = (v) => JSON.parse(JSON.stringify(v));
  const rows = async (table) => plain(await sql.unsafe(`select to_jsonb(t) value from ${table} t order by to_jsonb(t)::text`));
  const protectedTables = [
    "auth.users",
    "public.user_profiles",
    "public.chips_accounts",
    "public.chips_transactions",
    "public.chips_entries",
    "public.chips_transaction_idempotency",
    "public.poker_state",
    "public.poker_tables",
    "public.poker_seats",
    "public.poker_actions",
    "public.account_deletion_requests",
    "public.account_deletion_release",
    "public.profile_avatar_uploads",
    "private.account_avatar_objects",
    "private.avatar_tracking_cutover",
    "storage.buckets",
    "storage.objects",
  ];
  const snapshot = async () => {
    const data = {};
    for (const t of protectedTables) data[t] = await rows(t);
    return data;
  };

  const metadata = async () => plain(await sql`select * from supabase_migrations.schema_migrations order by version`);
  const initialHistory = await metadata();
  assert.equal(initialHistory.length, 70, "expected exact 70 versions baseline N");
  assert.equal(initialHistory[initialHistory.length - 1].version, "20261105160500", "expected baseline N ends at 20261105160500");

  const beforeAll = await snapshot();

  const reject = async (text, pattern) => {
    await assert.rejects(sql.unsafe(text), pattern);
    await sql.unsafe("rollback;");
  };

  // --- File 1 Refusal Tests ---
  await sql.unsafe("set chips.production_project_ref = 'otbqfijerkieoxwpxjnm';");

  // Confirmation mismatch
  await sql.unsafe("set arcade.production_ugc_reports_confirmation = '';");
  await reject(file1, /identity\/confirmation mismatch/);
  await sql.unsafe("set arcade.production_ugc_reports_confirmation = 'WRONG';");
  await reject(file1, /identity\/confirmation mismatch/);

  // Identity mismatch (wrong project_ref or system_identifier)
  await sql.unsafe("set chips.production_project_ref = 'wrong';");
  await sql.unsafe("set arcade.production_ugc_reports_confirmation = 'INSTALL UGC REPORTS BLOCKS otbqfijerkieoxwpxjnm';");
  await reject(file1, /identity\/confirmation mismatch/);
  await sql.unsafe("set chips.production_project_ref = 'otbqfijerkieoxwpxjnm';");
  await reject(file1.replaceAll(fixtureSystemIdentifier, "0"), /identity\/confirmation mismatch/);

  // Hash refusal
  await sql.unsafe("set arcade.production_ugc_reports_source_sha256 = '';");
  await reject(file1, /Approved source hash receipt required/);
  await sql.unsafe("set arcade.production_ugc_reports_source_sha256 = 'not-a-valid-sha256';");
  await reject(file1, /Approved source hash receipt required/);

  // Coordination lock refusal
  await sql.unsafe(`set arcade.production_ugc_reports_source_sha256 = '${hash1}';`);
  const locker = postgres(dbUrl, { max: 1, prepare: false });
  try {
    await locker.begin(async (tx) => {
      await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('chips-ledger-production-automation-v1:otbqfijerkieoxwpxjnm',0))");
      await reject(file1, /coordination busy/);
    });
  } finally {
    await locker.end();
  }

  // History drift refusal: wrong N (e.g. extra version)
  await sql`insert into supabase_migrations.schema_migrations(version) values('20990101000000');`;
  await reject(file1, /history drift/);
  await sql`delete from supabase_migrations.schema_migrations where version='20990101000000';`;

  // Out-of-order refusal: File 2 and File 3 refused when only N applied
  await sql.unsafe("set arcade.production_ugc_moderation_confirmation = 'INSTALL UGC MODERATION otbqfijerkieoxwpxjnm';");
  await sql.unsafe(`set arcade.production_ugc_moderation_source_sha256 = '${hash2}';`);
  await reject(file2, /history drift/);

  await sql.unsafe("set arcade.production_photo_consent_confirmation = 'INSTALL GOOGLE PHOTO CONSENT otbqfijerkieoxwpxjnm';");
  await sql.unsafe(`set arcade.production_photo_consent_source_sha256 = '${hash3}';`);
  await reject(file3, /history drift/);

  // Late error in File 1 rolls back File 1 only
  const lateErrorFile1 = file1.replace(/commit;\s*$/i, "select 1/0;commit;");
  await reject(lateErrorFile1, (err) => err.code === "22012");
  assert.deepEqual(await metadata(), initialHistory, "history unchanged after late error rollback in file 1");
  assert.deepEqual(await snapshot(), beforeAll, "protected tables unchanged after late error in file 1");
  assert.equal((await sql`select to_regclass('private.user_blocks') t;`)[0].t, null);
  assert.equal((await sql`select to_regclass('private.ugc_reports') t;`)[0].t, null);

  // Apply File 1 successfully (N -> N+1)
  await sql.unsafe("set arcade.production_ugc_reports_confirmation = 'INSTALL UGC REPORTS BLOCKS otbqfijerkieoxwpxjnm';");
  await sql.unsafe(`set arcade.production_ugc_reports_source_sha256 = '${hash1}';`);
  await sql.unsafe(file1);

  const historyAfter1 = await metadata();
  assert.equal(historyAfter1.length, 71, "N+1 versions after file 1");
  assert.equal(historyAfter1[historyAfter1.length - 1].version, "20261107120000");
  assert.deepEqual(historyAfter1[historyAfter1.length - 1].statements, [`source_sha256=${hash1}`]);

  // Check tables empty and RLS on
  for (const table of ["private.user_blocks", "private.ugc_reports"]) {
    const [info] = await sql.unsafe(`select relrowsecurity from pg_class where oid = '${table}'::regclass;`);
    assert.equal(info.relrowsecurity, true, `${table} must have RLS enabled`);
    const [cnt] = await sql.unsafe(`select count(*)::int as count from ${table};`);
    assert.equal(cnt.count, 0, `${table} must be empty`);
  }
  assert.deepEqual(await snapshot(), beforeAll, "protected tables unchanged after file 1");

  // --- File 2 Refusal Tests ---
  // Out-of-order refusal: File 3 refused when only N+1 applied
  await reject(file3, /history drift/);

  // Confirmation / Identity / Hash refusal for File 2
  await sql.unsafe("set arcade.production_ugc_moderation_confirmation = '';");
  await reject(file2, /identity\/confirmation mismatch/);
  await sql.unsafe("set arcade.production_ugc_moderation_confirmation = 'INSTALL UGC MODERATION otbqfijerkieoxwpxjnm';");
  await sql.unsafe("set arcade.production_ugc_moderation_source_sha256 = 'bad';");
  await reject(file2, /Approved source hash receipt required/);
  await sql.unsafe(`set arcade.production_ugc_moderation_source_sha256 = '${hash2}';`);

  // History drift refusal for File 2
  await sql`insert into supabase_migrations.schema_migrations(version) values('20990101000000');`;
  await reject(file2, /history drift/);
  await sql`delete from supabase_migrations.schema_migrations where version='20990101000000';`;

  // Preflight refusal for File 2 (user_profiles_block_guard trigger disabled)
  await sql.unsafe("alter table public.user_profiles disable trigger user_profiles_block_guard;");
  await reject(file2, /user_profiles_block_guard preflight mismatch/);
  await sql.unsafe("alter table public.user_profiles enable trigger user_profiles_block_guard;");

  // Preflight refusal: missing public_profile_blocked column
  await sql.unsafe("alter table public.user_profiles drop column public_profile_blocked;");
  await reject(file2, /public_profile_blocked preflight mismatch/);
  await sql.unsafe("alter table public.user_profiles add column public_profile_blocked boolean not null default false;");

  // Preflight refusal: wrong default on public_profile_blocked
  await sql.unsafe("alter table public.user_profiles alter column public_profile_blocked set default true;");
  await reject(file2, /public_profile_blocked preflight mismatch/);
  await sql.unsafe("alter table public.user_profiles alter column public_profile_blocked set default false;");

  // Preflight refusal: guard trigger bound to different function
  await sql.unsafe("create function private.dummy_block_guard() returns trigger language plpgsql as $$ begin return new; end $$;");
  await sql.unsafe("drop trigger user_profiles_block_guard on public.user_profiles;");
  await sql.unsafe("create trigger user_profiles_block_guard before insert or update on public.user_profiles for each row execute function private.dummy_block_guard();");
  await reject(file2, /user_profiles_block_guard preflight mismatch/);
  await sql.unsafe("drop trigger user_profiles_block_guard on public.user_profiles;");
  await sql.unsafe("create trigger user_profiles_block_guard before insert or update on public.user_profiles for each row execute function private.guard_public_profile_block();");
  await sql.unsafe("drop function private.dummy_block_guard();");

  // Predecessor receipt refusal for File 2
  await sql`update supabase_migrations.schema_migrations set statements = array['source_sha256=wrong00000000000000000000000000000000000000000000000000000000000'] where version = '20261107120000';`;
  await reject(file2, /source receipt drift/);
  await sql`update supabase_migrations.schema_migrations set statements = array['source_sha256=' || ${hash1}] where version = '20261107120000';`;

  // Extra DML refusal for File 2
  const extraDmlFile2 = file2.replace(
    "execute $schema$",
    "execute $schema$update public.user_profiles set updated_at = now();"
  );
  await reject(extraDmlFile2, /Unexpected data DML/);

  // Missing counter trigger post-check refusal
  const file2NoCounterTrg = file2.replace(
    /create trigger ugc_reports_count_removed_pending[\s\S]*?execute function private\.ugc_count_removed_pending_report\(\);/,
    "-- trigger omitted"
  );
  await reject(file2NoCounterTrg, /ugc_reports_count_removed_pending trigger contract mismatch/);

  // Extra service_role DELETE grant refusal via pre-existing default privilege
  await sql.unsafe("alter default privileges in schema private grant delete on tables to service_role;");
  await reject(file2, /table privileges mismatch/);
  await sql.unsafe("alter default privileges in schema private revoke delete on tables from service_role;");

  // Late error in File 2 rolls back File 2 only
  const lateErrorFile2 = file2.replace(/commit;\s*$/i, "select 1/0;commit;");
  await reject(lateErrorFile2, (err) => err.code === "22012");
  assert.deepEqual(await metadata(), historyAfter1, "history remains at N+1 after late error in file 2");
  assert.equal((await sql`select to_regclass('private.ugc_moderation_actions') t;`)[0].t, null);
  assert.equal((await sql`select to_regclass('private.ugc_avatar_holds') t;`)[0].t, null);
  assert.equal((await sql`select to_regclass('private.ugc_moderation_counters') t;`)[0].t, null);
  assert.equal((await sql`select to_regprocedure('private.ugc_count_removed_pending_report()') p;`)[0].p, null);
  assert.equal((await sql`select to_regprocedure('private.ugc_set_profile_blocked(uuid,boolean)') p;`)[0].p, null);
  // File 1 tables still exist!
  assert.ok((await sql`select to_regclass('private.user_blocks') t;`)[0].t !== null);

  // Apply File 2 successfully (N+1 -> N+2)
  await sql.unsafe(file2);

  const historyAfter2 = await metadata();
  assert.equal(historyAfter2.length, 72, "N+2 versions after file 2");
  assert.equal(historyAfter2[historyAfter2.length - 1].version, "20261107130000");
  assert.deepEqual(historyAfter2[historyAfter2.length - 1].statements, [`source_sha256=${hash2}`]);

  for (const table of ["private.ugc_moderation_actions", "private.ugc_avatar_holds"]) {
    const [info] = await sql.unsafe(`select relrowsecurity from pg_class where oid = '${table}'::regclass;`);
    assert.equal(info.relrowsecurity, true, `${table} must have RLS enabled`);
    const [cnt] = await sql.unsafe(`select count(*)::int as count from ${table};`);
    assert.equal(cnt.count, 0, `${table} must be empty`);
  }

  // UGC moderation counter must have RLS on and exactly the single seed row
  const [counterInfo] = await sql.unsafe("select relrowsecurity from pg_class where oid = 'private.ugc_moderation_counters'::regclass;");
  assert.equal(counterInfo.relrowsecurity, true, "ugc_moderation_counters must have RLS enabled");
  const counterRows = await sql`select * from private.ugc_moderation_counters;`;
  assert.deepEqual(counterRows.map(r => ({ key: r.key, value: Number(r.value) })), [
    { key: "pending_removed_with_deleted_account", value: 0 }
  ], "ugc_moderation_counters must contain exactly the single seed row");

  // Trigger ugc_reports_count_removed_pending check
  const [cntTrg] = await sql`select tgtype, tgenabled, not tgisinternal as not_internal, tgfoid = 'private.ugc_count_removed_pending_report()'::regprocedure as foid_ok from pg_trigger where tgrelid = 'private.ugc_reports'::regclass and tgname = 'ugc_reports_count_removed_pending';`;
  assert.equal(cntTrg.tgtype, 9);
  assert.equal(cntTrg.tgenabled, "O");
  assert.equal(cntTrg.not_internal, true);
  assert.equal(cntTrg.foid_ok, true);

  // Functions owner, prosecdef, search_path and ACL
  const [f1] = await sql`select proowner='postgres'::regrole as is_postgres, prosecdef, proconfig from pg_proc where oid = 'private.ugc_count_removed_pending_report()'::regprocedure;`;
  assert.equal(f1.is_postgres, true);
  assert.equal(f1.prosecdef, true);
  assert.deepEqual(f1.proconfig, ["search_path=pg_catalog"]);
  assert.equal((await sql`select has_function_privilege('anon', 'private.ugc_count_removed_pending_report()', 'EXECUTE') as ok;`)[0].ok, false);
  assert.equal((await sql`select has_function_privilege('authenticated', 'private.ugc_count_removed_pending_report()', 'EXECUTE') as ok;`)[0].ok, false);
  assert.equal((await sql`select has_function_privilege('public', 'private.ugc_count_removed_pending_report()', 'EXECUTE') as ok;`)[0].ok, false);
  assert.equal((await sql`select has_function_privilege('service_role', 'private.ugc_count_removed_pending_report()', 'EXECUTE') as ok;`)[0].ok, false);

  const [f2] = await sql`select proowner='postgres'::regrole as is_postgres, prosecdef, proconfig from pg_proc where oid = 'private.ugc_set_profile_blocked(uuid,boolean)'::regprocedure;`;
  assert.equal(f2.is_postgres, true);
  assert.equal(f2.prosecdef, true);
  assert.deepEqual(f2.proconfig, ["search_path=pg_catalog"]);
  assert.equal((await sql`select has_function_privilege('anon', 'private.ugc_set_profile_blocked(uuid,boolean)', 'EXECUTE') as ok;`)[0].ok, false);
  assert.equal((await sql`select has_function_privilege('authenticated', 'private.ugc_set_profile_blocked(uuid,boolean)', 'EXECUTE') as ok;`)[0].ok, false);
  assert.equal((await sql`select has_function_privilege('public', 'private.ugc_set_profile_blocked(uuid,boolean)', 'EXECUTE') as ok;`)[0].ok, false);
  assert.equal((await sql`select has_function_privilege('service_role', 'private.ugc_set_profile_blocked(uuid,boolean)', 'EXECUTE') as ok;`)[0].ok, true);

  assert.deepEqual(await snapshot(), beforeAll, "protected tables unchanged after file 2");

  // --- File 3 Refusal Tests ---
  await sql.unsafe("set arcade.production_photo_consent_confirmation = '';");
  await reject(file3, /identity\/confirmation mismatch/);
  await sql.unsafe("set arcade.production_photo_consent_confirmation = 'INSTALL GOOGLE PHOTO CONSENT otbqfijerkieoxwpxjnm';");
  await sql.unsafe("set arcade.production_photo_consent_source_sha256 = 'bad';");
  await reject(file3, /Approved source hash receipt required/);
  await sql.unsafe(`set arcade.production_photo_consent_source_sha256 = '${hash3}';`);

  // History drift refusal for File 3
  await sql`insert into supabase_migrations.schema_migrations(version) values('20990101000000');`;
  await reject(file3, /history drift/);
  await sql`delete from supabase_migrations.schema_migrations where version='20990101000000';`;

  // Predecessor receipt refusal for File 3 (wrong file 1 receipt)
  await sql`update supabase_migrations.schema_migrations set statements = array['source_sha256=wrong00000000000000000000000000000000000000000000000000000000000'] where version = '20261107120000';`;
  await reject(file3, /source receipt drift/);
  await sql`update supabase_migrations.schema_migrations set statements = array['source_sha256=' || ${hash1}] where version = '20261107120000';`;

  // Predecessor receipt refusal for File 3 (wrong file 2 receipt)
  await sql`update supabase_migrations.schema_migrations set statements = array['source_sha256=wrong00000000000000000000000000000000000000000000000000000000000'] where version = '20261107130000';`;
  await reject(file3, /source receipt drift/);
  await sql`update supabase_migrations.schema_migrations set statements = array['source_sha256=' || ${hash2}] where version = '20261107130000';`;

  // Extra service_role TRUNCATE grant refusal via pre-existing default privilege
  await sql.unsafe("alter default privileges in schema private grant truncate on tables to service_role;");
  await reject(file3, /table privileges mismatch/);
  await sql.unsafe("alter default privileges in schema private revoke truncate on tables from service_role;");

  // Late error in File 3 rolls back File 3 only
  const lateErrorFile3 = file3.replace(/commit;\s*$/i, "select 1/0;commit;");
  await reject(lateErrorFile3, (err) => err.code === "22012");
  assert.deepEqual(await metadata(), historyAfter2, "history remains at N+2 after late error in file 3");
  assert.equal((await sql`select to_regclass('private.profile_photo_consents') t;`)[0].t, null);
  assert.equal((await sql`select to_regclass('private.profile_photo_pending_deletions') t;`)[0].t, null);
  // File 1 and 2 tables still exist!
  assert.ok((await sql`select to_regclass('private.user_blocks') t;`)[0].t !== null);
  assert.ok((await sql`select to_regclass('private.ugc_moderation_actions') t;`)[0].t !== null);

  // Apply File 3 successfully (N+2 -> N+3)
  await sql.unsafe(file3);

  const historyAfter3 = await metadata();
  assert.equal(historyAfter3.length, 73, "N+3 versions after file 3");
  assert.equal(historyAfter3[historyAfter3.length - 1].version, "20261107140000");
  assert.deepEqual(historyAfter3[historyAfter3.length - 1].statements, [`source_sha256=${hash3}`]);

  for (const table of ["private.profile_photo_consents", "private.profile_photo_pending_deletions"]) {
    const [info] = await sql.unsafe(`select relrowsecurity from pg_class where oid = '${table}'::regclass;`);
    assert.equal(info.relrowsecurity, true, `${table} must have RLS enabled`);
    const [cnt] = await sql.unsafe(`select count(*)::int as count from ${table};`);
    assert.equal(cnt.count, 0, `${table} must be empty`);
  }

  // Protected tables completely unchanged
  assert.deepEqual(await snapshot(), beforeAll, "protected tables unchanged after file 3");

  // Re-apply refusal (already applied files reject with history drift)
  await reject(file1, /history drift/);
  await reject(file2, /history drift/);
  await reject(file3, /history drift/);

  // Clear GUCs
  await sql.unsafe("set arcade.production_ugc_reports_confirmation = '';");
  await sql.unsafe("set arcade.production_ugc_reports_source_sha256 = '';");
  await sql.unsafe("set arcade.production_ugc_moderation_confirmation = '';");
  await sql.unsafe("set arcade.production_ugc_moderation_source_sha256 = '';");
  await sql.unsafe("set arcade.production_photo_consent_confirmation = '';");
  await sql.unsafe("set arcade.production_photo_consent_source_sha256 = '';");

  process.stdout.write("[klog] assertProductionUgcEquivalents PASS: exact N(70)→N+1→N+2→N+3; refusal/late-error/RLS/seed/protected tables checked\n");
}

// #1285 T025: Production-equivalent Play Support (Billing) schema and T008.1b / processor proof.
async function assertProductionPlaySupportEquivalent(sql, dbUrl) {
  const [identity] = await sql.unsafe("select system_identifier::text from pg_catalog.pg_control_system();");
  const fixtureSystemIdentifier = identity.system_identifier;
  const canonicalSystemIdentifier = "7575202818581710058";

  const prodDir = path.join(process.cwd(), "supabase", "production-migrations");
  const fileName = "20261210120000_play_support_production.sql";
  const raw = fs.readFileSync(path.join(prodDir, fileName), "utf8");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");

  const manifest = JSON.parse(fs.readFileSync(path.join(prodDir, "manifest.json"), "utf8"));
  const manifestEntry = manifest.replacement_migrations.find(m => m.file === fileName);
  assert.equal(manifestEntry?.sha256, hash, "manifest sha256 mismatch for Play Support Production replacement");

  const file = raw.replaceAll(canonicalSystemIdentifier, fixtureSystemIdentifier);
  const plain = (v) => JSON.parse(JSON.stringify(v));
  const rows = async (table) => plain(await sql.unsafe(`select to_jsonb(t) value from ${table} t order by to_jsonb(t)::text`));
  const protectedTables = [
    "auth.users",
    "public.user_profiles",
    "public.chips_accounts",
    "public.chips_transactions",
    "public.chips_entries",
    "public.chips_transaction_idempotency",
    "public.poker_state",
    "public.poker_tables",
    "public.poker_seats",
    "public.poker_actions",
    "public.account_deletion_requests",
    "public.account_deletion_release",
    "public.profile_avatar_uploads",
    "private.account_avatar_objects",
    "private.avatar_tracking_cutover",
    "storage.buckets",
    "storage.objects",
  ];
  const snapshot = async () => {
    const data = {};
    for (const t of protectedTables) data[t] = await rows(t);
    return data;
  };
  const metadata = async () => plain(await sql`select * from supabase_migrations.schema_migrations order by version`);

  const initialHistory = await metadata();
  assert.equal(initialHistory.length, 73, "expected exact 73 versions before Play Support Production");
  assert.equal(initialHistory[initialHistory.length - 1].version, "20261107140000");
  const beforeAll = await snapshot();

  const reject = async (text, pattern) => {
    await assert.rejects(sql.unsafe(text), pattern);
    await sql.unsafe("rollback;");
  };

  // --- Guard refusals ---
  await sql.unsafe("set chips.production_project_ref = 'otbqfijerkieoxwpxjnm';");
  await sql.unsafe("set arcade.production_play_support_confirmation = '';");
  await sql.unsafe(`set arcade.production_play_support_source_sha256 = '${hash}';`);
  await reject(file, /identity\/confirmation mismatch/);
  await sql.unsafe("set arcade.production_play_support_confirmation = 'WRONG';");
  await reject(file, /identity\/confirmation mismatch/);

  await sql.unsafe("set arcade.production_play_support_confirmation = 'INSTALL PLAY SUPPORT otbqfijerkieoxwpxjnm';");
  await sql.unsafe("set chips.production_project_ref = 'wrong';");
  await reject(file, /identity\/confirmation mismatch/);
  await sql.unsafe("set chips.production_project_ref = 'otbqfijerkieoxwpxjnm';");
  await reject(file.replaceAll(fixtureSystemIdentifier, "0"), /identity\/confirmation mismatch/);

  // Non-postgres current_user refusal
  const bodyOnly = file.replace(/^begin;\s*/i, "").replace(/commit;\s*$/i, "");
  await sql.begin(async tx => {
    await tx.unsafe("set local role service_role");
    await assert.rejects(tx.savepoint(sp => sp.unsafe(bodyOnly)), /identity\/confirmation mismatch/);
  });

  // Missing / invalid source hash receipt
  await sql.unsafe("set arcade.production_play_support_source_sha256 = '';");
  await reject(file, /Approved source hash receipt required/);
  await sql.unsafe("set arcade.production_play_support_source_sha256 = 'not-a-valid-sha256';");
  await reject(file, /Approved source hash receipt required/);
  await sql.unsafe(`set arcade.production_play_support_source_sha256 = '${hash}';`);

  // Coordination lock refusal
  const locker = postgres(dbUrl, { max: 1, prepare: false });
  try {
    await locker.begin(async (tx) => {
      await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('chips-ledger-production-automation-v1:otbqfijerkieoxwpxjnm',0))");
      await reject(file, /coordination busy/);
    });
  } finally {
    await locker.end();
  }

  // History drift refusal
  await sql`insert into supabase_migrations.schema_migrations(version) values('20990101000000');`;
  await reject(file, /history drift/);
  await sql`delete from supabase_migrations.schema_migrations where version='20990101000000';`;

  // Predecessor source receipt drift refusal
  const [{ statements: prevStatements }] = await sql`select statements from supabase_migrations.schema_migrations where version = '20261107140000';`;
  await sql`update supabase_migrations.schema_migrations set statements = array['source_sha256=wrong00000000000000000000000000000000000000000000000000000000000'] where version = '20261107140000';`;
  await reject(file, /prerequisite source receipt drift/);
  await sql`update supabase_migrations.schema_migrations set statements = ${prevStatements} where version = '20261107140000';`;

  // Objects already present refusal (role and table)
  await sql.unsafe("create role play_support_owner nologin;");
  await reject(file, /Unexpected existing play support objects/);
  await sql.unsafe("drop role play_support_owner;");

  await sql.unsafe("create table private.play_support_bindings (id text);");
  await reject(file, /Unexpected existing play support objects/);
  await sql.unsafe("drop table private.play_support_bindings;");

  // Unexpected DML refusal & late error rollback
  const extraDml = file.replace("execute $schema$", "execute $schema$update public.user_profiles set updated_at = now();");
  await reject(extraDml, /Unexpected data DML/);

  const lateError = file.replace(/commit;\s*$/i, "select 1/0;commit;");
  await reject(lateError, (err) => err.code === "22012");
  assert.deepEqual(await metadata(), initialHistory, "history unchanged after late error rollback");
  assert.deepEqual(await snapshot(), beforeAll, "protected tables unchanged after late error rollback");
  assert.equal((await sql`select to_regclass('private.play_support_bindings') t;`)[0].t, null);
  assert.equal((await sql`select count(*)::int n from pg_roles where rolname in ('play_support_owner','play_support_writer','arcade_ws_runtime');`)[0].n, 0);

  // --- Clean install (73 -> 74) ---
  await sql.unsafe(file);
  const historyAfter = await metadata();
  assert.equal(historyAfter.length, 74, "74 versions after Play Support Production install");
  assert.equal(historyAfter[historyAfter.length - 1].version, "20261210120000");
  assert.deepEqual(historyAfter[historyAfter.length - 1].statements, [`source_sha256=${hash}`]);
  assert.deepEqual(await snapshot(), beforeAll, "protected tables unchanged after clean install");

  // Re-apply refusal
  await reject(file, /history drift/);

  // Verify NOLOGIN roles, no passwords, Stage-only operator exclusion, and schema state
  const roleRows = await sql`
    select r.rolname, r.rolcanlogin, r.rolinherit, r.rolbypassrls, a.rolpassword is null as no_password
    from pg_roles r join pg_authid a on a.oid = r.oid
    where r.rolname in ('play_support_owner', 'play_support_writer', 'arcade_ws_runtime')
    order by r.rolname;
  `;
  assert.deepEqual(plain(roleRows), [
    { rolname: "arcade_ws_runtime", rolcanlogin: false, rolinherit: false, rolbypassrls: false, no_password: true },
    { rolname: "play_support_owner", rolcanlogin: false, rolinherit: false, rolbypassrls: false, no_password: true },
    { rolname: "play_support_writer", rolcanlogin: false, rolinherit: false, rolbypassrls: false, no_password: true },
  ]);
  assert.equal((await sql`select to_regprocedure('private.play_support_close_stage_intent(uuid,uuid,text,text)') p;`)[0].p, null);
  assert.equal((await sql`select to_regprocedure('private.play_support_accept_incident(bytea,text,text)') p;`)[0].p, null);

  for (const table of [
    "private.play_support_bindings",
    "private.play_support_intents",
    "private.play_support_receipts",
    "private.play_support_entitlements",
    "private.play_support_preferences",
    "private.play_support_inbox",
    "private.play_support_reconcile_cursor",
  ]) {
    const [info] = await sql.unsafe(`select relrowsecurity, pg_get_userbyid(relowner) as owner from pg_class where oid = '${table}'::regclass;`);
    assert.equal(info.relrowsecurity, true, `${table} must have RLS enabled`);
    assert.equal(info.owner, "play_support_owner", `${table} must be owned by play_support_owner`);
    const [cnt] = await sql.unsafe(`select count(*)::int as count from ${table};`);
    assert.equal(cnt.count, 0, `${table} must be empty`);
  }

  // Verify Stage package rejection and Production package acceptance
  await sql.begin(async tx => {
    await tx.unsafe("set local role play_support_writer");
    assert.equal((await tx`select arcade_play_api.play_support_stage_checkout_safe() as safe`)[0].safe, true);
    assert.equal((await tx`select * from arcade_play_api.play_support_void_cursor('pl.kcswh.arcadepoker.stage')`).length, 0);
    assert.equal((await tx`select * from arcade_play_api.play_support_void_cursor('pl.kcswh.arcadepoker')`).length, 1);
    assert.equal((await tx`select arcade_play_api.play_support_enqueue_inbox('pl.kcswh.arcadepoker.stage', ${Buffer.alloc(32, 9)}, 1, ${Buffer.alloc(12)}, ${Buffer.alloc(1)}, ${Buffer.alloc(16)}, null, null) as ok`)[0].ok, false);
    assert.equal((await tx`select arcade_play_api.play_support_record_incident('pl.kcswh.arcadepoker', ${Buffer.alloc(32, 9)}, 1, 'REAL_STAGE_PURCHASE', null) as ok`)[0].ok, false);
  });
  await sql`delete from private.play_support_reconcile_cursor where package_name = 'pl.kcswh.arcadepoker'`;

  // --- Shared processor path smoke (begin checkout -> receipt -> grant -> ack) & T008.1b cases ---
  const user = crypto.randomUUID();
  const other = crypto.randomUUID();
  const packageName = "pl.kcswh.arcadepoker";
  const environment = "production";
  const token = "synthetic-production-processor-token";
  const tokenHash = crypto.createHash("sha256").update(token).digest();
  const attemptProof = "d".repeat(64);
  const signingKey = Buffer.alloc(32, 11);
  const writerPool = postgres(dbUrl, { max: 2, prepare: false });
  const observer = postgres(dbUrl, { max: 1, prepare: false });
  const beginSupportSql = fn => writerPool.begin(async tx => {
    await tx.unsafe("set local role play_support_writer");
    return fn(tx);
  });
  const store = createPlaySupportWorkStore(beginSupportSql);
  const codec = createPlaySupportTokenCodec({ activeVersion: 1, keys: new Map([[1, Buffer.alloc(32, 12)]]) });
  const checkout = createPlaySupportCheckout({
    beginSupportSql,
    canCheckout: () => store.stageCheckoutSafe(),
    recoveryHealthy: async () => true,
    signingKey
  });

  let accountBinding;
  let otherBinding = null;
  let acknowledgements = 0;
  let acknowledged = false;
  const publisher = {
    async readPurchase(purchaseToken) {
      assert.equal(purchaseToken, token);
      return {
        obfuscatedExternalAccountId: accountBinding,
        purchaseStateContext: { purchaseState: "PURCHASED" },
        acknowledgementState: acknowledged ? "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED" : "ACKNOWLEDGEMENT_STATE_PENDING",
        orderId: "GPA.prod-smoke-order-1",
        purchaseCompletionTime: new Date().toISOString(),
        productLineItem: [{
          productId: "supporter_gold",
          productOfferDetails: { quantity: 1, consumptionState: "CONSUMPTION_STATE_YET_TO_BE_CONSUMED" }
        }]
      };
    },
    async acknowledge(product, purchaseToken) {
      acknowledgements++;
      assert.equal(product, "supporter_gold");
      assert.equal(purchaseToken, token);
      const [grant] = await observer`
        select e.user_id, r.environment, r.is_test, r.fulfilment, r.ack_state
        from private.play_support_entitlements e
        join private.play_support_receipts r on r.id = e.source_receipt_id
        where r.token_hash = ${tokenHash}
      `;
      assert.deepEqual({ ...grant }, {
        user_id: user,
        environment: "production",
        is_test: false,
        fulfilment: "GRANTED",
        ack_state: "IN_FLIGHT"
      });
      acknowledged = true;
    }
  };

  try {
    await sql`insert into auth.users (id) values (${user}), (${other})`;

    // 1. Shared processor path smoke (begin checkout -> receipt -> grant -> ack) with environment = 'production'
    const goldAttempt = crypto.randomUUID();
    const goldLaunch = await checkout(user, { sku: "supporter_gold", attemptId: goldAttempt, attemptProof });
    assert.equal(goldLaunch.outcome, "AUTHORIZED");
    accountBinding = goldLaunch.accountBinding;
    const [bindingRow] = await sql`select environment from private.play_support_bindings where id = ${accountBinding}`;
    assert.equal(bindingRow.environment, "production");

    const envelope = codec.encrypt(token, { environment, packageName, tokenHash: tokenHash.toString("hex") });
    assert.equal(await store.enqueue(packageName, tokenHash, envelope, {}), true);
    assert.deepEqual(await runPlaySupportWork({ environment, packageName, store, codec, publisher }), { state: "COMPLETE" });
    assert.equal(acknowledgements, 1);

    const [settled] = await observer`
      select r.environment, r.is_test, r.fulfilment, r.ack_state, i.ack_deadline_at
      from private.play_support_receipts r
      join private.play_support_inbox i using (token_hash)
      where r.token_hash = ${tokenHash}
    `;
    assert.deepEqual({ ...settled }, {
      environment: "production",
      is_test: false,
      fulfilment: "GRANTED",
      ack_state: "CONFIRMED",
      ack_deadline_at: null
    });

    // Verify WS and profile projections read Production entitlement
    await sql.begin(async tx => {
      await tx.unsafe("set local role arcade_ws_runtime");
      const wsRows = await tx`select * from arcade_ws_api.play_support_public_projection(${[user]}::uuid[])`;
      assert.deepEqual(plain(wsRows), [{ user_id: user, badge_sku: "supporter_gold" }]);
    });
    await sql.begin(async tx => {
      await tx.unsafe("set local role service_role");
      const [ownerProj] = await tx`select private.play_support_owner_projection(${user}::uuid) as p`;
      assert.deepEqual(ownerProj.p.owned, ["gold"]);
      assert.equal(ownerProj.p.visible, true);
      assert.equal(ownerProj.p.celebration.tier, "gold");
    });

    // 2. T008.1b: Concurrent checkout allocates exactly one live slot (forced overlap via DB barrier)
    const bronzeAttempt1 = crypto.randomUUID();
    const bronzeAttempt2 = crypto.randomUUID();
    const proofHash = crypto.createHash("sha256").update(attemptProof, "hex").digest();
    const conn1 = postgres(dbUrl, { max: 1, prepare: false });
    const conn2 = postgres(dbUrl, { max: 1, prepare: false });
    let slotAllocatedResolve;
    let releaseConn1Resolve;
    const slotAllocated = new Promise(resolve => { slotAllocatedResolve = resolve; });
    const releaseConn1 = new Promise(resolve => { releaseConn1Resolve = resolve; });
    let tx1Promise;
    let tx2Promise;
    try {
      const [{ pid: conn2Pid }] = await conn2.unsafe("select pg_backend_pid() as pid");
      const conn2Checkout = createPlaySupportCheckout({
        beginSupportSql: fn => conn2.begin(async tx => {
          await tx.unsafe("set local role play_support_writer");
          return fn(tx);
        }),
        canCheckout: () => store.stageCheckoutSafe(),
        recoveryHealthy: async () => true,
        signingKey
      });
      tx1Promise = conn1.begin(async tx1 => {
        await tx1.unsafe("set local role play_support_writer");
        const [row] = await tx1.unsafe(
          "select * from arcade_play_api.play_support_checkout($1,$2,$3,$4)",
          [user, "supporter_bronze", bronzeAttempt1, proofHash]
        );
        assert.equal(row.outcome, "AUTHORIZED");
        slotAllocatedResolve();
        await releaseConn1;
        return row;
      });
      await Promise.race([slotAllocated, tx1Promise]);

      let tx2Failed = false;
      let tx2Error = null;
      tx2Promise = conn2Checkout(user, { sku: "supporter_bronze", attemptId: bronzeAttempt2, attemptProof });
      const tx2Settled = tx2Promise.catch(error => {
        tx2Failed = true;
        tx2Error = error;
      });
      let waiting = false;
      for (let i = 0; i < 200 && !tx2Failed; i++) {
        const [act] = await observer`
          select wait_event_type = 'Lock' and wait_event = 'advisory' as waiting
          from pg_stat_activity where pid = ${conn2Pid}
        `;
        if (act?.waiting) {
          waiting = true;
          break;
        }
        if (tx2Failed) break;
        await Promise.race([new Promise(resolve => setTimeout(resolve, 10)), tx2Settled]);
      }
      if (tx2Failed) throw tx2Error;
      assert.equal(waiting, true, "second checkout must wait on lifecycle lock while first holds uncommitted slot");
      assert.equal((await observer`
        select 1 from private.play_support_intents
        where binding_id = ${accountBinding} and sku = 'supporter_bronze' and state <> 'CLOSED'
      `).length, 0, "first checkout must still be uncommitted while second checkout is waiting");

      releaseConn1Resolve();
      const [firstOutcome, secondOutcome] = await Promise.all([tx1Promise, tx2Promise]);
      assert.equal(firstOutcome.outcome, "AUTHORIZED");
      assert.equal(secondOutcome.outcome, "RESERVED");
    } finally {
      slotAllocatedResolve?.();
      releaseConn1Resolve?.();
      await Promise.allSettled([tx1Promise, tx2Promise]);
      await Promise.all([conn1.end({ timeout: 5 }), conn2.end({ timeout: 5 })]);
    }
    const winningAttempt = bronzeAttempt1;
    const liveSlots = await sql`
      select id, state, created_at, permit_expires_at, reservation_expires_at
      from private.play_support_intents
      where binding_id = ${accountBinding} and sku = 'supporter_bronze' and state <> 'CLOSED'
    `;
    assert.equal(liveSlots.length, 1, "concurrent checkout must allocate exactly one live slot");
    assert.equal(liveSlots[0].id, winningAttempt);
    assert.equal(liveSlots[0].state, "RESERVED");
    assert.equal(liveSlots[0].permit_expires_at - liveSlots[0].created_at, 60_000);
    assert.equal(liveSlots[0].reservation_expires_at - liveSlots[0].created_at, 300_000);

    // 3. T008.1b: Same-attempt reissue never extends reservation expiry (and caps permit at reservation deadline)
    const [reissueFixture] = await sql`
      update private.play_support_intents
      set reservation_expires_at = clock_timestamp() + interval '25 seconds',
          permit_expires_at = clock_timestamp()
      where id = ${winningAttempt}
      returning reservation_expires_at
    `;
    const reissued = await checkout(user, { sku: "supporter_bronze", attemptId: winningAttempt, attemptProof });
    assert.equal(reissued.outcome, "AUTHORIZED");
    const [afterReissue] = await sql`
      select permit_expires_at, reservation_expires_at
      from private.play_support_intents where id = ${winningAttempt}
    `;
    assert.equal(afterReissue.reservation_expires_at.valueOf(), reissueFixture.reservation_expires_at.valueOf(), "reissue must never extend reservation expiry");
    assert.equal(afterReissue.permit_expires_at.valueOf(), reissueFixture.reservation_expires_at.valueOf(), "reissued permit must cap at reservation deadline");

    // 4. T008.1b: Expired reservation is retired at the next checkout
    await sql`
      update private.play_support_intents
      set reservation_expires_at = clock_timestamp() - interval '1 second',
          permit_expires_at = clock_timestamp() - interval '1 second'
      where id = ${winningAttempt}
    `;
    const freshAttempt = crypto.randomUUID();
    const freshLaunch = await checkout(user, { sku: "supporter_bronze", attemptId: freshAttempt, attemptProof });
    assert.equal(freshLaunch.outcome, "AUTHORIZED");
    const [retiredRow] = await sql`select state, close_reason from private.play_support_intents where id = ${winningAttempt}`;
    assert.deepEqual({ ...retiredRow }, { state: "CLOSED", close_reason: "RESERVATION_EXPIRED" });
    const afterExpiryLive = await sql`
      select id, state from private.play_support_intents
      where binding_id = ${accountBinding} and sku = 'supporter_bronze' and state <> 'CLOSED'
    `;
    assert.equal(afterExpiryLive.length, 1, "expected exactly one live slot after retiring expired reservation");
    assert.deepEqual({ ...afterExpiryLive[0] }, { id: freshAttempt, state: "RESERVED" });
    const expiredReplay = await checkout(user, { sku: "supporter_bronze", attemptId: winningAttempt, attemptProof });
    assert.deepEqual(expiredReplay, { outcome: "EXPIRED" });

    // 5. Account deletion cleanup integration on Production schema
    const delLaunch = await checkout(other, { sku: "supporter_bronze", attemptId: crypto.randomUUID(), attemptProof });
    assert.equal(delLaunch.outcome, "AUTHORIZED");
    otherBinding = delLaunch.accountBinding;
    const delReqId = crypto.randomUUID();
    await sql`
      insert into public.account_deletion_requests(request_id, old_user_id, status, phase, lease_generation, lease_until)
      values (${delReqId}, ${other}, 'PROCESSING', 'cleanup', 1, clock_timestamp() + interval '2 minutes')
    `;
    for (const nonOwnerRole of ["play_support_writer", "arcade_ws_runtime", "service_role"]) {
      await sql.begin(async tx => {
        await tx.unsafe(`set local role ${nonOwnerRole}`);
        await assert.rejects(
          tx.savepoint(sp => sp`select private.play_support_delete_account(${other}::uuid, ${delReqId}::uuid, 1::bigint)`),
          /permission denied/i
        );
      });
    }
    await sql`select private.play_support_delete_account(${other}::uuid, ${delReqId}::uuid, 1::bigint)`;
    const [detached] = await sql`select user_id from private.play_support_bindings where id = ${delLaunch.accountBinding}`;
    assert.equal(detached.user_id, null, "account deletion must detach binding user_id");
    assert.equal((await sql`select close_reason from private.play_support_intents where binding_id = ${delLaunch.accountBinding}`)[0].close_reason, "SUPPORT");
    await sql`delete from public.account_deletion_requests where request_id = ${delReqId}`;
  } finally {
    await Promise.all([writerPool.end({ timeout: 5 }), observer.end({ timeout: 5 })]);
    await sql.begin(async tx => {
      await tx`delete from private.play_support_entitlements where user_id in (${user}, ${other})`;
      await tx`delete from private.play_support_preferences where user_id in (${user}, ${other})`;
      await tx`delete from private.play_support_inbox where token_hash = ${tokenHash}`;
      await tx`delete from private.play_support_receipts where token_hash = ${tokenHash}`;
      await tx`delete from private.play_support_intents where binding_id in (
        select id from private.play_support_bindings where user_id in (${user}, ${other}) or id = ${otherBinding})`;
      await tx`delete from private.play_support_bindings where user_id in (${user}, ${other}) or id = ${otherBinding}`;
      await tx`delete from auth.users where id in (${user}, ${other})`;
    });
    await sql.unsafe("set arcade.production_play_support_confirmation = '';");
    await sql.unsafe("set arcade.production_play_support_source_sha256 = '';");
  }

  process.stdout.write("[klog] assertProductionPlaySupportEquivalent PASS: exact N(73)→N+1; guard refusals, NOLOGIN roles, production processor smoke, concurrent-slot serialization, same-attempt reissue deadline cap, expired-reservation retirement, and deletion cleanup verified\n");
}

async function main() {
  // Fundamental consent regressions run before any connection or fixture DDL.
  let reads = 0;
  const fixture = { unsafe: async query => { assert.match(query,/^select system_identifier/); reads++; return [{system_identifier:"42",postgres_password_is_md5:false}]; } };
  const approved = { CHIPS_MIGRATIONS_DISPOSABLE_CLUSTER_CONFIRMATION:disposableClusterConfirmation, CHIPS_MIGRATIONS_EXPECTED_SYSTEM_IDENTIFIER:"42" };
  await assert.rejects(() => assertDisposableRoleFixtureCluster(fixture, {}), /dedicated disposable cluster/);
  assert.equal(reads,0,"Missing isolation consent must fail before DB access/CREATE ROLE");
  await assert.rejects(() => assertDisposableRoleFixtureCluster(fixture, {...approved,CHIPS_MIGRATIONS_EXPECTED_SYSTEM_IDENTIFIER:undefined}), /identity/);
  assert.equal(reads,0,"Missing cluster identity must fail before DB access/CREATE ROLE");
  await assert.rejects(() => assertDisposableRoleFixtureCluster(fixture, {...approved,CHIPS_MIGRATIONS_EXPECTED_SYSTEM_IDENTIFIER:"43"}), /identity/);
  await assertDisposableRoleFixtureCluster(fixture, approved);
  await assert.rejects(() => assertDisposableRoleFixtureCluster({unsafe:async()=>[{system_identifier:"42",postgres_password_is_md5:true}]},approved), /MD5/);
  const sql = postgres(dbUrl, { max: 1 });
  await assertDisposableRoleFixtureCluster(sql);
  await dropAndRecreateSchema(sql);

  await runMigrations(sql, migrationsWithoutBootstrapSeeds);
  await assertPlaySupportAttemptContract(sql);
  await assertPlaySupportAckDeadline(sql, true);
  await assertPlaySupportAckDeadline(sql, false);
  await assertPlaySupportIncidentHandoff(sql);
  await assertPlaySupportVerifiedVoid(sql);
  await assertPlaySupportAccountDeletion(sql);
  await assertPlaySupportEnvelopeUpgrade(sql);
  await assertPlaySupportProcessor(sql);
  await assertPokerBotQuarantineSchema(sql);
  await expectFrozenLegacyAllowlistHashGuard(sql);
  await ensureGenesisFixture(sql);
  await assertArchivePrunerRoleContracts(sql);
  await assertClosedHumanPolicyRls(sql);
  await assertClosedHumanLifecycleMarkerRls(sql);
  await assertClosedHumanPostPruneActivation(sql);
  await assertClosedHumanAutomaticP9273RegistryBinding(sql);
  await assertClosedHumanPruneEvidence(sql);
  await assertLegacyAllowlistCleanupContracts(sql);
  await assertLegacyUnprunedRegistrySelectorContract(sql);
  await assertScopedSnapshotIgnoresParallelUnrelatedActivity(sql);
  await expectNegativeBalanceGuard(sql);
  await expectInsufficientBuyIn(sql);
  await expectInvalidMetadata(sql);
  await expectInvalidEntryMetadata(sql);
  await expectInvalidMetadataShape(sql);
  await expectInvalidEntryMetadataShape(sql);

  await runMigration(sql, seedMigration);
  await runMigration(sql, botBankrollMigration);
  await assertBotBankrollSeed(sql);
  await assertIdempotencyRegistryParity(sql);
  const afterSeed = await systemBalances(sql, "TREASURY");
  assert.ok(afterSeed >= seedAmount, "Treasury should be funded after seed migration");
  assert.equal(await seedTxCount(sql), 1, "Seed transaction should be recorded once");
  assert.equal(await seedEntryCount(sql), 2, "Seed transaction must insert exactly two entries");
  await assertSeedSequencing(sql);

  let expectedTreasuryBalance = afterSeed;
  let expectedTreasurySeq = await accountNextSeq(sql, "TREASURY");

  const idemReplay = await expectIdempotentReplaySamePayload(sql);
  expectedTreasuryBalance -= idemReplay.amountSpent;
  expectedTreasurySeq += idemReplay.treasurySeqDelta;

  const idemConflict = await expectIdempotentReplayDifferentPayload(sql);
  expectedTreasuryBalance -= idemConflict.amountSpent;
  expectedTreasurySeq += idemConflict.treasurySeqDelta;

  const crossConflict = await expectCrossUserIdempotencyConflict(sql);
  expectedTreasuryBalance -= crossConflict.amountSpent;
  expectedTreasurySeq += crossConflict.treasurySeqDelta;

  const buyInResult = await expectSuccessfulBuyIn(sql);
  expectedTreasuryBalance -= buyInResult.amountSpent;
  expectedTreasurySeq += buyInResult.treasurySeqDelta;

  const { treasurySeq } = await assertBuyInSequencing(sql, expectedTreasurySeq);
  expectedTreasurySeq = treasurySeq;

  const postSequenceTest = await expectAtomicSequenceAllocation(sql, expectedTreasurySeq);
  expectedTreasurySeq = postSequenceTest;
  await assertIdempotencyRegistryParity(sql);

  await runMigration(sql, seedMigration);
  assert.equal(await seedTxCount(sql), 1, "Seed transaction should stay idempotent");
  const afterRerun = await systemBalances(sql, "TREASURY");
  assert.equal(afterRerun, expectedTreasuryBalance, "Treasury balance should remain unchanged on rerun");
  assert.equal(await accountNextSeq(sql, "TREASURY"), expectedTreasurySeq, "TREASURY sequence should remain stable on rerun");
  assert.equal(await seedEntryCount(sql), 2, "Seed rerun must not add or drop entries");
  await runMigration(sql, botBankrollMigration);
  await assertBotBankrollSeed(sql);
  await runMigration(sql, idempotencyGapMigration);
  await assertIdempotencyRegistryParity(sql);
  await assertEscrowAccountRetirementContracts(sql);
  await assertEscrowDryRunReadOnlyConcurrency(sql);
  await assertDeletionDriverReceipts(sql);
  await assertSettledRetention12mContracts(sql);
  await assertSettledRetentionOwnerTransferAsNonSuperuser(sql);
  await runProductionEquivalentFixture(sql);
  // This already-authorized disposable DB fixture also isolates XP from Redis.
  process.env.XP_TEST_MODE = "1";
  process.env.ACCOUNT_DELETION_ENABLED = "0";
  const { assertProductionDeletionCompatibility, assertAvatarLifecycleContention } = await import("./account-deletion-production.fixture.mjs");
  await assertProductionDeletionCompatibility({ runMigration, migrationFiles });
  await assertStageSettledRetentionNullExecute(sql);
  await assertProductionSettledRetentionInstall(sql);
  await assertProductionUgcEquivalents(sql, dbUrl);
  await assertProductionPlaySupportEquivalent(sql, dbUrl);

  // The integration workflow reuses this disposable database for the
  // following Stage contract jobs. Leave it in the normal main-migration
  // shape after the isolated Production fixture so Production equivalents
  // cannot masquerade as Stage schema or function history.
  await dropAndRecreateSchema(sql);
  await runMigrations(sql, migrationsWithoutBootstrapSeeds);
  await runMigration(sql, seedMigration);
  await runMigration(sql, botBankrollMigration);

  await assertAvatarLifecycleContention(sql, dbUrl);
  const {assertProfileBioContract}=await import("./profile-bio-contract.fixture.mjs");
  await assertProfileBioContract(sql,dbUrl);

  await sql.end({ timeout: 5 });
  const adminModule = await import("../../netlify/functions/_shared/supabase-admin.mjs");
  if (adminModule?.closeSql) {
    await adminModule.closeSql();
  }
  console.log("Chips migration tests passed");
}

main().catch((error) => {
  console.error("Chips migration tests failed", error);
  process.exit(1);
});
