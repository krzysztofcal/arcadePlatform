import fs from "node:fs/promises";
import postgres from "postgres";
import { writeJsonFileAtomic } from "../persistence/persisted-state-file-io.mjs";

const clientsByDbUrl = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readFileStoreDoc(filePath) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw || "{}");
    } catch (error) {
      if (attempt >= 4) {
        throw error;
      }
      await sleep(20);
    }
  }
  return {};
}

async function beginSqlFileStore(fn, { env = process.env } = {}) {
  const filePath = typeof env?.WS_PERSISTED_STATE_FILE === "string" ? env.WS_PERSISTED_STATE_FILE.trim() : "";
  if (!filePath) {
    throw new Error("Persisted state file not configured (WS_PERSISTED_STATE_FILE missing)");
  }
  const doc = await readFileStoreDoc(filePath);
  const tables = doc && typeof doc === "object" && doc.tables && typeof doc.tables === "object" ? doc.tables : {};
  const accounts = Array.isArray(doc?.accounts) ? doc.accounts : [];
  let dirty = false;

  const tx = {
    unsafe: async (query, params = []) => {
      const sql = String(query).toLowerCase();
      if (sql.includes("from private.profile_terms_policy")) return doc.profileTermsPolicy ? [{ ...doc.profileTermsPolicy }] : [];
      if (sql.includes("from private.profile_terms_receipts")) return (doc.profileTermsReceipts || []).filter(receipt => (
        receipt.subject_kind === params[0] && receipt.subject_id === params[1] && receipt.terms_version === params[2]
        && (receipt.expires_at == null || Date.parse(receipt.expires_at) > Date.now())
      )).map(receipt => ({ ...receipt }));
      if (sql.includes("ws_restart_preflight_money")) {
        return Object.entries(tables)
          .filter(([, candidate]) => String(candidate?.tableRow?.status || "OPEN").toUpperCase() === "OPEN")
          .map(([candidateTableId, candidate]) => {
            const state = candidate?.stateRow?.state;
            const escrow = accounts.find((account) => account.account_type === "ESCROW" && account.system_key === `POKER_TABLE:${candidateTableId}`);
            return {
              table_id: candidateTableId,
              has_state: Boolean(candidate?.stateRow),
              stacks: state?.stacks ?? null,
              pot: state?.pot ?? null,
              pot_total: state?.potTotal ?? null,
              escrow_status: escrow ? (escrow.status || "active") : null,
              escrow_balance: escrow ? escrow.balance : null
            };
          });
      }
      if (sql.includes("ws_restart_preflight_requests")) {
        return [{ unresolved: (Array.isArray(doc?.pokerRequests) ? doc.pokerRequests : []).filter((row) => row?.result_json == null).length }];
      }
      if (sql.includes("ws_restart_preflight")) {
        return Object.entries(tables)
          .filter(([candidateTableId, candidate]) => candidate?.stateRow && (params[0].includes(candidateTableId)
            || (String(candidate?.tableRow?.status || "OPEN").toUpperCase() === "OPEN" && params[1].includes(candidate.stateRow.state?.phase))))
          .map(([candidateTableId, candidate]) => ({
            table_id: candidateTableId,
            version: candidate.stateRow.version,
            phase: candidate.stateRow.state?.phase ?? null,
            status: String(candidate?.tableRow?.status || "OPEN").toUpperCase()
          }));
      }
      if (sql.includes("to_regclass")) return [{ available: Array.isArray(doc?.pokerTierPolicies) && Boolean(doc?.pokerAccessPolicy) }];
      if (sql.includes("from public.poker_bot_tier_policy")) return doc.pokerTierPolicies || [];
      if (sql.includes("from public.poker_access_policy")) return doc.pokerAccessPolicy ? [doc.pokerAccessPolicy] : [];
      if (sql.includes("system_key = any")) return accounts.filter((account) => (
        account.account_type === "SYSTEM" && account.status === "active" && params[0].includes(account.system_key)
      ));
      const tableId = params?.[0];
      const table = tables?.[tableId] || null;

      if (sql.includes("from public.chips_accounts") && sql.includes("account_type = 'user'")) {
        const userIds = Array.isArray(params?.[0]) ? params[0] : [params?.[0]];
        return accounts.filter((candidate) => (
          userIds.includes(candidate?.user_id)
          && String(candidate?.account_type || "USER").toUpperCase() === "USER"
        )).map((account) => ({ ...account }));
      }

      if (sql.includes("from public.poker_seats s") && sql.includes("order by s.last_seen_at")) {
        const cutoffMs = Date.parse(String(params?.[0] || ""));
        const limit = Number(params?.[1]) || 25;
        return Object.entries(tables)
          .filter(([, candidate]) => String(candidate?.tableRow?.status || "OPEN").toUpperCase() === "OPEN")
          .filter(([, candidate]) => candidate?.tableRow?.lifecycle_kind !== "TOURNAMENT")
          .flatMap(([candidateTableId, candidate]) => (candidate?.seatRows || [])
            .filter((seat) => (
              String(seat?.status || "ACTIVE").toUpperCase() === "ACTIVE"
              && seat?.is_bot !== true
              && Number.isFinite(Date.parse(String(seat?.last_seen_at || "")))
              && Date.parse(String(seat.last_seen_at)) < cutoffMs
            ))
            .map((seat) => ({ table_id: candidateTableId, user_id: seat.user_id, last_seen_at: seat.last_seen_at })))
          .sort((left, right) => Date.parse(left.last_seen_at) - Date.parse(right.last_seen_at))
          .slice(0, limit);
      }

      if (sql.includes("from public.poker_tables t") && sql.includes("cursor_wrapped")) {
        const cursorTableId = typeof params?.[0] === "string" ? params[0] : "";
        const limit = Number(params?.[1]) || 10;
        const openTableIds = Object.entries(tables)
          .filter(([, candidate]) => String(candidate?.tableRow?.status || "OPEN").toUpperCase() === "OPEN")
          .filter(([, candidate]) => candidate?.tableRow?.lifecycle_kind !== "TOURNAMENT")
          .map(([candidateTableId]) => candidateTableId)
          .sort();
        const afterCursor = cursorTableId
          ? [...openTableIds.filter((id) => id > cursorTableId), ...openTableIds.filter((id) => id <= cursorTableId)]
          : openTableIds;
        return afterCursor.slice(0, limit).map((id) => ({
          id,
          cursor_wrapped: Boolean(cursorTableId && id <= cursorTableId)
        }));
      }

      if (sql.includes("from public.poker_tables")) {
        if (!table?.tableRow) return [];
        const row = table.tableRow;
        return [{
          id: row.id || tableId,
          status: row.status || "OPEN",
          max_players: row.max_players || row.maxPlayers || 6,
          stakes: row.stakes ?? '{"sb":1,"bb":2}',
          buy_in: row.buy_in ?? row.buyIn ?? null,
          created_at: row.created_at ?? null,
          updated_at: row.updated_at ?? null,
          last_activity_at: row.last_activity_at ?? null,
          lifecycle_kind: row.lifecycle_kind ?? "STANDARD",
          managed_profile_key: row.managed_profile_key ?? null,
          rotation_due_at: row.rotation_due_at ?? null,
          is_slow_only: row.is_slow_only === true
        }];
      }

      if (sql.includes("from public.poker_seats") && sql.includes("order by seat_no asc;")) {
        const rows = (table?.seatRows || []).slice().sort((a, b) => Number(a.seat_no) - Number(b.seat_no));
        if (sql.includes("status = 'active'")) {
          return rows
            .filter((r) => String(r?.status || "ACTIVE").toUpperCase() === "ACTIVE")
            .map((r) => ({ seat_no: r.seat_no }));
        }
        return rows.map((r) => ({
          user_id: r.user_id,
          seat_no: r.seat_no,
          status: r.status || "ACTIVE",
          is_bot: !!r.is_bot,
          bot_profile: r.bot_profile ?? null,
          leave_after_hand: !!r.leave_after_hand,
          stack: r.stack ?? 0,
          last_seen_at: r.last_seen_at ?? null
        }));
      }

      if (sql.includes("from public.poker_seats") && sql.includes("user_id = $2") && sql.includes("limit 1")) {
        const userId = params?.[1];
        const requiresActive = sql.includes("status = 'active'");
        const row = (table?.seatRows || []).find((r) => {
          if (r?.user_id !== userId) return false;
          if (!requiresActive) return true;
          return String(r?.status || "ACTIVE").toUpperCase() === "ACTIVE";
        });
        return row ? [{ seat_no: row.seat_no, stack: row.stack }] : [];
      }

      if (sql.includes("insert into public.poker_seats")) {
        if (String(env?.WS_TEST_JOIN_INSERT_FAIL_MODE || "").trim().toLowerCase() === "generic") {
          const err = new Error("join_insert_generic_failure");
          err.code = "58000";
          throw err;
        }
        const userId = params?.[1];
        const seatNo = Number(params?.[2]);
        if (!table) throw Object.assign(new Error("table_not_found"), { code: "table_not_found" });
        const seatRows = Array.isArray(table.seatRows) ? table.seatRows : [];
        if (seatRows.some((r) => Number(r?.seat_no) === seatNo)) {
          throw Object.assign(new Error("seat_taken"), { code: "seat_taken" });
        }
        const isBot = sql.includes("is_bot");
        seatRows.push({
          user_id: userId,
          seat_no: seatNo,
          status: "ACTIVE",
          is_bot: isBot,
          bot_profile: isBot ? params?.[3] ?? "TRIVIAL" : null,
          leave_after_hand: false,
          stack: isBot ? Number(params?.[4]) || 0 : 0
        });
        table.seatRows = seatRows;
        dirty = true;
        return [{ seat_no: seatNo }];
      }

      if (sql.includes("select version, state from public.poker_state")) {
        if (!table?.stateRow) return [];
        return [{ version: table.stateRow.version, state: table.stateRow.state }];
      }

      if (sql.includes("update public.poker_state") && sql.includes("state")) {
        if (!table?.stateRow) throw Object.assign(new Error("state_missing"), { code: "state_missing" });
        const currentVersion = Number(table.stateRow.version);
        const expectsVersionMatch = sql.includes("where table_id = $1 and version = $2");
        const expectedVersion = expectsVersionMatch ? Number(params?.[1]) : null;
        if (expectsVersionMatch && (!Number.isInteger(expectedVersion) || currentVersion !== expectedVersion)) {
          return [];
        }
        table.stateRow.state = expectsVersionMatch ? params?.[2] : params?.[1];
        if (sql.includes("version = version + 1")) {
          table.stateRow.version = Number.isInteger(currentVersion) ? currentVersion + 1 : 1;
        }
        dirty = true;
        return [{ version: table.stateRow.version }];
      }


      if (sql.includes("update public.poker_seats set stack")) {
        const userId = params?.[1];
        const seatNo = Number(params?.[2]);
        const stack = Number(params?.[3]);
        const row = (table?.seatRows || []).find((r) => r?.user_id === userId && Number(r?.seat_no) === seatNo);
        if (row) {
          row.stack = stack;
          dirty = true;
        }
        return [];
      }

      if (sql.includes("delete from public.poker_seats")) {
        const userId = params?.[1];
        const seatNo = Number(params?.[2]);
        const seatRows = Array.isArray(table?.seatRows) ? table.seatRows : [];
        const nextSeatRows = seatRows.filter((row) => !(row?.user_id === userId && Number(row?.seat_no) === seatNo));
        if (table && nextSeatRows.length !== seatRows.length) {
          table.seatRows = nextSeatRows;
          dirty = true;
        }
        return [];
      }

      if (sql.includes("update public.poker_tables set last_activity_at")) {
        if (table) {
          table.lastActivityAt = new Date().toISOString();
          dirty = true;
        }
        return [];
      }

      if (sql.includes("update public.poker_seats set status = 'active'")) {
        const userId = params?.[1];
        const row = (table?.seatRows || []).find((r) => r?.user_id === userId);
        if (row && row.status !== "ACTIVE") {
          row.status = "ACTIVE";
          dirty = true;
        }
        return [];
      }

      return [];
    }
  };

  const result = await fn(tx);
  if (dirty) {
    await writeJsonFileAtomic(filePath, doc);
  }
  return result;
}


function resolveDbUrl(env) {
  const dbUrl = typeof env?.SUPABASE_DB_URL === "string" ? env.SUPABASE_DB_URL.trim() : "";
  if (!dbUrl) {
    throw new Error("Supabase DB connection not configured (SUPABASE_DB_URL missing)");
  }
  return dbUrl;
}

function resolveDbMax(env) {
  const parsed = Number(env?.SUPABASE_DB_MAX ?? env?.POKER_DB_MAX ?? 5);
  if (!Number.isFinite(parsed)) {
    return 5;
  }
  return Math.min(10, Math.max(2, Math.floor(parsed)));
}

function getClient(env) {
  const dbUrl = resolveDbUrl(env);
  if (clientsByDbUrl.has(dbUrl)) {
    return clientsByDbUrl.get(dbUrl);
  }

  const client = postgres(dbUrl, {
    max: resolveDbMax(env),
    idle_timeout: 30,
    connect_timeout: 10,
    prepare: false
  });

  clientsByDbUrl.set(dbUrl, client);
  return client;
}

export async function beginSqlWs(fn, { env = process.env } = {}) {
  const dbUrl = typeof env?.SUPABASE_DB_URL === "string" ? env.SUPABASE_DB_URL.trim() : "";
  if (!dbUrl && env?.WS_PERSISTED_STATE_FILE) {
    return beginSqlFileStore(fn, { env });
  }
  const client = getClient(env);
  return client.begin(fn);
}
