// #797: in-memory set of live tournament tables, filled by the tournament runtime when it materializes or restores a
// tournament table. Hot paths (hand settlement, rollover, inactivity) check it without a database round trip, so cash
// tables pay nothing and a server without the tournament migration is unaffected.
const tables = new Map();
// The settled-hand database step, installed by the tournament runtime (the persistence layer stays free of
// Netlify imports and gets it from here).
let handRecorder = null;

export function setTournamentHandRecorder(fn) {
  handRecorder = typeof fn === "function" ? fn : null;
}

export function tournamentHandRecorder() {
  return handRecorder;
}

export function registerTournamentTable(tableId, info) {
  if (typeof tableId === "string" && tableId) tables.set(tableId, { ...(tables.get(tableId) || {}), ...(info || {}) });
}

export function unregisterTournamentTable(tableId) {
  tables.delete(tableId);
}

export function isTournamentTable(tableId) {
  return tables.has(tableId);
}

export function tournamentTableInfo(tableId) {
  return tables.get(tableId) || null;
}

export function tournamentTableIds() {
  return [...tables.keys()];
}

export function resetTournamentRegistryForTests() {
  tables.clear();
  handRecorder = null;
}
