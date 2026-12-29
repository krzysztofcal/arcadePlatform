export const FEATURE_SWITCH_NAMES = Object.freeze([
  "poker_table_photos",
  "play_sales",
  "xp_leaderboard",
  "public_profiles",
  "facebook_photo",
  "photo_signin_offer",
  "poker_table_3d",
  "poker_table_3d_android",
  "poker_referrals",
  "poker_rescue",
  "poker_game_lobby",
]);

const ALLOWED_SWITCHES = new Set(FEATURE_SWITCH_NAMES);
const TTL_MS = 30_000;
// executeSql bounds only the connection, not the statement: never let a slow read hold a request or the cache.
export const READ_TIMEOUT_MS = 2_000;

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("feature_switch_read_timeout")), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
const SWITCH_QUERY = "select name, enabled from private.feature_switches where name = any($1::text[])";

async function defaultSql(query, params) {
  const { executeSql } = await import("./supabase-admin.mjs");
  return executeSql(query, params);
}

// Fixed allowlist + single 30 s cache for all switches; misses coalesce and errors fail closed.
export function createFeatureSwitches(sql = defaultSql, now = Date.now, readTimeoutMs = READ_TIMEOUT_MS) {
  let pending;
  // The database query itself, which can outlive the 2 s answer: at most one per instance, ever.
  let inflight;
  let values = new Map();
  let expires = 0;

  async function isEnabled(name) {
    if (typeof name !== "string" || !ALLOWED_SWITCHES.has(name)) return false;
    const start = now();
    if (start < expires) return values.get(name) === true;
    if (!pending) {
      pending = (async () => {
        const next = new Map();
        try {
          // A query still running from an earlier timeout is not stacked with a new one: answer off (fail closed).
          if (inflight) throw new Error("feature_switch_read_in_flight");
          const query = Promise.resolve().then(() => sql(SWITCH_QUERY, [FEATURE_SWITCH_NAMES]));
          inflight = query;
          query.then(() => {}, () => {}).finally(() => { if (inflight === query) inflight = undefined; });
          const rows = await withTimeout(query, readTimeoutMs);
          if (Array.isArray(rows)) {
            for (const row of rows) {
              if (!row || typeof row !== "object" || !ALLOWED_SWITCHES.has(row.name)) continue;
              const prev = next.has(row.name) ? next.get(row.name) : true;
              next.set(row.name, prev && row.enabled === true);
            }
          }
        } catch {
          next.clear();
        }
        values = next;
        expires = start + TTL_MS;
      })().finally(() => { pending = undefined; });
    }
    await pending;
    return now() < expires && values.get(name) === true;
  }

  return { isEnabled };
}

export const featureSwitches = createFeatureSwitches();

export function createPhotoSwitch(sql, now = Date.now) {
  if (!sql) return () => featureSwitches.isEnabled("poker_table_photos");
  const switches = createFeatureSwitches(async (query, params) => {
    const rows = await sql(query, params);
    if (Array.isArray(rows) && rows.length === 1 && rows[0] && !Object.hasOwn(rows[0], "name") && Object.hasOwn(rows[0], "enabled")) {
      return [{ name: "poker_table_photos", enabled: rows[0].enabled }];
    }
    return rows;
  }, now);
  return () => switches.isEnabled("poker_table_photos");
}

export const tablePhotosEnabled = createPhotoSwitch();
