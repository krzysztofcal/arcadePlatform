import { checkPlaces, prepareTournamentWrite, requireEvidence, settledHand } from "../../../shared/poker-domain/tournament-settlement.mjs";
import { buildSettlementAuditMeta, normalizeCardList, normalizeAuditString, normalizeAuditNumber } from "../../../shared/poker-domain/settlement-audit.mjs";
import { recordSettledHandProgress } from "./settled-hand-progress.mjs";
import { isTournamentTable, tournamentHandRecorder, tournamentTableInfo } from "../runtime/tournament-registry.mjs";
import { assertAccountActive, lockAccountLifecycle } from "../../../shared/account-deletion.mjs";
import { attemptDemandRefill } from "../../../shared/poker-domain/demand-refill.mjs";
import { createHash } from "node:crypto";
import { beginSqlWs } from "../bootstrap/persisted-bootstrap-db.mjs";
import { postTransaction } from "./chips-ledger.mjs";
import { writePersistedTableToFile } from "./persisted-state-file-store.mjs";
import { projectDurableActionResult } from "../idempotency/action-command.mjs";
import { CANONICAL_POKER_BOT_POOL_KEYS, getBotFundingSystemKeyForBuyIn } from "../../../shared/poker-domain/table-economy.mjs";

const HAND_SETTLED_ACTION_TYPE = "HAND_SETTLED";
const ACCEPTED_ACTION_AUDIT_VERSION = 1;
const ACCEPTED_ACTION_TYPES = new Set(["FOLD", "CHECK", "CALL", "BET", "RAISE", "ALL_IN"]);
const MAX_REPLACEMENT_FUNDINGS = 10;
const MAX_MANAGED_BOT_TOP_UPS = 6;
const MAX_HUMAN_STACK_UPDATES = 10;
const MAX_SETTLED_ACCESS_TRANSITIONS = 10;
const CONFIGURED_POKER_POOL_KEYS = new Set(CANONICAL_POKER_BOT_POOL_KEYS);
const DURABLE_ACTION_KIND = "ACT";
const PAYLOAD_HASH_PATTERN = /^[a-f0-9]{64}$/;

function isInsufficientFundsError(error) {
  const code = String(error?.code || "").toLowerCase();
  const message = String(error?.message || "").toLowerCase();
  return code === "insufficient_funds" || (code === "p0001" && message.includes("insufficient_funds")) || message.includes("insufficient_funds");
}

function normalizeJsonState(value) {
  if (!value) return {};
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value;
  }
  return {};
}

function sanitizePersistedState(value) {
  const state = normalizeJsonState(value);
  const { deck: _ignoredDeck, holeCardsByUserId: _ignoredHoleCards, ...persistedState } = state;
  return persistedState;
}

function parseJsonObject(value) {
  if (!value) return null;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

function normalizeDurableActionRequest(value, { expectedVersion = null } = {}) {
  if (value === undefined || value === null) return { ok: true, supplied: false, request: null };
  const identity = normalizeDurableActionIdentity(value);
  if (!identity) {
    return { ok: false, supplied: true, reason: "invalid_durable_action_request" };
  }
  const result = projectDurableActionResult(value?.result);
  if (!result) {
    return { ok: false, supplied: true, reason: "invalid_durable_action_request" };
  }
  if (Number.isInteger(expectedVersion) && result.stateVersion !== expectedVersion + 1) {
    return { ok: false, supplied: true, reason: "invalid_durable_action_request" };
  }
  return { ok: true, supplied: true, request: { ...identity, result } };
}

function normalizeDurableActionIdentity(value) {
  const userId = typeof value?.userId === "string" ? value.userId.trim() : "";
  const requestId = typeof value?.requestId === "string" ? value.requestId.trim() : "";
  const payloadHash = typeof value?.payloadHash === "string" ? value.payloadHash.trim().toLowerCase() : "";
  if (!userId || !requestId || requestId.length > 200 || !PAYLOAD_HASH_PATTERN.test(payloadHash)) return null;
  return { userId, requestId, payloadHash };
}

function classifyDurableActionRow(row, payloadHash) {
  if (!row) return { outcome: "missing" };
  const storedHash = typeof row?.payload_hash === "string" ? row.payload_hash.trim().toLowerCase() : "";
  if (!PAYLOAD_HASH_PATTERN.test(storedHash)) return { outcome: "invalid", reason: "idempotency_record_invalid" };
  if (storedHash !== payloadHash) return { outcome: "idempotency_conflict", reason: "idempotency_conflict" };
  const durableResult = projectDurableActionResult(parseJsonObject(row?.result_json));
  if (!durableResult) return { outcome: "invalid", reason: "idempotency_record_invalid" };
  return { outcome: "durable_replay", durableResult };
}

async function readDurableActionRow(tx, { tableId, userId, requestId, lock = false }) {
  const lockClause = lock ? " for update" : "";
  const rows = await tx.unsafe(
    `select payload_hash, result_json from public.poker_requests where table_id = $1 and kind = $2 and request_id = $3 and user_id = $4 limit 1${lockClause};`,
    [tableId, DURABLE_ACTION_KIND, requestId, userId]
  );
  return rows?.[0] || null;
}

async function reserveDurableActionRequest(tx, { tableId, request }) {
  const insertedRows = await tx.unsafe(
    `insert into public.poker_requests (table_id, user_id, request_id, kind, payload_hash, result_json)
     values ($1, $2, $3, $4, $5, null)
     on conflict (table_id, kind, request_id, user_id) do nothing
     returning request_id;`,
    [tableId, request.userId, request.requestId, DURABLE_ACTION_KIND, request.payloadHash]
  );
  if (insertedRows?.[0]?.request_id) return { outcome: "reserved" };
  const existingRow = await readDurableActionRow(tx, { tableId, userId: request.userId, requestId: request.requestId, lock: true });
  return classifyDurableActionRow(existingRow, request.payloadHash);
}

async function finalizeDurableActionRequest(tx, { tableId, request }) {
  const rows = await tx.unsafe(
    `update public.poker_requests set result_json = $6::jsonb
     where table_id = $1 and kind = $2 and request_id = $3 and user_id = $4 and payload_hash = $5
     returning request_id;`,
    [tableId, DURABLE_ACTION_KIND, request.requestId, request.userId, request.payloadHash, request.result]
  );
  if (!Array.isArray(rows) || rows.length !== 1 || rows[0]?.request_id !== request.requestId) {
    const error = new Error("durable_action_finalize_conflict");
    error.code = "durable_action_finalize_conflict";
    throw error;
  }
}

const stableStringify = (value) =>
  JSON.stringify(value, (_key, val) => {
    if (!val || typeof val !== "object" || Array.isArray(val)) return val;
    return Object.keys(val)
      .sort()
      .reduce((acc, key) => {
        acc[key] = val[key];
        return acc;
      }, {});
  });

function buildHoleCardRows(state) {
  const handId = normalizeAuditString(state?.handId);
  const holeCardsByUserId = state?.holeCardsByUserId;
  if (!handId || !holeCardsByUserId || typeof holeCardsByUserId !== "object" || Array.isArray(holeCardsByUserId)) {
    return { handId, rows: [] };
  }
  const rows = Object.entries(holeCardsByUserId)
    .map(([userId, cards]) => ({
      userId: normalizeAuditString(userId),
      cards: normalizeCardList(cards)
    }))
    .filter((entry) => entry.userId && entry.cards.length === 2)
    .sort((left, right) => left.userId.localeCompare(right.userId));
  return { handId, rows };
}

function buildHoleCardFingerprint(rows) {
  return createHash("sha256").update(JSON.stringify(rows)).digest("hex");
}

function safeHoleCardPersistReason(error) {
  if (typeof error?.code === "string" && error.code.trim()) {
    return error.code.trim();
  }
  if (typeof error?.name === "string" && error.name.trim() && error.name !== "Error") {
    return error.name.trim();
  }
  return "unknown";
}

function normalizeAuditActionType(value) {
  if (typeof value !== "string") {
    return "";
  }
  const normalized = value.trim().toUpperCase();
  return ACCEPTED_ACTION_TYPES.has(normalized) ? normalized : "";
}

function readActorStack(state, actorUserId) {
  if (!state || typeof state !== "object" || Array.isArray(state) || !actorUserId) {
    return null;
  }
  return normalizeAuditNumber(state?.stacks?.[actorUserId]);
}

function buildAcceptedActionAuditMeta({ tableId, stateVersionAfter, auditAction, nextState }) {
  if (!auditAction || typeof auditAction !== "object" || Array.isArray(auditAction)) {
    return null;
  }
  const actionType = normalizeAuditActionType(auditAction.action ?? auditAction.actionType);
  const handId = normalizeAuditString(auditAction.handId) || normalizeAuditString(nextState?.handId);
  const actorUserId = normalizeAuditString(auditAction.actorUserId ?? auditAction.userId);
  if (!tableId || !handId || !actorUserId || !actionType || !Number.isInteger(stateVersionAfter)) {
    return null;
  }

  const phaseFrom = normalizeAuditString(auditAction.phaseFrom);
  const phaseTo = normalizeAuditString(auditAction.phaseTo) || normalizeAuditString(nextState?.phase);
  const amount = normalizeAuditNumber(auditAction.amount);
  const potTotalAfter = normalizeAuditNumber(auditAction.potTotalAfter ?? nextState?.potTotal ?? nextState?.pot);
  const currentBetAfter = normalizeAuditNumber(auditAction.currentBetAfter ?? nextState?.currentBet);
  const actorStackAfter = normalizeAuditNumber(auditAction.actorStackAfter ?? readActorStack(nextState, actorUserId));
  const requestId = normalizeAuditString(auditAction.requestId)
    || `audit:action:${tableId}:${handId}:${stateVersionAfter}:${actorUserId}:${actionType}`;

  const meta = {
    auditVersion: ACCEPTED_ACTION_AUDIT_VERSION
  };

  if (typeof auditAction.isBot === "boolean") meta.isBot = auditAction.isBot;
  if (normalizeAuditString(auditAction.source ?? auditAction.trigger)) meta.source = normalizeAuditString(auditAction.source ?? auditAction.trigger);
  const stateVersionBefore = normalizeAuditNumber(auditAction.stateVersionBefore);
  if (stateVersionBefore !== null) meta.stateVersionBefore = stateVersionBefore;
  const potTotalBefore = normalizeAuditNumber(auditAction.potTotalBefore);
  if (potTotalBefore !== null) meta.potTotalBefore = potTotalBefore;
  if (potTotalAfter !== null) meta.potTotalAfter = potTotalAfter;
  const currentBetBefore = normalizeAuditNumber(auditAction.currentBetBefore);
  if (currentBetBefore !== null) meta.currentBetBefore = currentBetBefore;
  if (currentBetAfter !== null) meta.currentBetAfter = currentBetAfter;
  const toCall = normalizeAuditNumber(auditAction.toCall);
  if (toCall !== null) meta.toCall = toCall;
  const actorStackBefore = normalizeAuditNumber(auditAction.actorStackBefore);
  if (actorStackBefore !== null) meta.actorStackBefore = actorStackBefore;
  if (actorStackAfter !== null) meta.actorStackAfter = actorStackAfter;

  return {
    tableId,
    version: stateVersionAfter,
    userId: actorUserId,
    actionType,
    amount,
    handId,
    requestId,
    phaseFrom: phaseFrom || null,
    phaseTo: phaseTo || null,
    meta
  };
}

function requireCashTable(row, tableId) {
  requireEvidence(["STANDARD", "CONTINUOUS_BOT"].includes(row?.lifecycle_kind) &&
    !isTournamentTable(tableId), "table_kind_mismatch");
}

export async function maybeWriteSettlementAudit({ tx, tableId, stateVersion, state, klog = () => {}, tournamentWrite = null }) {
  const auditMeta = buildSettlementAuditMeta({ tableId, state });
  if (!auditMeta) {
    return { ok: true, skipped: true };
  }
  const insertedRows = await tx.unsafe(
    `insert into public.poker_actions (table_id, version, user_id, action_type, amount, hand_id, request_id, phase_from, phase_to, meta)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
     on conflict (table_id, hand_id)
       where hand_id is not null
         and btrim(hand_id) <> ''
         and action_type = 'HAND_SETTLED'
     do nothing
     returning id;`,
    [
      tableId,
      stateVersion,
      null,
      HAND_SETTLED_ACTION_TYPE,
      null,
      auditMeta.handId,
      `audit:settlement:${tableId}:${auditMeta.handId}`,
      null,
      "SETTLED",
      auditMeta
    ]
  );
  if (!insertedRows?.[0]?.id) {
    return { ok: true, skipped: true, alreadyApplied: true };
  }
  let tournamentSummary;
  if (tournamentWrite) {
    const { t, entries } = tournamentWrite;
    const expected = settledHand({ rules: t.rules, entries, tableId, state, auditMeta });
    checkPlaces({ entries, handId: auditMeta.handId, decision: expected, before: true });
    const record = tournamentHandRecorder();
    requireEvidence(record, "tournament_recorder_missing");
    const result = await record(tx, { tableId, auditMeta, tournamentWrite, decision: expected });
    requireEvidence(result?.tournamentId === t.id && result.stillIn === expected.stillIn &&
      result.humansLeft === expected.humansLeft && result.finished === expected.finished &&
      result.placesWritten === expected.eliminated.length + (expected.finished ? expected.stillIn : 0));
    tournamentSummary = { stillIn: expected.stillIn, finished: expected.finished };
  } else {
    requireEvidence(!isTournamentTable(tableId), "tournament_context_missing");
    klog("ws_hand_settlement_audit_written", { tableId, handId: auditMeta.handId, stateVersion, actionType: HAND_SETTLED_ACTION_TYPE });
  }
  // #798/#803: daily missions and achievements in one savepoint-protected SQL call; never fails the settlement.
  await recordSettledHandProgress({ tx, tableId, auditMeta, state, klog, tournament: !!tournamentWrite });
  return tournamentSummary ? { ok: true, tournamentSummary } : { ok: true };
}

async function maybeWriteAcceptedActionAudit({ tx, tableId, stateVersion, state, auditAction, klog = () => {} }) {
  const audit = buildAcceptedActionAuditMeta({ tableId, stateVersionAfter: stateVersion, auditAction, nextState: state });
  if (!audit) {
    return { ok: true, skipped: true };
  }

  const insertedRows = await tx.unsafe(
    `insert into public.poker_actions (table_id, version, user_id, action_type, amount, hand_id, request_id, phase_from, phase_to, meta)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
     on conflict (table_id, request_id)
       where request_id is not null
         and btrim(request_id) <> ''
         and action_type in ('FOLD', 'CHECK', 'CALL', 'BET', 'RAISE', 'ALL_IN')
     do nothing
     returning id;`,
    [
      audit.tableId,
      audit.version,
      audit.userId,
      audit.actionType,
      audit.amount,
      audit.handId,
      audit.requestId,
      audit.phaseFrom,
      audit.phaseTo,
      audit.meta
    ]
  );
  if (!insertedRows?.[0]?.id) {
    return { ok: true, skipped: true, alreadyApplied: true };
  }
  return { ok: true };
}

// Deletion waits for a running tournament to close. Its seat continues under
// disconnect rules, including before the worker marks the entry account_deleted.
// The caller holds the table and account lifecycle locks for this transaction.
async function assertHandParticipant(tx, tableId, userId, internalTournamentRollover) {
  try {
    await assertAccountActive(tx, userId);
  } catch (error) {
    if (!internalTournamentRollover || error?.code !== "account_not_active") throw error;
    const [seat] = await tx.unsafe(
      `select 1 from public.poker_tables p
         join public.poker_tournaments t on t.table_id=p.id and t.state='RUNNING'
         join public.poker_tournament_entries e on e.tournament_id=t.id and e.state='ACTIVE'
         join public.poker_seats s on s.table_id=p.id and s.seat_no=e.seat_no and s.user_id=e.user_id
         join auth.users u on u.id=e.user_id
         join public.account_deletion_requests d on d.old_user_id=u.id
        where p.id=$1 and p.lifecycle_kind='TOURNAMENT' and p.status='OPEN'
          and e.user_id=$2 and not e.is_bot and e.place is null
          and s.status='ACTIVE' and not s.is_bot and d.phase in ('preparing','poker')`,
      [tableId, userId]
    );
    if (!seat) throw error;
  }
}

async function maybeWriteHoleCards({ tx, tableId, state, acknowledgement = null, klog = () => {} }) {
  const { handId, rows } = buildHoleCardRows(state);
  if (!tableId || !handId || rows.length === 0) {
    if (tableId || handId) {
      const holeCardsByUserId = state?.holeCardsByUserId;
      klog("ws_hole_cards_persist_skipped", {
        tableId,
        handId: handId || null,
        hasHandId: Boolean(handId),
        hasHoleCardsByUserId: Boolean(holeCardsByUserId && typeof holeCardsByUserId === "object" && !Array.isArray(holeCardsByUserId)),
        playerCount: rows.length
      });
    }
    return { ok: true, skipped: true };
  }
  const fingerprint = buildHoleCardFingerprint(rows);
  if (acknowledgement?.handId === handId && acknowledgement?.fingerprint === fingerprint) {
    return { ok: true, skipped: true, acknowledged: true };
  }
  const placeholders = rows.map((_, index) => `($${index * 4 + 1}, $${index * 4 + 2}, $${index * 4 + 3}, $${index * 4 + 4}::jsonb)`).join(", ");
  const params = rows.flatMap((entry) => [tableId, handId, entry.userId, entry.cards]);
  await tx.unsafe(
    `insert into public.poker_hole_cards (table_id, hand_id, user_id, cards) values ${placeholders} on conflict (table_id, hand_id, user_id) do update set cards = excluded.cards;`,
    params
  );
  klog("ws_hole_cards_persist_written", {
    tableId,
    handId,
    playerCount: rows.length
  });
  return {
    ok: true,
    playerCount: rows.length,
    acknowledgement: { handId, fingerprint }
  };
}

function normalizeReplacementFundings({ replacementFundings, tableId, expectedVersion }) {
  if (replacementFundings === undefined) {
    return { ok: true, supplied: false, fundings: [] };
  }
  if (!Array.isArray(replacementFundings) || replacementFundings.length > MAX_REPLACEMENT_FUNDINGS) {
    return { ok: false, reason: "invalid_replacement_fundings" };
  }
  const seenSeats = new Set();
  const fundings = [];
  for (const value of replacementFundings) {
    const seatNo = Number(value?.seatNo);
    const oldStack = Number(value?.oldStack);
    const targetStack = Number(value?.targetStack);
    const fundingDelta = Number(value?.fundingDelta);
    const fromStateVersion = Number(value?.fromStateVersion);
    const toStateVersion = Number(value?.toStateVersion);
    const oldBotUserId = typeof value?.oldBotUserId === "string" ? value.oldBotUserId.trim() : "";
    const replacementBotUserId = typeof value?.replacementBotUserId === "string" ? value.replacementBotUserId.trim() : "";
    const settledHandId = typeof value?.settledHandId === "string" ? value.settledHandId.trim() : "";
    if (!Number.isInteger(seatNo) || seatNo < 1 || seatNo > MAX_REPLACEMENT_FUNDINGS || seenSeats.has(seatNo)
      || !Number.isInteger(oldStack) || oldStack < 0
      || !Number.isInteger(targetStack) || targetStack <= oldStack
      || !Number.isInteger(fundingDelta) || fundingDelta !== targetStack - oldStack
      || fromStateVersion !== expectedVersion || toStateVersion !== expectedVersion + 1
      || !oldBotUserId || !replacementBotUserId || !settledHandId) {
      return { ok: false, reason: "invalid_replacement_fundings" };
    }
    seenSeats.add(seatNo);
    fundings.push({
      seatNo,
      oldBotUserId,
      replacementBotUserId,
      oldStack,
      targetStack,
      fundingDelta,
      settledHandId,
      fromStateVersion,
      toStateVersion,
      idempotencyKey: `poker:bot-replacement-buyin:v1:${tableId}:${toStateVersion}:${seatNo}`
    });
  }
  fundings.sort((left, right) => left.seatNo - right.seatNo);
  return { ok: true, supplied: true, fundings };
}

function normalizeManagedBotTopUps({ managedBotTopUps, tableId, expectedVersion }) {
  if (managedBotTopUps === undefined) return { ok: true, supplied: false, fundings: [] };
  if (!Array.isArray(managedBotTopUps) || managedBotTopUps.length > MAX_MANAGED_BOT_TOP_UPS) {
    return { ok: false, reason: "invalid_managed_bot_top_ups" };
  }
  const seenSeats = new Set();
  const fundings = [];
  for (const value of managedBotTopUps) {
    const seatNo = Number(value?.seatNo);
    const botUserId = typeof value?.botUserId === "string" ? value.botUserId.trim() : "";
    const botProfile = typeof value?.botProfile === "string" ? value.botProfile.trim().toUpperCase() : "";
    const targetStack = Number(value?.targetStack);
    const fundingDelta = Number(value?.fundingDelta);
    const settledHandId = typeof value?.settledHandId === "string" ? value.settledHandId.trim() : "";
    const fromStateVersion = Number(value?.fromStateVersion);
    const toStateVersion = Number(value?.toStateVersion);
    if (!Number.isInteger(seatNo) || seatNo < 1 || seatNo > MAX_MANAGED_BOT_TOP_UPS || seenSeats.has(seatNo)
      || !botUserId || !botProfile
      || !Number.isInteger(targetStack) || targetStack <= 0
      || fundingDelta !== targetStack
      || !settledHandId
      || fromStateVersion !== expectedVersion
      || toStateVersion !== expectedVersion + 1) {
      return { ok: false, reason: "invalid_managed_bot_top_ups" };
    }
    seenSeats.add(seatNo);
    fundings.push({
      seatNo,
      botUserId,
      botProfile,
      targetStack,
      fundingDelta,
      settledHandId,
      fromStateVersion,
      toStateVersion,
      idempotencyKey: `poker:managed-bot-top-up:v1:${tableId}:${toStateVersion}:${seatNo}`
    });
  }
  fundings.sort((left, right) => left.seatNo - right.seatNo);
  return { ok: true, supplied: true, fundings };
}

function normalizeHumanStackUpdates({ humanStackUpdates, expectedVersion }) {
  if (humanStackUpdates === undefined) return { ok: true, supplied: false, updates: [] };
  if (!Array.isArray(humanStackUpdates) || humanStackUpdates.length > MAX_HUMAN_STACK_UPDATES) {
    return { ok: false, reason: "invalid_human_stack_updates" };
  }
  const seenUsers = new Set();
  const seenSeats = new Set();
  const updates = [];
  for (const value of humanStackUpdates) {
    const userId = typeof value?.userId === "string" ? value.userId.trim() : "";
    const seatNo = Number(value?.seatNo);
    const stack = Number(value?.stack);
    const fromStateVersion = Number(value?.fromStateVersion);
    const toStateVersion = Number(value?.toStateVersion);
    const settledHandId = typeof value?.settledHandId === "string" ? value.settledHandId.trim() : "";
    if (!userId || seenUsers.has(userId) || !Number.isInteger(seatNo) || seatNo < 1 || seatNo > MAX_HUMAN_STACK_UPDATES || seenSeats.has(seatNo)
      || !Number.isInteger(stack) || stack < 0 || fromStateVersion !== expectedVersion || toStateVersion !== expectedVersion + 1 || !settledHandId) {
      return { ok: false, reason: "invalid_human_stack_updates" };
    }
    seenUsers.add(userId);
    seenSeats.add(seatNo);
    updates.push({ userId, seatNo, stack, settledHandId, fromStateVersion, toStateVersion });
  }
  updates.sort((left, right) => left.seatNo - right.seatNo || left.userId.localeCompare(right.userId));
  return { ok: true, supplied: true, updates };
}

function normalizeSettledAccessTransitions({ settledAccessTransitions }) {
  if (settledAccessTransitions === undefined) return { ok: true, supplied: false, transitions: [] };
  if (!Array.isArray(settledAccessTransitions) || settledAccessTransitions.length > MAX_SETTLED_ACCESS_TRANSITIONS) {
    return { ok: false, reason: "invalid_settled_access_transitions" };
  }
  const seenUsers = new Set();
  const transitions = [];
  for (const value of settledAccessTransitions) {
    const userId = typeof value?.userId === "string" ? value.userId.trim() : "";
    const expectedRevision = Number(value?.expectedRevision);
    if (!userId || seenUsers.has(userId) || !Number.isInteger(expectedRevision) || expectedRevision < 1
      || value?.automaticClass !== "SLOW") {
      return { ok: false, reason: "invalid_settled_access_transitions" };
    }
    seenUsers.add(userId);
    transitions.push({ userId, expectedRevision, automaticClass: "SLOW" });
  }
  transitions.sort((left, right) => left.userId.localeCompare(right.userId));
  return { ok: true, supplied: true, transitions };
}

async function writeSettledAccessTransitions({ tx, transitions }) {
  const committed = [];
  for (const transition of transitions) {
    const rows = await tx.unsafe(
      `update public.chips_accounts
          set poker_auto_class = 'SLOW',
              poker_auto_slow_at = coalesce(poker_auto_slow_at, now()),
              poker_access_revision = poker_access_revision + 1,
              poker_access_updated_at = now(),
              poker_access_updated_by = null
        where user_id = $1
          and account_type = 'USER'
          and poker_auto_class = 'NORMAL'
          and poker_access_revision = $2
        returning user_id, poker_access_revision;`,
      [transition.userId, transition.expectedRevision]
    );
    if (Array.isArray(rows) && rows.length === 1) {
      committed.push({ userId: transition.userId, expectedRevision: transition.expectedRevision, alreadyApplied: false });
      continue;
    }
    const currentRows = await tx.unsafe(
      `select poker_auto_class, poker_access_revision
         from public.chips_accounts
        where user_id = $1 and account_type = 'USER'
        limit 1;`,
      [transition.userId]
    );
    const current = currentRows?.[0];
    if (current?.poker_auto_class === "SLOW"
      && Number(current?.poker_access_revision) > transition.expectedRevision) {
      committed.push({ userId: transition.userId, expectedRevision: transition.expectedRevision, alreadyApplied: true });
      continue;
    }
    const error = new Error("settled_access_transition_conflict");
    error.code = "settled_access_transition_conflict";
    throw error;
  }
  return committed;
}

async function writeTableMarkerTransition({ tx, tableId, requested }) {
  if (!requested) return false;
  const rows = await tx.unsafe(
    `update public.poker_tables
        set is_slow_only = true
      where id = $1 and is_slow_only is not true
      returning id;`,
    [tableId]
  );
  if (Array.isArray(rows) && rows.length === 1) return true;
  const currentRows = await tx.unsafe(
    "select is_slow_only from public.poker_tables where id = $1 limit 1;",
    [tableId]
  );
  if (currentRows?.[0]?.is_slow_only === true) return true;
  const error = new Error("table_marker_transition_conflict");
  error.code = "table_marker_transition_conflict";
  throw error;
}

async function writeHumanStackUpdates({ tx, tableId, updates }) {
  const projectedHumanStacks = [];
  for (const update of updates) {
    const rows = await tx.unsafe(
      "update public.poker_seats set stack = $4 where table_id = $1 and user_id = $2 and seat_no = $3 and status = 'ACTIVE' and is_bot = false returning user_id, seat_no, stack;",
      [tableId, update.userId, update.seatNo, update.stack]
    );
    if (!Array.isArray(rows) || rows.length !== 1 || Number(rows[0]?.stack) !== update.stack) {
      const error = new Error("human_stack_projection_conflict");
      error.code = "human_stack_projection_conflict";
      throw error;
    }
    projectedHumanStacks.push({ userId: update.userId, seatNo: update.seatNo, stack: update.stack });
  }
  return projectedHumanStacks;
}

async function writeReplacementFundings({ tx, tableId, fundings, botFundingSystemKey }) {
  if (fundings.length === 0) {
    return [];
  }
  const sourceSystemKey = typeof botFundingSystemKey === "string" ? botFundingSystemKey.trim() : "";
  if (!sourceSystemKey) {
    const error = new Error("replacement_funding_config_invalid");
    error.code = "replacement_funding_config_invalid";
    throw error;
  }
  const escrowSystemKey = `POKER_TABLE:${tableId}`;
  const fundedReplacements = [];
  for (const funding of fundings) {
    const replacedSeats = await tx.unsafe(
      `update public.poker_seats
          set user_id = $4,
              stack = $5,
              status = 'ACTIVE',
              is_bot = true,
              leave_after_hand = false,
              last_seen_at = now(),
              joined_at = now()
        where table_id = $1
          and seat_no = $2
          and user_id = $3
          and status = 'ACTIVE'
          and is_bot = true
        returning seat_no, user_id, stack;`,
      [tableId, funding.seatNo, funding.oldBotUserId, funding.replacementBotUserId, funding.targetStack]
    );
    if (replacedSeats?.length !== 1
      || Number(replacedSeats[0]?.seat_no) !== funding.seatNo
      || String(replacedSeats[0]?.user_id || "") !== funding.replacementBotUserId
      || Number(replacedSeats[0]?.stack) !== funding.targetStack) {
      const error = new Error("replacement_seat_projection_conflict");
      error.code = "replacement_seat_projection_conflict";
      throw error;
    }
    const result = await postTransaction({
      userId: null,
      txType: "TABLE_BUY_IN",
      idempotencyKey: funding.idempotencyKey,
      reference: `BOT_REPLACEMENT_BUY_IN:${tableId}:${funding.toStateVersion}:${funding.seatNo}`,
      description: "Poker bot replacement funding",
      metadata: {
        actor: "BOT",
        reason: "BOT_REPLACEMENT_BUY_IN",
        tableId,
        seatNo: funding.seatNo,
        oldBotUserId: funding.oldBotUserId,
        replacementBotUserId: funding.replacementBotUserId,
        settledHandId: funding.settledHandId,
        fromStateVersion: funding.fromStateVersion,
        toStateVersion: funding.toStateVersion,
        oldStack: funding.oldStack,
        targetStack: funding.targetStack,
        fundingDelta: funding.fundingDelta,
        sourceSystemKey
      },
      entries: [
        {
          accountType: "SYSTEM",
          systemKey: sourceSystemKey,
          amount: -funding.fundingDelta,
          metadata: { reason: "BOT_REPLACEMENT_BUY_IN", tableId, seatNo: funding.seatNo }
        },
        {
          accountType: "ESCROW",
          systemKey: escrowSystemKey,
          amount: funding.fundingDelta,
          metadata: { reason: "BOT_REPLACEMENT_BUY_IN", tableId, seatNo: funding.seatNo }
        }
      ],
      createdBy: null,
      tx
    });
    const transactionId = typeof result?.transaction?.id === "string" ? result.transaction.id : "";
    const payloadHash = typeof result?.transaction?.payload_hash === "string" ? result.transaction.payload_hash : "";
    if (!transactionId || !payloadHash) {
      const error = new Error("replacement_funding_receipt_invalid");
      error.code = "replacement_funding_receipt_invalid";
      throw error;
    }
    fundedReplacements.push({
      seatNo: funding.seatNo,
      idempotencyKey: funding.idempotencyKey,
      fundingDelta: funding.fundingDelta,
      transactionId,
      payloadHash
    });
  }
  return fundedReplacements;
}

async function writeManagedBotTopUps({ tx, tableId, fundings, botFundingSystemKey }) {
  if (fundings.length === 0) return [];
  const sourceSystemKey = typeof botFundingSystemKey === "string" ? botFundingSystemKey.trim() : "";
  if (!sourceSystemKey) throw Object.assign(new Error("managed_bot_top_up_config_invalid"), { code: "managed_bot_top_up_config_invalid" });
  const escrowSystemKey = `POKER_TABLE:${tableId}`;
  const funded = [];
  for (const funding of fundings) {
    const inserted = await tx.unsafe(
      `insert into public.poker_seats
         (table_id, user_id, seat_no, status, is_bot, bot_profile, leave_after_hand, stack, last_seen_at, joined_at)
       values ($1, $2, $3, 'ACTIVE', true, $4, false, $5, now(), now())
       on conflict (table_id, seat_no) do update
         set user_id = excluded.user_id,
             status = 'ACTIVE',
             is_bot = true,
             bot_profile = excluded.bot_profile,
             leave_after_hand = false,
             stack = excluded.stack,
             last_seen_at = now(),
             joined_at = now()
       where poker_seats.is_bot = true and poker_seats.status <> 'ACTIVE'
       returning seat_no;`,
      [tableId, funding.botUserId, funding.seatNo, funding.botProfile, funding.targetStack]
    );
    if (Number(inserted?.[0]?.seat_no) !== funding.seatNo) {
      throw Object.assign(new Error("managed_bot_top_up_seat_conflict"), { code: "managed_bot_top_up_seat_conflict" });
    }
    const result = await postTransaction({
      userId: null,
      txType: "TABLE_BUY_IN",
      idempotencyKey: funding.idempotencyKey,
      reference: `MANAGED_BOT_TOP_UP:${tableId}:${funding.toStateVersion}:${funding.seatNo}`,
      description: "Poker managed bot top-up funding",
      metadata: {
        actor: "BOT",
        reason: "BOT_SEED_BUY_IN",
        lifecycleReason: "MANAGED_BOT_TOP_UP",
        tableId,
        seatNo: funding.seatNo,
        botUserId: funding.botUserId,
        botProfile: funding.botProfile,
        settledHandId: funding.settledHandId,
        fromStateVersion: funding.fromStateVersion,
        toStateVersion: funding.toStateVersion,
        sourceSystemKey
      },
      entries: [
        { accountType: "SYSTEM", systemKey: sourceSystemKey, amount: -funding.fundingDelta, metadata: { reason: "BOT_SEED_BUY_IN", tableId, seatNo: funding.seatNo } },
        { accountType: "ESCROW", systemKey: escrowSystemKey, amount: funding.fundingDelta, metadata: { reason: "BOT_SEED_BUY_IN", tableId, seatNo: funding.seatNo } }
      ],
      createdBy: null,
      tx
    });
    const transactionId = typeof result?.transaction?.id === "string" ? result.transaction.id : "";
    if (!transactionId) throw Object.assign(new Error("managed_bot_top_up_receipt_invalid"), { code: "managed_bot_top_up_receipt_invalid" });
    funded.push({
      seatNo: funding.seatNo,
      botUserId: funding.botUserId,
      fundingDelta: funding.fundingDelta,
      idempotencyKey: funding.idempotencyKey,
      transactionId
    });
  }
  return funded;
}

export function createPersistedStateWriter({ env = process.env, beginSql = beginSqlWs, klog = () => {} } = {}) {
  const holeCardAcknowledgementByTableId = new Map();

  async function writeViaDb({
    tableId,
    expectedVersion,
    nextState,
    privateStateForHoleCards = null,
    acceptedActionAudit = null,
    replacementFundingPlan,
    managedBotTopUpPlan,
    humanStackUpdatePlan,
    settledAccessTransitionPlan,
    tableMarkerTransition,
    botFundingSystemKey = null,
    durableActionPlan,
    meta = null,
    demandRefillBuyIn = null,
    demandRefillPoolClass = null,
  }) {
    let successfulHoleCardWrite = null;
    let recordedHand = null;
    const result = await beginSql(async (tx) => {
      const persistedState = sanitizePersistedState(nextState);
      const holeCardState = normalizeJsonState(privateStateForHoleCards) || {};
      const payload = persistedState;
      const start = ["start_hand", "settled_rollover", "bootstrap", "tournament_table_bootstrap",
        "continuous_bot_table_bootstrap"].includes(meta?.mutationKind);
      const boundary = start || payload.phase === "SETTLED" || meta?.mutationKind === "blind_runout";
      const deletion = env.ACCOUNT_DELETION_ENABLED === "1";
      const lockTable = boundary && (deletion || isTournamentTable(tableId));
      let table;
      if (lockTable) {
        [table] = await tx.unsafe(
          "select id, lifecycle_kind, status from public.poker_tables where id = $1 for update;", [tableId]);
      }
      if (deletion) {
        // Match JOIN/Leave ordering. Internal settlement/bot writers also take
        // the table lock first. Human ACT and new-hand entry require ACTIVE;
        // ongoing trusted settlement remains possible for suspended participants.
        const tables = boundary ? [table].filter(Boolean) : await tx.unsafe("select id from public.poker_tables where id = $1 for update;", [tableId]);
        if (!tables?.length) throw Object.assign(new Error("table_not_found"), { code: "table_not_found" });
        if (["start_hand", "settled_rollover"].includes(meta?.mutationKind)) {
          const participants = ['PREFLOP','FLOP','TURN','RIVER','SHOWDOWN'].includes(holeCardState.phase)
            ? Object.keys(holeCardState.holeCardsByUserId || {}) : [];
          const humans = participants.length ? await tx.unsafe(
            'select user_id from public.poker_seats where table_id=$1 and is_bot=false and user_id=any($2::uuid[]) order by user_id;',
            [tableId,participants]) : [];
          const ids = [...new Set([...humans.map(h=>h.user_id),...(meta.actorUserId ? [meta.actorUserId] : [])])].sort();
          await lockAccountLifecycle(tx,ids);
          const internalTournamentRollover = meta.mutationKind === "settled_rollover"
            && meta.actorUserId == null && !durableActionPlan.supplied && isTournamentTable(tableId);
          for (const id of ids) await assertHandParticipant(tx, tableId, id, internalTournamentRollover);
        }
        if (durableActionPlan.supplied) {
          // handleActCommand derives this identity from connState.session,
          // not frame.payload or the advisory accepted-action audit object.
          await assertAccountActive(tx, durableActionPlan.request.userId);
        }
      }
      if (durableActionPlan.supplied) {
        const reservation = await reserveDurableActionRequest(tx, { tableId, request: durableActionPlan.request });
        if (reservation.outcome !== "reserved") {
          return {
            ok: reservation.outcome === "durable_replay",
            ...reservation
          };
        }
      }
      let tournamentWrite = null;
      if (lockTable) {
        requireEvidence(["STANDARD", "CONTINUOUS_BOT", "TOURNAMENT"].includes(table?.lifecycle_kind) &&
          (table.lifecycle_kind === "TOURNAMENT") === isTournamentTable(tableId), "table_kind_mismatch");
        if (table.lifecycle_kind === "TOURNAMENT") {
          requireEvidence(table.status === "OPEN");
          tournamentWrite = await prepareTournamentWrite(tx, {
            tableId, tournamentId: tournamentTableInfo(tableId)?.tournamentId, next: payload, expectedVersion, start
          });
          if (tournamentWrite.replay) {
            // A durable replay must already have had a committed request row.
            requireEvidence(!durableActionPlan.supplied, "durable_action_state_conflict");
            return { ok: true, newVersion: expectedVersion + 1, alreadyApplied: true };
          }
        }
      }
      const rows = await tx.unsafe(
        "update public.poker_state set version = version + 1, state = $3::jsonb, updated_at = now() where table_id = $1 and version = $2 returning version;",
        [tableId, expectedVersion, payload]
      );
      const newVersion = Number(rows?.[0]?.version);
      if (Number.isInteger(newVersion) && newVersion >= 0) {
        const projectedHumanStacks = await writeHumanStackUpdates({ tx, tableId, updates: humanStackUpdatePlan.updates });
        const settledAccessTransitionsCommitted = await writeSettledAccessTransitions({
          tx,
          transitions: settledAccessTransitionPlan.transitions
        });
        const tableMarkerTransitionCommitted = await writeTableMarkerTransition({
          tx,
          tableId,
          requested: tableMarkerTransition
        });
        // §32: Attempt demand refill before bot funding writes
        if (demandRefillBuyIn && demandRefillPoolClass && botFundingSystemKey
            && getBotFundingSystemKeyForBuyIn(demandRefillBuyIn, { poolClass: demandRefillPoolClass }) === botFundingSystemKey
            && (replacementFundingPlan.fundings.length > 0 || managedBotTopUpPlan.fundings.length > 0)) {
          try {
            const fundings = [...replacementFundingPlan.fundings, ...managedBotTopUpPlan.fundings];
            const totalDebit = fundings.reduce((sum, funding) => sum + funding.fundingDelta, 0);
            const refillResult = await attemptDemandRefill({
              tx,
              buyIn: demandRefillBuyIn,
              poolClass: demandRefillPoolClass,
              fundingDemandId: fundings.map((funding) => funding.idempotencyKey).join("|"),
              requiredDebitCh: totalDebit,
            });
            if (refillResult?.status) {
              klog("ws_demand_refill_settled", {
                tableId,
                status: refillResult.status,
                poolKey: refillResult.poolKey || null,
                amount: refillResult.amount || null,
              });
            }
          } catch (refillError) {
            klog("ws_demand_refill_settled_error", {
              tableId,
              code: refillError?.code || "refill_error",
            });
          }
        }
        const fundedReplacements = await writeReplacementFundings({
          tx,
          tableId,
          fundings: replacementFundingPlan.fundings,
          botFundingSystemKey
        });
        const fundedManagedBotTopUps = await writeManagedBotTopUps({
          tx,
          tableId,
          fundings: managedBotTopUpPlan.fundings,
          botFundingSystemKey
        });
        if (boundary && !lockTable) {
          // No table lock on ordinary cash writes. Check the existing update
          // instead of adding a round trip. A missing registry entry rolls back.
          const [updated] = await tx.unsafe(
            "update public.poker_tables set last_activity_at = now() where id = $1 returning lifecycle_kind;", [tableId]);
          requireCashTable(updated, tableId);
        } else {
          await tx.unsafe("update public.poker_tables set last_activity_at = now() where id = $1;", [tableId]);
        }
        try {
          const holeCardResult = await maybeWriteHoleCards({
            tx,
            tableId,
            state: holeCardState,
            acknowledgement: holeCardAcknowledgementByTableId.get(tableId),
            klog
          });
          successfulHoleCardWrite = holeCardResult.acknowledgement || null;
        } catch (error) {
          const { handId, rows } = buildHoleCardRows(holeCardState);
          klog("ws_hole_cards_persist_failed", {
            tableId,
            handId: handId || persistedState?.handId || null,
            playerCount: rows.length,
            reason: safeHoleCardPersistReason(error)
          });
        }
        try {
          await maybeWriteAcceptedActionAudit({ tx, tableId, stateVersion: newVersion, state: persistedState, auditAction: acceptedActionAudit, klog });
        } catch (error) {
          klog("ws_accepted_action_audit_failed", {
            tableId,
            handId: acceptedActionAudit?.handId ?? persistedState?.handId ?? null,
            requestId: acceptedActionAudit?.requestId ?? null,
            actionType: acceptedActionAudit?.action ?? acceptedActionAudit?.actionType ?? null,
            reason: error?.message || "unknown"
          });
        }
        if (tournamentWrite && !start) {
          const audit = await maybeWriteSettlementAudit({
            tx, tableId, stateVersion: newVersion, state: persistedState, klog, tournamentWrite
          });
          requireEvidence(audit.ok && !audit.skipped && audit.tournamentSummary, "tournament_audit_missing");
          recordedHand = audit.tournamentSummary;
        } else if (!tournamentWrite) {
          try {
            const audit = await maybeWriteSettlementAudit({ tx, tableId, stateVersion: newVersion, state: persistedState, klog });
            if (meta?.mutationKind === "blind_runout" && audit.skipped) throw new Error("blind_runout_missing_settlement");
          } catch (error) {
            klog("ws_hand_settlement_audit_failed", {
              tableId,
              handId: persistedState?.handSettlement?.handId ?? persistedState?.handId ?? null,
              stateVersion: newVersion,
              reason: error?.message || "unknown"
            });
            // A forced runout has no subsequent action to retry a lost elimination.
            if (meta?.mutationKind === "blind_runout") throw error;
          }
        }
        if (durableActionPlan.supplied) {
          await finalizeDurableActionRequest(tx, { tableId, request: durableActionPlan.request });
        }
        return {
          ok: true,
          newVersion,
          ...(durableActionPlan.supplied ? {
            outcome: "committed",
            durableResult: durableActionPlan.request.result
          } : {}),
          ...(replacementFundingPlan.supplied ? {
            tableId,
            expectedVersion,
            replacementFundingCommitted: true,
            fundedReplacements
          } : {}),
          ...(managedBotTopUpPlan.supplied ? {
            tableId,
            expectedVersion,
            managedBotTopUpCommitted: true,
            fundedManagedBotTopUps
          } : {}),
          ...(humanStackUpdatePlan.supplied ? {
            tableId,
            expectedVersion,
            humanStackProjectionCommitted: true,
            projectedHumanStacks
          } : {}),
          ...(settledAccessTransitionPlan.supplied ? {
            settledAccessTransitionsCommitted: true,
            settledAccessTransitionResults: settledAccessTransitionsCommitted
          } : {}),
          ...(tableMarkerTransition ? {
            tableMarkerTransitionCommitted
          } : {})
        };
      }

      requireEvidence(!tournamentWrite);
      if (durableActionPlan.supplied) {
        const error = new Error("durable_action_state_conflict");
        error.code = "durable_action_state_conflict";
        throw error;
      }

      const stateRows = await tx.unsafe("select version, state from public.poker_state where table_id = $1 limit 1;", [tableId]);
      const currentRow = stateRows?.[0];
      if (!currentRow) return { ok: false, reason: "not_found" };
      const currentVersion = Number(currentRow?.version);
      const currentState = sanitizePersistedState(currentRow?.state);
      const equalState = stableStringify(currentState) === stableStringify(sanitizePersistedState(nextState));
      if (equalState) {
        if (boundary && !lockTable) {
          const [cash] = await tx.unsafe("select lifecycle_kind from public.poker_tables where id=$1", [tableId]);
          requireCashTable(cash, tableId);
        }
        const settledAccessTransitionsCommitted = await writeSettledAccessTransitions({
          tx,
          transitions: settledAccessTransitionPlan.transitions
        });
        const tableMarkerTransitionCommitted = await writeTableMarkerTransition({
          tx,
          tableId,
          requested: tableMarkerTransition
        });
        try {
          const holeCardResult = await maybeWriteHoleCards({
            tx,
            tableId,
            state: holeCardState,
            acknowledgement: holeCardAcknowledgementByTableId.get(tableId),
            klog
          });
          successfulHoleCardWrite = holeCardResult.acknowledgement || null;
        } catch (error) {
          const { handId, rows } = buildHoleCardRows(holeCardState);
          klog("ws_hole_cards_persist_failed", {
            tableId,
            handId: handId || currentState?.handId || null,
            playerCount: rows.length,
            reason: safeHoleCardPersistReason(error)
          });
        }
        try {
          await maybeWriteAcceptedActionAudit({ tx, tableId, stateVersion: Number.isInteger(currentVersion) ? currentVersion : expectedVersion, state: currentState, auditAction: acceptedActionAudit, klog });
        } catch (error) {
          klog("ws_accepted_action_audit_failed", {
            tableId,
            handId: acceptedActionAudit?.handId ?? currentState?.handId ?? null,
            requestId: acceptedActionAudit?.requestId ?? null,
            actionType: acceptedActionAudit?.action ?? acceptedActionAudit?.actionType ?? null,
            reason: error?.message || "unknown"
          });
        }
        try {
          await maybeWriteSettlementAudit({ tx, tableId, stateVersion: Number.isInteger(currentVersion) ? currentVersion : expectedVersion, state: currentState, klog });
        } catch (error) {
          klog("ws_hand_settlement_audit_failed", {
            tableId,
            handId: currentState?.handSettlement?.handId ?? currentState?.handId ?? null,
            stateVersion: Number.isInteger(currentVersion) ? currentVersion : expectedVersion,
            reason: error?.message || "unknown"
          });
        }
        return {
          ok: true,
          newVersion: Number.isInteger(currentVersion) ? currentVersion : expectedVersion,
          alreadyApplied: true,
          ...(settledAccessTransitionPlan.supplied ? {
            settledAccessTransitionsCommitted: true,
            settledAccessTransitionResults: settledAccessTransitionsCommitted
          } : {}),
          ...(tableMarkerTransition ? { tableMarkerTransitionCommitted } : {})
        };
      }
      return { ok: false, reason: "conflict", currentVersion: Number.isInteger(currentVersion) ? currentVersion : null };
    }, { env });
    // Emit only after COMMIT. A logging failure cannot undo an accepted move.
    if (result?.ok && recordedHand) {
      try { klog("ws_tournament_hand_recorded", recordedHand); } catch { /* best effort */ }
    }
    if (successfulHoleCardWrite) {
      holeCardAcknowledgementByTableId.set(tableId, successfulHoleCardWrite);
    }
    return result;
  }

  function forgetHoleCardAcknowledgement(tableId) {
    return holeCardAcknowledgementByTableId.delete(tableId);
  }

  async function writeMutation({
    tableId,
    expectedVersion,
    nextState,
    privateStateForHoleCards = null,
    supabaseUrl,
    supabaseServiceRoleKey,
    meta = null,
    acceptedActionAudit = null,
    replacementFundings = undefined,
    managedBotTopUps = undefined,
    humanStackUpdates = undefined,
    settledAccessTransitions = undefined,
    tableMarkerTransition = false,
    botFundingSystemKey = null,
    durableActionRequest = null,
    demandRefillBuyIn = null,
    demandRefillPoolClass = null,
  }) {
    if (!tableId || !Number.isInteger(expectedVersion) || expectedVersion < 0) {
      return { ok: false, reason: "invalid" };
    }
    if (!nextState || typeof nextState !== "object" || Array.isArray(nextState)) {
      return { ok: false, reason: "invalid" };
    }
    const persistedState = sanitizePersistedState(nextState);
    const holeCardPrivateState = privateStateForHoleCards
      ? normalizeJsonState(privateStateForHoleCards)
      : normalizeJsonState(nextState);
    try {
      JSON.stringify(persistedState);
    } catch {
      return { ok: false, reason: "invalid" };
    }
    const replacementFundingPlan = normalizeReplacementFundings({ replacementFundings, tableId, expectedVersion });
    if (!replacementFundingPlan.ok) {
      return { ok: false, reason: replacementFundingPlan.reason };
    }
    const managedBotTopUpPlan = normalizeManagedBotTopUps({ managedBotTopUps, tableId, expectedVersion });
    if (!managedBotTopUpPlan.ok) return { ok: false, reason: managedBotTopUpPlan.reason };
    const humanStackUpdatePlan = normalizeHumanStackUpdates({ humanStackUpdates, expectedVersion });
    if (!humanStackUpdatePlan.ok) return { ok: false, reason: humanStackUpdatePlan.reason };
    const settledAccessTransitionPlan = normalizeSettledAccessTransitions({ settledAccessTransitions });
    if (!settledAccessTransitionPlan.ok) return { ok: false, reason: settledAccessTransitionPlan.reason };
    if (typeof tableMarkerTransition !== "boolean") return { ok: false, reason: "invalid_table_marker_transition" };
    const durableActionPlan = normalizeDurableActionRequest(durableActionRequest, { expectedVersion });
    if (!durableActionPlan.ok) return { ok: false, outcome: "invalid", reason: durableActionPlan.reason };
    if (replacementFundingPlan.fundings.length > 0 || managedBotTopUpPlan.fundings.length > 0) {
      const sourceSystemKey = typeof botFundingSystemKey === "string" ? botFundingSystemKey.trim() : "";
      if (!sourceSystemKey) {
        return { ok: false, reason: "replacement_funding_config_invalid" };
      }
    }

    try {
      const forcedFailureKind = typeof env.WS_TEST_PERSIST_FAIL_KIND === "string" ? env.WS_TEST_PERSIST_FAIL_KIND.trim() : "";
      if (forcedFailureKind && forcedFailureKind === String(meta?.mutationKind || "")) {
        return { ok: false, reason: "conflict" };
      }
      if (env.WS_PERSISTED_STATE_FILE) {
        if (env.ACCOUNT_DELETION_ENABLED === "1") return {ok:false,reason:"deletion_requires_sql_runtime"};
        if (durableActionPlan.supplied) {
          return { ok: false, outcome: "failure", reason: "durable_action_store_unavailable" };
        }
        if (replacementFundingPlan.fundings.length > 0 || managedBotTopUpPlan.fundings.length > 0
          || settledAccessTransitionPlan.transitions.length > 0 || tableMarkerTransition) {
          return { ok: false, reason: "ledger_unavailable" };
        }
        return writePersistedTableToFile({
          filePath: env.WS_PERSISTED_STATE_FILE,
          tableId,
          expectedVersion,
          nextState: persistedState,
          humanStackUpdates: humanStackUpdatePlan.updates
        });
      }
      if (!env.SUPABASE_DB_URL && !supabaseUrl && !supabaseServiceRoleKey) {
        return { ok: false, reason: "config_missing" };
      }
      return await writeViaDb({
        tableId,
        expectedVersion,
        nextState: persistedState,
        privateStateForHoleCards: holeCardPrivateState,
        acceptedActionAudit,
        replacementFundingPlan,
        managedBotTopUpPlan,
        humanStackUpdatePlan,
        settledAccessTransitionPlan,
        tableMarkerTransition,
        botFundingSystemKey,
        durableActionPlan,
        meta,
        demandRefillBuyIn,
        demandRefillPoolClass,
      });
    } catch (error) {
      if (isTournamentTable(tableId) || error?.code === "table_kind_mismatch") {
        const reason = error?.code === "account_not_active" ? "account_not_active"
          : error?.code === "durable_action_state_conflict" ? "conflict" : "db_error";
        const code = ["table_kind_mismatch", "tournament_result_mismatch", "tournament_slot_busy",
          "tournament_audit_missing", "tournament_recorder_missing"].includes(error?.code) ? error.code : reason;
        klog("ws_persisted_state_write_error", { stage: "tournament_write", code });
        return { ok: false, ...(durableActionPlan.supplied ? { outcome: "failure" } : {}), reason };
      }
      klog("ws_persisted_state_write_error", {
        tableId,
        expectedVersion,
        reason: "db_error",
        message: error?.message || "unknown",
        ...(meta && typeof meta === "object" ? meta : {})
      });
      const stateConflict = error?.code === "durable_action_state_conflict";
      const replacementSeatProjectionConflict = error?.code === "replacement_seat_projection_conflict";
      const settledAccessTransitionConflict = error?.code === "settled_access_transition_conflict";
      const tableMarkerTransitionConflict = error?.code === "table_marker_transition_conflict";
      const sourceSystemKey = typeof botFundingSystemKey === "string" ? botFundingSystemKey.trim() : "";
      const boundedBankrollExhausted = (replacementFundingPlan.fundings.length > 0 || managedBotTopUpPlan.fundings.length > 0)
        && CONFIGURED_POKER_POOL_KEYS.has(sourceSystemKey)
        && isInsufficientFundsError(error);
      return {
        ok: false,
        ...(durableActionPlan.supplied ? { outcome: "failure" } : {}),
        reason: error?.code === "account_not_active" ? "account_not_active" : boundedBankrollExhausted
          ? "bot_bounded_bankroll_exhausted"
          : replacementSeatProjectionConflict ? "replacement_seat_projection_conflict"
            : settledAccessTransitionConflict ? "settled_access_transition_conflict"
              : tableMarkerTransitionConflict ? "table_marker_transition_conflict"
                : (stateConflict ? "conflict" : "db_error"),
        message: error?.message || "unknown"
      };
    }
  }

  async function readDurableActionRequest({ tableId, userId, requestId, payloadHash }) {
    const identity = normalizeDurableActionIdentity({ userId, requestId, payloadHash });
    if (!tableId || !identity) {
      return { outcome: "invalid", reason: "invalid_durable_action_request" };
    }
    if (!env.SUPABASE_DB_URL || env.WS_PERSISTED_STATE_FILE) {
      return { outcome: "failure", reason: "durable_action_store_unavailable" };
    }
    try {
      return await beginSql(async (tx) => {
        const row = await readDurableActionRow(tx, { tableId, userId: identity.userId, requestId: identity.requestId });
        return classifyDurableActionRow(row, identity.payloadHash);
      }, { env });
    } catch (error) {
      klog("ws_durable_action_read_error", { tableId, reason: "db_error", message: error?.message || "unknown" });
      return { outcome: "failure", reason: "db_error" };
    }
  }

  return { writeMutation, readDurableActionRequest, forgetHoleCardAcknowledgement };
}
