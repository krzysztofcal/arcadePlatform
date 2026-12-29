// #797 Scheduled Sit & Go: WS runtime. Owns the scheduler sweep (slots, starts, overdue cancellations, payout and
// table close recovery), the settled-hand flow of tournament tables, the release-hold sync and the client views.
// Database work lives in netlify/functions/_shared/poker-tournaments.mjs; table play stays in the table manager.
import * as tournamentDb from "../../../netlify/functions/_shared/poker-tournaments.mjs";
import { randomUUID } from "node:crypto";
import { pokerFailure } from "../../../shared/account-deletion.mjs";
import { allocatePrizes, levelAt, prizesByPlace, timeLimitReached } from "../../../shared/poker-domain/tournament.mjs";
import { applySeatsAndStacksToState, makeBotUserId, normalizeBotProfile } from "../../shared/poker-domain/bots.mjs";
import { registerTournamentTable, setTournamentHandRecorder, tournamentTableIds, tournamentTableInfo, unregisterTournamentTable } from "./tournament-registry.mjs";

const SUMMARY_CACHE_MS = 5_000;
const ME_CACHE_MS = 5_000;

export function createTournamentRuntime({
  beginSql,
  tableManager,
  enqueueTableCommand,
  restoreTableFromPersisted,
  persistMutatedState,
  broadcastStateSnapshots,
  broadcastToTable,
  sendToUser,
  scheduleBotStep,
  onLobbyChanged = () => {},
  isNewHandsHoldActive = () => false,
  klog = () => {},
  now = () => Date.now(),
  db = tournamentDb, // database operations; tests pass doubles
} = {}) {
  const {
    cancelSlot,
    cancelTournament,
    countUnsettledTournaments,
    ensureNextSlot,
    finishTournamentByChips,
    listTournamentWork,
    markTournamentTableClosed,
    payoutTournament,
    readTournamentSummary,
    readTournamentTableInfo,
    setTournamentRegistrationPaused,
    startTournament,
  } = db;
  if (typeof db.recordTournamentSettledHand === "function") setTournamentHandRecorder(db.recordTournamentSettledHand);
  let sweepRunning = false;
  let pausedKnown = null;
  let summaryCache = { at: -Infinity, value: null };
  let summaryInFlight = null; // { generation, promise }
  let viewsGeneration = 0;
  const meCache = new Map();
  const meInFlight = new Map(); // userId -> { generation, promise }
  const pendingStartNotices = new Map(); // tournamentId -> { tableId, people }
  const ME_CACHE_MAX = 2000;

  const run = (fn) => beginSql((tx) => fn(tx));
  // A database without the tournament migration: the serialized sweep checks for the tournament objects (no
  // error when they are missing) and, until they exist, does no tournament work and re-checks every 5 minutes with
  // one log line. Once found, the check is not repeated; every other error takes the normal path below.
  const SCHEMA_RETRY_MS = 5 * 60_000;
  let schemaReady = false;
  let schemaCheckAfter = 0;
  async function ensureSchema() {
    if (schemaReady) return true;
    if (now() < schemaCheckAfter) return false;
    const [row] = await run((tx) => tx.unsafe(
      `select to_regclass('private.tournament_settings') is not null
          and to_regclass('private.tournament_runtime') is not null
          and to_regclass('public.poker_tournaments') is not null
          and to_regclass('public.poker_tournament_entries') is not null as ok`));
    if (row?.ok === true) {
      schemaReady = true;
      return true;
    }
    schemaCheckAfter = now() + SCHEMA_RETRY_MS;
    klog("ws_tournament_schema_missing", { stage: "schema", code: "schema_missing", outcome: "waiting" });
    return false;
  }
  const safe = async (name, fn) => {
    try {
      return await fn();
    } catch (error) {
      klog("ws_tournament_failed", pokerFailure(name, error));
      return null;
    }
  };

  // ---- client views ----------------------------------------------------------------------------------------

  function cachedEntries(tableId) {
    return tournamentTableInfo(tableId)?.entries || [];
  }

  function tableView(tableId, userId = null) {
    const info = tournamentTableInfo(tableId);
    if (!info?.rules) return null;
    // The level of the hand being played (set when the hand started), never a level that begins mid-hand.
    const level = info.handLevel || handLevelFor(tableId, info);
    const entries = cachedEntries(tableId);
    const alive = entries.filter((e) => e.place === null);
    // All tournament chips stay in play (pots included), so the average is fixed chips / players left.
    const totalChips = info.rules.seats * info.rules.startingStack;
    const paidPlaces = info.rules.prizeSplitBps.length;
    const mine = userId ? entries.find((e) => !e.is_bot && e.user_id === userId) : null;
    return {
      tournamentId: info.tournamentId,
      state: info.state,
      level: level.level,
      blinds: level.blinds,
      nextBlinds: level.nextBlinds,
      levelEndsAt: level.levelEndsAtMs ? new Date(level.levelEndsAtMs).toISOString() : null,
      timeLimitAt: new Date(level.timeLimitAtMs).toISOString(),
      playersLeft: alive.length,
      paidPlaces,
      averageStack: alive.length ? Math.floor(totalChips / alive.length) : 0,
      prizes: prizesByPlace(info.rules),
      series: info.rules.series,
      levels: info.rules.levels,
      seats: info.rules.seats,
      entryCh: info.rules.entryCh,
      bubble: alive.length === paidPlaces + 1,
      ...(info.state === "FINISHED" && entries.length === info.rules.seats &&
        entries.every((e) => e.place && e.prize_ch != null) ? {
          standings: entries.map((e) => ({
            seatNo: e.seat_no, place: e.place, sharedPlaces: e.shared_places, prizeCh: Number(e.prize_ch),
          })).sort((a, b) => a.place - b.place || a.seatNo - b.seatNo),
        } : {}),
      myPlace: mine?.place ?? null,
      mySharedPlaces: mine?.shared_places ?? null,
      myPrizeCh: mine?.prize_ch === undefined || mine?.prize_ch === null ? null : Number(mine.prize_ch),
    };
  }

  // One shared read at a time for the public summary and per user for `me`; a read started before an invalidation
  // never refills the cache.
  // A read started before an invalidation is neither shared with later callers nor stored.
  function readPublicSummary() {
    const generation = viewsGeneration;
    if (summaryInFlight && summaryInFlight.generation === generation) return summaryInFlight.promise;
    const entry = { generation, promise: null };
    entry.promise = safe("summary", () => run((tx) => readTournamentSummary(tx)))
      .then((value) => {
        if (value && generation === viewsGeneration) summaryCache = { at: now(), value };
        return generation === viewsGeneration ? value : null;
      })
      .finally(() => { if (summaryInFlight === entry) summaryInFlight = null; });
    summaryInFlight = entry;
    return entry.promise;
  }

  function readMe(userId) {
    const generation = viewsGeneration;
    const current = meInFlight.get(userId);
    if (current && current.generation === generation) return current.promise;
    const entry = { generation, promise: null };
    entry.promise = safe("summary_me", () => run((tx) => readTournamentSummary(tx, { userId })))
      .then((mine) => {
        if (!mine?.me || generation !== viewsGeneration) return null;
        const value = { me: mine.me, serverTime: mine.serverTime };
        meCache.delete(userId);
        meCache.set(userId, { at: now(), ...value });
        while (meCache.size > ME_CACHE_MAX) meCache.delete(meCache.keys().next().value); // oldest first
        return value;
      })
      .finally(() => { if (meInFlight.get(userId) === entry) meInFlight.delete(userId); });
    meInFlight.set(userId, entry);
    return entry.promise;
  }

  // `serverTime` of the result is the time of the OLDEST read it contains, so a client can keep a newer HTTP answer
  // (contract: freshness is compared by serverTime, not by the frame's ts).
  async function lobbyTournaments(userId = null) {
    if (!schemaReady) return undefined; // known only after the first sweep found the tournament objects
    const generation = viewsGeneration;
    const nowMs = now();
    let value = nowMs - summaryCache.at <= SUMMARY_CACHE_MS ? summaryCache.value : await readPublicSummary();
    if (!value && nowMs - summaryCache.at <= SUMMARY_CACHE_MS) value = summaryCache.value;
    if (!value) return undefined;
    const out = { ...value };
    if (userId) {
      const cached = meCache.get(userId);
      const mine = cached && nowMs - cached.at <= ME_CACHE_MS ? cached : await readMe(userId);
      // A signed-in view without `me` is not sent: the client keeps its last good view (contract).
      if (!mine?.me) return undefined;
      out.me = mine.me;
      if (mine.serverTime && Date.parse(mine.serverTime) < Date.parse(out.serverTime)) out.serverTime = mine.serverTime;
    }
    // Views invalidated while this was built are dropped; the invalidation is followed by a fresh read.
    if (generation !== viewsGeneration) return undefined;
    return out;
  }

  function invalidateViews(userIds = []) {
    viewsGeneration += 1;
    summaryCache = { at: -Infinity, value: null };
    for (const id of userIds) meCache.delete(id);
  }

  // ---- events --------------------------------------------------------------------------------------------------

  function emit(tableId, tournamentId, kind, fields) {
    broadcastToTable(tableId, { type: "tournament_event", payload: { tournamentId, eventId: randomUUID(), kind, ...fields } });
  }

  // A subscriber may load an open table before the first scheduler sweep.
  // Cache only the view. The sweep still owns materialization and hand startup.
  async function ensureTableInfo(tableId) {
    if (tournamentTableInfo(tableId)?.rules) return true;
    const info = await safe("subscription", () => refreshTableInfo(tableId, { announce: false, onlyIfMissing: true }));
    return !!info?.rules;
  }

  // Refreshes the cached tournament info of a table and broadcasts events for states reached since the last refresh.
  async function refreshTableInfo(tableId, { announce = true, onlyIfMissing = false } = {}) {
    const info = await run((tx) => readTournamentTableInfo(tx, { tableId }));
    const previous = tournamentTableInfo(tableId);
    // A concurrent sweep may have installed a newer view while the read was pending.
    if (onlyIfMissing && previous?.rules) return previous;
    if (!info) return null;
    const startedAtMs = info.startedAt ? Date.parse(info.startedAt) : now();
    registerTournamentTable(tableId, { tournamentId: info.tournamentId, rules: info.rules, startedAtMs, state: info.state, entries: info.entries });
    if (!announce || !previous?.entries) return info;
    const before = new Map(previous.entries.map((e) => [e.is_bot ? e.bot_id : e.user_id, e]));
    const newlyOut = info.entries.filter((e) => e.place !== null && before.get(e.is_bot ? e.bot_id : e.user_id)?.place === null);
    const aliveBefore = previous.entries.filter((e) => e.place === null).length;
    const aliveNow = info.entries.filter((e) => e.place === null).length;
    const paid = info.rules.prizeSplitBps.length;
    const finished = info.state !== "RUNNING";
    // Only players who actually busted in a hand (not the winner, not those ranked by chips at the time limit).
    const busted = newlyOut.filter((e) => e.eliminated_hand_id);
    if (busted.length) {
      emit(tableId, info.tournamentId, "eliminated", {
        participants: busted.map((e) => ({ userId: e.is_bot ? null : e.user_id, seatNo: e.seat_no, place: e.place, sharedPlaces: e.shared_places })),
      });
    }
    if (!finished && aliveBefore > paid + 1 && aliveNow === paid + 1) emit(tableId, info.tournamentId, "bubble", { playersLeft: aliveNow });
    if (!finished && aliveBefore > 2 && aliveNow === 2) emit(tableId, info.tournamentId, "heads_up", {});
    if (finished && previous.state === "RUNNING") {
      // Exact amounts, computed by the same allocation the payout uses (remainders included).
      const ranked = info.entries.filter((e) => e.place !== null);
      let prizeBySeat = new Map();
      try {
        prizeBySeat = new Map(allocatePrizes(info.rules, ranked.map((e) => ({
          participantId: String(e.seat_no), seatNo: Number(e.seat_no), place: Number(e.place), sharedPlaces: Number(e.shared_places || 1),
        }))).map((a) => [Number(a.participantId), a.prizeCh]));
      } catch { /* incomplete ranking: amounts follow from me.lastResult */ }
      emit(tableId, info.tournamentId, "finished", {
        results: ranked.map((e) => ({ seatNo: e.seat_no, place: e.place, sharedPlaces: e.shared_places, prizeCh: prizeBySeat.get(Number(e.seat_no)) ?? null })),
      });
    }
    return info;
  }

  // The level that matches the blinds of the hand now in the table state (the engine dealt it with those stakes).
  function handLevelFor(tableId, info) {
    const state = tableManager.persistedPokerState?.(tableId);
    const bb = Number(state?.stakes?.bb ?? state?.bigBlind);
    const byTime = levelAt(info.rules, info.startedAtMs, now());
    if (!Number.isFinite(bb)) return byTime;
    const index = info.rules.levels.findIndex((l) => l.bb === bb);
    if (index < 0) return byTime;
    const next = index + 1 < info.rules.levels.length ? info.rules.levels[index + 1] : null;
    const nextStartMs = info.startedAtMs + (index + 1) * info.rules.levelSeconds * 1000;
    const timeLimitAtMs = info.startedAtMs + info.rules.timeLimitSeconds * 1000;
    return {
      level: index + 1, blinds: info.rules.levels[index],
      nextBlinds: next && nextStartMs < timeLimitAtMs ? next : null,
      levelEndsAtMs: next && nextStartMs < timeLimitAtMs ? nextStartMs : null,
      timeLimitAtMs,
    };
  }

  async function announceLevel(tableId) {
    const info = tournamentTableInfo(tableId);
    if (!info?.rules || info.state !== "RUNNING") return;
    const level = handLevelFor(tableId, info);
    if (info.handLevel && level.level > info.handLevel.level) {
      emit(tableId, info.tournamentId, "blinds_up", { level: level.level, blinds: level.blinds });
    }
    registerTournamentTable(tableId, { handLevel: level });
  }

  // ---- table lifecycle -----------------------------------------------------------------------------------------

  async function restore(tableId) {
    const restored = await restoreTableFromPersisted(tableId);
    if (!restored?.ok) klog("ws_tournament_failed", { stage: "restore", code: "readback_failed", outcome: "retry" });
    return restored;
  }

  async function refreshAfterWrite(tableId) {
    const info = await refreshTableInfo(tableId).catch(() => null);
    if (!info) throw Object.assign(new Error("readback_failed"), { code: "readback_failed" });
  }

  async function materialize(tableId, { reason }) {
    await refreshTableInfo(tableId, { announce: false });
    return enqueueTableCommand({
      tableId,
      commandName: "tournament_table_materialize",
      dedupeKey: "tournament_table_materialize",
      run: async () => {
        const restored = await restore(tableId);
        if (!restored?.ok) return restored;
        const expectedVersion = tableManager.persistedStateVersion(tableId);
        const bootstrapped = tableManager.bootstrapHand(tableId, { nowMs: now() });
        if (!bootstrapped?.ok) return bootstrapped;
        if (bootstrapped.changed) {
          const persisted = await persistMutatedState({ tableId, expectedVersion, mutationKind: "tournament_table_bootstrap" });
          if (!persisted?.ok) {
            await restore(tableId);
            return persisted;
          }
        }
        const info = tournamentTableInfo(tableId);
        registerTournamentTable(tableId, { handLevel: handLevelFor(tableId, info), materialized: true });
        broadcastStateSnapshots(tableId);
        scheduleBotStep({ tableId, trigger: "tournament_table_materialized", requestId: null, frameTs: null });
        klog("ws_tournament_table_materialized", { stage: "materialize", code: reason, outcome: "success" });
        return { ok: true };
      },
    });
  }

  async function closeTable(tournamentId, tableId) {
    const result = await enqueueTableCommand({
      tableId,
      commandName: "tournament_table_close",
      dedupeKey: "tournament_table_close",
      run: async () => {
        await refreshTableInfo(tableId);
        broadcastStateSnapshots(tableId);
        const receipt = await run((tx) => markTournamentTableClosed(tx, { tournamentId, tableId }));
        if (receipt?.closed !== true || receipt.tableId !== tableId) {
          throw Object.assign(new Error("tournament_result_mismatch"), { code: "tournament_result_mismatch" });
        }
        unregisterTournamentTable(tableId);
        tableManager.evictTable(tableId);
        return { ok: true };
      },
    });
    if (!result?.ok) return;
    invalidateViews();
    onLobbyChanged();
    klog("ws_tournament_closed", { stage: "close", code: "closed", outcome: "success" });
  }

  // Pays a decided tournament and refreshes what players see. The table is closed by the next sweep, outside any table
  // command: this function also runs inside the table's own command queue (settled rollover), where waiting for another
  // command of the same table would deadlock.
  async function payout(tournamentId, tableId) {
    const paid = await safe("payout", () => run((tx) => payoutTournament(tx, { tournamentId })));
    if (!paid) return;
    if (tableId) {
      await refreshAfterWrite(tableId);
      broadcastStateSnapshots(tableId);
    }
    invalidateViews((tournamentTableInfo(tableId)?.entries || []).filter((e) => !e.is_bot).map((e) => e.user_id));
    onLobbyChanged();
  }

  // Ends a running tournament between hands when its time limit passed (called on the table's command queue).
  async function finishByTimeLimit(tableId) {
    const info = tournamentTableInfo(tableId);
    if (!info?.rules || !timeLimitReached(info.rules, info.startedAtMs, now())) return false;
    const state = tableManager.persistedPokerState(tableId);
    if (!state) return false; // unknown state: restore first (next sweep), never rank from nothing
    if (state.phase !== "SETTLED" && state.phase !== "INIT") return false; // a hand is in progress
    const stacks = state.stacks;
    const result = await run((tx) => finishTournamentByChips(tx, {
      tournamentId: info.tournamentId, stacksByPlayerId: stacks, expectedVersion: tableManager.persistedStateVersion(tableId)
    }));
    if (!result.finished) return true;
    await refreshAfterWrite(tableId);
    await payout(info.tournamentId, tableId);
    return true;
  }

  // Settled hand at a tournament table (called from the settled-rollover command). Returns a rollover result.
  async function handleSettled({ tableId }) {
    const info = await refreshTableInfo(tableId);
    if (!info) return { ok: false, changed: false, reason: "tournament_info_missing" };
    if (info.state === "FINISHING" || info.state === "FINISHED") {
      await payout(info.tournamentId, tableId);
      return { ok: true, changed: false, reason: "tournament_finished" };
    }
    if (await finishByTimeLimit(tableId)) return { ok: true, changed: false, reason: "tournament_time_limit" };
    const prepared = tableManager.prepareSettledHandRollover({ tableId, nowMs: now() });
    if (!prepared?.ok || !prepared.changed) return prepared;
    const candidate = prepared.nextCoreState?.pokerState;
    const persisted = await persistMutatedState({
      tableId,
      expectedVersion: prepared.expectedVersion,
      mutationKind: "settled_rollover",
      nextStateOverride: candidate,
      privateStateForHoleCardsOverride: candidate,
      replacementFundings: [],
      managedBotTopUps: [],
      humanStackUpdates: prepared.humanStackUpdates,
      settledAccessTransitions: [],
      tableMarkerTransition: false,
      deferRuntimeVersionUpdate: true,
    });
    if (!persisted?.ok) {
      const restored = await restore(tableId);
      if (restored?.ok) broadcastStateSnapshots(tableId);
      return { ok: false, changed: false, reason: persisted?.reason || "persist_failed" };
    }
    const rollover = tableManager.commitSettledHandRollover({
      tableId,
      expectedVersion: prepared.expectedVersion,
      nextCoreState: prepared.nextCoreState,
      replacementFundings: [],
      managedBotTopUps: [],
      managedBotProfile: null,
      allowBotFunding: false,
      humanStackUpdates: prepared.humanStackUpdates,
      settledAccessTransitions: [],
      tableMarkerTransition: false,
      persistenceReceipt: persisted,
      nowMs: now(),
    });
    if (!rollover?.ok) {
      const restored = await restore(tableId);
      if (restored?.ok) broadcastStateSnapshots(tableId);
      return rollover;
    }
    tableManager.setPersistedStateVersion(tableId, persisted.newVersion);
    await announceLevel(tableId);
    broadcastStateSnapshots(tableId);
    scheduleBotStep({ tableId, trigger: "tournament_settled_rollover", requestId: null, frameTs: null });
    return rollover;
  }

  // ---- scheduler -----------------------------------------------------------------------------------------------

  async function syncHold() {
    const paused = isNewHandsHoldActive() === true;
    if (pausedKnown === paused) return;
    pausedKnown = null; // until this sync fully succeeds, the next sweep tries again
    if (paused) {
      await run(tx => setTournamentRegistrationPaused(tx, { paused: true, reason: "release_hold" }));
    }
    // The persisted pause also records unfinished refunds. A busy wallet can
    // outlast the host hold or the WS process. Drain before clearing that marker.
    const pending = await run(tx => tx.unsafe(
      `select distinct slot_at from public.poker_tournaments
        where state in ('SCHEDULED', 'REGISTERING')
          and exists (select 1 from private.tournament_runtime
                       where singleton and registration_paused and paused_reason = 'release_hold')`));
    for (const slot of pending) await run(tx => cancelSlot(tx, { slotAt: slot.slot_at, reason: "maintenance" }));
    if (!paused) {
      if (isNewHandsHoldActive() === true) return;
      await run(tx => setTournamentRegistrationPaused(tx, { paused: false, reason: null }));
    }
    pausedKnown = paused;
    invalidateViews();
    onLobbyChanged();
  }

  async function startDue(row) {
    const result = await run((tx) => startTournament(tx, {
      tournamentId: row.id,
      makeBotUserId,
      holdActive: () => isNewHandsHoldActive() === true,
      applySeatsAndStacksToState,
      botProfile: () => normalizeBotProfile("RANDOM"),
    }));
    if (result?.funding) klog("ws_tournament_bot_funding", {
      stage: "start", code: result.funding.covered ? "funded" : "not_funded", outcome: result.funding.covered ? "success" : "cancelled"
    });
    if (!result?.started) return;
    klog("ws_tournament_started", { stage: "start", code: "started", outcome: "success" });
    pendingStartNotices.set(row.id, { tableId: result.tableId, people: result.people });
    const materialized = await materialize(result.tableId, { reason: "started" });
    // Players are told only once the table really runs; a failed first hand is retried by the next sweep, which then
    // sends the pending notice (a plain restore after a restart sends none).
    if (materialized?.ok === true) sendStartNotice(row.id);
  }

  function sendStartNotice(tournamentId) {
    const notice = pendingStartNotices.get(tournamentId);
    if (!notice) return;
    pendingStartNotices.delete(tournamentId);
    for (const userId of notice.people) sendToUser(userId, { type: "tournament_started", payload: { tournamentId, tableId: notice.tableId } });
    invalidateViews(notice.people);
    onLobbyChanged();
  }

  async function sweep() {
    if (sweepRunning) return;
    sweepRunning = true;
    try {
      if ((await safe("schema", ensureSchema)) !== true) return;
      await safe("hold", syncHold);
      await safe("ensure_slot", () => run((tx) => ensureNextSlot(tx)));
      const work = (await safe("list", () => run((tx) => listTournamentWork(tx)))) || [];
      for (const row of work) {
        if (row.table_id && tableManager.needsTournamentRestore?.(row.table_id)) {
          await safe("restore", () => enqueueTableCommand({
            tableId: row.table_id, commandName: "tournament_restore", dedupeKey: "tournament_restore",
            run: async () => {
              if (!tableManager.needsTournamentRestore(row.table_id)) return { ok: true };
              const restored = await restore(row.table_id);
              if (restored?.ok) {
                broadcastStateSnapshots(row.table_id);
                scheduleBotStep({ tableId: row.table_id, trigger: "tournament_restored", requestId: null, frameTs: null });
              }
              return restored;
            },
          }));
          continue;
        }
        if (row.withdrawn) {
          await safe("cancel_withdrawn", () => run(tx => cancelTournament(tx, { tournamentId: row.id, reason: "event_disabled" })));
        } else if (row.state === "REGISTERING" && row.start_due && !row.overdue) {
          // No new start while a release hold is on or the pause flag is not confirmed in the database.
          const holdActive = isNewHandsHoldActive() === true;
          if (holdActive || pausedKnown !== false) continue;
          await safe("start", () => startDue(row));
        } else if ((row.state === "REGISTERING" || row.state === "SCHEDULED") && row.overdue) {
          await safe("cancel_overdue", () => run((tx) => cancelTournament(tx, { tournamentId: row.id, reason: "missed_start" })));
          invalidateViews();
          onLobbyChanged();
        } else if (row.state === "RUNNING" && row.table_id) {
          if (tournamentTableInfo(row.table_id)?.materialized !== true || !tableManager.listTableIds().includes(row.table_id)) {
            const restored = await safe("restore", () => materialize(row.table_id, { reason: "restored" }));
            if (restored?.ok === true) sendStartNotice(row.id);
          } else {
            await safe("time_limit", () => enqueueTableCommand({
              tableId: row.table_id, commandName: "tournament_time_limit", dedupeKey: "tournament_time_limit",
              run: async () => ({ ok: true, finished: await finishByTimeLimit(row.table_id) }),
            }));
          }
        } else if (row.state === "FINISHING") {
          await safe("payout", () => payout(row.id, row.table_id));
        } else if ((row.state === "FINISHED" || row.state === "CANCELLED") && row.table_id && !row.table_closed_at) {
          await safe("close", () => closeTable(row.id, row.table_id));
        }
      }
    } finally {
      sweepRunning = false;
    }
  }

  async function unsettledCount() {
    return run((tx) => countUnsettledTournaments(tx));
  }

  return {
    sweep,
    handleSettled,
    ensureTableInfo,
    tableView,
    lobbyTournaments,
    invalidateViews,
    unsettledCount,
    isTournamentTableId: (tableId) => tournamentTableIds().includes(tableId),
  };
}
