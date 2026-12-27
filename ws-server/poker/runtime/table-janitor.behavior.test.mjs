import test from "node:test";
import assert from "node:assert/strict";
import {
  createNonRetryableTerminalJanitorSuppression,
  evaluateTableHealth,
  matchesNonRetryableTerminalJanitorSuppression,
  runTableJanitor,
  selectOpenTableJanitorBatch
} from "./table-janitor.mjs";

const NOW_MS = Date.parse("2026-04-23T13:12:00.000Z");

function iso(msOffset = 0) {
  return new Date(NOW_MS + msOffset).toISOString();
}

test("evaluateTableHealth keeps healthy active human tables as noop", () => {
  const result = evaluateTableHealth({
    tableId: "t_healthy",
    nowMs: NOW_MS,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-300_000),
      last_activity_at: iso(-5_000)
    },
    persistedSeats: [
      { user_id: "u1", status: "ACTIVE", is_bot: false, last_seen_at: iso(-5_000) }
    ],
    persistedState: {
      phase: "HAND_DONE"
    },
    runtime: {
      loaded: true,
      tableStatus: "OPEN",
      hasConnectedHumanPresence: true,
      connectedUserIds: ["u1"]
    }
  });

  assert.equal(result.healthy, true);
  assert.equal(result.classification, "healthy");
  assert.equal(result.action, "noop");
  assert.equal(result.reasonCode, "healthy_active_human_present");
});

test("evaluateTableHealth does not count a persisted active seat flagged left in authoritative state", () => {
  const result = evaluateTableHealth({
    tableId: "t_deferred_leave",
    nowMs: NOW_MS,
    tableCloseGraceMs: 1,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-300_000),
      last_activity_at: iso(-5_000)
    },
    persistedSeats: [
      { user_id: "u1", status: "ACTIVE", is_bot: false, last_seen_at: iso(-5_000) }
    ],
    persistedState: {
      phase: "SETTLED",
      leftTableByUserId: { u1: true }
    },
    runtime: {
      loaded: true,
      tableStatus: "OPEN",
      hasConnectedHumanPresence: true,
      connectedUserIds: ["u1"]
    }
  });

  assert.equal(result.healthy, false);
  assert.equal(result.classification, "open_inert_table");
  assert.equal(result.reasonCode, "open_table_without_active_humans");
});

test("tournament runtime keeps stale seats and expired live hands out of cash cleanup", () => {
  const staleSeat = { user_id: "u1", status: "ACTIVE", is_bot: false, last_seen_at: iso(-600_000) };
  const expiredHand = { phase: "PREFLOP", turnUserId: "u1", turnDeadlineAt: NOW_MS - 30_000 };
  for (const [persistedSeats, persistedState] of [
    [[staleSeat], { phase: "SETTLED" }],
    [[staleSeat], expiredHand],
    [[], expiredHand]
  ]) {
    const result = evaluateTableHealth({
      tableId: "t_sit_and_go",
      nowMs: NOW_MS,
      persistedTable: { status: "OPEN", lifecycle_kind: "TOURNAMENT", last_activity_at: iso(-600_000) },
      persistedSeats,
      persistedState
    });
    assert.equal(result.action, "noop");
    assert.equal(result.reasonCode, "tournament_runtime_owned");
    assert.equal(result.userId, null);
  }
});

test("evaluateTableHealth classifies stale human seats from last_seen_at", () => {
  const result = evaluateTableHealth({
    tableId: "t_stale_human",
    nowMs: NOW_MS,
    activeSeatFreshMs: 120_000,
    seatedReconnectGraceMs: 90_000,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-600_000),
      last_activity_at: iso(-240_000)
    },
    persistedSeats: [
      { user_id: "u1", status: "ACTIVE", is_bot: false, last_seen_at: iso(-240_000) }
    ],
    persistedState: {
      phase: "HAND_DONE"
    },
    runtime: {
      loaded: true,
      tableStatus: "OPEN",
      hasConnectedHumanPresence: false,
      connectedUserIds: []
    }
  });

  assert.equal(result.healthy, false);
  assert.equal(result.classification, "stale_human_seat");
  assert.equal(result.action, "stale_seat_cleanup");
  assert.equal(result.userId, "u1");
  assert.equal(result.reasonCode, "stale_human_last_seen_expired");
});

test("evaluateTableHealth does not stale-clean a connected human with an old persisted heartbeat", () => {
  const result = evaluateTableHealth({
    tableId: "t_connected_old_seen",
    nowMs: NOW_MS,
    activeSeatFreshMs: 120_000,
    seatedReconnectGraceMs: 90_000,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-600_000),
      last_activity_at: iso(-240_000)
    },
    persistedSeats: [
      { user_id: "u1", status: "ACTIVE", is_bot: false, last_seen_at: iso(-240_000) }
    ],
    persistedState: {
      phase: "PREFLOP",
      turnUserId: "bot_1",
      turnDeadlineAt: NOW_MS + 30_000
    },
    runtime: {
      loaded: true,
      tableStatus: "OPEN",
      hasConnectedHumanPresence: true,
      connectedUserIds: ["u1"]
    }
  });

  assert.equal(result.healthy, true);
  assert.equal(result.classification, "healthy");
  assert.equal(result.action, "noop");
  assert.equal(result.reasonCode, "healthy_live_hand_active");
});

test("evaluateTableHealth classifies abandoned live hands", () => {
  const result = evaluateTableHealth({
    tableId: "t_abandoned_live_hand",
    nowMs: NOW_MS,
    liveHandStaleMs: 15_000,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-600_000),
      last_activity_at: iso(-90_000)
    },
    persistedSeats: [],
    persistedState: {
      phase: "PREFLOP",
      turnUserId: "u1",
      turnDeadlineAt: NOW_MS - 30_000
    },
    runtime: {
      loaded: false,
      hasConnectedHumanPresence: false,
      connectedUserIds: []
    }
  });

  assert.equal(result.healthy, false);
  assert.equal(result.classification, "abandoned_live_hand");
  assert.equal(result.action, "inactive_cleanup");
  assert.equal(result.reasonCode, "live_hand_turn_deadline_expired");
});

test("evaluateTableHealth classifies open inert tables", () => {
  const result = evaluateTableHealth({
    tableId: "t_open_inert",
    nowMs: NOW_MS,
    tableCloseGraceMs: 60_000,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-300_000),
      last_activity_at: iso(-180_000)
    },
    persistedSeats: [],
    persistedState: {
      phase: "HAND_DONE"
    },
    runtime: {
      loaded: true,
      tableStatus: "OPEN",
      hasConnectedHumanPresence: false,
      connectedUserIds: []
    }
  });

  assert.equal(result.healthy, false);
  assert.equal(result.classification, "open_inert_table");
  assert.equal(result.action, "zombie_cleanup");
  assert.equal(result.reasonCode, "open_table_without_active_humans");
});

test("evaluateTableHealth preserves fresh live hands during reconnect grace", () => {
  const result = evaluateTableHealth({
    tableId: "t_reconnect_grace",
    nowMs: NOW_MS,
    liveHandStaleMs: 15_000,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-600_000),
      last_activity_at: iso(-5_000)
    },
    persistedSeats: [
      { user_id: "u1", status: "ACTIVE", is_bot: false, last_seen_at: iso(-5_000) }
    ],
    persistedState: {
      phase: "PREFLOP",
      turnUserId: "u1",
      turnDeadlineAt: NOW_MS + 10_000
    },
    runtime: {
      loaded: false,
      hasConnectedHumanPresence: false,
      connectedUserIds: []
    }
  });

  assert.equal(result.healthy, true);
  assert.equal(result.action, "noop");
  assert.equal(result.reasonCode, "healthy_live_hand_active");
});

test("selectOpenTableJanitorBatch rotates batches so older healthy tables do not starve newer unhealthy ones", () => {
  const healthyOldOne = evaluateTableHealth({
    tableId: "t_healthy_old_1",
    nowMs: NOW_MS,
    persistedTable: { status: "OPEN", created_at: iso(-600_000), last_activity_at: iso(-5_000) },
    persistedSeats: [{ user_id: "u1", status: "ACTIVE", is_bot: false, last_seen_at: iso(-5_000) }],
    persistedState: { phase: "HAND_DONE" },
    runtime: { loaded: true, tableStatus: "OPEN", hasConnectedHumanPresence: true, connectedUserIds: ["u1"] }
  });
  const healthyOldTwo = evaluateTableHealth({
    tableId: "t_healthy_old_2",
    nowMs: NOW_MS,
    persistedTable: { status: "OPEN", created_at: iso(-590_000), last_activity_at: iso(-5_000) },
    persistedSeats: [{ user_id: "u2", status: "ACTIVE", is_bot: false, last_seen_at: iso(-5_000) }],
    persistedState: { phase: "HAND_DONE" },
    runtime: { loaded: true, tableStatus: "OPEN", hasConnectedHumanPresence: true, connectedUserIds: ["u2"] }
  });
  const newerInert = evaluateTableHealth({
    tableId: "t_inert_newer",
    nowMs: NOW_MS,
    persistedTable: { status: "OPEN", created_at: iso(-300_000), last_activity_at: iso(-180_000) },
    persistedSeats: [],
    persistedState: { phase: "HAND_DONE" },
    runtime: { loaded: true, tableStatus: "OPEN", hasConnectedHumanPresence: false, connectedUserIds: [] }
  });

  assert.equal(healthyOldOne.healthy, true);
  assert.equal(healthyOldTwo.healthy, true);
  assert.equal(newerInert.classification, "open_inert_table");

  const orderedTables = [
    { id: "t_healthy_old_1", updated_at: iso(-300_000) },
    { id: "t_healthy_old_2", updated_at: iso(-200_000) },
    { id: "t_inert_newer", updated_at: iso(-100_000) }
  ];

  const firstSweep = selectOpenTableJanitorBatch({
    tables: orderedTables,
    limit: 2
  });
  assert.deepEqual(firstSweep.tableIds, ["t_healthy_old_1", "t_healthy_old_2"]);

  const secondSweep = selectOpenTableJanitorBatch({
    tables: orderedTables,
    limit: 2,
    cursor: firstSweep.cursor
  });
  assert.equal(secondSweep.tableIds.includes("t_inert_newer"), true);

  const covered = new Set([...firstSweep.tableIds, ...secondSweep.tableIds]);
  assert.deepEqual([...covered].sort(), ["t_healthy_old_1", "t_healthy_old_2", "t_inert_newer"]);
});

test("runTableJanitor keeps runtime/db mismatch traceable while routing cleanup", async () => {
  const classification = evaluateTableHealth({
    tableId: "t_runtime_mismatch",
    nowMs: NOW_MS,
    persistedTable: {
      status: "OPEN",
      created_at: iso(-600_000),
      last_activity_at: iso(-180_000)
    },
    persistedSeats: [],
    persistedState: {
      phase: "HAND_DONE"
    },
    runtime: {
      loaded: false,
      hasConnectedHumanPresence: false,
      connectedUserIds: []
    }
  });

  assert.equal(classification.classification, "open_inert_table");
  assert.deepEqual(classification.concerns, ["runtime_missing_for_open_table"]);

  const calls = [];
  const logs = [];
  const result = await runTableJanitor({
    classification,
    trigger: "open_table_reconciler",
    requestId: "r-mismatch",
    primitives: {
      zombie_cleanup: async (input) => {
        calls.push(input);
        return { ok: true, changed: true, status: "cleaned_closed" };
      }
    },
    klog: (kind, data) => logs.push({ kind, data })
  });

  assert.equal(result.ok, true);
  assert.equal(result.status, "cleaned_closed");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].tableId, "t_runtime_mismatch");
  assert.equal(logs[0].kind, "ws_table_janitor_result");
  assert.equal(logs[0].data.classification, "open_inert_table");
  assert.equal(logs[0].data.reasonCode, "open_table_without_active_humans");
});

test("non-retryable terminal janitor suppression matches only the same unexpired state and classification", () => {
  const classification = {
    classification: "stale_human_seat",
    action: "stale_seat_cleanup",
    reasonCode: "stale_human_last_seen_expired",
    userId: "user-1"
  };
  const suppression = createNonRetryableTerminalJanitorSuppression({
    tableId: "table-1",
    stateVersion: 159,
    tableStatus: "OPEN",
    classification,
    result: {
      ok: false,
      changed: false,
      closed: false,
      retryable: false,
      code: "terminal_accounting_invariant_failed",
      reason: "terminal_claims_mismatch"
    },
    nowMs: NOW_MS,
    ttlMs: 600_000
  });

  assert.equal(suppression?.reason, "terminal_claims_mismatch");
  assert.equal(matchesNonRetryableTerminalJanitorSuppression(suppression, {
    tableId: "table-1",
    stateVersion: 159,
    tableStatus: "OPEN",
    classification,
    nowMs: NOW_MS + 599_999
  }), true);
  assert.equal(matchesNonRetryableTerminalJanitorSuppression(suppression, {
    tableId: "table-1",
    stateVersion: 160,
    tableStatus: "OPEN",
    classification,
    nowMs: NOW_MS + 1
  }), false);
  assert.equal(matchesNonRetryableTerminalJanitorSuppression(suppression, {
    tableId: "table-1",
    stateVersion: 159,
    tableStatus: "OPEN",
    classification: { ...classification, action: "noop" },
    nowMs: NOW_MS + 1
  }), false);
  assert.equal(matchesNonRetryableTerminalJanitorSuppression(suppression, {
    tableId: "table-1",
    stateVersion: 159,
    tableStatus: "OPEN",
    classification,
    nowMs: NOW_MS + 600_000
  }), false);
});

test("terminal janitor suppression rejects changed, retryable, and unrelated results", () => {
  const base = {
    tableId: "table-1",
    stateVersion: 159,
    tableStatus: "OPEN",
    classification: {
      classification: "stale_human_seat",
      action: "stale_seat_cleanup",
      reasonCode: "stale_human_last_seen_expired",
      userId: "user-1"
    },
    nowMs: NOW_MS,
    ttlMs: 600_000
  };
  const terminalFailure = {
    ok: false,
    changed: false,
    closed: false,
    retryable: false,
    code: "terminal_accounting_invariant_failed",
    reason: "terminal_claims_mismatch"
  };

  assert.equal(createNonRetryableTerminalJanitorSuppression({
    ...base,
    result: { ...terminalFailure, changed: true }
  }), null);
  assert.equal(createNonRetryableTerminalJanitorSuppression({
    ...base,
    result: { ...terminalFailure, closed: true }
  }), null);
  assert.equal(createNonRetryableTerminalJanitorSuppression({
    ...base,
    result: { ...terminalFailure, retryable: true }
  }), null);
  assert.equal(createNonRetryableTerminalJanitorSuppression({
    ...base,
    result: { ...terminalFailure, code: "inactive_cleanup_failed" }
  }), null);
  assert.equal(createNonRetryableTerminalJanitorSuppression({
    ...base,
    stateVersion: null,
    result: terminalFailure
  }), null);
});

test("managed continuous inert table remains supervisor-owned until retirement is due", () => {
  const base = {
    tableId: "managed-table",
    persistedSeats: [
      { user_id: "bot-a", seat_no: 1, status: "ACTIVE", is_bot: true, stack: 100 }
    ],
    persistedState: { phase: "SETTLED", stacks: { "bot-a": 100 } },
    runtime: { loaded: true, tableStatus: "OPEN", connectedUserIds: [] },
    nowMs: NOW_MS
  };
  const healthy = evaluateTableHealth({
    ...base,
    persistedTable: {
      status: "OPEN",
      lifecycle_kind: "CONTINUOUS_BOT",
      managed_profile_key: "CONTINUOUS_BOT_DEFAULT",
      rotation_due_at: new Date(NOW_MS + 60_000).toISOString(),
      created_at: new Date(NOW_MS - 600_000).toISOString()
    }
  });
  assert.equal(healthy.action, "noop");
  assert.equal(healthy.reasonCode, "managed_continuous_table_supervisor_owned");

  const due = evaluateTableHealth({
    ...base,
    persistedTable: {
      status: "OPEN",
      lifecycle_kind: "CONTINUOUS_BOT",
      managed_profile_key: "CONTINUOUS_BOT_DEFAULT",
      rotation_due_at: new Date(NOW_MS - 1).toISOString(),
      created_at: new Date(NOW_MS - 600_000).toISOString()
    }
  });
  assert.equal(due.action, "zombie_cleanup");
});
