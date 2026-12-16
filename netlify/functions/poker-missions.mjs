import { assertAccountActive } from "../../shared/account-deletion.mjs";
import { baseHeaders, beginSql, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { postTransaction } from "./_shared/chips-ledger.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

// #798: today's daily missions (read) and claims. Progress is written only by the WS server at hand settlement.
const GENESIS_SYSTEM_KEY = "GENESIS";
const TX_TYPE = "POKER_MISSION_REWARD";
const SLOTS = new Set([1, 2, 3]);

function problem(code, status = 409) {
  const error = new Error(code);
  error.code = code;
  error.status = status;
  return error;
}

function dayKey(value) {
  return new Date(value).toISOString().slice(0, 10);
}

async function readSettings(tx) {
  const [row] = await tx.unsafe("select enabled, all_bonus, daily_cap from private.poker_mission_settings where singleton = true");
  return { enabled: row?.enabled === true, allBonus: Number(row?.all_bonus) || 0, dailyCap: Number(row?.daily_cap) || 0 };
}

async function serverNow(tx) {
  const [row] = await tx.unsafe("select clock_timestamp() as now");
  return new Date(row.now);
}

export async function readMissions(tx, userId) {
  const settings = await readSettings(tx);
  const now = await serverNow(tx);
  const day = dayKey(now);
  const resetsAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)).toISOString();
  if (!settings.enabled) return { enabled: false, day, resetsAt, missions: [], allBonus: null };
  await tx.unsafe("select private.poker_mission_assign($1::uuid, $2::date)", [userId, day]);
  const rows = await tx.unsafe(
    `select slot, kind, difficulty, target, param, reward, progress, completed_at, claimed_at
       from public.poker_mission_days where user_id = $1 and day = $2::date order by slot`,
    [userId, day]
  );
  const [all] = await tx.unsafe("select reward from public.poker_mission_all_claims where user_id = $1 and day = $2::date", [userId, day]);
  const missions = rows.map((row) => ({
    slot: Number(row.slot), kind: row.kind, difficulty: row.difficulty, target: Number(row.target),
    param: Number(row.param), reward: Number(row.reward), progress: Number(row.progress),
    completed: row.completed_at != null, claimed: row.claimed_at != null
  }));
  const allClaimed = missions.length === 3 && missions.every((m) => m.claimed);
  return {
    enabled: true, day, resetsAt, missions,
    allBonus: settings.allBonus > 0 ? { reward: settings.allBonus, claimable: allClaimed && !all, claimed: Boolean(all) } : null
  };
}

async function claimedToday(tx, userId, day) {
  const [row] = await tx.unsafe(
    `select coalesce((select sum(reward) from public.poker_mission_days where user_id = $1 and day = $2::date and claimed_at is not null), 0)
          + coalesce((select sum(reward) from public.poker_mission_all_claims where user_id = $1 and day = $2::date), 0) as total`,
    [userId, day]
  );
  return Number(row?.total) || 0;
}

function entries(userId, amount, metadata) {
  return [
    { accountType: "USER", userId, amount, metadata: { ...metadata, entry_role: "bonus_recipient" } },
    { accountType: "SYSTEM", systemKey: GENESIS_SYSTEM_KEY, amount: -amount, metadata: { ...metadata, entry_role: "genesis_offset" } }
  ];
}

export async function claimMission(tx, userId, target, deps = {}) {
  const writeTransaction = deps.postTransaction || postTransaction;
  await (deps.assertAccountActive || assertAccountActive)(tx, userId);
  const settings = await readSettings(tx);
  if (!settings.enabled) throw problem("missions_disabled");
  const day = dayKey(await serverNow(tx));
  let amount;
  if (target === "all") {
    const rows = await tx.unsafe(
      "select claimed_at from public.poker_mission_days where user_id = $1 and day = $2::date order by slot for update", [userId, day]);
    if (rows.length !== 3 || rows.some((row) => row.claimed_at == null)) throw problem("mission_not_complete");
    const [done] = await tx.unsafe("select 1 from public.poker_mission_all_claims where user_id = $1 and day = $2::date", [userId, day]);
    if (done) throw problem("already_claimed");
    amount = settings.allBonus;
    if (!(amount > 0)) throw problem("mission_not_complete");
  } else {
    const [row] = await tx.unsafe(
      "select reward, completed_at, claimed_at from public.poker_mission_days where user_id = $1 and day = $2::date and slot = $3 for update",
      [userId, day, target]);
    if (!row) throw problem("mission_expired");
    if (row.claimed_at != null) throw problem("already_claimed");
    if (row.completed_at == null) throw problem("mission_not_complete");
    amount = Number(row.reward);
  }
  if (await claimedToday(tx, userId, day) + amount > settings.dailyCap) throw problem("daily_cap_reached");
  const idempotencyKey = `poker-mission:${userId}:${day}:${target}`;
  const metadata = { source: "poker_mission", mission_day: day, mission_slot: String(target), amount };
  const result = await writeTransaction({
    userId, txType: TX_TYPE, idempotencyKey, reference: idempotencyKey, description: "Poker daily mission",
    metadata, entries: entries(userId, amount, metadata), createdBy: userId, tx
  });
  const transactionId = result?.transaction?.id;
  if (!transactionId) throw problem("mission_claim_write_failed", 500);
  if (target === "all") {
    await tx.unsafe("insert into public.poker_mission_all_claims(user_id, day, reward, transaction_id) values ($1, $2::date, $3, $4)",
      [userId, day, amount, transactionId]);
  } else {
    await tx.unsafe(
      "update public.poker_mission_days set claimed_at = clock_timestamp(), transaction_id = $4 where user_id = $1 and day = $2::date and slot = $3",
      [userId, day, target, transactionId]);
  }
  return { claimed: true, amount, transactionId, account: result.account || null };
}

const SAFE_ERRORS = new Set(["missions_disabled", "mission_not_complete", "mission_expired", "already_claimed", "daily_cap_reached", "account_not_active"]);

export function createPokerMissionsHandler(deps = {}) {
  const env = deps.env || process.env;
  const begin = deps.beginSql || beginSql;
  const verifyJwt = deps.verifySupabaseJwt || verifySupabaseJwt;
  return async (event) => {
    const cors = corsHeaders(event.headers?.origin || event.headers?.Origin);
    const reply = (statusCode, body) => ({
      statusCode,
      headers: { ...baseHeaders(), ...(cors || {}), "access-control-allow-methods": "GET, POST, OPTIONS", "cache-control": "no-store" },
      body: statusCode === 204 ? "" : JSON.stringify(body)
    });
    if (env.CHIPS_ENABLED !== "1") return reply(404, { error: "not_found" });
    if (!cors) return reply(403, { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return reply(204, {});
    if (event.httpMethod !== "GET" && event.httpMethod !== "POST") return reply(405, { error: "method_not_allowed" });
    const auth = await verifyJwt(extractBearerToken(event.headers));
    if (!auth?.valid || !auth.userId) return reply(401, { error: "unauthorized" });
    try {
      if (event.httpMethod === "GET") return reply(200, await begin((tx) => readMissions(tx, auth.userId)));
      if (typeof event.body === "string" && event.body.length > 256) return reply(400, { error: "invalid_request" });
      let body;
      try { body = JSON.parse(event.body || "{}"); } catch { return reply(400, { error: "invalid_json" }); }
      const target = body?.slot === "all" ? "all" : Number(body?.slot);
      if (!body || Object.keys(body).some((key) => key !== "slot") || (target !== "all" && !SLOTS.has(target))) {
        return reply(400, { error: "invalid_request" });
      }
      const result = await begin((tx) => claimMission(tx, auth.userId, target, deps));
      klog("poker_mission_claimed", {
        userId: auth.userId, slot: String(target), amount: result.amount, transactionId: result.transactionId
      });
      return reply(200, result);
    } catch (error) {
      const code = SAFE_ERRORS.has(error?.code) ? error.code : null;
      klog("poker_missions_failed", { userId: auth.userId, code: error?.code || "error" });
      return reply(code ? 409 : 503, { error: code || "unavailable" });
    }
  };
}

const handler = createPokerMissionsHandler();
export { handler as legacyHandler };
export default withLegacyHandler(handler);
