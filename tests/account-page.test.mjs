import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.join(__dirname, "..");
const source = await readFile(path.join(repoRoot, "js", "account-page.js"), "utf8");
const portalCss = await readFile(path.join(repoRoot, "css", "portal.css"), "utf8");
const accountHtml = await readFile(path.join(repoRoot, "account.html"), "utf8");

const flush = () => new Promise(resolve => setImmediate(resolve));

function createElement(tagName, id, isFragment = false) {
  const listeners = new Map();
  const node = {
    tagName: String(tagName || "").toUpperCase(),
    id: id || null,
    className: "",
    children: [],
    parentNode: null,
    textContent: "",
    hidden: false,
    dataset: {},
    style: {},
    scrollTop: 0,
    clientHeight: 320,
    isFragment,
    appendChild(child) {
      if (child && child.isFragment && Array.isArray(child.children)) {
        child.children.forEach(fragmentChild => {
          fragmentChild.parentNode = node;
          node.children.push(fragmentChild);
        });
        return child;
      }
      child.parentNode = node;
      node.children.push(child);
      return child;
    },
    addEventListener(type, handler) {
      const list = listeners.get(type) || [];
      list.push(handler);
      listeners.set(type, list);
    },
    removeEventListener(type, handler) {
      listeners.set(type, (listeners.get(type) || []).filter(item => item !== handler));
    },
    setAttribute(name, value) {
      this.attributes = this.attributes || {};
      this.attributes[name] = String(value);
    },
    dispatchEvent(event) {
      const list = listeners.get(event?.type) || [];
      list.forEach(handler => handler(event));
    },
    focus() {},
  };
  Object.defineProperty(node, "innerHTML", {
    get() {
      return "";
    },
    set(value) {
      if (value === "") node.children.length = 0;
    },
  });
  return node;
}

function createDocument() {
  const nodes = new Map();
  const document = {
    readyState: "complete",
    getElementById(id) {
      return nodes.get(id) || null;
    },
    createElement(tag) {
      return createElement(tag);
    },
    createDocumentFragment() {
      return createElement("#fragment", null, true);
    },
    addEventListener() {},
    dispatchEvent() {},
  };
  document.__nodes = nodes;
  return document;
}

function seedNodes(document, includePagination = false) {
  const ids = [
    "accountStatus",
    "authForms",
    "accountPanel",
    "accountEmail",
    "accountName",
    "signOutButton",
    "deleteAccountButton",
    "deleteAccountNote",
    "accountDeletionDialog",
    "accountDeletionCancel",
    "accountDeletionConfirmButton",
    "accountDeletionClose",
    "signinForm",
    "signupForm",
    "signinEmail",
    "signinPassword",
    "signupEmail",
    "signupPassword",
    "signupPasswordConfirm",
    "signupConfirmation",
    "signupConfirmationMessage",
    "signupConfirmationBack",
    "forgotPasswordButton",
    "passwordResetForm",
    "passwordResetEmail",
    "passwordResetBack",
    "passwordRecoveryForm",
    "recoveryPassword",
    "recoveryPasswordConfirm",
    "chipPanel",
    "chipStatus",
    "chipBalanceValue",
    "chipLedgerScroll",
    "chipLedgerSpacer",
    "chipLedgerList",
    "chipLedgerEmpty",
    "welcomeBonusPanel",
    "welcomeBonusTitle",
    "bonusCampaignList",
    "welcomeBonusClaimButton",
    "welcomeBonusStatus",
  ];
  ids.forEach(id => {
    const element = createElement("div", id);
    element.focus = () => { document.activeElement = element; };
    document.__nodes.set(id, element);
  });
  if (includePagination) {
    ["chipLedgerPagination", "chipLedgerFirst", "chipLedgerPrev", "chipLedgerNext", "chipLedgerLast", "chipLedgerPages", "chipLedgerPage", "chipLedgerPageSize"].forEach(id => {
      document.__nodes.set(id, createElement(id === "chipLedgerPageSize" ? "select" : "div", id));
    });
    document.getElementById("chipLedgerPageSize").value = "10";
  }
}

function buildContext(chipsClient, options = {}) {
  const document = createDocument();
  seedNodes(document, options.pagination === true);
  const logs = [];
  const sessionValues = new Map(Object.entries(options.sessionStorage || {}));
  const windowObj = {
    document,
    addEventListener() {},
    requestAnimationFrame(cb) {
      cb();
    },
    KLog: {
      log(kind, data) {
        logs.push({ kind, data });
      },
    },
    SupabaseAuth: options.auth || {
      getCurrentUser() {
        return Promise.resolve({ id: "00000000-0000-4000-8000-000000000111", user_metadata: { name: "Tester" }, email: "tester@example.com" });
      },
      onAuthChange() {},
    },
    location: { hash: "" },
    ChipsClient: chipsClient,
    sessionStorage: {
      getItem(key) {
        return sessionValues.has(key) ? sessionValues.get(key) : null;
      },
      setItem(key, value) {
        sessionValues.set(key, String(value));
      },
      removeItem(key) {
        sessionValues.delete(key);
      },
    },
  };
  return { windowObj, document, logs, sessionValues };
}

function findByClass(node, className) {
  if (!node) return null;
  if (node.className === className) return node;
  for (const child of node.children || []) {
    const found = findByClass(child, className);
    if (found) return found;
  }
  return null;
}

function findByClassToken(node, className) {
  if (!node) return null;
  if (typeof node.className === "string" && node.className.split(" ").includes(className)) {
    return node;
  }
  for (const child of node.children || []) {
    const found = findByClassToken(child, className);
    if (found) return found;
  }
  return null;
}

test("renders formatted chip ledger dates", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          {
            id: 9,
            tx_type: "BUY_IN",
            amount: 25,
            display_created_at: "2026-02-06T19:15:23.123Z",
            sort_id: "9",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  assert.ok(list.children.length > 0, "ledger should render at least one row");
  const timeNode = findByClass(list.children[0], "chip-ledger__time");
  assert.ok(timeNode, "time element should be present");
  assert.match(timeNode.textContent, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  assert.notEqual(timeNode.textContent, "", "time element should not be empty");
});

test("renders display_created_at when present", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          {
            id: 10,
            tx_type: "BUY_IN",
            amount: 50,
            display_created_at: "2026-02-06T20:45:11.000Z",
            sort_id: "10",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  const timeNode = findByClass(list.children[0], "chip-ledger__time");
  assert.ok(timeNode, "time element should be present");
  assert.match(timeNode.textContent, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
});

test("parses postgres timestamp formats for ledger dates", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          {
            id: 14,
            tx_type: "BUY_IN",
            amount: 50,
            display_created_at: "2026-02-06 19:00:00+0000",
            sort_id: "14",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  const timeNode = findByClass(list.children[0], "chip-ledger__time");
  assert.ok(timeNode, "time element should be present");
  assert.match(timeNode.textContent, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
});

test("renders ledger when API returns entries instead of items", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        entries: [
          {
            id: 9,
            tx_type: "BUY_IN",
            amount: 25,
            display_created_at: "2026-02-06T19:15:23.123Z",
            sort_id: "9",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  assert.ok(list.children.length > 0, "ledger should render at least one row");
  const timeNode = findByClass(list.children[0], "chip-ledger__time");
  assert.ok(timeNode, "time element should be present");
  assert.match(timeNode.textContent, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
});

test("falls back to created_at when display_created_at is missing", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          {
            id: 12,
            tx_type: "BUY_IN",
            amount: 50,
            created_at: "2026-02-06T20:45:11.000Z",
            sort_id: "12",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  const timeNode = findByClass(list.children[0], "chip-ledger__time");
  assert.ok(timeNode, "time element should be present");
  assert.match(timeNode.textContent, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
});

test("falls back to tx_created_at when display_created_at is missing", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          {
            id: 13,
            tx_type: "BUY_IN",
            amount: 50,
            tx_created_at: "2026-02-06T20:45:11.000Z",
            sort_id: "13",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  const timeNode = findByClass(list.children[0], "chip-ledger__time");
  assert.ok(timeNode, "time element should be present");
  assert.match(timeNode.textContent, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
});

test("renders placeholder when no valid timestamp exists", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          {
            id: 11,
            tx_type: "CASH_OUT",
            amount: -20,
            display_created_at: "not-a-date",
            created_at: "still-not-a-date",
            tx_created_at: "",
            sort_id: "11",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document, logs } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  const timeNode = findByClass(list.children[0], "chip-ledger__time");
  assert.ok(timeNode, "time element should be present");
  assert.equal(timeNode.textContent, "—");
  assert.ok(logs.some(entry => entry.kind === "chips:ledger_invalid_display_timestamp"));
});

test("loads more ledger entries on scroll", async () => {
  const calls = [];
  const firstPage = Array.from({ length: 10 }, (_value, index) => ({
    id: index + 1,
    entry_seq: index + 1,
    tx_type: "BUY_IN",
    amount: 1,
    display_created_at: "2026-02-06T19:00:00.000Z",
    sort_id: String(100 + index),
  }));
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger(options) {
      calls.push(options);
      if (!options || !options.cursor) {
        return Promise.resolve({ items: firstPage, nextCursor: "cursor-1" });
      }
      return Promise.resolve({
        items: [
          {
            id: 99,
            entry_seq: 99,
            tx_type: "CASH_OUT",
            amount: -5,
            display_created_at: "2026-02-05T18:40:00.000Z",
            sort_id: "200",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const scroll = document.getElementById("chipLedgerScroll");
  scroll.clientHeight = 200;
  scroll.scrollTop = 400;
  scroll.dispatchEvent({ type: "scroll" });

  await flush();
  await flush();
  await flush();

  assert.equal(calls.length, 2, "fetchLedger should be called twice");
  assert.equal(calls[0] && calls[0].after, undefined, "first page should not use legacy after");
  assert.equal(calls[1].cursor, "cursor-1", "second page should include cursor");
  const spacer = document.getElementById("chipLedgerSpacer");
  assert.ok(Number.parseInt(spacer.style.height, 10) > firstPage.length * 80, "spacer height should grow");
});

test("shows error tail row and retries on scroll", async () => {
  const realNow = Date.now;
  let now = 0;
  Date.now = () => now;
  const calls = [];
  const firstPage = Array.from({ length: 3 }, (_value, index) => ({
    id: index + 1,
    entry_seq: index + 1,
    tx_type: "BUY_IN",
    amount: 1,
    display_created_at: "2026-02-06T19:00:00.000Z",
    sort_id: String(300 + index),
  }));
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger(options) {
      calls.push(options);
      if (calls.length === 1) {
        return Promise.resolve({ items: firstPage, nextCursor: "cursor-1" });
      }
      if (calls.length === 2) {
        return Promise.reject(new Error("network_error"));
      }
      return Promise.resolve({
        items: [
          {
            id: 99,
            entry_seq: 99,
            tx_type: "CASH_OUT",
            amount: -5,
            display_created_at: "2026-02-05T18:40:00.000Z",
            sort_id: "400",
          },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const scroll = document.getElementById("chipLedgerScroll");
  scroll.clientHeight = 200;
  scroll.scrollTop = 400;
  scroll.dispatchEvent({ type: "scroll" });

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  const errorRow = findByClassToken(list, "chip-ledger__item--status");
  assert.ok(errorRow, "error status row should render");
  assert.match(errorRow.textContent, /Could not load more activity/i);

  now = 1000;
  errorRow.dispatchEvent({ type: "click" });

  await flush();
  await flush();
  await flush();

  const newErrorRow = findByClassToken(list, "chip-ledger__item--status");
  assert.ok(!newErrorRow || !/Could not load more activity/i.test(newErrorRow.textContent), "error row should clear");
  assert.ok(calls.length >= 3, "fetchLedger should retry after error");
  assert.equal(calls[0] && calls[0].after, undefined, "should not use legacy after");
  Date.now = realNow;
});

test("dedupes overlapping items by created_at and entry_seq", async () => {
  const calls = [];
  const firstPage = [
    { id: 1, entry_seq: 10, tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T19:00:00.000Z", sort_id: "500" },
    { id: 2, entry_seq: 9, tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T18:59:00.000Z", sort_id: "499" },
  ];
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger(options) {
      calls.push(options);
      if (!options || !options.cursor) {
        return Promise.resolve({ items: firstPage, nextCursor: "cursor-1" });
      }
      return Promise.resolve({
        items: [
          { id: 2, entry_seq: 9, tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T18:59:00.000Z", sort_id: "499" },
          { id: 3, entry_seq: 8, tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T18:58:00.000Z", sort_id: "498" },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const scroll = document.getElementById("chipLedgerScroll");
  scroll.clientHeight = 200;
  scroll.scrollTop = 400;
  scroll.dispatchEvent({ type: "scroll" });

  await flush();
  await flush();
  await flush();

  const spacer = document.getElementById("chipLedgerSpacer");
  assert.equal(Number.parseInt(spacer.style.height, 10), 4 * 80, "spacer height should match unique items");
  assert.equal(calls.length, 2, "should fetch two pages");
  assert.equal(calls[0] && calls[0].after, undefined, "should not use legacy after");
});

test("sorts by display_created_at then sort_id", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          { id: 1, entry_seq: 1, tx_type: "BUY_IN", amount: 1, description: "Row 10", display_created_at: "2026-02-06T19:00:00.000Z", sort_id: "10" },
          { id: 2, entry_seq: 2, tx_type: "BUY_IN", amount: 1, description: "Row 12", display_created_at: "2026-02-06T19:00:00.000Z", sort_id: "12" },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const spacer = document.getElementById("chipLedgerSpacer");
  assert.ok(
    Number.parseInt(spacer.style.height, 10) >= 2 * 80,
    "spacer height should cover at least all items",
  );
  const list = document.getElementById("chipLedgerList");
  assert.ok(list.children.length > 0, "ledger should render rows");
  var rowHigh = null;
  var rowLow = null;
  for (var i = 0; i < list.children.length; i += 1) {
    var descNode = findByClass(list.children[i], "chip-ledger__desc");
    var text = descNode && descNode.textContent ? descNode.textContent : "";
    if (text.indexOf("Row 12") >= 0) { rowHigh = list.children[i]; }
    if (text.indexOf("Row 10") >= 0) { rowLow = list.children[i]; }
  }
  assert.ok(rowHigh && rowLow, "rows should render");
  var highTop = Number.parseInt(rowHigh.style.top, 10);
  var lowTop = Number.parseInt(rowLow.style.top, 10);
  assert.ok(highTop < lowTop, "higher sort_id should render first");
});

test("sort falls back to created_at and tx_created_at for ordering", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          { id: 1, entry_seq: 1, tx_type: "BUY_IN", amount: 1, description: "Row A", created_at: "2026-02-06T19:00:00.000Z", sort_id: "10" },
          { id: 2, entry_seq: 2, tx_type: "BUY_IN", amount: 1, description: "Row B", tx_created_at: "2026-02-06T20:00:00.000Z", sort_id: "12" },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  var rowHigh = null;
  var rowLow = null;
  for (var i = 0; i < list.children.length; i += 1) {
    var descNode = findByClass(list.children[i], "chip-ledger__desc");
    var text = descNode && descNode.textContent ? descNode.textContent : "";
    if (text.indexOf("Row B") >= 0) { rowHigh = list.children[i]; }
    if (text.indexOf("Row A") >= 0) { rowLow = list.children[i]; }
  }
  if (!rowHigh || !rowLow) {
    rowHigh = list.children[0];
    rowLow = list.children[1];
  }
  var highTop = Number.parseInt(rowHigh.style.top, 10);
  var lowTop = Number.parseInt(rowLow.style.top, 10);
  assert.ok(highTop < lowTop, "entry with later fallback timestamp should render first");
});

test("sort_id tie-breaker works when timestamps missing", async () => {
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({
        items: [
          { id: 1, entry_seq: 1, tx_type: "BUY_IN", amount: 1, created_at: "2026-02-06T19:00:00.000Z", sort_id: "10" },
          { id: 2, entry_seq: 2, tx_type: "BUY_IN", amount: 1, created_at: "2026-02-06T19:00:00.000Z", sort_id: "12" },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const list = document.getElementById("chipLedgerList");
  var highTop = Number.parseInt(list.children[0].style.top, 10);
  var lowTop = Number.parseInt(list.children[1].style.top, 10);
  assert.ok(highTop < lowTop, "higher sort_id should render first on tie");
});

test("dedupes items with null entry_seq using idempotency_key", async () => {
  const calls = [];
  const firstPage = [
    { id: 1, entry_seq: null, idempotency_key: "idem-1", tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T19:00:00.000Z", sort_id: "700" },
    { id: 2, entry_seq: null, idempotency_key: "idem-2", tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T18:59:00.000Z", sort_id: "699" },
  ];
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger(options) {
      calls.push(options);
      if (!options || !options.cursor) {
        return Promise.resolve({ items: firstPage, nextCursor: "cursor-1" });
      }
      return Promise.resolve({
        items: [
          { id: 3, entry_seq: null, idempotency_key: "idem-2", tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T18:59:00.000Z", sort_id: "699" },
          { id: 4, entry_seq: null, idempotency_key: "idem-3", tx_type: "BUY_IN", amount: 1, display_created_at: "2026-02-06T18:58:00.000Z", sort_id: "698" },
        ],
        nextCursor: null,
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  const scroll = document.getElementById("chipLedgerScroll");
  scroll.clientHeight = 200;
  scroll.scrollTop = 400;
  scroll.dispatchEvent({ type: "scroll" });

  await flush();
  await flush();
  await flush();

  const spacer = document.getElementById("chipLedgerSpacer");
  assert.equal(Number.parseInt(spacer.style.height, 10), 4 * 80, "spacer height should match unique items");
  assert.equal(calls.length, 2, "should fetch two pages");
});

test("ledger scroll does not enforce a fixed max-height", () => {
  const normalized = portalCss.replace(/\s+/g, " ");
  assert.ok(!/chip-ledger__scroll\{[^}]*max-height/.test(normalized), "ledger scroll should not cap max-height");
});

test("chip-panel min-height is scoped to page-account", () => {
  const normalized = portalCss.replace(/\s+/g, " ");
  const globalChipPanel = normalized.match(/\.chip-panel\{[^}]*\}/);
  if (globalChipPanel) {
    assert.ok(!/min-height/.test(globalChipPanel[0]), "chip-panel min-height should not be global");
  }
  assert.ok(/\.page-account\s+\.chip-panel\{[^}]*min-height\s*:\s*0/.test(normalized), "chip-panel min-height must be scoped");
});

test("welcome bonus panel hidden attribute is not overridden by account page CSS", () => {
  const normalized = accountHtml.replace(/\s+/g, " ");
  assert.ok(/id="welcomeBonusPanel"\s+hidden/.test(normalized), "welcome bonus panel should be hidden in static HTML");
  assert.ok(/\.account-bonus\[hidden\]\{[^}]*display\s*:\s*none\s*!important/.test(normalized), "account bonus hidden state must override display:grid");
});

test("welcome bonus panel is hidden before backend eligibility resolves", async () => {
  let resolveStatus;
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
    fetchBonusCampaigns() {
      return new Promise(resolve => {
        resolveStatus = resolve;
      });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const panel = document.getElementById("welcomeBonusPanel");
  panel.hidden = false;
  panel.style.display = "";
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();

  assert.equal(panel.hidden, true);
  assert.equal(panel.style.display, "none");

  resolveStatus({ items: [] });
  await flush();
  await flush();

  assert.equal(panel.hidden, true);
  assert.equal(panel.style.display, "none");
});

test("shows generic bonus campaigns from backend eligibility and claims by code", async () => {
  const calls = [];
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1700 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
    fetchBonusCampaigns() {
      calls.push("status");
      return Promise.resolve({
        items: [{
          code: "daily-active-2026",
          title: "Daily bonus",
          description: "Daily active player bonus.",
          eligible: true,
          alreadyClaimed: false,
          amount: 20,
          claimPolicy: "daily",
        }],
      });
    },
    claimBonusCampaign(code) {
      calls.push(`claim:${code}`);
      return Promise.resolve({ claimed: true, code, amount: 20, transactionId: "tx-1" });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();
  await flush();

  assert.deepEqual(calls, ["status"]);
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, false);
  const bonusButton = findByClassToken(document.getElementById("bonusCampaignList"), "account-bonus__btn");
  assert.ok(bonusButton);
  assert.equal(bonusButton.textContent, "Claim +20 CH");
  assert.equal(bonusButton.dataset.bonusCode, "daily-active-2026");

  document.getElementById("bonusCampaignList").dispatchEvent({ type: "click", target: bonusButton, preventDefault() {} });
  await flush();
  await flush();
  await flush();

  assert.deepEqual(calls, ["status", "claim:daily-active-2026", "status"]);
  assert.equal(document.getElementById("accountStatus").textContent, "Bonus added to your account.");
});

test("hides generic bonus panel without success for already claimed account", async () => {
  const calls = [];
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
    fetchBonusCampaigns() {
      calls.push("status");
      return Promise.resolve({
        items: [{
          code: "daily-active-2026",
          eligible: false,
          alreadyClaimed: true,
          amount: 20,
        }],
      });
    },
    claimBonusCampaign() {
      calls.push("claim");
      return Promise.resolve({ claimed: true });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();
  await flush();

  assert.deepEqual(calls, ["status"]);
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, true);
  assert.notEqual(document.getElementById("accountStatus").textContent, "Welcome! 500 CH have been added to your account.");
});

test("successful password recovery opens the authenticated account panel", async () => {
  const user = { id: "00000000-0000-4000-8000-000000000222", user_metadata: { name: "Recovered" }, email: "recovered@example.com" };
  let authListener = null;
  let updatedPassword = null;
  const auth = {
    getCurrentUser: () => Promise.resolve(user),
    onAuthChange(callback) { authListener = callback; },
    updatePassword(password) { updatedPassword = password; return Promise.resolve({ data: { user } }); },
  };
  const chipsClient = {
    fetchBalance: () => Promise.resolve({ balance: 10 }),
    fetchLedger: () => Promise.resolve({ items: [], nextCursor: null }),
    fetchBonusCampaigns: () => Promise.resolve({ items: [] }),
  };
  const { windowObj, document } = buildContext(chipsClient, { auth });
  const context = vm.createContext({ window: windowObj, document, requestAnimationFrame: windowObj.requestAnimationFrame, CustomEvent: function() {} });
  vm.runInContext(source, context);
  await flush();

  authListener("PASSWORD_RECOVERY", user);
  const recoveryForm = document.getElementById("passwordRecoveryForm");
  document.getElementById("recoveryPassword").value = "new-password-123";
  document.getElementById("recoveryPasswordConfirm").value = "new-password-123";
  recoveryForm.dispatchEvent({ type: "submit", preventDefault() {} });
  await flush();
  await flush();

  assert.equal(updatedPassword, "new-password-123");
  assert.equal(recoveryForm.hidden, true);
  assert.equal(document.getElementById("authForms").hidden, true);
  assert.equal(document.getElementById("accountPanel").hidden, false);
  assert.equal(windowObj.location.hash, "accountPanel");
  assert.equal(document.getElementById("recoveryPassword").value, "");
  assert.equal(document.getElementById("recoveryPasswordConfirm").value, "");
});

test("does not auto-claim generic bonus after eligible status", async () => {
  const calls = [];
  const chipsClient = {
    fetchBalance() {
      return Promise.resolve({ balance: 1200 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
    fetchBonusCampaigns() {
      calls.push("status");
      return Promise.resolve({
        items: [{
          code: "daily-active-2026",
          title: "Daily bonus",
          eligible: true,
          alreadyClaimed: false,
          amount: 20,
        }],
      });
    },
    claimBonusCampaign() {
      calls.push("claim");
      return Promise.resolve({ claimed: true });
    },
  };
  const { windowObj, document } = buildContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function() {},
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  assert.deepEqual(calls, ["status"]);
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, false);
  assert.notEqual(document.getElementById("accountStatus").textContent, "Welcome! 500 CH have been added to your account.");
});

test("shows an email confirmation state when signup creates a user without a session", async () => {
  const auth = {
    getCurrentUser: () => Promise.resolve(null),
    onAuthChange() {},
    signUp: () => Promise.resolve({ data: { user: { id: "pending-user" }, session: null } }),
  };
  const chipsClient = {
    fetchBalance: () => Promise.resolve({ balance: 0 }),
    fetchLedger: () => Promise.resolve({ items: [], nextCursor: null }),
    fetchBonusCampaigns: () => Promise.resolve({ items: [] }),
  };
  const { windowObj, document } = buildContext(chipsClient, { auth });
  vm.runInContext(source, vm.createContext({ window: windowObj, document, requestAnimationFrame: windowObj.requestAnimationFrame, CustomEvent: function() {} }));
  await flush();

  document.getElementById("signupEmail").value = "new@example.com";
  document.getElementById("signupPassword").value = "password-123";
  document.getElementById("signupPasswordConfirm").value = "password-123";
  document.getElementById("signupForm").dispatchEvent({ type: "submit", preventDefault() {} });
  await flush();

  assert.equal(document.getElementById("signupConfirmation").hidden, false);
  assert.equal(document.getElementById("authForms").hidden, true);
  assert.match(document.getElementById("signupConfirmationMessage").textContent, /new@example\.com/);
  assert.equal(document.getElementById("accountPanel").hidden, true);
  assert.equal(document.getElementById("accountStatus").dataset.tone, "success");
});

test("chip history pagination shows total pages and jumps to the last page", async () => {
  const calls = [];
  const chipsClient = {
    fetchBalance: () => Promise.resolve({ balance: 100 }),
    fetchLedger(options) {
      calls.push(options);
      const page = options.page || 1;
      return Promise.resolve({
        items: [{ entry_seq: page, sort_id: String(100 - page), amount: 1, tx_type: "MINT", display_created_at: "2026-07-13T10:00:00Z" }],
        pagination: { page, limit: options.limit, total: 96, totalPages: 10 },
        nextCursor: null,
      });
    },
    fetchBonusCampaigns: () => Promise.resolve({ items: [] }),
  };
  const { windowObj, document } = buildContext(chipsClient, { pagination: true });
  vm.runInContext(source, vm.createContext({ window: windowObj, document, requestAnimationFrame: windowObj.requestAnimationFrame, CustomEvent: function() {} }));
  await flush();
  await flush();

  assert.equal(document.getElementById("chipLedgerPage").textContent, "Page 1 of 10");
  assert.ok(document.getElementById("chipLedgerPages").children.some(node => node.textContent === "10"));
  document.getElementById("chipLedgerLast").dispatchEvent({ type: "click" });
  await flush();
  await flush();

  assert.equal(calls.at(-1).page, 10);
  assert.equal(calls.at(-1).limit, 10);
  assert.equal(document.getElementById("chipLedgerPage").textContent, "Page 10 of 10");
});


async function deletionHarness(replies, options = {}) {
 const user={id:'00000000-0000-4000-8000-000000000111',user_metadata:{},email:'fixture@example.test'};
 const calls=[];let signedOut=0;
 const client={auth:{getSession:async()=>({data:{session:{access_token:'fixture-token',user}}}),signOut:async()=>{signedOut++;}}};
 let authChanged;
 const auth={getCurrentUser:async()=>options.signedOut?null:user,onAuthChange:fn=>{authChanged=fn;},getClient:()=>client};
 const chips={fetchBalance:async()=>({balance:0}),fetchLedger:async()=>({items:[]}),fetchBonusCampaigns:async()=>({items:[]})};
 const h=buildContext(chips,{auth});
 const info=createElement('section','account-deletion');h.document.__nodes.set('account-deletion',info);
 if(options.mobile)h.windowObj.MOBILE_POKER_CONFIG={};
 h.windowObj.location.hash=options.hash||'';
 const events={};h.windowObj.addEventListener=(name,fn)=>{events[name]=fn;};
 const button=h.document.getElementById('deleteAccountButton');let scrolled=0;button.scrollIntoView=()=>{scrolled++;};
 const dialog=h.document.getElementById('accountDeletionDialog');
 dialog.showModal=()=>{dialog.open=true;};dialog.close=()=>{dialog.open=false;};
 h.windowObj.confirm=()=>{throw Error('native confirm must not be called');};
 h.windowObj.fetch=async(url,options)=>{
  if(url!=='/.netlify/functions/account-delete')return {ok:true,status:200,json:async()=>({})};
  calls.push({method:options.method,body:options.body});const reply=replies.shift();
  if(reply instanceof Error)throw reply;
  return {status:reply.status,json:async()=>reply.body};
 };
 vm.runInContext(source,vm.createContext({window:h.windowObj,document:h.document,CustomEvent:function(){}}));
 await flush();await flush();
 const click=id=>h.document.getElementById(id).dispatchEvent({type:'click',preventDefault(){}});
 return {...h,dialog,calls,click,info,scrolled:()=>scrolled,changeUser:value=>authChanged('SIGNED_IN',value?user:null),hashChange:()=>events.hashchange(),signedOut:()=>signedOut};
}

test('deletion modal cancels without POST, traps keyboard and restores safe focus',async()=>{
 const h=await deletionHarness([{status:404}]);h.click('deleteAccountButton');await flush();await flush();
 assert.equal(h.dialog.open,true);assert.equal(h.document.activeElement.id,'accountDeletionCancel');
 h.document.getElementById('accountDeletionClose').focus();
 h.dialog.dispatchEvent({type:'keydown',key:'Tab',shiftKey:true,preventDefault(){}});
 assert.equal(h.document.activeElement.id,'accountDeletionConfirmButton');
 h.dialog.dispatchEvent({type:'keydown',key:'Tab',shiftKey:false,preventDefault(){}});
 assert.equal(h.document.activeElement.id,'accountDeletionClose');
 h.dialog.dispatchEvent({type:'keydown',key:'Escape',preventDefault(){}});await flush();
 assert.equal(h.dialog.open,false);assert.deepEqual(h.calls.map(x=>x.method),['GET']);
 assert.equal(h.document.activeElement.id,'deleteAccountButton');assert.equal(h.signedOut(),0);
 for(const id of ['accountDeletionCancel','accountDeletionClose']){
  const c=await deletionHarness([{status:404}]);c.click('deleteAccountButton');await flush();await flush();c.click(id);await flush();assert.deepEqual(c.calls.map(x=>x.method),['GET']);
 }
});

test('modal confirmation sends exactly one POST and reconciles a lost response',async()=>{
 const h=await deletionHarness([{status:404},new Error('lost response'),{status:200,body:{requestId:'durable'}}]);
 h.click('deleteAccountButton');h.click('deleteAccountButton');await flush();await flush();
 h.click('accountDeletionConfirmButton');h.click('accountDeletionConfirmButton');await flush();await flush();
 assert.deepEqual(h.calls.map(x=>x.method),['GET','POST','GET']);
 assert.deepEqual(JSON.parse(h.calls[1].body),{confirmation:'DELETE_ACCOUNT',acknowledgeForfeiture:true});assert.equal(h.signedOut(),1);
});

test('existing durable deletion skips confirmation and POST',async()=>{
 const h=await deletionHarness([{status:200,body:{requestId:'already-saved'}}]);h.click('deleteAccountButton');await flush();await flush();
 assert.equal(h.dialog.open,undefined);assert.deepEqual(h.calls.map(x=>x.method),['GET']);assert.equal(h.signedOut(),1);
});

test('uncertain deletion retry retains consent without reopening modal',async()=>{
 const h=await deletionHarness([{status:404},new Error('lost'),{status:404},{status:404},{status:202,body:{requestId:'saved'}}]);
 h.click('deleteAccountButton');await flush();await flush();h.click('accountDeletionConfirmButton');await flush();await flush();
 assert.equal(h.signedOut(),0);h.dialog.showModal=()=>{throw Error('must not ask again');};h.click('deleteAccountButton');await flush();await flush();
 assert.deepEqual(h.calls.map(x=>x.method),['GET','POST','GET','GET','POST']);assert.equal(h.signedOut(),1);
});

async function avatarPickerHarness(){
 const {PUBLIC_AVATAR_VARIANTS}=await import('../shared/profile-avatar-projection.mjs');
 let user={id:'00000000-0000-4000-8000-000000000111'},authChanged,allowed=PUBLIC_AVATAR_VARIANTS.slice(0,6),profile={handle:'fixture',displayName:'Fixture',avatarVariant:PUBLIC_AVATAR_VARIANTS[0],avatarRevision:1};
 const auth={getCurrentUser:async()=>user,onAuthChange:fn=>{authChanged=fn;}};
 const h=buildContext(null,{auth});const events=new Map(),writes=[];
 h.document.addEventListener=(type,fn)=>{const list=events.get(type)||[];list.push(fn);events.set(type,list);};
 h.document.dispatchEvent=event=>{for(const fn of events.get(event.type)||[])fn(event);};
 const originalCreate=h.document.createElement;
 h.document.createElement=tag=>{const node=originalCreate(tag);Object.defineProperty(node,'lastChild',{get(){return node.children.at(-1);}});return node;};
 for(const id of ['arcadeAvatarGallery','publicAvatarSave','publicAvatarSaveLabel','publicAvatarStatus','publicProfileEditor','publicDisplayName','publicHandle','publicProfileUrl'])h.document.__nodes.set(id,createElement('div',id));
 const gallery=h.document.getElementById('arcadeAvatarGallery');Object.defineProperty(gallery,'textContent',{get(){return '';},set(){gallery.children.length=0;}});
 gallery.querySelector=selector=>gallery.children.flatMap(button=>button.children).find(node=>'.'+node.className===selector)||null;
 h.windowObj.I18N={t:key=>key};h.windowObj.ArcadeAvatars={variants:PUBLIC_AVATAR_VARIANTS,url:v=>'/avatars/'+v};
 h.windowObj.ArcadeTerms={getAvatarVariants:owner=>user&&owner===user.id?allowed:[],refresh(){},open(){}};
 h.windowObj.ProfileClient={getMe:async()=>profile,clear(){},applyAvatar(){},updateMe:(payload,guard)=>new Promise((resolve,reject)=>{writes.push({payload,guard,resolve:result=>{if(!guard.isCurrent())return reject({code:'stale_profile'});profile=result;h.document.dispatchEvent({type:'profile:updated',detail:result});resolve(result);},reject});})};
 vm.runInContext(source,vm.createContext({window:h.windowObj,document:h.document,requestAnimationFrame:h.windowObj.requestAnimationFrame,setTimeout,clearTimeout,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options&&options.detail;}}}));await flush();await flush();
 const get=id=>h.document.getElementById(id),click=variant=>gallery.children.find(b=>b.title===variant).dispatchEvent({type:'click'});
 return {...h,writes,variants:PUBLIC_AVATAR_VARIANTS,get,click,save:()=>get('publicAvatarSave').dispatchEvent({type:'click'}),selected:()=>gallery.children.find(b=>b.attributes['aria-pressed']==='true')?.title,
  setPolicy:count=>{allowed=PUBLIC_AVATAR_VARIANTS.slice(0,count);h.document.dispatchEvent({type:'profile:terms-status'});},
  setProfile:value=>{profile=value;h.document.dispatchEvent({type:'profile:updated',detail:value});},
  switchUser:()=>{user={id:'00000000-0000-4000-8000-000000000222'};profile={handle:'second',avatarVariant:PUBLIC_AVATAR_VARIANTS[0],avatarRevision:5};authChanged('SIGNED_IN',user);},
  logout:()=>{user=null;authChanged('SIGNED_OUT',null);}};
}

test('avatar picker selects locally, preserves draft across language/policy refresh and respects OFF/ON',async()=>{
 const h=await avatarPickerHarness();assert.equal(h.get('arcadeAvatarGallery').children.length,6);assert.equal(h.get('publicAvatarSave').disabled,true);
 h.click(h.variants[1]);h.click(h.variants[2]);assert.equal(h.writes.length,0);assert.equal(h.selected(),h.variants[2]);assert.equal(h.get('publicAvatarSave').disabled,false);
 h.document.dispatchEvent({type:'langchange'});assert.equal(h.selected(),h.variants[2]);
 h.setPolicy(0);assert.equal(h.get('publicAvatarSave').disabled,true);h.setPolicy(6);assert.equal(h.selected(),h.variants[2]);
 h.setPolicy(16);assert.equal(h.get('arcadeAvatarGallery').children.length,16);h.click(h.variants[10]);h.setPolicy(6);assert.equal(h.selected(),h.variants[0]);assert.equal(h.get('publicAvatarSave').disabled,true);assert.equal(h.writes.length,0);
});
test('avatar picker sends one explicit save and commits only after success',async()=>{
 const h=await avatarPickerHarness();h.click(h.variants[1]);h.save();h.save();assert.equal(h.writes.length,1);assert.deepEqual(JSON.parse(JSON.stringify(h.writes[0].payload)),{avatarVariant:h.variants[1],expectedRevision:1});assert.equal(h.get('publicAvatarSave').disabled,true);assert.equal(h.get('publicAvatarSaveLabel').textContent,'arcadeAvatarSaving');
 h.writes[0].resolve({handle:'fixture',avatarVariant:h.variants[1],avatarRevision:2});await flush();await flush();assert.equal(h.get('publicAvatarSave').disabled,true);assert.equal(h.get('publicAvatarStatus').textContent,'arcadeAvatarSaved');assert.equal(h.selected(),h.variants[1]);
});
test('avatar picker keeps the selection after failure and retries only on confirmation',async()=>{
 const h=await avatarPickerHarness();h.click(h.variants[1]);h.save();h.writes[0].reject({code:'network_error'});await flush();assert.equal(h.selected(),h.variants[1]);assert.equal(h.get('publicAvatarSave').disabled,false);assert.equal(h.get('publicAvatarStatus').textContent,'arcadeAvatarSaveError');assert.equal(h.writes.length,1);h.save();assert.equal(h.writes.length,2);
 h.writes[1].resolve({avatarVariant:h.variants[1],avatarRevision:2});await flush();
});
test('avatar picker ignores a response after account switch or logout',async()=>{
 for(const action of ['switchUser','logout']){const h=await avatarPickerHarness();h.click(h.variants[1]);h.save();h[action]();await flush();h.writes[0].resolve({avatarVariant:h.variants[1],avatarRevision:2});await flush();assert.equal(h.get('publicAvatarSave').disabled,true);assert.notEqual(h.selected(),h.variants[1]);}
});
test('avatar picker preserves intent but refreshes revision after conflict or a profile change in flight',async()=>{
 for(const reason of ['stale_avatar_revision','profile_changed']){const h=await avatarPickerHarness();h.click(h.variants[1]);h.save();h.setProfile({avatarVariant:h.variants[2],avatarRevision:3});if(reason==='stale_avatar_revision')h.writes[0].reject({code:reason});else h.writes[0].resolve({avatarVariant:h.variants[1],avatarRevision:2});await flush();await flush();assert.equal(h.selected(),h.variants[1]);assert.equal(h.get('publicAvatarStatus').textContent,'arcadeAvatarConflict');h.save();assert.equal(h.writes[1].payload.expectedRevision,3);h.writes[1].resolve({avatarVariant:h.variants[1],avatarRevision:4});await flush();}
});
test('avatar write binds the token before HTTP and suppresses obsolete profile publication',async()=>{
 const clientSource=await readFile(path.join(repoRoot,'js/profile-client.js'),'utf8');
 for(const race of ['token','response']){
  let user='account-a',release,valid=true,requests=0,published=0;
  const window={SupabaseAuth:{getCurrentUser:async()=>({id:user})},SupabaseAuthBridge:{getAccessToken:()=>race==='token'?new Promise(resolve=>{release=resolve;}):Promise.resolve('e30.'+Buffer.from(JSON.stringify({sub:'account-a'})).toString('base64url')+'.sig')}};
  vm.runInNewContext(clientSource,{window,document:{dispatchEvent(){published++;}},atob:globalThis.atob,CustomEvent:class{},fetch:async()=>{requests++;if(race==='token')return {ok:true,json:async()=>({avatarVariant:'fox-blue',avatarRevision:2})};return new Promise(resolve=>{release=()=>resolve({ok:true,json:async()=>({avatarVariant:'fox-blue',avatarRevision:2})});});}});
  const saving=window.ProfileClient.updateMe({avatarVariant:'fox-blue',expectedRevision:1},{userId:'account-a',isCurrent:()=>valid});await flush();
  if(race==='token'){user='account-b';release('e30.'+Buffer.from(JSON.stringify({sub:'account-b'})).toString('base64url')+'.sig');}else{valid=false;release();}
  await assert.rejects(()=>saving);assert.equal(requests,race==='token'?0:1);assert.equal(published,0);
 }
});


test('initial deletion GET failure never implies a submitted request',async()=>{
 for(const reply of [{status:503},new Error('offline'),{status:200,body:{}}]){
  const h=await deletionHarness([reply]);h.click('deleteAccountButton');await flush();await flush();
  assert.deepEqual(h.calls.map(x=>x.method),['GET']);assert.equal(h.signedOut(),0);assert.ok(!h.dialog.open);
  assert.match(h.document.getElementById('deleteAccountNote').textContent,/No deletion request was sent by this attempt/);
 }
});
test('uncertain POST remains uncertain even when a later status lookup fails',async()=>{
 const h=await deletionHarness([{status:404},new Error('lost'),{status:404},{status:503}]);
 h.click('deleteAccountButton');await flush();await flush();h.click('accountDeletionConfirmButton');await flush();await flush();
 h.click('deleteAccountButton');await flush();await flush();
 assert.deepEqual(h.calls.map(x=>x.method),['GET','POST','GET','GET']);
 assert.match(h.document.getElementById('deleteAccountNote').textContent,/could not confirm receipt/);
 assert.equal(h.signedOut(),0);
});
test('external deletion entry is signed-out WWW only and signed-in hash focuses the sole action without requests',async()=>{
 for(const mobile of [false,true]){
  const h=await deletionHarness([],{signedOut:true,mobile,hash:'#account-deletion'});
  assert.equal(h.info.hidden,mobile);h.changeUser(true);await flush();assert.equal(h.info.hidden,true);
  assert.equal(h.scrolled(),mobile?0:1);assert.deepEqual(h.calls,[]);
  if(!mobile){assert.equal(h.document.activeElement.id,'deleteAccountButton');assert.equal(h.windowObj.location.hash,'#account-deletion');}
  h.changeUser(false);await flush();assert.equal(h.info.hidden,mobile);
 }
 const h=await deletionHarness([],{hash:'#account-deletion'});assert.equal(h.info.hidden,true);assert.equal(h.scrolled(),1);
 h.windowObj.location.hash='';h.hashChange();h.windowObj.location.hash='#account-deletion';h.hashChange();assert.equal(h.scrolled(),2);assert.deepEqual(h.calls,[]);
});


test('Google is the seventeenth ordinary choice and Arcade remains selectable without withdrawing consent',async()=>{
 const h=await avatarPickerHarness();h.windowObj.ProfileGooglePhoto={getChoice:()=>({type:'uploaded',url:'synthetic-preview'}),isArcadeSelectionLocked:()=>false};
 h.setPolicy(16);h.setProfile({handle:'fixture',avatarVariant:h.variants[0],avatar:{type:'uploaded'},avatarRevision:2});
 assert.equal(h.get('arcadeAvatarGallery').children.length,17);assert.equal(h.get('arcadeAvatarGallery').children.find(b=>b.attributes['aria-pressed']==='true').dataset.variant,'google');
 const google=h.get('arcadeAvatarGallery').children.find(b=>b.dataset.variant==='google');assert.equal(google.children.length,3);assert.equal(google.lastChild.textContent,'arcadeAvatarCurrent');
 assert.equal(h.get('arcadeAvatarGallery').children.filter(b=>b.attributes['aria-pressed']==='true').length,1);
 h.click(h.variants[1]);assert.equal(h.selected(),h.variants[1]);h.save();assert.equal(h.writes.length,1);
 h.writes[0].resolve({handle:'fixture',avatarVariant:h.variants[1],avatar:{type:'default',variant:h.variants[1]},avatarRevision:3});
 h.windowObj.ProfileGooglePhoto.load=async()=>{};await flush();await flush();
 assert.equal(h.selected(),h.variants[1]);assert.equal(h.get('arcadeAvatarGallery').children.length,17);
});


test('Saving Arcade keeps the same Google tile and ends saving before a delayed status GET',async()=>{
 const h=await avatarPickerHarness();let release,loading=false;const choice={type:'uploaded',url:'synthetic-preview'};
 h.windowObj.ProfileGooglePhoto={getChoice:(_id,display)=>!loading||display?choice:null,isArcadeSelectionLocked:()=>loading,load:()=>{loading=true;h.document.dispatchEvent({type:'profile:photo-status'});return new Promise(resolve=>{release=()=>{loading=false;h.document.dispatchEvent({type:'profile:photo-status'});resolve();};});}};
 h.setPolicy(16);h.setProfile({handle:'fixture',avatarVariant:h.variants[0],avatar:{type:'uploaded'},avatarRevision:2});
 const gallery=h.get('arcadeAvatarGallery'),google=gallery.children.find(b=>b.dataset.variant==='google'),image=google.children[0],first=gallery.children[0];
 h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);assert.equal(gallery.children[0],first);
 h.click(h.variants[1]);h.save();assert.equal(h.get('publicAvatarSaveLabel').textContent,'arcadeAvatarSaving');
 h.writes[0].resolve({handle:'fixture',avatarVariant:h.variants[1],avatar:{type:'default',variant:h.variants[1]},avatarRevision:3});await flush();await flush();
 assert.equal(loading,true);assert.equal(h.get('publicAvatarSaveLabel').textContent,'arcadeAvatarSet');assert.equal(h.get('publicAvatarStatus').textContent,'arcadeAvatarSaved');
 assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);assert.equal(google.children[0],image);assert.equal(google.disabled,true);
 release();await flush();assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);assert.equal(google.disabled,false);
 h.logout();await flush();assert.equal(gallery.children.length,0);
});


test('Re-signing the same Google object preserves the live image and its expiry timer',async()=>{
 const h=await avatarPickerHarness();let choice={type:'uploaded',url:'https://stage.test/object/photo?token=first'};let applies=0;
 h.windowObj.ProfileGooglePhoto={getChoice:()=>choice,isArcadeSelectionLocked:()=>false};
 h.windowObj.ProfileClient.applyAvatar=(node,profile)=>{if(!node)return;applies++;if(profile){node.dataset.avatarUrl=profile.avatar.url;node.profileAvatarExpiry=applies;}else delete node.dataset.avatarUrl;};
 h.setPolicy(16);h.setProfile({handle:'fixture',avatarVariant:h.variants[0],avatar:{type:'uploaded'},avatarRevision:2});
 const tile=h.get('arcadeAvatarGallery').children.find(b=>b.dataset.variant==='google'),image=tile.children[0],deadline=image.profileAvatarExpiry,initial=applies;
 choice={type:'uploaded',url:'https://stage.test/object/photo?token=second'};h.document.dispatchEvent({type:'profile:photo-status'});
 assert.equal(applies,initial);assert.equal(image.dataset.avatarUrl,'https://stage.test/object/photo?token=first');assert.equal(image.profileAvatarExpiry,deadline);
 delete image.dataset.avatarUrl;h.document.dispatchEvent({type:'profile:photo-status'});
 assert.equal(applies,initial+1);assert.equal(image.dataset.avatarUrl,choice.url);
 choice={type:'uploaded',url:'https://stage.test/object/replacement?token=third'};h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(applies,initial+2,'a different copy replaces the prior image');
 assert.equal(h.get('arcadeAvatarGallery').children.find(b=>b.dataset.variant==='google'),tile);
});


test('One Google click during revalidation preserves draft while Save waits for verified status and Terms',async()=>{
 const h=await avatarPickerHarness();let pending=false;const choice={type:'uploaded',url:'synthetic-preview'};
 h.windowObj.ProfileGooglePhoto={getChoice:(_id,display)=>!pending||display?choice:null,isArcadeSelectionLocked:(_id,display)=>pending&&!display};
 h.setPolicy(16);h.setProfile({handle:'fixture',avatarVariant:h.variants[0],avatar:{type:'default'},avatarRevision:2});
 const gallery=h.get('arcadeAvatarGallery'),google=gallery.children.find(b=>b.dataset.variant==='google');pending=true;h.document.dispatchEvent({type:'profile:photo-status'});
 google.dispatchEvent({type:'click'});assert.equal(google.attributes['aria-pressed'],'true');assert.equal(h.get('publicAvatarSave').disabled,true);assert.equal(h.writes.length,0);
 pending=false;h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);assert.equal(google.attributes['aria-pressed'],'true');assert.equal(h.get('publicAvatarSave').disabled,false);
 const getVariants=h.windowObj.ArcadeTerms.getAvatarVariants;let ready=false;h.windowObj.ArcadeTerms.isReady=()=>ready;h.windowObj.ArcadeTerms.getAvatarVariants=(user,display)=>ready||display?getVariants(user):[];
 h.document.dispatchEvent({type:'profile:terms-status'});assert.equal(gallery.children.length,17);assert.equal(h.get('publicAvatarSave').disabled,true);
 ready=true;h.document.dispatchEvent({type:'profile:terms-status'});assert.equal(gallery.children.length,17);assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);assert.equal(h.get('publicAvatarSave').disabled,false);
 delete h.windowObj.ArcadeTerms;h.document.dispatchEvent({type:'profile:terms-status'});assert.equal(h.get('publicAvatarSave').disabled,true);h.save();assert.equal(h.writes.length,0);
});


test('An unresolved photo status adds no Google tile, so the catalog keeps its count and images (#1309)',async()=>{
 const h=await avatarPickerHarness();let presentation={state:'pending',avatar:null};h.windowObj.ProfileGooglePhoto={getPresentation:()=>presentation,getChoice:()=>null,isArcadeSelectionLocked:()=>false};
 h.setPolicy(6);const gallery=h.get('arcadeAvatarGallery');assert.equal(gallery.children.length,6);const first=gallery.children[0];
 presentation=null;h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.length,6);assert.equal(gallery.children[0],first);
 presentation={state:'pending',avatar:null};h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children[0],first);
 // A Google photo already in use keeps a stable placeholder tile while its status is still loading.
 h.setProfile({handle:'first',avatarVariant:h.variants[0],avatarRevision:4,avatar:{type:'uploaded'}});assert.equal(gallery.children.length,7);const google=gallery.children.find(b=>b.dataset.variant==='google');
 assert.equal(google.children[0].dataset.avatarLoading,'true');assert.equal(google.disabled,true);
 presentation=null;h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);
});

test('Google pending, ready and unavailable states update the same tile and preserve the sixteen catalog choices',async()=>{
 const h=await avatarPickerHarness();let presentation={state:'pending',avatar:null,copyKnown:true};h.windowObj.ProfileGooglePhoto={getPresentation:()=>presentation,getChoice:()=>presentation&&presentation.state==='ready'?presentation.avatar:null,isArcadeSelectionLocked:()=>false};
 h.setPolicy(16);const gallery=h.get('arcadeAvatarGallery');assert.equal(gallery.children.length,17);const initialGoogle=gallery.children.find(b=>b.dataset.variant==='google');h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),initialGoogle);
 const google=gallery.children.find(b=>b.dataset.variant==='google'),image=google.children[0],catalog=gallery.children.filter(b=>b!==google);
 assert.equal(gallery.children.length,17);assert.equal(image.dataset.avatarLoading,'true');assert.equal(google.attributes['data-saved'],'false');assert.equal(google.disabled,true);
 presentation={state:'ready',avatar:{type:'uploaded',url:'synthetic-confirmed'}};h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);assert.ok(catalog.every(b=>gallery.children.includes(b)));assert.equal(google.disabled,false);
 presentation={state:'unavailable',avatar:null};h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.find(b=>b.dataset.variant==='google'),google);assert.equal(image.dataset.avatarLoading,undefined);assert.equal(image.textContent,'—');assert.equal(google.disabled,true);assert.equal(gallery.children.filter(b=>b.attributes['aria-pressed']==='true').length,1);
 presentation=null;h.document.dispatchEvent({type:'profile:photo-status'});assert.equal(gallery.children.length,16);
});

function buildAccountReadContext(chipsClient, options = {}) {
  const h = buildContext(chipsClient, options);
  const docListeners = new Map();
  h.document.addEventListener = (type, handler) => {
    const list = docListeners.get(type) || [];
    list.push(handler);
    docListeners.set(type, list);
  };
  h.document.removeEventListener = (type, handler) => {
    const list = (docListeners.get(type) || []).filter(item => item !== handler);
    docListeners.set(type, list);
  };
  h.document.dispatchEvent = (event) => {
    const list = docListeners.get(event?.type) || [];
    list.forEach(handler => handler(event));
  };
  for (const id of [
    "publicProfileEditor",
    "publicDisplayName",
    "publicHandle",
    "publicProfileUrl",
    "publicProfileSave",
    "publicProfileSaveLabel",
    "publicProfileSaveStatus",
  ]) {
    h.document.__nodes.set(id, createElement("div", id));
  }
  return h;
}

test("with ChipsClient.fetchTopbarSnapshot returning {balance: 42, poker: null}, balance renders 42 and fetchBalance is NOT called; ProfileClient.getMe called only with {includePoker:true} on entry", async () => {
  let fetchBalanceCalls = 0;
  let topbarSnapshotCalls = 0;
  const getMeCalls = [];

  const chipsClient = {
    fetchTopbarSnapshot() {
      topbarSnapshotCalls++;
      return Promise.resolve({ balance: 42, poker: null });
    },
    fetchBalance() {
      fetchBalanceCalls++;
      return Promise.resolve({ balance: 999 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
  };

  const { windowObj, document } = buildAccountReadContext(chipsClient);
  windowObj.ProfileClient = {
    getMe(force, options) {
      getMeCalls.push({ force, options });
      return Promise.resolve({
        handle: "tester",
        displayName: "Tester",
        poker: { tables: [] },
      });
    },
  };

  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function (type, opts) {
      this.type = type;
      this.detail = opts && opts.detail;
    },
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  assert.equal(document.getElementById("chipBalanceValue").textContent, "42");
  assert.equal(fetchBalanceCalls, 0, "fetchBalance must not be called when fetchTopbarSnapshot succeeds");
  assert.ok(topbarSnapshotCalls > 0, "fetchTopbarSnapshot should be called");
  assert.ok(getMeCalls.length > 0, "ProfileClient.getMe should be called");
  assert.ok(
    getMeCalls.every(call => call.options && call.options.includePoker === true),
    "ProfileClient.getMe must be called only with {includePoker:true} on entry"
  );
});

test("fetchTopbarSnapshot rejects (e.g. {code:'not_authenticated'}) -> fetchBalance is called and its balance renders (panel stays visible)", async () => {
  let fetchBalanceCalls = 0;
  let topbarSnapshotCalls = 0;

  const chipsClient = {
    fetchTopbarSnapshot() {
      topbarSnapshotCalls++;
      return Promise.reject({ code: "not_authenticated" });
    },
    fetchBalance() {
      fetchBalanceCalls++;
      return Promise.resolve({ balance: 84 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
  };

  const { windowObj, document } = buildAccountReadContext(chipsClient);
  windowObj.ProfileClient = {
    getMe(force, options) {
      return Promise.resolve({
        handle: "tester",
        displayName: "Tester",
      });
    },
  };

  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function (type, opts) {
      this.type = type;
      this.detail = opts && opts.detail;
    },
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  assert.equal(document.getElementById("chipBalanceValue").textContent, "84");
  assert.equal(fetchBalanceCalls, 1, "fetchBalance must be called after snapshot rejection");
  assert.equal(document.getElementById("chipPanel").hidden, false, "chipPanel must stay visible");
});

test("getMe with includePoker rejects with {code:'server_error'} -> base getMe fallback renders the profile", async () => {
  const getMeCalls = [];

  const chipsClient = {
    fetchTopbarSnapshot() {
      return Promise.resolve({ balance: 42, poker: null });
    },
    fetchBalance() {
      return Promise.resolve({ balance: 42 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
  };

  const { windowObj, document } = buildAccountReadContext(chipsClient);
  windowObj.ProfileClient = {
    getMe(force, options) {
      getMeCalls.push({ force, options });
      if (options && options.includePoker) {
        return Promise.reject({ code: "server_error" });
      }
      return Promise.resolve({
        handle: "fallbackuser",
        displayName: "Fallback User",
      });
    },
  };

  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function (type, opts) {
      this.type = type;
      this.detail = opts && opts.detail;
    },
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  assert.equal(document.getElementById("publicDisplayName").textContent, "Fallback User");
  assert.equal(document.getElementById("publicHandle").textContent, "@fallbackuser");
  assert.equal(document.getElementById("publicProfileEditor").hidden, false);
  const pokerCall = getMeCalls.find(c => c.options && c.options.includePoker);
  const baseCall = getMeCalls.find(c => !c.options || !c.options.includePoker);
  assert.ok(pokerCall, "getMe should be called with includePoker:true first");
  assert.ok(baseCall, "getMe should fall back to base read without includePoker");
});

test("dispatching chips:tx-complete calls fetchBalance", async () => {
  let fetchBalanceCalls = 0;

  const chipsClient = {
    fetchTopbarSnapshot() {
      return Promise.resolve({ balance: 42, poker: null });
    },
    fetchBalance() {
      fetchBalanceCalls++;
      return Promise.resolve({ balance: 100 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
  };

  const { windowObj, document } = buildAccountReadContext(chipsClient);
  windowObj.ProfileClient = {
    getMe(force, options) {
      return Promise.resolve({
        handle: "tester",
        displayName: "Tester",
      });
    },
  };

  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function (type, opts) {
      this.type = type;
      this.detail = opts && opts.detail;
    },
  });
  vm.runInContext(source, context);

  await flush();
  await flush();
  await flush();

  assert.equal(document.getElementById("chipBalanceValue").textContent, "42");
  assert.equal(fetchBalanceCalls, 0, "initial entry should not call fetchBalance");

  document.dispatchEvent({ type: "chips:tx-complete" });

  await flush();
  await flush();
  await flush();

  assert.equal(fetchBalanceCalls, 1, "dispatching chips:tx-complete must call fetchBalance");
  assert.equal(document.getElementById("chipBalanceValue").textContent, "100");
});

test("account welcome bonus handles pending, one-time granted confirmation, stale identity, and pending_recovery via GET", async () => {
  const userId = "00000000-0000-4000-8000-000000000111";
  let currentBalance = 0;
  let campaignItems = [];
  let balanceCalls = 0;
  let campaignReads = 0;
  let claims = 0;

  const chipsClient = {
    fetchBalance() {
      balanceCalls += 1;
      return Promise.resolve({ balance: currentBalance });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
    fetchBonusCampaigns() {
      campaignReads += 1;
      return Promise.resolve({ items: campaignItems });
    },
    claimBonusCampaign() {
      claims += 1;
      return Promise.resolve({ claimed: true, code: "welcome-2026", amount: 500 });
    },
  };

  const { windowObj, document } = buildAccountReadContext(chipsClient);
  const storage = new Map();
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    },
    CustomEvent: function (type, opts) {
      this.type = type;
      this.detail = opts && opts.detail;
    },
  });
  vm.runInContext(source, context);
  await flush();
  await flush();
  await flush();

  // 1. Pending state while onboarding POST is in flight.
  document.dispatchEvent({ type: "profile:welcome-pending", detail: { userId, pending: true } });
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, false);
  assert.match(document.getElementById("welcomeBonusStatus").textContent, /Checking your Welcome Bonus/i);

  // 2. Stale identity event is ignored.
  document.dispatchEvent({
    type: "profile:terms-accepted",
    detail: { userId: "other-user", welcome: { outcome: "granted", code: "welcome-2026", amount: 500 } },
  });
  await flush();
  assert.equal(document.getElementById("accountStatus").textContent, "Signed in.");

  // 3. Matching identity granted outcome updates balance immediately from welcome.balance and hides panel while background reconcile runs.
  let releaseBalance;
  const heldBalance = new Promise((resolve) => { releaseBalance = resolve; });
  const origFetchBalance = chipsClient.fetchBalance;
  chipsClient.fetchBalance = () => {
    balanceCalls += 1;
    return heldBalance;
  };
  currentBalance = 500;
  const beforeReads = campaignReads;
  const beforeBalanceCalls = balanceCalls;
  document.dispatchEvent({ type: "profile:welcome-pending", detail: { userId, pending: false } });
  document.dispatchEvent({
    type: "profile:terms-accepted",
    detail: { userId, welcome: { outcome: "granted", code: "welcome-2026", amount: 500, balance: 500 } },
  });
  await flush();
  assert.equal(document.getElementById("chipBalanceValue").textContent, "500");
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, true);
  assert.equal(document.getElementById("accountStatus").textContent, "Welcome Bonus: +500 CH added to your account.");
  assert.equal(document.getElementById("accountStatus").dataset.tone, "success");
  releaseBalance({ balance: currentBalance });
  chipsClient.fetchBalance = origFetchBalance;
  await flush();
  await flush();
  await flush();
  assert.equal(document.getElementById("chipBalanceValue").textContent, "500");
  assert.equal(campaignReads, beforeReads + 1, "welcome-pending(false) + terms-accepted must trigger only one fetchBonusCampaigns");
  assert.ok(balanceCalls > beforeBalanceCalls);
  assert.equal(claims, 0, "auto-granted flow must not POST manual claim");

  // 3b. welcome-pending(false) without a following terms-accepted (e.g. failed POST) clears pending and refreshes once.
  document.dispatchEvent({ type: "profile:welcome-pending", detail: { userId, pending: true } });
  const beforeStandaloneReads = campaignReads;
  document.dispatchEvent({ type: "profile:welcome-pending", detail: { userId, pending: false } });
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, true);
  await flush();
  assert.equal(campaignReads, beforeStandaloneReads + 1, "standalone welcome-pending(false) should refresh once via microtask");

  // Repeated granted event does not repeat the one-time confirmation banner.
  document.getElementById("accountStatus").textContent = "Reset";
  document.dispatchEvent({
    type: "profile:terms-accepted",
    detail: { userId, welcome: { outcome: "granted", code: "welcome-2026", amount: 500 } },
  });
  await flush();
  assert.equal(document.getElementById("accountStatus").textContent, "Reset");

  // 4. pending_recovery reads GET /bonus-campaigns and surfaces manual Claim recovery when unclaimed.
  campaignItems = [{ code: "welcome-2026", title: "500 CH Welcome Bonus", campaignType: "welcome", eligible: true, alreadyClaimed: false, amount: 500 }];
  document.dispatchEvent({
    type: "profile:terms-accepted",
    detail: { userId, welcome: { outcome: "pending_recovery" } },
  });
  await flush();
  await flush();
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, false);
  assert.match(document.getElementById("welcomeBonusStatus").textContent, /claim it manually/i);
  assert.equal(claims, 0, "recovery GET must never auto-claim");

  // 5. unknown outcome when already claimed reconciles balance without showing recovery or fresh win.
  campaignItems = [];
  currentBalance = 500;
  document.getElementById("accountStatus").textContent = "Steady";
  const balBeforeUnknown = balanceCalls;
  document.dispatchEvent({
    type: "profile:terms-accepted",
    detail: { userId, welcome: { outcome: "unknown" } },
  });
  await flush();
  await flush();
  assert.equal(document.getElementById("welcomeBonusPanel").hidden, true);
  assert.equal(document.getElementById("accountStatus").textContent, "Steady");
  assert.ok(balanceCalls > balBeforeUnknown);
});

test("account loadChips renders welcome.balance immediately even while initial fetchBalance is in flight and queues a fresh reconcile", async () => {
  const userId = "00000000-0000-4000-8000-000000000111";
  let releaseFirst;
  let balanceCalls = 0;
  const chipsClient = {
    fetchBalance() {
      balanceCalls += 1;
      if (balanceCalls === 1) {
        return new Promise((resolve) => { releaseFirst = resolve; });
      }
      return Promise.resolve({ balance: 500 });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
    fetchBonusCampaigns() {
      return Promise.resolve({ items: [] });
    },
  };
  const { windowObj, document } = buildAccountReadContext(chipsClient);
  const context = vm.createContext({
    window: windowObj,
    document,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function (type, opts) {
      this.type = type;
      this.detail = opts && opts.detail;
    },
  });
  vm.runInContext(source, context);
  await flush();
  await flush();
  assert.equal(balanceCalls, 1, "initial loadChips should be in flight");

  // Granted welcome arrives while initial pre-grant fetchBalance is still in flight.
  document.dispatchEvent({
    type: "profile:terms-accepted",
    detail: { userId, welcome: { outcome: "granted", code: "welcome-2026", amount: 500, balance: 500 } },
  });
  assert.equal(document.getElementById("chipBalanceValue").textContent, "500", "immediate balance renders before chipsInFlight returns");

  // Stale pre-grant response (0) resolves: must not overwrite 500, and must trigger queued fresh fetch (500).
  releaseFirst({ balance: 0 });
  await flush();
  await flush();
  await flush();
  assert.equal(balanceCalls, 2, "queued fresh reconcile runs after in-flight request completes");
  assert.equal(document.getElementById("chipBalanceValue").textContent, "500");
});

function seedXmasNodes(document) {
  const trigger = createElement("button", "xmasEggTrigger");
  trigger.hidden = true;
  trigger.focus = () => { document.activeElement = trigger; };
  document.__nodes.set("xmasEggTrigger", trigger);

  const dialog = createElement("dialog", "xmasEggDialog");
  dialog.open = false;
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
  dialog.removeAttribute = (name) => {
    if (dialog.attributes) delete dialog.attributes[name];
  };
  document.__nodes.set("xmasEggDialog", dialog);

  ["xmasEggDialogTitle", "xmasEggDialogMessage", "xmasEggDialogOk", "xmasEggDialogClose"].forEach((id) => {
    const el = createElement("div", id);
    el.focus = () => { document.activeElement = el; };
    document.__nodes.set(id, el);
  });
}

test("Christmas easter egg triple-tap triggers exactly one claim, refreshes balance, and excludes easter_egg from bonus list", async () => {
  let nowMs = Date.parse("2026-12-20T12:00:00.000Z");
  let balanceCalls = 0;
  let balanceValue = 1000;
  const claimedCodes = [];
  let releaseClaim;

  const chipsClient = {
    fetchBalance() {
      balanceCalls += 1;
      return Promise.resolve({ balance: balanceValue });
    },
    fetchLedger() {
      return Promise.resolve({ items: [], nextCursor: null });
    },
    fetchBonusCampaigns() {
      return Promise.resolve({
        items: [
          { code: "xmas-2026-egg", title: "Christmas Egg", campaignType: "easter_egg", amount: 500, eligible: true, alreadyClaimed: false },
        ],
      });
    },
    claimBonusCampaign(code) {
      claimedCodes.push(code);
      return new Promise((resolve) => {
        releaseClaim = resolve;
      });
    },
  };

  const { windowObj, document } = buildContext(chipsClient);
  seedXmasNodes(document);
  const context = vm.createContext({
    window: windowObj,
    document,
    Date: { now: () => nowMs, parse: Date.parse },
    URLSearchParams,
    requestAnimationFrame: windowObj.requestAnimationFrame,
    CustomEvent: function () {},
  });
  vm.runInContext(source, context);
  await flush();
  await flush();
  await flush();

  assert.equal(document.getElementById("welcomeBonusPanel").hidden, true, "easter_egg must not render in bonus panel");
  assert.equal(document.getElementById("bonusCampaignList").children.length, 0);

  const trigger = document.getElementById("xmasEggTrigger");
  const dialog = document.getElementById("xmasEggDialog");
  assert.equal(trigger.hidden, false, "snowflake visible for signed-in user during Christmas window");
  assert.equal(balanceCalls, 1);

  // Two clicks then wait > 3 s should reset window and not claim.
  trigger.dispatchEvent({ type: "click" });
  nowMs += 1000;
  trigger.dispatchEvent({ type: "click" });
  nowMs += 3100;
  trigger.dispatchEvent({ type: "click" });
  assert.equal(claimedCodes.length, 0, "expired tap window must not trigger claim");

  // Two more clicks within 3 s completes triple-tap; extra clicks while in flight must not send a second POST.
  nowMs += 500;
  trigger.dispatchEvent({ type: "click" });
  nowMs += 500;
  trigger.dispatchEvent({ type: "click" });
  trigger.dispatchEvent({ type: "click" });
  trigger.dispatchEvent({ type: "click" });
  assert.deepEqual(claimedCodes, ["xmas-2026-egg"]);

  balanceValue = 1500;
  releaseClaim({ claimed: true, amount: 500, code: "xmas-2026-egg", account: { balance: 1500 } });
  await flush();
  await flush();
  await flush();

  assert.equal(dialog.open, true);
  assert.match(document.getElementById("xmasEggDialogMessage").textContent, /\+500 CH/);
  assert.equal(document.getElementById("chipBalanceValue").textContent, (1500).toLocaleString());
  assert.equal(balanceCalls, 2, "balance must refresh after claim");

  document.getElementById("xmasEggDialogOk").dispatchEvent({ type: "click" });
  assert.equal(dialog.open, false);

  // Subsequent triple-tap in same session shows friendly already-found dialog without a second POST.
  trigger.dispatchEvent({ type: "click" });
  trigger.dispatchEvent({ type: "click" });
  trigger.dispatchEvent({ type: "click" });
  assert.equal(claimedCodes.length, 1);
  assert.equal(dialog.open, true);
  assert.match(document.getElementById("xmasEggDialogMessage").textContent, /already found/i);
});

test("Christmas easter egg respects window/QA override, hides silently when missing, and stays hidden for guests", async () => {
  let nowMs = Date.parse("2027-01-07T00:00:00+01:00");
  const baseChips = {
    fetchBalance() { return Promise.resolve({ balance: 100 }); },
    fetchLedger() { return Promise.resolve({ items: [], nextCursor: null }); },
    claimBonusCampaign() { return Promise.resolve({ claimed: false, alreadyClaimed: false, reason: "campaign_not_found" }); },
  };

  // 1. After 2027-01-06 Europe/Warsaw without ?xmas=1 -> hidden.
  const expiredCtx = buildContext(baseChips);
  seedXmasNodes(expiredCtx.document);
  vm.runInContext(source, vm.createContext({
    window: expiredCtx.windowObj,
    document: expiredCtx.document,
    Date: { now: () => nowMs, parse: Date.parse },
    URLSearchParams,
    requestAnimationFrame: expiredCtx.windowObj.requestAnimationFrame,
    CustomEvent: function () {},
  }));
  await flush();
  await flush();
  assert.equal(expiredCtx.document.getElementById("xmasEggTrigger").hidden, true);

  // 2. Guest/anonymous account even with ?xmas=1 -> hidden.
  const guestCtx = buildContext(baseChips, {
    auth: {
      getCurrentUser: () => Promise.resolve({ id: "00000000-0000-4000-8000-000000000222", is_anonymous: true }),
      onAuthChange() {},
    },
  });
  guestCtx.windowObj.location.search = "?xmas=1";
  seedXmasNodes(guestCtx.document);
  vm.runInContext(source, vm.createContext({
    window: guestCtx.windowObj,
    document: guestCtx.document,
    Date: { now: () => nowMs, parse: Date.parse },
    URLSearchParams,
    requestAnimationFrame: guestCtx.windowObj.requestAnimationFrame,
    CustomEvent: function () {},
  }));
  await flush();
  await flush();
  assert.equal(guestCtx.document.getElementById("xmasEggTrigger").hidden, true);

  // 3. ?xmas=1 QA override shows trigger; missing/ended campaign hides silently without dialog.
  const qaCtx = buildContext(baseChips);
  qaCtx.windowObj.location.search = "?xmas=1";
  seedXmasNodes(qaCtx.document);
  vm.runInContext(source, vm.createContext({
    window: qaCtx.windowObj,
    document: qaCtx.document,
    Date: { now: () => nowMs, parse: Date.parse },
    URLSearchParams,
    requestAnimationFrame: qaCtx.windowObj.requestAnimationFrame,
    CustomEvent: function () {},
  }));
  await flush();
  await flush();
  const trigger = qaCtx.document.getElementById("xmasEggTrigger");
  assert.equal(trigger.hidden, false, "?xmas=1 QA override must reveal trigger");
  trigger.dispatchEvent({ type: "click" });
  trigger.dispatchEvent({ type: "click" });
  trigger.dispatchEvent({ type: "click" });
  await flush();
  await flush();
  assert.equal(trigger.hidden, true, "missing/ended campaign must hide trigger silently");
  assert.equal(qaCtx.document.getElementById("xmasEggDialog").open, false);
  assert.equal(qaCtx.document.getElementById("accountStatus").dataset.tone, "success");

  // 4. Backend already_claimed shows friendly already-found message.
  const alreadyCtx = buildContext({
    ...baseChips,
    claimBonusCampaign() { return Promise.resolve({ claimed: false, alreadyClaimed: true, reason: "already_claimed" }); },
  });
  alreadyCtx.windowObj.location.search = "?xmas=1";
  seedXmasNodes(alreadyCtx.document);
  vm.runInContext(source, vm.createContext({
    window: alreadyCtx.windowObj,
    document: alreadyCtx.document,
    Date: { now: () => nowMs, parse: Date.parse },
    URLSearchParams,
    requestAnimationFrame: alreadyCtx.windowObj.requestAnimationFrame,
    CustomEvent: function () {},
  }));
  await flush();
  await flush();
  const alreadyTrigger = alreadyCtx.document.getElementById("xmasEggTrigger");
  alreadyTrigger.dispatchEvent({ type: "click" });
  alreadyTrigger.dispatchEvent({ type: "click" });
  alreadyTrigger.dispatchEvent({ type: "click" });
  await flush();
  await flush();
  assert.equal(alreadyCtx.document.getElementById("xmasEggDialog").open, true);
  assert.match(alreadyCtx.document.getElementById("xmasEggDialogMessage").textContent, /already found/i);
});
