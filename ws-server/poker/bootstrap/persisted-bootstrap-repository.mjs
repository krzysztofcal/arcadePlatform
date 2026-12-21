import { adaptPersistedBootstrap } from "./persisted-bootstrap-adapter.mjs";
import { hasPokerPoolSchema } from "../../../shared/poker-domain/bot-access.mjs";
import { normalizeTournamentRules } from "../../../shared/poker-domain/tournament.mjs";
import { activeEntries, lockSlot, requireEvidence, verifyBoundary } from "../../../shared/poker-domain/tournament-settlement.mjs";
import { tournamentTableInfo } from "../runtime/tournament-registry.mjs";

// A raw repository read remains possible for diagnosis. Only the WS loader
// can promote a saved tournament into playable state. Keep the same lock
// order as settlement, and yield rather than wait behind payout or closure.
async function verifyTournamentRestore(tx, { tableRow, stateRow, seatRows }) {
  const rows = await tx.unsafe(
    `select id, state, table_id, rules, result, started_at, slot_at, clock_timestamp() as db_now
       from public.poker_tournaments where table_id=$1 and table_closed_at is null
       limit 2 for share nowait`, [tableRow.id]);
  requireEvidence(rows.length === 1 && stateRow?.state);
  const t = rows[0];
  await lockSlot(tx, t.slot_at, { tryOnly: true });
  const entries = await activeEntries(tx, t.id);
  const { state } = stateRow;
  const rules = normalizeTournamentRules(t.rules);
  const seats = seatRows.filter(row => row.status === "ACTIVE");
  const owner = entry => entry.is_bot ? entry.bot_id : entry.user_id;
  // Unlike cash, the tournament never replaces a seated player. Check the
  // persisted identities before the cash adapter can reconcile a bot alias.
  requireEvidence(entries.length === rules.seats && seats.length === entries.length &&
    entries.every(e => seats.some(s => s.seat_no === e.seat_no && s.user_id === owner(e) && s.is_bot === e.is_bot)) &&
    Array.isArray(state.seats) && state.seats.every(s =>
      entries.some(e => e.seat_no === s.seatNo && owner(e) === s.userId)));
  if (state.phase === "INIT" || state.phase === "SETTLED") {
    await verifyBoundary(tx, { t, entries, snapshot: stateRow });
  } else {
    const alive = entries.filter(e => !e.eliminated_hand_id);
    requireEvidence(Number(stateRow.version) > 0 && t.state === "RUNNING" && !t.result && !state.handSettlement &&
      ["PREFLOP", "FLOP", "TURN", "RIVER"].includes(state.phase) && state.handId &&
      alive.length >= 2 && state.handSeats?.length === alive.length &&
      alive.every(e => e.place === null && state.handSeats.some(s =>
        s.seatNo === e.seat_no && s.userId === owner(e))));
    // The table's initial stakes can differ from this hand's blind level.
    // Time spent offline must not advance the bets already posted.
    const firstDecision = state.phase === "PREFLOP" && alive.length === 2 &&
      !Object.values(state.actedThisRoundByUserId ?? {}).some(Boolean);
    const dealer = state.handSeats.find(s => s.seatNo === state.dealerSeatNo)?.userId;
    requireEvidence(rules.levels.some(level => level.bb === state.bigBlind && (!firstDecision ||
      state.contributionsByUserId?.[dealer] === Math.min(level.sb, state.handStartStacksByUserId?.[dealer]))));
    let total = 0, pot = 0;
    for (const entry of alive) {
      const id = owner(entry);
      const stack = state.stacks?.[id], paid = state.contributionsByUserId?.[id];
      requireEvidence(Number.isSafeInteger(stack) && stack >= 0 && Number.isSafeInteger(paid) && paid >= 0 &&
        stack + paid > 0 && stack + paid === state.handStartStacksByUserId?.[id]);
      total += stack + paid;
      pot += paid;
    }
    requireEvidence(total === rules.seats * rules.startingStack && pot === state.potTotal &&
      Object.keys(state.contributionsByUserId).length === alive.length);
  }
  return t.id;
}

function parseFixtureMap(rawValue) {
  if (typeof rawValue !== "string" || rawValue.trim() === "") {
    return null;
  }
  try {
    const parsed = JSON.parse(rawValue);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createPersistedBootstrapRepository({ env = process.env, beginSql: beginSqlOverride = null } = {}) {
  let fileStoreLoaderPromise = null;
  const fixtures = parseFixtureMap(env.WS_PERSISTED_BOOTSTRAP_FIXTURES_JSON);
  let beginSqlPromise = null;

  async function loadBeginSql() {
    if (beginSqlOverride) return beginSqlOverride;
    if (!beginSqlPromise) {
      beginSqlPromise = import("./persisted-bootstrap-db.mjs").then((module) => module.beginSqlWs);
    }

    return beginSqlPromise;
  }

  async function loadFromDb(tableId, forPlay) {
    const beginSql = await loadBeginSql();
    return beginSql(async (tx) => {
      const tableRows = await tx.unsafe(
        `select id, status, max_players, stakes, buy_in, created_at, updated_at, last_activity_at, lifecycle_kind, managed_profile_key, rotation_due_at${await hasPokerPoolSchema(tx) ? ", is_slow_only" : ""}, is_single_player from public.poker_tables where id = $1 limit 1;`,
        [tableId]
      );
      const tableRow = tableRows?.[0] || null;
      if (!tableRow) {
        return { tableRow: null, seatRows: [], stateRow: null };
      }

      const verify = forPlay && tableRow.lifecycle_kind === "TOURNAMENT" && tableRow.status === "OPEN";
      const seatRows = await tx.unsafe(
        "select user_id, seat_no, status, is_bot, bot_profile, leave_after_hand, stack from public.poker_seats where table_id = $1 order by seat_no asc;",
        [tableId]
      );

      const stateRows = await tx.unsafe(
        `select version, state from public.poker_state where table_id = $1 limit 1${verify ? " for share nowait" : ""};`,
        [tableId]
      );

      const loaded = {
        tableRow,
        seatRows: Array.isArray(seatRows) ? seatRows : [],
        stateRow: stateRows?.[0] || null
      };
      if (verify) loaded.tournamentId = await verifyTournamentRestore(tx, loaded);
      return loaded;
    }, { env });
  }

  async function loadFileStore() {
    if (!fileStoreLoaderPromise) {
      fileStoreLoaderPromise = import("../persistence/persisted-state-file-store.mjs").then((module) => module.loadPersistedTableFromFile);
    }
    return fileStoreLoaderPromise;
  }

  async function load(tableId, { forPlay = false } = {}) {
    if (fixtures && Object.prototype.hasOwnProperty.call(fixtures, tableId)) {
      const fixture = fixtures[tableId];
      const fixtureDelayMs = Number(fixture?.delayMs);
      if (Number.isFinite(fixtureDelayMs) && fixtureDelayMs > 0) {
        await delay(fixtureDelayMs);
      }
      return {
        tableRow: fixture?.tableRow ?? null,
        seatRows: Array.isArray(fixture?.seatRows) ? fixture.seatRows : [],
        stateRow: fixture?.stateRow ?? null
      };
    }

    if (env.WS_PERSISTED_STATE_FILE) {
      const loadFromFile = await loadFileStore();
      return loadFromFile({ filePath: env.WS_PERSISTED_STATE_FILE, tableId });
    }

    if (!env.SUPABASE_DB_URL) {
      return { tableRow: null, seatRows: [], stateRow: null };
    }

    return loadFromDb(tableId, forPlay);
  }
  return { load };
}

export function createPersistedBootstrapLoader({ repository = createPersistedBootstrapRepository(), ensureTableInfo, klog = () => {} }) {
  return async function loadPersistedTableBootstrap({ tableId }) {
    let loaded;
    try {
      loaded = await repository.load(tableId, { forPlay: true });
    } catch (error) {
      const code = error?.code === "tournament_result_mismatch" ? "tournament_result_mismatch"
        : ["tournament_slot_busy", "55P03"].includes(error?.code) ? "resource_busy" : "dependency_unavailable";
      klog("ws_restore_failed", { stage: "load", code, outcome: "retry" });
      return { ok: false, code: "table_bootstrap_unavailable", message: "table_bootstrap_unavailable" };
    }
    const adapted = adaptPersistedBootstrap({
      tableId,
      tableRow: loaded?.tableRow,
      seatRows: loaded?.seatRows,
      stateRow: loaded?.stateRow
    });
    // The cash bootstrap adapter normalizes lifecycle metadata. Use the persisted
    // kind here, before an early subscriber can see a tournament as a cash table.
    if (adapted?.ok && loaded.tableRow?.lifecycle_kind === "TOURNAMENT" && adapted.table.tableStatus === "OPEN"
        && (!loaded.tournamentId || !(await ensureTableInfo(tableId)) ||
          tournamentTableInfo(tableId)?.tournamentId !== loaded.tournamentId)) {
      return { ok: false, code: "table_bootstrap_unavailable", message: "tournament_info_missing" };
    }
    if (adapted?.reason === "live_hand_runtime_unrecoverable") {
      klog("ws_persisted_bootstrap_live_hand_rejected", {
        stage: "load", code: "live_hand_runtime_unrecoverable", outcome: "rejected"
      });
    }
    return adapted;
  };
}
