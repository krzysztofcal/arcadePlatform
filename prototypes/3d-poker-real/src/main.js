import { air } from '../../../poker/table3d/src/mood.js';
import { setBase } from '../../../poker/table3d/src/files.js';
import { createStage } from '../../../poker/table3d/src/stage.js';
import { ServerPace } from '../../../poker/table3d/src/pace.js';
import { wait } from '../../../poker/table3d/src/tween.js';
import { CREW, Meter } from '../../../poker/table3d/src/crew.js';
import { THEMES } from '../../../poker/table3d/src/themes.js';
import { ROOMS, pick } from '../../../poker/table3d/src/rooms.js';
import { createTable } from './table.js';
import { GUESTS, Visits } from './visits.js';
import { createHud6 } from './hud6.js';
import { Session, Wins } from './comfort.js';
import { TurnClock, BotChat, BotGifts, Purse, timeoutAction } from './social.js';
import { compare } from './compare.js';

setBase('../../poker/table3d/assets/');
const query = new URLSearchParams(location.search);
const note = document.getElementById('note');
if (query.get('ui') === '0') document.body.classList.add('ui-off');
const server = query.get('tempo') === 'live' ? new ServerPace() : null; // plays as fast as the live game would
const bench = query.get('test') === '6'; // the same table without a game, for measuring a phone
const still = query.get('still') === '1';
const stage = createStage({
  canvas: document.getElementById('view'), live: Boolean(server), hd: query.get('q') === 'hd', shot: query.get('shot'), still, plain: query.get('ui') === '0',
  progress: (k) => { if (!stage.director) note.textContent = 'Wczytywanie… ' + Math.round(k * 100) + '%'; },
  free: (on) => document.body.classList.toggle('free-camera', on),
  behind: () => (server ? server.late : 0),
  afterStep: (dt, skipped) => { if (server && !skipped) server.tick(dt); },
  caughtUp: (yours) => { server.late = yours ? 0 : Math.min(server.late, 1); } // the next move measures again; until then the picture is drawn in any case
});
/** The scene chooses its own look when it starts, table and hall together as on the live table. ?stol= and ?tlo= choose them for a check. */
const LOOK_KEY = 'arcade_3d_poker_look_v1';
const style = {
  now: () => ({ table: stage.themes.id, room: stage.rooms.id }),
  set: async ({ table, room }) => { if (table) stage.themes.use(table); if (room) await stage.rooms.use(room); },
  begin: () => {
    let last = null;
    try { last = localStorage.getItem(LOOK_KEY); } catch { /* private window: any look will do */ }
    const ids = THEMES.map((t) => t.id), known = (id) => (ids.includes(id) ? id : null), table = known(query.get('stol')) || known(query.get('tlo')) || pick(ids, last);
    try { localStorage.setItem(LOOK_KEY, table); } catch { /* nothing to remember */ }
    return { table, room: known(query.get('tlo')) || table };
  }
};
async function start() {
  // a game begins with four players, the fifth chair waits for the first newcomer; ?goscie=nadia,omar chooses who is there first
  const full = bench || query.get('proba'), wish = (query.get('goscie') || '').split(',').filter((g) => GUESTS[g]);
  const visits = new Visits({ first: wish, ready: (g) => stage.foyer.ready(g) });
  const who = { ...(full ? Object.fromEntries(CREW.map(([id, n]) => [id, n])) : visits.start()), dealer: 'vegas' };
  if (full) wish.slice(0, 5).forEach((g, i) => { const id = 'p' + (i + 1), other = Object.keys(who).find((k) => who[k] === g); if (other) who[other] = who[id]; who[id] = g; });
  await stage.start(who, { next: full ? null : (skip) => visits.next(skip), look: style.begin(), party: () => query.get('swieta') === '1' });
  note.textContent = '';
  return visits;
}

/** the picture is played first, then the numbers change; the message about an action comes before its movement */
function startGame(visits) {
  const { director, foyer, shine, sound } = stage;
  let table = null;
  let left = false;
  const clock = new TurnClock(), chat = new BotChat();
  const wins = new Wins(), session = new Session();
  // a reaction never holds up the game: bubble, face and hands go on beside it
  const react = (who, key) => {
    if (left) return;
    if (who !== 'you' && !hud.settings().botReactions) return;
    stage.waiting = performance.now();
    hud.showReaction(who, key);
    director.react(who, key).catch(() => {});
  };
  const later = (list) => {
    if (left || !hud.settings().botReactions) return;
    for (const r of list) wait(r.delay).then(() => react(r.who, r.key));
  };
  // gifts are paid from a pretend purse, never with the chips on the table; one is on its way at a time
  const purse = new Purse(), kind = new BotGifts();
  let onTheWay = Promise.resolve();
  const present = (from, to, key) => { if (left) return; onTheWay = onTheWay.then(async () => { if (left) return; stage.waiting = performance.now(); hud.showGift(from, to, key); await director.give(from, to, key); if (left) return; stage.waiting = performance.now(); later(chat.gifted(from, to, key)); }).catch((e) => reportError(e)); };
  const bring = (list) => { if (left) return; for (const g of list) wait(g.delay).then(() => present(g.from, g.to, g.key)); };
  const act = async (fn) => { hud.setBusy(true); try { await fn(); } finally { hud.setBusy(false); } };
  hud = createHud6(document.getElementById('hud'), {
    lang: query.get('lang') === 'en' ? 'en' : 'pl',
    // hidden: ?dev=1 or five taps on the heading of the settings
    dev: { tables: THEMES, rooms: ROOMS, now: style.now, set: style.set, open: query.get('dev') === '1' },
    nextIn: server ? () => server.rest() : undefined,
    onBest: (cards) => shine.best(cards),
    onAct: (a) => { act(() => table.act(a)); },
    onNext: (opts) => { act(() => table.next(opts)); },
    onPeek: () => { director.look(); },
    onReact: (key) => { react('you', key); later(chat.heard('you', key)); },
    onGift: (to, key) => { if (!purse.buy(key)) return; hud.setPurse(purse.amount); present('you', to, key); bring(kind.answered('you', to, key)); },
    onLeave: async () => { left = true; if (server) server.late = 0; const { stack } = table.quit(); clock.stop(); director.goodbye(); return session.summary({ stack }); },
    onAgain: () => location.reload()
  });
  hud.setPurse(purse.amount);
  const early = new Set(['hand', 'think', 'action', 'rebuy', 'turn', 'sit']);
  const emit = async (e) => {
    if (left) return;
    if (server) { e = server.on(e); director.lag = server.late; }
    session.on(e);
    const win = wins.on(e);
    const yourTurn = stage.yourTurn = e.type === 'end' || (e.type === 'turn' && e.who === 'you');
    stage.waiting = performance.now();
    if (e.type === 'turn' && yourTurn) hud.setBusy(false);
    if (e.type === 'turn') clock.start(e.who);
    else if (e.type !== 'think') { clock.stop(); hud.setClock(null); }
    if (early.has(e.type)) { hud.handle(e, table.ahead()); later(chat.on(e)); bring(kind.on(e)); }
    if (e.type === 'hand') foyer?.again();
    if (e.type === 'leave') { foyer?.leaving(e.guest); later(chat.on(e)); kind.on(e); await director.play({ ...e, up: () => { if (!left) hud.handle(e, table.ahead()); } }); return; }
    // the picture and the sparks begin while the croupier pushes the pot over
    if (win && hud.celebrate(win)) director.celebrate(win);
    await director.play(e.type === 'showdown' ? { ...e, shown: (w) => { if (!left) hud.reveal(w, e.hands[w], e.best?.[w] || null); } } : e);
    if (left) return;
    if (e.type === 'join') foyer?.sat(e.guest);
    if (!early.has(e.type)) { hud.handle(e, table.ahead()); later(chat.on(e)); bring(kind.on(e)); }
  };
  table = createTable({ visits, emit });
  stage.plates = hud;
  stage.everyFrame = (dt) => {
    if (left) return;
    chat.tick(dt);
    kind.tick(dt);
    hud.tick?.(dt);
    const c = clock.tick(dt);
    if (!c) return;
    hud.setClock(c);
    if (c.who !== 'you') return;
    if (c.beat) sound.tick(c.left < 1.5);
    if (!c.expired) return;
    // the rule of the real table: check when it costs nothing, otherwise fold
    const legal = table.legal();
    if (!legal) return;
    const a = timeoutAction(legal);
    act(() => table.act(a));
    hud.timedOut(a.type);
  };
  window.__real.table = { legal: () => table.legal(), ahead: () => table.ahead(), hud, clock, react, present, emit };
  if (query.get('gra') === '2') return; // checks send their own events
  table.start().catch(() => { note.textContent = 'Nie udało się rozpocząć gry. Odśwież stronę.'; });
}

document.getElementById('camera').addEventListener('click', () => { stage.home(); });
document.getElementById('sound').addEventListener('click', (e) => {
  const on = stage.sound.toggle();
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.textContent = on ? 'Dźwięk' : 'Cisza';
});
const quality = document.getElementById('quality');
const named = () => { quality.textContent = stage.quality === 'high' ? 'HD' : 'Eko'; };
quality.addEventListener('click', () => { stage.setQuality(stage.quality === 'high' ? 'low' : 'high'); named(); });
named();
addEventListener('resize', () => stage.resize());
start().then((visits) => {
  const { director, chips, go } = stage;
  window.__real = {
    stage, air, run: stage.run, server, catchUp: stage.catchUp, themes: stage.themes, rooms: stage.rooms, style, shine: stage.shine, sound: stage.sound, focus: stage.focus, play: (e) => director.play(e), look: () => director.look(), dir: () => director, shot: (n) => go(n, true),
    camera: stage.camera, controls: stage.controls, people: stage.people, gifts: stage.gifts, renderer: stage.renderer, crowd: () => stage.crowd, foyer: () => stage.foyer
  };
  if (still) { if (query.get('gra')) startGame(visits); if (query.get('proba')) compare({ panel: document.getElementById('compare'), director, chips, go, tempo: () => {} }); return; }
  stage.play();
  if (bench) {
    const panel = document.getElementById('bench');
    panel.hidden = false;
    go('caly', true);
    window.__real.meter = stage.meter = new Meter(panel, (level) => { stage.setQuality(level === 1 ? 'high' : 'low'); go(['caly', 'p2'][level]); });
    return;
  }
  if (query.get('ruch') === 'stary') director.recorded = false;
  if (query.get('proba')) { compare({ panel: document.getElementById('compare'), director, chips, go, tempo: (n) => { stage.tempo = n; } }); return; }
  const door = document.getElementById('sit');
  door.hidden = false;
  door.querySelector('button').addEventListener('click', () => {
    door.hidden = true;
    stage.sound.start().catch(() => {});
    startGame(visits);
  }, { once: true });
}).catch(() => { note.textContent = 'Nie udało się wczytać sceny. Odśwież stronę.'; });
