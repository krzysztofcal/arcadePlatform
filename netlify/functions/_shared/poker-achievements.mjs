import { executeSql, klog } from "./supabase-admin.mjs";

// #803: the caller's achievements (GET) and "seen" marks (POST). Hand-based unlocks are written only by the WS
// server at settlement; bankroll milestones are detected here from the authoritative balance (owner-only).
export const CODE_RE = /^[a-z0-9_]{3,40}$/;
// Exclusive end of the #1635 window (whole of 2027-01-06 Europe/Warsaw).
export const CHRISTMAS_BOT_END_MS = Date.parse("2027-01-07T00:00:00+01:00");

async function enabled(run) {
  const rows = await run("select enabled from private.poker_achievement_settings where singleton = true");
  return rows?.[0]?.enabled === true;
}

function text(row, lang, field) {
  return lang === "pl" ? row[field + "_pl"] : row[field + "_en"];
}

export async function readAchievements(tx, userId, lang = "en", nowOrOptions = Date.now()) {
  const effectiveNowMs = typeof nowOrOptions === "number"
    ? nowOrOptions
    : (Number.isFinite(nowOrOptions?.nowMs) ? nowOrOptions.nowMs : Date.now());
  const run = (q, p) => tx.unsafe(q, p);
  if (!(await enabled(run))) return { enabled: false, items: [] };
  // Bankroll milestones: detected from the active USER balance at read time (unlock time = detection time).
  await run(
    `insert into public.poker_player_achievements(user_id, code, unlocked_at)
     select $1, c.code, statement_timestamp() from private.poker_achievement_catalog c
     where c.enabled and c.kind = 'bankroll'
       and c.threshold <= coalesce((select balance from public.chips_accounts
                                    where user_id = $1 and account_type = 'USER' and status = 'active' limit 1), 0)
     on conflict (user_id, code) do nothing`, [userId]);
  // One statement = one snapshot: a single stats row for the player, joined with the enabled catalog and unlocks.
  // The stats row is always present (also with an empty catalog); catalog-less rows are dropped from the items.
  const rows = await run(
    `select s.hands_played, s.wins,
            c.code, c.kind, c.threshold, c.hidden, c.icon, c.name_en, c.name_pl, c.desc_en, c.desc_pl,
            a.unlocked_at, a.seen_at
       from (select $1::uuid as user_id) u
       left join public.poker_player_stats s on s.user_id = u.user_id
       left join private.poker_achievement_catalog c on c.enabled
       left join public.poker_player_achievements a on a.code = c.code and a.user_id = u.user_id
      order by c.sort`, [userId]);
  const stats = rows[0] || {};
  const items = rows
    .filter((row) => row.code != null && !(row.kind === "christmas_bot" && row.unlocked_at == null && effectiveNowMs >= CHRISTMAS_BOT_END_MS))
    .map((row) => {
    const unlocked = row.unlocked_at != null;
    // Hidden achievements stay anonymous until earned: no code, name, condition or icon.
    if (row.hidden && !unlocked) return { hidden: true, unlocked: false };
    return {
      code: row.code, kind: row.kind, threshold: Number(row.threshold), hidden: row.hidden === true,
      icon: row.icon, name: text(row, lang, "name"), description: text(row, lang, "desc"),
      unlocked, unlockedAt: unlocked ? new Date(row.unlocked_at).toISOString() : null,
      isNew: unlocked && row.seen_at == null
    };
  });
  return {
    enabled: true,
    total: items.length,
    unlocked: items.filter((item) => item.unlocked).length,
    items,
    stats: { handsPlayed: Number(stats?.hands_played) || 0, handsWon: Number(stats?.wins) || 0 }
  };
}

export async function markSeen(tx, userId, codes) {
  await tx.unsafe(
    "update public.poker_player_achievements set seen_at = now() where user_id = $1 and code = any($2::text[]) and seen_at is null",
    [userId, codes]);
  return { ok: true };
}

// Public projection for profile-public: unlocked, public (not bankroll) achievements only; no table/hand refs.
export async function readPublicAchievements(userId, deps = {}) {
  const run = deps.executeSql || executeSql;
  try {
    if (!(await enabled(run))) return null;
    const rows = await run(
      `select c.code, c.icon, c.name_en, c.name_pl, a.unlocked_at
         from public.poker_player_achievements a
         join private.poker_achievement_catalog c on c.code = a.code
        where a.user_id = $1 and c.enabled and c.public and c.kind <> 'bankroll'
        order by c.sort`, [userId]);
    return (rows || []).map((row) => ({
      code: row.code, icon: row.icon, name: { en: row.name_en, pl: row.name_pl },
      unlockedAt: new Date(row.unlocked_at).toISOString()
    }));
  } catch (error) {
    klog("poker_achievements_public_failed", { code: error?.code || "error" });
    return null;
  }
}

