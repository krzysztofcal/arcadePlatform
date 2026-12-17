import { accountActiveSql, accountDeletionEnabled, assertAccountActive, isAccountUuid, lockAccountLifecycle } from "../../../shared/account-deletion.mjs";
import { requireCurrentTerms } from "../../../shared/profile-terms.mjs";
import { beginSql, executeSql } from "./supabase-admin.mjs";
import { syncUserLeaderboardVisibility } from "./xp-leaderboard-visibility.mjs";
import { PUBLIC_AVATAR_VARIANTS, projectPublicAvatar } from "../../../shared/profile-avatar-projection.mjs";

const RESERVED_HANDLES = new Set(["admin", "admin-api", "about", "account", "api", "assets", "auth", "contact", "game", "games", "help", "leaderboard", "legal", "login", "logout", "me", "poker", "privacy", "profile", "register", "settings", "signup", "static", "support", "terms", "user", "users", "xp"]);
const SUPPORTER_BADGES = ["bronze", "silver", "gold"];
const OWNER_BADGES_SQL = ", private.play_support_owner_projection(user_id) as badge_preferences";
const HANDLE_RE = /^[a-z0-9][a-z0-9_-]{2,23}$/;

function profileError(code, status = 400) {
  const error = new Error(code);
  error.code = code;
  error.status = status;
  return error;
}

function normalizeProfileRow(row) {
  if (!row) return null;
  return {
    userId: row.user_id,
    handle: row.handle,
    displayName: row.display_name,
    avatarKey: row.avatar_key || null,
    avatarVariant: row.avatar_variant,
    avatarRevision: Number(row.avatar_revision || 1),
    profileRevision: Number.isSafeInteger(Number(row.profile_revision)) && Number(row.profile_revision) >= 1 ? Number(row.profile_revision) : null,
    googlePhotoSuppressed: row.google_photo_suppressed === true,
    leaderboardVisible: row.leaderboard_visible !== false,
    publicProfileBlocked: row.public_profile_blocked === true,
    supporterBadge: row.supporter_badge,
    badgePreferences: row.badge_preferences,
  };
}

const STORAGE_ORIGIN_RE = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i;
const PHOTO_KEY_RE = /^[0-9a-f-]{36}\.webp$/;

// Phase D: a consented Google photo (publishedPhotoKey, set by attachPublishedPhotos) is shown on WWW; everything
// else keeps the Arcade catalog avatar. The shared projection, used by the WS server, is unchanged.
function profileAvatar(profile) {
  const base = String(process.env.SUPABASE_URL || process.env.SUPABASE_URL_V2 || "").replace(/\/$/, "");
  const key = profile.avatarKey;
  if (profile.publishedPhotoKey===key && PHOTO_KEY_RE.test(key||'') && STORAGE_ORIGIN_RE.test(base)
    && typeof profile.publishedPhotoUrl==='string'
    && profile.publishedPhotoUrl.startsWith(`${base}/storage/v1/object/sign/profile-avatar-uploads/pending/${key.slice(0,-5)}?token=`)) {
    return {type:'uploaded',variant:profile.avatarVariant,url:profile.publishedPhotoUrl};
  }
  return projectPublicAvatar({
    avatarKey: profile.avatarKey,
    avatarVariant: profile.avatarVariant,
    storageBaseUrl: process.env.SUPABASE_URL || process.env.SUPABASE_URL_V2 || ""
  });
}

function publicProfile(profile, stats = null) {
  if (profile.publicProfileBlocked === true) return null;
  const result = {
    handle: profile.handle,
    displayName: profile.displayName,
    avatar: profileAvatar(profile),
  };
  if (SUPPORTER_BADGES.includes(profile.supporterBadge)) result.supporterBadge = profile.supporterBadge;
  if (stats) {
    result.xp = Math.max(0, Math.floor(Number(stats.xp) || 0));
    result.level = Math.max(1, Math.floor(Number(stats.level) || 1));
  }
  return result;
}

function ownerProfile(profile) {
  const badges = profile.badgePreferences;
  const celebration = badges?.celebration;
  return {
    ...publicProfile({ ...profile, publicProfileBlocked: false, supporterBadge: undefined }),
    ...(badges && {
      ownedSupporterBadges: badges.owned,
      supporterBadge: badges.selected,
      supporterBadgeVisible: badges.visible,
      ...(celebration && SUPPORTER_BADGES.includes(celebration.tier) && typeof celebration.event === "string" && celebration.event
        ? { supporterCelebration: { tier: celebration.tier, event: celebration.event } }
        : {}),
    }),
    ...(SUPPORTER_BADGES.includes(profile.claimedSupporterCelebrationTier)
      ? { tier: profile.claimedSupporterCelebrationTier }
      : {}),
    avatarRevision: profile.avatarRevision || 1,
    // #1312: monotonic revision of the whole owner profile (additive; null only before the migration).
    ...(profile.profileRevision ? { profileRevision: profile.profileRevision } : {}),
    avatarVariant: profile.avatarVariant,
    leaderboardVisible: profile.leaderboardVisible !== false,
  };
}

// #1312: badge and celebration state is stored outside user_profiles, so its writers bump the revision here.
// Reads tolerate a database without the column (they read it through to_jsonb), so the deploy order does not matter.
async function bumpProfileRevision(tx, userId) {
  const [column] = await tx.unsafe(
    "select 1 as present from pg_attribute where attrelid = 'public.user_profiles'::regclass and attname = 'profile_revision' and not attisdropped;");
  if (!column) return;
  await tx.unsafe("update public.user_profiles set profile_revision = profile_revision + 1 where user_id = $1;", [userId]);
}

async function readProfile(userId, runSql = executeSql, { activeOnly = false, includeBadges = false } = {}) {
  const rows = await runSql(
    `select user_id::text, handle, display_name, avatar_key, avatar_variant, avatar_revision, (to_jsonb(user_profiles)->>'profile_revision')::bigint as profile_revision, google_photo_suppressed, leaderboard_visible${includeBadges ? OWNER_BADGES_SQL : ""}
     from public.user_profiles where user_id = $1${activeOnly ? ` and ${accountActiveSql('$1')}` : ""} limit 1;`,
    [userId],
  );
  return normalizeProfileRow(rows?.[0]);
}

// Badge columns are optional: a missing or failing projection never blocks the owner profile.
async function ensureUserProfile(userId, deps = {}) {
  if (!deps.includeBadges || deps.profileTx) return ensureProfileRow(userId, deps);
  try {
    return await ensureProfileRow(userId, deps);
  } catch (error) {
    if (error?.status) throw error;
    return ensureProfileRow(userId, { ...deps, includeBadges: false });
  }
}

async function ensureProfileRow(userId, deps = {}) {
  if (typeof userId !== "string" || !userId.trim()) throw profileError("unauthorized", 401);
  const lifecycle = accountDeletionEnabled(deps.env || process.env);
  // Unlocked fast path for an existing profile (ensure_user_profile returns existing rows unchanged). With Account
  // Deletion on it requires an existing, non-deleting account, so profile-me GET (allowDeleting JWT) still reaches the
  // locked path below for a deleting account and gets account_not_active.
  if (!deps.profileTx && (!lifecycle || isAccountUuid(userId))) {
    const existing = await readProfile(userId, deps.executeSql || executeSql, { activeOnly: lifecycle, includeBadges: deps.includeBadges });
    if (existing) return existing;
  }
  if (lifecycle && !deps.profileTx) {
    return (deps.beginSql || beginSql)(async (tx) => {
      await assertAccountActive(tx, userId);
      return ensureProfileRow(userId, { ...deps, profileTx: tx, executeSql: (q,p) => tx.unsafe(q,p) });
    });
  }
  const runSql = deps.executeSql || executeSql;
  const rows = await runSql(
    `select user_id::text, handle, display_name, avatar_key, avatar_variant,
            avatar_revision, (to_jsonb(p)->>'profile_revision')::bigint as profile_revision, google_photo_suppressed, leaderboard_visible${deps.includeBadges ? OWNER_BADGES_SQL : ""}
     from public.ensure_user_profile($1::uuid) p;`,
    [userId],
  );
  const profile = normalizeProfileRow(rows?.[0]);
  if (!profile) throw profileError("profile_generation_exhausted", 503);
  return profile;
}

async function findPublicProfile(handle, runSql = executeSql) {
  const normalized = typeof handle === "string" ? handle.trim().toLowerCase() : "";
  if (!HANDLE_RE.test(normalized) || RESERVED_HANDLES.has(normalized)) return null;
  const query = (badgeColumn = "") =>
    `select user_id::text, handle, display_name, avatar_key, avatar_variant, avatar_revision, (to_jsonb(user_profiles)->>'profile_revision')::bigint as profile_revision, google_photo_suppressed, leaderboard_visible, public_profile_blocked${badgeColumn}
     from public.user_profiles where lower(handle) = $1 and public_profile_blocked = false limit 1;`;
  try {
    const rows = await runSql(query(", private.play_support_public_badge(user_id) as supporter_badge"), [normalized]);
    return normalizeProfileRow(rows?.[0]);
  } catch {
    // Degrade to the original public profile if badge projection is unavailable.
    const rows = await runSql(query(), [normalized]);
    return normalizeProfileRow(rows?.[0]);
  }
}

function validBadgePatch(payload) {
  const hasClaim = Object.hasOwn(payload, "claimSupporterCelebration");
  return (!Object.hasOwn(payload, "supporterBadge") || payload.supporterBadge === null ||
    SUPPORTER_BADGES.includes(payload.supporterBadge)) &&
    (!Object.hasOwn(payload, "supporterBadgeVisible") || typeof payload.supporterBadgeVisible === "boolean") &&
    (!hasClaim || (Object.keys(payload).length === 1 && typeof payload.claimSupporterCelebration === "string" && payload.claimSupporterCelebration.trim().length > 0 && payload.claimSupporterCelebration.length <= 128));
}

async function updateUserProfile(userId, payload = {}, deps = {}) {
  const allowed = new Set(['avatarVariant','expectedRevision','leaderboardVisible','supporterBadge','supporterBadgeVisible','claimSupporterCelebration']);
  if(Object.keys(payload).some(key=>!allowed.has(key))) throw profileError('profile_field_read_only');
  const choose = Object.hasOwn(payload,'avatarVariant');
  const visible = Object.hasOwn(payload,'leaderboardVisible');
  if(choose && (!PUBLIC_AVATAR_VARIANTS.includes(payload.avatarVariant) || !Number.isSafeInteger(payload.expectedRevision) || payload.expectedRevision<1)) throw profileError('invalid_avatar_choice');
  if(visible && typeof payload.leaderboardVisible!=='boolean')throw profileError('invalid_leaderboard_visibility');
  if (!validBadgePatch(payload)) throw profileError("invalid_request");
  const claimCelebration = Object.hasOwn(payload, "claimSupporterCelebration");
  const selectBadge = Object.hasOwn(payload, "supporterBadge");
  const writeBadge = selectBadge || Object.hasOwn(payload, "supporterBadgeVisible");
  const lifecycle = accountDeletionEnabled(deps.env || process.env);
  const legacyHide = visible && !payload.leaderboardVisible && !lifecycle;
  const checkBeforeHide = legacyHide && selectBadge && payload.supporterBadge !== null;
  const existing = await ensureUserProfile(userId, { ...deps, includeBadges: checkBeforeHide });
  if (checkBeforeHide && !existing.badgePreferences?.owned.includes(payload.supporterBadge)) {
    throw profileError("invalid_request");
  }
  const syncVisibility = deps.syncLeaderboardVisibility || syncUserLeaderboardVisibility;
  if(legacyHide)await syncVisibility(userId,false,deps);
  const profile = await (deps.beginSql || beginSql)(async tx=>{
    if (claimCelebration) {
      if (lifecycle) await assertAccountActive(tx, userId);
      else await lockAccountLifecycle(tx, [userId]);
      const [claimed] = await tx.unsafe(
        "select private.play_support_claim_celebration($1, $2) as tier;",
        [userId, payload.claimSupporterCelebration.trim()],
      );
      if (!SUPPORTER_BADGES.includes(claimed?.tier)) throw profileError("celebration_not_claimable", 409);
      await bumpProfileRevision(tx, userId);
      const current = await readProfile(userId, (query, params) => tx.unsafe(query, params), { includeBadges: true });
      if (!current) throw profileError("profile_not_found", 404);
      current.claimedSupporterCelebrationTier = claimed.tier;
      return current;
    }
    if (writeBadge) {
      const [result] = await tx.unsafe(
        "select private.play_support_set_preference($1, $2, $3, $4) as outcome;",
        [userId, selectBadge, payload.supporterBadge ? `supporter_${payload.supporterBadge}` : null,
          payload.supporterBadgeVisible ?? null],
      );
      if (result?.outcome === "invalid_badge") throw profileError("invalid_request");
      if (result?.outcome === "inactive") throw profileError("account_not_active", 401);
      if (result?.outcome !== "ok") throw profileError("profile_badge_write_failed", 500);
      // Badge preferences live outside user_profiles: bump the profile revision explicitly (#1312).
      await bumpProfileRevision(tx, userId);
      if (!choose && !visible) {
        const current = await readProfile(userId, (query, params) => tx.unsafe(query, params), { includeBadges: true });
        if (!current) throw profileError("profile_not_found", 404);
        return current;
      }
    } else if (lifecycle) {
      await assertAccountActive(tx, userId);
    } else {
      await lockAccountLifecycle(tx, [userId]);
    }
    const policy=choose ? await requireCurrentTerms(tx,{kind:'account',id:userId}) : null;
    if(choose && !policy.variantsEnabled && PUBLIC_AVATAR_VARIANTS.indexOf(payload.avatarVariant)>=6)throw profileError('avatar_variants_not_active',409);
    const [row]=await tx.unsafe(`select user_id::text,handle,display_name,avatar_key,avatar_variant,avatar_revision,(to_jsonb(user_profiles)->>'profile_revision')::bigint as profile_revision,google_photo_suppressed,leaderboard_visible from public.user_profiles where user_id=$1 for update;`,[userId]);
    const current=normalizeProfileRow(row);
    if(!current)throw profileError('profile_not_found',404);
    const same=choose&&current.avatarVariant===payload.avatarVariant&&!current.avatarKey&&current.googlePhotoSuppressed;
    if(choose&&!same&&current.avatarRevision!==payload.expectedRevision)throw profileError('stale_avatar_revision',409);
    if(choose&&current.avatarKey)await tx.unsafe(`insert into private.account_avatar_objects(user_id,output_path) values($1,$2) on conflict(user_id,output_path) do nothing;`,[userId,current.avatarKey]);
    // Selection only: Google consent/imported_avatar_key remain until explicit withdrawal or Account Deletion.
    const [updated]=await tx.unsafe(`update public.user_profiles set avatar_variant=$2,
      avatar_key=case when $3 then null else avatar_key end,
      google_photo_suppressed=case when $3 then true else google_photo_suppressed end,
      avatar_revision=avatar_revision+case when $3 and not $4 then 1 else 0 end,
      leaderboard_visible=$5 where user_id=$1
      returning user_id::text,handle,display_name,avatar_key,avatar_variant,avatar_revision,(to_jsonb(user_profiles)->>'profile_revision')::bigint as profile_revision,google_photo_suppressed,leaderboard_visible${writeBadge ? OWNER_BADGES_SQL : ""};`,
      [userId,choose?payload.avatarVariant:current.avatarVariant,choose,same,visible?payload.leaderboardVisible:current.leaderboardVisible]);
    return normalizeProfileRow(updated);
  });
  if(visible && (profile.leaderboardVisible || lifecycle))await syncVisibility(userId,profile.leaderboardVisible,deps);
  return profile;
}

async function updateUserAvatarKey(userId, avatarKey, deps = {}) {
  await ensureUserProfile(userId, deps);
  if (avatarKey !== null && !/^[0-9a-f-]{36}\.webp$/i.test(String(avatarKey || ""))) throw profileError("invalid_avatar_key");
  const env = deps.env || process.env;
  const tracking = env.ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED === "1" || accountDeletionEnabled(env);
  const runTransaction = deps.beginSql || beginSql;
  return runTransaction(async (tx) => {
    if (tracking) await assertAccountActive(tx, userId);
    const currentRows = await tx.unsafe(
      `select user_id::text, handle, display_name, avatar_key, avatar_variant, avatar_revision, (to_jsonb(user_profiles)->>'profile_revision')::bigint as profile_revision, google_photo_suppressed, leaderboard_visible
       from public.user_profiles where user_id = $1 for update;`,
      [userId],
    );
    const current = normalizeProfileRow(currentRows?.[0]);
    if (!current) throw profileError("profile_not_found", 404);
    if (tracking) {
      for (const key of new Set([current.avatarKey, avatarKey].filter(Boolean))) {
        await tx.unsafe(`insert into private.account_avatar_objects(user_id, output_path) values($1,$2)
on conflict (user_id,output_path) do nothing;`, [userId,key]);
      }
    }
    const updatedRows = await tx.unsafe(
      `update public.user_profiles set avatar_key = $1 where user_id = $2
       returning user_id::text, handle, display_name, avatar_key, avatar_variant, avatar_revision, (to_jsonb(user_profiles)->>'profile_revision')::bigint as profile_revision, google_photo_suppressed, leaderboard_visible;`,
      [avatarKey, userId],
    );
    return { profile: normalizeProfileRow(updatedRows?.[0]), previousAvatarKey: current.avatarKey };
  });
}

export {
  ensureUserProfile,
  findPublicProfile,
  ownerProfile,
  profileError,
  publicProfile,
  updateUserAvatarKey,
  updateUserProfile,
  validBadgePatch,
};
