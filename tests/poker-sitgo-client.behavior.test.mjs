import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import vm from "node:vm";

// #797 client logic without a DOM: freshness by serverTime, headline states, places and request keys.
function load({ lang = "en", fetchImpl } = {}) {
  const sent = [];
  const window = {
    I18N: { t: (k) => "§" + k, getLang: () => lang },
    crypto: { getRandomValues: (a) => { for (let i = 0; i < a.length; i += 1) a[i] = i * 7; return a; } },
    SupabaseAuthBridge: { getAccessToken: async () => "jwt" },
  };
  const context = { window, document: { hidden: false, getElementById: () => null, addEventListener() {} }, fetch: async (url, init) => { sent.push(JSON.parse(init.body || "null")); return fetchImpl(init); }, setInterval: () => 0, clearInterval() {}, setTimeout, Date, Math, JSON, Promise, Uint8Array };
  vm.runInNewContext(fs.readFileSync(new URL("../js/poker-sitgo.js", import.meta.url), "utf8"), context);
  return { api: window.PokerSitGo, sent, context };
}
const iso = (ms) => new Date(ms).toISOString();
const reply = (status, body) => ({ ok: status < 300, status, json: async () => body, headers: { get: () => null } });

test("an older summary never replaces a newer one, whatever the source", () => {
  const { api } = load();
  const now = Date.now();
  assert.equal(api.applySummary({ enabled: true, serverTime: iso(now), next: null }, "http"), true);
  assert.equal(api.applySummary({ enabled: false, serverTime: iso(now - 5000), next: null }, "ws"), false);
  assert.equal(api.summary().enabled, true);
  api.applyLobbyFrame({ tables: [] }, iso(now)); // no `tournaments` = no change
  assert.equal(api.summary().enabled, true);
});

test("headline: registration not open, open, registered, paused, running", () => {
  const { api } = load();
  const now = Date.now();
  const next = { slotAt: iso(now + 300000), registrationOpensAt: iso(now + 60000), registrationOpen: false, paused: false, entryCh: 100, prizes: [] };
  assert.equal(api.headline({ enabled: true, serverTime: iso(now), next }).text, "§sitgoOpensIn");
  assert.equal(api.headline({ enabled: true, next: { ...next, registrationOpen: true } }).text, "§sitgoStartsIn");
  assert.equal(api.headline({ enabled: true, next, me: { registeredSlotAt: next.slotAt } }).registered, true);
  assert.equal(api.headline({ enabled: true, next: { ...next, paused: true } }).text, "§sitgoPaused");
  assert.equal(api.headline({ enabled: false, next: null, me: { activeTournament: { id: "t", tableId: "x" } } }).live, true);
});

test("active Silver does not replace the next Gold countdown", () => {
  const { api } = load();
  const me = { activeTournament: { kind: "SPECIAL", entryCh: 500, tableId: "silver" } };
  const next = { kind: "SPECIAL", entryCh: 1000, slotAt: iso(Date.now() + 120000), registrationOpen: true };
  assert.equal(api.headline({ enabled: true, me, next }).text, "§sitgoStartsIn");
  assert.equal(api.headline({ enabled: true, me, next: null }).live, true);
});

test("places read naturally in English and Polish; countdown is mm:ss", () => {
  assert.deepEqual(["1", "2", "3", "4", "11", "22"].map((p) => load().api.placeText(Number(p))), ["1st", "2nd", "3rd", "4th", "11th", "22nd"]);
  assert.equal(load().api.placeText(2, 2), "2–3");
  assert.equal(load({ lang: "pl" }).api.placeText(2), "2.");
  assert.match(load().api.countdown(iso(Date.now() + 61000)), /^01:0[01]$/);
});

test("register sends the chosen start with a fresh key and retries a 503 once with the same key", async () => {
  let calls = 0;
  const now = Date.now();
  const { api, sent } = load({ fetchImpl: async (init) => {
    if (init.method === "GET") return reply(200, { enabled: true, serverTime: iso(Date.now()), next: null });
    calls += 1;
    return calls === 1 ? reply(503, { error: "tournament_busy" }) : reply(200, { ok: true });
  } });
  api.applySummary({ enabled: true, serverTime: iso(now), next: { slotAt: iso(now + 120000), registrationOpen: true } }, "http");
  await api.register();
  const posts = sent.filter(Boolean);
  assert.equal(posts.length, 2);
  assert.equal(posts[0].slotAt, iso(now + 120000));
  assert.match(posts[0].requestKey, /^[A-Za-z0-9_-]{8,128}$/);
  assert.equal(posts[1].requestKey, posts[0].requestKey);
  await api.register();
  const later = sent.filter(Boolean);
  assert.equal(later.length, 2, "no next start after refresh: nothing is sent");
});

test("only fresh tournament announcements request a dealer cue once", () => {
  const { api } = load();
  for (const [kind, cue] of Object.entries({
    blinds_up: "dealerBlindsUp", bubble: "dealerBubble", heads_up: "dealerHeadsUp", finished: "dealerWinner"
  })) {
    const event = { tournamentId: "t1", eventId: kind, kind, blinds: { sb: 10, bb: 20 } };
    assert.equal(api.applyTableEvent(event), cue);
    assert.equal(api.applyTableEvent(event), undefined);
  }
});

test("the final countdown belongs only to a confirmed registration for the current unpaused slot", () => {
  const { api } = load();
  const slotAt = iso(Date.now() + 9700);
  const next = { slotAt };
  const me = { entryId: "e", registeredSlotAt: slotAt };
  const s = { enabled: true, me, next };
  assert.equal(api.finalSeconds(s), 10);
  assert.equal(api.finalSeconds({ ...s, me: null }), null);
  assert.equal(api.finalSeconds({ ...s, next: { ...next, paused: true } }), null);
  assert.equal(api.finalSeconds({ ...s, me: { ...me, registeredSlotAt: iso(Date.now() - 600000) } }), null);
  assert.equal(api.finalSeconds({ ...s, me: { ...me, activeTournament: {} } }), null);
  api.noteServerTime(iso(Date.parse(slotAt) + 2000), 0, true);
  assert.equal(api.finalSeconds(s), null);
});

test("register requires an open, unexpired server offer even when the opening clock elapsed", async () => {
  const { api, sent } = load();
  const now = Date.now();
  const offer = { registrationOpen: true, slotAt: iso(now + 60000), registrationOpensAt: iso(now - 1000) };
  for (const change of [{ registrationOpen: false }, { paused: true }, { remaining: 0 }, { slotAt: iso(now - 1) }]) {
    api.applySummary({ enabled: true, serverTime: iso(now), next: { ...offer, ...change } }, "http");
    await api.register();
  }
  assert.equal(sent.length, 0);
});

test("lobby result history keeps the last settled result for the server's 24-hour window", () => {
  const { api } = load();
  const lastResult = { tournamentId: "past", settled: true, prizeCh: 210, finishedAt: iso(Date.now() - 12 * 3600000) };
  assert.equal(api.recentResult({ lastResult }), lastResult);
  assert.equal(api.recentResult({ lastResult: { ...lastResult, finishedAt: iso(Date.now() - 25 * 3600000) } }), null);
});

test("identity reset discards the ceremony and dialog even when the new viewer watches the same tournament", () => {
  const { api, context } = load();
  const nodes = new Map();
  let present;
  context.setTimeout = (fn, delay) => { if (delay === 2900) present = fn; };
  context.window.requestAnimationFrame = () => {};
  Object.assign(context.document, {
    getElementById: id => nodes.get(id),
    querySelector: () => null,
    removeEventListener() {},
    createElement: () => ({
      appendChild() {}, insertBefore() {}, setAttribute() {}, addEventListener() {},
      showModal() {}, close() {}, remove() { nodes.delete(this.id); }
    }),
    body: {
      appendChild(node) { nodes.set(node.id, node); node.parentNode = this; },
      removeChild(node) { node.remove(); }
    }
  });
  const running = { tournamentId: "same", state: "RUNNING" };
  const finished = { ...running, state: "FINISHED", myPlace: 1, myPrizeCh: 390, entryCh: 100,
    standings: [{ seatNo: 1, place: 1, prizeCh: 390 }] };
  api.applyTableView(running, { userId: "A" });
  api.applyTableView(finished, { userId: "A" });
  assert.ok(nodes.has("sitgoAwards"));
  api.clearSummary("B");
  assert.equal(api.isTournamentTable(), false);
  assert.equal(nodes.has("sitgoAwards"), false);
  api.applyTableView(running, { userId: "B" });
  present();
  assert.equal(nodes.has("pokerSitGoResult"), false);
  api.applyTableView(finished, { userId: "B", effects: false });
  assert.ok(nodes.has("pokerSitGoResult"));
  api.clearSummary(null);
  assert.equal(nodes.has("pokerSitGoResult"), false);
});

test("HTTP and WS select the simultaneous Cup by kind and withdraw its own entry", async () => {
  const slotAt = iso(Date.now() + 60000);
  const next = { kind: "SIT_AND_GO", slotAt, entryCh: 100 };
  const cup = { kind: "CUP_GOLD", slotAt, entryCh: 2500 };
  const me = { registeredSlotAt: null, entryId: null, registration: { kind: cup.kind, slotAt, entryId: "cup-seat" } };
  const summary = { enabled: true, serverTime: iso(Date.now()), next, events: [next, cup], me };
  for (const source of ["http", "ws"]) {
    const { api, sent } = load({ fetchImpl: async init => reply(200, init.method === "GET" ? summary : { ok: true }) });
    if (source === "ws") api.applyLobbyFrame({ tournaments: summary }, summary.serverTime);
    else await api.fetchSummary();
    assert.equal(api.nextOffer(api.summary()).kind, cup.kind);
    assert.equal(api.headline(api.summary()).registered, undefined);
    await api.unregister();
    assert.equal(sent.find(Boolean).entryId, "cup-seat");
    assert.equal(me.entryId, null, "normalization does not change the wire data");
  }
});
