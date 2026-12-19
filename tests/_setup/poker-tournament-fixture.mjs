import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { escrowKey } from "../../netlify/functions/_shared/poker-tournaments.mjs";

export const U = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

// PGlite with the tournament migration and a minimal CH ledger: balances per account, idempotent by key,
// no negative USER balance. The real ledger is tested separately.
export async function fixture({ users = 8, balance = 1000 } = {}) {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users(id uuid primary key);
    create table public.user_profiles(user_id uuid primary key, public_profile_blocked boolean, avatar_variant text);
    create type public.chips_tx_type as enum ('MINT');
    create table public.poker_tables(id uuid primary key default gen_random_uuid(), lifecycle_kind text not null default 'STANDARD', managed_profile_key text,
      stakes jsonb, buy_in integer, max_players integer, status text default 'OPEN', created_by uuid, updated_at timestamptz, last_activity_at timestamptz, is_single_player boolean default false,
      constraint poker_tables_lifecycle_kind_chk check (lifecycle_kind in ('STANDARD','CONTINUOUS_BOT')),
      constraint poker_tables_managed_profile_chk check ((lifecycle_kind='STANDARD' and managed_profile_key is null) or (lifecycle_kind='CONTINUOUS_BOT' and managed_profile_key is not null)));
    create table public.chips_accounts(id uuid primary key default gen_random_uuid(), user_id uuid unique, account_type text not null,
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
