// #797 Scheduled Sit & Go: database operations shared by the Netlify API (register/unregister/summary) and the WS
// runtime (slots, cancellation, payout). Every function runs inside the caller's transaction (`tx.unsafe`).
// All operations on one slot take the slot advisory lock first; decisions use clock_timestamp() read after the lock.
import { isDeepStrictEqual } from "node:util";
import { randomInt } from "node:crypto";
import { accountDeletionEnabled, assertAccountActive, assertDeletionLease, lockAccountLifecycle } from "../../../shared/account-deletion.mjs";
import { readPokerAccessSnapshot, readPokerAccessSnapshots } from "../../../shared/poker-domain/bot-access.mjs";
import { attemptDemandRefill } from "../../../shared/poker-domain/demand-refill.mjs";
import { HIGH_TIER_BOT_BANKROLL_SYSTEM_KEY as BOT_BANKROLL_KEY } from "../../../shared/poker-domain/table-economy.mjs";
import {
  TOURNAMENT_ESCROW_PREFIX, TOURNAMENT_KIND_SIT_AND_GO, allocatePrizes, nextSlotAtMs, normalizeTournamentRules, prizesByPlace,
} from "../../../shared/poker-domain/tournament.mjs";
import {
  activeEntries, limitReached, lockSlot, readTournamentState, requireEvidence, verifyBoundary,
} from "../../../shared/poker-domain/tournament-settlement.mjs";
import { projectPublicAvatar } from "../../../shared/profile-avatar-projection.mjs";
import { postTransaction, postTournamentRefund } from "./chips-ledger.mjs";

const MAX_EVENT_TABLES = 4;
const REQUEST_KEY_RE = /^[A-Za-z0-9_-]{8,128}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function tournamentError(code, status = 409) {
  const error = new Error(code);
  error.code = code;
  error.status = status;
  return error;
}

export const escrowKey = (tournamentId) => `${TOURNAMENT_ESCROW_PREFIX}${tournamentId}`;

const iso = (value) => (value ? new Date(value).toISOString() : null);

// With `lock`, the runtime row is read FOR SHARE: the WS release hold updates that row, so a decision taken here
// and a hold that starts at the same moment are serialized.
export async function readTournamentSettings(tx, { lock = false } = {}) {
  const [row] = await tx.unsafe(
    `select s.enabled, s.cycle_minutes, s.start_grace_seconds, s.rules_template,
            to_jsonb(s) - 'rules_template' as cycles, r.registration_paused
       from private.tournament_settings s cross join private.tournament_runtime r
      where s.singleton and r.singleton${lock ? " for share of r, s" : ""}`);
  if (!row) return { enabled: false };
  return {
    enabled: row.enabled === true,
    cycles: row.cycles || {},
    cycleMinutes: Number(row.cycle_minutes),
    startGraceSeconds: Number(row.start_grace_seconds),
    rulesTemplate: row.rules_template,
    registrationPaused: row.registration_paused === true,
  };
}

// A sweep needs timing only to propose a missing slot. For an existing slot
// and the work list, only the switches matter. Keep optional columns readable
// on older schemas and preserve calendar order (and thus the kind lock order).
async function readSweepSettings(tx, { lock = false, timing = false } = {}) {
  const [row] = await tx.unsafe(
    `with settings as materialized (
       select s.enabled, r.registration_paused, to_jsonb(s) as cfg
         from private.tournament_settings s cross join private.tournament_runtime r
        where s.singleton and r.singleton${lock ? " for share of r, s" : ""}
     )
     select enabled, registration_paused,
            ${timing ? "cfg->'cycle_minutes' as cycle_minutes, cfg->'special_cycle_minutes' as special_cycle_minutes," : ""}
            cfg->'classic_enabled' as classic_enabled,
            cfg->'special_enabled' as special_enabled,
            (select jsonb_agg(jsonb_build_object(
                'kind', item->'kind', 'enabled', item->'enabled'
                ${timing ? ", 'start', item->'start', 'zone', item->'zone', 'repeat', item->'repeat', 'until', item->'until'" : ""}
              ) order by ord)
               from jsonb_array_elements(cfg->'event_calendar') with ordinality as events(item, ord)
            ) as event_calendar
       from settings`);
  if (!row) return { enabled: false };
  const { enabled, registration_paused, cycle_minutes, ...cycles } = row;
  return { enabled: enabled === true, registrationPaused: registration_paused === true, cycleMinutes: cycle_minutes, cycles };
}

export { lockSlot };

// Recheck after obtaining the slot. Neither expiry nor payout takes a state
// row lock here (the writer tries the same slot after locking that row).
async function lockedTournament(tx, id, slot) {
  await lockSlot(tx, slot);
  const [row] = await tx.unsafe(
    `select id, table_id, state, rules, result, started_at, clock_timestamp() as db_now
       from public.poker_tournaments where id=$1 and slot_at=$2 for update`, [id, slot]);
  requireEvidence(row);
  return row;
}

async function dbNow(tx) {
  const [row] = await tx.unsafe("select clock_timestamp() as now");
  return new Date(row.now).getTime();
}

async function ensureEscrow(tx, tournamentId) {
  await tx.unsafe(
    "insert into public.chips_accounts (account_type, system_key, status) values ('ESCROW', $1, 'active') on conflict (system_key) do nothing",
    [escrowKey(tournamentId)]);
}

// postgres.js serializes jsonb parameters itself. Bind pre-serialized JSON as text
// before casting to jsonb. The first WS release stored immutable rules as JSON strings.
function storedRules(value) {
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { value = null; }
  }
  const rules = normalizeTournamentRules(value);
  return value.series ? { ...rules, series: value.series } : rules;
}

async function insertTournament(tx, { kind = TOURNAMENT_KIND_SIT_AND_GO, slotAt, tableIndex, registrationOpensAt, state, rules }) {
  const rows = await tx.unsafe(
    `insert into public.poker_tournaments (kind, slot_at, table_index, registration_opens_at, state, rules)
     values ($1, $2, $3, $4, $5, $6::text::jsonb)
     on conflict (kind, slot_at, table_index) do nothing
     returning id`,
    [kind, slotAt instanceof Date || typeof slotAt === "string" ? slotAt : new Date(slotAt).toISOString(), tableIndex,
      registrationOpensAt instanceof Date || typeof registrationOpensAt === "string" ? registrationOpensAt : new Date(registrationOpensAt).toISOString(), state, JSON.stringify(rules)]);
  const id = rows?.[0]?.id || null;
  if (id) await ensureEscrow(tx, id);
  return id;
}

// Ensures the next slot (table 0) exists and flips due slots to REGISTERING. Called by the WS sweep.
// Does nothing while the switch is off or registration is paused for a release.
export async function ensureNextSlot(tx) {
  const settings = await readSweepSettings(tx, { timing: true });
  if (!settings.enabled || settings.registrationPaused) return null;
  const classic = await ensureCycle(tx, settings, TOURNAMENT_KIND_SIT_AND_GO);
  if (settings.cycles.special_enabled) await ensureCycle(tx, settings, "SPECIAL");
  if (settings.cycles.event_calendar) {
    for (const series of settings.cycles.event_calendar) {
      if (series.enabled) await ensureCycle(tx, settings, series.kind);
    }
  }
  return classic;
}

function seriesFor(settings, kind) {
  return settings.cycles.event_calendar?.find(item => item.kind === kind && item.enabled);
}

// Wall-clock recurrences use the organizer's zone. At most two weeks of local
// dates are needed even for a weekly event skipped during a DST gap.
export async function nextCalendarSlot(tx, now, series) {
  const [row] = await tx.unsafe(`
    with config as (
      select $1::timestamp as first_at, $2::text as zone, $3::timestamptz as current_at,
             $4::text as cadence, $5::date as until_day
    ), candidates as (
      select *, greatest(first_at::date, (current_at at time zone zone)::date) + n as local_day
        from config cross join generate_series(0,14) n
    ), schedule as (
      select *, local_day + first_at::time as wall_time from candidates
       where (until_day is null or local_day <= until_day)
         and (cadence='daily' or (cadence='weekly' and (local_day-first_at::date)%7 = 0)
              or local_day=first_at::date)
    )
    select min(wall_time at time zone zone) as next_at from schedule
     where (wall_time at time zone zone) > current_at
       and ((wall_time at time zone zone) at time zone zone) = wall_time
       and not exists (
         select 1 from public.poker_tournaments t
          where t.kind = $6 and t.slot_at = (wall_time at time zone zone)
       )`,
    [series.start, series.zone, iso(now), series.repeat, series.until || null, series.kind]);
  return row.next_at ? new Date(row.next_at).getTime() : null;
}

async function qualified(tx, userId, registrationOpensAt, days) {
  if (!days) return true;
  const [row] = await tx.unsafe(`
    select exists (
      select 1 from public.poker_tournament_entries e join public.poker_tournaments t on e.tournament_id=t.id
       where e.user_id=$1 and e.state='ACTIVE' and e.place=1 and not e.is_bot and not e.account_deleted
         and t.state='FINISHED' and t.finished_at < $2::timestamptz
         and t.finished_at >= $2::timestamptz - ($3::integer * interval '24 hours')
    ) as eligible`, [userId, registrationOpensAt, days]);
  return row.eligible;
}

function cycleEnabled(settings, kind) {
  if (!settings.enabled) return false;
  if (kind === TOURNAMENT_KIND_SIT_AND_GO) return settings.cycles.classic_enabled !== false;
  return kind === "SPECIAL" ? settings.cycles.special_enabled === true : !!seriesFor(settings, kind);
}

async function cycleSlot(tx, now, settings, kind) {
  const series = seriesFor(settings, kind);
  if (series) return nextCalendarSlot(tx, now, series);
  if (kind === TOURNAMENT_KIND_SIT_AND_GO) return nextSlotAtMs(now, settings.cycleMinutes);
  const offset = 5 * 60_000;
  return nextSlotAtMs(now - offset, settings.cycles.special_cycle_minutes) + offset;
}

export function specialPrice(draw) {
  if (!Number.isInteger(draw) || draw < 0 || draw >= 100) throw tournamentError("invalid_draw");
  return draw < 50 ? 500 : draw < 80 ? 1000 : draw < 95 ? 2500 : 5000;
}

function editionRules(settings, kind) {
  const series = seriesFor(settings, kind);
  if (series) {
    const first = series.firstPercent * 100;
    return {
      ...normalizeTournamentRules({ ...settings.rulesTemplate, seats: 6, entryCh: series.entryCh, prizeSplitBps: [first, 10000 - first] }),
      series: { name: series.name, theme: series.theme, qualifyingDays: series.qualifyingDays },
    };
  }
  if (kind === "SPECIAL") return normalizeTournamentRules({
    ...settings.rulesTemplate, seats: 6, prizeSplitBps: [6500, 3500], entryCh: specialPrice(randomInt(100)),
  });
  return normalizeTournamentRules(settings.rulesTemplate);
}

async function ensureCycle(tx, settings, kind) {
  if (!cycleEnabled(settings, kind)) return null;
  // One sweep at a time decides about pending slots for the whole kind.
  await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('tournament-kind:' || $1, 0))", [kind]);
  // An existing pending slot (e.g. created before a cycle change) is opened on time and blocks a competing one.
  const [existing] = await tx.unsafe(
    `select slot_at from public.poker_tournaments where kind = $1 and state in ('SCHEDULED', 'REGISTERING')
      order by slot_at asc limit 1`, [kind]);
  if (existing) {
    await lockSlot(tx, existing.slot_at);
    const held = await readSweepSettings(tx, { lock: true });
    if (!cycleEnabled(held, kind) || held.registrationPaused) return null;
    // Older schedulers published Classic and Special before opening registration.
    // Keep the original edition and price. Only calendar events retain a delayed opening.
    await tx.unsafe(
      `update public.poker_tournaments set state = 'REGISTERING',
              registration_opens_at = least(registration_opens_at, statement_timestamp())
        where kind = $1 and slot_at = $2 and state = 'SCHEDULED'
          and ($3::boolean or registration_opens_at <= statement_timestamp())
          and slot_at > statement_timestamp()`,
      [kind, existing.slot_at, !seriesFor(held, kind)]);
    // Re-check under the slot lock: it may have been cancelled while this sweep waited.
    const [still] = await tx.unsafe(
      "select 1 from public.poker_tournaments where kind = $1 and slot_at = $2 and state in ('SCHEDULED', 'REGISTERING') limit 1",
      [kind, existing.slot_at]);
    return still ? new Date(existing.slot_at).toISOString() : null;
  }
  const slotAtMs = await cycleSlot(tx, await dbNow(tx), settings, kind);
  if (slotAtMs === null) return null;
  await lockSlot(tx, slotAtMs);
  // Re-check after waiting for the lock: a release hold may have started, or the slot may have moved on.
  const fresh = await readTournamentSettings(tx, { lock: true });
  const now = await dbNow(tx);
  if (!cycleEnabled(fresh, kind) || fresh.registrationPaused || await cycleSlot(tx, now, fresh, kind) !== slotAtMs) return null;
  const rules = editionRules(fresh, kind);
  const series = seriesFor(fresh, kind);
  const opensAtMs = series ? slotAtMs - series.registrationMinutes * 60_000 : now;
  const created = await insertTournament(tx, {
    kind, slotAt: slotAtMs, tableIndex: 0, registrationOpensAt: opensAtMs,
    state: now >= opensAtMs ? "REGISTERING" : "SCHEDULED", rules,
  });
  // The slot time may already be taken by a cancelled tournament (switched off and on within one cycle): no slot.
  if (!created) return null;
  await tx.unsafe(
    `update public.poker_tournaments set state = 'REGISTERING'
      where kind = $1 and slot_at = $2 and state = 'SCHEDULED' and registration_opens_at <= clock_timestamp()`,
    [kind, new Date(slotAtMs).toISOString()]);
  return new Date(slotAtMs).toISOString();
}

// Serializes retries of one request key (also across slots) before the stored result is read.
async function lockRequestKey(tx, userId, requestKey) {
  await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('tournament-req:' || $1 || ':' || $2, 0))", [userId, requestKey]);
}

async function storedRequest(tx, userId, requestKey, operation) {
  const [row] = await tx.unsafe(
    "select operation, result from public.poker_tournament_requests where user_id = $1 and request_key = $2",
    [userId, requestKey]);
  if (!row) return null;
  if (row.operation !== operation) throw tournamentError("request_key_reused", 400);
  return row.result;
}

async function storeRequest(tx, userId, requestKey, operation, entryId, result) {
  await tx.unsafe(
    "insert into public.poker_tournament_requests (user_id, request_key, operation, entry_id, result) values ($1, $2, $3, $4, $5::text::jsonb)",
    [userId, requestKey, operation, entryId, JSON.stringify(result)]);
}

function validRequest(userId, requestKey) {
  if (typeof userId !== "string" || !UUID_RE.test(userId)) throw tournamentError("unauthorized", 401);
  if (typeof requestKey !== "string" || !REQUEST_KEY_RE.test(requestKey)) throw tournamentError("invalid_request", 400);
}

function mapLedgerError(error) {
  const text = `${error?.code || ""} ${error?.message || ""}`;
  if (/insufficient/i.test(text)) return tournamentError("insufficient_funds");
  return error;
}

// Register the caller for the currently open slot. Idempotent per request key.
export async function registerForTournament(tx, { userId, requestKey, slotAt: expectedSlotAt, kind = TOURNAMENT_KIND_SIT_AND_GO, entryCh }, deps = {}) {
  validRequest(userId, requestKey);
  const expectedMs = typeof expectedSlotAt === "string" ? Date.parse(expectedSlotAt) : NaN;
  if (!Number.isFinite(expectedMs)) throw tournamentError("invalid_request", 400);
  await lockRequestKey(tx, userId, requestKey);
  const replay = await storedRequest(tx, userId, requestKey, "register");
  if (replay) {
    if ((replay.kind || TOURNAMENT_KIND_SIT_AND_GO) !== kind ||
        (entryCh !== undefined && replay.entryCh !== entryCh) || Date.parse(replay.slotAt) !== expectedMs) throw tournamentError("request_key_reused", 400);
    return replay;
  }
  const settings = await readTournamentSettings(tx);
  if (!cycleEnabled(settings, kind)) throw tournamentError("not_enabled", 404);
  const [open] = await tx.unsafe(
    `select id, slot_at from public.poker_tournaments
      where kind = $1 and state = 'REGISTERING' order by slot_at asc, table_index asc limit 1`, [kind]);
  if (!open) throw tournamentError("tournament_closed");
  const slotAt = new Date(open.slot_at).getTime();
  // The player chose a specific start time; never charge for a different one (e.g. a retry after a long outage).
  if (slotAt !== expectedMs) throw tournamentError("tournament_closed");
  await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('tournament-player:' || $1, 0))", [userId]);
  await lockSlot(tx, slotAt);
  if (accountDeletionEnabled()) await assertAccountActive(tx, userId);
  // Re-read after the lock: pause, time window and state.
  const fresh = await readTournamentSettings(tx, { lock: true });
  if (!cycleEnabled(fresh, kind)) throw tournamentError("not_enabled", 404);
  if (fresh.registrationPaused) throw tournamentError("tournament_on_hold");
  // Same slot as `open`, compared in the database (no JS timestamp round trip).
  const siblings = await tx.unsafe(
    `select t.id, t.table_index, t.state, t.registration_opens_at, t.slot_at, t.rules,
            (select count(*) from public.poker_tournament_entries e where e.tournament_id = t.id and e.state = 'ACTIVE')::int as taken
       from public.poker_tournaments t
      where t.kind = $1 and t.slot_at = (select slot_at from public.poker_tournaments where id = $2)
      order by t.table_index for update of t`,
    [kind, open.id]);
  const now = await dbNow(tx); // read after every lock is held
  // The first table still open for registration (an earlier empty table may have been cancelled on its own).
  const base = siblings.find((t) => t.state === "REGISTERING");
  if (!base || base.state !== "REGISTERING" || now < new Date(base.registration_opens_at).getTime() || now >= slotAt) {
    throw tournamentError("tournament_closed");
  }
  const access = await readPokerAccessSnapshot(tx, { userId });
  if (access?.effectiveClass === "RESTRICTED") throw tournamentError("access_restricted", 403);
  const [mine] = await tx.unsafe(
    `select
       (select count(*) from public.poker_tournament_entries e join public.poker_tournaments t on t.id = e.tournament_id
         where e.user_id = $3 and e.state = 'ACTIVE' and t.state in ('SCHEDULED', 'REGISTERING'))::int as active_here,
       (select count(*) from public.poker_tournament_entries where kind = $1 and slot_at = $2::timestamptz and user_id = $3)::int as attempts,
       (select count(*) from public.poker_tournament_entries e join public.poker_tournaments t on t.id = e.tournament_id
         where e.user_id = $3 and e.state = 'ACTIVE' and e.place is null and t.state in ('RUNNING', 'FINISHING'))::int as playing`,
    [kind, base.slot_at, userId]);
  if (mine.active_here > 0) throw tournamentError("already_registered");
  if (mine.playing > 0) throw tournamentError("already_playing");
  const rules = storedRules(base.rules);
  if ((kind !== TOURNAMENT_KIND_SIT_AND_GO || entryCh !== undefined) && entryCh !== rules.entryCh) {
    throw tournamentError("tournament_closed");
  }
  if (!await qualified(tx, userId, base.registration_opens_at, rules.series?.qualifyingDays)) {
    throw tournamentError("qualification_required", 403);
  }
  let target = siblings.find((t) => t.state === "REGISTERING" && t.taken < rules.seats);
  if (!target) {
    if (kind !== TOURNAMENT_KIND_SIT_AND_GO && siblings.length >= MAX_EVENT_TABLES) throw tournamentError("tournament_busy", 503);
    const tableIndex = Math.max(...siblings.map((t) => t.table_index)) + 1;
    const id = await insertTournament(tx, {
      kind, slotAt: base.slot_at, tableIndex, registrationOpensAt: base.registration_opens_at, state: "REGISTERING", rules,
    });
    if (!id) throw tournamentError("tournament_busy", 503);
    target = { id };
  }
  // The slot lock serializes reservations and refunds. The partial unique index
  // releases a seat on refund without changing anyone else's position.
  const assigned = await reserveSeats(tx, target.id, rules.seats, true);
  const [entry] = await tx.unsafe(
    `insert into public.poker_tournament_entries (tournament_id, kind, slot_at, user_id, attempt, seat_no, entry_tx_key)
     select $1, kind, slot_at, $2, $3, $4, 'pending:' || gen_random_uuid() from public.poker_tournaments where id = $1 returning id`,
    [target.id, userId, mine.attempts + 1, assigned.at(-1).seat_no]);
  const entryKey = `tournament-entry:${entry.id}`;
  try {
    await (deps.postTransaction || postTransaction)({
      userId, txType: "TOURNAMENT_ENTRY", idempotencyKey: entryKey, reference: entryKey, description: "Sit & Go entry",
      metadata: { tournamentId: target.id, entryId: entry.id },
      entries: [
        { accountType: "USER", userId, amount: -rules.entryCh, metadata: { entry_role: "tournament_entry" } },
        { accountType: "ESCROW", systemKey: escrowKey(target.id), amount: rules.entryCh, metadata: { entry_role: "tournament_pool" } },
      ],
      createdBy: userId, tx,
    });
  } catch (error) {
    throw mapLedgerError(error);
  }
  await tx.unsafe("update public.poker_tournament_entries set entry_tx_key = $2 where id = $1", [entry.id, entryKey]);
  const result = { ok: true, kind, entryCh: rules.entryCh, entryId: entry.id, tournamentId: target.id, slotAt: iso(slotAt) };
  await storeRequest(tx, userId, requestKey, "register", entry.id, result);
  return result;
}

async function refundEntry(tx, { entryId, userId, tournamentId, entryCh, deletionLease }, deps = {}) {
  const refundKey = `tournament-refund:${entryId}`;
  await postTournamentRefund({ tx, entryId, userId, tournamentId, entryCh, deletionLease }, deps.postTransaction);
  await tx.unsafe(
    "update public.poker_tournament_entries set state = 'REFUNDED', refund_tx_key = $2 where id = $1 and state = 'ACTIVE'",
    [entryId, refundKey]);
}

// Unregister a specific entry of the caller before the start. Idempotent per request key.
export async function unregisterFromTournament(tx, { userId, requestKey, entryId }, deps = {}) {
  validRequest(userId, requestKey);
  if (typeof entryId !== "string" || !UUID_RE.test(entryId)) throw tournamentError("invalid_request", 400);
  await lockRequestKey(tx, userId, requestKey);
  const replay = await storedRequest(tx, userId, requestKey, "unregister");
  if (replay) {
    if (replay.entryId !== entryId) throw tournamentError("request_key_reused", 400);
    return replay;
  }
  const [found] = await tx.unsafe(
    "select slot_at from public.poker_tournament_entries where id = $1 and user_id = $2 and not is_bot", [entryId, userId]);
  if (!found) throw tournamentError("entry_not_found", 404);
  await lockSlot(tx, found.slot_at);
  const [row] = await tx.unsafe(
    `select e.state as entry_state, t.id as tournament_id, t.state, t.slot_at, t.rules
       from public.poker_tournament_entries e join public.poker_tournaments t on t.id = e.tournament_id
      where e.id = $1 for update of t, e`, [entryId]);
  const now = await dbNow(tx);
  if (!row || row.entry_state !== "ACTIVE") throw tournamentError("entry_not_found", 404);
  if (row.state !== "REGISTERING" || now >= new Date(row.slot_at).getTime()) throw tournamentError("tournament_closed");
  const rules = storedRules(row.rules);
  await reserveSeats(tx, row.tournament_id, rules.seats);
  await refundEntry(tx, { entryId, userId, tournamentId: row.tournament_id, entryCh: rules.entryCh }, deps);
  const result = { ok: true, refunded: true, entryId };
  await storeRequest(tx, userId, requestKey, "unregister", entryId, result);
  return result;
}

// Scheduler transactions own the slot before taking account locks. Reserve the entire
// roster before any ledger write, even if a bot would be paid first. Never wait for a
// second wallet while a cash JOIN holds it and needs the first. On contention the
// transaction rolls back and the existing sweep retries the still-pending work.
async function reserveTournamentAccounts(tx, userIds, { creditHouse = false, funding = false } = {}) {
  const ids = [...new Set(userIds)].sort();
  if (!ids.length && !creditHouse) return;
  // Only human credits enter the ledger's lifecycle gate. Bot funding reads access
  // under the wallet locks and leaves policy -> GENESIS -> pool ordering to the SQL core.
  if (!funding && accountDeletionEnabled()) await lockAccountLifecycle(tx, ids, { nowait: true });
  const rows = await tx.unsafe(
    `select user_id from public.chips_accounts
      where (account_type = 'USER' and user_id = any($1::uuid[]))
         or (account_type = 'SYSTEM' and system_key = $2)
      order by user_id nulls last for update nowait`,
    [ids, creditHouse ? BOT_BANKROLL_KEY : null]);
  if (rows.filter(row => row.user_id).length !== ids.length) throw tournamentError("tournament_wallet_missing", 500);
}

// A release hold can refund several tables in one transaction. Reserve their
// wallets together, before the first refund, exactly as for a single cancellation.
async function refundPendingTables(tx, tournaments, reason, deps) {
  if (!tournaments.length) return { cancelled: 0, refunded: 0 };
  const rules = new Map(tournaments.map(t => [t.id, storedRules(t.rules)]));
  const entries = await tx.unsafe(
    `select id, tournament_id, user_id from public.poker_tournament_entries
      where tournament_id = any($1::uuid[]) and state = 'ACTIVE' and not is_bot for update`,
    [[...rules.keys()]]);
  if (entries.some(e => !e.user_id)) throw tournamentError("tournament_entry_owner_missing", 500);
  await reserveTournamentAccounts(tx, entries.map(e => e.user_id));
  for (const e of entries) {
    await refundEntry(tx, { entryId: e.id, userId: e.user_id, tournamentId: e.tournament_id,
      entryCh: rules.get(e.tournament_id).entryCh }, deps);
  }
  for (const t of tournaments) {
    const [escrow] = await tx.unsafe("select balance from public.chips_accounts where system_key = $1", [escrowKey(t.id)]);
    if (!escrow || escrow.balance === null || Number(escrow.balance) !== 0) throw tournamentError("tournament_escrow_not_empty", 500);
    await tx.unsafe(
      "update public.poker_tournaments set state = 'CANCELLED', cancel_reason = $2, finished_at = clock_timestamp() where id = $1",
      [t.id, String(reason || "cancelled").slice(0, 64)]);
  }
  return { cancelled: tournaments.length, refunded: entries.length };
}

// Refund pending tables. A release hold must preserve unopened calendar editions,
// even if a different event at the same instant is already accepting players.
export async function cancelSlot(tx, { slotAt, reason }, deps = {}) {
  await lockSlot(tx, slotAt);
  const tournaments = await tx.unsafe(
    `select id, rules from public.poker_tournaments
      where slot_at = $1::timestamptz and state in ('SCHEDULED', 'REGISTERING')
        and not ($2::boolean and state = 'SCHEDULED' and kind like 'CUP%')
      for update`,
    [slotAt instanceof Date || typeof slotAt === "string" ? slotAt : new Date(slotAt).toISOString(), reason === "maintenance"]);
  return refundPendingTables(tx, tournaments, reason, deps);
}

// Cancel one tournament that has not started (e.g. an empty parallel table), leaving its siblings untouched.
export async function cancelTournament(tx, { tournamentId, reason }, deps = {}) {
  const [t] = await tx.unsafe("select slot_at, kind from public.poker_tournaments where id = $1", [tournamentId]);
  if (!t) throw tournamentError("tournament_not_found", 404);
  await lockSlot(tx, t.slot_at);
  if (reason === "event_disabled") {
    const current = await readTournamentSettings(tx, { lock: true });
    // A missing settings row is not a stop request. A release hold uses cancelSlot instead.
    if (!current.cycles || current.registrationPaused || cycleEnabled(current, t.kind)) {
      return { cancelled: 0, refunded: 0 };
    }
  }
  const [row] = await tx.unsafe(
    "select id, state, rules from public.poker_tournaments where id = $1 for update", [tournamentId]);
  if (row.state !== "SCHEDULED" && row.state !== "REGISTERING") return { cancelled: 0, refunded: 0 };
  return refundPendingTables(tx, [row], reason, deps);
}

// Account deletion hook (called by the deletion worker before the account row goes away), decided under each slot
// lock: not started → refund, even after the scheduled time (start may still be pending); running or finishing →
// keep the participant and mark the entry so its prize goes to the house (Q13).
export async function handleTournamentAccountDeletion(tx, { userId, deletionLease }, deps = {}) {
  if (typeof userId !== "string" || !UUID_RE.test(userId)) throw tournamentError("invalid_request", 400);
  const slots = await tx.unsafe(
    `select distinct e.slot_at from public.poker_tournament_entries e join public.poker_tournaments t on t.id = e.tournament_id
      where e.user_id = $1 and e.state = 'ACTIVE' and t.state in ('SCHEDULED', 'REGISTERING', 'RUNNING', 'FINISHING')
      order by e.slot_at`, [userId]);
  let refunded = 0;
  let marked = 0;
  // Use the same slot -> account -> request lock order as registration and refunds.
  for (const slot of slots) await lockSlot(tx, slot.slot_at);
  if (deletionLease) {
    await lockAccountLifecycle(tx, [userId]);
    const request = await assertDeletionLease(tx, { ...deletionLease, phase: "poker" });
    if (request.old_user_id !== userId) throw tournamentError("deletion_lease_lost");
  }
  for (const slot of slots) {
    const rows = await tx.unsafe(
      `select e.id, e.tournament_id, t.state, t.rules from public.poker_tournament_entries e
         join public.poker_tournaments t on t.id = e.tournament_id
        where e.user_id = $1 and e.slot_at = $2 and e.state = 'ACTIVE' for update of e, t`, [userId, slot.slot_at]);
    for (const r of rows) {
      if (r.state === "SCHEDULED" || r.state === "REGISTERING") {
        const rules = storedRules(r.rules);
        await reserveSeats(tx, r.tournament_id, rules.seats);
        await refundEntry(tx, { entryId: r.id, userId, tournamentId: r.tournament_id, entryCh: rules.entryCh, deletionLease }, deps);
        refunded += 1;
      } else if (r.state === "RUNNING" || r.state === "FINISHING") {
        await tx.unsafe("update public.poker_tournament_entries set account_deleted = true where id = $1", [r.id]);
        marked += 1;
      }
    }
  }
  return { refunded, marked };
}

// Pays a FINISHING tournament from its immutable result and marks it FINISHED. Idempotent; the escrow must end at 0.
export async function payoutTournament(tx, { tournamentId }, deps = {}) {
  const [t] = await tx.unsafe(
    "select id, slot_at, state, rules, result from public.poker_tournaments where id = $1", [tournamentId]);
  if (!t) throw tournamentError("tournament_not_found", 404);
  const locked = await lockedTournament(tx, tournamentId, t.slot_at);
  if (locked.state === "FINISHED") return { ok: true, alreadyPaid: true };
  if (locked.state !== "FINISHING" || !Array.isArray(locked.result?.standings)) throw tournamentError("tournament_not_finishing");
  const rules = storedRules(locked.rules);
  const entries = await activeEntries(tx, tournamentId);
  // Every entry must have a real seat (1–9); places already persisted at elimination are binding.
  if (entries.some((e) => !Number.isSafeInteger(Number(e.seat_no)) || e.seat_no === null || Number(e.seat_no) < 1 || Number(e.seat_no) > 9)) {
    throw tournamentError("tournament_result_mismatch", 500);
  }
  const byParticipant = new Map(entries.map((e) => [e.participant_id, e]));
  const standings = locked.result.standings;
  // The result must cover exactly the active entries, use their real seats, and form contiguous place ranges.
  if (standings.length !== entries.length || standings.some((x) => !byParticipant.has(x?.participantId))
    || new Set(standings.map((x) => x.participantId)).size !== standings.length
    || standings.some((x) => Number(byParticipant.get(x.participantId).seat_no) !== x.seatNo)
    || standings.some((x) => {
      const stored = byParticipant.get(x.participantId);
      return stored.place !== null && (Number(stored.place) !== x.place || Number(stored.shared_places) !== x.sharedPlaces);
    })) {
    throw tournamentError("tournament_result_mismatch", 500);
  }
  const ranges = [...new Map(standings.map((x) => [`${x.place}:${x.sharedPlaces}`, x])).values()].sort((a, b) => a.place - b.place);
  let expectedPlace = 1;
  for (const r of ranges) {
    if (r.place !== expectedPlace || standings.filter((x) => x.place === r.place).length !== r.sharedPlaces) {
      throw tournamentError("tournament_result_mismatch", 500);
    }
    expectedPlace += r.sharedPlaces;
  }
  if (expectedPlace !== entries.length + 1) throw tournamentError("tournament_result_mismatch", 500);
  await verifyBoundary(tx, { t: locked, entries, snapshot: await readTournamentState(tx, locked.table_id) });
  const allocation = allocatePrizes(rules, standings);
  const recipient = e => e.is_bot || e.account_deleted ? null : e.user_id;
  const winners = allocation.filter(a => a.prizeCh > 0).map(a => recipient(byParticipant.get(a.participantId)));
  await reserveTournamentAccounts(tx, winners.filter(Boolean), { creditHouse: winners.some(id => !id) });
  for (const a of allocation) {
    const e = byParticipant.get(a.participantId);
    if (!e) throw tournamentError("tournament_result_mismatch", 500);
    const shared = standings.find((x) => x.participantId === a.participantId).sharedPlaces;
    await tx.unsafe("update public.poker_tournament_entries set place = $2, shared_places = $3, prize_ch = $4 where id = $1",
      [e.id, a.place, shared, a.prizeCh]);
    if (a.prizeCh <= 0) continue;
    const prizeKey = `tournament-prize:${tournamentId}:${a.participantId}`;
    const toHouse = !recipient(e);
    await (deps.postTransaction || postTransaction)({
      userId: toHouse ? null : e.user_id, txType: "TOURNAMENT_PRIZE", idempotencyKey: prizeKey, reference: prizeKey,
      description: "Sit & Go prize", metadata: { tournamentId, entryId: e.id, place: a.place },
      entries: [
        { accountType: "ESCROW", systemKey: escrowKey(tournamentId), amount: -a.prizeCh, metadata: { entry_role: "tournament_pool" } },
        toHouse
          ? { accountType: "SYSTEM", systemKey: BOT_BANKROLL_KEY, amount: a.prizeCh, metadata: { entry_role: "tournament_prize_house" } }
          : { accountType: "USER", userId: e.user_id, amount: a.prizeCh, metadata: { entry_role: "tournament_prize" } },
      ],
      createdBy: null, tx,
    });
    await tx.unsafe("update public.poker_tournament_entries set prize_tx_key = $2 where id = $1", [e.id, prizeKey]);
  }
  const [escrow] = await tx.unsafe("select balance from public.chips_accounts where system_key = $1", [escrowKey(tournamentId)]);
  if (!escrow || escrow.balance === null || Number(escrow.balance) !== 0) throw tournamentError("tournament_escrow_not_empty", 500);
  await tx.unsafe(
    "update public.poker_tournaments set state = 'FINISHED', finished_at = clock_timestamp() where id = $1 and state = 'FINISHING'",
    [tournamentId]);
  return { ok: true, paid: allocation.filter((a) => a.prizeCh > 0).length };
}

// Summary for the lobby card and the Arcade Hub (contract in specs/797-sit-and-go/plan.md).
// Public part: no personal data. `me` only for a verified caller.
export async function readTournamentSummary(tx, { userId = null, waiting = false } = {}) {
  const settings = await readTournamentSettings(tx);
  const [nowRow] = await tx.unsafe("select clock_timestamp() as now");
  const nowMs = new Date(nowRow.now).getTime();
  const events = [];
  if (settings.enabled) {
    const slots = await tx.unsafe(
      `select distinct on (t.kind) t.kind, slot_at, min(registration_opens_at) as opens,
              bool_or(state = 'REGISTERING') as registering,
              (array_agg(rules order by table_index))[1] as rules,
              count(*)::int as tables,
              (select count(*)::int from public.poker_tournaments p
                where p.kind=t.kind and p.slot_at=t.slot_at) as created_tables,
              (select count(*) from public.poker_tournament_entries e
                join public.poker_tournaments p on p.id=e.tournament_id
                where e.kind=t.kind and e.slot_at=t.slot_at and e.state='ACTIVE' and not e.is_bot
                  and p.state in ('SCHEDULED','REGISTERING'))::int as registered_total
         from public.poker_tournaments t
        where state in ('SCHEDULED', 'REGISTERING') group by t.kind, slot_at order by t.kind, slot_at asc`);
    slots.sort((a, b) => Number(b.kind === TOURNAMENT_KIND_SIT_AND_GO) - Number(a.kind === TOURNAMENT_KIND_SIT_AND_GO));
    for (const slot of slots) {
      const rules = storedRules(slot.rules);
      const slotMs = new Date(slot.slot_at).getTime();
      const opensMs = new Date(slot.opens).getTime();
      const remaining = slot.kind === TOURNAMENT_KIND_SIT_AND_GO ? null :
        Math.max(0, (slot.tables + Math.max(0, MAX_EVENT_TABLES - slot.created_tables)) * rules.seats - slot.registered_total);
      events.push({
        remaining,
        kind: slot.kind,
        ...(rules.series ? { series: rules.series } : {}),
        slotAt: iso(slot.slot_at),
        registrationOpensAt: iso(slot.opens),
        registrationOpen: remaining !== 0 && cycleEnabled(settings, slot.kind) && slot.registering === true && !settings.registrationPaused && nowMs >= opensMs && nowMs < slotMs,
        paused: settings.registrationPaused || !cycleEnabled(settings, slot.kind),
        entryCh: rules.entryCh,
        seatsPerTable: rules.seats,
        prizePoolPerTableCh: rules.entryCh * rules.seats,
        prizes: prizesByPlace(rules),
        registeredTotal: slot.registered_total,
        tables: slot.tables,
        levelSeconds: rules.levelSeconds,
        startingStack: rules.startingStack,
      });
    }
  }
  const next = events.find(event => event.kind === TOURNAMENT_KIND_SIT_AND_GO) || null;
  const out = { enabled: settings.enabled, serverTime: iso(nowRow.now), next, events };
  if (userId && UUID_RE.test(userId)) {
    const [reg] = await tx.unsafe(
      `select e.id, e.kind, e.slot_at, e.tournament_id, t.rules from public.poker_tournament_entries e join public.poker_tournaments t on t.id = e.tournament_id
        where e.user_id = $1 and e.state = 'ACTIVE' and t.state in ('SCHEDULED', 'REGISTERING') order by e.slot_at limit 1`, [userId]);
    const [active] = await tx.unsafe(
      `select t.id, t.kind, t.rules, t.table_id, t.state from public.poker_tournament_entries e join public.poker_tournaments t on t.id = e.tournament_id
        where e.user_id = $1 and e.state = 'ACTIVE' and e.place is null and t.state in ('RUNNING', 'FINISHING') limit 1`, [userId]);
    // The caller's most recent result (last 24 h), so a result screen can be rebuilt after a reconnect.
    const [last] = await tx.unsafe(
      `select t.id, t.kind, t.state, t.finished_at, t.rules, e.place, e.shared_places, e.prize_ch
         from public.poker_tournament_entries e join public.poker_tournaments t on t.id = e.tournament_id
        where e.user_id = $1 and e.state = 'ACTIVE' and e.place is not null
          and coalesce(t.finished_at, t.started_at, t.created_at) > clock_timestamp() - interval '24 hours'
        order by t.slot_at desc, t.table_index desc limit 1`, [userId]);
    const [wallet] = await tx.unsafe("select balance from public.chips_accounts where user_id = $1 and account_type = 'USER'", [userId]);
    // A Classic-only client matches next by timestamp alone, then uses entryId
    // to withdraw. Never pair that offer with another event's reservation.
    const registration = reg ? { kind: reg.kind, slotAt: iso(reg.slot_at), entryId: reg.id } : null;
    const classic = registration?.kind === TOURNAMENT_KIND_SIT_AND_GO ? registration : null;
    out.me = {
      balanceCh: wallet ? Number(wallet.balance) : null,
      registration,
      registeredKind: classic?.kind || null,
      registeredSlotAt: classic?.slotAt || null,
      entryId: classic?.entryId || null,
      activeTournament: active ? { kind: active.kind, series: storedRules(active.rules).series, entryCh: storedRules(active.rules).entryCh, id: active.id, tableId: active.table_id, state: active.state } : null,
      lastResult: last ? {
        tournamentId: last.id, kind: last.kind, series: storedRules(last.rules).series, place: Number(last.place), sharedPlaces: Number(last.shared_places || 1),
        entryCh: storedRules(last.rules).entryCh, prizeCh: last.prize_ch === null ? null : Number(last.prize_ch), settled: last.state === "FINISHED", finishedAt: iso(last.finished_at),
      } : null,
    };
    for (const event of events) {
      if (event.series?.qualifyingDays) {
        out.me.eligibility ||= {};
        out.me.eligibility[event.kind] = {
          slotAt: event.slotAt,
          eligible: await qualified(tx, userId, event.registrationOpensAt, event.series.qualifyingDays),
        };
      }
    }
    // The private waiting-room GET derives the table from the caller's entry.
    // Expose catalog artwork only, never account IDs, handles or photo keys.
    if (waiting && reg && !active) {
      const rules = storedRules(reg.rules);
      const rows = await tx.unsafe(
        `select e.seat_no, e.id = $2 as mine, p.avatar_variant
         from public.poker_tournament_entries e
         left join public.user_profiles p on p.user_id = e.user_id and p.public_profile_blocked = false
         where e.tournament_id = $1 and e.state = 'ACTIVE' and not e.is_bot
         order by e.created_at, e.id`, [reg.tournament_id, reg.id]);
      if (rows.some(row => row.mine)) {
        const players = assignSeats(rows, rules.seats).map(row => ({
          seatNo: row.seat_no, mine: row.mine, avatar: projectPublicAvatar({ avatarVariant: row.avatar_variant }),
        }));
        out.me.waiting = { series: rules.series, tournamentId: reg.tournament_id, seats: rules.seats, startingStack: rules.startingStack, players };
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// #797 PR A2: runtime operations used by the WS server. Each runs in the caller's transaction.
// ---------------------------------------------------------------------------------------------------------------

const BOT_PROFILES_FALLBACK = "NORMAL";

function initialTableState(tableId) {
  return {
    tableId, phase: "INIT", seats: [], stacks: {}, pot: 0, community: [], communityDealt: 0, dealerSeatNo: 0,
    turnUserId: null, handId: "", handSeed: "", toCallByUserId: {}, betThisRoundByUserId: {}, actedThisRoundByUserId: {},
    foldedByUserId: {}, contributionsByUserId: {}, lastAggressorUserId: null, lastActionRequestIdByUserId: {},
    showdown: null, sidePots: null, turnNo: 0,
  };
}

// Include future entries in stopped cycles without fetching every open Classic table on every sweep.
export async function listTournamentWork(tx) {
  const settings = await readSweepSettings(tx);
  const checkStops = !!settings.cycles && !settings.registrationPaused;
  const enabledKinds = [TOURNAMENT_KIND_SIT_AND_GO, "SPECIAL", ...(settings.cycles?.event_calendar ?? []).map(s => s.kind)]
    .filter(kind => cycleEnabled(settings, kind));
  const rows = await tx.unsafe(
    `select id, kind, slot_at, state, table_id, table_closed_at,
            (state = 'REGISTERING' and slot_at <= clock_timestamp()) as start_due,
            (state in ('SCHEDULED', 'REGISTERING')
              and slot_at + make_interval(secs => (select start_grace_seconds from private.tournament_settings where singleton)) < clock_timestamp()) as overdue
       from public.poker_tournaments
      where (
        (state in ('SCHEDULED', 'REGISTERING') and
          (slot_at <= clock_timestamp() or ($1::boolean and kind <> all($2::text[]))))
        or state in ('RUNNING', 'FINISHING')
        or (state in ('FINISHED', 'CANCELLED') and table_id is not null and table_closed_at is null))
      order by slot_at, table_index`, [checkStops, enabledKinds]);
  // A refund failure must roll back only that table, never publication of other cycles.
  return rows.flatMap(row => {
    if (!["REGISTERING", "SCHEDULED"].includes(row.state)) return [row];
    if (checkStops && !cycleEnabled(settings, row.kind)) {
      return [{ ...row, withdrawn: true }];
    }
    return row.start_due || row.overdue ? [row] : [];
  });
}

// Older registrations may not yet have a seat. Assign those in registration
// order after honoring all reservations, both for the preview and the deal.
// The caller holds the slot lock. Persist legacy seats before the roster changes,
// including removals, so waiting players keep the same seats through the deal.
async function reserveSeats(tx, tournamentId, capacity, adding = false) {
  const occupants = await tx.unsafe(
    "select id, seat_no from public.poker_tournament_entries where tournament_id = $1 and state = 'ACTIVE' order by created_at, id for update",
    [tournamentId]);
  const assigned = assignSeats(adding ? [...occupants, {}] : occupants, capacity);
  for (const [index, row] of occupants.entries()) {
    if (row.seat_no == null) await tx.unsafe("update public.poker_tournament_entries set seat_no = $2 where id = $1", [row.id, assigned[index].seat_no]);
  }
  return assigned;
}

function assignSeats(rows, capacity) {
  const available = new Set(Array.from({ length: capacity }, (_, i) => i + 1));
  for (const row of rows) {
    if (row.seat_no != null && !available.delete(row.seat_no)) throw tournamentError("tournament_invalid_seat", 500);
  }
  return rows.map(row => {
    if (row.seat_no != null) return row;
    const seat = available.values().next().value;
    if (!seat) throw tournamentError("tournament_overbooked", 500);
    available.delete(seat);
    return { ...row, seat_no: seat };
  });
}

async function entrantsCanPlayWithBots(tx, userIds) {
  const access = await readPokerAccessSnapshots(tx, { userIds });
  return userIds.every(id => {
    const snapshot = access.get(id);
    return snapshot?.schemaBacked && ["NORMAL", "SLOW"].includes(snapshot.effectiveClass);
  });
}

// Cash terminal close can hold this bankroll while paying an entrant. Never hold a
// wallet while reserving GENESIS or the pool. The refill is provisional
// until we own the wallets and have checked a fresh access snapshot.
async function checkBotFunding(tx, people, botEntries, entryCh) {
  const requiredDebitCh = botEntries.length * entryCh;
  const userIds = people.map(person => person.user_id);
  const restricted = { status: "access_restricted", requiredDebitCh, covered: false };
  if (!await entrantsCanPlayWithBots(tx, userIds)) return restricted;
  let status;
  try {
    const result = await attemptDemandRefill({
      tx, buyIn: 500, poolClass: "NORMAL", requiredDebitCh, nowait: true,
      fundingDemandId: botEntries.map(bot => bot.key).join("|"),
    });
    status = result.status;
  } catch (error) {
    if (error?.code === "55P03" || error?.code === "40P01") throw error;
    // The refill savepoint was rolled back. Existing funds can still pay for the seats.
    status = error?.code || "refill_error";
  }
  const [bank] = await tx.unsafe(
    "select balance from public.chips_accounts where system_key = $1 and account_type = 'SYSTEM' and status = 'active' for update nowait",
    [BOT_BANKROLL_KEY]);
  const covered = Number(bank?.balance) >= requiredDebitCh;
  if (!covered) return { status, requiredDebitCh, covered };
  await reserveTournamentAccounts(tx, userIds, { funding: true });
  if (!await entrantsCanPlayWithBots(tx, userIds)) return restricted;
  return { status, requiredDebitCh, covered };
}

// Starts one tournament as a single transaction: bot entries funded from the bot bankroll, seats and start stacks
// written, the TOURNAMENT table and its state created, state RUNNING. Without any active
// person it is cancelled instead. Returns { started, tableId, ... }. Any error rolls the whole start back.
export async function startTournament(tx, { tournamentId, makeBotUserId, botProfile = () => BOT_PROFILES_FALLBACK, applySeatsAndStacksToState, holdActive = () => false }, deps = {}) {
  const [t] = await tx.unsafe("select slot_at from public.poker_tournaments where id = $1", [tournamentId]);
  if (!t) throw tournamentError("tournament_not_found", 404);
  await lockSlot(tx, t.slot_at);
  const runtime = await readTournamentSettings(tx, { lock: true });
  const [row] = await tx.unsafe(
    "select id, state, slot_at, rules, kind from public.poker_tournaments where id = $1 for update", [tournamentId]);
  const now = await dbNow(tx);
  if (row.state !== "REGISTERING" || now < new Date(row.slot_at).getTime()) return { started: false, reason: "not_due" };
  // The caller's release hold is checked again after the locks (it may have turned on while this waited).
  if (runtime.registrationPaused || holdActive() === true) return { started: false, reason: "on_hold" };
  if (!cycleEnabled(runtime, row.kind)) {
    await cancelTournament(tx, { tournamentId, reason: "cycle_disabled" }, deps);
    return { started: false, reason: "cycle_disabled" };
  }
  // Too late (start grace passed while waiting): cancel with refunds instead of starting.
  if (now > new Date(row.slot_at).getTime() + runtime.startGraceSeconds * 1000) {
    await cancelTournament(tx, { tournamentId, reason: "missed_start" }, deps);
    return { started: false, reason: "missed_start" };
  }
  const rules = storedRules(row.rules);
  const people = assignSeats(await tx.unsafe(
    `select id, user_id, seat_no from public.poker_tournament_entries
      where tournament_id = $1 and state = 'ACTIVE' and not is_bot order by created_at, id for update`, [tournamentId]), rules.seats);
  if (!people.length) {
    await cancelTournament(tx, { tournamentId, reason: "no_players" }, deps);
    return { started: false, reason: "no_players" };
  }
  if (people.some((p) => !p.user_id)) throw tournamentError("tournament_entry_owner_missing", 500);
  if (people.length > rules.seats) throw tournamentError("tournament_overbooked", 500);
  const reserved = new Set(people.map(person => person.seat_no));
  const botEntries = [];
  for (let seatNo = 1; seatNo <= rules.seats; seatNo += 1) {
    if (!reserved.has(seatNo)) botEntries.push({ seatNo, key: `tournament-entry:${tournamentId}:bot:${seatNo}` });
  }
  let funding = null;
  if (botEntries.length) {
    // Keep slot/roster locks, but release all access, GENESIS and pool locks before
    // a refund can ask for a lifecycle lock or wallet held by a concurrent JOIN.
    await tx.unsafe("savepoint tournament_bot_funding");
    funding = await checkBotFunding(tx, people, botEntries, rules.entryCh);
    if (!funding.covered) await tx.unsafe("rollback to savepoint tournament_bot_funding");
    await tx.unsafe("release savepoint tournament_bot_funding");
    if (!funding.covered) {
      const reason = funding.status === "access_restricted" ? "access_restricted" : "insufficient_bankroll";
      await cancelTournament(tx, { tournamentId, reason }, deps);
      return { started: false, reason, funding };
    }
  }
  const level = rules.levels[0];
  const [table] = await tx.unsafe(
    `insert into public.poker_tables (stakes, buy_in, max_players, status, created_by, updated_at, last_activity_at, lifecycle_kind, is_single_player)
     values ($1::text::jsonb, $2, $3, 'OPEN', null, now(), now(), 'TOURNAMENT', false) returning id`,
    [JSON.stringify({ sb: level.sb, bb: level.bb }), rules.startingStack, rules.seats]);
  const tableId = table.id;
  // An empty cash escrow keeps the table compatible with the account-deletion and restart checks (they expect one).
  // It stays at 0: cash buy-in/cash-out are refused for TOURNAMENT tables in both ledgers.
  await tx.unsafe(
    "insert into public.chips_accounts (account_type, system_key, status) values ('ESCROW', $1, 'active') on conflict (system_key) do nothing",
    [`POKER_TABLE:${tableId}`]);
  const seatEntries = [];
  for (let i = 0; i < people.length; i += 1) {
    const seatNo = people[i].seat_no;
    await tx.unsafe(
      `insert into public.poker_seats (table_id, user_id, seat_no, status, is_bot, bot_profile, leave_after_hand, stack, last_seen_at, joined_at)
       values ($1, $2, $3, 'ACTIVE', false, null, false, $4, now(), now())`, [tableId, people[i].user_id, seatNo, rules.startingStack]);
    await tx.unsafe("update public.poker_tournament_entries set seat_no = $2, start_stack = $3 where id = $1",
      [people[i].id, seatNo, rules.startingStack]);
    seatEntries.push({ userId: people[i].user_id, seatNo, status: "ACTIVE", isBot: false, botProfile: null, leaveAfterHand: false, stack: rules.startingStack });
  }
  for (const { seatNo, key } of botEntries) {
    const botUserId = makeBotUserId(tableId, seatNo);
    const profile = botProfile(seatNo);
    await tx.unsafe(
      `insert into public.poker_seats (table_id, user_id, seat_no, status, is_bot, bot_profile, leave_after_hand, stack, last_seen_at, joined_at)
       values ($1, $2, $3, 'ACTIVE', true, $4, false, $5, now(), now())`, [tableId, botUserId, seatNo, profile, rules.startingStack]);
    const [entry] = await tx.unsafe(
      `insert into public.poker_tournament_entries (tournament_id, kind, slot_at, bot_id, is_bot, entry_tx_key, seat_no, start_stack)
       select id, kind, slot_at, $2, true, $3, $4, $5 from public.poker_tournaments where id = $1 returning id`,
      [tournamentId, botUserId, key, seatNo, rules.startingStack]);
    await (deps.postTransaction || postTransaction)({
      userId: null, txType: "TOURNAMENT_ENTRY", idempotencyKey: key, reference: key, description: "Sit & Go bot entry",
      metadata: { tournamentId, entryId: entry.id, botUserId, seatNo },
      entries: [
        { accountType: "SYSTEM", systemKey: BOT_BANKROLL_KEY, amount: -rules.entryCh, metadata: { entry_role: "tournament_bot_entry" } },
        { accountType: "ESCROW", systemKey: escrowKey(tournamentId), amount: rules.entryCh, metadata: { entry_role: "tournament_pool" } },
      ],
      createdBy: null, tx,
    });
    seatEntries.push({ userId: botUserId, seatNo, status: "ACTIVE", isBot: true, botProfile: profile, leaveAfterHand: false, stack: rules.startingStack });
  }
  seatEntries.sort((a, b) => a.seatNo - b.seatNo);
  const state = applySeatsAndStacksToState(initialTableState(tableId), {
    tableId, seatEntries, stackEntries: seatEntries.map((s) => [s.userId, s.stack]),
  });
  await tx.unsafe("insert into public.poker_state (table_id, version, state) values ($1, 0, $2::jsonb)", [tableId, state]);
  const [escrow] = await tx.unsafe("select balance from public.chips_accounts where system_key = $1", [escrowKey(tournamentId)]);
  if (!escrow || Number(escrow.balance) !== rules.entryCh * rules.seats) throw tournamentError("tournament_pool_mismatch", 500);
  await tx.unsafe(
    "update public.poker_tournaments set state = 'RUNNING', table_id = $2, started_at = clock_timestamp() where id = $1 and state = 'REGISTERING'",
    [tournamentId, tableId]);
  return { started: true, tableId, people: people.map((p) => p.user_id), seats: rules.seats, funding };
}

// The writer read RUNNING and locked the entries under the slot lock in this
// same transaction. Only new settlements reach here. Replays are read-only.
export async function recordTournamentSettledHand(tx, { tableId, auditMeta, tournamentWrite, decision }) {
  const { t, entries } = tournamentWrite;
  requireEvidence(t.state === "RUNNING" && t.table_id === tableId && auditMeta.handId);
  const { eliminated, remaining, stillIn, humansLeft, finished } = decision;
  const events = [];
  let placesWritten = 0;
  if (eliminated.length) {
    placesWritten = await writePlaces(tx, t.id, eliminated, auditMeta.handId);
    events.push({ kind: "eliminated", participants: eliminated.map((p) => {
      const e = entries.find((x) => x.participant_id === p.participantId);
      return { userId: e.is_bot ? null : e.user_id, seatNo: e.seat_no, place: p.place, sharedPlaces: p.sharedPlaces };
    }) });
  }
  if (finished) placesWritten += await finishWithRemaining(tx, t.id, remaining);
  return { tournamentId: t.id, events, stillIn, humansLeft, finished, placesWritten };
}

async function writePlaces(tx, tournamentId, places, handId) {
  for (const p of places) {
    const rows = await tx.unsafe(
      `update public.poker_tournament_entries set place=$2, shared_places=$3, eliminated_hand_id=$4
        where participant_id=$1 and tournament_id=$5 and state='ACTIVE' and place is null and eliminated_hand_id is null
        returning participant_id`, [p.participantId, p.place, p.sharedPlaces, handId, tournamentId]);
    requireEvidence(rows.length === 1);
  }
  return places.length;
}

async function finishWithRemaining(tx, tournamentId, remaining) {
  const written = await writePlaces(tx, tournamentId, remaining, null);
  const all = await tx.unsafe(
    `select participant_id::text as participant_id, seat_no, place, shared_places from public.poker_tournament_entries
      where tournament_id=$1 and state='ACTIVE'`, [tournamentId]);
  requireEvidence(all.every(e => e.place && e.shared_places));
  const standings = all.map(e => ({
    participantId: e.participant_id, seatNo: e.seat_no, place: e.place, sharedPlaces: e.shared_places
  }));
  const rows = await tx.unsafe(
    `update public.poker_tournaments set state='FINISHING', result=$2::text::jsonb
      where id=$1 and state='RUNNING' and result is null returning id`,
    [tournamentId, JSON.stringify({ standings })]);
  requireEvidence(rows.length === 1);
  return written;
}

// The runtime's stacks and version are preconditions, never a source of standings.
export async function finishTournamentByChips(tx, { tournamentId, stacksByPlayerId, expectedVersion }) {
  const [t] = await tx.unsafe("select slot_at from public.poker_tournaments where id = $1", [tournamentId]);
  if (!t) throw tournamentError("tournament_not_found", 404);
  const row = await lockedTournament(tx, tournamentId, t.slot_at);
  if (row.state !== "RUNNING") return { finished: false, reason: row.state };
  const snapshot = await readTournamentState(tx, row.table_id);
  if (!isDeepStrictEqual(snapshot.state.stacks, stacksByPlayerId)) throw tournamentError("tournament_stacks_incomplete", 500);
  requireEvidence(Number(snapshot.version) === expectedVersion && limitReached(row));
  const entries = await activeEntries(tx, tournamentId);
  const decision = await verifyBoundary(tx, { t: row, entries, snapshot });
  await finishWithRemaining(tx, tournamentId, decision.remaining);
  return { finished: true };
}

// Closes the table of a finished or cancelled tournament: tournament chips are cleared from the table state and seats
// (the result lives in the tournament rows), so the closed table matches what account deletion and audits expect of a
// closed table (HAND_DONE, no hand id, no chips, inactive seats, empty escrow).
export async function markTournamentTableClosed(tx, { tournamentId, tableId: expectedTableId }) {
  // Match the state writer's table -> state ordering. The unlocked lookup is
  // only a hint. Recheck ownership under the tournament lock before any write.
  const [table] = await tx.unsafe(
    `select id, status from public.poker_tables where lifecycle_kind = 'TOURNAMENT'
       and id = (select table_id from public.poker_tournaments where id = $1) for update`, [tournamentId]);
  requireEvidence(table && (expectedTableId === undefined || table.id === expectedTableId));
  const tableId = table.id;
  const [row] = await tx.unsafe("select state from public.poker_state where table_id = $1 for update", [tableId]);
  // INIT carries tableId. Hands produced by the engine carry roomId.
  requireEvidence((row?.state?.tableId ?? row?.state?.roomId) === tableId &&
    (row.state.roomId === undefined || row.state.roomId === tableId));
  const owners = await tx.unsafe(
    "select id, state, table_closed_at from public.poker_tournaments where table_id = $1 limit 2 for update", [tableId]);
  const [t] = owners;
  requireEvidence(owners.length === 1 && t.id === tournamentId && ["FINISHED", "CANCELLED"].includes(t.state));
  const [escrow] = await tx.unsafe(
    "select 1 from public.chips_accounts where system_key = $1 and account_type = 'ESCROW' and balance = 0",
    [`POKER_TABLE:${tableId}`]);
  requireEvidence(escrow);

  const terminal = { phase: "HAND_DONE", handId: "", stacks: {}, pot: 0, potTotal: 0, contributionsByUserId: {}, turnUserId: null };
  if (t.table_closed_at) {
    requireEvidence(table.status === "CLOSED" && Object.entries(terminal).every(([key, value]) => isDeepStrictEqual(row.state[key], value)));
  } else {
    requireEvidence(table.status === "OPEN");
    const updated = await tx.unsafe(
      "update public.poker_state set state = $2::jsonb, version = version + 1, updated_at = now() where table_id = $1 returning 1",
      [tableId, { ...row.state, ...terminal }]);
    requireEvidence(updated.length === 1);
    await tx.unsafe("update public.poker_seats set status = 'INACTIVE', stack = 0, leave_after_hand = false where table_id = $1", [tableId]);
    const closed = await tx.unsafe("update public.poker_tables set status = 'CLOSED', updated_at = now() where id = $1 returning 1", [tableId]);
    requireEvidence(closed.length === 1);
    const marked = await tx.unsafe(
      "update public.poker_tournaments set table_closed_at = clock_timestamp() where id = $1 and table_closed_at is null returning 1",
      [tournamentId]);
    requireEvidence(marked.length === 1);
  }
  const [pending] = await tx.unsafe(
    `select 1 from public.poker_seats where table_id = $1 and
      (status is distinct from 'INACTIVE' or stack is distinct from 0 or leave_after_hand) limit 1`, [tableId]);
  requireEvidence(!pending);
  return { closed: true, tableId };
}

export async function setTournamentRegistrationPaused(tx, { paused, reason = null }) {
  await tx.unsafe(
    "update private.tournament_runtime set registration_paused = $1, paused_reason = $2, updated_at = clock_timestamp() where singleton",
    [paused === true, paused ? String(reason || "release").slice(0, 64) : null]);
}

export async function countUnsettledTournaments(tx) {
  const [row] = await tx.unsafe(
    `select count(*)::int as n from public.poker_tournaments
      where state in ('RUNNING', 'FINISHING') or (state in ('FINISHED', 'CANCELLED') and table_id is not null and table_closed_at is null)`);
  return row.n;
}

// Tournament info for the table snapshot (per table, server-side; personal fields are added per recipient).
export async function readTournamentTableInfo(tx, { tableId }) {
  const [t] = await tx.unsafe(
    "select id, state, rules, started_at from public.poker_tournaments where table_id = $1", [tableId]);
  if (!t) return null;
  const entries = await tx.unsafe(
    `select user_id, bot_id, is_bot, seat_no, place, shared_places, prize_ch, eliminated_hand_id from public.poker_tournament_entries
      where tournament_id = $1 and state = 'ACTIVE'`, [t.id]);
  return { tournamentId: t.id, state: t.state, rules: storedRules(t.rules), startedAt: t.started_at ? iso(t.started_at) : null, entries };
}
