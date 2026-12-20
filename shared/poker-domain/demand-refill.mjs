import { getBotFundingSystemKeyForBuyIn } from "./table-economy.mjs";

// Match poker_bot_pool_refill_demand's row order without waiting inside the SQL
// function. In particular a mission can need GENESIS while its wallet is needed
// by a cash-out that already owns the pool. The SQL core still decides eligibility,
// amount and allowance. Its hourly advisory lock is serialized by the pool row.
async function reserveDemandRows(tx, buyIn, poolClass) {
  const [control] = await tx.unsafe(
    "select enabled from public.poker_bot_refill_control where id = 1 for share nowait");
  if (!control) return false;
  if (!control.enabled) return true;
  const [policy] = await tx.unsafe(
    "select enabled from public.poker_bot_tier_policy where buy_in = $1 for share nowait", [buyIn]);
  if (!policy) return false;
  if (!policy.enabled) return true;
  const pool = getBotFundingSystemKeyForBuyIn(buyIn, { poolClass });
  const rows = await tx.unsafe(
    `select id from public.chips_accounts
      where account_type = 'SYSTEM' and system_key in ('GENESIS', $1)
      order by case when system_key = 'GENESIS' then 0 else 1 end, id for update nowait`,
    [pool]);
  return rows.length === 2;
}

/** One bounded DB refill decision, isolated so an error leaves funding usable. */
export async function attemptDemandRefill({ tx, buyIn, poolClass, fundingDemandId, requiredDebitCh, nowait = false } = {}) {
  if (!tx || typeof tx.unsafe !== "function") throw new Error("demand_refill_tx_required");
  if (!Number.isSafeInteger(Number(buyIn)) || Number(buyIn) <= 0
      || !["NORMAL", "SLOW"].includes(poolClass)
      || typeof fundingDemandId !== "string" || !fundingDemandId.trim()
      || !Number.isSafeInteger(requiredDebitCh) || requiredDebitCh <= 0) return { status: "invalid_demand" };
  const run = async (activeTx) => {
    if (nowait && !await reserveDemandRows(activeTx, Number(buyIn), poolClass)) return { status: "unavailable" };
    const rows = await activeTx.unsafe(
      "select public.poker_bot_pool_refill_demand($1::bigint, $2::text, $3::text, $4::bigint) as result;",
      [Number(buyIn), poolClass, fundingDemandId, requiredDebitCh]
    );
    return rows?.[0]?.result || { status: "unavailable" };
  };
  if (typeof tx.savepoint === "function") return tx.savepoint("poker_demand_refill", run);
  await tx.unsafe("savepoint poker_demand_refill;");
  try {
    const result = await run(tx);
    await tx.unsafe("release savepoint poker_demand_refill;");
    return result;
  } catch (error) {
    await tx.unsafe("rollback to savepoint poker_demand_refill;");
    await tx.unsafe("release savepoint poker_demand_refill;");
    throw error;
  }
}
