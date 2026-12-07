import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../js/supporter-celebration.js", import.meta.url), "utf8");

function makeNode(tag) {
  const listeners = {}, attrs = {}, classes = new Set();
  const node = {
    tagName: tag.toUpperCase(), children: [], attributes: attrs, style: { setProperty() {} },
    classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) },
    setAttribute(k, v) { attrs[k] = String(v); }, hasAttribute: k => Object.hasOwn(attrs, k),
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    appendChild(c) { node.children.push(c); return c; },
    dispatchEvent(e) {
      const ev = typeof e === "string" ? { type: e } : e;
      let ok = true; ev.preventDefault = () => { ok = false; };
      for (const fn of listeners[ev.type] || []) fn(ev);
      return ok;
    },
    showModal() { node.open = true; },
    close() { if (node.open) { node.open = false; node.dispatchEvent("close"); } },
    focus() { node.ownerDocument.activeElement = node; },
  };
  return node;
}

function fixture({ reduced = false, updateMe } = {}) {
  const docListeners = {}, calls = [], sounds = [], trigger = { focus() { document.activeElement = trigger; } };
  const badges = makeNode("section"); badges.id = "supporterBadges";
  const document = {
    documentElement: { lang: "en" }, activeElement: trigger, body: makeNode("body"),
    createElement(tag) { const n = makeNode(tag); n.ownerDocument = document; return n; },
    getElementById: id => id === "supporterCelebrationDialog" ? document.body.children.find(n => n.id === id) || null : id === "supporterBadges" ? badges : null,
    addEventListener(t, fn) { (docListeners[t] = docListeners[t] || []).push(fn); },
    dispatchEvent(e) { for (const fn of docListeners[e.type] || []) fn(e); },
  };
  document.body.ownerDocument = document; badges.ownerDocument = document;
  const window = {
    matchMedia: () => ({ matches: reduced }),
    ProfileClient: { updateMe: payload => { calls.push({ ...payload }); return updateMe(payload); } },
    MobilePokerAudio: { play: cue => { sounds.push(cue); return Promise.resolve(true); } },
  };
  vm.runInNewContext(source, { window, document, setTimeout, clearTimeout, Promise });
  return { document, calls, sounds, trigger, badges, emit: detail => document.dispatchEvent({ type: "profile:updated", detail }) };
}

test("supporter-celebration claims before render, rejects retries on failure, and triggers once per event", async () => {
  const fail = fixture({ updateMe: () => Promise.reject(Object.assign(new Error("409"), { code: "celebration_not_claimable" })) });
  fail.emit({ supporterCelebration: { tier: "gold", event: "ev-fail" } });
  fail.emit({ supporterCelebration: { tier: "gold", event: "ev-fail" } });
  await new Promise(r => setImmediate(r));
  assert.deepEqual(fail.calls, [{ claimSupporterCelebration: "ev-fail" }]);
  assert.equal(fail.document.getElementById("supporterCelebrationDialog"), null);
  assert.deepEqual(fail.sounds, []);

  const ok = fixture({ reduced: true, updateMe: p => Promise.resolve(p.claimSupporterCelebration ? { tier: "gold" } : { supporterBadge: "gold" }) });
  ok.emit({ supporterCelebration: { tier: "gold", event: "ev-ok" } });
  ok.emit({ supporterCelebration: { tier: "gold", event: "ev-ok" } });
  await new Promise(r => setImmediate(r));
  assert.deepEqual(ok.calls, [{ claimSupporterCelebration: "ev-ok" }]);
  const dlg = ok.document.getElementById("supporterCelebrationDialog");
  assert.equal(dlg.open, true);
  assert.equal(dlg.attributes.role, "dialog");
  assert.equal(dlg.attributes["aria-modal"], "true");
  assert.equal(dlg.classList.contains("supporter-celebration--static"), true);
  assert.deepEqual(ok.sounds, ["bonus_coins"]);
  const buttons = dlg.children[0].children[4].children;
  assert.equal(ok.document.activeElement, buttons[0]);
  buttons[1].dispatchEvent("click");
  assert.equal(dlg.open, false);
  assert.equal(ok.document.activeElement, ok.badges);

  const anim = fixture({ reduced: false, updateMe: () => Promise.resolve({ tier: "bronze" }) });
  anim.emit({ supporterCelebration: { tier: "bronze", event: "ev-anim" } });
  await new Promise(r => setImmediate(r));
  const adlg = anim.document.getElementById("supporterCelebrationDialog");
  assert.equal(adlg.classList.contains("supporter-celebration--static"), false);
  assert.equal(adlg.dispatchEvent("cancel"), false);
  assert.equal(adlg.open, true);
  assert.equal(adlg.classList.contains("supporter-celebration--static"), true);
  adlg.children[0].children[4].children[0].dispatchEvent("click");
  await new Promise(r => setImmediate(r));
  assert.deepEqual(anim.calls, [{ claimSupporterCelebration: "ev-anim" }, { supporterBadge: "bronze" }]);
  assert.equal(adlg.open, false);
  assert.equal(anim.document.activeElement, anim.trigger);
});
