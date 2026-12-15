import { createXpLedgerKeys, isXpV3 } from "./xp-ledger.mjs";

const asNumber = (raw, fallback) => {
  const value = typeof raw === "string" ? raw.replace(/_/g, "") : raw;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};


export function getXpPolicy(env = process.env) {
  const sessionTtlSec = Math.max(60, Math.min(604800, asNumber(env.XP_SESSION_TTL_SEC, 604800)));
  return {
    dailyCap: Math.max(0, asNumber(env.XP_DAILY_CAP, 3000)),
    sessionCap: Math.max(0, asNumber(env.XP_SESSION_CAP, 300)),
    deltaCap: Math.max(0, asNumber(env.XP_DELTA_CAP, 300)),
    sessionTtlSec,
    sessionTtlMs: sessionTtlSec * 1000,
    anonConversionCap: Math.max(0, asNumber(env.XP_ANON_CONVERSION_MAX_XP, 100000)),
  };
}

export function resolveXpIdentity({ anonId, authContext }) {
  const normalizedAnonId = typeof anonId === "string" ? anonId.trim() : null;
  const supabaseUserId = authContext?.valid && typeof authContext.userId === "string"
    ? authContext.userId.trim()
    : null;
  return {
    anonId: normalizedAnonId || null,
    supabaseUserId: supabaseUserId || null,
    identityId: supabaseUserId || normalizedAnonId || null,
  };
}

export function isValidXpAnonId(value) {
  return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9:_-]{0,127}$/.test(value);
}

const GAME_ID_ALIASES = Object.freeze({
  "open-2048": "2048",
  "block-stacker": "tetris",
  "open-tetris": "tetris",
  "t-rex-runner": "t-rex",
  trex: "t-rex",
  "open-pacman": "pacman",
  "maze-muncher": "pacman",
  "catch-cats": "cats",
  "game-cats": "cats",
  game_cats: "cats",
  "open-snake": "snake",
  "open-flappy": "flappy",
  "open-breakout": "breakout",
  "open-minesweeper": "minesweeper",
  "open-pong": "pong",
  "open-space-invaders": "space-invaders",
  "open-asteroids": "asteroids",
  "open-frogger": "frogger",
  "open-galaga": "galaga",
  "open-missile-command": "missile-command",
  "open-simon": "simon",
  "open-connect-four": "connect-four",
  "open-whac-a-mole": "whac-a-mole",
  "open-memory-match": "memory-match",
  "open-sokoban": "sokoban",
  "open-brick-breaker": "brick-breaker",
  "open-tic-tac-toe": "tic-tac-toe",
  "open-hangman": "hangman",
  "open-solitaire": "solitaire",
  "open-sudoku": "sudoku",
});

export const SUPPORTED_XP_GAME_IDS = Object.freeze([
  "freedoom", "t-rex", "cats", "2048", "tetris", "pacman", "snake", "flappy",
  "breakout", "minesweeper", "pong", "space-invaders", "asteroids", "frogger",
  "galaga", "missile-command", "simon", "connect-four", "whac-a-mole",
  "memory-match", "sokoban", "brick-breaker", "tic-tac-toe", "hangman",
  "solitaire", "sudoku",
]);

const SUPPORTED_XP_GAME_ID_SET = new Set(SUPPORTED_XP_GAME_IDS);

export function canonicalizeXpGameId(value) {
  const normalized = typeof value === "string"
    ? value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    : "";
  if (!normalized) return "default";
  return GAME_ID_ALIASES[normalized] || normalized;
}

export function isSupportedXpGameId(value) {
  return SUPPORTED_XP_GAME_ID_SET.has(canonicalizeXpGameId(value));
}


const ANON_CONVERSION_SCRIPT = `
  local anonTotalKey = KEYS[1]
  local userTotalKey = KEYS[2]
  local markerKey = KEYS[3]
  local userMarkerKey = KEYS[4]
  local leaderboardAllTimeKey = KEYS[5]
  local leaderboardHiddenKey = KEYS[6]
  local conversionCap = tonumber(ARGV[1]) or 0
  local leaderboardMember = ARGV[2]

  local currentUserTotal = tonumber(redis.call('GET', userTotalKey) or '0')
  local existingUserMarker = redis.call('GET', userMarkerKey)
  if existingUserMarker then return {0, currentUserTotal, tonumber(existingUserMarker) or 0, 1} end
  local existingMarker = redis.call('GET', markerKey)
  if existingMarker then return {0, currentUserTotal, tonumber(existingMarker) or 0, 1} end

  local anonTotal = tonumber(redis.call('GET', anonTotalKey) or '0')
  if anonTotal <= 0 then return {0, currentUserTotal, 0, 0} end
  local converted = math.min(anonTotal, conversionCap)
  if converted <= 0 then return {0, currentUserTotal, anonTotal, 0} end

  currentUserTotal = tonumber(redis.call('INCRBY', userTotalKey, converted))
  redis.call('DEL', anonTotalKey)
  redis.call('SET', markerKey, tostring(converted))
  if tonumber(ARGV[3]) and tonumber(ARGV[3]) > 0 then redis.call('EXPIRE', markerKey, ARGV[3]) end
  redis.call('SET', userMarkerKey, tostring(converted))
  local leaderboardVisible = not leaderboardHiddenKey or leaderboardHiddenKey == '' or redis.call('EXISTS', leaderboardHiddenKey) == 0
  if leaderboardAllTimeKey and leaderboardMember and leaderboardMember ~= '' and leaderboardVisible then
    redis.call('ZADD', leaderboardAllTimeKey, currentUserTotal, leaderboardMember)
  end
  return {converted, currentUserTotal, anonTotal, 0}
`;

async function readAnonConversionCheck({ store, namespace, anonId, userId }) {
  const anonTotalKey = createXpLedgerKeys({ namespace, anonymous: true }).total(anonId);
  const userKeys = createXpLedgerKeys({ namespace });
  const markerKey = userKeys.migration(anonId, userId);
  const userMarkerKey = userKeys.userMigration(userId);
  const values = typeof store.mget === "function"
    ? await store.mget([anonTotalKey, userMarkerKey, markerKey])
    : await Promise.all([store.get(anonTotalKey), store.get(userMarkerKey), store.get(markerKey)]);
  return {
    anonTotal: Math.max(0, Math.floor(Number(values?.[0]) || 0)),
    alreadyConverted: values?.[1] != null || values?.[2] != null,
  };
}

export async function migrateAnonXpToUser({ store, namespace, anonId, userId, conversionCap, leaderboardAllTimeKey = null, leaderboardHiddenKey = null, beginSql, onlyIfPending = false }) {
  if (!anonId || !userId || anonId === userId) {
    return { converted: 0, userTotal: null, anonTotal: 0, alreadyConverted: false };
  }
  const normalizedCap = Math.max(0, Number(conversionCap) || 0);
  if (onlyIfPending) {
    const check = await readAnonConversionCheck({ store, namespace, anonId, userId });
    if (check.alreadyConverted || check.anonTotal <= 0 || normalizedCap <= 0) {
      return {
        converted: 0,
        userTotal: null,
        anonTotal: check.alreadyConverted ? 0 : check.anonTotal,
        alreadyConverted: check.alreadyConverted,
      };
    }
  }
  const { guardedRedisEval } = await import("./store-upstash.mjs");
  const result = await guardedRedisEval({ store, userIds: [anonId, userId], anonymousIds: [anonId], beginSql, script: ANON_CONVERSION_SCRIPT, keys: [
      createXpLedgerKeys({namespace, anonymous:true}).total(anonId),
      createXpLedgerKeys({namespace}).total(userId),
      createXpLedgerKeys({namespace}).migration(anonId, userId),
      createXpLedgerKeys({namespace}).userMigration(userId),
      ...(leaderboardAllTimeKey ? [leaderboardAllTimeKey] : []),
      ...(leaderboardAllTimeKey && leaderboardHiddenKey ? [leaderboardHiddenKey] : []),
    ], args: [String(normalizedCap), leaderboardAllTimeKey ? userId : "", isXpV3(namespace) ? "604800" : "0"] });
  return {
    converted: Math.max(0, Math.floor(Number(result?.[0]) || 0)),
    userTotal: Math.max(0, Math.floor(Number(result?.[1]) || 0)),
    anonTotal: Math.max(0, Math.floor(Number(result?.[2]) || 0)),
    alreadyConverted: Number(result?.[3]) === 1,
  };
}
