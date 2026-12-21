import { isDeepStrictEqual } from "node:util";
import { buildSettlementAuditMeta } from "./settlement-audit.mjs";
import { normalizeTournamentRules, placesByChips, placesForBusts, timeLimitReached, TOURNAMENT_KIND_SIT_AND_GO } from "./tournament.mjs";

// Keep the public error stable while allowing WS to report the failed check.
export function requireEvidence(valid, code = "tournament_result_mismatch", diagnosticCode) {
  if (!valid) throw Object.assign(new Error(code), { code, ...(diagnosticCode && { diagnosticCode }) });
}

const playerKey = e => e.is_bot ? e.bot_id : e.user_id;
const positive = n => Number.isSafeInteger(n) && n > 0;
const bySeat = (a, b) => a.seatNo - b.seatNo;
const rank = e => ({ participantId: e.participant_id, seatNo: e.seat_no });

// Reconstruct the field BEFORE this hand even when all finalists have since
// received places. Only eliminations in earlier hands are excluded.
export function deriveTournamentHand({ rules, entries, handId, participants }) {
  requireEvidence(entries.length === rules.seats && Array.isArray(participants) && participants.length > 0);
  const players = new Map(entries.map(e => [playerKey(e), e]));
  requireEvidence(players.size === entries.length && new Set(entries.map(e => e.participant_id)).size === entries.length
    && new Set(entries.map(e => e.seat_no)).size === entries.length
    && entries.every(e => playerKey(e) && e.participant_id && positive(e.seat_no) && e.seat_no <= 9));
  const alive = entries.filter(e => e.eliminated_hand_id == null || e.eliminated_hand_id === handId);
  const seen = new Set(), busted = [], survivors = [];
  let before = 0, after = 0, humansLeft = 0;
  requireEvidence(participants.length === alive.length);
  for (const p of participants) {
    const e = players.get(p.userId);
    requireEvidence(e && alive.includes(e) && !seen.has(e) && p.seatNo === e.seat_no &&
      positive(p.startingStack) && (p.endingStack === 0 || positive(p.endingStack)));
    seen.add(e);
    before += p.startingStack;
    after += p.endingStack;
    if (p.endingStack === 0) busted.push({ ...rank(e), preHandStack: p.startingStack });
    else {
      survivors.push({ ...rank(e), stack: p.endingStack });
      if (!e.is_bot) humansLeft++;
    }
  }
  requireEvidence(positive(before) && before === after && before === rules.seats * rules.startingStack && survivors.length > 0);
  return {
    eliminated: placesForBusts({ stillInCount: survivors.length, busted }),
    remaining: placesByChips(survivors),
    stillIn: survivors.length, humansLeft, finished: survivors.length === 1 || humansLeft === 0
  };
}

function checkStacks(stacks, participants, entries) {
  requireEvidence(stacks && typeof stacks === "object" && !Array.isArray(stacks));
  const expected = new Map(participants.map(p => [p.userId, p.endingStack]));
  for (const [id, stack] of expected) requireEvidence(stacks[id] === stack);
  for (const [id, value] of Object.entries(stacks)) {
    if (!expected.has(id)) requireEvidence(value === 0 && entries.some(e => playerKey(e) === id && e.eliminated_hand_id));
  }
}

export function settledHand({ rules, entries, tableId, state, auditMeta }) {
  requireEvidence(state?.phase === "SETTLED" && state.handId && state.handId === state.handSettlement?.handId &&
    auditMeta?.handId === state.handId && auditMeta.tableId === tableId && auditMeta.integrity?.status === "OK");
  const { participants, handId } = auditMeta;
  const decision = deriveTournamentHand({ rules, entries, handId, participants });
  checkStacks(state.stacks, participants, entries);
  // The audit normalizes numbers for legacy cash tables. Never silently coerce
  // a missing, null or string amount into a tournament elimination.
  for (const p of participants) {
    requireEvidence(state.handStartStacksByUserId?.[p.userId] === p.startingStack &&
      state.contributionsByUserId?.[p.userId] === p.contribution &&
      (Object.hasOwn(state.handSettlement.payouts, p.userId) ? state.handSettlement.payouts[p.userId] : 0) === p.payout);
  }
  return decision;
}

export function checkPlaces({ entries, handId, decision, result, final, before = false }) {
  const prior = [];
  for (const e of entries) {
    const bust = decision.eliminated.find(p => p.participantId === e.participant_id);
    const survivor = decision.remaining.find(p => p.participantId === e.participant_id);
    if (!bust && !survivor) {
      requireEvidence(e.eliminated_hand_id && e.eliminated_hand_id !== handId &&
        positive(e.place) && positive(e.shared_places), "tournament_result_mismatch", "elimination_unconfirmed");
      prior.push({ ...rank(e), place: e.place, sharedPlaces: e.shared_places });
      continue;
    }
    if (before) {
      requireEvidence(e.place === null && e.shared_places === null && e.eliminated_hand_id === null,
        "tournament_result_mismatch", "elimination_unconfirmed");
      continue;
    }
    const expected = bust || (final ? survivor : null);
    requireEvidence(e.eliminated_hand_id === (bust ? handId : null) &&
      e.place === (expected?.place ?? null) && e.shared_places === (expected?.sharedPlaces ?? null),
      "tournament_result_mismatch", "elimination_unconfirmed");
  }
  // Previous eliminations must form the complete tail of the standings.
  let place = decision.stillIn + decision.eliminated.length + 1;
  while (place <= entries.length) {
    const group = prior.filter(p => p.place === place);
    requireEvidence(group.length && group.every(p => p.sharedPlaces === group.length));
    place += group.length;
  }
  if (before) return;
  if (final) {
    const expected = [...prior, ...decision.eliminated, ...decision.remaining].sort(bySeat);
    requireEvidence(Array.isArray(result?.standings) && isDeepStrictEqual([...result.standings].sort(bySeat), expected));
  } else requireEvidence(result == null && !decision.finished);
}

export async function lockSlot(tx, slotAt, { tryOnly = false } = {}) {
  const fn = tryOnly ? "pg_try_advisory_xact_lock" : "pg_advisory_xact_lock";
  const [row] = await tx.unsafe(
    `select ${fn}(hashtextextended('tournament-slot:' || $1 || ':' || $2::bigint, 0)) as locked`,
    [TOURNAMENT_KIND_SIT_AND_GO, Math.floor(new Date(slotAt).getTime() / 1000)]);
  if (tryOnly) requireEvidence(row?.locked === true, "tournament_slot_busy");
}

export async function activeEntries(tx, tournamentId) {
  return tx.unsafe(
    `select id, participant_id::text as participant_id, user_id, bot_id, is_bot, seat_no, account_deleted,
            place, shared_places, eliminated_hand_id
       from public.poker_tournament_entries where tournament_id=$1 and state='ACTIVE' for update`, [tournamentId]);
}

export function limitReached(t) {
  const started = new Date(t.started_at).getTime(), now = new Date(t.db_now).getTime();
  requireEvidence(t.started_at && Number.isFinite(started) && Number.isFinite(now));
  return timeLimitReached(t.rules, started, now);
}

// Under the slot lock. Payout/expiry MUST NOT take the state lock in the
// opposite order. The writer holds the state row and only tries the slot.
export async function verifyBoundary(tx, { t, entries, snapshot }) {
  // A subscriber may restore the last hand between payout and table closure.
  requireEvidence(t.table_id && ["FINISHING", "FINISHED", "RUNNING"].includes(t.state));
  const { state, version } = snapshot;
  const rules = normalizeTournamentRules(t.rules);
  const final = t.state === "FINISHING" || t.state === "FINISHED";
  let decision;
  if (state?.phase === "INIT") {
    requireEvidence(Number(version) === 0 && state.handId === "" && !state.handSettlement &&
      state.tableId === t.table_id && state.seats?.length === entries.length &&
      entries.every(e => e.eliminated_hand_id === null &&
        state.seats.some(s => s.userId === playerKey(e) && s.seatNo === e.seat_no)));
    const participants = entries.map(e => ({
      userId: playerKey(e), seatNo: e.seat_no, startingStack: rules.startingStack, endingStack: rules.startingStack
    }));
    checkStacks(state.stacks, participants, entries);
    decision = deriveTournamentHand({ rules, entries, participants, handId: "" });
    requireEvidence(decision.humansLeft > 0);
  } else {
    requireEvidence(state?.phase === "SETTLED" && positive(Number(version)));
    const [audit] = await tx.unsafe(
      `select version, meta from public.poker_actions where table_id=$1 and hand_id=$2 and action_type='HAND_SETTLED'`,
      [t.table_id, state.handId]);
    const auditMeta = buildSettlementAuditMeta({ tableId: t.table_id, state });
    requireEvidence(audit, "tournament_result_mismatch", "tournament_audit_missing");
    requireEvidence(Number(audit.version) === Number(version), "tournament_result_mismatch", "version_conflict");
    requireEvidence(isDeepStrictEqual(audit.meta, auditMeta));
    decision = settledHand({ rules, entries, tableId: t.table_id, state, auditMeta });
  }
  checkPlaces({ entries, handId: state.handId, decision, result: t.result, final });
  if (final && !decision.finished) requireEvidence(limitReached(t));
  return decision;
}

export async function readTournamentState(tx, tableId) {
  requireEvidence(tableId);
  const [row] = await tx.unsafe(
    `select s.version, s.state from public.poker_state s join public.poker_tables p on p.id=s.table_id
      where s.table_id=$1 and p.lifecycle_kind='TOURNAMENT' and p.status='OPEN'`, [tableId]);
  requireEvidence(row?.state);
  return row;
}

// The writer already owns the table and account locks. A blocked slot must
// roll back this attempt, never wait on a refund holding locks in reverse order.
export async function prepareTournamentWrite(tx, { tableId, tournamentId, next, expectedVersion, start }) {
  requireEvidence(tournamentId);
  const [snapshot] = await tx.unsafe(
    "select version, state from public.poker_state where table_id=$1 for update", [tableId]);
  requireEvidence(snapshot?.state);
  const [slot] = await tx.unsafe(
    "select slot_at from public.poker_tournaments where id=$1 and table_id=$2", [tournamentId, tableId]);
  requireEvidence(slot);
  await lockSlot(tx, slot.slot_at, { tryOnly: true });
  const [t] = await tx.unsafe(
    `select id, state, table_id, rules, result, started_at, clock_timestamp() as db_now
       from public.poker_tournaments where id=$1 and table_id=$2 and slot_at=$3 for update`,
    [tournamentId, tableId, slot.slot_at]);
  requireEvidence(t);
  const replay = Number(snapshot.version) === expectedVersion + 1;
  requireEvidence(replay || Number(snapshot.version) === expectedVersion, "tournament_result_mismatch", "version_conflict");
  requireEvidence(t.state === "RUNNING" || (replay && !start && t.state === "FINISHING"));
  const entries = await activeEntries(tx, t.id);
  if (replay) {
    requireEvidence(isDeepStrictEqual(snapshot.state, next), "tournament_result_mismatch", "version_conflict");
    if (!start) await verifyBoundary(tx, { t, entries, snapshot });
    return { replay: true };
  }
  requireEvidence(t.result == null && next.handId);
  const prior = snapshot.state;
  if (start) {
    await verifyBoundary(tx, { t, entries, snapshot });
    requireEvidence(!limitReached(t) && next.phase === "PREFLOP" && !next.handSettlement &&
      typeof next.handId === "string" && next.handId.trim() && next.handId !== prior.handId);
    const active = entries.filter(e => !e.eliminated_hand_id);
    requireEvidence(next.handSeats?.length === active.length && active.every(e =>
      next.handSeats.some(s => s.userId === playerKey(e) && s.seatNo === e.seat_no) &&
      next.handStartStacksByUserId?.[playerKey(e)] === prior.stacks[playerKey(e)]));
  } else {
    requireEvidence(["PREFLOP","FLOP","TURN","RIVER","SHOWDOWN"].includes(prior.phase) &&
      prior.handId === next.handId && isDeepStrictEqual(prior.handSeats, next.handSeats) &&
      isDeepStrictEqual(prior.handStartStacksByUserId, next.handStartStacksByUserId));
  }
  return { t, entries };
}
