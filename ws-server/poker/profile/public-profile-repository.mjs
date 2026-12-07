import fs from "node:fs";
import { beginSqlWs } from "../bootstrap/persisted-bootstrap-db.mjs";
import { projectPublicPokerIdentity } from "../read-model/public-poker-identity.mjs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_PROFILE_CANDIDATES = 10;
const DEFAULT_PROJECTION_TIMEOUT_MS = 500;
export const PREVIEW_PLAY_SUPPORT_DSN_FILE = "/etc/arcadeplatform/ws-preview-play-support.dsn";
const MAX_DSN_BYTES = 1024;
const PREVIEW_DSN_PREFIX = "postgresql://arcade_ws_runtime.";

export function resolvePlaySupportWsDbUrl(env = process.env, { dsnFile = PREVIEW_PLAY_SUPPORT_DSN_FILE } = {}) {
  const fromEnv = typeof env?.PLAY_SUPPORT_WS_DB_URL === "string" ? env.PLAY_SUPPORT_WS_DB_URL.trim() : "";
  if (fromEnv) return fromEnv;
  if (env?.XP_REDIS_ENV !== "stage") return "";
  let fd;
  try {
    const flags = fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0) | (fs.constants.O_NONBLOCK || 0);
    fd = fs.openSync(dsnFile, flags);
    const meta = fs.fstatSync(fd);
    if (!meta.isFile() || meta.size > MAX_DSN_BYTES) return "";
    const buf = Buffer.allocUnsafe(MAX_DSN_BYTES + 1);
    let total = 0;
    for (;;) {
      const n = fs.readSync(fd, buf, total, MAX_DSN_BYTES + 1 - total, null);
      if (n === 0) break;
      total += n;
      if (total > MAX_DSN_BYTES) return "";
    }
    const raw = buf.subarray(0, total).toString("utf8").replace(/\r?\n$/, "");
    if (!raw || /[\r\n\s]/.test(raw) || !raw.startsWith(PREVIEW_DSN_PREFIX)) return "";
    return raw;
  } catch {
    return "";
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

function normalizeUserIds(userIds) {
  if (!Array.isArray(userIds)) {
    return [];
  }
  return [...new Set(userIds
    .map((userId) => typeof userId === "string" ? userId.trim() : "")
    .filter((userId) => UUID_RE.test(userId)))]
    .sort((left, right) => left.localeCompare(right))
    .slice(0, MAX_PROFILE_CANDIDATES);
}

async function awaitBoundedProjection(projectionQuery, remainingMs) {
  let timer = null;
  try {
    const rows = await Promise.race([
      projectionQuery,
      new Promise((resolve) => {
        timer = setTimeout(() => resolve([]), Math.max(1, remainingMs));
      })
    ]);
    return Array.isArray(rows) ? rows : [];
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
}

export function createPublicProfileRepository({
  env = process.env,
  playSupportDbUrl,
  dsnFile = PREVIEW_PLAY_SUPPORT_DSN_FILE,
  beginSql = beginSqlWs,
  projectionTimeoutMs = DEFAULT_PROJECTION_TIMEOUT_MS
} = {}) {
  const storageBaseUrl = env.SUPABASE_URL || env.SUPABASE_URL_V2 || "";
  const resolvedPlaySupportDbUrl = playSupportDbUrl === undefined
    ? resolvePlaySupportWsDbUrl(env, { dsnFile })
    : (typeof playSupportDbUrl === "string" ? playSupportDbUrl.trim() : "");
  const normalizedProjectionTimeoutMs = Number.isFinite(Number(projectionTimeoutMs)) && Number(projectionTimeoutMs) > 0
    ? Math.trunc(Number(projectionTimeoutMs))
    : DEFAULT_PROJECTION_TIMEOUT_MS;

  async function loadPublicProfiles(userIds) {
    const candidates = normalizeUserIds(userIds);
    if (candidates.length === 0 || !env.SUPABASE_DB_URL) {
      return {};
    }

    const startedAt = Date.now();
    const profilePromise = beginSql(async (tx) => tx.unsafe(
      `select user_id::text, handle, display_name, avatar_key, avatar_variant, public_profile_blocked
       from public.user_profiles
       where user_id = any($1::uuid[]) and public_profile_blocked = false;`,
      [candidates]
    ), { env });

    const projectionQuery = resolvedPlaySupportDbUrl
      ? Promise.resolve()
          .then(() => beginSql(
            (tx) => tx.unsafe(
              `select user_id::text, badge_sku
               from arcade_ws_api.play_support_public_projection($1::uuid[]);`,
              [candidates]
            ),
            { env: { ...env, SUPABASE_DB_URL: resolvedPlaySupportDbUrl } }
          ))
          .catch(() => [])
      : null;

    const rows = await profilePromise;
    const allowedIds = new Set(candidates);
    const validRows = [];
    for (const row of Array.isArray(rows) ? rows : []) {
      const userId = typeof row?.user_id === "string" ? row.user_id.trim() : "";
      if (!allowedIds.has(userId)) {
        continue;
      }
      validRows.push({ userId, row });
    }
    if (validRows.length === 0) {
      return {};
    }

    const badgeSkuByUserId = new Map();
    if (projectionQuery) {
      const remainingMs = normalizedProjectionTimeoutMs - (Date.now() - startedAt);
      const badgeRows = await awaitBoundedProjection(projectionQuery, remainingMs);
      for (const badgeRow of badgeRows) {
        const userId = typeof badgeRow?.user_id === "string" ? badgeRow.user_id.trim() : "";
        if (!allowedIds.has(userId) || badgeSkuByUserId.has(userId)) {
          continue;
        }
        if (typeof badgeRow?.badge_sku === "string") {
          badgeSkuByUserId.set(userId, badgeRow.badge_sku);
        }
      }
    }

    const profiles = {};
    for (const { userId, row } of validRows) {
      const rowWithBadge = badgeSkuByUserId.has(userId)
        ? { ...row, badge_sku: badgeSkuByUserId.get(userId) }
        : row;
      const projected = projectPublicPokerIdentity(rowWithBadge, { storageBaseUrl });
      if (projected) {
        profiles[userId] = projected;
      }
    }
    return profiles;
  }

  return { loadPublicProfiles };
}

export const __testOnly = { normalizeUserIds };
