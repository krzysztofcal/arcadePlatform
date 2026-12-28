import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

// #1140 UGC phase B client: request shapes, the per-device block filter, hidden UI when off, text-only names.
const source = await readFile(new URL("../js/ugc-client.js", import.meta.url), "utf8");
const profileSource = await readFile(new URL("../js/public-profile-page.js", import.meta.url), "utf8");

class Node {
  classList = { add() {}, remove() {} };
  constructor(tag, text = "") { this.tagName = tag; this.children = []; this.parentNode = null; this.text = text; this.attributes = {}; this.dataset = {}; this.listeners = {}; this.hidden = false; this.disabled = false; this.checked = false; }
  get textContent() { return this.text + this.children.map((child) => child.textContent).join(""); }
  set textContent(value) { this.children.forEach((child) => { child.parentNode = null; }); this.children = []; this.text = String(value); }
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((child) => child !== this); this.parentNode = null; }
  setAttribute(name, value) { this.attributes[name] = String(value); if (name === "open") this.open = true; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(type, listener) { (this.listeners[type] ||= []).push(listener); }
  async fire(type, event = {}) { for (const listener of this.listeners[type] || []) await listener({ preventDefault() {}, ...event }); }
  all() { return this.children.flatMap((child) => [child, ...child.all()]); }
  querySelector(selector) {
    if (selector.startsWith(".")) return this.all().find((node) => String(node.className).split(" ").includes(selector.slice(1))) || null;
    if (selector === 'input[name="ugcReason"]:checked') return this.all().find((node) => node.name === "ugcReason" && node.checked) || null;
    throw new Error(`selector ${selector}`);
  }
  querySelectorAll(selector) { return this.all().filter((node) => selector === "input" ? node.tagName === "input" : String(node.className).split(" ").includes(selector.slice(1))); }
  closest(selector) { for (let node = this; node; node = node.parentNode) if (selector === "[data-ugc-section]" && "ugcSection" in node.dataset) return node; return null; }
  focus() { this.focused = true; }
  showModal() { this.open = true; }
  close() { this.open = false; }
}

const fakeJwt = (sub) => "h." + Buffer.from(JSON.stringify({ sub })).toString("base64url") + ".s";

function setup({ user = "00000000-0000-4000-8000-0000000000aa", responses = [], elements = ["pokerSafetyPlayers", "publicProfileSafety"], profilePage = null } = {}) {
  const byId = {};
  const body = new Node("body");
  const section = new Node("section"); section.dataset.ugcSection = ""; body.appendChild(section);
  const blockedList = section.appendChild(new Node("div")); byId.ugcBlockedList = blockedList;
  for (const id of elements) byId[id] = body.appendChild(new Node("div"));
  const calls = [];
  const auth = { user };
  const document = { readyState: "complete", body, getElementById: (id) => byId[id] || null, createElement: (tag) => new Node(tag), createTextNode: (text) => new Node("#text", text), addEventListener() {} };
  const window = {
    document,
    SupabaseAuth: { getCurrentUser: async () => { const user = auth.user; if (auth.holdUser) await auth.holdUser(); return user ? { id: user } : null; }, onAuthChange(listener) { (auth.listeners ||= []).push(listener); auth.listener = () => auth.listeners.forEach((fn) => fn()); } },
    SupabaseAuthBridge: { getAccessToken: async () => { if (auth.beforeToken) await auth.beforeToken(); return auth.user ? fakeJwt(auth.user) : null; } },
    ArcadeApi: { url: (url) => "https://api.example" + url },
    I18N: { t: () => "" },
    ProfileClient: { getMe: async () => ({ handle: "own-handle-1" }) },
    location: { pathname: "/u/" + (profilePage ? profilePage.handle : "") },
  };
  const avatarCalls = [];
  if (profilePage) {
    for (const id of ["publicProfileStatus", "publicProfileCard", "publicProfileAvatar", "publicProfileIdentity", "publicProfileName", "publicProfileHandle", "publicProfileXp", "publicProfileLevel", "publicProfileSignIn"]) byId[id] = body.appendChild(new Node("div"));
    window.ProfileClient.getPublic = async () => profilePage;
    window.ProfileClient.applyAvatar = (node, profile) => { if (node === byId.publicProfileAvatar) avatarCalls.push(profile); };
  }
  window.fetch = async (url, options) => {
    calls.push({ url, method: options.method, body: options.body ? JSON.parse(options.body) : null, auth: options.headers.Authorization });
    const next = responses.length ? responses.shift() : { status: 200, body: { blocks: [] } };
    if (typeof next.before === "function") await next.before();
    return { ok: next.status >= 200 && next.status < 300, status: next.status, json: async () => next.body };
  };
  const context = vm.createContext({ window, document, fetch: window.fetch, setTimeout, Promise, JSON, String, Array, Object, Number, encodeURIComponent, atob });
  vm.runInContext(source, context);
  if (profilePage) vm.runInContext(profileSource, context);
  return { ugc: window.ArcadeUgc, calls, byId, body, section, auth, avatarCalls };
}
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

test("loads the caller's blocks once with the bearer token and filters ids case-insensitively", async () => {
  const blocked = "ABCDEF00-0000-4000-8000-000000000001";
  const { ugc, calls } = setup({ responses: [{ status: 200, body: { blocks: [{ userId: blocked.toLowerCase(), handle: "rough-wolf-1", displayName: "Rough Wolf" }] } }] });
  await flush();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.example/.netlify/functions/user-blocks");
  assert.equal(calls[0].method, "GET");
  assert.equal(calls[0].auth, "Bearer " + fakeJwt("00000000-0000-4000-8000-0000000000aa"));
  assert.equal(ugc.isBlocked(blocked), true);
  assert.equal(ugc.isBlocked("00000000-0000-4000-8000-000000000999"), false);
  await ugc.loadBlocks(false);
  assert.equal(calls.length, 1, "cached for the same user");
});

test("report and block send exactly the server contract, and a block reloads the list", async () => {
  const { ugc, calls } = setup();
  await flush();
  calls.length = 0;
  await ugc.report({ handle: "rough-wolf-1", context: "profile", displayName: "x" }, "spam");
  await ugc.report({ userId: "00000000-0000-4000-8000-000000000002", context: "table", tableId: "00000000-0000-4000-8000-0000000000f1" }, "cheating");
  await ugc.block({ userId: "00000000-0000-4000-8000-000000000002" });
  await ugc.unblock("00000000-0000-4000-8000-000000000002");
  assert.deepEqual(calls.map((call) => [call.method, call.url.replace("https://api.example/.netlify/functions/", ""), call.body]), [
    ["POST", "ugc-report", { targetHandle: "rough-wolf-1", reason: "spam", context: "profile" }],
    ["POST", "ugc-report", { targetUserId: "00000000-0000-4000-8000-000000000002", reason: "cheating", context: "table", tableId: "00000000-0000-4000-8000-0000000000f1" }],
    ["POST", "user-blocks", { targetUserId: "00000000-0000-4000-8000-000000000002" }],
    ["GET", "user-blocks", null],
    ["DELETE", "user-blocks?userId=00000000-0000-4000-8000-000000000002", null],
    ["GET", "user-blocks", null],
  ]);
});

test("the UI stays hidden for guests and while the endpoints are off", async () => {
  const guest = setup({ user: null });
  await flush();
  assert.equal(guest.calls.length, 0, "a guest makes no request");
  guest.ugc.tablePlayers("00000000-0000-4000-8000-0000000000f1", [{ userId: "00000000-0000-4000-8000-000000000002", displayName: "P" }]);
  assert.equal(guest.byId.pokerSafetyPlayers.hidden, true);
  assert.equal(guest.section.hidden, true);
  const off = setup({ responses: [{ status: 404, body: { error: "not_found" } }] });
  await flush();
  off.ugc.tablePlayers("00000000-0000-4000-8000-0000000000f1", [{ userId: "00000000-0000-4000-8000-000000000002", displayName: "P" }]);
  assert.equal(off.byId.pokerSafetyPlayers.hidden, true, "feature off: no table controls");
  assert.equal(off.section.hidden, true, "feature off: no blocked list");
});

test("an account switch during loading never applies the previous user's blocks", async () => {
  let env;
  env = setup({ responses: [{ status: 200, body: { blocks: [{ userId: "00000000-0000-4000-8000-000000000002" }] }, before: async () => { env.auth.user = "00000000-0000-4000-8000-0000000000bb"; } }] });
  await flush(); await flush();
  assert.equal(env.ugc.isBlocked("00000000-0000-4000-8000-000000000002"), false);
});

test("table controls list human opponents as text and report through the reason dialog", async () => {
  const { ugc, calls, byId, body } = setup();
  await flush();
  const name = '<img src=x onerror="alert(1)">';
  ugc.tablePlayers("00000000-0000-4000-8000-0000000000f1", [
    { userId: "00000000-0000-4000-8000-000000000002", displayName: name },
    { userId: "00000000-0000-4000-8000-000000000003", displayName: "Bot", isBot: true },
  ]);
  const container = byId.pokerSafetyPlayers;
  assert.equal(container.hidden, false);
  const names = container.all().filter((node) => node.className === "ugc-table__name");
  assert.deepEqual(names.map((node) => node.textContent), [name], "one human row, the name kept as plain text");
  assert.doesNotMatch(source, /innerHTML|insertAdjacentHTML|outerHTML/);
  calls.length = 0;
  const reportButton = container.querySelector(".ugc-actions__report");
  const clicked = reportButton.fire("click");
  await flush();
  const dialog = body.children.find((node) => node.tagName === "dialog");
  assert.ok(dialog && dialog.open, "the reason dialog opens");
  assert.equal(dialog.querySelectorAll("input").length, 6, "six fixed reasons");
  await dialog.children[0].fire("submit");
  await clicked;
  assert.deepEqual(calls[0].body, { targetUserId: "00000000-0000-4000-8000-000000000002", reason: "inappropriate_avatar", context: "table", tableId: "00000000-0000-4000-8000-0000000000f1" });
  assert.equal(body.children.includes(dialog), false, "the dialog is removed");
});

test("poker table filters only presentation of blocked players", async () => {
  const poker = await readFile(new URL("../poker/poker-v2.js", import.meta.url), "utf8");
  assert.match(poker, /if \(ugcBlocked\(ownerUserId\)\) return;/, "reactions of a blocked sender are not shown");
  assert.match(poker, /if \(ugcBlocked\(currentSeatOwnerUserId\(event\.senderSeatNo\)\)\) return;/, "live gifts of a blocked sender are not shown");
  assert.match(poker, /if \(ugcBlocked\(seat\.userId\)\) return 'blocked';/, "the avatar source changes so a shown avatar is replaced");
  assert.match(poker, /var profileAvatar = !seat\.isBot && !ugcBlocked\(seat\.userId\) && seat\.profile && seat\.profile\.avatar;/);
  // Track callers by renderer-level function so an added gameplay check cannot
  // hide behind a removed presentation check elsewhere in the file.
  const blockChecks = new Map();
  let caller;
  for (const [, name] of poker.matchAll(/^  (?:async )?function (\w+)\s*\(|\bugcBlocked\s*\(/gm)) {
    if (name) caller = name;
    else blockChecks.set(caller, (blockChecks.get(caller) || 0) + 1);
  }
  assert.deepEqual(blockChecks, new Map([
    ["handleTableReaction", 1],
    ["attachTablePhoto", 1],
    ["reconcileTablePhotos", 2],
    ["seatAvatarSource", 1],
    ["renderSeatAvatar", 1],
    ["resolveTableViewSeat", 1],
    ["readTableViewSocial", 4],
    ["visibleGifts", 1],
    ["seatSupporterBadge", 1],
    ["handleTableGift", 1]
  ]), "block checks belong only to avatar, photo, gift, supporter badge and reaction presentation");
});

test("gift badges received live from a player disappear once that player is blocked", async () => {
  const poker = await readFile(new URL("../poker/poker-v2.js", import.meta.url), "utf8");
  assert.match(poker, /\{ eventId: event\.eventId, giftKey: event\.giftKey, senderUserId: currentSeatOwnerUserId\(event\.senderSeatNo\) \|\| null \}/, "live gifts remember their sender");
  assert.match(poker, /: visibleGifts\(giftsBySeat\[seat\.seatNo\] \|\| \[\]\);/, "badges are filtered at render time");
  const helper = poker.match(/function visibleGifts\(gifts\)\{[\s\S]*?\n  \}/)[0];
  const blocked = new Set();
  const visibleGifts = vm.runInNewContext(`(function(){ function ugcBlocked(id){ return blocked.has(id); } ${helper} return visibleGifts; })()`, { blocked });
  const stored = [{ eventId: "e1", giftKey: "beer", senderUserId: OTHER }, { eventId: "e2", giftKey: "pizza", senderUserId: B }, { eventId: "e3", giftKey: "whisky" }];
  assert.deepEqual(visibleGifts(stored).map((g) => g.eventId), ["e1", "e2", "e3"]);
  blocked.add(OTHER);
  assert.deepEqual(visibleGifts(stored).map((g) => g.eventId), ["e2", "e3"], "the blocked sender's earlier gift is hidden; a snapshot gift without sender stays");
  blocked.delete(OTHER);
  assert.deepEqual(visibleGifts(stored).map((g) => g.eventId), ["e1", "e2", "e3"], "unblocking shows it again");
});

const A = "00000000-0000-4000-8000-0000000000aa";
const B = "00000000-0000-4000-8000-0000000000bb";
const OTHER = "00000000-0000-4000-8000-000000000002";

test("an account switch forgets the previous list at once, even if the new load fails", async () => {
  const env = setup({ responses: [{ status: 200, body: { blocks: [{ userId: OTHER }] } }, { status: 500, body: { error: "server_error" } }] });
  await flush();
  assert.equal(env.ugc.isBlocked(OTHER), true);
  env.auth.user = B;
  env.auth.listener();
  assert.equal(env.ugc.isBlocked(OTHER), false, "cleared synchronously, before any new response");
  await flush(); await flush();
  assert.equal(env.ugc.isBlocked(OTHER), false, "a failed load for B never restores A's list");
  assert.equal(env.section.hidden, true);
});

test("a dialog opened by one account is closed and sends nothing after a switch", async () => {
  const env = setup();
  await flush();
  env.ugc.tablePlayers("00000000-0000-4000-8000-0000000000f1", [{ userId: OTHER, displayName: "P" }]);
  env.calls.length = 0;
  const clicked = env.byId.pokerSafetyPlayers.querySelector(".ugc-actions__report").fire("click");
  await flush();
  const dialog = env.body.children.find((node) => node.tagName === "dialog");
  assert.ok(dialog && dialog.open);
  env.auth.user = B;
  env.auth.listener();
  await clicked;
  assert.equal(env.body.children.includes(dialog), false, "the switch closes A's dialog");
  await flush();
  assert.deepEqual(env.calls.filter((call) => call.method !== "GET"), [], "no report is sent as B");
});

test("profile controls hide when the feature turns out to be off", async () => {
  const env = setup({ responses: [{ status: 200, body: { blocks: [] } }, { status: 404, body: { error: "not_found" } }] });
  await flush();
  await env.ugc.profileRendered({ handle: "rough-wolf-1", displayName: "Rough Wolf" });
  assert.equal(env.byId.publicProfileSafety.hidden, false, "shown for another player's profile");
  await env.ugc.profileRendered({ handle: "own-handle-1", displayName: "Me" });
  assert.equal(env.byId.publicProfileSafety.hidden, true, "never on the own profile, while the feature is on");
  await env.ugc.profileRendered({ handle: "rough-wolf-1", displayName: "Rough Wolf" });
  assert.equal(env.byId.publicProfileSafety.hidden, false);
  await env.ugc.loadBlocks(true);
  assert.equal(env.byId.publicProfileSafety.hidden, true, "a later 404 hides them");
});

test("an account switch while the token is being fetched sends nothing (report, block, unblock)", async () => {
  for (const action of ["report", "block", "unblock"]) {
    const env = setup({ responses: [{ status: 200, body: { blocks: action === "unblock" ? [{ userId: OTHER }] : [] } }] });
    await flush();
    env.ugc.tablePlayers("00000000-0000-4000-8000-0000000000f1", [{ userId: OTHER, displayName: "P" }]);
    env.calls.length = 0;
    const container = env.byId.pokerSafetyPlayers;
    const button = container.querySelector(action === "report" ? ".ugc-actions__report" : ".ugc-actions__block");
    // The switch happens while the action's token is fetched (after the confirmation, if there is one).
    const switchDuringToken = () => { env.auth.beforeToken = async () => { env.auth.user = B; env.auth.beforeToken = null; env.auth.listener(); }; };
    if (action === "unblock") switchDuringToken();
    const clicked = button.fire("click");
    await flush();
    const dialog = env.body.children.find((node) => node.tagName === "dialog");
    if (dialog) { switchDuringToken(); await dialog.children[0].fire("submit"); }
    await clicked;
    await flush();
    assert.deepEqual(env.calls.filter((call) => call.method !== "GET"), [], `${action}: nothing is sent with B's token`);
  }
});

test("a session switch while the user is being read never restores the previous list", async () => {
  let release;
  let env;
  // The reload for A gets its answer; the user read that follows is held, the session switches to B, then A returns.
  let releaseB;
  const bGate = new Promise((resolve) => { releaseB = resolve; });
  env = setup({ responses: [{ status: 200, body: { blocks: [] } }, { status: 200, body: { blocks: [{ userId: OTHER }] }, before: async () => { env.auth.holdUser = () => new Promise((resolve) => { release = resolve; }); } }, { status: 200, body: { blocks: [] }, before: () => bGate }] });
  await flush();
  const pending = env.ugc.loadBlocks(true);
  for (let i = 0; i < 5 && !release; i += 1) await flush();
  assert.ok(release, "the post-response user read is pending");
  env.auth.holdUser = null;
  env.auth.user = B;
  env.auth.listener();
  release();
  await pending; await flush(); await flush();
  assert.equal(env.ugc.isBlocked(OTHER), false, "A's late answer is not applied while B's list is still loading");
  releaseB();
  await flush(); await flush();
  assert.equal(env.ugc.isBlocked(OTHER), false);
});

test("a late 'feature off' answer to the previous account's request never hides the new account's controls", async () => {
  let releaseA;
  const aGate = new Promise((resolve) => { releaseA = resolve; });
  const env = setup({ responses: [{ status: 200, body: { blocks: [] } }, { status: 404, body: { error: "not_found" }, before: () => aGate }, { status: 200, body: { blocks: [] } }] });
  await flush();
  assert.equal(env.section.hidden, false, "A: feature on");
  const pending = env.ugc.loadBlocks(true).catch(() => {});
  await flush();
  env.auth.user = B;
  env.auth.listener();
  await flush(); await flush();
  assert.equal(env.section.hidden, false, "B: loaded, feature on");
  releaseA();
  await pending; await flush(); await flush();
  assert.equal(env.section.hidden, false, "A's late 404 does not switch the feature off for B");
  assert.equal(env.calls.length, 3);
});

test("the public profile shows a blocked player with the Arcade avatar, restores it after unblock and follows account switches", async () => {
  const photo = { type: "uploaded", url: "https://abc.supabase.co/storage/v1/object/public/profile-avatars/x.webp" };
  const profile = { handle: "bad-player", displayName: "Bad Player", avatar: photo, xp: 1, level: 1 };
  const shown = (call) => !!(call && call.avatar && call.avatar.type === "uploaded");
  const env = setup({ profilePage: profile, responses: [{ status: 200, body: { blocks: [{ userId: OTHER, handle: "bad-player", displayName: "Bad Player" }] } }, { status: 200, body: {} }, { status: 200, body: { blocks: [] } }] });
  for (let i = 0; i < 8; i += 1) await flush();
  assert.ok(env.avatarCalls.some((call) => call && call.avatar && call.avatar.type === "default"), "masked with the Arcade avatar");
  assert.equal(env.avatarCalls.some(shown), false, "the blocked player's own avatar is never shown, not even before the list loads");
  await env.ugc.unblock(OTHER);
  for (let i = 0; i < 4; i += 1) await flush();
  assert.equal(shown(env.avatarCalls.at(-1)), true, "restored after unblock without a reload");

  const switching = setup({ profilePage: profile, responses: [{ status: 200, body: { blocks: [{ userId: OTHER, handle: "bad-player", displayName: "Bad Player" }] } }] });
  for (let i = 0; i < 8; i += 1) await flush();
  assert.equal(switching.avatarCalls.some(shown), false);
  switching.auth.user = B;
  switching.auth.listener();
  for (let i = 0; i < 10; i += 1) await flush();
  assert.equal(shown(switching.avatarCalls.at(-1)), true, "for B, who has not blocked this player, the avatar is shown");
});

test("a block right after an unblock reads the list again after the running reload (no stale list)", async () => {
  const FIRST = "00000000-0000-4000-8000-000000000011";
  const SECOND = "00000000-0000-4000-8000-000000000022";
  let releaseReload;
  const held = new Promise((resolve) => { releaseReload = resolve; });
  const env = setup({ responses: [
    { status: 200, body: { blocks: [{ userId: FIRST, handle: "first-player" }] } },
    { status: 200, body: {} },
    { status: 200, body: { blocks: [] }, before: () => held },
    { status: 200, body: { blocked: true } },
    { status: 200, body: { blocks: [{ userId: SECOND, handle: "second-player" }] } },
  ] });
  await flush();
  assert.equal(env.ugc.isBlocked(FIRST), true);
  const unblock = env.ugc.unblock(FIRST);
  for (let i = 0; i < 4; i += 1) await flush();
  const block = env.ugc.block({ userId: SECOND });
  for (let i = 0; i < 4; i += 1) await flush();
  releaseReload();
  await unblock; await block; await flush();
  assert.equal(env.ugc.isBlocked(FIRST), false);
  assert.equal(env.ugc.isBlocked(SECOND), true, "the block is in the list: a fresh GET ran after the running one");
  assert.deepEqual(env.calls.map((c) => c.method || "GET"), ["GET", "DELETE", "GET", "POST", "GET"]);
});

test("report sends only POST ugc-report and no user-blocks writes, while block dialog requires explicit confirm and cancel sends nothing", async () => {
  const { ugc, calls, byId, body } = setup();
  await flush();
  ugc.tablePlayers("00000000-0000-4000-8000-0000000000f1", [
    { userId: OTHER, displayName: "Target Player" },
  ]);
  const container = byId.pokerSafetyPlayers;
  assert.equal(container.hidden, false);

  // 1. Report flow: sends only POST ugc-report, never user-blocks write
  calls.length = 0;
  const reportBtn = container.querySelector(".ugc-actions__report");
  const reportClick = reportBtn.fire("click");
  await flush();
  const reportDialog = body.children.find((node) => node.tagName === "dialog");
  assert.ok(reportDialog && reportDialog.open);
  assert.equal(reportDialog.className.includes("ugc-dialog--danger"), false, "report dialog is not danger styled");
  const reportConfirm = reportDialog.querySelector(".ugc-dialog__confirm");
  assert.equal(reportConfirm.focused, true, "report dialog focuses confirm");
  await reportDialog.children[0].fire("submit");
  await reportClick;
  await flush();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].url.endsWith("/ugc-report"), true);
  assert.equal(calls.some((c) => c.url.includes("user-blocks")), false, "no user-blocks call from report");

  // 2. Block flow with cancel: cancel has initial focus, cancelling sends nothing
  calls.length = 0;
  const blockBtn = container.querySelector(".ugc-actions__block");
  const blockClickCancel = blockBtn.fire("click");
  await flush();
  const blockDialog = body.children.find((node) => node.tagName === "dialog");
  assert.ok(blockDialog && blockDialog.open);
  assert.ok(blockDialog.className.includes("ugc-dialog--danger"), "block dialog has danger class");
  const cancelBtn = blockDialog.querySelector(".ugc-dialog__cancel");
  const confirmBtn = blockDialog.querySelector(".ugc-dialog__confirm");
  assert.equal(cancelBtn.focused, true, "cancel has initial focus in block dialog");
  assert.notEqual(confirmBtn.focused, true, "confirm is not focused");
  await cancelBtn.fire("click");
  await blockClickCancel;
  await flush();
  assert.equal(calls.length, 0, "cancelling block dialog sends nothing");
  assert.equal(body.children.includes(blockDialog), false, "dialog was removed");

  // 3. Block flow with confirm: explicit confirm sends POST user-blocks
  calls.length = 0;
  const blockClickConfirm = blockBtn.fire("click");
  await flush();
  const blockDialog2 = body.children.find((node) => node.tagName === "dialog");
  assert.ok(blockDialog2 && blockDialog2.open);
  await blockDialog2.children[0].fire("submit");
  await blockClickConfirm;
  await flush();
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].url.endsWith("/user-blocks"), true);
  assert.deepEqual(calls[0].body, { targetUserId: OTHER });
});
