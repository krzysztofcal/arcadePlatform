import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { EventEmitter } from "node:events";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import net from "node:net";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { pokerTierPolicyRows } from "../tests/helpers/poker-tier-policy-fixture.mjs";
import { getBotFundingSystemKeyForBuyIn } from "../shared/poker-domain/table-economy.mjs";
import { makeBotUserId } from "../shared/poker-domain/bots.mjs";
import { dealHoleCards, deriveDeck, toCardCodes } from "./poker/shared/poker-primitives.mjs";
import { createDisconnectCleanupRuntime } from "./poker/runtime/disconnect-cleanup.mjs";
import { createConnState } from "./poker/runtime/conn-state.mjs";
import { createReactionTimers, shouldObservePersistedReactionMutation } from "./poker/runtime/reaction-timers.mjs";
import {
  acknowledgeTransportEvidence,
  beginTransportTermination,
  decideTransportWatchdogAction,
  markTransportPingSent
} from "./poker/runtime/transport-watchdog.mjs";
import {
  buildPokerLogPayload,
  listClassifiedPokerLogEvents,
  POKER_LOG_CATEGORIES,
  POKER_LOG_SEVERITIES,
  resolvePokerLogPolicy,
  serializePokerLogPayload
} from "./poker/observability/poker-log-policy.mjs";
import { createPokerActivityCounters, createPokerLogRuntimeControl } from "./poker/observability/poker-log-runtime-control.mjs";
import { buildBootstrappedPokerState } from "./poker/engine/poker-engine.mjs";
import { loadBotClaimsRecoveryExecutorIfInactive } from "./poker/persistence/bot-claims-recovery-adapter.mjs";
import {
  normalizeContinuousBotProfile,
  tableMatchesContinuousBotProfile
} from "./poker/persistence/continuous-bot-table-repository.mjs";
import { createContinuousBotTableSupervisor } from "./poker/runtime/continuous-bot-table-supervisor.mjs";
import { handleContinuousBotRotationAtSettled } from "./poker/runtime/continuous-bot-table-rotation.mjs";
import {
  isManagedReplacementSeatProjectionConflict,
  retireManagedTableAfterReplacementConflict
} from "./poker/runtime/continuous-bot-retirement.mjs";
import { createTableManager } from "./poker/table/table-manager.mjs";

const FIXED_RANDOM_BOT_AUTOPLAY_ADAPTER_URL = new URL(
  "./poker/runtime/accepted-bot-autoplay-adapter.fixed-random.fixture.mjs",
  import.meta.url
).href;

test("reaction timers are delayed, single-pending per bot, concurrent across bots, revalidated, replay-safe, and cleanup-safe", () => {
  const scheduled = [];
  const timers = createReactionTimers({
    setTimer(callback, delayMs) {
      const timer = { callback, delayMs, cancelled: false, unref() {} };
      scheduled.push(timer);
      return timer;
    },
    clearTimer(timer) { timer.cancelled = true; }
  });
  const emitted = [];
  let classifierCalls = 0;
  let current = { handId: "hand-1", botUserId: "bot-1", botSeatNo: 3 };
  const maybeSchedule = (botUserId = current.botUserId) => {
    if (timers.hasPendingReaction("table-1", botUserId)) return false;
    classifierCalls += 1;
    const expected = { ...current, botUserId };
    return timers.scheduleReaction({
      tableId: "table-1",
      botUserId,
      delayMs: 300,
      validate: () => current.handId === expected.handId
        && current.botSeatNo === expected.botSeatNo,
      emit: () => emitted.push(expected)
    });
  };

  assert.equal(maybeSchedule(), true);
  assert.deepEqual(emitted, [], "reaction must not emit synchronously");
  assert.equal(maybeSchedule(), false);
  assert.equal(classifierCalls, 1, "one bot must not reserve a second pending reaction");
  assert.equal(maybeSchedule("bot-2"), true, "another bot may schedule concurrently at the same table");
  timers.clearPendingReactions();
  assert.equal(scheduled[0].cancelled, true);
  assert.equal(scheduled[1].cancelled, true);
  assert.equal(maybeSchedule(), true, "disabling reactions can cancel pending work immediately");
  scheduled[2].callback();
  assert.deepEqual(emitted, [{ handId: "hand-1", botUserId: "bot-1", botSeatNo: 3 }]);
  assert.equal(maybeSchedule("bot-2"), true);
  scheduled[3].callback();
  assert.deepEqual(emitted, [
    { handId: "hand-1", botUserId: "bot-1", botSeatNo: 3 },
    { handId: "hand-1", botUserId: "bot-2", botSeatNo: 3 }
  ]);

  assert.equal(maybeSchedule(), true);
  current = { ...current, handId: "hand-2" };
  scheduled[4].callback();
  assert.equal(emitted.length, 2, "stale hand/seat ownership must suppress emission");

  const turn = { handId: "hand-2", userId: "human-1", startedAt: 100, deadlineAt: 1_100 };
  const originalDeadline = turn.deadlineAt;
  let hurryUpCount = 0;
  timers.scheduleTurnObserver({
    tableId: "table-1",
    delayMs: 800,
    validate: () => turn.handId === "hand-2" && turn.userId === "human-1"
      && turn.startedAt === 100 && turn.deadlineAt === 1_100,
    onDue: () => { hurryUpCount += 1; }
  });
  turn.userId = "human-2";
  scheduled[5].callback();
  assert.equal(hurryUpCount, 0);
  assert.equal(turn.deadlineAt, originalDeadline, "turn observer must never mutate gameplay timing");

  timers.scheduleReaction({ tableId: "table-1", botUserId: "bot-1", delayMs: 300, validate: () => true, emit: () => emitted.push("late-1") });
  timers.scheduleReaction({ tableId: "table-1", botUserId: "bot-2", delayMs: 300, validate: () => true, emit: () => emitted.push("late-2") });
  timers.scheduleTurnObserver({ tableId: "table-1", delayMs: 800, validate: () => true, onDue: () => { hurryUpCount += 1; } });
  const reactionTimers = [scheduled[6], scheduled[7]];
  const turnTimer = scheduled[8];
  timers.clearTable("table-1");
  assert.equal(reactionTimers.every((timer) => timer.cancelled), true);
  assert.equal(turnTimer.cancelled, true);
  reactionTimers.forEach((timer) => timer.callback());
  turnTimer.callback();
  assert.equal(emitted.some((entry) => typeof entry === "string" && entry.startsWith("late")), false);
  assert.equal(hurryUpCount, 0);

  assert.equal(shouldObservePersistedReactionMutation({ ok: true, outcome: "committed" }), true);
  assert.equal(shouldObservePersistedReactionMutation({ ok: true, outcome: "durable_replay" }), false);
});

test("continuous bot profile validation accepts desired counts up to 100", () => {
  const valid = normalizeContinuousBotProfile({
    profile_key: "CONTINUOUS_BOT_DEFAULT",
    enabled: true,
    desired_table_count: 1,
    min_bot_count: 2,
    target_bot_count: 3,
    max_bot_count: 3,
    rotation_interval_seconds: 900,
    postpone_interval_seconds: 300,
    small_blind: 1,
    big_blind: 2,
    max_seats: 6
  });
  assert.equal(valid?.desiredTableCount, 1);
  assert.equal(valid?.targetBotCount, 3);
  assert.equal(normalizeContinuousBotProfile({ ...valid, profile_key: "OTHER" }), null);
  assert.equal(normalizeContinuousBotProfile({
    profile_key: "CONTINUOUS_BOT_DEFAULT",
    enabled: true,
    desired_table_count: 101,
    min_bot_count: 2,
    target_bot_count: 3,
    max_bot_count: 3,
    rotation_interval_seconds: 900,
    postpone_interval_seconds: 300,
    small_blind: 1,
    big_blind: 2,
    max_seats: 6
  }), null);
  const maxProfile = normalizeContinuousBotProfile({
    profile_key: "CONTINUOUS_BOT_DEFAULT",
    enabled: true,
    desired_table_count: 100,
    min_bot_count: 2,
    target_bot_count: 3,
    max_bot_count: 3,
    rotation_interval_seconds: 900,
    postpone_interval_seconds: 300,
    small_blind: 1,
    big_blind: 2,
    max_seats: 6
  }, { maxDesiredTables: 100 });
  assert.equal(maxProfile?.desiredTableCount, 100);
});

test("continuous bot profile comparison accepts Postgres stringified jsonb stakes", () => {
  const profile = normalizeContinuousBotProfile({
    profile_key: "CONTINUOUS_BOT_DEFAULT",
    enabled: true,
    desired_table_count: 1,
    min_bot_count: 2,
    target_bot_count: 3,
    max_bot_count: 3,
    rotation_interval_seconds: 900,
    postpone_interval_seconds: 300,
    small_blind: 1,
    big_blind: 2,
    max_seats: 6
  });

  assert.equal(tableMatchesContinuousBotProfile({
    managed_profile_key: "CONTINUOUS_BOT_DEFAULT",
    max_players: 6,
    stakes: "{\"sb\":1,\"bb\":2}"
  }, profile), true);
  assert.equal(tableMatchesContinuousBotProfile({
    managed_profile_key: "CONTINUOUS_BOT_DEFAULT",
    max_players: 6,
    stakes: "{\"sb\":5,\"bb\":10}"
  }, profile), false);
  assert.equal(normalizeContinuousBotProfile({
    profile_key: "CONTINUOUS_BOT_DEFAULT",
    enabled: true,
    desired_table_count: 1,
    min_bot_count: 2,
    target_bot_count: 3,
    max_bot_count: 3,
    rotation_interval_seconds: 900,
    postpone_interval_seconds: 300,
    small_blind: 5,
    big_blind: 10,
    max_seats: 6
  }), null);
});

test("continuous bot supervisor coalesces overlapping sweeps and activates each table once", async () => {
  let release;
  let calls = 0;
  const activated = [];
  const repository = {
    reconcile: async () => {
      calls += 1;
      if (calls === 1) await new Promise((resolve) => { release = resolve; });
      return {
        ok: true,
        profile: { profileKey: "CONTINUOUS_BOT_DEFAULT" },
        createdTableIds: calls === 1 ? ["table-a"] : [],
        activeTableIds: ["table-a"],
        retirementTableIds: []
      };
    }
  };
  const supervisor = createContinuousBotTableSupervisor({
    repository,
    onCreatedTable: async ({ tableId }) => {
      activated.push(tableId);
      return { ok: true };
    }
  });
  const first = supervisor.sweep();
  const overlapping = await supervisor.sweep();
  assert.equal(overlapping.skipped, true);
  release();
  await first;
  await supervisor.sweep();
  assert.equal(calls, 2);
  assert.deepEqual(activated, ["table-a"]);
  supervisor.stop();
});

test("continuous bot supervisor status separates timer state from the last sweep result", async () => {
  const supervisor = createContinuousBotTableSupervisor({
    repository: {
      reconcile: async () => ({ ok: true, profile: { profileKey: "CONTINUOUS_BOT_DEFAULT" }, createdTableIds: [], activeTableIds: [], retirementTableIds: [] })
    }
  });

  assert.deepEqual(supervisor.status(), {
    started: false,
    sweepInProgress: false,
    lastSweepStartedAt: null,
    lastSweepFinishedAt: null,
    lastSweepResult: null,
    lastError: null
  });
  await supervisor.sweep();
  const afterSweep = supervisor.status();
  assert.equal(afterSweep.sweepInProgress, false);
  assert.equal(afterSweep.lastSweepResult.ok, true);
  assert.equal(typeof afterSweep.lastSweepStartedAt, "string");
  assert.equal(typeof afterSweep.lastSweepFinishedAt, "string");
});

test("continuous bot supervisor forwards a newly scheduled rotation once", async () => {
  const scheduled = [];
  let reconcileCount = 0;
  const repository = {
    reconcile: async () => {
      reconcileCount += 1;
      return {
        ok: true,
        profile: { profileKey: "CONTINUOUS_BOT_DEFAULT" },
        createdTableIds: [],
        activeTableIds: ["table-rotation"],
        retirementTableIds: [],
        rotationScheduledTableIds: reconcileCount === 1 ? ["table-rotation"] : [],
        rotationDueAtByTableId: reconcileCount === 1
          ? { "table-rotation": "2026-07-29T12:15:00.000Z" }
          : {}
      };
    }
  };
  const supervisor = createContinuousBotTableSupervisor({
    repository,
    onCreatedTable: async () => ({ ok: true }),
    onRotationScheduled: async (event) => {
      scheduled.push(event);
      return { ok: true };
    }
  });

  await supervisor.sweep();
  await supervisor.sweep();

  assert.deepEqual(scheduled, [{
    tableId: "table-rotation",
    profile: { profileKey: "CONTINUOUS_BOT_DEFAULT" },
    rotationDueAt: "2026-07-29T12:15:00.000Z"
  }]);
  supervisor.stop();
});

test("managed settled rotation closes a due bots-only table exactly once", async () => {
  const calls = { close: 0, retry: 0, logs: [] };
  const result = await handleContinuousBotRotationAtSettled({
    tableId: "managed-rotation-close",
    phase: "SETTLED",
    nowMs: 1_000,
    tableMeta: {
      lifecycleKind: "CONTINUOUS_BOT",
      managedProfileKey: "CONTINUOUS_BOT_DEFAULT",
      rotationDueAtMs: 900
    },
    tableManager: {
      hasActiveHumanMember: () => false,
      hasConnectedHumanPresence: () => false
    },
    applyInactiveCleanupAndBroadcast: async (input) => {
      calls.close += 1;
      assert.equal(input.requestId, "continuous-bot-table-close:managed-rotation-close");
      return { ok: true, changed: true, closed: true };
    },
    scheduleSettledRolloverRetry: () => { calls.retry += 1; },
    klog: (eventName) => calls.logs.push(eventName)
  });

  assert.deepEqual(result, {
    handled: true,
    result: { ok: true, changed: true, closed: true }
  });
  assert.deepEqual(calls, {
    close: 1,
    retry: 0,
    logs: [
      "ws_continuous_bot_table_rotation_evaluated",
      "ws_continuous_bot_table_rotation_started",
      "ws_continuous_bot_table_rotation_completed"
    ]
  });
});

test("managed settled rotation postpones durably for a present human and lets rollover continue", async () => {
  const calls = { postpone: [], runtimeDue: [], close: 0, retry: 0 };
  const result = await handleContinuousBotRotationAtSettled({
    tableId: "managed-rotation-human",
    phase: "SETTLED",
    nowMs: 1_000,
    tableMeta: {
      lifecycleKind: "CONTINUOUS_BOT",
      managedProfileKey: "CONTINUOUS_BOT_DEFAULT",
      rotationDueAtMs: 900
    },
    tableManager: {
      hasActiveHumanMember: () => true,
      hasConnectedHumanPresence: () => false,
      setTableRotationDueAt: (tableId, dueAtMs) => {
        const normalizedDueAtMs = typeof dueAtMs === "string" ? Date.parse(dueAtMs) : dueAtMs;
        calls.runtimeDue.push([tableId, normalizedDueAtMs]);
        return { ok: true, rotationDueAtMs: normalizedDueAtMs };
      }
    },
    continuousBotTableRepository: {
      currentProfile: () => ({ postponeIntervalSeconds: 300 }),
      postponeRotation: async (tableId, dueAt) => {
        calls.postpone.push([tableId, dueAt]);
        return { ok: true, changed: true, rotationDueAt: dueAt };
      }
    },
    applyInactiveCleanupAndBroadcast: async () => {
      calls.close += 1;
      return { ok: true, changed: true, closed: true };
    },
    scheduleSettledRolloverRetry: () => { calls.retry += 1; }
  });

  assert.equal(result.handled, false);
  assert.equal(result.postponed, true);
  assert.equal(result.rotationDueAtMs, 301_000);
  assert.deepEqual(calls.runtimeDue, [["managed-rotation-human", 301_000]]);
  assert.equal(calls.postpone.length, 1);
  assert.equal(calls.close, 0);
  assert.equal(calls.retry, 0);
});

test("managed settled rotation preserves retry when postponement persistence fails", async () => {
  const retries = [];
  const result = await handleContinuousBotRotationAtSettled({
    tableId: "managed-rotation-postpone-failure",
    phase: "SETTLED",
    nowMs: 1_000,
    attempt: 2,
    generationKey: "managed-rotation-postpone-failure:4:hand",
    tableMeta: {
      lifecycleKind: "CONTINUOUS_BOT",
      managedProfileKey: "CONTINUOUS_BOT_DEFAULT",
      rotationDueAtMs: 900
    },
    tableManager: {
      hasActiveHumanMember: () => false,
      hasConnectedHumanPresence: () => true
    },
    continuousBotTableRepository: {
      currentProfile: () => ({ postponeIntervalSeconds: 300 }),
      postponeRotation: async () => ({ ok: false, reason: "db_unavailable" })
    },
    scheduleSettledRolloverRetry: (input) => retries.push(input)
  });

  assert.deepEqual(result, {
    handled: true,
    result: { ok: false, changed: false, reason: "db_unavailable", retryable: true }
  });
  assert.deepEqual(retries, [{
    tableId: "managed-rotation-postpone-failure",
    generationKey: "managed-rotation-postpone-failure:4:hand",
    attempt: 3
  }]);
});

test("continuous rotation does not run before SETTLED or for a normal table", async () => {
  let close = 0;
  const base = {
    tableId: "normal-table",
    nowMs: 1_000,
    tableMeta: {
      lifecycleKind: "STANDARD",
      managedProfileKey: null,
      rotationDueAtMs: 900
    },
    tableManager: {
      hasActiveHumanMember: () => false,
      hasConnectedHumanPresence: () => false
    },
    applyInactiveCleanupAndBroadcast: async () => {
      close += 1;
      return { ok: true, changed: true, closed: true };
    }
  };
  assert.equal((await handleContinuousBotRotationAtSettled({ ...base, phase: "SETTLED" })).handled, false);
  assert.equal((await handleContinuousBotRotationAtSettled({
    ...base,
    tableId: "managed-live-hand",
    phase: "TURN",
    tableMeta: {
      lifecycleKind: "CONTINUOUS_BOT",
      managedProfileKey: "CONTINUOUS_BOT_DEFAULT",
      rotationDueAtMs: 900
    }
  })).handled, false);
  assert.equal(close, 0);
});

test("continuous bot supervisor calls onRotationScheduled for a newly created table after onCreatedTable", async () => {
  const calls = [];
  const newTableId = "table-new-rotation";
  const deadline = "2026-07-29T12:15:00.000Z";
  const repository = {
    reconcile: async () => ({
      ok: true,
      profile: { profileKey: "CONTINUOUS_BOT_DEFAULT" },
      createdTableIds: [newTableId],
      activeTableIds: [newTableId],
      retirementTableIds: [],
      rotationScheduledTableIds: [newTableId],
      rotationDueAtByTableId: { [newTableId]: deadline }
    })
  };
  const supervisor = createContinuousBotTableSupervisor({
    repository,
    onCreatedTable: async (event) => {
      calls.push({ kind: "created", event });
      return { ok: true };
    },
    onRotationScheduled: async (event) => {
      calls.push({ kind: "rotationScheduled", event });
      return { ok: true };
    }
  });

  await supervisor.sweep();

  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], {
    kind: "created",
    event: { tableId: newTableId, profile: { profileKey: "CONTINUOUS_BOT_DEFAULT" }, created: true }
  });
  assert.deepEqual(calls[1], {
    kind: "rotationScheduled",
    event: { tableId: newTableId, profile: { profileKey: "CONTINUOUS_BOT_DEFAULT" }, rotationDueAt: deadline }
  });
  supervisor.stop();
});

test("replacement projection conflict eligibility is limited to managed replacement funding", () => {
  assert.equal(isManagedReplacementSeatProjectionConflict({
    managedContinuousTable: true,
    replacementFundingCount: 1,
    persisted: { ok: false, reason: "replacement_seat_projection_conflict" }
  }), true);
  assert.equal(isManagedReplacementSeatProjectionConflict({
    managedContinuousTable: false,
    replacementFundingCount: 1,
    persisted: { ok: false, reason: "replacement_seat_projection_conflict" }
  }), false);
  assert.equal(isManagedReplacementSeatProjectionConflict({
    managedContinuousTable: true,
    replacementFundingCount: 0,
    persisted: { ok: false, reason: "replacement_seat_projection_conflict" }
  }), false);
  assert.equal(isManagedReplacementSeatProjectionConflict({
    managedContinuousTable: true,
    replacementFundingCount: 1,
    persisted: { ok: false, reason: "conflict" }
  }), false);
});

test("replacement projection conflict closes a managed table once when no human remains", async () => {
  const calls = { request: 0, restore: 0, close: 0, retry: 0 };
  const result = await retireManagedTableAfterReplacementConflict({
    tableId: "managed-close",
    generationKey: "managed-close:7:hand",
    attempt: 0,
    requestRetirement: async () => {
      calls.request += 1;
      if (calls.request > 1) return { ok: false, reason: "managed_table_not_found" };
      return { ok: true, changed: true };
    },
    restoreTableFromPersisted: async () => {
      calls.restore += 1;
      return { ok: true };
    },
    scheduleSettledRolloverRetry: () => { calls.retry += 1; },
    broadcastStateSnapshots: () => {},
    hasActiveHumanMember: () => false,
    hasConnectedHumanPresence: () => false,
    applyInactiveCleanupAndBroadcast: async (args) => {
      calls.close += 1;
      assert.deepEqual(args, {
        tableId: "managed-close",
        requestId: "continuous-bot-table-close:managed-close",
        logPrefix: "ws_continuous_bot_table_retirement"
      });
      return { ok: true, changed: true, closed: true };
    }
  });
  assert.deepEqual(result, { ok: true, changed: true, closed: true });
  assert.deepEqual(calls, { request: 1, restore: 1, close: 1, retry: 0 });
  const replay = await retireManagedTableAfterReplacementConflict({
    tableId: "managed-close",
    generationKey: "managed-close:7:hand",
    attempt: 1,
    requestRetirement: async () => {
      calls.request += 1;
      return { ok: false, reason: "managed_table_not_found" };
    },
    restoreTableFromPersisted: async () => {
      calls.restore += 1;
      return { ok: true };
    },
    scheduleSettledRolloverRetry: () => { calls.retry += 1; },
    broadcastStateSnapshots: () => {},
    hasActiveHumanMember: () => false,
    hasConnectedHumanPresence: () => false,
    applyInactiveCleanupAndBroadcast: async () => {
      calls.close += 1;
      return { ok: true, changed: true, closed: true };
    }
  });
  assert.deepEqual(replay, { ok: false, reason: "managed_table_not_found" });
  assert.deepEqual(calls, { request: 2, restore: 1, close: 1, retry: 0 });
});

test("replacement projection conflict defers retirement while a human is present", async () => {
  const calls = { request: 0, restore: 0, close: 0, retry: [] };
  let humanPresent = true;
  const dependencies = {
    tableId: "managed-deferred",
    generationKey: "managed-deferred:8:hand",
    attempt: 2,
    requestRetirement: async () => {
      calls.request += 1;
      return { ok: true, changed: calls.request === 1 };
    },
    restoreTableFromPersisted: async () => {
      calls.restore += 1;
      return { ok: true };
    },
    scheduleSettledRolloverRetry: (...args) => { calls.retry.push(args); },
    broadcastStateSnapshots: () => {},
    hasActiveHumanMember: () => humanPresent,
    hasConnectedHumanPresence: () => false,
    applyInactiveCleanupAndBroadcast: async () => {
      calls.close += 1;
      return { ok: true, changed: true, closed: true };
    }
  };
  const result = await retireManagedTableAfterReplacementConflict(dependencies);
  assert.deepEqual(result, {
    ok: true,
    changed: false,
    deferred: true,
    reason: "managed_retirement_human_present",
    retryable: true
  });
  assert.deepEqual(calls, {
    request: 1,
    restore: 1,
    close: 0,
    retry: [["managed-deferred", "managed-deferred:8:hand", 3]]
  });

  humanPresent = false;
  const closed = await retireManagedTableAfterReplacementConflict({
    ...dependencies,
    attempt: 3
  });
  assert.deepEqual(closed, { ok: true, changed: true, closed: true });
  assert.equal(calls.request, 2);
  assert.equal(calls.restore, 2);
  assert.equal(calls.close, 1);
});

test("replacement projection conflict keeps the existing retry when retirement persistence fails", async () => {
  const calls = { restore: 0, due: 0, retry: 0, close: 0 };
  const result = await retireManagedTableAfterReplacementConflict({
    tableId: "managed-retirement-write-failure",
    generationKey: "managed-retirement-write-failure:9:hand",
    attempt: 1,
    requestRetirement: async () => ({ ok: false, reason: "retirement_request_failed" }),
    restoreTableFromPersisted: async () => {
      calls.restore += 1;
      return { ok: true };
    },
    markTableRotationDue: () => { calls.due += 1; },
    scheduleSettledRolloverRetry: () => { calls.retry += 1; },
    broadcastStateSnapshots: () => {},
    hasActiveHumanMember: () => false,
    hasConnectedHumanPresence: () => false,
    applyInactiveCleanupAndBroadcast: async () => {
      calls.close += 1;
      return { ok: true, changed: true, closed: true };
    }
  });
  assert.deepEqual(result, { ok: false, reason: "retirement_request_failed" });
  assert.deepEqual(calls, { restore: 0, due: 0, retry: 0, close: 0 });
});

test("replacement projection conflict resumes durable retirement after restore failure", async () => {
  const calls = { request: 0, due: [], retry: [] };
  const result = await retireManagedTableAfterReplacementConflict({
    tableId: "managed-restore-retry",
    generationKey: "managed-restore-retry:10:hand",
    attempt: 3,
    requestRetirement: async () => {
      calls.request += 1;
      return { ok: true, changed: false };
    },
    restoreTableFromPersisted: async () => ({ ok: false, reason: "restore_failed" }),
    markTableRotationDue: (...args) => { calls.due.push(args); },
    scheduleSettledRolloverRetry: (...args) => { calls.retry.push(args); },
    broadcastStateSnapshots: () => {},
    hasActiveHumanMember: () => false,
    hasConnectedHumanPresence: () => false,
    applyInactiveCleanupAndBroadcast: async () => ({ ok: true, changed: true, closed: true })
  });
  assert.deepEqual(result, {
    ok: true,
    changed: false,
    deferred: true,
    reason: "managed_retirement_restore_pending",
    retryable: true
  });
  assert.equal(calls.request, 1);
  assert.equal(calls.due.length, 1);
  assert.equal(calls.due[0][0], "managed-restore-retry");
  assert.equal(Number.isFinite(calls.due[0][1]), true);
  assert.deepEqual(calls.retry, [["managed-restore-retry", "managed-restore-retry:10:hand", 4]]);
});

async function listProductionModuleFiles(rootPath) {
  const stat = await fs.stat(rootPath);
  if (stat.isFile()) return [rootPath];
  const files = [];
  for (const entry of await fs.readdir(rootPath, { withFileTypes: true })) {
    const entryPath = path.join(rootPath, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "fixtures") continue;
      files.push(...await listProductionModuleFiles(entryPath));
      continue;
    }
    if (
      entry.isFile()
      && entry.name.endsWith(".mjs")
      && !entry.name.endsWith(".test.mjs")
      && !entry.name.endsWith(".fixture.mjs")
    ) {
      files.push(entryPath);
    }
  }
  return files;
}

test("poker log policy classifies every production WS poker event", async () => {
  const wsRoot = path.dirname(fileURLToPath(import.meta.url));
  const sourceRoots = [
    path.join(wsRoot, "server.mjs"),
    path.join(wsRoot, "poker"),
    path.join(wsRoot, "..", "shared", "poker-domain")
  ];
  const sourceFiles = (await Promise.all(sourceRoots.map(listProductionModuleFiles))).flat();
  const literalEvents = new Set();
  const dynamicPrefixes = new Set();
  const dynamicSuffixes = new Set();
  let hasAutoplayFallbackChoice = false;

  for (const sourceFile of sourceFiles) {
    const source = await fs.readFile(sourceFile, "utf8");
    const literalPattern = /\b(?:audit|klog|klogSafe|klogVerbose|klogBotAutoplayVerbose|logVerbose)\(\s*["']((?:ws|poker|shared|chips)_[a-z0-9_]+)["']/g;
    let match;
    while ((match = literalPattern.exec(source))) {
      literalEvents.add(match[1]);
    }
    const prefixPattern = /logPrefix:\s*"([a-z0-9_]+)"/g;
    while ((match = prefixPattern.exec(source))) {
      dynamicPrefixes.add(match[1]);
    }
    const suffixPattern = /\$\{logPrefix\}_([a-z0-9_]+)/g;
    while ((match = suffixPattern.exec(source))) {
      dynamicSuffixes.add(match[1]);
    }
    if (
      source.includes('"ws_bot_autoplay_fallback_action"')
      && source.includes('"ws_bot_autoplay_no_fallback_action"')
    ) {
      hasAutoplayFallbackChoice = true;
      literalEvents.add("ws_bot_autoplay_fallback_action");
      literalEvents.add("ws_bot_autoplay_no_fallback_action");
    }
  }

  const missing = [...literalEvents]
    .filter((eventName) => !resolvePokerLogPolicy(eventName, { ok: true, changed: true }).classified)
    .sort();
  assert.deepEqual(missing, []);
  assert.equal(hasAutoplayFallbackChoice, true);

  for (const prefix of dynamicPrefixes) {
    for (const suffix of dynamicSuffixes) {
      assert.equal(
        resolvePokerLogPolicy(`${prefix}_${suffix}`, { ok: true, changed: true }).classified,
        true,
        `dynamic event ${prefix}_${suffix} must be classified`
      );
    }
  }

  const catalogWithoutConditionalEvents = new Set(listClassifiedPokerLogEvents());
  const sourceWithoutConditionalEvents = new Set(literalEvents);
  sourceWithoutConditionalEvents.delete("ws_table_janitor_result");
  assert.deepEqual(
    [...catalogWithoutConditionalEvents].filter((eventName) => !sourceWithoutConditionalEvents.has(eventName)),
    []
  );
});

test("poker activity drains anonymous counters, excludes idle seats and emits only numeric windows at ERROR", () => {
  let ms = 1000;
  const counters = createPokerActivityCounters(() => ms);
  const event = "ws_poker_activity_summary";
  const control = createPokerLogRuntimeControl({ env: {} });
  assert.equal(control.shouldEmit("ws_listening"), false);
  const seats = [
    { userId: "fresh", status: "OUT_OF_CHIPS" },
    { userId: "idle", status: "OUT_OF_CHIPS" },
    { userId: "bot", status: "OUT_OF_CHIPS", isBot: true },
    { userId: "active", status: "ACTIVE" }
  ];
  const stacks = { fresh: 100, idle: 0, bot: 100, active: 100 };
  counters.firstSettlement(seats, stacks, new Date(ms - 1).toISOString(), seats);
  counters.firstSettlement(seats, stacks, new Date(ms).toISOString(), seats.slice(1, 3));
  ms += 300000;
  const idle = counters.drain();
  assert.equal(idle.humanHands, 0);
  assert.equal(idle.busts, 0);
  assert.equal(control.shouldEmit(event, idle), true);
  assert.equal(control.shouldEmit(event, { ...idle, tableId: "private" }), false);
  assert.equal(control.shouldEmit(event, { ...idle, busts: "private" }), false);
  counters.guestJoined();
  counters.accountJoined();
  counters.accepted(true);
  counters.accepted(false);
  counters.firstSettlement(seats, stacks, new Date(ms).toISOString(), seats);
  counters.rejected();
  counters.rejected();
  ms += 300000;
  assert.deepEqual(buildPokerLogPayload(event, counters.drain()), {
    fromMs: 301000, toMs: 601000, guestJoins: 1, accountJoins: 1, busts: 1,
    guestActions: 1, accountActions: 1, humanHands: 1, rejectedResults: 2, severity: "INFO", category: "gameplay"
  });
  assert.deepEqual(counters.drain(), { ...idle, fromMs: ms, toMs: ms });
});

test("poker log policy owns envelope metadata and preserves compatibility for unknown events", () => {
  assert.deepEqual(POKER_LOG_SEVERITIES, ["DEBUG", "INFO", "WARN", "ERROR"]);
  assert.equal(new Set(POKER_LOG_CATEGORIES).size, POKER_LOG_CATEGORIES.length);

  const artifactPayload = buildPokerLogPayload("ws_artifact_start", {
    releaseSha: "abc123",
    severity: "ERROR",
    category: "ledger"
  });
  assert.deepEqual(artifactPayload, {
    releaseSha: "abc123",
    severity: "INFO",
    category: "deployment"
  });

  assert.deepEqual(
    resolvePokerLogPolicy("ws_table_janitor_result", { ok: true, changed: false, status: "seat_missing" }),
    { severity: "DEBUG", category: "janitor", classified: true }
  );
  assert.deepEqual(
    resolvePokerLogPolicy("ws_table_janitor_result", { ok: false, changed: false }),
    { severity: "ERROR", category: "janitor", classified: true }
  );
  assert.deepEqual(
    resolvePokerLogPolicy("future_legacy_event"),
    { severity: "UNSPECIFIED", category: null, classified: false }
  );
  assert.deepEqual(
    buildPokerLogPayload("future_legacy_event", { ok: true }),
    { ok: true, severity: "UNSPECIFIED", category: null }
  );
});

test("managed continuous human removal is DEBUG-gated and janitor errors remain visible", () => {
  const success = {
    ok: true,
    changed: true,
    status: "managed_continuous_human_removed"
  };
  assert.deepEqual(
    resolvePokerLogPolicy("ws_table_janitor_result", success),
    { severity: "DEBUG", category: "janitor", classified: true }
  );

  const control = createPokerLogRuntimeControl({
    env: { WS_POKER_LOG_LEVEL: "ERROR" },
    setTimer: () => ({ unref() {} }),
    clearTimer: () => {}
  });
  assert.equal(control.shouldEmit("ws_table_janitor_result", success), false);
  control.enable({ scope: "category", category: "janitor", ttlMs: 60_000 });
  assert.equal(control.shouldEmit("ws_table_janitor_result", success), true);

  const failure = {
    ok: false,
    changed: false,
    status: "cleanup_failed"
  };
  assert.deepEqual(
    resolvePokerLogPolicy("ws_table_janitor_result", failure),
    { severity: "ERROR", category: "janitor", classified: true }
  );
  assert.equal(control.shouldEmit("ws_table_janitor_result", failure), true);
});

test("poker log serialization failures use a safe classified fallback", () => {
  const circularPayload = {};
  circularPayload.self = circularPayload;
  assert.deepEqual(
    JSON.parse(serializePokerLogPayload("ws_state_persist_failed", circularPayload)),
    {
      serializationError: true,
      severity: "ERROR",
      category: "persistence"
    }
  );

  const throwingPayload = {};
  Object.defineProperty(throwingPayload, "value", {
    enumerable: true,
    get() {
      throw new Error("getter_failed");
    }
  });
  assert.deepEqual(
    JSON.parse(serializePokerLogPayload("ws_restore_failed", throwingPayload)),
    {
      serializationError: true,
      severity: "ERROR",
      category: "recovery"
    }
  );

  const circularJanitorPayload = {
    ok: true,
    changed: false,
    status: "seat_missing"
  };
  circularJanitorPayload.self = circularJanitorPayload;
  assert.deepEqual(
    JSON.parse(serializePokerLogPayload("ws_table_janitor_result", circularJanitorPayload)),
    {
      serializationError: true,
      severity: "DEBUG",
      category: "janitor"
    }
  );
});

test("poker log runtime control isolates DEBUG scopes, preserves ERROR, and expires overrides", () => {
  let nowMs = Date.parse("2026-07-28T12:00:00Z");
  const audits = [];
  const timers = new Set();
  const control = createPokerLogRuntimeControl({
    env: { WS_POKER_LOG_LEVEL: "INFO" },
    now: () => nowMs,
    setTimer: (fn) => {
      const timer = { fn, unref() {} };
      timers.add(timer);
      return timer;
    },
    clearTimer: (timer) => timers.delete(timer),
    audit: (event, payload) => audits.push({ event, payload })
  });
  const tableA = "11111111-1111-4111-8111-111111111111";
  const tableB = "22222222-2222-4222-8222-222222222222";

  assert.equal(control.shouldEmit("ws_state_persist_start", { tableId: tableA }), false);
  assert.equal(control.shouldEmit("ws_state_persist_failed", { tableId: tableA }), true);
  assert.equal(control.mayBuildDebugPayload("ws_state_persist_start"), false);
  assert.equal(control.mayBuildDebugPayload("ws_table_janitor_result"), false);
  control.enable({ scope: "table", tableId: tableA, ttlMs: 60_000 });
  let tableAFactoryCalls = 0;
  let tableBFactoryCalls = 0;
  const buildDebugPayload = (tableId, factory) => {
    if (control.mayBuildDebugPayload("ws_state_persist_start", { tableId })) factory();
  };
  buildDebugPayload(tableB, () => {
    tableBFactoryCalls += 1;
  });
  buildDebugPayload(tableA, () => {
    tableAFactoryCalls += 1;
  });
  assert.equal(tableBFactoryCalls, 0);
  assert.equal(tableAFactoryCalls, 1);
  assert.equal(control.mayBuildDebugPayload("ws_state_persist_start"), false);
  assert.equal(control.shouldEmit("ws_state_persist_start", { tableId: tableA }), true);
  assert.equal(control.shouldEmit("ws_state_persist_start", { tableId: tableB }), false);
  control.enable({ scope: "category", category: "autoplay", ttlMs: 120_000 });
  assert.equal(
    control.mayBuildDebugPayload("ws_bot_autoplay_loop_start", { tableId: tableB }),
    true
  );
  assert.equal(control.shouldEmit("ws_bot_autoplay_loop_start", { tableId: tableB }), true);
  assert.equal(control.shouldEmit("ws_restore_start", { tableId: tableB }), false);
  control.enable({ scope: "global", ttlMs: 180_000 });
  assert.equal(control.mayBuildDebugPayload("ws_restore_start", { tableId: tableB }), true);
  assert.equal(control.shouldEmit("ws_restore_start", { tableId: tableB }), true);
  control.disable({ scope: "global" });
  assert.equal(control.shouldEmit("ws_restore_start", { tableId: tableB }), false);

  nowMs += 61_000;
  for (const timer of [...timers]) timer.fn();
  assert.equal(control.shouldEmit("ws_state_persist_start", { tableId: tableA }), false);
  assert.equal(audits.some(({ event }) => event === "ws_poker_debug_override_expired"), true);
  assert.equal(control.disable({ scope: "table", tableId: tableA }).overrides.length, 1);
});

test("poker log runtime control rejects invalid scopes, TTLs, categories, and table capacity", () => {
  const invalidConfig = createPokerLogRuntimeControl({
    env: { WS_POKER_LOG_LEVEL: "anything" },
    setTimer: () => ({ unref() {} }),
    clearTimer: () => {}
  });
  assert.equal(invalidConfig.defaultLevel, "ERROR");
  assert.equal(invalidConfig.invalidConfiguredLevel, true);

  const defaultConfig = createPokerLogRuntimeControl({
    env: {},
    setTimer: () => ({ unref() {} }),
    clearTimer: () => {}
  });
  assert.equal(defaultConfig.defaultLevel, "ERROR");

  const control = createPokerLogRuntimeControl({
    tableOverrideLimit: 1,
    setTimer: () => ({ unref() {} }),
    clearTimer: () => {}
  });
  assert.throws(() => control.enable({ scope: "global", ttlMs: 1 }), /invalid_ttl/);
  assert.throws(() => control.enable({ scope: "category", category: "anything", ttlMs: 60_000 }), /invalid_category/);
  assert.throws(() => control.enable({ scope: "user", ttlMs: 60_000 }), /invalid_scope/);
  control.enable({ scope: "table", tableId: "guest_one", ttlMs: 60_000 });
  assert.throws(
    () => control.enable({ scope: "table", tableId: "guest_two", ttlMs: 60_000 }),
    /table_override_capacity/
  );
});

test("poker log runtime control canonicalizes table override identifiers", () => {
  const control = createPokerLogRuntimeControl({
    env: { WS_POKER_LOG_LEVEL: "INFO" },
    setTimer: () => ({ unref() {} }),
    clearTimer: () => {}
  });
  const uppercaseTableId = "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA";
  const lowercaseTableId = uppercaseTableId.toLowerCase();

  const enabled = control.enable({
    scope: "table",
    tableId: uppercaseTableId,
    ttlMs: 60_000
  });
  assert.equal(enabled.overrides[0].tableId, lowercaseTableId);
  assert.equal(
    control.mayBuildDebugPayload("ws_state_persist_start", { tableId: lowercaseTableId }),
    true
  );
  assert.equal(
    control.shouldEmit("ws_state_persist_start", { tableId: lowercaseTableId }),
    true
  );
  assert.equal(control.disable({ scope: "table", tableId: lowercaseTableId }).overrides.length, 0);
});

test("bot claims recovery stops when a socket appears while the executor is loading", async () => {
  let activePresence = false;
  let loadCalls = 0;
  const executor = await loadBotClaimsRecoveryExecutorIfInactive({
    hasActivePresence: () => activePresence,
    loadExecutor: async () => {
      loadCalls += 1;
      activePresence = true;
      return () => {
        throw new Error("recovery must not execute");
      };
    },
  });

  assert.equal(loadCalls, 1);
  assert.equal(executor, null);
});

test("transport watchdog keeps one pending probe and terminates at the timeout boundary", () => {
  const connState = createConnState();

  const first = decideTransportWatchdogAction(connState, { nowMs: 1_000, timeoutMs: 60_000 });
  assert.equal(first.action, "ping");
  assert.equal(markTransportPingSent(connState, first.nowMs), true);

  const beforeBoundary = decideTransportWatchdogAction(connState, { nowMs: 60_999, timeoutMs: 60_000 });
  assert.deepEqual(beforeBoundary, { action: "noop", reason: "probe_pending", ageMs: 59_999 });
  assert.equal(markTransportPingSent(connState, 60_999), false, "a pending probe must not be replaced");

  assert.equal(acknowledgeTransportEvidence(connState), true);
  assert.equal(connState.pendingTransportPingSentAtMs, null);

  const second = decideTransportWatchdogAction(connState, { nowMs: 61_000, timeoutMs: 60_000 });
  assert.equal(second.action, "ping");
  assert.equal(markTransportPingSent(connState, second.nowMs), true);

  const atBoundary = decideTransportWatchdogAction(connState, { nowMs: 121_000, timeoutMs: 60_000 });
  assert.deepEqual(atBoundary, { action: "terminate", reason: "pong_timeout", ageMs: 60_000 });
  assert.equal(connState.transportTerminationStarted, true);

  const afterBoundaryState = createConnState();
  assert.equal(markTransportPingSent(afterBoundaryState, 1_000), true);
  assert.deepEqual(
    decideTransportWatchdogAction(afterBoundaryState, { nowMs: 61_001, timeoutMs: 60_000 }),
    { action: "terminate", reason: "pong_timeout", ageMs: 60_001 }
  );
});

test("transport watchdog ignores late pong and message evidence after termination starts", () => {
  const connState = createConnState();
  assert.equal(markTransportPingSent(connState, 1_000), true);
  assert.equal(
    decideTransportWatchdogAction(connState, { nowMs: 61_001, timeoutMs: 60_000 }).action,
    "terminate"
  );

  assert.equal(acknowledgeTransportEvidence(connState), false);
  assert.equal(connState.pendingTransportPingSentAtMs, 1_000);
  assert.deepEqual(
    decideTransportWatchdogAction(connState, { nowMs: 70_000, timeoutMs: 60_000 }),
    { action: "noop", reason: "termination_started" }
  );
  assert.equal(beginTransportTermination(connState), false, "termination must remain idempotent");
});

test("transport watchdog keeps an auto-pong client connected", async () => {
  const { port, child } = await createServer({
    env: {
      NODE_ENV: "test",
      WS_TRANSPORT_PONG_TIMEOUT_MS: "75"
    }
  });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.equal(ws.readyState, WebSocket.OPEN);

    sendFrame(ws, {
      version: "1.0",
      type: "hello",
      requestId: "req-watchdog-healthy",
      ts: "2026-02-28T00:00:00Z",
      payload: { supportedVersions: ["1.0"] }
    });
    const helloAck = await nextMessage(ws);
    assert.equal(helloAck.type, "helloAck");
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("transport watchdog terminates a silent autoPong false client exactly once", async () => {
  const { port, child } = await createServer({
    env: {
      NODE_ENV: "test",
      WS_TRANSPORT_PONG_TIMEOUT_MS: "75"
    }
  });
  let output = "";
  child.stdout.on("data", (chunk) => {
    output += String(chunk);
  });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port, { autoPong: false });
    let closeCount = 0;
    ws.on("close", () => {
      closeCount += 1;
    });

    await waitForSocketClose(ws);
    await new Promise((resolve) => setTimeout(resolve, 100));

    assert.equal(closeCount, 1);
    assert.equal(
      output.split("ws_transport_watchdog_terminated").length - 1,
      1,
      "one unresponsive socket should emit one terminal watchdog event"
    );
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("transport watchdog leaves a seat connected when another table socket stays healthy", async () => {
  const secret = "watchdog-multi-secret";
  const userId = "watchdog_multi_user";
  const tableId = "table_watchdog_multi";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "OPEN" },
      seatRows: [{ user_id: userId, seat_no: 2, status: "ACTIVE", is_bot: false, stack: 123 }],
      stateRow: {
        version: 4,
        state: {
          tableId,
          handId: "hand_watchdog_multi",
          phase: "PREFLOP",
          turnUserId: userId,
          stacks: { [userId]: 123 }
        }
      }
    }
  };
  const { port, child } = await createServer({
    env: {
      NODE_ENV: "test",
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TRANSPORT_PONG_TIMEOUT_MS: "500",
      WS_PRESENCE_TTL_MS: "5000",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });
  try {
    await waitForListening(child, 5000);
    const token = makeHs256Jwt({ secret, sub: userId });
    const staleSocket = await connectClient(port, { autoPong: false });
    await hello(staleSocket);
    await auth(staleSocket, token, "auth-watchdog-multi-a");
    sendFrame(staleSocket, {
      version: "1.0",
      type: "table_join",
      requestId: "join-watchdog-multi-a",
      ts: "2026-02-28T00:00:02Z",
      payload: { tableId }
    });
    await nextMessageOfType(staleSocket, "commandResult");

    const healthySocket = await connectClient(port);
    await hello(healthySocket);
    await auth(healthySocket, token, "auth-watchdog-multi-b");
    sendFrame(healthySocket, {
      version: "1.0",
      type: "resync",
      requestId: "resync-watchdog-multi-b",
      ts: "2026-02-28T00:00:03Z",
      payload: { tableId }
    });
    const beforeTermination = await nextMessageOfType(healthySocket, "table_state");
    assert.deepEqual(beforeTermination.payload.members, [{ userId, seat: 2 }]);

    await waitForSocketClose(staleSocket, 3000);

    sendFrame(healthySocket, {
      version: "1.0",
      type: "resync",
      requestId: "resync-watchdog-multi-after",
      ts: "2026-02-28T00:00:04Z",
      payload: { tableId }
    });
    const afterTermination = await nextMessageOfType(healthySocket, "table_state");
    assert.deepEqual(afterTermination.payload.members, [{ userId, seat: 2 }]);
    assert.equal(afterTermination.payload.stacks[userId], 123);
    healthySocket.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("transport watchdog allows reconnect within grace with the same seat and stack", async () => {
  const secret = "watchdog-reconnect-secret";
  const userId = "watchdog_reconnect_user";
  const tableId = "table_watchdog_reconnect";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "OPEN" },
      seatRows: [{ user_id: userId, seat_no: 3, status: "ACTIVE", is_bot: false, stack: 147 }],
      stateRow: {
        version: 6,
        state: {
          tableId,
          handId: "hand_watchdog_reconnect",
          phase: "PREFLOP",
          turnUserId: userId,
          stacks: { [userId]: 147 }
        }
      }
    }
  };
  const { port, child } = await createServer({
    env: {
      NODE_ENV: "test",
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TRANSPORT_PONG_TIMEOUT_MS: "500",
      WS_PRESENCE_TTL_MS: "5000",
      WS_SEATED_RECONNECT_GRACE_MS: "5000",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });
  try {
    await waitForListening(child, 5000);
    const token = makeHs256Jwt({ secret, sub: userId });
    const staleSocket = await connectClient(port, { autoPong: false });
    await hello(staleSocket);
    await auth(staleSocket, token, "auth-watchdog-reconnect-a");
    sendFrame(staleSocket, {
      version: "1.0",
      type: "table_join",
      requestId: "join-watchdog-reconnect-a",
      ts: "2026-02-28T00:00:02Z",
      payload: { tableId }
    });
    await nextMessageOfType(staleSocket, "commandResult");
    await waitForSocketClose(staleSocket, 3000);

    const reconnectedSocket = await connectClient(port);
    await hello(reconnectedSocket);
    await auth(reconnectedSocket, token, "auth-watchdog-reconnect-b");
    sendFrame(reconnectedSocket, {
      version: "1.0",
      type: "resync",
      requestId: "resync-watchdog-reconnect-b",
      ts: "2026-02-28T00:00:03Z",
      payload: { tableId }
    });
    const reconnectedState = await nextMessageOfType(reconnectedSocket, "table_state");
    assert.deepEqual(reconnectedState.payload.members, [{ userId, seat: 3 }]);
    assert.equal(reconnectedState.payload.stacks[userId], 147);
    reconnectedSocket.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal bot reaction admin endpoint requires its token and fails closed outside WS Preview", async () => {
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: "internal-preview-token",
      WS_BOT_REACTION_MIN_MS: "",
      WS_BOT_REACTION_MAX_MS: "",
      WS_AUTHORITATIVE_JOIN_ENABLED: "1",
      SUPABASE_STAGE_PROJECT_REF: "stage-project-ref",
      SUPABASE_URL: "https://stage-project-ref.supabase.co",
      SUPABASE_DB_URL: "postgresql://postgres.stage-project-ref:password@aws-0-eu-central-1.pooler.supabase.com:6543/postgres"
    }
  });
  try {
    await waitForListening(child, 5000);
    const unauthorized = await fetch(`http://127.0.0.1:${port}/internal/admin/bot-reaction`);
    assert.equal(unauthorized.status, 401);

    const blocked = await fetch(`http://127.0.0.1:${port}/internal/admin/bot-reaction`, {
      headers: { authorization: "Bearer internal-preview-token" }
    });
    assert.equal(blocked.status, 403);
    assert.deepEqual(await blocked.json(), { error: "preview_only" });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal poker log control requires auth and exposes bounded no-store enable/disable state", async () => {
  const token = "internal-log-control-token";
  const adminUserId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-log-control`;
  try {
    await waitForListening(child, 5000);
    assert.equal((await fetch(url)).status, 401);

    const headers = {
      authorization: `Bearer ${token}`,
      "content-type": "application/json"
    };
    const initial = await fetch(url, { headers });
    assert.equal(initial.status, 200);
    assert.equal(initial.headers.get("cache-control"), "no-store");
    assert.deepEqual((await initial.json()).overrides, []);

    const enabled = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        operation: "enable",
        scope: "table",
        category: null,
        tableId: "guest_runtime_debug",
        ttlMs: 60_000,
        adminUserId
      })
    });
    assert.equal(enabled.status, 200);
    assert.equal((await enabled.json()).overrides[0].tableId, "guest_runtime_debug");

    const disabled = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        operation: "disable",
        scope: "table",
        category: null,
        tableId: "guest_runtime_debug",
        adminUserId
      })
    });
    assert.equal(disabled.status, 200);
    assert.deepEqual((await disabled.json()).overrides, []);

    const invalid = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        operation: "enable",
        scope: "global",
        category: null,
        tableId: null,
        ttlMs: 1,
        adminUserId
      })
    });
    assert.equal(invalid.status, 400);
    assert.deepEqual(await invalid.json(), { error: "invalid_ttl" });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal poker maintenance route is token-protected and does not expose a public browser path", async () => {
  const token = "internal-maintenance-token";
  const holdFile = path.join(await fs.mkdtemp(path.join(os.tmpdir(), "ws-hold-")), "hold-new-hands");
  await fs.writeFile(holdFile, "");
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "preview",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO",
      WS_POKER_NEW_HANDS_HOLD_FILE: holdFile
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-maintenance`;
  try {
    await waitForListening(child, 5000);
    assert.equal((await fetch(url)).status, 401);
    const authorized = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    assert.equal(authorized.status, 503);
    const newHandsHold = {
      configured: true, active: true, drain: false, loadedHandsInProgress: 0, tableCommandsInFlight: 0, stateWritesInFlight: 0,
      supervisorSweepInProgress: false, dbHandsInProgress: null, dbVersionMismatches: null, dbFinancialIssues: null, restartSafe: false
    };
    assert.deepEqual(await authorized.json(), { ok: false, error: "continuous_maintenance_unavailable", newHandsHold });
    await fs.writeFile(holdFile, "drain\n");
    const draining = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    // Without persisted state to compare, a restart is never reported safe.
    assert.deepEqual((await draining.json()).newHandsHold, { ...newHandsHold, drain: true });
    await fs.rm(holdFile);
    const released = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    assert.deepEqual((await released.json()).newHandsHold, { ...newHandsHold, active: false });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("Production maintenance status retains its existing contract without Preview human counters", async () => {
  const token = "production-status-fixture-token";
  const { port, child } = await createServer({ env: {
    POKER_WS_INTERNAL_TOKEN: token, WS_DEPLOY_ENVIRONMENT: "production", SUPABASE_DB_URL: "", WS_POKER_LOG_LEVEL: "INFO"
  } });
  try {
    await waitForListening(child, 5000);
    const response = await fetch(`http://127.0.0.1:${port}/internal/admin/poker-maintenance`, {
      headers: { authorization: `Bearer ${token}` }
    });
    const { newHandsHold } = await response.json();
    assert.equal(Object.hasOwn(newHandsHold, "humanMemberTables"), false);
    assert.equal(Object.hasOwn(newHandsHold, "connectedHumanTables"), false);
  } finally {
    child.kill("SIGTERM"); await waitForExit(child);
  }
});

test("internal poker access mutation route requires the internal token and rejects unauthorized callers", async () => {
  const token = "internal-access-refresh-token";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "preview",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-access-refresh`;
  const userId = "00000000-0000-4000-8000-000000000010";
  try {
    await waitForListening(child, 5000);
    assert.equal((await fetch(url, { method: "POST", body: JSON.stringify({ userId }) })).status, 401);
    const badUser = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ userId: "not-a-uuid", override: "AUTO", expectedRevision: 1 })
    });
    assert.equal(badUser.status, 400);
    assert.deepEqual(await badUser.json(), { error: "invalid_user_id", reason: "invalid_user_id" });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal poker access mutation route returns 503 when the WS database is unavailable", async () => {
  const token = "internal-access-db-unavailable-token";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "preview",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-access-refresh`;
  const userId = "00000000-0000-4000-8000-000000000010";
  try {
    await waitForListening(child, 5000);
    const response = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({
        userId,
        override: "FORCE_RESTRICTED",
        expectedRevision: 7,
        actorId: "00000000-0000-4000-8000-000000000001"
      })
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      ok: false,
      reason: "database_unavailable",
      failClosed: false,
      phase: "mutate",
      userId
    });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal poker access mutation route rejects missing or invalid actorId with 400", async () => {
  const token = "internal-access-invalid-actor-token";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "preview",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-access-refresh`;
  const userId = "00000000-0000-4000-8000-000000000010";
  try {
    await waitForListening(child, 5000);
    const missing = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ userId, override: "FORCE_RESTRICTED", expectedRevision: 7 })
    });
    assert.equal(missing.status, 400);
    assert.deepEqual(await missing.json(), {
      ok: false,
      reason: "invalid_actor_id",
      failClosed: false,
      phase: "mutate",
      userId
    });

    const invalid = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ userId, override: "FORCE_RESTRICTED", expectedRevision: 7, actorId: "not-a-uuid" })
    });
    assert.equal(invalid.status, 400);
    assert.deepEqual(await invalid.json(), {
      ok: false,
      reason: "invalid_actor_id",
      failClosed: false,
      phase: "mutate",
      userId
    });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal poker maintenance route rejects an unknown WS environment before GET or POST", async () => {
  const token = "internal-maintenance-environment-token";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "unknown",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-maintenance`;
  const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
  try {
    await waitForListening(child, 5000);
    const getResponse = await fetch(url, { headers });
    assert.equal(getResponse.status, 503);
    assert.deepEqual(await getResponse.json(), { error: "environment_not_allowed" });
    const postResponse = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        operation: "reconcile",
        actorUserId: "00000000-0000-4000-8000-000000000010",
        requestId: "unknown-environment-request"
      })
    });
    assert.equal(postResponse.status, 503);
    assert.deepEqual(await postResponse.json(), { error: "environment_not_allowed" });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal poker maintenance route keeps the Production desired-table cap", async () => {
  const token = "internal-production-maintenance-token";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "production",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-maintenance`;
  try {
    await waitForListening(child, 5000);
    const response = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({
        operation: "set_desired_state",
        enabled: true,
        desiredTableCount: 100,
        actorUserId: "00000000-0000-4000-8000-000000000010",
        requestId: "production-cap-request"
      })
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_desired_table_count" });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal poker maintenance route validates the extended bot-count payload before the repository boundary", async () => {
  const token = "internal-extended-maintenance-token";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "preview",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/poker-maintenance`;
  const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
  try {
    await waitForListening(child, 5000);
    const accepted = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        operation: "set_desired_state",
        enabled: true,
        desiredTableCount: 1,
        minBotCount: 1,
        targetBotCount: 1,
        maxBotCount: 1,
        actorUserId: "00000000-0000-4000-8000-000000000010",
        requestId: "extended-profile-request"
      })
    });
    assert.equal(accepted.status, 400);
    assert.deepEqual(await accepted.json(), { error: "profile_update_failed" });

    const invalid = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        operation: "set_desired_state",
        enabled: true,
        desiredTableCount: 1,
        minBotCount: 2,
        targetBotCount: 1,
        maxBotCount: 1,
        actorUserId: "00000000-0000-4000-8000-000000000010",
        requestId: "invalid-extended-profile-request"
      })
    });
    assert.equal(invalid.status, 400);
    assert.deepEqual(await invalid.json(), { error: "invalid_bot_count_order" });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("internal VPS metrics route is token-protected, read-only, and returns runtime context", async () => {
  const token = "internal-vps-metrics-token";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: token,
      WS_DEPLOY_ENVIRONMENT: "preview",
      SUPABASE_DB_URL: "",
      WS_POKER_LOG_LEVEL: "INFO"
    }
  });
  const url = `http://127.0.0.1:${port}/internal/admin/vps-metrics`;
  try {
    await waitForListening(child, 5000);
    assert.equal((await fetch(url)).status, 401);

    const response = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    assert.equal(body.environment, "preview");
    assert.equal(typeof body.measuredAt, "string");
    assert.equal(typeof body.runtime.hostLogicalCpuCount, "number");
    assert.equal(typeof body.runtime.wsUptimeSeconds, "number");
    assert.equal(Object.prototype.hasOwnProperty.call(body, "status"), false);

    const queryResponse = await fetch(`${url}?refresh=1`, {
      headers: { authorization: `Bearer ${token}` }
    });
    assert.equal(queryResponse.status, 400);
    assert.deepEqual(await queryResponse.json(), { error: "query_not_supported" });
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const address = srv.address();
      const port = address && typeof address === "object" ? address.port : null;
      srv.close((err) => {
        if (err) return reject(err);
        if (!port) return reject(new Error("Port allocation failed"));
        resolve(port);
      });
    });
    srv.on("error", reject);
  });
}

function waitForListening(proc, timeoutMs) {
  return new Promise((resolve, reject) => {
    const stdoutChunks = [];
    const stderrChunks = [];

    const summarize = (chunks) => {
      const joined = chunks.join("");
      if (!joined) {
        return "<empty>";
      }
      return joined.slice(-4000);
    };

    const cleanup = () => {
      clearTimeout(timer);
      proc.stdout.off("data", onStdout);
      proc.stderr.off("data", onStderr);
      proc.off("exit", onExit);
    };

    const onStdout = (buf) => {
      const text = String(buf);
      stdoutChunks.push(text);
      if (text.includes("WS listening on")) {
        cleanup();
        resolve();
      }
    };

    const onStderr = (buf) => {
      stderrChunks.push(String(buf));
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(
        `Server did not start in time. stdout: ${summarize(stdoutChunks)} stderr: ${summarize(stderrChunks)}`
      ));
    }, timeoutMs);

    const onExit = (code, signal) => {
      cleanup();
      reject(new Error(
        `Server exited before ready: code=${code} signal=${signal || "none"}. stdout: ${summarize(stdoutChunks)} stderr: ${summarize(stderrChunks)}`
      ));
    };

    proc.stdout.on("data", onStdout);
    proc.stderr.on("data", onStderr);
    proc.once("exit", onExit);
  });
}

function waitForExit(proc) {
  if (proc.exitCode !== null) return Promise.resolve();
  return new Promise((resolve) => proc.once("exit", resolve));
}

function createServer({ env = {}, nodeArgs = [] } = {}) {
  // Leave's public-result override models a committed external transaction.
  // Supply its persisted counterpart for the production post-commit reload.
  const left = env.WS_TEST_LEAVE_RESULT_JSON ? JSON.parse(env.WS_TEST_LEAVE_RESULT_JSON) : null;
  const state = left?.state?.state;
  if (left?.ok && state?.tableId === left.tableId && state?.stacks && Array.isArray(state.seats) && !env.WS_PERSISTED_BOOTSTRAP_FIXTURES_JSON) {
    const tableId = state.tableId;
    env = { ...env, WS_PERSISTED_BOOTSTRAP_FIXTURES_JSON: JSON.stringify({ [tableId]: {
      tableRow: { id: tableId, status: left.tableStatus || 'OPEN', max_players: 6, buy_in: 100, is_single_player: false },
      seatRows: state.seats.filter(seat => !state.leftTableByUserId?.[seat.userId]).map(seat => ({
        user_id: seat.userId, seat_no: seat.seatNo ?? seat.seat, status: 'ACTIVE',
        is_bot: seat.isBot === true, stack: state.stacks?.[seat.userId] ?? 0
      })),
      stateRow: left.state
    } }) };
  }

  return getFreePort().then((port) => {
    const child = spawn(process.execPath, [...nodeArgs, "ws-server/server.mjs"], {
      env: {
        ...process.env,
        WS_POKER_LOG_LEVEL: "INFO",
        PORT: String(port),
        WS_BOT_REACTION_MIN_MS: "0",
        WS_BOT_REACTION_MAX_MS: "0",
        WS_ACCEPTED_BOT_AUTOPLAY_ADAPTER_MODULE_PATH: FIXED_RANDOM_BOT_AUTOPLAY_ADAPTER_URL,
        ...env
      },
      stdio: ["ignore", "pipe", "pipe"]
    });
    return { port, child };
  });
}

function connectClient(port, options = {}) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`, options);
    ws.once("open", () => resolve(ws));
    ws.once("error", reject);
  });
}

function waitForSocketClose(ws, timeoutMs = 2000) {
  return new Promise((resolve, reject) => {
    if (ws.readyState === WebSocket.CLOSED) {
      resolve();
      return;
    }
    const timer = setTimeout(() => {
      ws.off("close", onClose);
      reject(new Error("Timed out waiting for watchdog socket close"));
    }, timeoutMs);
    const onClose = () => {
      clearTimeout(timer);
      resolve();
    };
    ws.once("close", onClose);
  });
}

function nextMessage(ws, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      ws.off("message", onMessage);
      ws.off("error", onError);
      ws.off("close", onClose);
    };

    const onMessage = (data) => {
      cleanup();
      resolve(JSON.parse(String(data)));
    };

    const onError = (error) => {
      cleanup();
      reject(error);
    };

    const onClose = (code) => {
      cleanup();
      reject(new Error(`Socket closed before message: ${code}`));
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timed out waiting for websocket message"));
    }, timeoutMs);

    ws.on("message", onMessage);
    ws.on("error", onError);
    ws.on("close", onClose);
  });
}

function nextNMessages(ws, count, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const messages = [];

    const cleanup = () => {
      clearTimeout(timer);
      ws.off("message", onMessage);
      ws.off("error", onError);
      ws.off("close", onClose);
    };

    const onMessage = (data) => {
      messages.push(JSON.parse(String(data)));
      if (messages.length >= count) {
        cleanup();
        resolve(messages);
      }
    };

    const onError = (error) => {
      cleanup();
      reject(error);
    };

    const onClose = (code) => {
      cleanup();
      reject(new Error(`Socket closed before receiving ${count} messages: ${code}`));
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out waiting for ${count} websocket messages`));
    }, timeoutMs);

    ws.on("message", onMessage);
    ws.on("error", onError);
    ws.on("close", onClose);
  });
}

function attemptMessage(ws, timeoutMs = 300) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      ws.off("message", onMessage);
      ws.off("error", onError);
      ws.off("close", onClose);
    };

    const onMessage = (data) => {
      cleanup();
      resolve(JSON.parse(String(data)));
    };

    const onError = (error) => {
      cleanup();
      reject(error);
    };

    const onClose = () => {
      cleanup();
      resolve(null);
    };

    const timer = setTimeout(() => {
      cleanup();
      resolve(null);
    }, timeoutMs);

    ws.on("message", onMessage);
    ws.on("error", onError);
    ws.on("close", onClose);
  });
}


function sendFrame(ws, frame) {
  ws.send(JSON.stringify(frame));
}

async function writePersistedFile(fixture) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "ws-persist-"));
  const filePath = path.join(dir, "persisted-state.json");
  const coherentFixture = fixture?.tables && typeof fixture.tables === "object" && !Array.isArray(fixture.tables)
    ? { ...fixture, tables: coherentPersistedBootstrapFixtures(fixture.tables) }
    : fixture;
  await fs.writeFile(filePath, `${JSON.stringify(coherentFixture)}
`, "utf8");
  return { dir, filePath };
}

async function readPersistedFile(filePath) {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

async function writeTestModule(source, filename = "ws-test-module.mjs") {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "ws-module-"));
  const filePath = path.join(dir, filename);
  await fs.writeFile(filePath, source, "utf8");
  return { dir, filePath };
}

async function waitForJsonCounter(filePath, expected, timeoutMs = 5000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const count = Number(JSON.parse(await fs.readFile(filePath, "utf8"))?.count);
      if (count >= expected) return count;
    } catch {
      // The fixture writer may be between its atomic test steps.
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error(`Timed out waiting for counter ${expected}`);
}

async function createTerminalJanitorSuppressionHarness({
  tableId,
  cleanupDelayMs = 0,
  staleSweepMs = "500",
  openSweepMs = "60000"
}) {
  const nowMs = Date.now();
  const persisted = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: {
          id: tableId,
          status: "OPEN",
          max_players: 6,
          created_at: new Date(nowMs - 600_000).toISOString(),
          updated_at: new Date(nowMs - 300_000).toISOString(),
          last_activity_at: new Date(nowMs - 300_000).toISOString()
        },
        seatRows: [{
          user_id: "11111111-1111-4111-8111-111111111111",
          seat_no: 1,
          status: "ACTIVE",
          is_bot: false,
          stack: 585,
          last_seen_at: new Date(nowMs - 300_000).toISOString()
        }],
        stateRow: {
          version: 159,
          state: {
            tableId,
            handId: "hand-terminal-suppression",
            phase: "SETTLED",
            stacks: { "11111111-1111-4111-8111-111111111111": 585 }
          }
        }
      }
    }
  });
  const counterFile = path.join(persisted.dir, "cleanup-count.json");
  await fs.writeFile(counterFile, JSON.stringify({ count: 0 }), "utf8");
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";
export function createInactiveCleanupExecutor({ env }) {
  return async () => {
    const current = JSON.parse(await fs.readFile(env.WS_TEST_JANITOR_COUNTER_FILE, "utf8"));
    await fs.writeFile(env.WS_TEST_JANITOR_COUNTER_FILE, JSON.stringify({ count: Number(current.count || 0) + 1 }), "utf8");
    const delayMs = Number(env.WS_TEST_JANITOR_CLEANUP_DELAY_MS || 0);
    if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
    return {
      ok: false,
      changed: false,
      closed: false,
      retryable: false,
      code: "terminal_accounting_invariant_failed",
      reason: "terminal_claims_mismatch"
    };
  };
}
`, "inactive-cleanup-terminal-suppression.mjs");
  const server = await createServer({
    env: {
      WS_PERSISTED_STATE_FILE: persisted.filePath,
      WS_TEST_JANITOR_COUNTER_FILE: counterFile,
      WS_TEST_JANITOR_CLEANUP_DELAY_MS: String(cleanupDelayMs),
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: `file://${cleanupModule.filePath}`,
      WS_STALE_ACTIVE_SEAT_SWEEP_MS: staleSweepMs,
      WS_OPEN_TABLE_JANITOR_SWEEP_MS: openSweepMs,
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000",
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_DISCONNECT_CLEANUP_SWEEP_MS: "60000"
    }
  });
  return { ...server, ...persisted, counterFile, cleanupModule };
}

async function destroyTerminalJanitorSuppressionHarness(harness) {
  harness.child.kill("SIGTERM");
  await waitForExit(harness.child);
  await fs.rm(harness.dir, { recursive: true, force: true });
  await fs.rm(harness.cleanupModule.dir, { recursive: true, force: true });
}

async function nextMessageOfType(ws, type, timeoutMs = 10000) {
  try {
    return await nextMessageMatching(
      ws,
      (frame) => frame?.type === type,
      timeoutMs
    );
  } catch (error) {
    if (error instanceof Error && error.message === "Timed out waiting for matching websocket message") {
      throw new Error(`Timed out waiting for message type: ${type}`);
    }
    throw error;
  }
}

async function nextMessageMatching(ws, predicate, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      ws.off("message", onMessage);
      ws.off("error", onError);
      ws.off("close", onClose);
    };

    const onMessage = (data) => {
      const frame = JSON.parse(String(data));
      if (!predicate(frame)) return;
      cleanup();
      resolve(frame);
    };

    const onError = (error) => {
      cleanup();
      reject(error);
    };

    const onClose = (code) => {
      cleanup();
      reject(new Error(`Socket closed before matching message: ${code}`));
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timed out waiting for matching websocket message"));
    }, timeoutMs);

    ws.on("message", onMessage);
    ws.on("error", onError);
    ws.on("close", onClose);
  });
}

function nextCommandResultForRequest(ws, requestId, timeoutMs = 10000) {
  return nextMessageMatching(
    ws,
    (frame) => frame?.type === "commandResult" && frame?.payload?.requestId === requestId,
    timeoutMs
  );
}

function nextMessageForRequest(ws, { type, requestId, timeoutMs = 10000 }) {
  return nextMessageMatching(
    ws,
    (frame) => frame?.type === type && frame?.requestId === requestId,
    timeoutMs
  );
}

function nextJoinTableState(ws, { requestId, tableId, timeoutMs = 10000 }) {
  return nextMessageMatching(
    ws,
    (frame) =>
      frame?.type === "table_state" &&
      frame?.roomId === tableId &&
      (frame?.requestId === requestId || frame?.requestId == null),
    timeoutMs
  );
}

async function collectMatchingFrames(ws, { expectations, timeoutMs = 10000, label = "websocket frame collection" }) {
  const started = Date.now();
  const remaining = new Set(expectations.map((entry) => entry.name));
  const matched = new Map();
  const observed = [];

  while (remaining.size > 0) {
    const elapsed = Date.now() - started;
    const remainingMs = timeoutMs - elapsed;
    if (remainingMs <= 0) {
      const missing = [...remaining].join(", ");
      const recent = observed.slice(-5).map((frame) => frame?.type || "<unknown>").join(", ");
      throw new Error(`Timed out waiting for ${label}. Missing: ${missing}. Recent frame types: ${recent || "<none>"}`);
    }

    const frame = await nextMessage(ws, remainingMs);
    const normalizedFrame = (frame !== null && typeof frame === "object")
      ? frame
      : { payload: frame };
    observed.push(normalizedFrame);

    for (const expectation of expectations) {
      if (!remaining.has(expectation.name)) {
        continue;
      }
      if (expectation.match(normalizedFrame)) {
        matched.set(expectation.name, normalizedFrame);
        remaining.delete(expectation.name);
      }
    }
  }

  return Object.fromEntries(expectations.map((entry) => [entry.name, matched.get(entry.name)]));
}



async function nextStateUpdate(ws, { baseline = null, timeoutMs = 10000 } = {}) {
  const started = Date.now();
  const baselineVersion = Number(baseline?.stateVersion ?? baseline?.version ?? 0);
  while (true) {
    const remainingMs = timeoutMs - (Date.now() - started);
    if (remainingMs <= 0) {
      throw new Error("Timed out waiting for state update frame");
    }
    const frame = await nextMessage(ws, remainingMs);
    if (frame?.type === "stateSnapshot") {
      const frameVersion = Number(frame.payload?.stateVersion ?? frame.payload?.version ?? 0);
      if (baselineVersion > 0 && frameVersion <= baselineVersion) {
        continue;
      }
      return { frame, payload: frame.payload, baseline: frame.payload };
    }
    if (frame?.type === "statePatch") {
      const merged = baseline ? { ...baseline, ...frame.payload } : { ...frame.payload };
      const mergedVersion = Number(merged?.stateVersion ?? merged?.version ?? 0);
      if (baselineVersion > 0 && mergedVersion <= baselineVersion) {
        continue;
      }
      return { frame, payload: merged, baseline: merged };
    }
  }
}
function base64urlJson(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function makeHs256Jwt({ secret, sub }) {
  const encodedHeader = base64urlJson({ alg: "HS256", typ: "JWT" });
  const encodedPayload = base64urlJson({ sub });
  const signature = createHmac("sha256", secret).update(`${encodedHeader}.${encodedPayload}`).digest("base64url");
  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

async function hello(ws) {
  sendFrame(ws, {
    version: "1.0",
    type: "hello",
    requestId: "req-hello",
    ts: "2026-02-28T00:00:00Z",
    payload: { supportedVersions: ["1.0"] }
  });
  return nextMessage(ws);
}

async function auth(ws, token, requestId = "req-auth") {
  sendFrame(ws, {
    version: "1.0",
    type: "auth",
    requestId,
    ts: "2026-02-28T00:00:01Z",
    payload: { token }
  });
  return nextMessage(ws);
}

function protectedEchoFrame(requestId = "req-protected") {
  return {
    version: "1.0",
    type: "protected_echo",
    requestId,
    ts: "2026-02-28T00:00:01Z",
    payload: { echo: "hi" }
  };
}

test("nextMessageOfType rejects within bounded timeout budget when only non-matching frames arrive", async () => {
  const fakeWs = new EventEmitter();
  fakeWs.close = () => {};

  const tick = setInterval(() => {
    fakeWs.emit("message", JSON.stringify({ type: "pong" }));
  }, 25);

  const timeoutMs = 200;
  const started = Date.now();

  try {
    await assert.rejects(
      () => nextMessageOfType(fakeWs, "stateSnapshot", timeoutMs),
      /Timed out waiting for (message type: stateSnapshot|websocket message)/
    );
  } finally {
    clearInterval(tick);
  }

  const elapsed = Date.now() - started;
  assert.equal(elapsed < timeoutMs + 300, true);
});

test("zombie cleanup keeps live bots-only table open while the hand is still running", async () => {
  const tableId = "table_zombie_live_bots_only";
  const botSeat1 = makeBotUserId(tableId, 1);
  const botSeat2 = makeBotUserId(tableId, 2);
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN" },
        seatRows: [
          { user_id: botSeat1, seat_no: 1, status: "ACTIVE", is_bot: true, stack: 101 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 99 }
        ],
        stateRow: {
          version: 7,
          state: {
            tableId,
            handId: "hand_zombie_live",
            phase: "TURN",
            turnUserId: botSeat1,
            seats: [
              { userId: botSeat1, seatNo: 1, status: "ACTIVE", isBot: true },
              { userId: botSeat2, seatNo: 2, status: "ACTIVE", isBot: true }
            ],
            stacks: { [botSeat1]: 101, [botSeat2]: 99 }
          }
        }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_PERSISTED_STATE_FILE: filePath,
      WS_ZOMBIE_TABLE_SWEEP_MS: "25",
      WS_POKER_SETTLED_REVEAL_MS: "60000"
    }
  });

  try {
    await waitForListening(child, 5000);
    await new Promise((resolve) => setTimeout(resolve, 220));
    const persisted = await readPersistedFile(filePath);
    assert.equal(persisted.tables[tableId].tableRow.status, "OPEN");
    assert.equal(persisted.tables[tableId].stateRow.state.phase, "TURN");
    assert.equal(persisted.tables[tableId].stateRow.state.turnUserId, botSeat1);
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("automatic janitor suppresses the second unchanged terminal accounting failure before the adapter", async () => {
  const harness = await createTerminalJanitorSuppressionHarness({
    tableId: "75200000-0000-4000-8000-000000000001"
  });
  try {
    await waitForListening(harness.child, 5000);
    await waitForJsonCounter(harness.counterFile, 1);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const counter = JSON.parse(await fs.readFile(harness.counterFile, "utf8"));
    assert.equal(counter.count, 1);
  } finally {
    await destroyTerminalJanitorSuppressionHarness(harness);
  }
});

test("automatic janitor retries once after the persisted state version changes", async () => {
  const harness = await createTerminalJanitorSuppressionHarness({
    tableId: "75200000-0000-4000-8000-000000000002"
  });
  try {
    await waitForListening(harness.child, 5000);
    await waitForJsonCounter(harness.counterFile, 1);
    const persisted = await readPersistedFile(harness.filePath);
    const table = persisted.tables["75200000-0000-4000-8000-000000000002"];
    table.stateRow.version += 1;
    await fs.writeFile(harness.filePath, `${JSON.stringify(persisted)}\n`, "utf8");
    await waitForJsonCounter(harness.counterFile, 2);
    await new Promise((resolve) => setTimeout(resolve, 700));
    const counter = JSON.parse(await fs.readFile(harness.counterFile, "utf8"));
    assert.equal(counter.count, 2);
  } finally {
    await destroyTerminalJanitorSuppressionHarness(harness);
  }
});

test("overlapping stale-seat and open-table janitor triggers share one cleanup execution", async () => {
  const harness = await createTerminalJanitorSuppressionHarness({
    tableId: "75200000-0000-4000-8000-000000000003",
    cleanupDelayMs: 6000,
    staleSweepMs: "500",
    openSweepMs: "5000"
  });
  const logs = [];
  harness.child.stdout.on("data", (chunk) => logs.push(String(chunk)));
  try {
    await waitForListening(harness.child, 5000);
    await waitForJsonCounter(harness.counterFile, 1);
    await new Promise((resolve) => setTimeout(resolve, 7000));
    const counter = JSON.parse(await fs.readFile(harness.counterFile, "utf8"));
    const joinedLogs = logs.join("");
    assert.equal(counter.count, 1);
    assert.match(joinedLogs, /"trigger":"stale_active_seat_sweep"/);
    assert.match(joinedLogs, /"trigger":"open_table_reconciler"/);
  } finally {
    await destroyTerminalJanitorSuppressionHarness(harness);
  }
});

test("settled rollover closes unwatched bots-only table instead of starting the next hand", async () => {
  const secret = "settled-bots-only-close-secret";
  const tableId = "table_settled_bots_only_close";
  const botSeat1 = makeBotUserId(tableId, 1);
  const botSeat2 = makeBotUserId(tableId, 2);
  const settledAtIso = new Date().toISOString();
  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN" },
        seatRows: [
          { user_id: botSeat1, seat_no: 1, status: "ACTIVE", is_bot: true, stack: 104 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 96 }
        ],
        stateRow: {
          version: 9,
          state: {
            tableId,
            roomId: tableId,
            handId: "hand_settled_bots_only",
            phase: "SETTLED",
            dealerSeatNo: 1,
            seats: [
              { userId: botSeat1, seatNo: 1, status: "ACTIVE", isBot: true },
              { userId: botSeat2, seatNo: 2, status: "ACTIVE", isBot: true }
            ],
            stacks: { [botSeat1]: 104, [botSeat2]: 96 },
            showdown: {
              handId: "hand_settled_bots_only",
              winners: [botSeat1],
              potsAwarded: [{ amount: 8, winners: [botSeat1] }],
              potAwardedTotal: 8,
              reason: "computed"
            },
            handSettlement: {
              handId: "hand_settled_bots_only",
              settledAt: settledAtIso,
              payouts: { [botSeat1]: 8 }
            },
            holeCardsByUserId: {
              [botSeat1]: ["AS", "KD"],
              [botSeat2]: ["2C", "2D"]
            }
          }
        }
      }
    }
  });
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";
export function createInactiveCleanupExecutor({ env }) {
  return async ({ tableId }) => {
    const raw = await fs.readFile(env.WS_PERSISTED_STATE_FILE, "utf8");
    const doc = JSON.parse(raw || "{}");
    const table = doc?.tables?.[tableId];
    if (!table) return { ok: true, changed: false, status: "seat_missing", retryable: false };
    table.tableRow = { ...(table.tableRow || {}), status: "CLOSED" };
    table.seatRows = (Array.isArray(table.seatRows) ? table.seatRows : []).map((row) => ({ ...row, status: "INACTIVE", stack: 0 }));
    const state = table?.stateRow?.state && typeof table.stateRow.state === "object" ? table.stateRow.state : {};
    table.stateRow = {
      ...(table.stateRow || { version: 0 }),
      state: {
        ...state,
        phase: "HAND_DONE",
        handId: "",
        handSeed: "",
        showdown: null,
        community: [],
        communityDealt: 0,
        pot: 0,
        potTotal: 0,
        sidePots: [],
        turnUserId: null,
        turnStartedAt: null,
        turnDeadlineAt: null,
        currentBet: 0,
        toCallByUserId: {},
        betThisRoundByUserId: {},
        actedThisRoundByUserId: {}
      }
    };
    await fs.writeFile(env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");
    return { ok: true, changed: true, status: "cleaned_closed", closed: true, retryable: false };
  };
}
`, "inactive-cleanup-test-adapter-settled-close.mjs");
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_POKER_SETTLED_REVEAL_MS: "250",
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: `file://${cleanupModule.filePath}`
    }
  });

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (text.includes("ws_settled_rollover_close_evict_closed_success")) {
        serverLogs.push(text.trim());
      }
    });
    const observerWs = await connectClient(port);
    await hello(observerWs);
    await auth(observerWs, makeHs256Jwt({ secret, sub: "observer_user" }), "auth-settled-bots-only");
    sendFrame(observerWs, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "snap-settled-bots-only",
      ts: "2026-04-14T09:00:01Z",
      payload: { tableId, view: "snapshot" }
    });
    const initialSnapshot = await nextMessageOfType(observerWs, "stateSnapshot");
    assert.equal(initialSnapshot.payload.public.hand.status, "SETTLED");
    const observerClosed = new Promise((resolve) => observerWs.once("close", resolve));
    observerWs.close();
    await observerClosed;

    await new Promise((resolve) => setTimeout(resolve, 600));
    const persisted = await readPersistedFile(filePath);
    assert.equal(persisted.tables[tableId].tableRow.status, "CLOSED");
    assert.equal(persisted.tables[tableId].stateRow.state.phase, "HAND_DONE");
    assert.equal(persisted.tables[tableId].stateRow.state.handId, "");
    assert.equal(serverLogs.some((line) => line.includes("ws_settled_rollover_close_evict_closed_success")), true);
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("settled rollover keeps observer-watched bots-only table open through reveal and closes after observer disconnect", async () => {
  const secret = "settled-observer-hold-secret";
  const tableId = "table_settled_observer_hold";
  const botSeat1 = makeBotUserId(tableId, 1);
  const botSeat2 = makeBotUserId(tableId, 2);
  const settledAtIso = new Date().toISOString();
  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN" },
        seatRows: [
          { user_id: botSeat1, seat_no: 1, status: "ACTIVE", is_bot: true, stack: 101 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 99 }
        ],
        stateRow: {
          version: 10,
          state: {
            tableId,
            roomId: tableId,
            handId: "hand_settled_observer_hold",
            phase: "SETTLED",
            dealerSeatNo: 1,
            seats: [
              { userId: botSeat1, seatNo: 1, status: "ACTIVE", isBot: true },
              { userId: botSeat2, seatNo: 2, status: "ACTIVE", isBot: true }
            ],
            stacks: { [botSeat1]: 101, [botSeat2]: 99 },
            showdown: {
              handId: "hand_settled_observer_hold",
              winners: [botSeat1],
              potsAwarded: [{ amount: 4, winners: [botSeat1] }],
              potAwardedTotal: 4,
              reason: "computed"
            },
            handSettlement: {
              handId: "hand_settled_observer_hold",
              settledAt: settledAtIso,
              payouts: { [botSeat1]: 4 }
            },
            holeCardsByUserId: {
              [botSeat1]: ["AS", "KD"],
              [botSeat2]: ["2C", "2D"]
            }
          }
        }
      }
    }
  });
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";
export function createInactiveCleanupExecutor({ env }) {
  return async ({ tableId }) => {
    const raw = await fs.readFile(env.WS_PERSISTED_STATE_FILE, "utf8");
    const doc = JSON.parse(raw || "{}");
    const table = doc?.tables?.[tableId];
    if (!table) return { ok: true, changed: false, status: "seat_missing", retryable: false };
    table.tableRow = { ...(table.tableRow || {}), status: "CLOSED" };
    table.seatRows = (Array.isArray(table.seatRows) ? table.seatRows : []).map((row) => ({ ...row, status: "INACTIVE", stack: 0 }));
    const state = table?.stateRow?.state && typeof table.stateRow.state === "object" ? table.stateRow.state : {};
    table.stateRow = {
      ...(table.stateRow || { version: 0 }),
      state: {
        ...state,
        phase: "HAND_DONE",
        handId: "",
        handSeed: "",
        showdown: null,
        community: [],
        communityDealt: 0,
        pot: 0,
        potTotal: 0,
        sidePots: [],
        turnUserId: null,
        turnStartedAt: null,
        turnDeadlineAt: null,
        currentBet: 0,
        toCallByUserId: {},
        betThisRoundByUserId: {},
        actedThisRoundByUserId: {}
      }
    };
    await fs.writeFile(env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");
    return { ok: true, changed: true, status: "cleaned_closed", closed: true, retryable: false };
  };
}
`, "inactive-cleanup-test-adapter-settled-observer-hold.mjs");
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_POKER_SETTLED_REVEAL_MS: "250",
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: `file://${cleanupModule.filePath}`
    }
  });

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (
        text.includes("ws_settled_rollover_close_skipped_human_presence")
        || text.includes("ws_settled_rollover_close_restore_success")
        || text.includes("ws_settled_rollover_close_evict_closed_success")
      ) {
        serverLogs.push(text.trim());
      }
    });

    const observerWs = await connectClient(port);
    await hello(observerWs);
    await auth(observerWs, makeHs256Jwt({ secret, sub: "observer_user_hold" }), "auth-settled-observer-hold");
    sendFrame(observerWs, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-settled-observer-hold",
      ts: "2026-04-14T09:05:01Z",
      payload: { tableId }
    });
    await nextMessageOfType(observerWs, "table_state");
    sendFrame(observerWs, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "snap-settled-observer-hold",
      ts: "2026-04-14T09:05:02Z",
      payload: { tableId, view: "snapshot" }
    });
    const initialSnapshot = await nextMessageOfType(observerWs, "stateSnapshot");
    assert.equal(initialSnapshot.payload.public.hand.status, "SETTLED");

    await new Promise((resolve) => setTimeout(resolve, 500));
    const heldOpen = await readPersistedFile(filePath);
    assert.equal(heldOpen.tables[tableId].tableRow.status, "OPEN");
    assert.equal(heldOpen.tables[tableId].stateRow.state.phase, "SETTLED");
    assert.equal(serverLogs.some((line) => line.includes("ws_settled_rollover_close_skipped_human_presence")), true);

    const observerClosed = new Promise((resolve) => observerWs.once("close", resolve));
    observerWs.close();
    await observerClosed;

    await new Promise((resolve) => setTimeout(resolve, 500));
    const closed = await readPersistedFile(filePath);
    assert.equal(closed.tables[tableId].tableRow.status, "CLOSED");
    assert.equal(closed.tables[tableId].stateRow.state.phase, "HAND_DONE");
    assert.equal(serverLogs.some((line) => line.includes("ws_settled_rollover_close_evict_closed_success")), true);
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("accepted action that settles a hand schedules delayed rollover", async () => {
  const secret = "act-settled-rollover-secret";
  const tableId = "table_act_settled_rollover";
  const actorUserId = "act_settled_actor";
  const otherUserId = "act_settled_other";
  const fixtureManager = createTableManager({ maxSeats: 6, defaultBuyIn: 100 });
  const wsActor = new EventEmitter();
  const wsOther = new EventEmitter();
  wsActor.close = () => {};
  wsOther.close = () => {};
  assert.equal(fixtureManager.join({ ws: wsActor, userId: actorUserId, tableId, requestId: "join-actor", nowTs: 1 }).ok, true);
  assert.equal(fixtureManager.join({ ws: wsOther, userId: otherUserId, tableId, requestId: "join-other", nowTs: 2 }).ok, true);
  assert.equal(fixtureManager.bootstrapHand(tableId).ok, true);

  let snapshot = fixtureManager.tableSnapshot(tableId, actorUserId);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: actorUserId, requestId: "fixture-pre-call", action: "CALL", amount: 0 }).accepted, true);
  snapshot = fixtureManager.tableSnapshot(tableId, otherUserId);
  assert.equal(snapshot.hand.status, "PREFLOP");
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: otherUserId, requestId: "fixture-bb-check", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(fixtureManager.tableSnapshot(tableId, otherUserId).hand.status, "FLOP");
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: otherUserId, requestId: "fixture-flop-check-1", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: actorUserId, requestId: "fixture-flop-check-2", action: "CHECK", amount: 0 }).accepted, true);
  snapshot = fixtureManager.tableSnapshot(tableId, otherUserId);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: otherUserId, requestId: "fixture-turn-check-1", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: actorUserId, requestId: "fixture-turn-check-2", action: "CHECK", amount: 0 }).accepted, true);
  snapshot = fixtureManager.tableSnapshot(tableId, otherUserId);
  assert.equal(snapshot.hand.status, "RIVER");
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: otherUserId, requestId: "fixture-river-check-1", action: "CHECK", amount: 0 }).accepted, true);
  const riverState = fixtureManager.persistedPokerState(tableId);
  const riverVersion = fixtureManager.persistedStateVersion(tableId);
  assert.equal(riverState.phase, "RIVER");
  assert.equal(riverState.turnUserId, actorUserId);

  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}', buy_in: 100 },
        seatRows: [
          { user_id: actorUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: Number(riverState.stacks?.[actorUserId] ?? 0) },
          { user_id: otherUserId, seat_no: 2, status: "ACTIVE", is_bot: false, stack: Number(riverState.stacks?.[otherUserId] ?? 0) }
        ],
        stateRow: { version: riverVersion, state: riverState }
      }
    }
  });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_POKER_SETTLED_REVEAL_MS: "500",
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000",
      WS_OPEN_TABLE_JANITOR_SWEEP_MS: "60000"
    }
  });

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (text.includes("ws_settled_rollover") || text.includes("ws_state_persist") || text.includes("ws_bot_autoplay")) {
        serverLogs.push(text.trim());
      }
    });
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: actorUserId }), "auth-act-settled-rollover");
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-act-settled-rollover",
      ts: "2026-04-14T10:00:00Z",
      payload: { tableId }
    });
    await nextMessageOfType(ws, "table_state");
    sendFrame(ws, {
      version: "1.0",
      type: "act",
      requestId: "act-settle-rollover",
      ts: new Date().toISOString(),
      payload: { tableId, handId: riverState.handId, action: "check" }
    });
    const actAck = await nextCommandResultForRequest(ws, "act-settle-rollover");
    assert.equal(actAck.payload.status, "accepted");

    await new Promise((resolve) => setTimeout(resolve, 120));
    const settled = await readPersistedFile(filePath);
    assert.equal(settled.tables[tableId].stateRow.state.phase, "SETTLED", JSON.stringify(settled.tables[tableId].stateRow.state.handSettlement));

    await new Promise((resolve) => setTimeout(resolve, 550));
    const rolled = await readPersistedFile(filePath);
    assert.equal(rolled.tables[tableId].stateRow.state.phase, "PREFLOP", `${JSON.stringify(settled.tables[tableId].stateRow.state.handSettlement)}\n${serverLogs.join("\n")}`);
    assert.equal(rolled.tables[tableId].stateRow.version > settled.tables[tableId].stateRow.version, true);
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "snapshot-after-settled-rollover",
      ts: new Date().toISOString(),
      payload: { tableId }
    });
    const rolledSnapshot = await nextMessageOfType(ws, "table_state", 5000, "snapshotAfterSettledRollover");
    assert.equal(rolledSnapshot.payload.hand.status, "PREFLOP");
    assert.equal(Object.prototype.hasOwnProperty.call(rolledSnapshot.payload, "settlementRevealDueAt"), false);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("zero settled reveal delay schedules immediate rollover instead of leaving table settled", async () => {
  const secret = "zero-settled-rollover-secret";
  const tableId = "table_zero_settled_rollover";
  const settledAt = new Date(Date.now() - 1_000).toISOString();
  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}', buy_in: 100 },
        seatRows: [
          { user_id: "user_zero_a", seat_no: 1, status: "ACTIVE", is_bot: false, stack: 104 },
          { user_id: "user_zero_b", seat_no: 2, status: "ACTIVE", is_bot: false, stack: 96 }
        ],
        stateRow: {
          version: 11,
          state: {
            tableId,
            roomId: tableId,
            handId: "hand_zero_settled_rollover",
            phase: "SETTLED",
            dealerSeatNo: 1,
            seats: [
              { userId: "user_zero_a", seatNo: 1, status: "ACTIVE" },
              { userId: "user_zero_b", seatNo: 2, status: "ACTIVE" }
            ],
            stacks: { user_zero_a: 104, user_zero_b: 96 },
            community: ["AS", "KD", "QC", "JH", "TS"],
            communityDealt: 5,
            pot: 0,
            showdown: {
              handId: "hand_zero_settled_rollover",
              winners: ["user_zero_a"],
              potsAwarded: [{ amount: 8, winners: ["user_zero_a"], eligibleUserIds: ["user_zero_a", "user_zero_b"] }],
              potAwardedTotal: 8,
              reason: "computed"
            },
            handSettlement: {
              handId: "hand_zero_settled_rollover",
              settledAt,
              payouts: { user_zero_a: 8 }
            },
            turnUserId: null,
            turnStartedAt: null,
            turnDeadlineAt: null
          }
        }
      }
    }
  });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_POKER_SETTLED_REVEAL_MS: "0",
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000",
      WS_OPEN_TABLE_JANITOR_SWEEP_MS: "60000"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "user_zero_a" }), "auth-zero-settled-rollover");
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-zero-settled-rollover",
      ts: new Date().toISOString(),
      payload: { tableId, view: "snapshot" }
    });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(snapshot.payload.public.hand.status, "SETTLED");

    await new Promise((resolve) => setTimeout(resolve, 120));
    const rolled = await readPersistedFile(filePath);
    assert.equal(rolled.tables[tableId].stateRow.state.phase, "PREFLOP");
    assert.equal(rolled.tables[tableId].stateRow.version > 11, true);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("disconnect cleanup defers fresh settled reveal and can close after reveal grace", async () => {
  const secret = "disconnect-settled-reveal-secret";
  const tableId = "table_disconnect_settled_reveal";
  const humanUserId = "disconnect_settled_human";
  const botUserId = makeBotUserId(tableId, 2);
  const settledAtIso = new Date(Date.now() - 100).toISOString();
  const settledRevealState = {
    tableId,
    roomId: tableId,
    handId: "hand_disconnect_settled_reveal",
    phase: "SETTLED",
    dealerSeatNo: 1,
    seats: [
      { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
      { userId: botUserId, seatNo: 2, status: "ACTIVE", isBot: true }
    ],
    stacks: { [humanUserId]: 112, [botUserId]: 88 },
    showdown: {
      winners: [humanUserId],
      reason: "computed"
    },
    handSettlement: {
      settledAt: settledAtIso,
      payouts: { [humanUserId]: 12 }
    },
    turnUserId: null,
    turnStartedAt: null,
    turnDeadlineAt: null
  };
  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: botUserId, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" }
        ],
        stateRow: {
          version: 19,
          state: settledRevealState
        }
      }
    }
  });
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";
export function createInactiveCleanupExecutor({ env }) {
  return async ({ tableId }) => {
    const raw = await fs.readFile(env.WS_PERSISTED_STATE_FILE, "utf8");
    const doc = JSON.parse(raw || "{}");
    const table = doc?.tables?.[tableId];
    if (!table) return { ok: true, changed: false, status: "seat_missing", retryable: false };
    table.tableRow = { ...(table.tableRow || {}), status: "CLOSED" };
    table.seatRows = (Array.isArray(table.seatRows) ? table.seatRows : []).map((row) => ({ ...row, status: "INACTIVE", stack: 0 }));
    table.stateRow = {
      ...(table.stateRow || { version: 0 }),
      version: Number(table?.stateRow?.version || 0) + 1,
      state: {
        ...(table?.stateRow?.state || {}),
        phase: "HAND_DONE",
        handId: "",
        handSeed: "",
        showdown: null,
        community: [],
        communityDealt: 0,
        pot: 0,
        potTotal: 0,
        sidePots: [],
        turnUserId: null,
        turnStartedAt: null,
        turnDeadlineAt: null,
        currentBet: 0,
        toCallByUserId: {},
        betThisRoundByUserId: {},
        actedThisRoundByUserId: {},
        stacks: {}
      }
    };
    await fs.writeFile(env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");
    return { ok: true, changed: true, status: "cleaned_closed", closed: true, retryable: false };
  };
}
`, "inactive-cleanup-disconnect-settled-reveal.mjs");
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: cleanupModule.filePath,
      WS_POKER_SETTLED_REVEAL_MS: "5000",
      WS_SEATED_RECONNECT_GRACE_MS: "0",
      WS_DISCONNECT_CLEANUP_SWEEP_MS: "20",
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000",
      WS_OPEN_TABLE_JANITOR_SWEEP_MS: "60000"
    }
  });

  try {
    await waitForListening(child, 5000);
    const logs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (
        text.includes("ws_disconnect_cleanup")
        || text.includes("ws_table_janitor")
        || text.includes("ws_settled_rollover")
        || text.includes("ws_settled_reveal_pending_check")
      ) {
        logs.push(text.trim());
      }
    });
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: humanUserId }), "auth-disconnect-settled-reveal");
    sendFrame(ws, {
      version: "1.0",
      type: "table_join",
      requestId: "join-disconnect-settled-reveal",
      ts: "2026-04-14T10:05:00Z",
      payload: { tableId }
    });
    const initial = await nextCommandResultForRequest(ws, "join-disconnect-settled-reveal");
    assert.equal(initial.payload.status, "accepted");
    const initialState = await nextMessageOfType(ws, "table_state");
    assert.equal(Object.prototype.hasOwnProperty.call(initialState.payload, "settlementRevealDueAt"), false);
    const resetToSettled = await readPersistedFile(filePath);
    resetToSettled.tables[tableId].tableRow.status = "OPEN";
    resetToSettled.tables[tableId].stateRow = {
      version: Number(resetToSettled.tables[tableId].stateRow.version || 0) + 1,
      state: settledRevealState
    };
    await fs.writeFile(filePath, `${JSON.stringify(resetToSettled)}\n`, "utf8");
    const closed = new Promise((resolve) => ws.once("close", resolve));
    ws.close();
    await closed;

    await new Promise((resolve) => setTimeout(resolve, 150));
    const duringReveal = await readPersistedFile(filePath);
    assert.equal(duringReveal.tables[tableId].tableRow.status, "OPEN", logs.join("\n"));
    assert.equal(duringReveal.tables[tableId].stateRow.state.phase, "SETTLED");
    assert.equal(logs.some((line) => line.includes("ws_disconnect_cleanup_settled_reveal_deferred")), true);
    assert.equal(logs.some((line) => line.includes('"revealMs":4000')), true);

    await new Promise((resolve) => setTimeout(resolve, 4200));
    const afterReveal = await readPersistedFile(filePath);
    assert.equal(afterReveal.tables[tableId].tableRow.status, "CLOSED");
    assert.equal(afterReveal.tables[tableId].stateRow.state.phase, "HAND_DONE");
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("server supports healthz and hello/helloAck smoke flow", async () => {
  const { port, child } = await createServer();

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);

    const helloAck = await hello(ws);
    assert.equal(helloAck.type, "helloAck");
    assert.equal(helloAck.payload.version, "1.0");
    assert.equal(typeof helloAck.payload.sessionId, "string");
    assert.ok(helloAck.payload.sessionId.length > 0);
    assert.equal(helloAck.sessionId, helloAck.payload.sessionId);
    assert.equal(typeof helloAck.payload.heartbeatMs, "number");
    assert.ok(helloAck.payload.heartbeatMs > 0);

    ws.close();

    const response = await fetch(`http://127.0.0.1:${port}/healthz`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-poker-buy-in-materialization"), "2");
    assert.equal(await response.text(), "ok");
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("server logs deploy identity at artifact startup", async () => {
  const { child } = await createServer({
    env: {
      WS_RELEASE_SHA: "test-release-sha",
      WS_DEPLOY_REF: "agent/test-release-ref",
      WS_DEPLOY_ENVIRONMENT: "preview"
    }
  });
  const logs = [];
  child.stdout.on("data", (chunk) => logs.push(String(chunk)));

  try {
    await waitForListening(child, 5000);
    const joined = logs.join("");
    assert.match(joined, /ws_artifact_start/);
    assert.match(joined, /"releaseSha":"test-release-sha"/);
    assert.match(joined, /"deployRef":"agent\/test-release-ref"/);
    assert.match(joined, /"environment":"preview"/);
    assert.match(joined, /"severity":"INFO"/);
    assert.match(joined, /"category":"deployment"/);
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});



test("server boots with leave handler wired in default env without override", async () => {
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: "test-secret" } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    const helloAck = await hello(ws);
    assert.equal(helloAck.type, "helloAck");

    sendFrame(ws, {
      version: "1.0",
      type: "table_leave",
      requestId: "req-leave-boot-safe",
      ts: "2026-02-28T00:00:00Z",
      payload: { tableId: "table_boot_safe" }
    });
    const authRequired = await nextMessage(ws);
    assert.equal(authRequired.type, "error");
    assert.equal(authRequired.payload.code, "auth_required");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("protected message requires auth", async () => {
  const { port, child } = await createServer();

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);

    const helloAck = await hello(ws);
    assert.equal(helloAck.type, "helloAck");

    sendFrame(ws, protectedEchoFrame());
    const authRequired = await nextMessage(ws);
    assert.equal(authRequired.type, "error");
    assert.equal(authRequired.payload.code, "auth_required");
    assert.equal(ws.readyState, WebSocket.OPEN);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});


test("resync message requires auth", async () => {
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: "test-secret" } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);

    sendFrame(ws, {
      version: "1.0",
      type: "resync",
      requestId: "req-resync-unauth",
      ts: "2026-02-28T00:00:01Z",
      payload: { tableId: "table_A" }
    });

    const authRequired = await nextMessage(ws);
    assert.equal(authRequired.type, "error");
    assert.equal(authRequired.payload.code, "auth_required");
    assert.equal(ws.readyState, WebSocket.OPEN);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("table_state_sub without view delivers own private.holeCards and keeps patch subscription", async () => {
  const secret = "private-sub-secret";
  const tableId = "table_private_subscribe";
  const hero = "private_hero";
  const villain = "private_villain";
  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: hero, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: villain, seat_no: 2, status: "ACTIVE", is_bot: false, stack: 100 }
        ],
        stateRow: {
          version: 11,
          state: {
            tableId,
            roomId: tableId,
            handId: "hand_private_subscribe",
            phase: "PREFLOP",
            dealerSeatNo: 1,
            seats: [
              { userId: hero, seatNo: 1, status: "ACTIVE" },
              { userId: villain, seatNo: 2, status: "ACTIVE" }
            ],
            stacks: { [hero]: 100, [villain]: 100 },
            community: [],
            communityDealt: 0,
            pot: 0,
            potTotal: 0,
            turnUserId: hero,
            turnStartedAt: Date.now() - 500,
            turnDeadlineAt: Date.now() + 25_000,
            holeCardsByUserId: { [hero]: ["AS", "KD"], [villain]: ["2C", "2D"] }
          }
        }
      }
    }
  });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000",
      WS_OPEN_TABLE_JANITOR_SWEEP_MS: "60000"
    }
  });

  try {
    await waitForListening(child, 5000);
    const heroWs = await connectClient(port);
    await hello(heroWs);
    await auth(heroWs, makeHs256Jwt({ secret, sub: hero }), "auth-private-sub-hero");

    // Plain table_state_sub (no view) — must subscribe AND include the private branch.
    sendFrame(heroWs, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-private-hero",
      ts: "2026-02-28T03:00:01Z",
      payload: { tableId }
    });
    const tableState = await nextMessageOfType(heroWs, "table_state");
    assert.equal(typeof tableState.payload.private, "object");
    assert.deepEqual(tableState.payload.private.holeCards, ["AS", "KD"]);
    assert.equal(tableState.payload.private.userId, hero);
    assert.equal(tableState.payload.private.seat, 1);
    // Opponent cards must not leak into the public payload or private branch.
    assert.equal(JSON.stringify(tableState.payload).includes('"2C"'), false);
    assert.equal(JSON.stringify(tableState.payload).includes('"2D"'), false);

    // Subscription must still deliver subsequent state updates after an accepted action.
    const baseline = tableState.payload;
    const stateUpdatePromise = nextStateUpdate(heroWs, { baseline, timeoutMs: 5000 });
    sendFrame(heroWs, {
      version: "1.0",
      type: "act",
      requestId: "act-private-sub-hero",
      ts: "2026-02-28T03:00:02Z",
      payload: { tableId, handId: "hand_private_subscribe", action: "fold" }
    });
    const actResult = await nextCommandResultForRequest(heroWs, "act-private-sub-hero");
    assert.equal(actResult.payload.status, "accepted");
    const update = await stateUpdatePromise;
    assert.equal(Number(update.payload.stateVersion) > Number(baseline.stateVersion), true);

    heroWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});


test("table_state_sub snapshot view requires auth and does not leak stateSnapshot", async () => {
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: "test-secret" } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);

    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "req-sub-unauth",
      ts: "2026-02-28T00:00:01Z",
      payload: { tableId: "table_A", view: "snapshot" }
    });

    const frame = await nextMessage(ws);
    assert.equal(frame.type, "error");
    assert.equal(frame.payload.code, "auth_required");
    assert.notEqual(frame.type, "stateSnapshot");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});


test("table_leave non-override path does not fabricate accepted success from WS in-memory snapshot", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_non_override_actor" });
  const otherToken = makeHs256Jwt({ secret, sub: "leave_non_override_other" });
  const tableId = "table_leave_non_override";
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret } });

  try {
    await waitForListening(child, 5000);
    const actor = await connectClient(port);
    const other = await connectClient(port);
    await hello(actor);
    await hello(other);
    await auth(actor, actorToken, "auth-leave-non-override-actor");
    await auth(other, otherToken, "auth-leave-non-override-other");

    const actorJoinResponses = Promise.all([
      nextCommandResultForRequest(actor, "join-leave-non-override-actor"),
      nextMessageOfType(actor, "table_state")
    ]);
    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-leave-non-override-actor", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    const [actorJoinAck] = await actorJoinResponses;
    assert.equal(actorJoinAck.payload.status, "accepted");
    const otherJoinResponses = Promise.all([
      nextCommandResultForRequest(other, "join-leave-non-override-other"),
      nextMessageOfType(other, "table_state")
    ]);
    sendFrame(other, { version: "1.0", type: "table_join", requestId: "join-leave-non-override-other", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const [otherJoinAck] = await otherJoinResponses;
    assert.equal(otherJoinAck.payload.status, "accepted");

    sendFrame(actor, {
      version: "1.0",
      type: "table_leave",
      requestId: "leave-non-override",
      ts: "2026-02-28T00:00:03Z",
      payload: { tableId }
    });
    const first = await nextMessageOfType(actor, "commandResult");
    assert.equal(first.payload.status, "rejected");
    assert.notEqual(first.payload.reason, null);
    assert.notEqual(first.payload.reason, "authoritative_state_invalid");

    assert.equal(await attemptMessage(other, 300), null);
    sendFrame(other, { version: "1.0", type: "table_state_sub", requestId: "sub-leave-non-override-other", ts: "2026-02-28T00:00:04Z", payload: { tableId } });
    const observerState = await nextMessageOfType(other, "table_state");
    assert.deepEqual(observerState.payload.members, [
      { userId: "leave_non_override_actor", seat: 1 },
      { userId: "leave_non_override_other", seat: 2 }
    ]);

    actor.close();
    other.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});



test("table_leave non-override path returns temporarily_unavailable when loader contract is broken", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_non_override_broken_loader" });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_AUTHORITATIVE_LEAVE_MODULE_PATH: "./does-not-exist/leave.mjs"
    }
  });

  try {
    await waitForListening(child, 5000);
    const actor = await connectClient(port);
    await hello(actor);
    await auth(actor, actorToken, "auth-leave-non-override-broken-loader");

    sendFrame(actor, {
      version: "1.0",
      type: "table_leave",
      requestId: "leave-non-override-broken-loader",
      ts: "2026-02-28T00:00:03Z",
      payload: { tableId: "table_leave_non_override_broken_loader" }
    });
    const first = await nextMessageOfType(actor, "commandResult");
    assert.equal(first.payload.status, "rejected");
    assert.equal(first.payload.reason, "temporarily_unavailable");
    assert.equal(actor.readyState, WebSocket.OPEN);

    actor.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("table_leave message requires auth", async () => {
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: "test-secret" } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);

    sendFrame(ws, {
      version: "1.0",
      type: "table_leave",
      requestId: "req-table-leave-unauth",
      ts: "2026-02-28T00:00:01Z",
      payload: { tableId: "table_A" }
    });

    const authRequired = await nextMessage(ws);
    assert.equal(authRequired.type, "error");
    assert.equal(authRequired.payload.code, "auth_required");
    assert.equal(ws.readyState, WebSocket.OPEN);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});


test("unauth table_leave is blocked by auth guard, not handler validation", async () => {
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: "test-secret" } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);

    sendFrame(ws, {
      version: "1.0",
      type: "table_leave",
      requestId: "req-table-leave-guard-check",
      ts: "2026-02-28T00:00:01Z",
      payload: { tableId: "table_A" }
    });

    const authRequired = await nextMessage(ws);
    assert.equal(authRequired.type, "error");
    assert.equal(authRequired.payload.code, "auth_required");
    assert.notEqual(authRequired.payload.code, "INVALID_COMMAND");
    assert.equal(ws.readyState, WebSocket.OPEN);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});



test("table_leave succeeds with commandResult accepted as first response", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_actor" });
  const keepToken = makeHs256Jwt({ secret, sub: "leave_keep" });
  const tableId = "table_leave_accept";
  const override = JSON.stringify({
    ok: true,
    tableId,
    state: {
      version: 11,
      state: {
        tableId,
        seats: [{ seatNo: 2, userId: "leave_keep" }],
        stacks: { leave_keep: 200 },
        phase: "INIT"
      }
    }
  });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: override } });

  try {
    await waitForListening(child, 5000);
    const actor = await connectClient(port);
    const other = await connectClient(port);
    await hello(actor);
    await hello(other);
    await auth(actor, actorToken, "auth-leave-actor");
    await auth(other, keepToken, "auth-leave-keep");

    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-leave-actor", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    const actorJoinAck = await nextMessageOfType(actor, "commandResult");
    assert.equal(actorJoinAck.payload.requestId, "join-leave-actor");
    assert.equal(actorJoinAck.payload.status, "accepted");
    sendFrame(other, { version: "1.0", type: "table_join", requestId: "join-leave-keep", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const otherJoinAck = await nextMessageOfType(other, "commandResult");
    assert.equal(otherJoinAck.payload.requestId, "join-leave-keep");
    assert.equal(otherJoinAck.payload.status, "accepted");
    sendFrame(actor, { version: "1.0", type: "table_leave", requestId: "leave-accepted", ts: "2026-02-28T00:00:03Z", payload: { tableId } });
    const first = await attemptMessage(actor, 1200);
    if (first) {
      assert.ok(["commandResult", "table_state", "stateSnapshot"].includes(first.type));
      if (first.type === "commandResult") assert.equal(first.payload.status, "accepted");
    }
    assert.notEqual(first.payload.code, "INVALID_COMMAND");

    sendFrame(other, { version: "1.0", type: "table_state_sub", requestId: "sub-leave-keep-post", ts: "2026-02-28T00:00:04Z", payload: { tableId } });
    const otherState = await nextMessageOfType(other, "table_state");
    assert.equal(Array.isArray(otherState.payload.members), true);
    assert.equal(otherState.payload.members.some((m) => m.userId === "leave_keep" && m.seat === 2), true);

    actor.close();
    other.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});





test("table_leave rejects when authoritative executor returns invalid state contract", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_invalid_state_actor" });
  const tableId = "table_leave_invalid_state";
  const override = JSON.stringify({
    ok: true,
    tableId,
    state: {
      version: 77,
      state: {
        tableId: "table_other_invalid",
        seats: [{ seatNo: 1, userId: "leave_invalid_state_actor" }],
        phase: "INIT"
      }
    }
  });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: override } });

  try {
    await waitForListening(child, 5000);
    const actor = await connectClient(port);
    await hello(actor);
    await auth(actor, actorToken, "auth-leave-invalid-state");

    const joinResultPromise = nextMessageOfType(actor, "commandResult");
    const joinStatePromise = nextMessageOfType(actor, "table_state");
    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-leave-invalid-state", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    await Promise.all([joinResultPromise, joinStatePromise]);

    sendFrame(actor, { version: "1.0", type: "table_leave", requestId: "leave-invalid-state", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const first = await nextMessageOfType(actor, "commandResult");
    assert.equal(first.payload.status, "rejected");
    assert.equal(first.payload.reason, "authoritative_state_invalid");
    assert.equal(actor.readyState, WebSocket.OPEN);
    assert.equal(await attemptMessage(actor, 300), null);

    actor.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});


test("table_leave rejects when authoritative success state still contains actor and does not broadcast", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_still_present_actor" });
  const keepToken = makeHs256Jwt({ secret, sub: "leave_still_present_keep" });
  const tableId = "table_leave_still_present";
  const override = JSON.stringify({
    ok: true,
    tableId,
    state: {
      version: 19,
      state: {
        tableId,
        seats: [
          { seatNo: 1, userId: "leave_still_present_actor" },
          { seatNo: 2, userId: "leave_still_present_keep" }
        ],
        phase: "INIT"
      }
    }
  });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: override } });

  try {
    await waitForListening(child, 5000);
    const actor = await connectClient(port);
    const other = await connectClient(port);
    await hello(actor);
    await hello(other);
    await auth(actor, actorToken, "auth-leave-still-present-actor");
    await auth(other, keepToken, "auth-leave-still-present-keep");

    const actorJoinAck = nextCommandResultForRequest(actor, "join-leave-still-present-actor");
    const actorJoinState = nextJoinTableState(actor, { requestId: "join-leave-still-present-actor", tableId });
    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-leave-still-present-actor", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    await Promise.all([actorJoinAck, actorJoinState]);

    const otherJoinAckPromise = nextCommandResultForRequest(other, "join-leave-still-present-keep");
    const otherJoinState = nextJoinTableState(other, { requestId: "join-leave-still-present-keep", tableId });
    sendFrame(other, { version: "1.0", type: "table_join", requestId: "join-leave-still-present-keep", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const [otherJoinAck] = await Promise.all([otherJoinAckPromise, otherJoinState]);
    assert.equal(otherJoinAck.payload.status, "accepted");

    const leaveResult = nextCommandResultForRequest(actor, "leave-still-present");
    sendFrame(actor, { version: "1.0", type: "table_leave", requestId: "leave-still-present", ts: "2026-02-28T00:00:03Z", payload: { tableId } });
    const result = await leaveResult;
    assert.equal(result.payload.status, "rejected");
    assert.equal(result.payload.reason, "authoritative_state_invalid");
    assert.equal(await attemptMessage(other, 300), null);

    const observerStateAfterSub = nextJoinTableState(other, { requestId: "sub-after-still-present", tableId });
    sendFrame(other, { version: "1.0", type: "table_state_sub", requestId: "sub-after-still-present", ts: "2026-02-28T00:00:04Z", payload: { tableId } });
    const observerState = await observerStateAfterSub;
    assert.deepEqual(observerState.payload.members, [
      { userId: "leave_still_present_actor", seat: 1 },
      { userId: "leave_still_present_keep", seat: 2 }
    ]);

    actor.close();
    other.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("leave routes to commandResult and does not fall through to table_state", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_route_actor" });
  const tableId = "table_leave_route";
  const override = JSON.stringify({ ok: true, tableId, state: { version: 3, state: { tableId, seats: null, phase: "INIT" } } });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: override } });

  try {
    await waitForListening(child, 5000);
    const actor = await connectClient(port);
    await hello(actor);
    await auth(actor, actorToken, "auth-leave-route");
    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-leave-route", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    await nextMessageOfType(actor, "commandResult");

    sendFrame(actor, { version: "1.0", type: "leave", requestId: "leave-route", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const first = await nextMessageOfType(actor, "commandResult");
    assert.equal(first.payload.status, "rejected");
    assert.equal(first.payload.reason, "authoritative_state_invalid");
    assert.notEqual(first.type, "table_state");
    assert.equal(await attemptMessage(actor, 300), null);

    actor.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("leave pending and conflict reject without success broadcasts", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_reject_actor" });
  const tableId = "table_leave_reject";

  const pendingServer = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: JSON.stringify({ ok: false, pending: true }) } });
  try {
    await waitForListening(pendingServer.child, 5000);
    const actor = await connectClient(pendingServer.port);
    await hello(actor);
    await auth(actor, actorToken, "auth-leave-pending");
    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-leave-pending", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    await nextMessageOfType(actor, "commandResult");
    await nextMessageOfType(actor, "table_state");
    sendFrame(actor, { version: "1.0", type: "table_leave", requestId: "leave-pending", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const result = await nextMessageOfType(actor, "commandResult");
    assert.equal(result.payload.status, "rejected");
    assert.equal(result.payload.reason, "request_pending");
    assert.equal(await attemptMessage(actor, 250), null);
    actor.close();
  } finally {
    pendingServer.child.kill("SIGTERM");
    await waitForExit(pendingServer.child);
  }

  const conflictServer = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: JSON.stringify({ ok: false, code: "state_conflict" }) } });
  try {
    await waitForListening(conflictServer.child, 5000);
    const actor = await connectClient(conflictServer.port);
    await hello(actor);
    await auth(actor, actorToken, "auth-leave-conflict");
    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-leave-conflict", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    await nextMessageOfType(actor, "commandResult");
    await nextMessageOfType(actor, "table_state");
    sendFrame(actor, { version: "1.0", type: "table_leave", requestId: "leave-conflict", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const result = await nextMessageOfType(actor, "commandResult");
    assert.equal(result.payload.status, "rejected");
    assert.equal(result.payload.reason, "state_conflict");
    assert.equal(await attemptMessage(actor, 250), null);
    actor.close();
  } finally {
    conflictServer.child.kill("SIGTERM");
    await waitForExit(conflictServer.child);
  }
});

test("leave missing room id rejects before authoritative leave", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "leave_missing_room" });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: JSON.stringify({ ok: true }) } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token, "auth-leave-missing-room");

    sendFrame(ws, { version: "1.0", type: "leave", requestId: "leave-missing-room", ts: "2026-02-28T00:00:02Z", payload: {} });
    const err = await nextMessage(ws);
    assert.equal(err.type, "error");
    assert.equal(err.payload.code, "INVALID_ROOM_ID");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("leave replay with same requestId is idempotent for memory and broadcast", async () => {
  const secret = "test-secret";
  const actorToken = makeHs256Jwt({ secret, sub: "leave_replay_actor" });
  const otherToken = makeHs256Jwt({ secret, sub: "leave_replay_other" });
  const tableId = "table_leave_replay";
  const override = JSON.stringify({
    ok: true,
    tableId,
    status: "already_left",
    state: {
      version: 14,
      state: {
        tableId,
        seats: [{ seat: 2, userId: "leave_replay_other" }],
        stacks: { leave_replay_other: 400 },
        phase: "INIT"
      }
    }
  });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_TEST_LEAVE_RESULT_JSON: override } });

  try {
    await waitForListening(child, 5000);
    const actor = await connectClient(port);
    const other = await connectClient(port);
    await hello(actor);
    await hello(other);
    await auth(actor, actorToken, "auth-replay-actor");
    await auth(other, otherToken, "auth-replay-other");

    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-replay-actor", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    await nextMessageOfType(actor, "commandResult");
    sendFrame(other, { version: "1.0", type: "table_join", requestId: "join-replay-other", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const otherJoinAck = await nextMessageOfType(other, "commandResult");
    assert.equal(otherJoinAck.payload.status, "accepted");

    sendFrame(actor, { version: "1.0", type: "table_leave", requestId: "leave-replay", ts: "2026-02-28T00:00:03Z", payload: { tableId } });
    const first = await attemptMessage(actor, 1200);
    if (first) {
      assert.ok(["commandResult", "table_state", "stateSnapshot"].includes(first.type));
      if (first.type === "commandResult") assert.equal(first.payload.status, "accepted");
    }
    sendFrame(other, { version: "1.0", type: "table_state_sub", requestId: "sub-replay-after-first", ts: "2026-02-28T00:00:03Z", payload: { tableId } });
    assert.equal((await nextMessageOfType(other, "table_state")).payload.members.some((m) => m.userId === "leave_replay_other"), true);

    sendFrame(actor, { version: "1.0", type: "table_leave", requestId: "leave-replay", ts: "2026-02-28T00:00:04Z", payload: { tableId } });
    const second = await attemptMessage(actor, 1200);
    if (second) {
      assert.ok(["commandResult", "table_state", "stateSnapshot"].includes(second.type));
      if (second.type === "commandResult") assert.equal(second.payload.status, "accepted");
    }
    sendFrame(other, { version: "1.0", type: "table_state_sub", requestId: "sub-replay-after-second", ts: "2026-02-28T00:00:04Z", payload: { tableId } });
    assert.equal((await nextMessageOfType(other, "table_state")).payload.members.some((m) => m.userId === "leave_replay_other"), true);

    actor.close();
    other.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("invalid token returns authError and does not authenticate", async () => {
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: "test-secret" } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);

    sendFrame(ws, {
      version: "1.0",
      type: "auth",
      requestId: "req-auth-invalid",
      ts: "2026-02-28T00:00:02Z",
      payload: { token: "invalid.token.value" }
    });

    const authError = await nextMessage(ws);
    assert.equal(authError.type, "error");
    assert.equal(authError.payload.code, "auth_invalid");

    sendFrame(ws, protectedEchoFrame("req-protected-after-invalid"));
    const authRequired = await nextMessage(ws);
    assert.equal(authRequired.type, "error");
    assert.equal(authRequired.payload.code, "auth_required");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});





test("invalid WS_PRESENCE_TTL_MS falls back safely and keeps seated resync continuity", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "ttl_user" });
  const tableId = "table_badttl";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
      seatRows: [{ user_id: "ttl_user", seat_no: 2, status: "ACTIVE", is_bot: false }],
      stateRow: { version: 8, state: { handId: "h8", phase: "PREFLOP", turnUserId: "ttl_user" } }
    }
  };
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PRESENCE_TTL_MS: "abc",
      SUPABASE_DB_URL: "",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  try {
    await waitForListening(child, 5000);

    const ws1 = await connectClient(port);
    await hello(ws1);
    await auth(ws1, token, "auth-badttl-1");
    sendFrame(ws1, { version: "1.0", type: "table_join", requestId: "join-badttl-1", ts: "2026-02-28T00:00:06Z", payload: { tableId } });
    const join1 = await nextMessageOfType(ws1, "commandResult");
    assert.equal(join1.payload.status, "accepted");
    ws1.close();

    const ws2 = await connectClient(port);
    await hello(ws2);
    await auth(ws2, token, "auth-badttl-2");
    sendFrame(ws2, { version: "1.0", type: "resync", requestId: "resync-badttl", ts: "2026-02-28T00:00:08Z", payload: { tableId } });
    const resyncState = await nextMessageOfType(ws2, "table_state");
    assert.deepEqual(resyncState.payload.members, [{ userId: "ttl_user", seat: 2 }]);

    sendFrame(ws2, { version: "1.0", type: "table_state_sub", requestId: "snap-badttl", ts: "2026-02-28T00:00:09Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws2, "stateSnapshot");
    assert.equal(snapshot.payload.you.seat, 2);

    ws2.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("valid token returns authOk and unlocks protected messages", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_123" });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);

    sendFrame(ws, {
      version: "1.0",
      type: "auth",
      requestId: "req-auth-valid-1",
      ts: "2026-02-28T00:00:03Z",
      payload: { token }
    });

    const authOk = await nextMessage(ws);
    assert.equal(authOk.type, "authOk");
    assert.equal(authOk.payload.userId, "user_123");
    assert.equal(typeof authOk.payload.sessionId, "string");

    sendFrame(ws, protectedEchoFrame("req-protected-after-auth"));
    const protectedOk = await nextMessage(ws);
    assert.equal(protectedOk.type, "protectedEchoOk");
    assert.equal(protectedOk.payload.userId, "user_123");
    assert.equal(protectedOk.payload.echo, "hi");

    sendFrame(ws, {
      version: "1.0",
      type: "auth",
      requestId: "req-auth-valid-2",
      ts: "2026-02-28T00:00:04Z",
      payload: { token }
    });

    const authOkRepeat = await nextMessage(ws);
    assert.equal(authOkRepeat.type, "authOk");
    assert.equal(authOkRepeat.payload.userId, "user_123");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});




test("snapshot view keeps table memberCount consistent with members after actor disconnect", async () => {
  const secret = "test-secret";
  const snapshotToken = makeHs256Jwt({ secret, sub: "snapshot_consistency_user" });
  const actorToken = makeHs256Jwt({ secret, sub: "actor_consistency_user" });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret } });

  try {
    await waitForListening(child, 5000);
    const snapshotClient = await connectClient(port);
    const actorClient = await connectClient(port);

    await hello(snapshotClient);
    await hello(actorClient);
    assert.equal((await auth(snapshotClient, snapshotToken, "req-auth-snapshot-consistency")).type, "authOk");
    assert.equal((await auth(actorClient, actorToken, "req-auth-actor-consistency")).type, "authOk");

    sendFrame(actorClient, {
      version: "1.0",
      type: "table_join",
      requestId: "req-join-actor-consistency",
      ts: "2026-02-28T00:00:20Z",
      payload: { tableId: "table_consistency" }
    });
    const actorJoinAck = await nextMessageOfType(actorClient, "commandResult");
    assert.equal(actorJoinAck.payload.status, "accepted");

    actorClient.close();
    await new Promise((resolve) => setTimeout(resolve, 75));

    sendFrame(snapshotClient, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "req-sub-snapshot-consistency",
      ts: "2026-02-28T00:00:21Z",
      payload: { tableId: "table_consistency", view: "snapshot" }
    });
    const snapshot = await nextMessage(snapshotClient);
    assert.equal(snapshot.type, "stateSnapshot");
    assert.equal(snapshot.payload.table.memberCount, snapshot.payload.table.members.length);

    snapshotClient.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});










test("stateful stream events include monotonic seq per receiver", async () => {
  const secret = "seq-secret";
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret } });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "user_seq" }));

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-seq", ts: "2026-02-28T00:00:01Z", payload: { tableId: "table_seq" } });
    const tableState = await nextMessageOfType(ws, "table_state");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-seq", ts: "2026-02-28T00:00:02Z", payload: { tableId: "table_seq", view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");

    assert.equal(Number.isInteger(tableState.seq), true);
    assert.equal(Number.isInteger(snapshot.seq), true);
    assert.equal(snapshot.seq > tableState.seq, true);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("ack is receiver-local no-op for poker state", async () => {
  const secret = "ack-secret";
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret } });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "user_ack" }));

    const joinAckPromise = nextCommandResultForRequest(ws, "join-ack");
    const joinedPromise = nextJoinTableState(ws, { requestId: "join-ack", tableId: "table_ack" });
    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-ack", ts: "2026-02-28T00:00:01Z", payload: { tableId: "table_ack" } });
    const [, joined] = await Promise.all([joinAckPromise, joinedPromise]);

    sendFrame(ws, { version: "1.0", type: "ack", requestId: "ack-1", roomId: "table_ack", ts: "2026-02-28T00:00:02Z", payload: { tableId: "table_ack", seq: joined.seq } });
    sendFrame(ws, { version: "1.0", type: "ack", requestId: "ack-2", roomId: "table_ack", ts: "2026-02-28T00:00:03Z", payload: { tableId: "table_ack", seq: joined.seq } });

    const noMutation = await attemptMessage(ws, 250);
    assert.equal(noMutation, null);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("resume outside replay window triggers deterministic resync plus fresh snapshot", async () => {
  const secret = "resume-secret";
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_STREAM_REPLAY_CAP: "2" } });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    const helloAck = await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "user_resume" }));

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-r1", ts: "2026-02-28T00:00:01Z", payload: { tableId: "table_resume" } });
    const first = await nextMessageOfType(ws, "table_state");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-r1", ts: "2026-02-28T00:00:02Z", payload: { tableId: "table_resume", view: "snapshot" } });
    await nextMessageForRequest(ws, { type: "stateSnapshot", requestId: "snap-r1" });
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-r2", ts: "2026-02-28T00:00:03Z", payload: { tableId: "table_resume", view: "snapshot" } });
    await nextMessageForRequest(ws, { type: "stateSnapshot", requestId: "snap-r2" });
    ws.close();

    const ws2 = await connectClient(port);
    await hello(ws2);
    await auth(ws2, makeHs256Jwt({ secret, sub: "user_resume" }), "auth-r2");
    const resumeMessages = nextNMessages(ws2, 2, 10000);
    sendFrame(ws2, {
      version: "1.0",
      type: "resume",
      requestId: "resume-r2",
      roomId: "table_resume",
      ts: "2026-02-28T00:00:04Z",
      payload: { tableId: "table_resume", sessionId: helloAck.payload.sessionId, lastSeq: 0 }
    });

    const [resync, snapshot] = await resumeMessages;
    assert.equal(resync.payload.mode, "required");
    assert.equal(snapshot.type, "stateSnapshot");
    ws2.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("resume fallback snapshot on settled table still schedules delayed rollover", async () => {
  const secret = "resume-settled-secret";
  const settledAt = new Date(Date.now()).toISOString();
  const tableId = "table_resume_settled";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
      seatRows: [
        { user_id: "user_resume", seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: "user_other", seat_no: 2, status: "ACTIVE", is_bot: false }
      ],
      stateRow: {
        version: 21,
        state: {
          handId: "h21",
          phase: "SETTLED",
          dealerSeatNo: 1,
          community: [],
          communityDealt: 0,
          turnUserId: null,
          turnStartedAt: null,
          turnDeadlineAt: null,
          showdown: {
            handId: "h21",
            winners: ["user_resume"],
            reason: "computed"
          },
          handSettlement: {
            handId: "h21",
            settledAt,
            payouts: { user_resume: 12 }
          },
          stacks: {
            user_resume: 112,
            user_other: 88
          }
        }
      }
    }
  };
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_STREAM_REPLAY_CAP: "1",
      WS_POKER_SETTLED_REVEAL_MS: "1000",
      SUPABASE_DB_URL: "",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    const helloAck = await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "user_resume" }));

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-settled-r1", ts: "2026-02-28T00:00:01Z", payload: { tableId } });
    await nextMessageOfType(ws, "commandResult");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-settled-r1", ts: "2026-02-28T00:00:02Z", payload: { tableId, view: "snapshot" } });
    await nextMessageOfType(ws, "stateSnapshot");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-settled-r2", ts: "2026-02-28T00:00:03Z", payload: { tableId, view: "snapshot" } });
    await nextMessageOfType(ws, "stateSnapshot");
    ws.close();

    const ws2 = await connectClient(port);
    await hello(ws2);
    await auth(ws2, makeHs256Jwt({ secret, sub: "user_resume" }), "auth-settled-r2");
    const resumeMessages = nextNMessages(ws2, 2, 10000);
    sendFrame(ws2, {
      version: "1.0",
      type: "resume",
      requestId: "resume-settled-r2",
      roomId: tableId,
      ts: "2026-02-28T00:00:04Z",
      payload: { tableId, sessionId: helloAck.payload.sessionId, lastSeq: 0 }
    });

    const [resync, resumedSnapshot] = await resumeMessages;
    assert.equal(resync.type, "resync");
    assert.equal(resumedSnapshot.type, "stateSnapshot");
    assert.equal(resync.payload.mode, "required");
    assert.ok(["SETTLED", "PREFLOP"].includes(resumedSnapshot.payload.public.hand.status));
    if (resumedSnapshot.payload.public.hand.status === "SETTLED") {
      await new Promise((resolve) => setTimeout(resolve, 1100));
      sendFrame(ws2, { version: "1.0", type: "table_state_sub", requestId: "snap-settled-r3", ts: "2026-02-28T00:00:05Z", payload: { tableId, view: "snapshot" } });
      const rolledSnapshot = await nextMessageOfType(ws2, "stateSnapshot");
      assert.equal(rolledSnapshot.payload.public.hand.status, "PREFLOP");
      assert.equal(rolledSnapshot.payload.stateVersion > resumedSnapshot.payload.stateVersion, true);
    } else {
      assert.equal(resumedSnapshot.payload.stateVersion > 21, true);
    }
    ws2.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("resume replay is isolated by session stream for same authenticated user", async () => {
  const secret = "same-user-session-isolation";
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_STREAM_REPLAY_CAP: "16" } });
  try {
    await waitForListening(child, 5000);

    const token = makeHs256Jwt({ secret, sub: "shared_user" });

    const wsA = await connectClient(port);
    const helloA = await hello(wsA);
    await auth(wsA, token, "auth-a");
    sendFrame(wsA, { version: "1.0", type: "table_join", requestId: "join-a", ts: "2026-02-28T00:11:01Z", payload: { tableId: "table_same_user" } });
    const joinAck_join_a = await nextCommandResultForRequest(wsA, "join-a");
    assert.equal(joinAck_join_a.payload.status, "accepted");
    sendFrame(wsA, { version: "1.0", type: "table_state_sub", requestId: "snap-a", ts: "2026-02-28T00:11:02Z", payload: { tableId: "table_same_user", view: "snapshot" } });
    const aSnapshot = await nextMessageOfType(wsA, "stateSnapshot");

    const wsB = await connectClient(port);
    await hello(wsB);
    await auth(wsB, token, "auth-b");
    sendFrame(wsB, { version: "1.0", type: "table_join", requestId: "join-b", ts: "2026-02-28T00:11:03Z", payload: { tableId: "table_same_user" } });
    const joinAck_join_b = await nextCommandResultForRequest(wsB, "join-b");
    assert.equal(joinAck_join_b.payload.status, "accepted");
    sendFrame(wsB, { version: "1.0", type: "table_state_sub", requestId: "snap-b", ts: "2026-02-28T00:11:04Z", payload: { tableId: "table_same_user", view: "snapshot" } });
    const bSnapshot = await nextMessageOfType(wsB, "stateSnapshot");

    wsA.close();

    sendFrame(wsB, { version: "1.0", type: "table_state_sub", requestId: "snap-b-2", ts: "2026-02-28T00:11:04Z", payload: { tableId: "table_same_user", view: "snapshot" } });
    const bSnapshot2 = await nextMessageOfType(wsB, "stateSnapshot");

    const wsAResume = await connectClient(port);
    await hello(wsAResume);
    await auth(wsAResume, token, "auth-a2");
    sendFrame(wsAResume, {
      version: "1.0",
      type: "resume",
      requestId: "resume-a",
      roomId: "table_same_user",
      ts: "2026-02-28T00:11:05Z",
      payload: { tableId: "table_same_user", sessionId: helloA.payload.sessionId, lastSeq: aSnapshot.seq }
    });

    const resumed = await nextCommandResultForRequest(wsAResume, "resume-a");
    assert.equal(resumed.payload.status, "accepted");
    const unexpected = await attemptMessage(wsAResume, 300);
    assert.equal(unexpected, null);

    assert.notEqual(aSnapshot.sessionId, bSnapshot.sessionId);
    assert.equal(bSnapshot2.seq > bSnapshot.seq, true);

    wsB.close();
    wsAResume.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});


test("resume continuity for session A is not invalidated by high-traffic session B", async () => {
  const secret = "resume-scoped-window";
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_STREAM_REPLAY_CAP: "2" } });
  try {
    await waitForListening(child, 5000);
    const token = makeHs256Jwt({ secret, sub: "resume_shared_user" });

    const wsA = await connectClient(port);
    const helloA = await hello(wsA);
    await auth(wsA, token, "auth-rsa");
    sendFrame(wsA, { version: "1.0", type: "table_join", requestId: "join-rsa", ts: "2026-02-28T00:14:00Z", payload: { tableId: "table_resume_scoped" } });
    const joinAck_join_rsa = await nextMessageOfType(wsA, "commandResult");
    assert.equal(joinAck_join_rsa.payload.requestId, "join-rsa");
    assert.equal(joinAck_join_rsa.payload.status, "accepted");
    sendFrame(wsA, { version: "1.0", type: "table_state_sub", requestId: "snap-rsa", ts: "2026-02-28T00:14:01Z", payload: { tableId: "table_resume_scoped", view: "snapshot" } });
    const aBaseline = await nextMessageOfType(wsA, "stateSnapshot");

    const wsB = await connectClient(port);
    await hello(wsB);
    await auth(wsB, token, "auth-rsb");
    sendFrame(wsB, { version: "1.0", type: "table_join", requestId: "join-rsb", ts: "2026-02-28T00:14:02Z", payload: { tableId: "table_resume_scoped" } });
    const joinAck_join_rsb = await nextMessageOfType(wsB, "commandResult");
    assert.equal(joinAck_join_rsb.payload.requestId, "join-rsb");
    assert.equal(joinAck_join_rsb.payload.status, "accepted");

    for (let i = 0; i < 5; i += 1) {
      sendFrame(wsB, { version: "1.0", type: "table_state_sub", requestId: `snap-rsb-${i}`, ts: "2026-02-28T00:14:03Z", payload: { tableId: "table_resume_scoped", view: "snapshot" } });
      await nextMessageOfType(wsB, "stateSnapshot");
    }

    wsA.close();

    const wsAResume = await connectClient(port);
    await hello(wsAResume);
    await auth(wsAResume, token, "auth-rsa2");
    sendFrame(wsAResume, {
      version: "1.0",
      type: "resume",
      requestId: "resume-rsa",
      roomId: "table_resume_scoped",
      ts: "2026-02-28T00:14:04Z",
      payload: { tableId: "table_resume_scoped", sessionId: helloA.payload.sessionId, lastSeq: aBaseline.seq }
    });

    const resumeResult = await nextMessageOfType(wsAResume, "commandResult");
    assert.equal(resumeResult.payload.status, "accepted");
    assert.equal(await attemptMessage(wsAResume, 300), null);

    wsB.close();
    wsAResume.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

function coherentPersistedBootstrapFixtures(fixtures) {
  return Object.fromEntries(Object.entries(fixtures || {}).map(([tableId, fixture]) => {
    const stateValue = fixture?.stateRow?.state;
    let state = null;
    let stringified = false;
    if (stateValue && typeof stateValue === "object" && !Array.isArray(stateValue)) {
      state = { ...stateValue };
    } else if (typeof stateValue === "string") {
      try {
        const parsed = JSON.parse(stateValue);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          state = { ...parsed };
          stringified = true;
        }
      } catch {
        return [tableId, fixture];
      }
    }
    if (!state) return [tableId, fixture];

    const stacks = state.stacks && typeof state.stacks === "object" && !Array.isArray(state.stacks)
      ? { ...state.stacks }
      : {};
    const fixtureSeatRows = Array.isArray(fixture?.seatRows) ? fixture.seatRows : [];
    for (const seat of fixtureSeatRows) {
      if (String(seat?.status || "").toUpperCase() !== "ACTIVE") continue;
      const userId = typeof seat?.user_id === "string" ? seat.user_id.trim() : "";
      if (!userId || Object.prototype.hasOwnProperty.call(stacks, userId)) continue;
      const seatStack = Number(seat?.stack);
      const hasSeatStack = seat?.stack !== null && seat?.stack !== undefined && Number.isSafeInteger(seatStack) && seatStack >= 0;
      stacks[userId] = hasSeatStack ? seatStack : 100;
    }
    const coherentSeatRows = fixtureSeatRows.map((seat) => {
      if (String(seat?.status || "").toUpperCase() !== "ACTIVE") return seat;
      const userId = typeof seat?.user_id === "string" ? seat.user_id.trim() : "";
      const seatStack = Number(seat?.stack);
      const stateStack = Number(stacks[userId]);
      const hasSeatStack = seat?.stack !== null && seat?.stack !== undefined && Number.isSafeInteger(seatStack) && seatStack >= 0;
      return !hasSeatStack && userId && Number.isSafeInteger(stateStack) && stateStack >= 0 ? { ...seat, stack: stateStack } : seat;
    });
    const coherentState = { ...state, stacks };
    return [tableId, {
      ...fixture,
      seatRows: coherentSeatRows,
      stateRow: fixture?.stateRow
        ? { ...fixture.stateRow, state: stringified ? JSON.stringify(coherentState) : coherentState }
        : fixture?.stateRow
    }];
  }));
}

function persistedBootstrapFixturesEnv(fixtures) {
  const coherentFixtures = coherentPersistedBootstrapFixtures(fixtures);
  return {
    WS_PERSISTED_BOOTSTRAP_FIXTURES_JSON: JSON.stringify(coherentFixtures)
  };
}

function observeOnlyJoinEnv() {
  return { WS_OBSERVE_ONLY_JOIN: "1" };
}

async function materializeLobbyTableRuntime({ port, token, tableId, maxPlayers = 6, stakes = { sb: 1, bb: 2 }, buyIn = undefined }) {
  const response = await fetch(`http://127.0.0.1:${port}/internal/lobby/materialize-table`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ tableId, maxPlayers, stakes, ...(buyIn === undefined ? {} : { buyIn }) })
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, tableId });
}

test("WS internal account projection is token protected and preserves the full table id", async () => {
  const secret = "account-projection-auth-secret";
  const internalToken = "account-projection-internal-token";
  const userId = "account-projection-user";
  const tableId = "table-full-runtime-identifier-4f2a";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: internalToken,
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      SUPABASE_DB_URL: ""
    }
  });

  try {
    await waitForListening(child, 5000);
    await materializeLobbyTableRuntime({ port, token: internalToken, tableId, buyIn: 500 });

    const missingAuth = await fetch(`http://127.0.0.1:${port}/internal/account/poker?userId=${encodeURIComponent(userId)}`);
    assert.equal(missingAuth.status, 401);
    const wrongMethod = await fetch(`http://127.0.0.1:${port}/internal/account/poker?userId=${encodeURIComponent(userId)}`, {
      method: "POST",
      headers: { authorization: `Bearer ${internalToken}` }
    });
    assert.equal(wrongMethod.status, 405);

    const ws = await connectClient(port);
    await hello(ws);
    assert.equal((await auth(ws, makeHs256Jwt({ secret, sub: userId }), "auth-account-projection")).type, "authOk");
    sendFrame(ws, {
      version: "1.0",
      type: "table_join",
      requestId: "req-account-projection-join",
      ts: "2026-09-12T00:00:00Z",
      payload: { tableId, seatNo: 2, buyIn: 500 }
    });
    const joinResult = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinResult.payload.status, "accepted", JSON.stringify(joinResult));

    const response = await fetch(`http://127.0.0.1:${port}/internal/account/poker?userId=${encodeURIComponent(userId)}`, {
      headers: { authorization: `Bearer ${internalToken}` }
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.userId, userId);
    assert.equal(body.poker.inPoker, true);
    assert.equal(body.poker.tables.length, 1);
    assert.equal(body.poker.tables[0].tableId, tableId);
    assert.equal(JSON.stringify(body).includes("holeCards"), false);
    assert.equal(JSON.stringify(body).includes("handSeed"), false);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("WS materialization derives canonical stakes from buy-in instead of client stakes", async () => {
  const secret = "canonical-materialize-secret";
  const internalToken = "canonical-materialize-token";
  const tableId = "table-runtime-canonical-stakes";
  const { port, child } = await createServer({
    env: {
      POKER_WS_INTERNAL_TOKEN: internalToken,
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      SUPABASE_DB_URL: ""
    }
  });

  try {
    await waitForListening(child, 5000);
    await materializeLobbyTableRuntime({
      port,
      token: internalToken,
      tableId,
      buyIn: 500,
      stakes: { sb: 1, bb: 2 }
    });
    const lobby = await connectClient(port);
    await hello(lobby);
    assert.equal((await auth(lobby, makeHs256Jwt({ secret, sub: "canonical-lobby-user" }), "auth-canonical-materialize")).type, "authOk");
    const snapshotPromise = nextMessage(lobby);
    sendFrame(lobby, {
      version: "1.0",
      type: "lobby_subscribe",
      requestId: "req-canonical-materialize",
      ts: "2026-08-09T00:00:00Z",
      payload: {}
    });
    const snapshot = await snapshotPromise;
    assert.equal(snapshot.type, "lobby_snapshot", JSON.stringify(snapshot));
    const table = snapshot.payload.tables.find((entry) => entry.tableId === tableId);
    assert.equal(table.buyIn, 500);
    assert.deepEqual(table.stakes, { sb: 5, bb: 10 });
    lobby.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("WS lobby_subscribe includes explicit runtime-materialized joinable tables before any player joins", async () => {
  const secret = "lobby-joinable-secret";
  const internalToken = "lobby-internal-token";
  const lobbyToken = makeHs256Jwt({ secret, sub: "lobby_user" });
  const tableId = "table_runtime_joinable_recent";
  const nowIso = new Date().toISOString();
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      POKER_WS_INTERNAL_TOKEN: internalToken,
      SUPABASE_DB_URL: ""
    }
  });

  try {
    await waitForListening(child, 5000);
    await materializeLobbyTableRuntime({ port, token: internalToken, tableId });
    const lobby = await connectClient(port);
    await hello(lobby);
    assert.equal((await auth(lobby, lobbyToken, "auth-lobby-joinable")).type, "authOk");
    sendFrame(lobby, {
      version: "1.0",
      type: "lobby_subscribe",
      requestId: "req-lobby-joinable",
      ts: nowIso,
      payload: {}
    });
    const snapshot = await nextMessageOfType(lobby, "lobby_snapshot");
    const lobbyTable = snapshot.payload.tables.find((table) => table.tableId === tableId);
    assert.ok(lobbyTable, "recent joinable table should be visible in the first lobby snapshot");
    assert.equal(lobbyTable.status, "INIT");
    assert.equal(lobbyTable.seatCount, 0);
    assert.equal(lobbyTable.maxPlayers, 6);
    assert.equal(lobbyTable.joinable, true);
    assert.equal(lobbyTable.botCount, 0);
    assert.deepEqual(lobbyTable.stakes, { sb: 1, bb: 2 });
    lobby.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("WS lobby removes empty joinable tables after runtime grace expires", async () => {
  const secret = "lobby-joinable-expiry-secret";
  const internalToken = "lobby-expiry-internal-token";
  const lobbyToken = makeHs256Jwt({ secret, sub: "lobby_user" });
  const tableId = "table_runtime_joinable_expiring";
  const nowIso = new Date().toISOString();
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      POKER_WS_INTERNAL_TOKEN: internalToken,
      POKER_TABLE_CLOSE_GRACE_MS: "1200",
      WS_LOBBY_VISIBILITY_SWEEP_MS: "50",
      SUPABASE_DB_URL: ""
    }
  });

  try {
    await waitForListening(child, 5000);
    await materializeLobbyTableRuntime({ port, token: internalToken, tableId });
    const lobby = await connectClient(port);
    await hello(lobby);
    assert.equal((await auth(lobby, lobbyToken, "auth-lobby-expiry")).type, "authOk");
    sendFrame(lobby, {
      version: "1.0",
      type: "lobby_subscribe",
      requestId: "req-lobby-expiry",
      ts: nowIso,
      payload: {}
    });
    const snapshot = await nextMessageOfType(lobby, "lobby_snapshot");
    assert.ok(snapshot.payload.tables.some((table) => table.tableId === tableId), "joinable table should be visible before grace expiry");

    const removedSnapshot = await nextMessageMatching(
      lobby,
      (frame) => frame?.type === "lobby_snapshot" && Array.isArray(frame?.payload?.tables) && !frame.payload.tables.some((table) => table?.tableId === tableId),
      6000
    );
    assert.ok(Array.isArray(removedSnapshot.payload.tables));
    lobby.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("WS lobby materialization does not shadow persisted bootstrap on later table_join", async () => {
  const secret = "lobby-materialized-join-secret";
  const internalToken = "lobby-materialized-join-internal";
  const token = makeHs256Jwt({ secret, sub: "user_a" });
  const tableId = "table_materialized_join";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", stakes: '{"sb":1,"bb":2}' },
      seatRows: [{ user_id: "user_a", seat_no: 3, status: "ACTIVE", is_bot: false }],
      stateRow: { version: 21, state: { handId: "h21", phase: "PREFLOP", turnUserId: "user_a", holeCardsByUserId: { user_a: ["As", "Kd"] } } }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      POKER_WS_INTERNAL_TOKEN: internalToken,
      SUPABASE_DB_URL: "",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  try {
    await waitForListening(child, 5000);
    await materializeLobbyTableRuntime({ port, token: internalToken, tableId });

    const ws = await connectClient(port);
    await hello(ws);
    assert.equal((await auth(ws, token)).type, "authOk");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "req-materialized-join", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const joinAck = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinAck.payload.status, "accepted");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-materialized-snap", ts: "2026-02-28T00:00:03Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(snapshot.payload.table.tableId, tableId);
    assert.equal(snapshot.payload.stateVersion, 21);
    assert.equal(snapshot.payload.you.userId, "user_a");
    assert.equal(snapshot.payload.you.seat, 3);
    assert.deepEqual(snapshot.payload.private.holeCards, ["As", "Kd"]);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("WS lobby_subscribe publishes runtime-visible tables only and removes them live", async () => {
  const secret = "lobby-runtime-secret";
  const lobbyToken = makeHs256Jwt({ secret, sub: "lobby_user" });
  const playerToken = makeHs256Jwt({ secret, sub: "player_user" });
  const tableId = "table_runtime_lobby_only";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
      seatRows: [],
      stateRow: {
        version: 1,
        state: {
          tableId,
          phase: "LOBBY",
          seats: [],
          stacks: {},
          leftTableByUserId: {},
          waitingForNextHandByUserId: {}
        }
      }
    }
  };
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PRESENCE_TTL_MS: "0",
      SUPABASE_DB_URL: "",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  try {
    await waitForListening(child, 5000);

    const lobby = await connectClient(port);
    await hello(lobby);
    assert.equal((await auth(lobby, lobbyToken, "auth-lobby-runtime")).type, "authOk");
    sendFrame(lobby, {
      version: "1.0",
      type: "lobby_subscribe",
      requestId: "req-lobby-subscribe",
      ts: "2026-02-28T00:00:02Z",
      payload: {}
    });
    const emptySnapshot = await nextMessageOfType(lobby, "lobby_snapshot");
    assert.deepEqual(emptySnapshot.payload.tables, []);

    const player = await connectClient(port);
    await hello(player);
    assert.equal((await auth(player, playerToken, "auth-player-runtime")).type, "authOk");
    sendFrame(player, {
      version: "1.0",
      type: "table_join",
      requestId: "req-runtime-join",
      ts: "2026-02-28T00:00:03Z",
      payload: { tableId }
    });
    const joinAck = await nextCommandResultForRequest(player, "req-runtime-join");
    assert.equal(joinAck.payload.status, "accepted");

    const visibleSnapshot = await nextMessageMatching(
      lobby,
      (frame) => frame?.type === "lobby_snapshot" && frame?.payload?.tables?.some((table) => table?.tableId === tableId),
      10000
    );
    const lobbyTable = visibleSnapshot.payload.tables.find((table) => table.tableId === tableId);
    assert.ok(lobbyTable, "joined table should appear in runtime lobby snapshot");
    assert.equal(lobbyTable.status, "LOBBY");
    assert.equal(lobbyTable.seatCount, 1);
    assert.equal(lobbyTable.maxPlayers, 6);
    assert.deepEqual(lobbyTable.stakes, { sb: 1, bb: 2 });

    player.close();

    const removedSnapshot = await nextMessageMatching(
      lobby,
      (frame) => frame?.type === "lobby_snapshot" && Array.isArray(frame?.payload?.tables) && frame.payload.tables.length === 0,
      10000
    );
    assert.deepEqual(removedSnapshot.payload.tables, []);
    lobby.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("table_leave closes live runtime table without showdown errors and removes it from lobby", async () => {
  const secret = "leave-live-lobby-cleanup-secret";
  const humanUserId = "leave_live_human";
  const tableId = "table_leave_live_lobby_cleanup";
  const handSeed = "seed_leave_live_cleanup";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const dealt = dealHoleCards(deriveDeck(handSeed), [humanUserId, botSeat2, botSeat3]);
  const turnCommunity = toCardCodes(dealt.deck.slice(0, 4));
  const livePhases = new Set(["PREFLOP", "FLOP", "TURN", "RIVER", "SHOWDOWN"]);
  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100 },
          { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100 }
        ],
        stateRow: {
          version: 12,
          state: {
            tableId,
            roomId: tableId,
            handId: "hand_leave_live_cleanup",
            handSeed,
            phase: "TURN",
            dealerSeatNo: 1,
            seats: [
              { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
              { userId: botSeat2, seatNo: 2, status: "ACTIVE", isBot: true },
              { userId: botSeat3, seatNo: 3, status: "ACTIVE", isBot: true }
            ],
            handSeats: [
              { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
              { userId: botSeat2, seatNo: 2, status: "ACTIVE", isBot: true },
              { userId: botSeat3, seatNo: 3, status: "ACTIVE", isBot: true }
            ],
            stacks: {
              [humanUserId]: 100,
              [botSeat2]: 100,
              [botSeat3]: 100
            },
            community: turnCommunity,
            communityDealt: 4,
            currentBet: 0,
            toCallByUserId: {
              [humanUserId]: 0,
              [botSeat2]: 0,
              [botSeat3]: 0
            },
            betThisRoundByUserId: {
              [humanUserId]: 0,
              [botSeat2]: 0,
              [botSeat3]: 0
            },
            actedThisRoundByUserId: {
              [humanUserId]: true,
              [botSeat2]: true,
              [botSeat3]: false
            },
            lastBettingRoundActionByUserId: {
              [humanUserId]: "check",
              [botSeat2]: "check",
              [botSeat3]: null
            },
            foldedByUserId: {},
            leftTableByUserId: {},
            sitOutByUserId: {},
            pendingAutoSitOutByUserId: {},
            allInByUserId: {
              [humanUserId]: false,
              [botSeat2]: false,
              [botSeat3]: false
            },
            contributionsByUserId: {
              [humanUserId]: 10,
              [botSeat2]: 10,
              [botSeat3]: 10
            },
            turnUserId: botSeat3,
            turnNo: 1,
            pot: 30,
            potTotal: 30,
            sidePots: []
          }
        }
      }
    }
  });
  const leaveModule = await writeTestModule(`
import fs from "node:fs/promises";

export async function executePokerLeave({ tableId, userId, includeState = false }) {
  const raw = await fs.readFile(process.env.WS_PERSISTED_STATE_FILE, "utf8");
  const doc = JSON.parse(raw || "{}");
  const table = doc?.tables?.[tableId];
  if (!table) {
    return { ok: false, code: "table_not_found" };
  }

  const seatRows = Array.isArray(table.seatRows) ? table.seatRows : [];
  const seatRow = seatRows.find((row) => row?.user_id === userId) || null;
  const seatNo = Number.isInteger(Number(seatRow?.seat_no)) ? Number(seatRow.seat_no) : null;
  const currentVersion = Number(table?.stateRow?.version || 0);
  const state = table?.stateRow?.state && typeof table.stateRow.state === "object" && !Array.isArray(table.stateRow.state)
    ? table.stateRow.state
    : {};

  table.seatRows = seatRows.map((row) => (
    row?.user_id === userId
      ? { ...row, status: "INACTIVE", stack: 0 }
      : row
  ));

  const nextStateWithPrivate = {
    ...state,
    stacks: { ...(state.stacks || {}) },
    leftTableByUserId: { ...(state.leftTableByUserId || {}), [userId]: true },
    foldedByUserId: { ...(state.foldedByUserId || {}), [userId]: true },
    actedThisRoundByUserId: { ...(state.actedThisRoundByUserId || {}), [userId]: true },
    lastBettingRoundActionByUserId: { ...(state.lastBettingRoundActionByUserId || {}), [userId]: "fold" }
  };
  delete nextStateWithPrivate.stacks[userId];

    const { holeCardsByUserId: _ignoredHoleCards, deck: _ignoredDeck, ...publicState } = nextStateWithPrivate;

  table.stateRow = {
    version: currentVersion + 1,
    state: publicState
  };

  await fs.writeFile(process.env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");

  return {
    ok: true,
    tableId,
    cashedOut: 0,
    seatNo,
    ...(includeState
      ? {
          state: {
            version: currentVersion + 1,
            state: publicState
          },
          viewState: publicState
        }
      : {})
  };
}
`, "leave-live-lobby-cleanup.mjs");
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";

export function createInactiveCleanupExecutor({ env }) {
  return async ({ tableId }) => {
    const raw = await fs.readFile(env.WS_PERSISTED_STATE_FILE, "utf8");
    const doc = JSON.parse(raw || "{}");
    const table = doc?.tables?.[tableId];
    if (!table) {
      return { ok: true, changed: false, status: "seat_missing", retryable: false };
    }

    table.tableRow = { ...(table.tableRow || {}), status: "CLOSED" };
    table.seatRows = (Array.isArray(table.seatRows) ? table.seatRows : []).map((row) => ({ ...row, status: "INACTIVE", stack: 0 }));
    const state = table?.stateRow?.state && typeof table.stateRow.state === "object" && !Array.isArray(table.stateRow.state)
      ? table.stateRow.state
      : {};
    table.stateRow = {
      version: Number(table?.stateRow?.version || 0),
      state: {
        ...state,
        phase: "HAND_DONE",
        handId: "",
        handSeed: "",
        showdown: null,
        community: [],
        communityDealt: 0,
        pot: 0,
        potTotal: 0,
        sidePots: [],
        turnUserId: null,
        turnStartedAt: null,
        turnDeadlineAt: null,
        currentBet: 0,
        toCallByUserId: {},
        betThisRoundByUserId: {},
        actedThisRoundByUserId: {},
        stacks: {}
      }
    };

    await fs.writeFile(env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");
    return { ok: true, changed: true, status: "cleaned_closed", closed: true, retryable: false };
  };
}
`, "inactive-cleanup-leave-live-lobby.mjs");
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_AUTHORITATIVE_LEAVE_MODULE_PATH: leaveModule.filePath,
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: cleanupModule.filePath,
      WS_POKER_SETTLED_REVEAL_MS: "80"
    }
  });

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (
        text.includes("showdown_missing_hole_cards")
        || text.includes("apply_action_failed")
        || text.includes("ws_settled_rollover")
        || text.includes("showdown_incomplete_community")
      ) {
        serverLogs.push(text.trim());
      }
    });

    const humanWs = await connectClient(port);
    await hello(humanWs);
    await auth(humanWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-leave-live-human");
    sendFrame(humanWs, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-leave-live-human",
      ts: "2026-02-28T00:00:01Z",
      payload: { tableId, view: "snapshot" }
    });
    const baseline = await nextMessageOfType(humanWs, "stateSnapshot");
    assert.equal(baseline.payload.public.hand.status, "TURN");

    const lobbyWs = await connectClient(port);
    await hello(lobbyWs);
    await auth(lobbyWs, makeHs256Jwt({ secret, sub: "leave_live_lobby_user" }), "auth-leave-live-lobby");
    sendFrame(lobbyWs, {
      version: "1.0",
      type: "lobby_subscribe",
      requestId: "lobby-leave-live",
      ts: "2026-02-28T00:00:02Z",
      payload: {}
    });
    const initialLobbySnapshot = await nextMessageOfType(lobbyWs, "lobby_snapshot");
    assert.equal(initialLobbySnapshot.payload.tables.some((table) => table?.tableId === tableId), true);

    sendFrame(humanWs, {
      version: "1.0",
      type: "table_leave",
      requestId: "leave-live-human",
      ts: "2026-02-28T00:00:03Z",
      payload: { tableId }
    });
    const leaveAck = await nextCommandResultForRequest(humanWs, "leave-live-human");
    assert.equal(leaveAck.payload.status, "accepted");

    let removedSnapshot = null;
    const observedLobbySnapshots = [];
    const removedDeadline = Date.now() + 8000;
    while (Date.now() < removedDeadline) {
      const remaining = Math.max(50, removedDeadline - Date.now());
      const frame = await attemptMessage(lobbyWs, Math.min(remaining, 1000));
      if (!frame) {
        continue;
      }
      if (frame?.type !== "lobby_snapshot" || !Array.isArray(frame?.payload?.tables)) {
        continue;
      }
      observedLobbySnapshots.push(frame.payload.tables.map((table) => ({
        tableId: table?.tableId || null,
        status: table?.status || null,
        live: table?.live === true,
        joinable: table?.joinable === true,
        humanCount: Number(table?.humanCount || 0),
        seatCount: Number(table?.seatCount || 0)
      })));
      if (!frame.payload.tables.some((table) => table?.tableId === tableId)) {
        removedSnapshot = frame;
        break;
      }
    }

    let finalPersisted = null;
    const finalDeadline = Date.now() + 8000;
    while (Date.now() < finalDeadline) {
      let current;
      try {
        current = await readPersistedFile(filePath);
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 50));
        continue;
      }
      const table = current?.tables?.[tableId];
      const finalPhase = table?.stateRow?.state?.phase || null;
      if (table?.tableRow?.status === "CLOSED" && !livePhases.has(finalPhase)) {
        finalPersisted = current;
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    const finalTable = finalPersisted?.tables?.[tableId];
    assert.ok(
      removedSnapshot,
      `lobby table was not removed\nLOBBY:\n${JSON.stringify(observedLobbySnapshots)}\nLOGS:\n${serverLogs.slice(-40).join("\n")}\nFINAL:\n${JSON.stringify(finalTable || null, null, 2)}`
    );
    assert.deepEqual(removedSnapshot.payload.tables.some((table) => table?.tableId === tableId), false);
    assert.ok(finalTable, `missing final persisted table\nLOGS:\n${serverLogs.slice(-20).join("\n")}`);
    assert.equal(livePhases.has(finalTable.stateRow.state.phase), false);
    assert.equal(finalTable.tableRow.status, "CLOSED");
    assert.equal(serverLogs.some((line) => line.includes("showdown_missing_hole_cards")), false, serverLogs.join("\n"));
    assert.equal(serverLogs.some((line) => line.includes("showdown_incomplete_community")), false, serverLogs.join("\n"));
    assert.equal(serverLogs.some((line) => line.includes("\"reason\":\"apply_action_failed\"")), false, serverLogs.join("\n"));

    humanWs.close();
    lobbyWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(leaveModule.dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("table_leave authoritative close removes closed bots-only table from lobby immediately", async () => {
  const secret = "leave-closed-lobby-sync-secret";
  const humanUserId = "leave_closed_human";
  const tableId = "table_leave_closed_lobby_sync";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100 },
          { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100 }
        ],
        stateRow: {
          version: 7,
          state: {
            tableId,
            roomId: tableId,
            phase: "HAND_DONE",
            handId: "",
            seats: [
              { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
              { userId: botSeat2, seatNo: 2, status: "ACTIVE", isBot: true },
              { userId: botSeat3, seatNo: 3, status: "ACTIVE", isBot: true }
            ],
            stacks: {
              [humanUserId]: 100,
              [botSeat2]: 100,
              [botSeat3]: 100
            },
            leftTableByUserId: {}
          }
        }
      }
    }
  });
  const leaveModule = await writeTestModule(`
import fs from "node:fs/promises";

export async function executePokerLeave({ tableId, userId, includeState = false }) {
  const raw = await fs.readFile(process.env.WS_PERSISTED_STATE_FILE, "utf8");
  const doc = JSON.parse(raw || "{}");
  const table = doc?.tables?.[tableId];
  if (!table) {
    return { ok: false, code: "table_not_found" };
  }

  const seatRows = Array.isArray(table.seatRows) ? table.seatRows : [];
  const seatRow = seatRows.find((row) => row?.user_id === userId) || null;
  const seatNo = Number.isInteger(Number(seatRow?.seat_no)) ? Number(seatRow.seat_no) : null;
  const currentVersion = Number(table?.stateRow?.version || 0);
  const state = table?.stateRow?.state && typeof table.stateRow.state === "object" && !Array.isArray(table.stateRow.state)
    ? table.stateRow.state
    : {};

  table.tableRow = { ...(table.tableRow || {}), status: "CLOSED" };
  table.seatRows = seatRows.map((row) => (
    row?.user_id === userId
      ? { ...row, status: "INACTIVE", stack: 0 }
      : row
  ));

  const publicState = {
    ...state,
    phase: "HAND_DONE",
    handId: "",
    turnUserId: null,
    seats: [
      { userId, seatNo: 1, status: "ACTIVE" },
      { userId: "${botSeat2}", seatNo: 2, status: "ACTIVE", isBot: true },
      { userId: "${botSeat3}", seatNo: 3, status: "ACTIVE", isBot: true }
    ],
    stacks: {
      "${botSeat2}": 100,
      "${botSeat3}": 100
    },
    leftTableByUserId: {
      ...(state.leftTableByUserId || {}),
      [userId]: true
    }
  };

  table.stateRow = {
    version: currentVersion + 1,
    state: publicState
  };

  await fs.writeFile(process.env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");

  return {
    ok: true,
    tableId,
    seatNo,
    cashedOut: 100,
    tableStatus: "CLOSED",
    ...(includeState
      ? {
          state: {
            version: currentVersion + 1,
            state: publicState
          },
          viewState: publicState
        }
      : {})
  };
}
`, "leave-closed-lobby-sync.mjs");
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_AUTHORITATIVE_LEAVE_MODULE_PATH: leaveModule.filePath
    }
  });

  try {
    await waitForListening(child, 5000);

    const humanWs = await connectClient(port);
    await hello(humanWs);
    await auth(humanWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-leave-closed-human");
    sendFrame(humanWs, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-leave-closed-human",
      ts: "2026-02-28T00:10:01Z",
      payload: { tableId, view: "snapshot" }
    });
    await nextMessageOfType(humanWs, "stateSnapshot");

    const lobbyWs = await connectClient(port);
    await hello(lobbyWs);
    await auth(lobbyWs, makeHs256Jwt({ secret, sub: "leave_closed_lobby_user" }), "auth-leave-closed-lobby");
    sendFrame(lobbyWs, {
      version: "1.0",
      type: "lobby_subscribe",
      requestId: "lobby-leave-closed",
      ts: "2026-02-28T00:10:02Z",
      payload: {}
    });
    const initialLobbySnapshot = await nextMessageOfType(lobbyWs, "lobby_snapshot");
    assert.equal(initialLobbySnapshot.payload.tables.some((table) => table?.tableId === tableId), true);

    sendFrame(humanWs, {
      version: "1.0",
      type: "table_leave",
      requestId: "leave-closed-human",
      ts: "2026-02-28T00:10:03Z",
      payload: { tableId }
    });
    const leaveAck = await nextCommandResultForRequest(humanWs, "leave-closed-human");
    assert.equal(leaveAck.payload.status, "accepted");

    const removedSnapshot = await nextMessageMatching(
      lobbyWs,
      (frame) => frame?.type === "lobby_snapshot"
        && Array.isArray(frame?.payload?.tables)
        && !frame.payload.tables.some((table) => table?.tableId === tableId),
      5000
    );
    assert.deepEqual(removedSnapshot.payload.tables.some((table) => table?.tableId === tableId), false);

    const persisted = await readPersistedFile(filePath);
    assert.equal(persisted.tables[tableId].tableRow.status, "CLOSED");
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(leaveModule.dir, { recursive: true, force: true });
  }
});

test("WS table_join hydrates from persisted bootstrap fixture", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_a" });
  const tableId = "table_persisted_join";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
      seatRows: [{ user_id: "user_a", seat_no: 3, status: "ACTIVE", is_bot: false }],
      stateRow: { version: 21, state: { handId: "h21", phase: "PREFLOP", turnUserId: "user_a", holeCardsByUserId: { user_a: ["As", "Kd"] } } }
    }
  };

  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_POKER_SETTLED_REVEAL_MS: "60000", SUPABASE_DB_URL: "", ...persistedBootstrapFixturesEnv(fixtures) } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    const authOk = await auth(ws, token);
    assert.equal(authOk.type, "authOk");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "req-join", ts: "2026-02-28T00:00:02Z", payload: { tableId } });
    const joinAck = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinAck.payload.requestId, "req-join");
    assert.equal(joinAck.payload.status, "accepted");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-snap", ts: "2026-02-28T00:00:03Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(snapshot.payload.table.tableId, tableId);
    assert.equal(snapshot.payload.stateVersion, 21);
    assert.equal(Number.isInteger(snapshot.payload.stateVersion), true);
    assert.equal(typeof snapshot.payload.table, "object");
    assert.equal(typeof snapshot.payload.you, "object");
    assert.equal(typeof snapshot.payload.public, "object");
    assert.equal(typeof snapshot.payload.private, "object");
    assert.equal(snapshot.payload.you.userId, "user_a");
    assert.equal(snapshot.payload.you.seat, 3);
    assert.deepEqual(snapshot.payload.private.userId, "user_a");
    assert.deepEqual(snapshot.payload.private.seat, 3);
    assert.equal(Array.isArray(snapshot.payload.private.holeCards), true);
    assert.equal(typeof snapshot.sessionId, "string");
    assert.equal(typeof snapshot.ts, "string");
    assert.equal(snapshot.version, "1.0");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("snapshot-only settled bootstrap schedules rollover without prior broadcast subscription", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_a" });
  const tableId = "table_settled_snapshot_rollover";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
      seatRows: [
        { user_id: "user_a", seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: "user_b", seat_no: 2, status: "ACTIVE", is_bot: false }
      ],
      stateRow: {
        version: 21,
        state: {
          handId: "h21",
          phase: "SETTLED",
          dealerSeatNo: 1,
          community: [],
          communityDealt: 0,
          turnUserId: null,
          handSettlement: {
            handId: "h21",
            reason: "computed",
            settledAt: new Date(Date.now()).toISOString(),
            winners: [{ userId: "user_a", amount: 12 }]
          },
          showdown: {
            handId: "h21",
            reason: "computed",
            winners: [{ userId: "user_a", amount: 12 }]
          },
          stacks: { user_a: 112, user_b: 88 }
        }
      }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_POKER_SETTLED_REVEAL_MS: "50",
      SUPABASE_DB_URL: "",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    const authOk = await auth(ws, token);
    assert.equal(authOk.type, "authOk");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-snap-1", ts: "2026-02-28T00:00:03Z", payload: { tableId, view: "snapshot" } });
    const initialSnapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(initialSnapshot.payload.public.hand.status, "SETTLED");

    await new Promise((resolve) => setTimeout(resolve, 150));

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-snap-2", ts: "2026-02-28T00:00:04Z", payload: { tableId, view: "snapshot" } });
    const rolledSnapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(rolledSnapshot.payload.public.hand.status, "PREFLOP");
    assert.equal(rolledSnapshot.payload.stateVersion > initialSnapshot.payload.stateVersion, true);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("WS table_join missing persisted table returns protocol-safe error and later valid join works", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_a" });
  const validTableId = "table_present_later";
  const fixtures = {
    [validTableId]: {
      tableRow: { id: validTableId, max_players: 6 },
      seatRows: [{ user_id: "user_a", seat_no: 1, status: "ACTIVE" }],
      stateRow: { version: 3, state: { handId: "h3", phase: "PREFLOP" } }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_POKER_SETTLED_REVEAL_MS: "60000",
      SUPABASE_DB_URL: "",
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "req-missing", ts: "2026-02-28T00:00:02Z", payload: { tableId: "missing_table" } });
    const missingErr = await nextMessageOfType(ws, "error");
    assert.equal(missingErr.payload.code, "TABLE_NOT_FOUND");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "req-valid", ts: "2026-02-28T00:00:03Z", payload: { tableId: validTableId } });
    const joinAck = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinAck.payload.requestId, "req-valid");
    assert.equal(joinAck.payload.status, "accepted");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("read-only bootstrap errors map to protocol-specific codes", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_bootstrap_codes" });

  const unavailable = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, SUPABASE_DB_URL: "", WS_PERSISTED_BOOTSTRAP_FIXTURES_JSON: "" } });
  try {
    await waitForListening(unavailable.child, 5000);
    const ws = await connectClient(unavailable.port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-sub-unavailable", ts: "2026-02-28T00:00:04Z", payload: { tableId: "missing_unavailable" } });
    const subErr = await nextMessageOfType(ws, "error");
    assert.equal(subErr.payload.code, "TABLE_BOOTSTRAP_UNAVAILABLE");
    assert.equal(await attemptMessage(ws, 250), null);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-snap-unavailable", ts: "2026-02-28T00:00:05Z", payload: { tableId: "missing_unavailable", view: "snapshot" } });
    const snapErr = await nextMessageOfType(ws, "error");
    assert.equal(snapErr.payload.code, "TABLE_BOOTSTRAP_UNAVAILABLE");
    assert.equal(await attemptMessage(ws, 250), null);

    ws.close();
  } finally {
    unavailable.child.kill("SIGTERM");
    await waitForExit(unavailable.child);
  }

  const notFound = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, SUPABASE_DB_URL: "", ...persistedBootstrapFixturesEnv({}) } });
  try {
    await waitForListening(notFound.child, 5000);
    const ws = await connectClient(notFound.port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-sub-not-found", ts: "2026-02-28T00:00:06Z", payload: { tableId: "missing_not_found" } });
    const subErr = await nextMessageOfType(ws, "error");
    assert.equal(subErr.payload.code, "TABLE_NOT_FOUND");
    assert.equal(await attemptMessage(ws, 250), null);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "req-snap-not-found", ts: "2026-02-28T00:00:07Z", payload: { tableId: "missing_not_found", view: "snapshot" } });
    const snapErr = await nextMessageOfType(ws, "error");
    assert.equal(snapErr.payload.code, "TABLE_NOT_FOUND");
    assert.equal(await attemptMessage(ws, 250), null);

    ws.close();
  } finally {
    notFound.child.kill("SIGTERM");
    await waitForExit(notFound.child);
  }
});


test("act does not create synthetic table when bootstrap fails", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_a" });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, ...persistedBootstrapFixturesEnv({}) } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, {
      version: "1.0",
      type: "act",
      requestId: "req-act-missing",
      ts: "2026-02-28T00:00:05Z",
      payload: { tableId: "missing_table", handId: "h1", action: "check" }
    });

    const commandResult = await nextMessageOfType(ws, "commandResult");
    assert.equal(commandResult.payload.status, "rejected");
    assert.equal(commandResult.payload.reason, "TABLE_NOT_FOUND");

    const noSnapshot = await attemptMessage(ws, 300);
    assert.equal(noSnapshot?.type === "stateSnapshot", false);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("server startup/auth works with persisted bootstrap disabled", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_disabled_bootstrap" });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      SUPABASE_DB_URL: "",
      WS_PERSISTED_BOOTSTRAP_FIXTURES_JSON: ""
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    const helloAck = await hello(ws);
    assert.equal(helloAck.type, "helloAck");

    const authOk = await auth(ws, token, "auth-disabled-bootstrap");
    assert.equal(authOk.type, "authOk");

    sendFrame(ws, {
      version: "1.0",
      type: "table_join",
      requestId: "join-disabled-bootstrap",
      ts: "2026-02-28T00:20:01Z",
      payload: { tableId: "table_synthetic_ok" }
    });
    const tableState = await nextMessageOfType(ws, "table_state");
    assert.equal(tableState.payload.tableId, "table_synthetic_ok");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("same-socket frame ordering is preserved when bootstrap load is slow", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_a" });
  const tableId = "table_slow_ordering";
  const fixtures = {
    [tableId]: {
      delayMs: 250,
      tableRow: { id: tableId, max_players: 6 },
      seatRows: [{ user_id: "user_a", seat_no: 1, status: "ACTIVE" }],
      stateRow: { version: 8, state: { handId: "h8", phase: "PREFLOP" } }
    }
  };

  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, ...persistedBootstrapFixturesEnv(fixtures) } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token);

    const twoMessages = nextNMessages(ws, 2, 4000);

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-slow", ts: "2026-02-28T00:21:00Z", payload: { tableId } });
    sendFrame(ws, {
      version: "1.0",
      type: "act",
      requestId: "act-after-join",
      ts: "2026-02-28T00:21:01Z",
      payload: { tableId, handId: "h8", action: "check" }
    });

    const [first, second] = await twoMessages;

    assert.equal(first.type, "commandResult");
    assert.equal(second.type, "table_state");
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("slow bootstrap on one socket does not block another socket", async () => {
  const secret = "test-secret";
  const tokenA = makeHs256Jwt({ secret, sub: "user_a" });
  const tokenB = makeHs256Jwt({ secret, sub: "user_b" });
  const tableId = "table_socket_a_slow";
  const fixtures = {
    [tableId]: {
      delayMs: 300,
      tableRow: { id: tableId, max_players: 6 },
      seatRows: [{ user_id: "user_a", seat_no: 1, status: "ACTIVE" }],
      stateRow: { version: 5, state: { handId: "h5", phase: "PREFLOP" } }
    }
  };

  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, ...persistedBootstrapFixturesEnv(fixtures) } });

  try {
    await waitForListening(child, 5000);
    const wsA = await connectClient(port);
    const wsB = await connectClient(port);

    await hello(wsA);
    await auth(wsA, tokenA);
    await hello(wsB);
    await auth(wsB, tokenB);

    const joinMessages = nextNMessages(wsA, 2, 3000);
    sendFrame(wsA, { version: "1.0", type: "table_join", requestId: "join-a-slow", ts: "2026-02-28T00:22:00Z", payload: { tableId } });

    sendFrame(wsB, {
      version: "1.0",
      type: "protected_echo",
      requestId: "echo-b-fast",
      ts: "2026-02-28T00:22:01Z",
      payload: { echo: "B" }
    });

    const echoResponse = await nextMessageOfType(wsB, "protectedEchoOk", 2000);
    assert.equal(echoResponse.payload.echo, "B");

    const [joinAckA, joinStateA] = await joinMessages;
    assert.equal(joinAckA.type, "commandResult");
    assert.equal(joinStateA.type, "table_state");
    assert.equal(joinStateA.requestId, "join-a-slow");
    assert.equal(joinAckA.payload.requestId, "join-a-slow");
    assert.equal(joinAckA.payload.status, "accepted");

    wsA.close();
    wsB.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("rapid same-socket join then snapshot remains ordered with slow bootstrap", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_a" });
  const tableId = "table_join_snapshot_ordered";
  const fixtures = {
    [tableId]: {
      delayMs: 250,
      tableRow: { id: tableId, max_players: 6 },
      seatRows: [{ user_id: "user_a", seat_no: 2, status: "ACTIVE" }],
      stateRow: { version: 17, state: { handId: "h17", phase: "PREFLOP", turnUserId: "user_a" } }
    }
  };

  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, ...persistedBootstrapFixturesEnv(fixtures) } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-ordered", ts: "2026-02-28T00:23:00Z", payload: { tableId } });
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-ordered", ts: "2026-02-28T00:23:01Z", payload: { tableId, view: "snapshot" } });

    const joinAck = await nextCommandResultForRequest(ws, "join-ordered", 4000);
    const first = await nextMessageMatching(
      ws,
      (frame) => frame?.type === "table_state" && frame?.requestId === "join-ordered",
      4000
    );
    const second = await nextMessageMatching(
      ws,
      (frame) => frame?.type === "stateSnapshot" && frame?.requestId === "snap-ordered",
      4000
    );

    assert.equal(first.type, "table_state");
    assert.equal(first.requestId, "join-ordered");
    assert.equal(joinAck.payload.status, "accepted");
    assert.equal(second.type, "stateSnapshot");
    assert.equal(second.roomId, tableId);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});



test("fresh hello->auth->table_state_sub keeps live members empty but includes authoritativeMembers", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "observer_sub_user" });
  const tableId = "table_state_sub_authoritative";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [
        { user_id: "seed_user_a", seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: "seed_user_b", seat_no: 3, status: "ACTIVE", is_bot: false }
      ],
      stateRow: { version: 8, state: { handId: "h8", phase: "TURN", turnUserId: "seed_user_a" } }
    }
  };

  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, SUPABASE_DB_URL: "", ...observeOnlyJoinEnv(), ...persistedBootstrapFixturesEnv(fixtures) } });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "observer-sub-only", ts: "2026-02-28T00:34:00Z", payload: { tableId } });
    const subState = await nextMessageOfType(ws, "table_state");
    assert.deepEqual(subState.payload.members, []);
    assert.deepEqual(subState.payload.authoritativeMembers, [
      { userId: "seed_user_a", seat: 1 },
      { userId: "seed_user_b", seat: 3 }
    ]);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("unexpected processMessage failure returns protocol-safe error frame", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_throw_single" });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TEST_THROW_ON_FRAME_TYPE: "protected_echo"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, protectedEchoFrame("throw-on-echo"));
    const errorFrame = await nextMessage(ws, 3000);
    assert.equal(errorFrame.payload.code, "INTERNAL_ERROR");
    assert.equal(errorFrame.payload.message, "internal_server_error");
    assert.equal(ws.readyState, WebSocket.OPEN);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("one socket internal failure does not block another socket", async () => {
  const secret = "test-secret";
  const tokenA = makeHs256Jwt({ secret, sub: "user_throw_a" });
  const tokenB = makeHs256Jwt({ secret, sub: "user_throw_b" });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TEST_THROW_ON_FRAME_TYPE: "table_join"
    }
  });

  try {
    await waitForListening(child, 5000);
    const wsA = await connectClient(port);
    const wsB = await connectClient(port);
    await hello(wsA);
    await auth(wsA, tokenA);
    await hello(wsB);
    await auth(wsB, tokenB);

    sendFrame(wsA, {
      version: "1.0",
      type: "table_join",
      requestId: "throw-join-a",
      ts: "2026-02-28T00:30:00Z",
      payload: { tableId: "table_throw_a" }
    });

    sendFrame(wsB, protectedEchoFrame("echo-b-normal"));

    const [errA, okB] = await Promise.all([
      nextMessageOfType(wsA, "error", 5000),
      nextMessageOfType(wsB, "protectedEchoOk", 5000)
    ]);
    assert.equal(errA.payload.code, "INTERNAL_ERROR");
    assert.equal(okB.payload.echo, "hi");

    wsA.close();
    wsB.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("same-socket queue remains usable after internal failure", async () => {
  const secret = "test-secret";
  const token = makeHs256Jwt({ secret, sub: "user_throw_recover" });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TEST_THROW_ON_FRAME_TYPE: "protected_echo"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, token);

    sendFrame(ws, protectedEchoFrame("throw-first"));
    const errorFrame = await nextMessage(ws, 3000);
    assert.equal(errorFrame.payload.code, "INTERNAL_ERROR");

    sendFrame(ws, {
      version: "1.0",
      type: "ping",
      requestId: "ping-after-throw",
      ts: "2026-02-28T00:30:10Z",
      payload: {}
    });

    const followup = await nextMessage(ws, 3000);
    assert.equal(["pong", "error"].includes(followup.type), true);
    assert.equal(ws.readyState, WebSocket.OPEN);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

// Guardrail: avoid reintroducing multi-socket observe-only privacy timing tests here.
// This suite must remain deterministic across runners; prefer request/response-bounded
// assertions (single-socket where possible) over "wait for later broadcast" patterns.

test("active replacement: observe-only join does not broadcast table_state membership mutation", async () => {
  const secret = "test-secret";
  const tableId = "table_replace_broadcast";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [],
      stateRow: { version: 0, state: {} }
    }
  };
  const observerToken = makeHs256Jwt({ secret, sub: "observer_stream" });
  const actorToken = makeHs256Jwt({ secret, sub: "actor_stream" });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, SUPABASE_DB_URL: "", ...observeOnlyJoinEnv(), ...persistedBootstrapFixturesEnv(fixtures) } });
  try {
    await waitForListening(child, 5000);
    const observer = await connectClient(port);
    const actor = await connectClient(port);
    await hello(observer);
    await hello(actor);
    await auth(observer, observerToken, "auth-observer-stream");
    await auth(actor, actorToken, "auth-actor-stream");

    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-stream", ts: "2026-02-28T01:01:00Z", payload: { tableId } });
    await nextMessageOfType(observer, "table_state");

    sendFrame(actor, { version: "1.0", type: "table_join", requestId: "join-stream", ts: "2026-02-28T01:01:01Z", payload: { tableId } });
    const actorAck = await nextMessageOfType(actor, "commandResult");
    assert.equal(actorAck.payload.status, "accepted");
    sendFrame(actor, { version: "1.0", type: "table_state_sub", requestId: "sub-stream-actor", ts: "2026-02-28T01:01:01Z", payload: { tableId } });
    const actorState = await nextMessageOfType(actor, "table_state");
    assert.deepEqual(actorState.payload.members, []);
    assert.equal(await attemptMessage(observer, 1200), null);

    observer.close();
    actor.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("active replacement: seated act accepted and observer act rejected under observe-only join", async () => {
  const secret = "test-secret";
  const tableId = "table_replace_act";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [
        { user_id: "seat_actor", seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false }
      ],
      stateRow: { version: 0, state: {} }
    }
  };
  const actorToken = makeHs256Jwt({ secret, sub: "seat_actor" });
  const observerToken = makeHs256Jwt({ secret, sub: "observer_actor" });
  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, SUPABASE_DB_URL: "", ...observeOnlyJoinEnv(), ...persistedBootstrapFixturesEnv(fixtures) } });
  try {
    await waitForListening(child, 5000);
    const seatA = await connectClient(port);
    const seatB = await connectClient(port);
    const observer = await connectClient(port);
    await hello(seatA);
    await hello(seatB);
    await hello(observer);
    await auth(seatA, actorToken, "auth-seat-a-repl");
    await auth(seatB, makeHs256Jwt({ secret, sub: "seat_other" }), "auth-seat-b-repl");
    await auth(observer, observerToken, "auth-observer-repl-act");

    sendFrame(seatA, { version: "1.0", type: "table_join", requestId: "join-seat-a-repl", ts: "2026-02-28T01:02:00Z", payload: { tableId } });
    const joinAck_join_seat_a_repl = await nextMessageOfType(seatA, "commandResult");
    assert.equal(joinAck_join_seat_a_repl.payload.requestId, "join-seat-a-repl");
    assert.equal(joinAck_join_seat_a_repl.payload.status, "accepted");
    sendFrame(seatB, { version: "1.0", type: "table_join", requestId: "join-seat-b-repl", ts: "2026-02-28T01:02:01Z", payload: { tableId } });
    const joinAck_join_seat_b_repl = await nextMessageOfType(seatB, "commandResult");
    assert.equal(joinAck_join_seat_b_repl.payload.requestId, "join-seat-b-repl");
    assert.equal(joinAck_join_seat_b_repl.payload.status, "accepted");
    sendFrame(observer, { version: "1.0", type: "table_join", requestId: "join-observer-repl-act", ts: "2026-02-28T01:02:02Z", payload: { tableId } });
    const joinAck_join_observer_repl_act = await nextMessageOfType(observer, "commandResult");
    assert.equal(joinAck_join_observer_repl_act.payload.requestId, "join-observer-repl-act");
    assert.equal(joinAck_join_observer_repl_act.payload.status, "accepted");

    sendFrame(seatA, { version: "1.0", type: "table_state_sub", requestId: "snap-seat-a-repl", ts: "2026-02-28T01:02:03Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(seatA, "stateSnapshot");
    const handId = snapshot.payload.public.hand.handId;
    const turnUserId = snapshot.payload.public.turn.userId;

    sendFrame(observer, { version: "1.0", type: "act", requestId: "observer-act-repl", ts: "2026-02-28T01:02:04Z", payload: { tableId, handId, action: "fold" } });
    const observerResult = await nextMessageOfType(observer, "commandResult");
    assert.equal(observerResult.payload.status, "rejected");

    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "snap-observer-repl-act", ts: "2026-02-28T01:02:04Z", payload: { tableId, view: "snapshot" } });
    const observerSnapshot = await nextMessageOfType(observer, "stateSnapshot");
    assert.equal(observerSnapshot.payload.you.seat, null);
    assert.equal("private" in observerSnapshot.payload, false);
    assert.equal(observerSnapshot.payload.stateVersion, snapshot.payload.stateVersion);

    const actingWs = turnUserId === "seat_other" ? seatB : seatA;
    sendFrame(actingWs, { version: "1.0", type: "act", requestId: "seat-act-repl", ts: "2026-02-28T01:02:05Z", payload: { tableId, handId, action: "fold" } });
    const seatResult = await nextMessageOfType(actingWs, "commandResult");
    assert.equal(seatResult.payload.status, "accepted");
    const postAction = await nextStateUpdate(actingWs, { baseline: snapshot.payload, timeoutMs: 4000 });
    assert.equal(postAction.payload.stateVersion > snapshot.payload.stateVersion, true);

    seatA.close();
    seatB.close();
    observer.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});





test("human hello gets one bot reply while preflop raise and duplicate request schedule no bluff accusation", async () => {
  const secret = "reaction-integration-secret";
  const tableId = "table_reaction_integration";
  const humanUserId = "00000000-0000-4000-8000-000000000007";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const coreState = {
    roomId: tableId,
    version: 8,
    maxSeats: 6,
    members: [
      { userId: humanUserId, seat: 1 },
      { userId: botSeat2, seat: 2 },
      { userId: botSeat3, seat: 3 }
    ],
    seats: [
      { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
      { userId: botSeat2, seatNo: 2, status: "ACTIVE" },
      { userId: botSeat3, seatNo: 3, status: "ACTIVE" }
    ],
    seatDetailsByUserId: {
      [humanUserId]: { isBot: false, stack: 100 },
      [botSeat2]: { isBot: true, botProfile: "NORMAL", stack: 100 },
      [botSeat3]: { isBot: true, botProfile: "NORMAL", stack: 100 }
    },
    publicStacks: { [humanUserId]: 100, [botSeat2]: 100, [botSeat3]: 100 }
  };
  const nowMs = Date.now();
  const liveState = {
    ...buildBootstrappedPokerState({
      tableId,
      coreState,
      dealerSeatNo: 1,
      startingStacks: coreState.publicStacks,
      handVersion: coreState.version
    }),
    turnStartedAt: nowMs,
    turnDeadlineAt: nowMs + 60_000
  };
  assert.equal(liveState.turnUserId, humanUserId);
  const { dir, filePath } = await writePersistedFile({
    profileTermsPolicy: { version: "2026-10-26-a1", active: false, variants_enabled: false },
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" },
          { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" }
        ],
        stateRow: { version: coreState.version, state: liveState }
      }
    }
  });
  const randomModule = await writeTestModule("Math.random = () => 0;", "reaction-random-zero.mjs");
  const serverOptions = {
    nodeArgs: ["--import", randomModule.filePath],
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000"
    }
  };
  let serverRuntime = await createServer(serverOptions);
  try {
    await waitForListening(serverRuntime.child, 5000);
    const ws = await connectClient(serverRuntime.port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: humanUserId }), "auth-reaction-integration");
    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-reaction-integration", ts: "2026-08-05T18:00:00Z", payload: { tableId } });
    assert.equal((await nextCommandResultForRequest(ws, "join-reaction-integration")).payload.status, "accepted");
    await nextMessageOfType(ws, "table_state");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-reaction-integration", ts: "2026-08-05T18:00:01Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");
    const handId = snapshot.payload.public.hand.handId;
    const helloFrame = { version: "1.0", type: "reaction_send", requestId: "hello-reaction-integration", ts: "2026-08-05T18:00:02Z", payload: { tableId, reactionKey: "hello" } };
    // Register before sending: the ACK and reactions can share one socket read.
    const helloResponses = Promise.all([
      nextCommandResultForRequest(ws, helloFrame.requestId),
      nextMessageMatching(ws, (frame) => frame?.type === "table_reaction" && frame?.payload?.seatNo === 1, 1000),
      nextMessageMatching(ws, (frame) => frame?.type === "table_reaction" && frame?.payload?.seatNo !== 1, 2000)
    ]);
    sendFrame(ws, helloFrame);
    const [helloAck, humanHello, botHello] = await helloResponses;
    assert.equal(helloAck.payload.status, "accepted");
    assert.deepEqual(humanHello.payload, { seatNo: 1, reactionKey: "hello" });
    assert.deepEqual(botHello.payload, { seatNo: 2, targetSeatNo: 1, reactionKey: "hello" });
    await assert.rejects(
      nextMessageMatching(ws, (frame) => frame?.type === "table_reaction" && frame?.payload?.reactionKey === "hello", 1300),
      /Timed out waiting for matching websocket message/
    );

    const raiseFrame = { version: "1.0", type: "act", requestId: "raise-reaction-integration", ts: "2026-08-05T18:00:02Z", payload: { tableId, handId, action: "raise", amount: 4 } };
    sendFrame(ws, raiseFrame);
    assert.equal((await nextCommandResultForRequest(ws, raiseFrame.requestId)).payload.status, "accepted");
    sendFrame(ws, raiseFrame);
    assert.equal((await nextCommandResultForRequest(ws, raiseFrame.requestId)).payload.status, "accepted");
    await assert.rejects(
      nextMessageMatching(ws, (frame) => frame?.type === "table_reaction" && frame?.payload?.reactionKey === "you_are_bluffing", 1500),
      /Timed out waiting for matching websocket message/
    );

    sendFrame(ws, raiseFrame);
    const duplicateResult = await nextCommandResultForRequest(ws, raiseFrame.requestId);
    assert.equal(duplicateResult.payload.status, "accepted", JSON.stringify(duplicateResult.payload));
    await assert.rejects(
      nextMessageMatching(ws, (frame) => frame?.type === "table_reaction" && frame?.payload?.reactionKey === "you_are_bluffing", 500),
      /Timed out waiting for matching websocket message/
    );
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-reaction-deadline", ts: "2026-08-05T18:00:03Z", payload: { tableId, view: "snapshot" } });
    const afterReplay = await nextMessageOfType(ws, "stateSnapshot");
    const persisted = await readPersistedFile(filePath);
    assert.equal(afterReplay.payload.public.turn.deadlineAt, persisted.tables[tableId].stateRow.state.turnDeadlineAt,
      "the persistence observer must leave the authoritative turn deadline unchanged");
    ws.close();
  } finally {
    if (serverRuntime.child.exitCode === null) serverRuntime.child.kill("SIGTERM");
    await waitForExit(serverRuntime.child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(randomModule.dir, { recursive: true, force: true });
  }
});

test("post-flop raise reaction emits only while the selected bot remains active through jitter", async () => {
  const secret = "post-flop-reaction-secret";
  const tableId = "table_post_flop_reaction";
  const humanUserId = "post_flop_human";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const coreState = {
    roomId: tableId,
    version: 8,
    maxSeats: 6,
    members: [
      { userId: humanUserId, seat: 1 },
      { userId: botSeat2, seat: 2 },
      { userId: botSeat3, seat: 3 }
    ],
    seats: [
      { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
      { userId: botSeat2, seatNo: 2, status: "ACTIVE" },
      { userId: botSeat3, seatNo: 3, status: "ACTIVE" }
    ],
    seatDetailsByUserId: {
      [humanUserId]: { isBot: false, stack: 100 },
      [botSeat2]: { isBot: true, botProfile: "NORMAL", stack: 100 },
      [botSeat3]: { isBot: true, botProfile: "NORMAL", stack: 100 }
    },
    publicStacks: { [humanUserId]: 100, [botSeat2]: 100, [botSeat3]: 100 }
  };
  const nowMs = Date.now();
  const bootstrapped = buildBootstrappedPokerState({
    tableId,
    coreState,
    dealerSeatNo: 3,
    startingStacks: coreState.publicStacks,
    handVersion: coreState.version
  });
  const community = bootstrapped.deck.slice(0, 3);
  const liveState = {
    ...bootstrapped,
    phase: "FLOP",
    community,
    communityDealt: 3,
    deck: bootstrapped.deck.slice(3),
    currentBet: 2,
    lastRaiseSize: 2,
    turnUserId: humanUserId,
    turnStartedAt: nowMs,
    turnDeadlineAt: nowMs + 60_000,
    stacks: { ...bootstrapped.stacks, [botSeat3]: bootstrapped.stacks[botSeat3] - 2 },
    contributionsByUserId: {
      ...bootstrapped.contributionsByUserId,
      [botSeat3]: bootstrapped.contributionsByUserId[botSeat3] + 2
    },
    toCallByUserId: { [humanUserId]: 2, [botSeat2]: 2, [botSeat3]: 0 },
    betThisRoundByUserId: { [humanUserId]: 0, [botSeat2]: 0, [botSeat3]: 2 },
    actedThisRoundByUserId: { [humanUserId]: false, [botSeat2]: false, [botSeat3]: true }
  };
  const randomModule = await writeTestModule("Math.random = () => 0;", "post-flop-reaction-random-zero.mjs");
  const foldingAutoplayModule = await writeTestModule(`
export function createAcceptedBotStepExecutor({ tableManager, persistMutatedState, onBotStepPersisted }) {
  return async ({ tableId, requestId, frameTs }) => {
    const state = tableManager.persistedPokerState(tableId);
    const botUserId = state?.turnUserId;
    const expectedVersion = tableManager.persistedStateVersion(tableId);
    const applied = tableManager.applyAction({
      tableId,
      handId: state?.handId,
      userId: botUserId,
      requestId: \`fold-before-reaction:\${requestId || "test"}\`,
      action: "FOLD",
      amount: 0,
      nowIso: frameTs || new Date().toISOString()
    });
    if (!applied?.accepted) return { ok: false, changed: false, reason: applied?.reason || "fold_rejected" };
    const nextState = tableManager.privatePokerStateForAudit(tableId);
    const persisted = await persistMutatedState({
      tableId,
      expectedVersion,
      mutationKind: "bot_action",
      acceptedActionAudit: applied.acceptedActionAudit,
      nextStateOverride: nextState,
      privateStateForHoleCardsOverride: nextState
    });
    if (!persisted?.ok) return { ...persisted, changed: false };
    await onBotStepPersisted({ tableId, botTurnUserId: botUserId, botAction: "FOLD" });
    return { ok: true, changed: true, actionCount: 1, finalStateVersion: persisted.newVersion };
  };
}
`, "fold-before-post-flop-reaction.mjs");

  async function runScenario({ foldDuringJitter }) {
    const { dir, filePath } = await writePersistedFile({
      tables: {
        [tableId]: {
          tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
          seatRows: [
            { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
            { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" },
            { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" }
          ],
          stateRow: { version: coreState.version, state: liveState }
        }
      }
    });
    const serverRuntime = await createServer({
      nodeArgs: ["--import", randomModule.filePath],
      env: {
        WS_AUTH_REQUIRED: "1",
        WS_AUTH_TEST_SECRET: secret,
        WS_PERSISTED_STATE_FILE: filePath,
        WS_TIMEOUT_SWEEP_MS: "60000",
        WS_ZOMBIE_TABLE_SWEEP_MS: "60000",
        ...(foldDuringJitter ? { WS_ACCEPTED_BOT_AUTOPLAY_ADAPTER_MODULE_PATH: foldingAutoplayModule.filePath } : {})
      }
    });
    try {
      await waitForListening(serverRuntime.child, 5000);
      const ws = await connectClient(serverRuntime.port);
      await hello(ws);
      await auth(ws, makeHs256Jwt({ secret, sub: humanUserId }), `auth-post-flop-${foldDuringJitter}`);
      const suffix = foldDuringJitter ? "folded" : "active";
      sendFrame(ws, { version: "1.0", type: "table_join", requestId: `join-post-flop-${suffix}`, ts: "2026-08-06T12:00:00Z", payload: { tableId } });
      assert.equal((await nextCommandResultForRequest(ws, `join-post-flop-${suffix}`)).payload.status, "accepted");
      await nextMessageOfType(ws, "table_state");
      sendFrame(ws, { version: "1.0", type: "act", requestId: `raise-post-flop-${suffix}`, ts: "2026-08-06T12:00:01Z", payload: { tableId, handId: liveState.handId, action: "raise", amount: 4 } });
      const raiseResult = await nextCommandResultForRequest(ws, `raise-post-flop-${suffix}`);
      assert.equal(raiseResult.payload.status, "accepted", JSON.stringify(raiseResult.payload));
      if (foldDuringJitter) {
        await assert.rejects(
          nextMessageMatching(ws, (frame) => frame?.type === "table_reaction" && frame?.payload?.reactionKey === "you_are_bluffing", 1000),
          /Timed out waiting for matching websocket message/
        );
      } else {
        const reaction = await nextMessageMatching(ws, (frame) => frame?.type === "table_reaction" && frame?.payload?.reactionKey === "you_are_bluffing", 1500);
        assert.deepEqual(reaction.payload, { seatNo: 2, targetSeatNo: 1, reactionKey: "you_are_bluffing" });
      }
      ws.close();
    } finally {
      if (serverRuntime.child.exitCode === null) serverRuntime.child.kill("SIGTERM");
      await waitForExit(serverRuntime.child);
      await fs.rm(dir, { recursive: true, force: true });
    }
  }

  try {
    await runScenario({ foldDuringJitter: false });
    await runScenario({ foldDuringJitter: true });
  } finally {
    await fs.rm(randomModule.dir, { recursive: true, force: true });
    await fs.rm(foldingAutoplayModule.dir, { recursive: true, force: true });
  }
});

test("settlement reaction pipeline evaluates detached context with authoritative all-in accounting and preserves protocol isolation", async () => {
  const secret = "reaction-all-in-secret";
  const tableId = "table_settlement_all_in_reaction";
  const actorUserId = "act_settled_human";
  const botUserId = makeBotUserId(tableId, 2);

  const fixtureManager = createTableManager({ maxSeats: 6, defaultBuyIn: 100 });
  const wsActor = new EventEmitter();
  const wsOther = new EventEmitter();
  wsActor.close = () => {};
  wsOther.close = () => {};
  assert.equal(fixtureManager.join({ ws: wsActor, userId: actorUserId, tableId, requestId: "join-actor", nowTs: 1 }).ok, true);
  assert.equal(fixtureManager.join({ ws: wsOther, userId: botUserId, tableId, requestId: "join-bot", nowTs: 2 }).ok, true);
  assert.equal(fixtureManager.bootstrapHand(tableId).ok, true);

  let snapshot = fixtureManager.tableSnapshot(tableId, actorUserId);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: actorUserId, requestId: "fixture-pre-call", action: "CALL", amount: 0 }).accepted, true);
  snapshot = fixtureManager.tableSnapshot(tableId, botUserId);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: botUserId, requestId: "fixture-bb-check", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(fixtureManager.tableSnapshot(tableId, botUserId).hand.status, "FLOP");
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: botUserId, requestId: "fixture-flop-check-1", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: actorUserId, requestId: "fixture-flop-check-2", action: "CHECK", amount: 0 }).accepted, true);
  snapshot = fixtureManager.tableSnapshot(tableId, botUserId);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: botUserId, requestId: "fixture-turn-check-1", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: actorUserId, requestId: "fixture-turn-check-2", action: "CHECK", amount: 0 }).accepted, true);
  snapshot = fixtureManager.tableSnapshot(tableId, botUserId);
  assert.equal(snapshot.hand.status, "RIVER");
  assert.equal(fixtureManager.applyAction({ tableId, handId: snapshot.hand.handId, userId: botUserId, requestId: "fixture-river-check-1", action: "CHECK", amount: 0 }).accepted, true);

  const baseRiverState = fixtureManager.persistedPokerState(tableId);
  const riverVersion = fixtureManager.persistedStateVersion(tableId);
  assert.equal(baseRiverState.phase, "RIVER");
  assert.equal(baseRiverState.turnUserId, actorUserId);

  const riverState = {
    ...baseRiverState,
    handStartStacksByUserId: { [actorUserId]: 100, [botUserId]: 10 },
    contributionsByUserId: { [actorUserId]: 10, [botUserId]: 10 },
    stacks: { [actorUserId]: 90, [botUserId]: 0 },
    holeCardsByUserId: {
      [actorUserId]: ["AS", "AH"],
      [botUserId]: ["2C", "2D"]
    },
    community: ["KS", "QD", "JC", "9H", "4S"]
  };

  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}', buy_in: 100 },
        seatRows: [
          { user_id: actorUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 90 },
          { user_id: botUserId, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 0, bot_profile: "NORMAL" }
        ],
        stateRow: { version: riverVersion, state: riverState }
      }
    }
  });

  const randomModule = await writeTestModule("Math.random = () => 0;", "reaction-random-zero.mjs");
  const serverOptions = {
    nodeArgs: ["--import", randomModule.filePath],
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_POKER_SETTLED_REVEAL_MS: "5000",
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000"
    }
  };
  const serverRuntime = await createServer(serverOptions);

  try {
    await waitForListening(serverRuntime.child, 5000);
    const ws = await connectClient(serverRuntime.port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: actorUserId }), "auth-reaction-pipeline");

    sendFrame(ws, {
      version: "1.0",
      type: "table_join",
      requestId: "join-reaction-pipeline",
      ts: "2026-08-07T12:00:00Z",
      payload: { tableId }
    });
    assert.equal((await nextCommandResultForRequest(ws, "join-reaction-pipeline")).payload.status, "accepted");
    await nextMessageOfType(ws, "table_state");

    const reactionPromise = nextMessageMatching(
      ws,
      (frame) => frame?.type === "table_reaction" && frame?.payload?.seatNo === 2,
      3000
    );

    sendFrame(ws, {
      version: "1.0",
      type: "act",
      requestId: "act-settle-all-in",
      ts: new Date().toISOString(),
      payload: { tableId, handId: riverState.handId, action: "check" }
    });
    const actAck = await nextCommandResultForRequest(ws, "act-settle-all-in");
    assert.equal(actAck.payload.status, "accepted");

    const reactionFrame = await reactionPromise;
    assert.equal(reactionFrame.type, "table_reaction");
    assert.deepEqual(reactionFrame.payload, {
      seatNo: 2,
      reactionKey: "all_in_oh_no"
    });
    assert.equal(reactionFrame.payload.targetSeatNo, undefined);

    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "snap-reaction-pipeline",
      ts: new Date().toISOString(),
      payload: { tableId, view: "snapshot" }
    });
    const snapshotFrame = await nextMessageOfType(ws, "stateSnapshot");
    const snapshotStr = JSON.stringify(snapshotFrame.payload);
    assert.equal(snapshotStr.includes("handStartStacksByUserId"), false);
    assert.equal(snapshotStr.includes("contributionsByUserId"), false);

    const reactionStr = JSON.stringify(reactionFrame.payload);
    assert.equal(reactionStr.includes("handStartStacksByUserId"), false);
    assert.equal(reactionStr.includes("contributionsByUserId"), false);

    ws.close();
  } finally {
    if (serverRuntime.child.exitCode === null) serverRuntime.child.kill("SIGTERM");
    await waitForExit(serverRuntime.child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(randomModule.dir, { recursive: true, force: true });
  }
});

test("duplicate act requestId is idempotent and does not emit extra advancing state", async () => {
  const secret = "test-secret";
  const tableId = "table_replace_act_idempotent";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [
        { user_id: "seat_actor", seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({ env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, SUPABASE_DB_URL: "", ...persistedBootstrapFixturesEnv(fixtures) } });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "seat_actor" }), "auth-idem-actor");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-idem-actor", ts: "2026-02-28T01:03:00Z", payload: { tableId } });
    const joinAck_join_idem_actor = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinAck_join_idem_actor.payload.requestId, "join-idem-actor");
    assert.equal(joinAck_join_idem_actor.payload.status, "accepted");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-idem-actor", ts: "2026-02-28T01:03:01Z", payload: { tableId, view: "snapshot" } });
    const baseline = await nextMessageOfType(ws, "stateSnapshot");

    const handId = baseline.payload.public.hand.handId;
    sendFrame(ws, { version: "1.0", type: "act", requestId: "act-idem", ts: "2026-02-28T01:03:02Z", payload: { tableId, handId, action: "fold" } });
    const firstResult = await nextMessageOfType(ws, "commandResult");
    assert.equal(firstResult.payload.status, "accepted");
    const firstUpdate = await nextStateUpdate(ws, { baseline: baseline.payload, timeoutMs: 4000 });
    assert.equal(firstUpdate.payload.stateVersion > baseline.payload.stateVersion, true);
    let latestVersion = firstUpdate.payload.stateVersion;
    for (;;) {
      const maybeFrame = await attemptMessage(ws, 300);
      if (!maybeFrame) {
        break;
      }
      if (maybeFrame.type === "stateSnapshot") {
        latestVersion = maybeFrame.payload.stateVersion;
      }
    }

    sendFrame(ws, { version: "1.0", type: "act", requestId: "act-idem", ts: "2026-02-28T01:03:03Z", payload: { tableId, handId, action: "fold" } });
    const replayResult = await nextMessageOfType(ws, "commandResult");
    assert.equal(replayResult.payload.status, "accepted");
    assert.equal(await attemptMessage(ws, 300), null);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-idem-after", ts: "2026-02-28T01:03:04Z", payload: { tableId, view: "snapshot" } });
    const afterReplay = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(afterReplay.payload.stateVersion, latestVersion);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("timeout sweep advances seated persisted table state under observe-only runtime", async () => {
  const secret = "timeout-secret";
  const tableId = "table_timeout_runtime";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
      seatRows: [
        { user_id: "timeout_a", seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: "timeout_b", seat_no: 2, status: "ACTIVE", is_bot: false }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_POKER_TURN_MS: "600",
      WS_POKER_SETTLED_REVEAL_MS: "500",
      WS_TIMEOUT_SWEEP_MS: "20",
      SUPABASE_DB_URL: "",
      ...observeOnlyJoinEnv(),
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  try {
    await waitForListening(child, 5000);
    const wsA = await connectClient(port);
    const wsB = await connectClient(port);
    await hello(wsA);
    await hello(wsB);
    await auth(wsA, makeHs256Jwt({ secret, sub: "timeout_a" }), "auth-timeout-a");
    await auth(wsB, makeHs256Jwt({ secret, sub: "timeout_b" }), "auth-timeout-b");

    sendFrame(wsA, { version: "1.0", type: "table_join", requestId: "join-timeout-a", ts: "2026-02-28T00:40:01Z", payload: { tableId } });
    const joinAck_join_timeout_a = await nextMessageOfType(wsA, "commandResult");
    assert.equal(joinAck_join_timeout_a.payload.requestId, "join-timeout-a");
    assert.equal(joinAck_join_timeout_a.payload.status, "accepted");
    sendFrame(wsB, { version: "1.0", type: "table_join", requestId: "join-timeout-b", ts: "2026-02-28T00:40:02Z", payload: { tableId } });
    const joinAck_join_timeout_b = await nextMessageOfType(wsB, "commandResult");
    assert.equal(joinAck_join_timeout_b.payload.requestId, "join-timeout-b");
    assert.equal(joinAck_join_timeout_b.payload.status, "accepted");

    sendFrame(wsA, { version: "1.0", type: "table_state_sub", requestId: "snap-timeout-a", ts: "2026-02-28T00:40:03Z", payload: { tableId, view: "snapshot" } });
    const base = await nextMessageOfType(wsA, "stateSnapshot");

    const settledUpdate = await nextStateUpdate(wsA, { baseline: base.payload, timeoutMs: 5000 });
    assert.equal(settledUpdate.frame.type, "stateSnapshot");
    assert.equal(settledUpdate.payload.stateVersion > base.payload.stateVersion, true);
    assert.equal(settledUpdate.payload.public.hand.status, "SETTLED");
    assert.equal(Number.isFinite(settledUpdate.payload.public.turn.startedAt), false);
    assert.equal(Number.isFinite(settledUpdate.payload.public.turn.deadlineAt), false);
    assert.equal(Object.prototype.hasOwnProperty.call(settledUpdate.payload.public, "holeCardsByUserId"), false);
    const nextHandUpdate = await nextStateUpdate(wsA, { baseline: settledUpdate.payload, timeoutMs: 5000 });
    assert.equal(nextHandUpdate.payload.public.hand.status, "PREFLOP");
    assert.equal(Number.isFinite(nextHandUpdate.payload.public.turn.startedAt), true);
    assert.equal(Number.isFinite(nextHandUpdate.payload.public.turn.deadlineAt), true);
    assert.equal(nextHandUpdate.payload.public.turn.deadlineAt > nextHandUpdate.payload.public.turn.startedAt, true);
    assert.equal(await attemptMessage(wsA, 300), null);

    wsA.close();
    wsB.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("timeout sweep plus queued bot step returns actionable human snapshot without state drift", async () => {
  const secret = "timeout-bot-secret";
  const humanUserId = "timeout_human";
  const botUserId = makeBotUserId("timeout_bot");
  const tableId = "table_timeout_bot_step_runtime";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
      seatRows: [
        { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: botUserId, seat_no: 2, status: "ACTIVE", is_bot: true }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_POKER_TURN_MS: "350",
      WS_TIMEOUT_SWEEP_MS: "20",
      SUPABASE_DB_URL: "",
      ...observeOnlyJoinEnv(),
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  const isActionableHumanSnapshot = (payload) => {
    const turnUserId = payload?.public?.turn?.userId;
    const legalActions = Array.isArray(payload?.public?.legalActions?.actions)
      ? payload.public.legalActions.actions
      : [];
    return turnUserId === humanUserId && legalActions.length > 0;
  };

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (text.includes("ws_bot_autoplay") || text.includes("ws_table_command_failed")) {
        serverLogs.push(text.trim());
      }
    });
    const humanWs = await connectClient(port);
    await hello(humanWs);
    await auth(humanWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-timeout-human");

    sendFrame(humanWs, { version: "1.0", type: "table_join", requestId: "join-timeout-human", ts: "2026-02-28T00:50:01Z", payload: { tableId } });
    const joinAck = await nextMessageOfType(humanWs, "commandResult");
    assert.equal(joinAck.payload.status, "accepted");
    await nextMessageOfType(humanWs, "table_state");

    sendFrame(humanWs, { version: "1.0", type: "table_state_sub", requestId: "snap-timeout-human-initial", ts: "2026-02-28T00:50:02Z", payload: { tableId, view: "snapshot" } });
    let current = await nextMessageOfType(humanWs, "stateSnapshot");
    let baseline = current.payload;

    if (!isActionableHumanSnapshot(baseline)) {
      const humanTurn = await nextMessageMatching(
        humanWs,
        (frame) => frame?.type === "stateSnapshot" && isActionableHumanSnapshot(frame.payload),
        7000
      );
      current = humanTurn;
      baseline = humanTurn.payload;
    }

    const beforeTimeoutVersion = Number(baseline.stateVersion || 0);
    const beforeTimeoutHandId = baseline?.public?.hand?.handId || null;
    assert.equal(isActionableHumanSnapshot(baseline), true);
    assert.equal(typeof beforeTimeoutHandId, "string");
    assert.equal(beforeTimeoutHandId.length > 0, true);

    const observedFrames = [];
    let afterTimeoutAndBotStep = null;
    const afterTimeoutDeadline = Date.now() + 9000;
    while (Date.now() < afterTimeoutDeadline) {
      const remaining = Math.max(50, afterTimeoutDeadline - Date.now());
      const frame = await attemptMessage(humanWs, Math.min(remaining, 1200));
      if (!frame) {
        continue;
      }
      observedFrames.push({
        type: frame.type,
        stateVersion: Number(frame?.payload?.stateVersion || 0),
        handId: frame?.payload?.public?.hand?.handId || null,
        turnUserId: frame?.payload?.public?.turn?.userId || null,
        legalActions: Array.isArray(frame?.payload?.public?.legalActions?.actions)
          ? frame.payload.public.legalActions.actions.slice()
          : []
      });
      if (
        frame?.type === "stateSnapshot"
        && isActionableHumanSnapshot(frame.payload)
        && Number(frame.payload?.stateVersion || 0) > beforeTimeoutVersion
      ) {
        afterTimeoutAndBotStep = frame;
        break;
      }
    }
    assert.ok(afterTimeoutAndBotStep, `${JSON.stringify(observedFrames)}\nLOGS:\n${serverLogs.slice(-20).join("\n")}`);

    const finalPayload = afterTimeoutAndBotStep.payload;
    const finalLegalActions = Array.isArray(finalPayload?.public?.legalActions?.actions)
      ? finalPayload.public.legalActions.actions
      : [];
    assert.equal(finalPayload.public.turn.userId, humanUserId);
    assert.equal(Number(finalPayload.stateVersion) > beforeTimeoutVersion, true);
    assert.equal(finalPayload.public.legalActions.seat, 1);
    assert.equal(finalLegalActions.length > 0, true);
    assert.equal(Object.prototype.hasOwnProperty.call(finalPayload.public, "holeCardsByUserId"), false);

    humanWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("queued timeout and bot runtime preserves state shape through timeout resolution", async () => {
  const secret = "many-hands-secret";
  const humanUserId = "many_hands_human";
  const botUserId = makeBotUserId("many_hands_bot");
  const tableId = "table_many_hands_runtime";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [
        { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: botUserId, seat_no: 2, status: "ACTIVE", is_bot: true }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_POKER_TURN_MS: "300",
      WS_POKER_SETTLED_REVEAL_MS: "0",
      WS_TIMEOUT_SWEEP_MS: "20",
      SUPABASE_DB_URL: "",
      ...observeOnlyJoinEnv(),
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  const actionableHumanSnapshot = (payload) => {
    const turnUserId = payload?.public?.turn?.userId;
    const legalActions = Array.isArray(payload?.public?.legalActions?.actions)
      ? payload.public.legalActions.actions
      : [];
    return turnUserId === humanUserId && legalActions.length > 0;
  };

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (text.includes("ws_table_command_failed") || text.includes("ws_bot_autoplay_failed")) {
        serverLogs.push(text.trim());
      }
    });

    const humanWs = await connectClient(port);
    await hello(humanWs);
    await auth(humanWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-many-hands-human");

    sendFrame(humanWs, { version: "1.0", type: "table_join", requestId: "join-many-hands-human", ts: "2026-02-28T01:10:01Z", payload: { tableId } });
    const joinAck = await nextMessageOfType(humanWs, "commandResult");
    assert.equal(joinAck.payload.status, "accepted");
    await nextMessageOfType(humanWs, "table_state");

    sendFrame(humanWs, { version: "1.0", type: "table_state_sub", requestId: "snap-many-hands-initial", ts: "2026-02-28T01:10:02Z", payload: { tableId, view: "snapshot" } });
    let current = await nextMessageOfType(humanWs, "stateSnapshot");
    let baseline = current.payload;

    if (!actionableHumanSnapshot(baseline)) {
      const humanTurn = await nextMessageMatching(
        humanWs,
        (frame) => frame?.type === "stateSnapshot" && actionableHumanSnapshot(frame.payload),
        7000
      );
      current = humanTurn;
      baseline = humanTurn.payload;
    }

    const baselineMembers = Array.isArray(baseline?.table?.members) ? baseline.table.members : [];
    const baselineStacks = baseline?.public?.stacks && typeof baseline.public.stacks === "object"
      ? baseline.public.stacks
      : {};
    const baselinePotTotal = Number(baseline?.public?.pot?.total || 0);
    const baselineChipTotal = Object.values(baselineStacks).reduce((sum, value) => sum + Number(value || 0), 0) + baselinePotTotal;
    const baselineMemberRows = baselineMembers.map((member) => `${member.userId}:${member.seat}`).sort();
    const baselineStackKeys = Object.keys(baselineStacks).sort();
    const beforeTimeoutVersion = Number(baseline?.stateVersion || 0);

    const observedFrames = [];
    let afterTimeoutResolution = null;
    const afterTimeoutDeadline = Date.now() + 9000;
    while (Date.now() < afterTimeoutDeadline) {
      const remaining = Math.max(50, afterTimeoutDeadline - Date.now());
      const frame = await attemptMessage(humanWs, Math.min(remaining, 1200));
      if (!frame) {
        continue;
      }
      observedFrames.push({
        type: frame.type,
        stateVersion: Number(frame?.payload?.stateVersion || 0),
        handId: frame?.payload?.public?.hand?.handId || null,
        turnUserId: frame?.payload?.public?.turn?.userId || null,
        legalActions: Array.isArray(frame?.payload?.public?.legalActions?.actions)
          ? frame.payload.public.legalActions.actions.slice()
          : []
      });
      if (
        frame?.type === "stateSnapshot"
        && Number(frame.payload?.stateVersion || 0) > beforeTimeoutVersion
      ) {
        afterTimeoutResolution = frame;
        break;
      }
    }

    assert.ok(afterTimeoutResolution, JSON.stringify(observedFrames));
    const finalPayload = afterTimeoutResolution.payload;
    const finalMembers = Array.isArray(finalPayload?.table?.members) ? finalPayload.table.members : [];
    const finalStacks = finalPayload?.public?.stacks && typeof finalPayload.public.stacks === "object"
      ? finalPayload.public.stacks
      : {};
    const finalPotTotal = Number(finalPayload?.public?.pot?.total || 0);
    const finalChipTotal = Object.values(finalStacks).reduce((sum, value) => sum + Number(value || 0), 0) + finalPotTotal;
    const finalLegalActions = Array.isArray(finalPayload?.public?.legalActions?.actions)
      ? finalPayload.public.legalActions.actions
      : [];

    assert.deepEqual(finalMembers.map((member) => `${member.userId}:${member.seat}`).sort(), baselineMemberRows);
    assert.deepEqual(Object.keys(finalStacks).sort(), baselineStackKeys);
    assert.equal(finalChipTotal, baselineChipTotal);
    assert.equal(Number(finalPayload.stateVersion) > beforeTimeoutVersion, true);
    assert.equal(
      actionableHumanSnapshot(finalPayload) || finalPayload?.public?.hand?.status === "SETTLED" || finalPayload?.public?.turn?.userId == null,
      true,
      JSON.stringify(observedFrames)
    );
    if (actionableHumanSnapshot(finalPayload)) {
      assert.equal(finalLegalActions.length > 0, true);
    }
    assert.deepEqual(serverLogs, []);

    humanWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("resync during your turn keeps actionable snapshot on the same live hand", async () => {
  const secret = "resync-turn-secret";
  const humanUserId = "resume_turn_human";
  const botUserId = makeBotUserId("resume_turn_bot");
  const tableId = "table_resume_turn_runtime";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [
        { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: botUserId, seat_no: 2, status: "ACTIVE", is_bot: true }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_POKER_TURN_MS: "2500",
      SUPABASE_DB_URL: "",
      ...observeOnlyJoinEnv(),
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  const isActionableHumanSnapshot = (payload) => {
    const turnUserId = payload?.public?.turn?.userId;
    const legalActions = Array.isArray(payload?.public?.legalActions?.actions)
      ? payload.public.legalActions.actions
      : [];
    return turnUserId === humanUserId && legalActions.length > 0;
  };

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: humanUserId }), "auth-resume-turn-human");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-resume-turn-human", ts: "2026-02-28T01:20:01Z", payload: { tableId } });
    const joinAck = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinAck.payload.status, "accepted");
    await nextMessageOfType(ws, "table_state");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-resume-turn-human", ts: "2026-02-28T01:20:02Z", payload: { tableId, view: "snapshot" } });
    const firstTurn = await nextMessageMatching(
      ws,
      (frame) => frame?.type === "stateSnapshot" && isActionableHumanSnapshot(frame.payload),
      8000
    );

    const firstHandId = firstTurn.payload?.public?.hand?.handId || null;
    const firstSeq = Number(firstTurn.seq || 0);
    const firstLegalActions = Array.isArray(firstTurn.payload?.public?.legalActions?.actions)
      ? firstTurn.payload.public.legalActions.actions.slice().sort()
      : [];
    assert.equal(typeof firstHandId, "string");
    assert.equal(firstHandId.length > 0, true);
    assert.equal(firstSeq > 0, true);
    assert.equal(firstLegalActions.length > 0, true);

    ws.close();

    const ws2 = await connectClient(port);
    await hello(ws2);
    await auth(ws2, makeHs256Jwt({ secret, sub: humanUserId }), "auth-resume-turn-human-2");
    sendFrame(ws2, {
      version: "1.0",
      type: "resync",
      requestId: "resync-turn-human",
      roomId: tableId,
      ts: "2026-02-28T01:20:03Z",
      payload: { tableId, reason: "reconnect_during_turn" }
    });
    const resynced = await nextMessageOfType(ws2, "table_state");
    const resumedHandId = resynced.payload?.hand?.handId || null;
    const resumedLegalActions = Array.isArray(resynced.payload?.legalActions?.actions)
      ? resynced.payload.legalActions.actions.slice().sort()
      : Array.isArray(resynced.payload?.legalActions)
        ? resynced.payload.legalActions.slice().sort()
        : [];
    assert.equal(resynced.payload?.turn?.userId, humanUserId);
    assert.equal(resumedHandId, firstHandId);
    assert.deepEqual(resumedLegalActions, firstLegalActions);

    ws2.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("timeout during disconnect does not close active table and reconnect snapshot returns latest actionable state", async () => {
  const secret = "disconnect-timeout-secret";
  const humanUserId = "disconnect_timeout_human";
  const botUserId = makeBotUserId("disconnect_timeout_bot");
  const tableId = "table_disconnect_timeout_runtime";
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
      seatRows: [
        { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false },
        { user_id: botUserId, seat_no: 2, status: "ACTIVE", is_bot: true }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_POKER_TURN_MS: "350",
      WS_TIMEOUT_SWEEP_MS: "20",
      WS_PRESENCE_TTL_MS: "10000",
      SUPABASE_DB_URL: "",
      ...observeOnlyJoinEnv(),
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  const isActionableHumanSnapshot = (payload) => {
    const turnUserId = payload?.public?.turn?.userId;
    const legalActions = Array.isArray(payload?.public?.legalActions?.actions)
      ? payload.public.legalActions.actions
      : [];
    return turnUserId === humanUserId && legalActions.length > 0;
  };

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (text.includes("table_closed") || text.includes("ws_table_command_failed")) {
        serverLogs.push(text.trim());
      }
    });

    const humanWs = await connectClient(port);
    const observerWs = await connectClient(port);
    await hello(humanWs);
    await hello(observerWs);
    await auth(humanWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-disconnect-timeout-human");
    await auth(observerWs, makeHs256Jwt({ secret, sub: "disconnect_timeout_observer" }), "auth-disconnect-timeout-observer");

    sendFrame(humanWs, { version: "1.0", type: "table_join", requestId: "join-disconnect-timeout-human", ts: "2026-02-28T01:25:01Z", payload: { tableId } });
    const joinAck = await nextMessageOfType(humanWs, "commandResult");
    assert.equal(joinAck.payload.status, "accepted");
    await nextMessageOfType(humanWs, "table_state");

    sendFrame(observerWs, { version: "1.0", type: "table_state_sub", requestId: "snap-disconnect-timeout-observer", ts: "2026-02-28T01:25:02Z", payload: { tableId } });
    await nextMessageOfType(observerWs, "table_state");

    sendFrame(humanWs, { version: "1.0", type: "table_state_sub", requestId: "snap-disconnect-timeout-human", ts: "2026-02-28T01:25:03Z", payload: { tableId, view: "snapshot" } });
    const firstTurn = await nextMessageMatching(
      humanWs,
      (frame) => frame?.type === "stateSnapshot" && isActionableHumanSnapshot(frame.payload),
      8000
    );

    const baselineVersion = Number(firstTurn.payload?.stateVersion || 0);
    assert.equal(baselineVersion > 0, true);

    humanWs.close();

    const observedFrames = [];
    let progressed = null;
    const progressedDeadline = Date.now() + 9000;
    while (Date.now() < progressedDeadline) {
      const remaining = Math.max(50, progressedDeadline - Date.now());
      const frame = await attemptMessage(observerWs, Math.min(remaining, 1200));
      if (!frame) {
        continue;
      }
      observedFrames.push({
        type: frame.type,
        stateVersion: Number(frame?.payload?.stateVersion || 0),
        handId: frame?.payload?.public?.hand?.handId || frame?.payload?.hand?.handId || null,
        turnUserId: frame?.payload?.public?.turn?.userId || frame?.payload?.turn?.userId || null,
        legalActions: Array.isArray(frame?.payload?.public?.legalActions?.actions)
          ? frame.payload.public.legalActions.actions.slice()
          : Array.isArray(frame?.payload?.legalActions?.actions)
            ? frame.payload.legalActions.actions.slice()
            : Array.isArray(frame?.payload?.legalActions)
              ? frame.payload.legalActions.slice()
              : []
      });
      if (
        frame?.type === "stateSnapshot"
        && frame?.payload?.public?.turn?.userId === humanUserId
        && Number(frame.payload?.stateVersion || 0) > baselineVersion
      ) {
        progressed = frame;
        break;
      }
    }
    assert.ok(progressed, `${JSON.stringify(observedFrames)}\nLOGS:\n${serverLogs.slice(-20).join("\n")}`);

    const expectedHandId = progressed.payload?.public?.hand?.handId || null;
    assert.equal(progressed.payload?.public?.turn?.userId, humanUserId);
    assert.equal(typeof expectedHandId, "string");
    assert.equal(expectedHandId.length > 0, true);

    const reconnectedWs = await connectClient(port);
    await hello(reconnectedWs);
    await auth(reconnectedWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-disconnect-timeout-human-2");
    sendFrame(reconnectedWs, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "snap-disconnect-timeout-human-reconnect",
      ts: "2026-02-28T01:25:04Z",
      payload: { tableId, view: "snapshot" }
    });
    const resynced = await nextMessageOfType(reconnectedWs, "stateSnapshot");
    const resumedLegalActions = Array.isArray(resynced.payload?.public?.legalActions?.actions)
      ? resynced.payload.public.legalActions.actions.slice().sort()
        : [];
    assert.equal(resynced.payload?.public?.turn?.userId, humanUserId);
    assert.equal(resynced.payload?.public?.hand?.handId, expectedHandId);
    assert.equal(resumedLegalActions.length > 0, true);
    assert.equal(Number(resynced.payload?.stateVersion || 0) >= Number(progressed.payload?.stateVersion || 0), true);
    assert.deepEqual(serverLogs, []);

    observerWs.close();
    reconnectedWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("human act against queued bots returns next actionable human snapshot", async () => {
  const secret = "human-bot-turn-secret";
  const humanUserId = "human_turn_user";
  const tableId = "table_human_bot_turn_runtime";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [
        { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
        { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100 },
        { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100 }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      SUPABASE_DB_URL: "",
      ...observeOnlyJoinEnv(),
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  const isActionableHumanSnapshot = (payload) => {
    const turnUserId = payload?.public?.turn?.userId;
    const legalActions = Array.isArray(payload?.public?.legalActions?.actions)
      ? payload.public.legalActions.actions
      : [];
    return turnUserId === humanUserId && legalActions.length > 0;
  };

  try {
    await waitForListening(child, 5000);
    const serverLogs = [];
    child.stdout.on("data", (buf) => {
      const text = String(buf || "");
      if (text.includes("ws_bot_autoplay") || text.includes("ws_table_command_failed")) {
        serverLogs.push(text.trim());
      }
    });
    const humanWs = await connectClient(port);
    await hello(humanWs);
    await auth(humanWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-human-bot-turn");

    sendFrame(humanWs, { version: "1.0", type: "table_join", requestId: "join-human-bot-turn", ts: "2026-02-28T00:55:01Z", payload: { tableId } });
    const joinAck = await nextMessageOfType(humanWs, "commandResult");
    assert.equal(joinAck.payload.status, "accepted");
    await nextMessageOfType(humanWs, "table_state");

    sendFrame(humanWs, { version: "1.0", type: "table_state_sub", requestId: "snap-human-bot-turn-baseline", ts: "2026-02-28T00:55:02Z", payload: { tableId, view: "snapshot" } });
    let baselineSnapshot = await nextMessageOfType(humanWs, "stateSnapshot");
    if (baselineSnapshot.payload?.public?.hand?.status === "LOBBY") {
      sendFrame(humanWs, { version: "1.0", type: "start_hand", requestId: "start-human-bot-turn", ts: "2026-02-28T00:55:02Z", payload: { tableId } });
      const startAck = await nextCommandResultForRequest(humanWs, "start-human-bot-turn");
      assert.equal(["accepted", "rejected"].includes(startAck.payload.status), true);
      if (startAck.payload.status === "rejected") {
        assert.equal(startAck.payload.reason, "already_live");
      }
      baselineSnapshot = await nextMessageMatching(
        humanWs,
        (frame) => frame?.type === "stateSnapshot",
        15000
      );
    }

    const firstHumanTurn = isActionableHumanSnapshot(baselineSnapshot.payload)
      ? baselineSnapshot
      : await nextMessageMatching(
          humanWs,
          (frame) => frame?.type === "stateSnapshot" && isActionableHumanSnapshot(frame.payload),
          15000
        );

    const firstPayload = firstHumanTurn.payload;
    const handId = firstPayload?.public?.hand?.handId;
    const legalActions = Array.isArray(firstPayload?.public?.legalActions?.actions)
      ? firstPayload.public.legalActions.actions
      : [];
    assert.equal(typeof handId, "string");
    assert.equal(handId.length > 0, true);
    assert.equal(legalActions.length > 0, true);

    const action = legalActions.includes("CALL")
      ? "call"
      : legalActions.includes("CHECK")
        ? "check"
        : "fold";
    sendFrame(humanWs, {
      version: "1.0",
      type: "act",
      requestId: "act-human-bot-turn",
      ts: "2026-02-28T00:55:03Z",
      payload: { tableId, handId, action }
    });
    const actAck = await nextCommandResultForRequest(humanWs, "act-human-bot-turn");
    assert.equal(actAck.payload.status, "accepted");

    const observedFrames = [];
    let secondHumanTurn = null;
    const secondTurnDeadline = Date.now() + 8000;
    while (Date.now() < secondTurnDeadline) {
      const remaining = Math.max(50, secondTurnDeadline - Date.now());
      const frame = await attemptMessage(humanWs, Math.min(remaining, 1200));
      if (!frame) {
        continue;
      }
      observedFrames.push({
        type: frame.type,
        stateVersion: Number(frame?.payload?.stateVersion || 0),
        turnUserId: frame?.payload?.public?.turn?.userId || null,
        legalActions: Array.isArray(frame?.payload?.public?.legalActions?.actions)
          ? frame.payload.public.legalActions.actions.slice()
          : []
      });
      if (
        frame?.type === "stateSnapshot"
        && isActionableHumanSnapshot(frame.payload)
        && Number(frame.payload?.stateVersion || 0) > Number(firstPayload?.stateVersion || 0)
      ) {
        secondHumanTurn = frame;
        break;
      }
    }
    assert.ok(secondHumanTurn, `${JSON.stringify(observedFrames)}\nLOGS:\n${serverLogs.slice(-20).join("\n")}`);

    const secondPayload = secondHumanTurn.payload;
    const secondLegalActions = Array.isArray(secondPayload?.public?.legalActions?.actions)
      ? secondPayload.public.legalActions.actions
      : [];
    assert.equal(secondPayload.public.turn.userId, humanUserId);
    assert.equal(Number(secondPayload.stateVersion) > Number(firstPayload.stateVersion), true);
    assert.equal(secondLegalActions.length > 0, true);
    assert.equal(Object.prototype.hasOwnProperty.call(secondPayload.public, "holeCardsByUserId"), false);

    humanWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("table_state_sub schedules autoplay for restored live bot turn before timeout sweep", async () => {
  const secret = "restored-bot-turn-sub-secret";
  const tableId = "table_restored_bot_turn_sub_autoplay";
  const humanUserId = "restored_sub_human";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const baseCoreState = {
    roomId: tableId,
    version: 8,
    maxSeats: 6,
    members: [
      { userId: humanUserId, seat: 1 },
      { userId: botSeat2, seat: 2 },
      { userId: botSeat3, seat: 3 }
    ],
    seats: [
      { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
      { userId: botSeat2, seatNo: 2, status: "ACTIVE" },
      { userId: botSeat3, seatNo: 3, status: "ACTIVE" }
    ],
    seatDetailsByUserId: {
      [humanUserId]: { isBot: false, stack: 100 },
      [botSeat2]: { isBot: true, botProfile: "NORMAL", stack: 100 },
      [botSeat3]: { isBot: true, botProfile: "NORMAL", stack: 100 }
    },
    publicStacks: {
      [humanUserId]: 100,
      [botSeat2]: 100,
      [botSeat3]: 100
    }
  };
  const liveState = {
    ...buildBootstrappedPokerState({
      tableId,
      coreState: baseCoreState,
      dealerSeatNo: 2,
      startingStacks: baseCoreState.publicStacks,
      handVersion: baseCoreState.version
    }),
    turnStartedAt: Date.now(),
    turnDeadlineAt: Date.now() + 60_000
  };
  assert.equal(liveState.turnUserId, botSeat2);

  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" },
          { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" }
        ],
        stateRow: { version: baseCoreState.version, state: liveState }
      }
    }
  });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: humanUserId }), "auth-restored-bot-turn-sub");

    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-restored-bot-turn",
      ts: "2026-02-28T01:45:01Z",
      payload: { tableId }
    });
    const initial = await nextMessageOfType(ws, "table_state");
    assert.equal(initial.payload.tableId, tableId);

    const autoplayUpdate = await nextMessageMatching(
      ws,
      (frame) => frame?.type === "stateSnapshot" && Number(frame?.payload?.stateVersion || 0) > baseCoreState.version,
      5000
    );
    assert.notEqual(autoplayUpdate.payload.public.turn.userId, botSeat2);

    const persisted = await readPersistedFile(filePath);
    assert.equal(persisted.tables[tableId].stateRow.version > baseCoreState.version, true);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("bot timeout safety suppresses repeated autoplay for the same failed turn fingerprint", async () => {
  const secret = "bot-timeout-same-state-suppression-secret";
  const tableId = "table_bot_timeout_same_state_suppression";
  const humanUserId = "timeout_suppression_human";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const baseCoreState = {
    roomId: tableId,
    version: 12,
    maxSeats: 6,
    members: [
      { userId: humanUserId, seat: 1 },
      { userId: botSeat2, seat: 2 },
      { userId: botSeat3, seat: 3 }
    ],
    seats: [
      { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
      { userId: botSeat2, seatNo: 2, status: "ACTIVE" },
      { userId: botSeat3, seatNo: 3, status: "ACTIVE" }
    ],
    seatDetailsByUserId: {
      [humanUserId]: { isBot: false, stack: 100 },
      [botSeat2]: { isBot: true, botProfile: "NORMAL", stack: 100 },
      [botSeat3]: { isBot: true, botProfile: "NORMAL", stack: 100 }
    },
    publicStacks: {
      [humanUserId]: 100,
      [botSeat2]: 100,
      [botSeat3]: 100
    }
  };
  const liveState = {
    ...buildBootstrappedPokerState({
      tableId,
      coreState: baseCoreState,
      dealerSeatNo: 2,
      startingStacks: baseCoreState.publicStacks,
      handVersion: baseCoreState.version
    }),
    turnStartedAt: Date.now() - 10_000,
    turnDeadlineAt: Date.now() - 5_000
  };
  assert.equal(liveState.turnUserId, botSeat2);

  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" },
          { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" }
        ],
        stateRow: { version: baseCoreState.version, state: liveState }
      }
    }
  });
  const invocationFile = path.join(dir, "bot-timeout-invocations.log");
  const autoplayModule = await writeTestModule(`
import fs from "node:fs";
const invocationFile = ${JSON.stringify(invocationFile)};
export function createAcceptedBotStepExecutor() {
  return async ({ trigger }) => {
    fs.appendFileSync(invocationFile, \`\${trigger || "unknown"}\\n\`, "utf8");
    return {
      ok: false,
      changed: false,
      actionCount: 0,
      reason: "showdown_incomplete_community",
      phase: "PREFLOP"
    };
  };
}
`, "same-state-bot-timeout-adapter.mjs");
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_ACCEPTED_BOT_AUTOPLAY_ADAPTER_MODULE_PATH: autoplayModule.filePath,
      WS_TIMEOUT_SWEEP_MS: "50",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000"
    }
  });
  const serverLogs = [];
  child.stdout.on("data", (buf) => {
    serverLogs.push(String(buf));
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: humanUserId }), "auth-bot-timeout-suppression");
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "sub-bot-timeout-suppression",
      ts: "2026-07-23T00:00:00Z",
      payload: { tableId }
    });
    await nextMessageOfType(ws, "table_state");

    const suppressionDeadline = Date.now() + 3000;
    while (Date.now() < suppressionDeadline) {
      if (serverLogs.join("").includes("ws_bot_timeout_safety_same_state_retry_suppressed")) break;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    assert.match(serverLogs.join(""), /ws_bot_timeout_safety_same_state_retry_suppressed/);

    await new Promise((resolve) => setTimeout(resolve, 250));
    const suppressedRaw = await fs.readFile(invocationFile, "utf8");
    const suppressedInvocationCount = suppressedRaw.trim().split("\n").length;

    sendFrame(ws, {
      version: "1.0",
      type: "resync",
      requestId: "resync-bot-timeout-suppression",
      ts: "2026-07-23T00:00:01Z",
      payload: { tableId }
    });
    await nextMessageOfType(ws, "table_state");
    await new Promise((resolve) => setTimeout(resolve, 250));

    const finalRaw = await fs.readFile(invocationFile, "utf8");
    assert.equal(finalRaw.trim().split("\n").length, suppressedInvocationCount);

    const joinedLogs = serverLogs.join("");
    const terminalLogs = joinedLogs
      .split("\n")
      .filter((line) => line.includes("ws_bot_timeout_safety_same_state_retry_suppressed"));
    assert.equal(terminalLogs.length, 1, joinedLogs);
    assert.match(terminalLogs[0], new RegExp(`"tableId":"${tableId}"`));
    assert.match(terminalLogs[0], new RegExp(`"handId":"${liveState.handId}"`));
    assert.match(terminalLogs[0], /"stateVersion":12/);
    assert.match(terminalLogs[0], new RegExp(`"turnUserId":"${botSeat2}"`));
    assert.match(terminalLogs[0], /"phase":"PREFLOP"/);
    assert.match(terminalLogs[0], /"reason":"showdown_incomplete_community"/);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(autoplayModule.dir, { recursive: true, force: true });
  }
});

test("resync schedules autoplay for restored live bot turn before timeout sweep", async () => {
  const secret = "restored-bot-turn-resync-secret";
  const tableId = "table_restored_bot_turn_resync_autoplay";
  const humanUserId = "restored_resync_human";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const baseCoreState = {
    roomId: tableId,
    version: 8,
    maxSeats: 6,
    members: [
      { userId: humanUserId, seat: 1 },
      { userId: botSeat2, seat: 2 },
      { userId: botSeat3, seat: 3 }
    ],
    seats: [
      { userId: humanUserId, seatNo: 1, status: "ACTIVE" },
      { userId: botSeat2, seatNo: 2, status: "ACTIVE" },
      { userId: botSeat3, seatNo: 3, status: "ACTIVE" }
    ],
    seatDetailsByUserId: {
      [humanUserId]: { isBot: false, stack: 100 },
      [botSeat2]: { isBot: true, botProfile: "NORMAL", stack: 100 },
      [botSeat3]: { isBot: true, botProfile: "NORMAL", stack: 100 }
    },
    publicStacks: {
      [humanUserId]: 100,
      [botSeat2]: 100,
      [botSeat3]: 100
    }
  };
  const liveState = {
    ...buildBootstrappedPokerState({
      tableId,
      coreState: baseCoreState,
      dealerSeatNo: 2,
      startingStacks: baseCoreState.publicStacks,
      handVersion: baseCoreState.version
    }),
    turnStartedAt: Date.now(),
    turnDeadlineAt: Date.now() + 60_000
  };
  assert.equal(liveState.turnUserId, botSeat2);

  const { dir, filePath } = await writePersistedFile({
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}' },
        seatRows: [
          { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
          { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" },
          { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100, bot_profile: "NORMAL" }
        ],
        stateRow: { version: baseCoreState.version, state: liveState }
      }
    }
  });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_TIMEOUT_SWEEP_MS: "60000",
      WS_ZOMBIE_TABLE_SWEEP_MS: "60000"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: humanUserId }), "auth-restored-bot-turn-resync");

    sendFrame(ws, {
      version: "1.0",
      type: "resync",
      requestId: "resync-restored-bot-turn",
      ts: "2026-02-28T01:46:01Z",
      payload: { tableId }
    });
    const resynced = await nextMessageOfType(ws, "table_state");
    assert.equal(resynced.payload.tableId, tableId);

    const autoplayUpdate = await nextMessageMatching(
      ws,
      (frame) => frame?.type === "stateSnapshot" && Number(frame?.payload?.stateVersion || 0) > baseCoreState.version,
      5000
    );
    assert.notEqual(autoplayUpdate.payload.public.turn.userId, botSeat2);

    const persisted = await readPersistedFile(filePath);
    assert.equal(persisted.tables[tableId].stateRow.version > baseCoreState.version, true);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("observer snapshot stays public-state consistent with seated snapshot after queued bot progression", async () => {
  const secret = "observer-public-consistency-secret";
  const humanUserId = "observer_public_human";
  const observerUserId = "observer_public_observer";
  const tableId = "table_observer_public_consistency";
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const fixtures = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6, status: "active" },
      seatRows: [
        { user_id: humanUserId, seat_no: 1, status: "ACTIVE", is_bot: false, stack: 100 },
        { user_id: botSeat2, seat_no: 2, status: "ACTIVE", is_bot: true, stack: 100 },
        { user_id: botSeat3, seat_no: 3, status: "ACTIVE", is_bot: true, stack: 100 }
      ],
      stateRow: { version: 0, state: {} }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      SUPABASE_DB_URL: "",
      ...observeOnlyJoinEnv(),
      ...persistedBootstrapFixturesEnv(fixtures)
    }
  });

  const isActionableHumanSnapshot = (payload) => {
    const turnUserId = payload?.public?.turn?.userId;
    const legalActions = Array.isArray(payload?.public?.legalActions?.actions)
      ? payload.public.legalActions.actions
      : [];
    return turnUserId === humanUserId && legalActions.length > 0;
  };

  try {
    await waitForListening(child, 5000);
    const humanWs = await connectClient(port);
    const observerWs = await connectClient(port);
    await hello(humanWs);
    await hello(observerWs);
    await auth(humanWs, makeHs256Jwt({ secret, sub: humanUserId }), "auth-observer-public-human");
    await auth(observerWs, makeHs256Jwt({ secret, sub: observerUserId }), "auth-observer-public-observer");

    sendFrame(humanWs, { version: "1.0", type: "table_join", requestId: "join-observer-public-human", ts: "2026-02-28T01:30:01Z", payload: { tableId } });
    const humanJoinAck = await nextMessageOfType(humanWs, "commandResult");
    assert.equal(humanJoinAck.payload.status, "accepted");
    await nextMessageOfType(humanWs, "table_state");

    sendFrame(observerWs, { version: "1.0", type: "table_join", requestId: "join-observer-public-observer", ts: "2026-02-28T01:30:02Z", payload: { tableId } });
    const observerJoinAck = await nextMessageOfType(observerWs, "commandResult");
    assert.equal(observerJoinAck.payload.status, "accepted");

    sendFrame(humanWs, { version: "1.0", type: "table_state_sub", requestId: "snap-observer-public-human-initial", ts: "2026-02-28T01:30:03Z", payload: { tableId, view: "snapshot" } });
    let baselineSnapshot = await nextMessageOfType(humanWs, "stateSnapshot");
    if (baselineSnapshot.payload?.public?.hand?.status === "LOBBY") {
      sendFrame(humanWs, { version: "1.0", type: "start_hand", requestId: "start-observer-public-human", ts: "2026-02-28T01:30:03Z", payload: { tableId } });
      const startAck = await nextCommandResultForRequest(humanWs, "start-observer-public-human");
      assert.equal(["accepted", "rejected"].includes(startAck.payload.status), true);
      if (startAck.payload.status === "rejected") {
        assert.equal(startAck.payload.reason, "already_live");
      }
      baselineSnapshot = await nextMessageMatching(
        humanWs,
        (frame) => frame?.type === "stateSnapshot",
        8000
      );
    }

    const firstHumanTurn = isActionableHumanSnapshot(baselineSnapshot.payload)
      ? baselineSnapshot
      : await nextMessageMatching(
          humanWs,
          (frame) => frame?.type === "stateSnapshot" && isActionableHumanSnapshot(frame.payload),
          8000
        );

    const firstPayload = firstHumanTurn.payload;
    const handId = firstPayload?.public?.hand?.handId;
    const legalActions = Array.isArray(firstPayload?.public?.legalActions?.actions)
      ? firstPayload.public.legalActions.actions
      : [];
    assert.equal(typeof handId, "string");
    assert.equal(handId.length > 0, true);
    assert.equal(legalActions.length > 0, true);

    const action = legalActions.includes("CALL")
      ? "call"
      : legalActions.includes("CHECK")
        ? "check"
        : "fold";
    sendFrame(humanWs, {
      version: "1.0",
      type: "act",
      requestId: "act-observer-public-human",
      ts: "2026-02-28T01:30:04Z",
      payload: { tableId, handId, action }
    });
    const actAck = await nextCommandResultForRequest(humanWs, "act-observer-public-human");
    assert.equal(actAck.payload.status, "accepted");

    const secondHumanTurn = await nextMessageMatching(
      humanWs,
      (frame) =>
        frame?.type === "stateSnapshot"
        && isActionableHumanSnapshot(frame.payload)
        && Number(frame.payload?.stateVersion || 0) > Number(firstPayload?.stateVersion || 0),
      15000
    );

    const seatedPayload = secondHumanTurn.payload;
    assert.equal(seatedPayload.public.turn.userId, humanUserId);
    assert.equal(seatedPayload.public.legalActions.seat, 1);
    assert.equal(Array.isArray(seatedPayload.private?.holeCards), true);
    assert.equal(seatedPayload.private.holeCards.length, 2);

    const observerResponse = nextMessageForRequest(observerWs, {
      type: "stateSnapshot", requestId: "snap-observer-public-observer-final"
    });
    sendFrame(observerWs, { version: "1.0", type: "table_state_sub", requestId: "snap-observer-public-observer-final", ts: "2026-02-28T01:30:05Z", payload: { tableId, view: "snapshot" } });
    const observerSnapshot = await observerResponse;

    assert.equal(observerSnapshot.payload.stateVersion, seatedPayload.stateVersion);
    assert.deepEqual(observerSnapshot.payload.table, seatedPayload.table);
    assert.deepEqual(observerSnapshot.payload.you, { userId: observerUserId, seat: null });
    assert.equal("private" in observerSnapshot.payload, false);
    assert.deepEqual(observerSnapshot.payload.public, {
      ...seatedPayload.public,
      legalActions: { seat: null, actions: [] },
      actionConstraints: { toCall: null, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null, minBetAmount: null }
    });
    assert.equal(observerSnapshot.payload.table.memberCount, observerSnapshot.payload.table.members.length);
    assert.equal(Object.prototype.hasOwnProperty.call(observerSnapshot.payload.public, "holeCardsByUserId"), false);

    humanWs.close();
    observerWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
  }
});

test("WS act persists state to file-backed optimistic store", async () => {
  const secret = "persist-secret";
  const tableId = "table_ws_persist_act";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
        seatRows: [
          { user_id: "seat_actor", seat_no: 1, status: "ACTIVE", is_bot: false },
          { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false }
        ],
        stateRow: { version: 0, state: {} }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_PERSISTED_STATE_FILE: filePath }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "seat_actor" }), "auth-persist");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-persist", ts: "2026-02-28T02:00:00Z", payload: { tableId } });
    const joinAck_join_persist = await nextCommandResultForRequest(ws, "join-persist");
    await nextJoinTableState(ws, { requestId: "join-persist", tableId });
    assert.equal(joinAck_join_persist.payload.requestId, "join-persist");
    assert.equal(joinAck_join_persist.payload.status, "accepted");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-persist", ts: "2026-02-28T02:00:01Z", payload: { tableId, view: "snapshot" } });
    const baseline = await nextMessageForRequest(ws, { type: "stateSnapshot", requestId: "snap-persist" });
    const handId = baseline.payload.public.hand.handId;

    const resultPromise = nextCommandResultForRequest(ws, "act-persist");
    const stateUpdatePromise = nextStateUpdate(ws, { baseline: baseline.payload, timeoutMs: 4000 });
    sendFrame(ws, { version: "1.0", type: "act", requestId: "act-persist", ts: "2026-02-28T02:00:02Z", payload: { tableId, handId, action: "fold" } });
    const [result] = await Promise.all([resultPromise, stateUpdatePromise]);
    assert.equal(result.payload.status, "accepted");
    await new Promise((resolve) => setTimeout(resolve, 150));
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-persist-after", ts: "2026-02-28T02:00:03Z", payload: { tableId, view: "snapshot" } });
    const afterPersist = await nextMessageForRequest(ws, { type: "stateSnapshot", requestId: "snap-persist-after" });
    assert.equal(afterPersist.payload.stateVersion > baseline.payload.stateVersion, true);

    const persisted = await readPersistedFile(filePath);
    assert.equal(persisted.tables[tableId].stateRow.version, afterPersist.payload.stateVersion);
    assert.equal(typeof persisted.tables[tableId].lastActivityAt, "string");

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("disconnect cleanup close rewrite restores inert state and blocks repeated timeout sweeps", async () => {
  const secret = "disconnect-cleanup-closed-inert";
  const tableId = "table_disconnect_closed_inert";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
        seatRows: [{ user_id: "seat_user_closed", seat_no: 1, status: "ACTIVE", is_bot: false, stack: 500 }],
        stateRow: {
          version: 17,
          state: {
            handId: "h17",
            phase: "PREFLOP",
            turnUserId: "seat_user_closed",
            turnStartedAt: Date.now() - 30_000,
            turnDeadlineAt: Date.now() - 20_000,
            stacks: { seat_user_closed: 500 }
          }
        }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";
export function createInactiveCleanupExecutor({ env }) {
  return async ({ tableId, userId }) => {
    const raw = await fs.readFile(env.WS_PERSISTED_STATE_FILE, "utf8");
    const doc = JSON.parse(raw || "{}");
    const table = doc?.tables?.[tableId];
    if (!table) return { ok: true, changed: false, status: "seat_missing", retryable: false };
    table.tableRow = { ...(table.tableRow || {}), status: "CLOSED" };
    table.seatRows = (Array.isArray(table.seatRows) ? table.seatRows : []).map((row) =>
      row?.user_id === userId ? { ...row, status: "INACTIVE", stack: 0 } : row
    );
    const state = table?.stateRow?.state && typeof table.stateRow.state === "object" ? table.stateRow.state : {};
    const nextStacks = { ...(state.stacks || {}) };
    delete nextStacks[userId];
    table.stateRow = {
      ...(table.stateRow || { version: 0 }),
      state: {
        ...state,
        phase: "HAND_DONE",
        handId: "",
        handSeed: "",
        showdown: null,
        community: [],
        communityDealt: 0,
        pot: 0,
        potTotal: 0,
        sidePots: [],
        turnUserId: null,
        turnStartedAt: null,
        turnDeadlineAt: null,
        currentBet: 0,
        toCallByUserId: {},
        betThisRoundByUserId: {},
        actedThisRoundByUserId: {},
        stacks: nextStacks
      }
    };
    await fs.writeFile(env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");
    return { ok: true, changed: true, status: "cleaned_closed", closed: true, retryable: false };
  };
}
`, "inactive-cleanup-test-adapter-closed.mjs");

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_SEATED_RECONNECT_GRACE_MS: "0",
      WS_DISCONNECT_CLEANUP_SWEEP_MS: "25",
      WS_TIMEOUT_SWEEP_MS: "20",
      WS_POKER_SETTLED_REVEAL_MS: "0",
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: `file://${cleanupModule.filePath}`
    }
  });

  try {
    await waitForListening(child, 5000);
    const seated = await connectClient(port);
    const observer = await connectClient(port);
    await hello(seated);
    await hello(observer);
    await auth(seated, makeHs256Jwt({ secret, sub: "seat_user_closed" }), "auth-seat-cleanup-closed");
    await auth(observer, makeHs256Jwt({ secret, sub: "observer_user_closed" }), "auth-observer-cleanup-closed");

    sendFrame(seated, { version: "1.0", type: "table_join", requestId: "join-cleanup-closed-seat", ts: "2026-03-01T00:05:01Z", payload: { tableId } });
    await nextMessageOfType(seated, "commandResult");
    await nextMessageOfType(seated, "table_state");

    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-cleanup-closed-observer", ts: "2026-03-01T00:05:02Z", payload: { tableId } });
    const baseline = await nextMessageOfType(observer, "table_state");
    assert.equal(baseline.payload.members.some((member) => member.userId === "seat_user_closed"), true);

    seated.close();
    const afterDisconnect = await nextMessageMatching(
      observer,
      (frame) => frame?.type === "table_state" && frame?.roomId === tableId && frame?.payload?.members?.every((member) => member.userId !== "seat_user_closed"),
      5000
    );
    assert.equal(afterDisconnect.payload.members.some((member) => member.userId === "seat_user_closed"), false);
    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-cleanup-closed-observer-post", ts: "2026-03-01T00:05:03Z", payload: { tableId, view: "snapshot" } });
    // Membership disappearance can precede financial cleanup. Ignore an
    // unsolicited earlier snapshot and await the confirmed inert result.
    const afterCleanup = await nextMessageMatching(observer, frame =>
      frame?.type === "stateSnapshot" && frame?.roomId === tableId
      && frame?.payload?.public?.hand?.status === "HAND_DONE"
      && frame?.payload?.public?.turn?.userId === null, 5000);
    assert.equal(afterCleanup.payload.public.turn.userId, null);

    const versionAfterCleanup = afterCleanup.payload.stateVersion;
    await new Promise((resolve) => setTimeout(resolve, 250));
    const persistedAfterSweep = await readPersistedFile(filePath);
    assert.equal(persistedAfterSweep.tables[tableId].stateRow.state.phase, "HAND_DONE");
    assert.equal(persistedAfterSweep.tables[tableId].stateRow.version, versionAfterCleanup);
    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-cleanup-closed-observer-final", ts: "2026-03-01T00:05:04Z", payload: { tableId, view: "snapshot" } });
    const finalSnapshot = await nextMessageOfType(observer, "stateSnapshot");
    assert.equal(finalSnapshot.payload.public.turn.userId, null);
    assert.equal(finalSnapshot.payload.stateVersion, versionAfterCleanup);
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("disconnect cleanup restore failure does not broadcast stale success", async () => {
  const secret = "disconnect-cleanup-failure";
  const tableId = "table_disconnect_restore_fail";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
        seatRows: [{ user_id: "seat_user_fail", seat_no: 2, status: "ACTIVE", is_bot: false, stack: 500 }],
        stateRow: { version: 3, state: { handId: "h3", phase: "PREFLOP", turnUserId: "seat_user_fail", stacks: { seat_user_fail: 500 } } }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";
export function createInactiveCleanupExecutor({ env }) {
  return async ({ tableId, userId }) => {
    const raw = await fs.readFile(env.WS_PERSISTED_STATE_FILE, "utf8");
    const doc = JSON.parse(raw || "{}");
    const table = doc?.tables?.[tableId];
    if (!table) return { ok: true, changed: false, status: "seat_missing", retryable: false };
    table.seatRows = (table.seatRows || []).map((row) => row?.user_id === userId ? { ...row, status: "INACTIVE", stack: 0 } : row);
    table.stateRow = null;
    await fs.writeFile(env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");
    return { ok: true, changed: true, status: "cleaned", retryable: false };
  };
}
`, "inactive-cleanup-test-adapter-fail.mjs");

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_DISCONNECT_CLEANUP_SWEEP_MS: "25",
      WS_TIMEOUT_SWEEP_MS: "999999",
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: `file://${cleanupModule.filePath}`
    }
  });

  try {
    await waitForListening(child, 5000);
    const seated = await connectClient(port);
    const observer = await connectClient(port);
    await hello(seated);
    await hello(observer);
    await auth(seated, makeHs256Jwt({ secret, sub: "seat_user_fail" }), "auth-seat-fail");
    await auth(observer, makeHs256Jwt({ secret, sub: "observer_user_fail" }), "auth-observer-fail");

    sendFrame(seated, { version: "1.0", type: "table_join", requestId: "join-cleanup-fail-seat", ts: "2026-03-01T00:10:01Z", payload: { tableId } });
    await nextMessageOfType(seated, "commandResult");
    await nextMessageOfType(seated, "table_state");

    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-cleanup-fail-observer", ts: "2026-03-01T00:10:02Z", payload: { tableId } });
    await nextMessageOfType(observer, "table_state");

    seated.close();
    const maybePresenceUpdate = await attemptMessage(observer, 1200);
    if (maybePresenceUpdate) {
      assert.equal(maybePresenceUpdate.type, "table_state");
    }
    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-cleanup-fail-observer-snapshot", ts: "2026-03-01T00:10:03Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(observer, "stateSnapshot");
    assert.equal(snapshot.payload.public.turn.userId, "seat_user_fail");
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("disconnect cleanup already_closed evicts stale lobby table", async () => {
  const secret = "disconnect-cleanup-already-closed";
  const tableId = "table_disconnect_already_closed";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
        seatRows: [{ user_id: "seat_user_already_closed", seat_no: 1, status: "ACTIVE", is_bot: false, stack: 400 }],
        stateRow: {
          version: 8,
          state: {
            handId: "h8",
            phase: "TURN",
            turnUserId: "seat_user_already_closed",
            stacks: { seat_user_already_closed: 400 }
          }
        }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const cleanupModule = await writeTestModule(`
import fs from "node:fs/promises";
export function createInactiveCleanupExecutor({ env }) {
  return async ({ tableId, userId }) => {
    const raw = await fs.readFile(env.WS_PERSISTED_STATE_FILE, "utf8");
    const doc = JSON.parse(raw || "{}");
    const table = doc?.tables?.[tableId];
    if (!table) return { ok: true, changed: false, status: "already_closed", retryable: false };
    table.tableRow = { ...(table.tableRow || {}), status: "CLOSED" };
    table.seatRows = (Array.isArray(table.seatRows) ? table.seatRows : []).map((row) =>
      row?.user_id === userId ? { ...row, status: "INACTIVE", stack: 0 } : row
    );
    const state = table?.stateRow?.state && typeof table.stateRow.state === "object" ? table.stateRow.state : {};
    const nextStacks = { ...(state.stacks || {}) };
    delete nextStacks[userId];
    table.stateRow = {
      ...(table.stateRow || { version: 0 }),
      state: {
        ...state,
        phase: "HAND_DONE",
        handId: "",
        turnUserId: null,
        turnStartedAt: null,
        turnDeadlineAt: null,
        stacks: nextStacks,
        leftTableByUserId: {
          ...(state.leftTableByUserId || {}),
          [userId]: true
        }
      }
    };
    await fs.writeFile(env.WS_PERSISTED_STATE_FILE, JSON.stringify(doc) + "\\n", "utf8");
    return { ok: true, changed: false, status: "already_closed", retryable: false };
  };
}
`, "inactive-cleanup-test-adapter-already-closed.mjs");

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_SEATED_RECONNECT_GRACE_MS: "0",
      WS_DISCONNECT_CLEANUP_SWEEP_MS: "25",
      WS_TIMEOUT_SWEEP_MS: "20",
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: `file://${cleanupModule.filePath}`
    }
  });

  try {
    await waitForListening(child, 5000);
    const seated = await connectClient(port);
    const lobby = await connectClient(port);
    await hello(seated);
    await hello(lobby);
    await auth(seated, makeHs256Jwt({ secret, sub: "seat_user_already_closed" }), "auth-seat-already-closed");
    await auth(lobby, makeHs256Jwt({ secret, sub: "lobby_user_already_closed" }), "auth-lobby-already-closed");

    sendFrame(seated, { version: "1.0", type: "table_join", requestId: "join-already-closed-seat", ts: "2026-03-01T00:10:01Z", payload: { tableId } });
    await nextMessageOfType(seated, "commandResult");
    await nextMessageOfType(seated, "table_state");

    sendFrame(lobby, { version: "1.0", type: "lobby_subscribe", requestId: "lobby-already-closed", ts: "2026-03-01T00:10:02Z", payload: {} });
    const initialLobbySnapshot = await nextMessageOfType(lobby, "lobby_snapshot");
    assert.equal(initialLobbySnapshot.payload.tables.some((table) => table?.tableId === tableId), true);

    seated.close();
    const removedSnapshot = await nextMessageMatching(
      lobby,
      (frame) => frame?.type === "lobby_snapshot"
        && Array.isArray(frame?.payload?.tables)
        && !frame.payload.tables.some((table) => table?.tableId === tableId),
      5000
    );
    assert.equal(removedSnapshot.payload.tables.some((table) => table?.tableId === tableId), false);

    const persisted = await readPersistedFile(filePath);
    assert.equal(persisted.tables[tableId].tableRow.status, "CLOSED");
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("disconnect cleanup turn_protected path keeps semantics unchanged", async () => {
  const secret = "disconnect-cleanup-protected";
  const tableId = "table_disconnect_turn_protected";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active" },
        seatRows: [{ user_id: "seat_user_protected", seat_no: 1, status: "ACTIVE", is_bot: false, stack: 500 }],
        stateRow: { version: 11, state: { handId: "h11", phase: "PREFLOP", turnUserId: "seat_user_protected", stacks: { seat_user_protected: 500 } } }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const cleanupModule = await writeTestModule(`
export function createInactiveCleanupExecutor() {
  return async () => ({ ok: true, changed: false, protected: true, status: "turn_protected", retryable: true });
}
`, "inactive-cleanup-test-adapter-protected.mjs");

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_DISCONNECT_CLEANUP_SWEEP_MS: "25",
      WS_TIMEOUT_SWEEP_MS: "999999",
      WS_INACTIVE_CLEANUP_ADAPTER_MODULE_PATH: `file://${cleanupModule.filePath}`
    }
  });

  try {
    await waitForListening(child, 5000);
    const seated = await connectClient(port);
    const observer = await connectClient(port);
    await hello(seated);
    await hello(observer);
    await auth(seated, makeHs256Jwt({ secret, sub: "seat_user_protected" }), "auth-seat-protected");
    await auth(observer, makeHs256Jwt({ secret, sub: "observer_user_protected" }), "auth-observer-protected");

    sendFrame(seated, { version: "1.0", type: "table_join", requestId: "join-cleanup-protected-seat", ts: "2026-03-01T00:20:01Z", payload: { tableId } });
    await nextMessageOfType(seated, "commandResult");
    await nextMessageOfType(seated, "table_state");

    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-cleanup-protected-observer", ts: "2026-03-01T00:20:02Z", payload: { tableId } });
    const baseline = await nextMessageOfType(observer, "table_state");
    assert.equal(baseline.payload.members.some((member) => member.userId === "seat_user_protected"), true);

    seated.close();
    const maybePresenceUpdate = await attemptMessage(observer, 1000);
    if (maybePresenceUpdate) {
      assert.equal(maybePresenceUpdate.type, "table_state");
    }
    sendFrame(observer, { version: "1.0", type: "table_state_sub", requestId: "sub-cleanup-protected-observer-snapshot", ts: "2026-03-01T00:20:03Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(observer, "stateSnapshot");
    assert.equal(snapshot.payload.public.turn.userId, "seat_user_protected");
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(cleanupModule.dir, { recursive: true, force: true });
  }
});

test("autoplay adapter loader failure does not break accepted start_hand/act command flow", async () => {
  const secret = "autoplay-loader-fallback-secret";
  const tableId = "table_ws_autoplay_loader_fallback";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active" },
        seatRows: [
          { user_id: "seat_actor", seat_no: 1, status: "ACTIVE", is_bot: false },
          { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false }
        ],
        stateRow: { version: 0, state: {} }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_ACCEPTED_BOT_AUTOPLAY_ADAPTER_MODULE_PATH: "./missing-ws-autoplay-adapter-for-test.mjs"
    }
  });

  try {
    await waitForListening(child, 5000);
    const actorWs = await connectClient(port);
    const otherWs = await connectClient(port);
    await hello(actorWs);
    await hello(otherWs);
    await auth(actorWs, makeHs256Jwt({ secret, sub: "seat_actor" }), "auth-autoplay-loader-fallback-actor");
    await auth(otherWs, makeHs256Jwt({ secret, sub: "seat_other" }), "auth-autoplay-loader-fallback-other");

    sendFrame(actorWs, { version: "1.0", type: "table_state_sub", requestId: "baseline-loader-fallback", ts: "2026-02-28T02:20:00Z", payload: { tableId, view: "snapshot" } });
    const baseline = await nextMessageOfType(actorWs, "stateSnapshot");

    sendFrame(actorWs, { version: "1.0", type: "start_hand", requestId: "start-loader-fallback", ts: "2026-02-28T02:20:01Z", payload: { tableId } });
    const startResult = await nextCommandResultForRequest(actorWs, "start-loader-fallback");
    assert.equal(startResult.payload.status, "accepted");
    sendFrame(actorWs, { version: "1.0", type: "table_state_sub", requestId: "post-start-loader-fallback", ts: "2026-02-28T02:20:02Z", payload: { tableId, view: "snapshot" } });
    const postStart = await nextMessageOfType(actorWs, "stateSnapshot");
    assert.equal(postStart.payload.stateVersion > baseline.payload.stateVersion, true);
    const handId = postStart.payload?.public?.hand?.handId;
    assert.equal(typeof handId, "string");
    assert.equal(handId.length > 0, true);

    const turnUserId = postStart.payload?.public?.turn?.userId;
    assert.equal(typeof turnUserId, "string");
    assert.equal(turnUserId.length > 0, true);
    assert.equal(["seat_actor", "seat_other"].includes(turnUserId), true);

    const actingWs = turnUserId === "seat_other" ? otherWs : actorWs;
    if (turnUserId === "seat_other") {
      sendFrame(otherWs, { version: "1.0", type: "table_join", requestId: "join-loader-fallback-other", ts: "2026-02-28T02:20:02Z", payload: { tableId } });
      await nextCommandResultForRequest(otherWs, "join-loader-fallback-other");
      await nextMessageOfType(otherWs, "table_state");
    }
    sendFrame(actingWs, { version: "1.0", type: "table_state_sub", requestId: "acting-snapshot-loader-fallback", ts: "2026-02-28T02:20:02Z", payload: { tableId, view: "snapshot" } });
    const actingSnapshot = await nextMessageOfType(actingWs, "stateSnapshot");
    const legalActions = Array.isArray(actingSnapshot.payload?.public?.legalActions?.actions)
      ? actingSnapshot.payload.public.legalActions.actions
      : [];
    assert.equal(Array.isArray(legalActions), true);
    assert.equal(legalActions.length > 0, true);

    const action = legalActions.includes("CHECK") ? "check" : legalActions.includes("CALL") ? "call" : "fold";
    sendFrame(actingWs, { version: "1.0", type: "act", requestId: "act-loader-fallback", ts: "2026-02-28T02:20:03Z", payload: { tableId, handId, action } });
    const actResult = await nextCommandResultForRequest(actingWs, "act-loader-fallback");
    assert.equal(actResult.payload.status, "accepted");

    sendFrame(actorWs, { version: "1.0", type: "table_state_sub", requestId: "post-act-loader-fallback", ts: "2026-02-28T02:20:04Z", payload: { tableId, view: "snapshot" } });
    const postAct = await nextMessageOfType(actorWs, "stateSnapshot");
    assert.equal(postAct.payload.stateVersion > postStart.payload.stateVersion, true);

    assert.equal(actorWs.readyState, WebSocket.OPEN);
    assert.equal(otherWs.readyState, WebSocket.OPEN);
    actorWs.close();
    otherWs.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("WS act optimistic conflict returns deterministic rejection and restored snapshot without forced resync", async () => {
  const secret = "persist-conflict-secret";
  const tableId = "table_ws_persist_conflict";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active" },
        seatRows: [
          { user_id: "seat_actor", seat_no: 1, status: "ACTIVE", is_bot: false },
          { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false }
        ],
        stateRow: { version: 0, state: {} }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_PERSISTED_STATE_FILE: filePath }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "seat_actor" }), "auth-conflict");
    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-conflict", ts: "2026-02-28T02:10:00Z", payload: { tableId } });
    const joinAck_join_conflict = await nextMessageOfType(ws, "commandResult");
    await nextMessageOfType(ws, "table_state");
    assert.equal(joinAck_join_conflict.payload.requestId, "join-conflict");
    assert.equal(joinAck_join_conflict.payload.status, "accepted");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-conflict", ts: "2026-02-28T02:10:01Z", payload: { tableId, view: "snapshot" } });
    const baseline = await nextMessageForRequest(ws, { type: "stateSnapshot", requestId: "snap-conflict" });
    const handId = baseline.payload.public.hand.handId;

    const forced = await readPersistedFile(filePath);
    forced.tables[tableId].stateRow.version = baseline.payload.stateVersion + 7;
    await fs.writeFile(filePath, `${JSON.stringify(forced)}
`, "utf8");

    const conflictMessages = nextNMessages(ws, 2, 10000);
    sendFrame(ws, { version: "1.0", type: "act", requestId: "act-conflict", ts: "2026-02-28T02:10:02Z", payload: { tableId, handId, action: "fold" } });
    const frames = await conflictMessages;
    const rejected = frames.find((frame) => frame?.type === "commandResult") ?? null;
    const restored = frames.find((frame) => (
      frame?.type === "stateSnapshot"
      && Number(frame?.payload?.stateVersion || 0) === forced.tables[tableId].stateRow.version
    )) ?? null;
    const highestSnapshotVersion = Math.max(
      0,
      ...frames
        .filter((frame) => frame?.type === "stateSnapshot")
        .map((frame) => Number(frame?.payload?.stateVersion || 0))
    );
    assert.ok(rejected, "expected commandResult after optimistic conflict");
    assert.ok(restored, `expected restored stateSnapshot after optimistic conflict (max_seen=${highestSnapshotVersion})`);
    assert.equal(rejected.payload.status, "rejected");
    assert.equal(rejected.payload.reason, "conflict");
    assert.equal(restored.type, "stateSnapshot");
    assert.equal(restored.payload.stateVersion, forced.tables[tableId].stateRow.version);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-conflict-after", ts: "2026-02-28T02:10:03Z", payload: { tableId, view: "snapshot" } });
    const afterConflict = await nextMessageForRequest(ws, { type: "stateSnapshot", requestId: "snap-conflict-after" });
    assert.equal(afterConflict.payload.stateVersion, forced.tables[tableId].stateRow.version);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("optimistic conflict restore to settled state still schedules delayed rollover", async () => {
  const secret = "persist-conflict-settled-secret";
  const tableId = "table_ws_persist_conflict_settled";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
        seatRows: [
          { user_id: "seat_actor", seat_no: 1, status: "ACTIVE", is_bot: false },
          { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false }
        ],
        stateRow: { version: 0, state: {} }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  // Make the atomic write visible before the persistence promise resolves.
  // Hold the receipt until both reads arrive on separate sockets. Only this
  // test's child process loads the gate. No production timer or hook is needed.
  const requestId = "snap-conflict-settled-after";
  const resyncId = "resync-conflict-settled-after";
  const gate = path.join(dir, "rollover-gate.mjs");
  await fs.writeFile(gate, `
    import fs from "node:fs/promises";
    import WebSocket from ${JSON.stringify(import.meta.resolve("ws"))};
    const readsReceived = new Promise((resolve) => {
      const pending = new Set(${JSON.stringify([requestId, resyncId])});
      const emit = WebSocket.prototype.emit;
      WebSocket.prototype.emit = function(event, ...args) {
        if (event === "message" && pending.delete(JSON.parse(String(args[0])).requestId) && !pending.size) {
          WebSocket.prototype.emit = emit;
          setImmediate(resolve);
        }
        return emit.call(this, event, ...args);
      };
    });
    const rename = fs.rename;
    fs.rename = async (from, to) => {
      if (to !== process.env.WS_PERSISTED_STATE_FILE) return rename(from, to);
      const table = JSON.parse(await fs.readFile(to, "utf8")).tables[${JSON.stringify(tableId)}];
      const next = JSON.parse(await fs.readFile(from, "utf8")).tables[${JSON.stringify(tableId)}];
      await rename(from, to);
      if (table.stateRow.state.phase === "SETTLED" && table.stateRow.state.handId !== next.stateRow.state.handId) {
        await readsReceived;
      }
    };
  `);
  const { port, child } = await createServer({
    nodeArgs: ["--import", gate],
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_POKER_SETTLED_REVEAL_MS: "50"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "seat_actor" }), "auth-conflict-settled");
    const joinId = "join-conflict-settled";
    const joinAck = nextCommandResultForRequest(ws, joinId);
    const joinState = nextJoinTableState(ws, { requestId: joinId, tableId });
    sendFrame(ws, { version: "1.0", type: "table_join", requestId: joinId, ts: "2026-02-28T02:10:00Z", payload: { tableId } });
    const [joined] = await Promise.all([joinAck, joinState]);
    assert.equal(joined.payload.status, "accepted");
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-conflict-settled", ts: "2026-02-28T02:10:01Z", payload: { tableId, view: "snapshot" } });
    const baseline = await nextMessageOfType(ws, "stateSnapshot");
    const handId = baseline.payload.public.hand.handId;

    const other = await connectClient(port);
    await hello(other);
    await auth(other, makeHs256Jwt({ secret, sub: "seat_other" }), "auth-other-conflict-settled");

    const forced = await readPersistedFile(filePath);
    const nextVersion = baseline.payload.stateVersion + 7;
    const settledState = {
      ...forced.tables[tableId].stateRow.state,
      phase: "SETTLED",
      turnUserId: null,
      turnStartedAt: null,
      turnDeadlineAt: null,
      showdown: {
        handId,
        winners: ["seat_actor"],
        reason: "computed"
      },
      handSettlement: {
        handId,
        settledAt: new Date(Date.now()).toISOString(),
        payouts: { seat_actor: 3 }
      }
    };
    forced.tables[tableId].stateRow.version = nextVersion;
    forced.tables[tableId].stateRow.state = settledState;
    await fs.writeFile(filePath, `${JSON.stringify(forced)}\n`, "utf8");

    sendFrame(ws, { version: "1.0", type: "act", requestId: "act-conflict-settled", ts: "2026-02-28T02:10:02Z", payload: { tableId, handId, action: "fold" } });
    const rejected = await nextMessageOfType(ws, "commandResult");
    assert.equal(rejected.payload.status, "rejected");
    assert.equal(rejected.payload.reason, "conflict");

    // Observe the delayed rollover without requesting snapshots that could drive recovery.
    const deadline = Date.now() + 3000;
    let persistedHandId;
    for (;;) {
      const row = (await readPersistedFile(filePath)).tables[tableId].stateRow;
      // A later version alone can still be the settled hand (e.g. the reveal write); wait for the next hand.
      if (row.version > nextVersion && row.state?.handId && row.state.handId !== handId) {
        persistedHandId = row.state.handId;
        break;
      }
      if (Date.now() >= deadline) {
        assert.fail(`Rollover stalled at phase=${row.state.phase}, version=${row.version}, hand=${row.state.handId}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    const reads = Promise.all([
      nextMessageForRequest(ws, { type: "stateSnapshot", requestId }),
      nextMessageForRequest(other, { type: "table_state", requestId: resyncId })
    ]);
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId, ts: "2026-02-28T02:10:03Z", payload: { tableId, view: "snapshot" } });
    sendFrame(other, { version: "1.0", type: "resync", requestId: resyncId, ts: "2026-02-28T02:10:03Z", payload: { tableId } });
    const [rolledSnapshot, resynced] = await reads;
    assert.ok(rolledSnapshot.payload.public.hand.handId);
    assert.equal(rolledSnapshot.payload.public.hand.handId, persistedHandId);
    assert.equal(rolledSnapshot.payload.public.hand.status, "PREFLOP");
    assert.equal(rolledSnapshot.payload.stateVersion > nextVersion, true);
    assert.equal(resynced.payload.hand.handId, persistedHandId);
    assert.equal(resynced.payload.stateVersion, rolledSnapshot.payload.stateVersion);
    other.close();
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("join during SETTLED skips generic bootstrap persistence and schedules exactly one rollover", async () => {
  const secret = "settled-join-rollover-secret";
  const tableId = "table_ws_settled_join_rollover";
  const settledVersion = 7;
  const settledHandId = "hand_ws_settled_join_rollover";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active", buy_in: 100 },
        seatRows: [
          { user_id: "seat_actor", seat_no: 1, status: "ACTIVE", is_bot: false, stack: 102 },
          { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false, stack: 98 }
        ],
        stateRow: {
          version: settledVersion,
          state: {
            phase: "SETTLED",
            handId: settledHandId,
            dealerSeatNo: 1,
            seats: [
              { userId: "seat_actor", seatNo: 1, status: "ACTIVE" },
              { userId: "seat_other", seatNo: 2, status: "ACTIVE" }
            ],
            stacks: { seat_actor: 102, seat_other: 98 },
            pot: 0,
            potTotal: 0,
            contributionsByUserId: {},
            turnUserId: null,
            turnStartedAt: null,
            turnDeadlineAt: null,
            showdown: {
              handId: settledHandId,
              winners: ["seat_actor"],
              reason: "computed"
            },
            handSettlement: {
              handId: settledHandId,
              settledAt: new Date().toISOString(),
              payouts: { seat_actor: 4 }
            }
          }
        }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_POKER_SETTLED_REVEAL_MS: "50",
      WS_TEST_PERSIST_FAIL_KIND: "bootstrap"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "seat_actor" }), "auth-settled-join-rollover");

    sendFrame(ws, {
      version: "1.0",
      type: "table_join",
      requestId: "join-settled-rollover",
      ts: "2026-07-24T12:00:00Z",
      payload: { tableId }
    });
    const joined = await nextMessageOfType(ws, "commandResult");
    assert.equal(joined.payload.requestId, "join-settled-rollover");
    assert.equal(joined.payload.status, "accepted");
    await nextMessageOfType(ws, "table_state");

    await new Promise((resolve) => setTimeout(resolve, 150));
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "snapshot-after-settled-rollover",
      ts: "2026-07-24T12:00:01Z",
      payload: { tableId, view: "snapshot" }
    });
    const rolled = await nextMessageForRequest(ws, {
      type: "stateSnapshot",
      requestId: "snapshot-after-settled-rollover"
    });
    assert.equal(rolled.payload.public.hand.status, "PREFLOP");
    assert.equal(rolled.payload.stateVersion, settledVersion + 1);

    await new Promise((resolve) => setTimeout(resolve, 100));
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "snapshot-after-single-rollover",
      ts: "2026-07-24T12:00:02Z",
      payload: { tableId, view: "snapshot" }
    });
    const stable = await nextMessageForRequest(ws, {
      type: "stateSnapshot",
      requestId: "snapshot-after-single-rollover"
    });
    assert.equal(stable.payload.public.hand.status, "PREFLOP");
    assert.equal(stable.payload.stateVersion, settledVersion + 1);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("failed bootstrap persistence reloads persisted state before further snapshots", async () => {
  const secret = "bootstrap-fail-secret";
  const tableId = "table_ws_bootstrap_fail";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active" },
        seatRows: [
          { user_id: "seat_bootstrap", seat_no: 1, status: "ACTIVE", is_bot: false },
          { user_id: "seat_other", seat_no: 2, status: "ACTIVE", is_bot: false }
        ],
        stateRow: { version: 0, state: {} }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_TEST_PERSIST_FAIL_KIND: "bootstrap"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "seat_bootstrap" }), "auth-bootstrap-fail");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-bootstrap-fail", ts: "2026-02-28T02:20:00Z", payload: { tableId } });
    const joinAck_join_bootstrap_fail = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinAck_join_bootstrap_fail.payload.requestId, "join-bootstrap-fail");
    assert.equal(joinAck_join_bootstrap_fail.payload.status, "rejected");
    assert.ok(["persist_failed", "conflict"].includes(joinAck_join_bootstrap_fail.payload.reason));

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-bootstrap-fail", ts: "2026-02-28T02:20:01Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(snapshot.payload.stateVersion, 0);
    assert.equal(snapshot.payload.public.hand?.handId ?? null, null);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("failed timeout persistence restores persisted state without forcing resync", async () => {
  const secret = "timeout-fail-secret";
  const tableId = "table_ws_timeout_fail";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active" },
        seatRows: [
          { user_id: "timeout_actor", seat_no: 1, status: "ACTIVE", is_bot: false },
          { user_id: "timeout_other", seat_no: 2, status: "ACTIVE", is_bot: false }
        ],
        stateRow: { version: 0, state: {} }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_TEST_PERSIST_FAIL_KIND: "timeout",
      WS_TIMEOUT_SWEEP_MS: "50",
      WS_POKER_TURN_MS: "100"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "timeout_actor" }), "auth-timeout-fail");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-timeout-fail", ts: "2026-02-28T02:30:00Z", payload: { tableId } });
    const joinAck_join_timeout_fail = await nextMessageOfType(ws, "commandResult");
    assert.equal(joinAck_join_timeout_fail.payload.requestId, "join-timeout-fail");
    assert.equal(joinAck_join_timeout_fail.payload.status, "accepted");

    const snapshotAndRecovery = nextNMessages(ws, 2, 10000);
    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-timeout-before", ts: "2026-02-28T02:30:01Z", payload: { tableId, view: "snapshot" } });
    const [first, second] = await snapshotAndRecovery;
    const baseline = first.type === "stateSnapshot" ? first : second;
    const recovered = first.type === "stateSnapshot" && second.type === "stateSnapshot" ? second : first.type === "stateSnapshot" ? null : second;

    assert.equal(baseline.type, "stateSnapshot");
    if (recovered) {
      assert.equal(recovered.type, "stateSnapshot");
      assert.equal(recovered.payload.stateVersion, baseline.payload.stateVersion);
    }

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-timeout-after", ts: "2026-02-28T02:30:02Z", payload: { tableId, view: "snapshot" } });
    const after = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(after.payload.stateVersion, baseline.payload.stateVersion);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("table_snapshot rejects unauthenticated requests", async () => {
  const { port, child } = await createServer();
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);

    sendFrame(ws, {
      version: "1.0",
      type: "table_snapshot",
      requestId: "snapshot-unauth",
      ts: "2026-02-28T03:00:00Z",
      payload: { tableId: "table_snapshot_unauth" }
    });

    const frame = await nextMessage(ws);
    assert.equal(frame.type, "error");
    assert.equal(frame.payload.code, "auth_required");
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});

test("table_snapshot supports roomId alias and payload.tableId equivalently", async () => {
  const secret = "snapshot-secret";
  const token = makeHs256Jwt({ secret, sub: "snapshot_user" });
  const tableId = "table_snapshot_alias";
  const fixture = {
    [tableId]: {
      tableId,
      state: { version: 12, state: { phase: "PREFLOP", seats: [] } },
      myHoleCards: [],
      legalActions: [],
      actionConstraints: { toCall: 0, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
      viewer: { userId: "snapshot_user", seated: false }
    }
  };
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TABLE_SNAPSHOT_FIXTURES_JSON: JSON.stringify(fixture)
    }
  });
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);
    const authOk = await auth(ws, token, "snapshot-auth");
    assert.equal(authOk.type, "authOk");

    sendFrame(ws, {
      version: "1.0",
      type: "table_snapshot",
      requestId: "snapshot-room-id",
      roomId: tableId,
      ts: "2026-02-28T03:00:01Z",
      payload: {}
    });
    const byRoomId = await nextMessageOfType(ws, "table_snapshot");

    sendFrame(ws, {
      version: "1.0",
      type: "table_snapshot",
      requestId: "snapshot-payload-id",
      ts: "2026-02-28T03:00:02Z",
      payload: { tableId }
    });
    const byPayload = await nextMessageOfType(ws, "table_snapshot");

    assert.equal(byRoomId.payload.tableId, tableId);
    assert.equal(byRoomId.payload.state.version, 12);
    assert.deepEqual(byRoomId.payload, byPayload.payload);
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});

test("table_snapshot rejects mismatched roomId and payload.tableId deterministically", async () => {
  const secret = "snapshot-mismatch-secret";
  const token = makeHs256Jwt({ secret, sub: "snapshot_user" });
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TABLE_SNAPSHOT_FIXTURES_JSON: JSON.stringify({
        table_a: {
          tableId: "table_a",
          state: { version: 1, state: {} },
          myHoleCards: [],
          legalActions: [],
          actionConstraints: { toCall: null, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
          viewer: { userId: "snapshot_user", seated: false }
        }
      })
    }
  });
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);
    await auth(ws, token, "snapshot-auth-mismatch");

    sendFrame(ws, {
      version: "1.0",
      type: "table_snapshot",
      requestId: "snapshot-mismatch",
      roomId: "table_a",
      ts: "2026-02-28T03:00:03Z",
      payload: { tableId: "table_b" }
    });

    const frame = await nextMessage(ws);
    assert.equal(frame.type, "error");
    assert.equal(frame.payload.code, "INVALID_ROOM_ID");
    assert.equal(frame.payload.message, "roomId and payload.tableId must match when both are provided");
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});

test("table_snapshot returns gameplay snapshot without mutating presence table_state", async () => {
  const secret = "snapshot-presence-secret";
  const token = makeHs256Jwt({ secret, sub: "presence_user" });
  const tableId = "table_snapshot_presence";
  const fixture = {
    [tableId]: {
      tableId,
      state: { version: 9, state: { phase: "PREFLOP", seats: [] } },
      myHoleCards: [],
      legalActions: ["CHECK"],
      actionConstraints: { toCall: 0, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: 1000 },
      viewer: { userId: "presence_user", seated: true }
    }
  };
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TABLE_SNAPSHOT_FIXTURES_JSON: JSON.stringify(fixture)
    }
  });
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);
    await auth(ws, token, "snapshot-auth-presence");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-presence", ts: "2026-02-28T03:00:04Z", payload: { tableId } });
    const joined = await nextMessageOfType(ws, "table_state");

    sendFrame(ws, { version: "1.0", type: "table_snapshot", requestId: "snapshot-presence", ts: "2026-02-28T03:00:05Z", payload: { tableId } });
    const snapshot = await nextMessageOfType(ws, "table_snapshot");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "sub-presence", ts: "2026-02-28T03:00:06Z", payload: { tableId } });
    const after = await nextMessageOfType(ws, "table_state");

    assert.equal(snapshot.payload.state.version, 9);
    assert.deepEqual(after.payload.members, joined.payload.members);
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});

test("table_snapshot matches HTTP snapshot version semantics for repeated reads", async () => {
  const secret = "snapshot-repeat-secret";
  const token = makeHs256Jwt({ secret, sub: "repeat_user" });
  const tableId = "table_snapshot_repeat";
  const fixture = {
    [tableId]: {
      tableId,
      state: { version: 33, state: { phase: "PREFLOP", seats: [] } },
      myHoleCards: [],
      legalActions: [],
      actionConstraints: { toCall: 0, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
      viewer: { userId: "repeat_user", seated: false }
    }
  };

  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TABLE_SNAPSHOT_FIXTURES_JSON: JSON.stringify(fixture)
    }
  });
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);
    await auth(ws, token, "snapshot-auth-repeat");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-repeat", ts: "2026-02-28T03:10:00Z", payload: { tableId } });
    const joined = await nextMessageOfType(ws, "table_state");

    sendFrame(ws, { version: "1.0", type: "table_snapshot", requestId: "snapshot-repeat-1", ts: "2026-02-28T03:10:01Z", payload: { tableId } });
    const first = await nextMessageOfType(ws, "table_snapshot");

    sendFrame(ws, { version: "1.0", type: "table_snapshot", requestId: "snapshot-repeat-2", ts: "2026-02-28T03:10:02Z", payload: { tableId } });
    const second = await nextMessageOfType(ws, "table_snapshot");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "sub-repeat", ts: "2026-02-28T03:10:03Z", payload: { tableId } });
    const after = await nextMessageOfType(ws, "table_state");

    assert.equal(first.payload.state.version, 33);
    assert.equal(second.payload.state.version, 33);
    assert.deepEqual(first.payload, second.payload);
    assert.deepEqual(after.payload.members, joined.payload.members);
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});


test("table_snapshot rejects missing requestId deterministically and does not mutate presence", async () => {
  const secret = "snapshot-no-reqid-secret";
  const token = makeHs256Jwt({ secret, sub: "noreqid_user" });
  const tableId = "table_snapshot_noreqid";
  const fixture = {
    [tableId]: {
      tableId,
      state: { version: 6, state: { phase: "PREFLOP", seats: [] } },
      myHoleCards: [],
      legalActions: [],
      actionConstraints: { toCall: 0, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
      viewer: { userId: "noreqid_user", seated: false }
    }
  };
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TABLE_SNAPSHOT_FIXTURES_JSON: JSON.stringify(fixture)
    }
  });
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);
    await auth(ws, token, "snapshot-auth-noreqid");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-noreqid", ts: "2026-02-28T03:11:00Z", payload: { tableId } });
    await nextMessageOfType(ws, "commandResult");
    const before = await nextMessageOfType(ws, "table_state");

    sendFrame(ws, { version: "1.0", type: "table_snapshot", ts: "2026-02-28T03:11:01Z", payload: { tableId } });
    const rejected = await nextMessage(ws);
    assert.equal(rejected.type, "error");
    assert.equal(rejected.payload.code, "INVALID_COMMAND");
    assert.equal(rejected.payload.message, "table_snapshot requires requestId");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "sub-noreqid", ts: "2026-02-28T03:11:02Z", payload: { tableId } });
    const after = await nextMessageOfType(ws, "table_state");
    assert.deepEqual(after.payload.members, before.payload.members);
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});


test("table_snapshot rejects invalid gameplay snapshot state deterministically", async () => {
  const secret = "snapshot-invalid-state-secret";
  const token = makeHs256Jwt({ secret, sub: "invalid_snapshot_user" });
  const tableId = "table_snapshot_invalid";
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TABLE_SNAPSHOT_FIXTURES_JSON: JSON.stringify({
        [tableId]: { ok: false, code: "state_invalid" }
      })
    }
  });
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);
    await auth(ws, token, "snapshot-auth-invalid-state");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-invalid-state", ts: "2026-02-28T03:12:00Z", payload: { tableId } });
    await nextMessageOfType(ws, "commandResult");
    const before = await nextMessageOfType(ws, "table_state");

    sendFrame(ws, { version: "1.0", type: "table_snapshot", requestId: "snapshot-invalid-state", ts: "2026-02-28T03:12:01Z", payload: { tableId } });
    const rejected = await nextMessage(ws);
    assert.equal(rejected.type, "error");
    assert.equal(rejected.payload.code, "INVALID_COMMAND");
    assert.equal(rejected.payload.message, "state_invalid");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "sub-invalid-state", ts: "2026-02-28T03:12:02Z", payload: { tableId } });
    const after = await nextMessageOfType(ws, "table_state");
    assert.deepEqual(after.payload.members, before.payload.members);
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});

test("table_snapshot internal failures are non-leaking and do not mutate presence", async () => {
  const secret = "snapshot-internal-failure-secret";
  const token = makeHs256Jwt({ secret, sub: "internal_snapshot_user" });
  const tableId = "table_snapshot_internal_failure";
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_TABLE_SNAPSHOT_FIXTURES_JSON: JSON.stringify({
        [tableId]: { ok: false, code: "db_internal: relation private.secret failed" }
      })
    }
  });
  await waitForListening(child, 5000);
  const ws = await connectClient(port);
  try {
    await hello(ws);
    await auth(ws, token, "snapshot-auth-internal-failure");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-internal-failure", ts: "2026-02-28T03:12:00Z", payload: { tableId } });
    await nextMessageOfType(ws, "commandResult");
    const before = await nextMessageOfType(ws, "table_state");

    sendFrame(ws, { version: "1.0", type: "table_snapshot", requestId: "snapshot-internal-failure", ts: "2026-02-28T03:12:01Z", payload: { tableId } });
    const rejected = await nextMessage(ws);
    assert.equal(rejected.type, "error");
    assert.equal(rejected.payload.code, "INVALID_COMMAND");
    assert.equal(rejected.payload.message, "snapshot_failed");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "sub-internal-failure", ts: "2026-02-28T03:12:02Z", payload: { tableId } });
    const after = await nextMessageOfType(ws, "table_state");
    assert.deepEqual(after.payload.members, before.payload.members);
  } finally {
    ws.close();
    child.kill();
    await waitForExit(child);
  }
});

test("table_state_sub and snapshot bootstrap succeed with legacy stringified persisted poker state", async () => {
  const secret = "persist-legacy-secret";
  const tableId = "table_ws_persist_legacy_string";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "active" },
        seatRows: [
          { user_id: "legacy_user", seat_no: 1, status: "ACTIVE", is_bot: false },
          { user_id: "legacy_other", seat_no: 2, status: "ACTIVE", is_bot: false }
        ],
        stateRow: {
          version: 7,
          state: JSON.stringify({
            phase: "PREFLOP",
            hand: {
              handId: "legacy_hand_7"
            }
          })
        }
      }
    }
  };

  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: { WS_AUTH_REQUIRED: "1", WS_AUTH_TEST_SECRET: secret, WS_PERSISTED_STATE_FILE: filePath }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "legacy_user" }), "auth-legacy");

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "sub-legacy", ts: "2026-02-28T02:40:01Z", payload: { tableId } });
    const tableState = await nextMessageOfType(ws, "table_state");
    assert.equal(tableState.payload.roomId, tableId);

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-legacy", ts: "2026-02-28T02:40:02Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(snapshot.payload.stateVersion, 7);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("authoritative join branch rehydrates from persisted source before attach", async () => {
  const secret = "auth-join-branch-secret";
  const tableId = "table_auth_join_branch";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", buy_in: 100 },
        seatRows: [
          { user_id: "branch_user", seat_no: 1, status: "ACTIVE", is_bot: false }
        ],
        stateRow: { version: 0, state: JSON.stringify({ tableId, seats: [{ userId: "branch_user", seatNo: 1 }], stacks: { branch_user: 25 } }) }
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_AUTHORITATIVE_JOIN_ENABLED: "1"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "branch_user" }), "auth-join-branch");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-branch", ts: "2026-02-28T05:00:00Z", payload: { tableId, buyIn: 100 } });
    const joined = await nextMessageOfType(ws, "commandResult");
    assert.equal(joined.payload.requestId, "join-branch");
    assert.ok(["accepted", "rejected"].includes(joined.payload.status));

    sendFrame(ws, { version: "1.0", type: "table_state_sub", requestId: "snap-branch", ts: "2026-02-28T05:00:01Z", payload: { tableId, view: "snapshot" } });
    const snapshot = await nextMessageOfType(ws, "stateSnapshot");
    assert.equal(snapshot.payload.you.userId, "branch_user");
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});


test("authoritative join missing state row returns protocol-safe state_missing", async () => {
  const secret = "auth-join-missing-state-secret";
  const tableId = "table_auth_join_missing_state";
  const store = {
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", buy_in: 100 },
        seatRows: []
      }
    }
  };
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_AUTHORITATIVE_JOIN_ENABLED: "1"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "missing_state_user" }), "auth-join-missing-state");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-missing-state", ts: "2026-02-28T05:30:00Z", payload: { tableId, buyIn: 100 } });
    const error = await nextMessageOfType(ws, "commandResult");
    assert.equal(error.payload.status, "rejected");
    assert.ok(["state_missing", "poker_state_missing"].includes(error.payload.reason));
    assert.notEqual(error.payload.reason, "temporarily_unavailable");
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});


test("authoritative join with historical non-ACTIVE seat retries to the next seat", async () => {
  const secret = "auth-join-historical-seat-secret";
  const tableId = "table_auth_join_historical_non_active";
  const store = {
    accounts: [{ user_id: "00000000-0000-4000-8000-000000000008", account_type: "USER", balance: 110 }],
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", buy_in: 100 },
        seatRows: [{ user_id: "00000000-0000-4000-8000-000000000008", seat_no: 1, status: "INACTIVE", is_bot: false }],
        stateRow: { version: 1, state: { tableId, seats: [], stacks: {}, phase: "INIT", pot: 0 } }
      }
    }
  };
  store.profileTermsPolicy = { version: "2026-10-26-a1", active: false, variants_enabled: false };
  store.pokerTierPolicies = pokerTierPolicyRows([100]);
  store.pokerAccessPolicy = { slow_threshold_ch: 1_000_000_000, slow_hysteresis_bps: 500, slow_recovery_threshold_ch: 950_000_000, revision: 1 };
  store.accounts = store.accounts.map((account) => ({ poker_auto_class: "NORMAL", poker_access_override: "AUTO", poker_access_revision: 1, ...account }));
  for (const poolClass of ["NORMAL", "SLOW"]) store.accounts.push({ account_type: "SYSTEM", status: "active", system_key: getBotFundingSystemKeyForBuyIn(100, { poolClass }) });
  const { dir, filePath } = await writePersistedFile(store);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_AUTHORITATIVE_JOIN_ENABLED: "1"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "00000000-0000-4000-8000-000000000008" }), "auth-join-historical");

    sendFrame(ws, { version: "1.0", type: "table_join", requestId: "join-historical", ts: "2026-02-28T05:50:00Z", payload: { tableId, buyIn: 100 } });
    const ack = await nextCommandResultForRequest(ws, "join-historical");
    assert.equal(ack.payload.status, "accepted");
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "join-historical-sub",
      ts: "2026-02-28T05:50:01Z",
      payload: { tableId }
    });
    const state = await nextMessageOfType(ws, "table_state");
    assert.deepEqual(state.payload.seats, [
      { userId: "00000000-0000-4000-8000-000000000008", seatNo: 2, status: "ACTIVE" }
    ]);
    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("authoritative WS table_join seeds two bots once and returns authoritative bot seat snapshot", async () => {
  const secret = "auth-join-bots-secret";
  const tableId = "table_auth_join_bots";
  const store = {
    accounts: [{ user_id: "00000000-0000-4000-8000-000000000009", account_type: "USER", balance: 110 }],
    tables: {
      [tableId]: {
        tableRow: { id: tableId, max_players: 6, status: "OPEN", stakes: '{"sb":1,"bb":2}', buy_in: 100 },
        seatRows: [],
        stateRow: { version: 1, state: { tableId, seats: [], stacks: {}, phase: "INIT", pot: 0 } }
      }
    }
  };
  store.profileTermsPolicy = { version: "2026-10-26-a1", active: false, variants_enabled: false };
  store.pokerTierPolicies = pokerTierPolicyRows([100]);
  store.pokerAccessPolicy = { slow_threshold_ch: 1_000_000_000, slow_hysteresis_bps: 500, slow_recovery_threshold_ch: 950_000_000, revision: 1 };
  store.accounts = store.accounts.map((account) => ({ poker_auto_class: "NORMAL", poker_access_override: "AUTO", poker_access_revision: 1, ...account }));
  for (const poolClass of ["NORMAL", "SLOW"]) store.accounts.push({ account_type: "SYSTEM", status: "active", system_key: getBotFundingSystemKeyForBuyIn(100, { poolClass }) });
  const { dir, filePath } = await writePersistedFile(store);
  const botSeat2 = makeBotUserId(tableId, 2);
  const botSeat3 = makeBotUserId(tableId, 3);
  const { port, child } = await createServer({
    env: {
      WS_AUTH_REQUIRED: "1",
      WS_AUTH_TEST_SECRET: secret,
      WS_PERSISTED_STATE_FILE: filePath,
      WS_AUTHORITATIVE_JOIN_ENABLED: "1",
      POKER_BOTS_ENABLED: "1",
      POKER_BOTS_MAX_PER_TABLE: "2",
      POKER_BOT_PROFILE_DEFAULT: "NORMAL"
    }
  });

  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port);
    await hello(ws);
    await auth(ws, makeHs256Jwt({ secret, sub: "00000000-0000-4000-8000-000000000009" }), "auth-join-bots");

    sendFrame(ws, {
      version: "1.0",
      type: "table_join",
      requestId: "join-bots-1",
      ts: "2026-02-28T06:00:00Z",
      payload: { tableId, seatNo: 1, buyIn: 100 }
    });
    const firstAck = await nextCommandResultForRequest(ws, "join-bots-1");
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "join-bots-sub-1",
      ts: "2026-02-28T06:00:00Z",
      payload: { tableId }
    });
    const firstState = await nextMessageOfType(ws, "table_state");
    if (firstAck.payload.status !== "accepted") {
      assert.fail(`first authoritative join ack payload: ${JSON.stringify(firstAck.payload)}`);
    }
    assert.deepEqual(firstState.payload.authoritativeMembers, [
      { userId: "00000000-0000-4000-8000-000000000009", seat: 1 },
      { userId: botSeat2, seat: 2 },
      { userId: botSeat3, seat: 3 }
    ]);
    assert.equal(firstState.payload.members.some((entry) => entry.userId === "00000000-0000-4000-8000-000000000009"), true);
    assert.equal(firstState.payload.members.some((entry) => entry.userId === botSeat2), false);
    assert.deepEqual(firstState.payload.seats, [
      { userId: "00000000-0000-4000-8000-000000000009", seatNo: 1, status: "ACTIVE" },
      { userId: botSeat2, seatNo: 2, status: "ACTIVE", isBot: true, botProfile: "NORMAL" },
      { userId: botSeat3, seatNo: 3, status: "ACTIVE", isBot: true, botProfile: "NORMAL" }
    ]);
    assert.equal(
      Object.values(firstState.payload.stacks).reduce((sum, stack) => sum + Number(stack || 0), 0)
        + Number(firstState.payload.pot?.total || 0),
      300,
      "three equally funded 100 CH stacks must remain conserved after blinds"
    );

    sendFrame(ws, {
      version: "1.0",
      type: "table_join",
      requestId: "join-bots-1",
      ts: "2026-02-28T06:00:01Z",
      payload: { tableId, seatNo: 1, buyIn: 100 }
    });
    const secondAck = await nextCommandResultForRequest(ws, "join-bots-1");
    sendFrame(ws, {
      version: "1.0",
      type: "table_state_sub",
      requestId: "join-bots-sub-2",
      ts: "2026-02-28T06:00:01Z",
      payload: { tableId }
    });
    const secondState = await nextMessageOfType(ws, "table_state");
    if (secondAck.payload.status !== "accepted") {
      assert.fail(`second authoritative join ack payload: ${JSON.stringify(secondAck.payload)}`);
    }
    assert.deepEqual(secondState.payload.authoritativeMembers, firstState.payload.authoritativeMembers);
    assert.deepEqual(secondState.payload.seats, firstState.payload.seats);

    const persisted = await readPersistedFile(filePath);
    const persistedSeats = persisted.tables[tableId].seatRows.filter((seat) => seat.status === "ACTIVE");
    assert.equal(persistedSeats.length, 3);
    assert.equal(persistedSeats.filter((seat) => seat.is_bot).length, 2);
    assert.deepEqual(persistedSeats.map((seat) => seat.stack).sort((a, b) => a - b), [100, 100, 100]);

    ws.close();
  } finally {
    child.kill("SIGTERM");
    await waitForExit(child);
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test('gift_send emits once, accepts replay without another BURN/receipt/event and recovers gift state', async () => {
  const secret = 'gift-test-secret';
  const tableId = '00000000-0000-4000-8000-000000001042';
  const userId = '00000000-0000-4000-8000-000000000002';
  // Mock only the financial adapter boundary; command/auth/association/transport run in the real server.
  const loader = await writeTestModule(`
export async function load(url, context, nextLoad) {
  if (!url.endsWith('/poker/persistence/gift-adapter.mjs')) return nextLoad(url, context);
  return { format: 'module', shortCircuit: true, source: \`
    import { writeFile } from 'node:fs/promises';
    export function createGiftAdapter() {
      let receipt = null;
      let burns = 0;
      let receipts = 0;
      return {
        async purchase(input) {
          const replayed = !!receipt;
          if (!receipt) {
            receipt = { eventId: '00000000-0000-4000-8000-000000000104', senderSeatNo: 1, recipientSeatNo: input.recipientSeatNo, giftKey: input.giftKey };
            await writeFile(process.env.WS_TEST_GIFT_COUNTS_FILE, JSON.stringify({ burns: ++burns, receipts: ++receipts }));
          }
          return { ok: true, replayed, event: receipt };
        },
        async loadActiveGiftSummary() { return { seats: receipt ? [{ seatNo: receipt.recipientSeatNo, userId: '00000000-0000-4000-8000-000000000003', gifts: [{ giftKey: receipt.giftKey, count: 1 }], recentGifts: [{ eventId: receipt.eventId, giftKey: receipt.giftKey }] }] : [] }; }
      };
    }
  \` };
}
`, 'gift-adapter-loader.mjs');
  const register = await writeTestModule(`import { register } from 'node:module'; register(${JSON.stringify(new URL('file://' + loader.filePath).href)}, import.meta.url);`, 'gift-register.mjs');
  const fixtures = { [tableId]: { tableRow: { id: tableId, max_players: 6, status: 'OPEN', is_single_player: false }, seatRows: [{ user_id: userId, seat_no: 1, status: 'ACTIVE', is_bot: false }, { user_id: '00000000-0000-4000-8000-000000000003', seat_no: 2, status: 'ACTIVE', is_bot: false }], stateRow: { version: 0, state: {} } } };
  const { port, child } = await createServer({ nodeArgs: ['--import', register.filePath], env: { WS_AUTH_REQUIRED: '1', WS_AUTH_TEST_SECRET: secret, SUPABASE_DB_URL: '', WS_TEST_GIFT_COUNTS_FILE: register.dir + '/counts.json', ...observeOnlyJoinEnv(), ...persistedBootstrapFixturesEnv(fixtures) } });
  try {
    await waitForListening(child, 5000);
    const ws = await connectClient(port); await hello(ws); await auth(ws, makeHs256Jwt({ secret, sub: userId }));
    const observer = await connectClient(port); await hello(observer); await auth(observer, makeHs256Jwt({ secret, sub: 'gift-observer' }), 'gift-observer-auth');
    const subscribed = nextMessageOfType(observer, 'table_gift_state');
    sendFrame(observer, { version: '1.0', type: 'table_state_sub', requestId: 'gift-observer-sub', ts: '2026-10-04T12:00:00Z', payload: { tableId } });
    assert.deepEqual((await subscribed).payload, { seats: [] });
    const observerJoinRecovery = nextMessageOfType(observer, 'table_gift_state');
    const joinFrames = Promise.all([nextCommandResultForRequest(ws, 'gift-join'), nextMessageOfType(ws, 'table_gift_state')]);
    sendFrame(ws, { version: '1.0', type: 'table_join', requestId: 'gift-join', ts: '2026-10-04T12:00:00Z', payload: { tableId } });
    const [join, initial] = await joinFrames; assert.equal(join.payload.status, 'accepted'); assert.deepEqual(initial.payload, { seats: [] });
    assert.deepEqual((await observerJoinRecovery).payload, { seats: [] });
    const command = { version: '1.0', type: 'gift_send', requestId: 'gift-buy', ts: '2026-10-04T12:00:00Z', payload: { tableId, giftKey: 'beer', targetSeatNo: 2 } };
    const events = [];
    const captureGift = (raw) => { const frame = JSON.parse(raw.toString()); if (frame.type === 'table_gift') events.push(frame); };
    ws.on('message', captureGift);
    const firstResponses = Promise.all([nextCommandResultForRequest(ws, 'gift-buy'), nextMessageOfType(ws, 'table_gift'), nextMessageOfType(ws, 'table_gift_state')]);
    sendFrame(ws, command);
    const [firstAck, event, firstState] = await firstResponses;
    assert.equal(firstAck.payload.status, 'accepted');
    assert.deepEqual(event.payload, { eventId: '00000000-0000-4000-8000-000000000104', senderSeatNo: 1, recipientSeatNo: 2, giftKey: 'beer' });
    const expectedState = { seats: [{ seatNo: 2, userId: '00000000-0000-4000-8000-000000000003', gifts: [{ giftKey: 'beer', count: 1 }], recentGifts: [{ eventId: '00000000-0000-4000-8000-000000000104', giftKey: 'beer' }] }] };
    assert.deepEqual(firstState.payload, expectedState);
    const replayResponses = Promise.all([nextCommandResultForRequest(ws, 'gift-buy'), nextMessageOfType(ws, 'table_gift_state')]);
    sendFrame(ws, command);
    const [replayAck, replayState] = await replayResponses;
    assert.equal(replayAck.payload.status, 'accepted');
    assert.deepEqual(replayState.payload, expectedState);
    // The ordered state frame fences the purchase broadcast; no timing-based negative assertion.
    assert.equal(events.length, 1);
    assert.deepEqual(JSON.parse(await fs.readFile(register.dir + '/counts.json', 'utf8')), { burns: 1, receipts: 1 });
    ws.off('message', captureGift);
    const recovered = nextMessageOfType(ws, 'table_gift_state');
    sendFrame(ws, { version: '1.0', type: 'resync', requestId: 'gift-resync', ts: '2026-10-04T12:00:00Z', payload: { tableId } });
    assert.deepEqual((await recovered).payload, { seats: [{ seatNo: 2, userId: '00000000-0000-4000-8000-000000000003', gifts: [{ giftKey: 'beer', count: 1 }], recentGifts: [{ eventId: '00000000-0000-4000-8000-000000000104', giftKey: 'beer' }] }] });
    // A same-user join must reconcile every observer even if no intermediate empty seat was rendered.
    const rejoinRecovery = Promise.all([nextMessageOfType(observer, 'table_gift_state'), nextCommandResultForRequest(ws, 'gift-rejoin')]);
    sendFrame(ws, { version: '1.0', type: 'table_join', requestId: 'gift-rejoin', ts: '2026-10-04T12:00:00Z', payload: { tableId } });
    const [observerState, rejoin] = await rejoinRecovery;
    assert.equal(rejoin.payload.status, 'accepted');
    assert.deepEqual(observerState.payload, { seats: [{ seatNo: 2, userId: '00000000-0000-4000-8000-000000000003', gifts: [{ giftKey: 'beer', count: 1 }], recentGifts: [{ eventId: '00000000-0000-4000-8000-000000000104', giftKey: 'beer' }] }] });
    observer.close(); ws.close();
  } finally { child.kill('SIGTERM'); await waitForExit(child); await fs.rm(loader.dir, { recursive: true, force: true }); await fs.rm(register.dir, { recursive: true, force: true }); }
});


test("internal poker maintenance privacy repair rejects Production before repository access", async () => {
  const token="privacy-repair-token";
  const {port,child}=await createServer({env:{POKER_WS_INTERNAL_TOKEN:token,WS_DEPLOY_ENVIRONMENT:"production",SUPABASE_DB_URL:""}});
  try {
    await waitForListening(child,5000);
    const response=await fetch(`http://127.0.0.1:${port}/internal/admin/poker-maintenance`,{method:"POST",headers:{authorization:`Bearer ${token}`,"content-type":"application/json"},body:JSON.stringify({operation:"repair_deleted_user_privacy",manifestSha256:"a".repeat(64),actorUserId:"11111111-1111-4111-8111-111111111111",requestId:"privacy-repair-test",userId:"22222222-2222-4222-8222-222222222222",deletionRequestId:"33333333-3333-4333-8333-333333333333",tableIds:["44444444-4444-4444-8444-444444444444","55555555-5555-4555-8555-555555555555"]})});
    assert.equal(response.status,400);assert.deepEqual(await response.json(),{error:"invalid_request"});
  } finally {child.kill("SIGTERM");await waitForExit(child);}
});
