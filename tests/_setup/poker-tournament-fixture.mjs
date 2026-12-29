import { readFile } from "node:fs/promises";
import { afterEach } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { escrowKey } from "../../netlify/functions/_shared/poker-tournaments.mjs";

export const U = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

// initdb starts a second WASM runtime. Snapshot the empty cluster once, before
// any test schema, roles, migrations or users. Each fixture gets a private copy.
let emptyCluster;
const databases = [];
afterEach(async () => {
  // The database is tracked before setup can fail. Some tests also close it early.
  await Promise.all(databases.splice(0).map(db => db.closed ? undefined : db.close()));
});

// PGlite with the tournament migration and a minimal CH ledger: balances per account, idempotent by key,
// no negative USER balance. The real ledger is tested separately.
export async function fixture({ users = 8, balance = 1000 } = {}) {
  const db = new PGlite({ extensions: { pgcrypto }, loadDataDir: emptyCluster });
  databases.push(db);
  emptyCluster ??= await db.dumpDataDir("none");
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users(id uuid primary key);
    create table public.user_profiles(user_id uuid primary key, public_profile_blocked boolean, avatar_variant text);
    create type public.chips_tx_type as enum ('MINT');
    create table public.poker_tables(id uuid primary key default gen_random_uuid(), lifecycle_kind text not null default 'STANDARD', managed_profile_key text,
      stakes jsonb, buy_in integer, max_players integer, status text default 'OPEN', created_by uuid, created_at timestamptz default now(), updated_at timestamptz, last_activity_at timestamptz, is_single_player boolean default false,
      constraint poker_tables_lifecycle_kind_chk check (lifecycle_kind in ('STANDARD','CONTINUOUS_BOT')),
      constraint poker_tables_managed_profile_chk check ((lifecycle_kind='STANDARD' and managed_profile_key is null) or (lifecycle_kind='CONTINUOUS_BOT' and managed_profile_key is not null)));
    create table public.poker_access_policy(id integer);
    create table public.chips_accounts(id uuid primary key default gen_random_uuid(), user_id uuid unique, account_type text not null,
      poker_auto_class text default 'NORMAL', poker_access_override text default 'AUTO',
      poker_access_revision bigint default 1, poker_auto_slow_at timestamptz,
      system_key text unique, status text not null default 'active', balance bigint not null default 0);
    create table public.ledger_log(key text primary key, tx_type text, entries jsonb);
    create table public.poker_seats(table_id uuid, user_id uuid, seat_no int, status text, is_bot boolean, bot_profile text, leave_after_hand boolean, stack int,
      last_seen_at timestamptz, joined_at timestamptz, primary key(table_id, seat_no));
    create table public.poker_state(table_id uuid primary key, version int, state jsonb, updated_at timestamptz);
    insert into public.chips_accounts(account_type, system_key, balance) values ('SYSTEM', 'POKER_BOT_BANKROLL', 100000);`);
  for (let i = 1; i <= users; i += 1) {
    await db.exec(`insert into auth.users values ('${U(i)}'); insert into public.chips_accounts(user_id, account_type, balance) values ('${U(i)}', 'USER', ${balance});`);
  }
  await db.exec(await readFile(new URL("../../supabase/migrations/20261217020000_poker_sit_and_go.sql", import.meta.url), "utf8"));
  await db.exec("update private.tournament_settings set enabled = true");
  const run = (fn) => db.transaction((t) => fn({ unsafe: async (q, p = []) => (await t.query(q, p)).rows }));
  const ledger = async ({ txType, idempotencyKey, entries, tx }) => {
    const seen = await tx.unsafe("select 1 from public.ledger_log where key = $1", [idempotencyKey]);
    if (seen.length) return { replay: true };
    for (const e of entries) {
      const where = e.accountType === "USER" ? ["user_id = $2", e.userId] : ["system_key = $2", e.systemKey];
      const [row] = await tx.unsafe(`update public.chips_accounts set balance = balance + $1 where ${where[0]} returning balance, account_type`, [e.amount, where[1]]);
      if (!row) throw Object.assign(new Error("system_account_missing"), { code: "system_account_missing" });
      if (row.account_type === "USER" && Number(row.balance) < 0) throw Object.assign(new Error("insufficient_funds"), { code: "insufficient_funds" });
    }
    await tx.unsafe("insert into public.ledger_log values ($1, $2, $3::jsonb)", [idempotencyKey, txType, JSON.stringify(entries)]);
    return { ok: true };
  };
  const deps = { postTransaction: ledger };
  const bal = async (who) => Number((await db.query(
    who.startsWith("POKER") ? "select balance from public.chips_accounts where system_key = $1" : "select balance from public.chips_accounts where user_id = $1", [who])).rows[0]?.balance);
  const setOpenSlot = async (slotOffsetSec = 120) => {
    // A slot that is open now: opens 3 min ago, starts in `slotOffsetSec`.
    await db.exec(`delete from public.poker_tournament_requests; delete from public.poker_tournament_entries; delete from public.poker_tournaments;`);
    await db.query(`insert into public.poker_tournaments(slot_at, table_index, registration_opens_at, state, rules)
      select date_trunc('second', now()) + make_interval(secs => $1), 0, now() - interval '3 minutes', 'REGISTERING', rules_template from private.tournament_settings`, [slotOffsetSec]);
    const [t] = (await db.query("select id, slot_at from public.poker_tournaments")).rows;
    await db.query("insert into public.chips_accounts(account_type, system_key) values ('ESCROW', $1) on conflict do nothing", [escrowKey(t.id)]);
    return t;
  };
  return { db, run, deps, bal, setOpenSlot };
}

// Run the actual cash refill function against the fixture. Only the MINT ledger tables and
// registry trigger are stand-ins. Tournament entries still go through the fixture ledger.
export async function installTournamentRefill(db) {
  await db.exec(`
    create schema extensions;
    create extension pgcrypto with schema extensions;
    create type public.chips_account_type as enum ('SYSTEM', 'ESCROW', 'USER');
    alter table chips_accounts alter column account_type type chips_account_type using account_type::chips_account_type,
      add column updated_at timestamptz;
    insert into chips_accounts(account_type,system_key) values ('SYSTEM','GENESIS');
    create table chips_transactions(id uuid primary key default gen_random_uuid(), reference text, description text,
      metadata jsonb, idempotency_key text unique, payload_hash text, tx_type chips_tx_type, user_id uuid, created_by uuid);
    create table chips_entries(transaction_id uuid, account_id uuid, amount bigint, metadata jsonb);
    create table chips_transaction_idempotency(idempotency_key text primary key, transaction_id uuid, payload_hash text);
    create function register_mint() returns trigger language plpgsql as $$
    begin
      insert into public.chips_transaction_idempotency values (new.idempotency_key,new.id,new.payload_hash);
      return new;
    end $$;
    create trigger register_mint after insert on chips_transactions for each row execute function register_mint();
    create table poker_bot_refill_control as select 1 as id, true as enabled,
      system_identifier::text as expected_system_identifier from pg_control_system();
    create table poker_bot_tier_policy as select 500 as buy_in, true as enabled, 1 as revision,
      5000 as normal_refill_threshold_ch, 10000 as normal_refill_amount_ch, null::bigint as normal_hourly_refill_cap_ch,
      5000 as slow_refill_threshold_ch, 10000 as slow_refill_amount_ch, null::bigint as slow_hourly_refill_cap_ch;
  `);
  await db.exec(await readFile(new URL("../../supabase/migrations/20261003183317_poker_demand_refill_core.sql", import.meta.url), "utf8"));
}
