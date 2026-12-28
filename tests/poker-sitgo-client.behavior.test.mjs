import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import vm from "node:vm";

const tokenFor = (sub, version = 1) => "test." + Buffer.from(JSON.stringify({ sub, version })).toString("base64url") + ".test";

// #797 client logic without a DOM: freshness by serverTime, headline states, places and request keys.
function load({ lang = "en", fetchImpl } = {}) {
  const sent = [];
  const window = {
    I18N: { t: (k) => "§" + k, getLang: () => lang },
    crypto: { getRandomValues: (a) => { for (let i = 0; i < a.length; i += 1) a[i] = i * 7; return a; } },
    SupabaseAuthBridge: { getAccessToken: async () => tokenFor("A") },
  };
  const context = { window, atob, document: { hidden: false, getElementById: () => null, addEventListener() {} }, fetch: async (url, init) => { sent.push(JSON.parse(init.body || "null")); return fetchImpl(init); }, setInterval: () => 0, clearInterval() {}, setTimeout, Date, Math, JSON, Promise, Uint8Array };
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
  api.clearSummary("A");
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
    api.clearSummary("A");
    if (source === "ws") api.applyLobbyFrame({ tournaments: summary }, summary.serverTime);
    else await api.fetchSummary();
    assert.equal(api.nextOffer(api.summary()).kind, cup.kind);
    assert.equal(api.headline(api.summary()).registered, undefined);
    await api.unregister();
    assert.equal(sent.find(Boolean).entryId, "cup-seat");
    assert.equal(me.entryId, null, "normalization does not change the wire data");
  }
});

function pricedLobby(owner = "A", respond = () => reply(200, { ok: true }), registered = false) {
  const client = load({ fetchImpl: respond });
  const slotAt = iso(Date.now() + 60000);
  const next = { kind: "SPECIAL", slotAt, entryCh: 5000, registrationOpen: true };
  client.api.clearSummary(owner);
  client.api.applySummary({ enabled: true, serverTime: iso(Date.now()), next,
    me: { balanceCh: 6000, ...(registered ? { entryId: "seat-A", registeredSlotAt: slotAt, registeredKind: next.kind } : {}) } }, "ws");
  return client;
}

for (const action of ["register", "unregister"]) {
  test(action + " refuses a different token owner before the lobby receives the auth event", async () => {
    const { api, sent, context } = pricedLobby("A", undefined, action === "unregister");
    context.window.SupabaseAuthBridge.getAccessToken = async () => tokenFor("B");
    await api[action]();
    assert.equal(sent.filter(Boolean).length, 0);
    assert.equal(api.summary(), null);
  });
}

test("a missing or unreadable identity never authorizes a paid decision", async () => {
  for (const [owner, token] of [[null, tokenFor("B")], ["A", "not-a-token"], ["A", tokenFor(null)]]) {
    const { api, sent, context } = pricedLobby(owner);
    context.window.SupabaseAuthBridge.getAccessToken = async () => token;
    await api.register();
    assert.equal(sent.filter(Boolean).length, 0);
  }
});

test("a retry can use a refreshed token for the same owner but cannot follow an account switch", async () => {
  for (const nextOwner of ["A", "B"]) {
    const posts = [];
    const { api, context } = pricedLobby("A", init => {
      if (init.method === "GET") return reply(200, { serverTime: iso(Date.now()) });
      posts.push(init);
      return posts.length === 1 ? reply(503, { error: "tournament_busy" }) : reply(200, { ok: true });
    });
    let calls = 0;
    context.window.SupabaseAuthBridge.getAccessToken = async () => ++calls === 1 ? tokenFor("A") : tokenFor(nextOwner, 2);
    await api.register();
    assert.equal(posts.length, nextOwner === "A" ? 2 : 1);
    if (nextOwner === "A") {
      assert.equal(posts[1].headers.Authorization, "Bearer " + tokenFor("A", 2));
      assert.equal(posts[1].body, posts[0].body);
    }
  }
});

test("late token resolution after a sign-out and sign-in cannot reuse the previous decision", async () => {
  const { api, sent, context } = pricedLobby();
  let resolveToken;
  context.window.SupabaseAuthBridge.getAccessToken = () => new Promise(resolve => { resolveToken = resolve; });
  const result = api.register();
  api.clearSummary(null);
  api.clearSummary("A");
  const fresh = { enabled: true, serverTime: iso(Date.now()), next: null };
  api.applySummary(fresh, "http");
  resolveToken(tokenFor("A", 2));
  await result;
  assert.equal(sent.filter(Boolean).length, 0);
  assert.equal(api.summary(), fresh);
});

for (const action of ["register", "unregister"]) {
  test(action + " never submits or replays a paid decision across an outage", async () => {
    const network = { offline: true, epoch: 1, watchRead: () => () => {} };
    const { api, context, sent } = pricedLobby("A", init => {
      if (init.method === "GET") return reply(200, { enabled: true, serverTime: iso(Date.now()) });
      network.epoch += 2; // The connection dropped and came back before the failed POST resolved.
      throw new Error("transport lost");
    }, action === "unregister");
    context.window.PokerLobbyNetwork = network;
    await api[action]();
    assert.equal(sent.length, 0);
    network.offline = false;
    await api[action]();
    assert.equal(sent.filter(Boolean).length, 1, "no retry under the restored connection");
  });
}

function makeSitGoDomHarness(options = {}) {
  function makeNode(tag = "div") {
    const style = {
      setProperty(k, v) { this[k] = String(v); },
      removeProperty(k) { delete this[k]; }
    };
    const node = {
      tagName: String(tag).toUpperCase(),
      hidden: false,
      disabled: false,
      id: "",
      title: "",
      dataset: {},
      style,
      children: [],
      parentNode: null,
      attributes: {},
      _listeners: {},
      _text: "",
      _rect: { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 },
      append(...items) { items.forEach((c) => this.appendChild(c)); },
      prepend(...items) { items.slice().reverse().forEach((c) => { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.unshift(c); }); },
      before(other) {
        if (!this.parentNode) return;
        const idx = this.parentNode.children.indexOf(this);
        if (other.parentNode) other.parentNode.removeChild(other);
        other.parentNode = this.parentNode;
        this.parentNode.children.splice(idx, 0, other);
      },
      after(other) {
        if (!this.parentNode) return;
        const idx = this.parentNode.children.indexOf(this);
        if (other.parentNode) other.parentNode.removeChild(other);
        other.parentNode = this.parentNode;
        this.parentNode.children.splice(idx + 1, 0, other);
      },
      replaceWith(other) {
        if (!this.parentNode) return;
        const idx = this.parentNode.children.indexOf(this);
        if (other.parentNode) other.parentNode.removeChild(other);
        other.parentNode = this.parentNode;
        this.parentNode.children[idx] = other;
        this.parentNode = null;
      },
      appendChild(c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.push(c); return c; },
      insertBefore(c, ref) {
        if (c.parentNode) c.parentNode.removeChild(c);
        c.parentNode = this;
        const idx = this.children.indexOf(ref);
        if (idx === -1) this.children.push(c);
        else this.children.splice(idx, 0, c);
        return c;
      },
      removeChild(c) { this.children = this.children.filter((x) => x !== c); c.parentNode = null; },
      remove() { if (this.parentNode) this.parentNode.removeChild(this); },
      addEventListener(type, fn) { this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); },
      removeEventListener(type, fn) { this._listeners[type] = (this._listeners[type] || []).filter((f) => f !== fn); },
      setAttribute(k, v) { this.attributes[k] = String(v); if (k === "hidden") this.hidden = true; },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null; },
      animate() {},
      getBoundingClientRect() { return this._rect; },
      click() {
        if (this.disabled) return;
        (this._listeners.click || []).slice().forEach((fn) => fn({ detail: 1, preventDefault() {}, stopPropagation() {} }));
      }
    };
    node.className = "";
    Object.defineProperty(node, "textContent", {
      get() { return node._text; },
      set(v) { node._text = String(v == null ? "" : v); node.children = []; }
    });
    node.classList = {
      add(...names) { const s = new Set(String(node.className || "").split(/\s+/).filter(Boolean)); names.forEach((n) => n && s.add(n)); node.className = [...s].join(" "); },
      remove(...names) { const rm = new Set(names); node.className = String(node.className || "").split(/\s+/).filter((n) => n && !rm.has(n)).join(" "); },
      contains(name) { return String(node.className || "").split(/\s+/).includes(name); },
      toggle(name, force) { const next = force === undefined ? !this.contains(name) : Boolean(force); if (next) this.add(name); else this.remove(name); return next; }
    };
    Object.defineProperty(node, "isConnected", { get() { let c = this; while (c) { if (c === body) return true; c = c.parentNode; } return false; } });
    Object.defineProperty(node, "firstChild", { get() { return this.children[0] || null; } });
    Object.defineProperty(node, "lastChild", { get() { return this.children[this.children.length - 1] || null; } });
    Object.defineProperty(node, "nextSibling", { get() { if (!this.parentNode) return null; const i = this.parentNode.children.indexOf(this); return i === -1 ? null : (this.parentNode.children[i + 1] || null); } });
    return node;
  }

  const body = makeNode("body");
  const root = makeNode("div");
  const card = makeNode("article");
  const modesGrid = makeNode("div"); modesGrid.className = "poker-modes-grid";
  const tableUi = makeNode("div"); tableUi.id = "pokerSitGoTableUi";
  const tableScreen = makeNode("div"); tableScreen.id = "pokerTableScreen";
  const seatLayer = makeNode("div"); seatLayer.id = "pokerSeatLayer";
  const seatNameLayer = makeNode("div"); seatNameLayer.id = "pokerSeatNameLayer";
  const table3dLayer = makeNode("div"); table3dLayer.id = "pokerTable3dLayer";
  const sceneEl = makeNode("div"); sceneEl.className = "poker-scene";
  const actionBar = makeNode("div"); actionBar.id = "pokerActionBar";
  const rail = makeNode("div"); rail.className = "poker-top-right-rail";
  tableScreen.append(sceneEl, seatLayer, seatNameLayer, table3dLayer, actionBar, rail);
  root.append(card);
  body.append(root, modesGrid, tableUi, tableScreen);

  const byId = { pokerSitGoTableUi: tableUi, pokerTableScreen: tableScreen, pokerSeatLayer: seatLayer, pokerSeatNameLayer: seatNameLayer, pokerTable3dLayer: table3dLayer, pokerActionBar: actionBar };
  function findAll(sel) {
    const out = [];
    const parts = sel.split(",").map((s) => s.trim());
    const walk = (node) => {
      for (const p of parts) {
        if (p.startsWith(".") && node.classList.contains(p.slice(1))) { out.push(node); break; }
      }
      node.children.forEach(walk);
    };
    walk(body);
    return out;
  }
  function findOne(sel) {
    const mName = String(sel).match(/^#pokerSeatNameLayer \[data-seat-no="(\d+)"\] \.poker-seat-name$/);
    if (mName) {
      const seat = seatNameLayer.children.find((c) => String(c.dataset.seatNo) === mName[1]);
      return seat ? seat.children.find((c) => c.classList.contains("poker-seat-name")) || null : null;
    }
    const mPlate = String(sel).match(/^#pokerTable3dLayer \.table3d-plate\[data-seat-no="(\d+)"\]$/);
    if (mPlate) {
      return table3dLayer.children.find((c) => c.classList.contains("table3d-plate") && String(c.dataset.seatNo) === mPlate[1]) || null;
    }
    const mAvatar = String(sel).match(/^#pokerSeatLayer \[data-seat-no="(\d+)"\] \.poker-seat-avatar$/);
    if (mAvatar) {
      const seat = seatLayer.children.find((c) => String(c.dataset.seatNo) === mAvatar[1]);
      return seat ? seat.children.find((c) => c.classList.contains("poker-seat-avatar")) || null : null;
    }
    if (sel === ".poker-top-right-rail") return rail;
    if (sel === ".poker-scene") return sceneEl;
    if (sel === ".poker-modes-grid") return modesGrid;
    return null;
  }

  const storage = new Map();
  let available3d = options.available3d !== false;
  const preloadCalls = [];
  const sent = [];
  const rafQueue = [];
  const timers = [];
  const winListeners = {};
  let signedIn = options.signedIn !== false;
  const viewKey = "poker:table3d:view";

  const pokerTable3d = {
    available: () => available3d,
    choice: () => storage.get(viewKey) === "3d",
    choose: (on) => { storage.set(viewKey, on ? "3d" : "2d"); return on ? true : false; },
    preload: ({ signal }) => {
      preloadCalls.push({ signal });
      return new Promise(() => {});
    }
  };

  const windowObj = {
    location: { replace() {}, href: "" },
    I18N: { t: (k) => (k === "pokerMenu3dView" ? "3D view" : ""), getLang: () => "en" },
    KLog: { log() {} },
    PokerTable3D: options.withPokerTable3d === false ? undefined : pokerTable3d,
    SupabaseAuthBridge: { getAccessToken: async () => tokenFor("A") },
    crypto: { getRandomValues: (a) => { for (let i = 0; i < a.length; i += 1) a[i] = i + 1; return a; } },
    requestAnimationFrame(fn) { rafQueue.push(fn); },
    addEventListener(type, fn) { winListeners[type] = winListeners[type] || []; winListeners[type].push(fn); },
    removeEventListener(type, fn) { winListeners[type] = (winListeners[type] || []).filter((f) => f !== fn); }
  };
  const context = {
    window: windowObj,
    AbortController,
    atob,
    document: {
      hidden: false,
      body,
      getElementById: (id) => byId[id] || null,
      querySelector: findOne,
      querySelectorAll: findAll,
      createElement: makeNode,
      addEventListener() {},
      removeEventListener() {}
    },
    fetch: async (url, init) => {
      if (init && init.method === "POST") sent.push(JSON.parse(init.body));
      if (options.onFetch) return options.onFetch(url, init);
      return reply(200, { ok: true, enabled: true, serverTime: iso(Date.now()), next: null });
    },
    setInterval: () => 1,
    clearInterval() {},
    setTimeout(fn, delay) { timers.push({ fn, delay }); return timers.length; },
    clearTimeout() {},
    Date, Math, JSON, Promise, Uint8Array
  };
  vm.runInNewContext(fs.readFileSync(new URL("../js/poker-sitgo.js", import.meta.url), "utf8"), context);
  return {
    api: windowObj.PokerSitGo,
    card, body, tableUi, tableScreen, seatLayer, seatNameLayer, table3dLayer, actionBar, rail,
    storage, preloadCalls, sent, rafQueue, timers, winListeners, makeNode,
    setAvailable3d(v) { available3d = v; },
    setSignedIn(v) { signedIn = v; },
    isSignedIn: () => signedIn
  };
}

test("stage 5: Sit & Go 3D switch visibility, shared choice, non-interfering click, and preload gating", async () => {
  // Hidden when available() is false
  const hUnavail = makeSitGoDomHarness({ available3d: false });
  const now = Date.now();
  const offer = { kind: "SIT_AND_GO", slotAt: iso(now + 120000), entryCh: 100, seats: 6, registrationOpen: true };
  hUnavail.api.clearSummary("A");
  hUnavail.api.applySummary({ enabled: true, serverTime: iso(now), next: offer, events: [offer], me: { balanceCh: 500 } }, "http");
  hUnavail.api.mountLobbyCard(hUnavail.card, { isSignedIn: hUnavail.isSignedIn });
  const hiddenToggle = hUnavail.card.children[1].children[0].children.find((c) => c.className === "sitgo-card__3d");
  assert.equal(hiddenToggle.hidden, true, "3D switch must stay hidden when available() is false");

  // Shown when available() && signedIn && seats <= 6; hidden when > 6 seats
  const h = makeSitGoDomHarness({ available3d: true });
  h.api.clearSummary("A");
  h.api.applySummary({ enabled: true, serverTime: iso(now), next: offer, events: [offer], me: { balanceCh: 500 } }, "http");
  h.api.mountLobbyCard(h.card, { isSignedIn: h.isSignedIn });
  const toggle = h.card.children[1].children[0].children.find((c) => c.className === "sitgo-card__3d");
  const registerBtn = h.card.children[1].children[2].children[1];
  assert.equal(toggle.hidden, false);
  assert.equal(toggle.getAttribute("aria-pressed"), "false");
  assert.equal(toggle.getAttribute("aria-label"), "3D view");

  // Toggle ON -> writes shared poker:table3d:view, starts NO download before registration, never registers, does not trigger repeatedTap
  toggle.click();
  assert.equal(h.storage.get("poker:table3d:view"), "3d");
  assert.equal(toggle.getAttribute("aria-pressed"), "true");
  assert.equal(h.preloadCalls.length, 0, "no preload before player is registered");
  assert.equal(h.sent.length, 0, "toggling 3D must never register");
  registerBtn.click();
  await new Promise((r) => setImmediate(r));
  assert.equal(h.sent.length, 1, "3D toggle must not block paid button via repeatedTap guard");

  // Registered player with switch ON starts preload once; switching OFF aborts it
  const slotAt = iso(now + 120000);
  h.api.applySummary({
    enabled: true, serverTime: iso(now + 500), next: offer, events: [offer],
    me: { entryId: "e-1", registeredSlotAt: slotAt, registeredKind: "SIT_AND_GO", balanceCh: 400 }
  }, "ws");
  assert.equal(h.preloadCalls.length, 1, "registered player with 3D switch on starts preload");
  assert.equal(h.preloadCalls[0].signal.aborted, false);
  // Repeated summary refresh does not start a second preload
  h.api.applySummary({
    enabled: true, serverTime: iso(now + 1000), next: offer, events: [offer],
    me: { entryId: "e-1", registeredSlotAt: slotAt, registeredKind: "SIT_AND_GO", balanceCh: 400 }
  }, "ws");
  assert.equal(h.preloadCalls.length, 1);

  toggle.click();
  assert.equal(h.storage.get("poker:table3d:view"), "2d");
  assert.equal(h.preloadCalls[0].signal.aborted, true, "switching 3D off aborts preload");

  // > 6 seats offer hides 3D toggle
  const bigOffer = { kind: "BIG_9", slotAt: iso(now + 120000), entryCh: 100, seats: 9, registrationOpen: true };
  h.api.applySummary({ enabled: true, serverTime: iso(now + 2000), next: bigOffer, events: [bigOffer], me: { balanceCh: 500 } }, "ws");
  assert.equal(toggle.hidden, true, "offer with > 6 seats must hide 3D switch");

  // Waiting room preloads when registered & choice() === true, and stops when the table opens
  const waitSummary = {
    enabled: true, serverTime: iso(now),
    me: { entryId: "e-w1", registeredSlotAt: iso(now + 60000), waiting: { seats: 6, startingStack: 1000, players: [{ seatNo: 1, mine: true }] } }
  };
  const hWait = makeSitGoDomHarness({ available3d: true, onFetch: () => reply(200, waitSummary) });
  hWait.storage.set("poker:table3d:view", "3d");
  hWait.api.clearSummary("A");
  hWait.api.mountWaitingRoom(() => {}, () => {});
  hWait.api.applySummary(waitSummary, "http");
  assert.equal(hWait.preloadCalls.length, 1, "waiting room starts preload when registered and 3D choice is on");
  hWait.api.applySummary({ ...waitSummary, serverTime: iso(now + 1000), me: { activeTournament: { id: "t-1", tableId: "tbl-1" } } }, "http");
  assert.equal(hWait.preloadCalls[0].signal.aborted, true, "leaving waiting room aborts preload");
});

test("stage 5: elimination banner names in 3D vs #seatNo in 2D, 3D medals at 56px, and positionTools ignores hidden 2D seats", () => {
  const h = makeSitGoDomHarness();
  const seatNameWrap = h.makeNode("div");
  seatNameWrap.dataset.seatNo = "2";
  const seatNameText = h.makeNode("div");
  seatNameText.className = "poker-seat-name";
  seatNameText.textContent = "Alice";
  seatNameWrap.append(seatNameText);
  h.seatNameLayer.append(seatNameWrap);

  h.api.applyTableView({ tournamentId: "t-el", state: "RUNNING", level: 1, blinds: { sb: 10, bb: 20 }, seats: 6, playersLeft: 4, averageStack: 1500 }, { userId: "user-1", tableId: "tbl-1" });
  const banner = h.tableUi.children[1];

  // Normal view: uses #seatNo
  h.api.applyTableEvent({ tournamentId: "t-el", eventId: "ev-2d", kind: "eliminated", participants: [{ seatNo: 2, userId: "u2", place: 5 }] });
  assert.match(banner.children[0].textContent, /#2 5th/);

  // 3D view: uses visible name from #pokerSeatNameLayer; falls back to #seatNo without name
  h.tableScreen.classList.add("poker-view-3d");
  h.api.applyTableEvent({
    tournamentId: "t-el", eventId: "ev-3d", kind: "eliminated",
    participants: [{ seatNo: 2, userId: "u2", place: 4 }, { seatNo: 3, userId: "u3", place: 3 }]
  });
  assert.match(banner.children[0].textContent, /Alice 4th/);
  assert.match(banner.children[0].textContent, /#3 3rd/);

  // settleView in 3D: places 56px medal on visible .table3d-plate[data-seat-no="N"], skips hidden plate, keeps confetti
  const plate1 = h.makeNode("div");
  plate1.className = "table3d-plate table3d-plate--you";
  plate1.dataset.seatNo = "1";
  plate1._rect = { left: 100, top: 400, right: 240, bottom: 450, width: 140, height: 50 };
  const plate2 = h.makeNode("div");
  plate2.className = "table3d-plate";
  plate2.dataset.seatNo = "2";
  plate2.hidden = true;
  plate2._rect = { left: 20, top: 100, right: 160, bottom: 150, width: 140, height: 50 };
  h.table3dLayer.append(plate1, plate2);

  h.api.applyTableEvent({ tournamentId: "t-el", eventId: "ev-fin", kind: "finished" });
  h.api.applyTableView({
    tournamentId: "t-el", state: "FINISHED", level: 1, blinds: { sb: 10, bb: 20 }, seats: 6, playersLeft: 1, averageStack: 6000,
    myPlace: 1, myPrizeCh: 400, entryCh: 100,
    standings: [{ seatNo: 1, place: 1, prizeCh: 400 }, { seatNo: 2, place: 2, prizeCh: 200 }]
  }, { userId: "user-1", tableId: "tbl-1", effects: true });
  h.rafQueue.forEach((fn) => fn());
  const awards = h.body.children.find((n) => n.id === "sitgoAwards");
  assert.ok(awards, "confetti/awards overlay must render");
  const medals = awards.children.filter((n) => n.className.includes("sitgo-medal"));
  assert.equal(medals.length, 1, "only visible plate gets a medal in 3D");
  assert.equal(medals[0].style.width, "56px", "medal width in 3D must be 56px, not plate width");
  assert.equal(medals[0].style.left, "170px");
  assert.equal(medals[0].style.top, "425px");

  // positionTools in 3D: hidden 2D seats do not trigger sitgo-tools-high; free height below bar governs
  const hiddenSeatAvatar = h.makeNode("div");
  hiddenSeatAvatar.className = "poker-seat-avatar";
  hiddenSeatAvatar._rect = { left: 300, top: 450, right: 350, bottom: 520, width: 50, height: 70 };
  h.seatLayer.append(hiddenSeatAvatar);
  h.actionBar._rect = { left: 0, top: 550, right: 360, bottom: 630, width: 360, height: 80 };
  h.rail._rect = { left: 310, top: 490, right: 352, bottom: 540, width: 42, height: 50 };
  h.tableUi.children[0]._rect = { left: 56, top: 6, right: 330, bottom: 60, width: 274, height: 54 };

  h.api.positionTools();
  assert.equal(h.rail.classList.contains("sitgo-tools-high"), false, "hidden 2D seats must not push tools high in 3D");

  // If tournament bar reaches down near rail top (free height too small), push tools high below bar
  h.actionBar._rect = { left: 0, top: 140, right: 360, bottom: 200, width: 360, height: 60 };
  h.api.positionTools();
  assert.equal(h.rail.classList.contains("sitgo-tools-high"), true);
  assert.equal(h.rail.style["--sitgo-tools-high-top"], "66px");
});
