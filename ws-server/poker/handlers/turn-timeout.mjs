import { recoverFromPersistConflict } from "../runtime/persist-conflict-recovery.mjs";

export async function handleTurnTimeoutCommand({
  tableId,
  nowMs = Date.now(),
  tableManager,
  persistMutatedState,
  restoreTableFromPersisted,
  broadcastResyncRequired,
  broadcastStateSnapshots,
  scheduleBotStep = () => {},
  reconcileInactivityEjections = async () => ({ ok: true }),
  klog = () => {}
}) {
  let result;
  let runout;
  try {
    runout = tableManager.prepareBlindRunout?.({ tableId, nowMs });
    result = runout
      ? { ok: true, changed: true, stateVersion: runout.stateVersion }
      : tableManager.maybeApplyTurnTimeout({ tableId, nowMs });
  } catch (error) {
    result = {
      ok: false,
      changed: false,
      reason: typeof error?.message === "string" && error.message.trim() ? error.message.trim() : "timeout_apply_failed",
      stateVersion: 0
    };
  }
  if (!result?.ok) {
    await recoverFromPersistConflict({
      tableId,
      restoreTableFromPersisted,
      broadcastStateSnapshots,
      broadcastResyncRequired
    });
    return {
      ok: false,
      changed: false,
      reason: result?.reason || "timeout_apply_failed",
      stateVersion: result?.stateVersion ?? 0
    };
  }
  if (!result.changed) {
    return result;
  }

  const persisted = await persistMutatedState({
    tableId,
    expectedVersion: Number(result.stateVersion) - 1,
    mutationKind: runout ? "blind_runout" : "timeout",
    ...(runout && {
      nextStateOverride: runout.nextState,
      privateStateForHoleCardsOverride: runout.nextState,
      deferRuntimeVersionUpdate: true
    }),
    acceptedActionAudit: result.acceptedActionAudit
      ? { ...result.acceptedActionAudit, source: "timeout" }
      : null
  });
  if (!persisted?.ok || (runout && !runout.commit(persisted))) {
    await recoverFromPersistConflict({
      tableId,
      restoreTableFromPersisted,
      broadcastStateSnapshots,
      broadcastResyncRequired
    });
    return {
      ok: false,
      changed: false,
      reason: persisted?.reason || "persist_failed",
      stateVersion: result.stateVersion
    };
  }

  await reconcileInactivityEjections(tableId);
  broadcastStateSnapshots(tableId);
  try {
    scheduleBotStep({
      tableId,
      trigger: "timeout",
      requestId: result.requestId ?? null,
      frameTs: null
    });
  } catch (error) {
    klog("ws_timeout_bot_autoplay_failed", {
      tableId,
      requestId: result.requestId ?? null,
      message: error?.message || "unknown"
    });
  }
  return result;
}
