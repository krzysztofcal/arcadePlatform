import { executeSql } from "./supabase-admin.mjs";

// A fixed allowlist prevents request data from selecting arbitrary flags or growing the cache.
export function createPhotoSwitch(sql = executeSql, now = Date.now) {
  let pending;
  let enabled = false;
  let expires = 0;
  return async function tablePhotosEnabled() {
    const start = now();
    if (start < expires) return enabled;
    if (!pending) {
      pending = (async () => {
        try {
          const rows = await sql("select enabled from private.feature_switches where name = 'poker_table_photos' limit 1", []);
          enabled = rows.length === 1 && rows[0].enabled === true;
        } catch {
          enabled = false;
        }
        expires = start + 30000;
      })().finally(() => { pending = undefined; });
    }
    await pending;
    return now() < expires && enabled;
  };
}

export const tablePhotosEnabled = createPhotoSwitch();
