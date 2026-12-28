const el = (tag, name, text) => { const e = document.createElement(tag); e.className = name; if (text !== undefined) e.textContent = text; return e; };
const CHAIRS = ['you', 'p1', 'p2', 'p3', 'p4', 'p5'];
const SUIT = { S: '♠', H: '♥', D: '♦', C: '♣' };
const TEXT = {
  pl: { FOLD: 'Pas', CHECK: 'Czeka', CALL: 'Sprawdza', BET: 'Stawia', RAISE: 'Podbija', allIn: 'All in', blind: 'Blind', pot: 'Pula', you: 'Ty', sound: 'Dźwięk', camera: 'Wróć na swoje miejsce' },
  en: { FOLD: 'Fold', CHECK: 'Check', CALL: 'Call', BET: 'Bet', RAISE: 'Raise', allIn: 'All in', blind: 'Blind', pot: 'Pot', you: 'You', sound: 'Sound', camera: 'Back to your seat' }
};

/** Name plates over the heads: name, chips, last move, time to move, cards at the reveal. They follow the picture, not the server. */
export function createPlates(layer, { lang = 'en', onSound, onCamera, onTap } = {}) {
  const words = TEXT[lang] || TEXT.en, say = new Intl.NumberFormat(lang), root = el('div', 'table3d-plates'), all = {};
  root.hidden = true;
  const pot = el('div', 'table3d-pot');
  root.append(pot);
  // from the bottom: own plate, best hand, own reaction
  const own = el('div', 'table3d-own'), hint = el('div', 'table3d-hint'), hintName = el('span', 'table3d-hint__name'), hintCards = el('div', 'table3d-hint__cards');
  hint.append(hintName, hintCards);
  hint.hidden = true;
  root.append(own);
  for (const id of CHAIRS) {
    const box = el('div', 'table3d-plate' + (id === 'you' ? ' table3d-plate--you' : '')), head = el('div', 'table3d-plate__head'), photo = el('img', 'table3d-plate__photo'), name = el('span', 'table3d-plate__name'), badge = el('img', 'table3d-plate__badge'), nice = el('span', 'table3d-plate__nice', '👍'), note = el('div', 'table3d-plate__note'), dealer = el('span', 'table3d-plate__dealer', 'D');
    const line = el('div', 'table3d-plate__line'), stack = el('strong', 'table3d-plate__stack'), act = el('span', 'table3d-plate__act'), open = el('div', 'table3d-plate__open'), hand = el('div', 'table3d-plate__hand'), track = el('div', 'table3d-plate__clock'), bar = el('i', 'table3d-plate__bar');
    photo.alt = ''; photo.decoding = badge.decoding = 'async';
    for (const i of [photo, badge]) { i.addEventListener('error', () => { i.hidden = true; }); i.addEventListener('load', () => { i.hidden = !i.dataset.url; changed(all[id]); }); }
    head.append(photo, name, badge, dealer); line.append(stack, act); track.append(bar);
    box.append(head, line, note, open, hand, track, nice);
    photo.hidden = badge.hidden = nice.hidden = note.hidden = dealer.hidden = act.hidden = open.hidden = hand.hidden = track.hidden = box.hidden = true;
    if (id === 'you') own.append(hint, box);
    else {
      root.append(box);
      box.tabIndex = 0;
      box.setAttribute('role', 'button');
      box.addEventListener('click', () => onTap?.(id));
      box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap?.(id); } });
    }
    all[id] = { box, name, photo, badge, nice, note, head: null, dealer, stack, act, open, hand, track, bar, user: null, seen: false, x: 0, y: 0, size: null };
  }
  const icon = (path, label) => { const b = el('button', 'table3d-button'); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'; return b; };
  const tools = el('div', 'table3d-tools'), sound = icon('M4 9v6h4l5 4V5L8 9H4Zm12-1a5 5 0 0 1 0 8m2.5-10.5a9 9 0 0 1 0 13', words.sound), camera = icon('M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5', words.camera), buttons = { sound: true };
  try { buttons.sound = localStorage.getItem('poker:table3d:sound') !== 'off'; } catch { /* private window */ }
  sound.setAttribute('aria-pressed', String(buttons.sound));
  sound.addEventListener('click', () => {
    buttons.sound = !buttons.sound;
    sound.setAttribute('aria-pressed', String(buttons.sound));
    try { localStorage.setItem('poker:table3d:sound', buttons.sound ? 'on' : 'off'); } catch { /* private window */ }
    onSound?.(buttons.sound);
  });
  camera.hidden = true;
  camera.addEventListener('click', () => onCamera?.());
  tools.append(camera, sound);
  root.append(tools);
  layer.append(root);
  const text = (e, value) => { if (e.textContent !== value) e.textContent = value; };
  const changed = (p) => { p.size = null; };
  /** measured once; nothing has a size before the first picture is shown */
  const sized = (p, node) => (p.size?.[0] ? p.size : (p.size = [node.offsetWidth, node.offsetHeight]));
  const show = (p) => { const on = Boolean(p.user) && (p.seen || p === all.you); if (p.box.hidden === on) { p.box.hidden = !on; changed(p); } };
  const act = (p, value, kind = '') => { text(p.act, value || ''); p.act.hidden = !value; p.act.dataset.kind = kind; changed(p); };
  const stacks = (map) => { for (const id of CHAIRS) if (map && all[id].user) { text(all[id].stack, say.format(map[id] || 0)); changed(all[id]); } };
  const setPot = (n) => { pot.hidden = !(n > 0); if (n > 0) text(pot, words.pot + ' ' + say.format(n)); };
  const turn = (id) => { for (const c of CHAIRS) { all[c].box.classList.toggle('is-turn', c === id); if (c !== id) all[c].track.hidden = true; } };
  const button = (id) => { for (const c of CHAIRS) all[c].dealer.hidden = c !== id; };
  const small = (c) => { const e = el('span', 'table3d-card' + ('HD'.includes(c[1]) ? ' is-red' : '')); e.append(el('b', '', c[0] === 'T' ? '10' : c[0]), el('i', '', SUIT[c[1]] || '')); return e; };
  let known = null; // the best hand of the player; while the own cards are open on the table, their plate says it
  const hinted = (b = known) => {
    known = b;
    hint.hidden = !b || !all.you.open.hidden;
    if (hint.hidden) return;
    text(hintName, b.name || '');
    const key = b.cards.join();
    if (hint.dataset.cards !== key) { hint.dataset.cards = key; hintCards.replaceChildren(...b.cards.map(small)); }
  };
  const reveal = (id, cards, best) => {
    const p = all[id];
    p.open.replaceChildren(...(cards || []).map(small));
    p.open.hidden = !cards;
    text(p.hand, best?.name || '');
    p.hand.hidden = !best?.name;
    if (cards) act(p, '');
    changed(p);
    if (id === 'you') hinted();
  };
  // hidden until it is there: until then the browser would go on showing the picture of the player before
  const picture = (i, url, title = '') => { if (i.dataset.url !== (url || '')) { i.dataset.url = url || ''; i.hidden = true; if (url) i.src = url; else i.removeAttribute('src'); } i.title = i.alt = title; };
  // reactions: at the plate of the player, or at the edge of the picture when the player is somewhere else
  const talk = new Map();
  /** `over(chair, user)`: this player has left the chair or is blocked by now */
  const bubbles = (list, over = () => false) => {
    for (const [id, b] of talk) {
      if (!over(b.chair, b.user) && (list.some((x) => x.id === id) || (b.to && performance.now() - b.since < 3000))) continue; // what is meant for one player flies over in a second in the normal view
      b.node.remove();
      talk.delete(id);
    }
    for (const x of list) {
      if (talk.has(x.id)) continue;
      const node = el('div', 'table3d-bubble' + (x.chair === 'you' ? ' table3d-bubble--you' : '')), who = el('b', 'table3d-bubble__who', all[x.chair].name.textContent);
      node.setAttribute('role', 'status');
      node.append(who, el('span', 'table3d-bubble__emoji', x.emoji), el('span', 'table3d-bubble__text', x.text + (x.to ? ' → ' + x.to : '')));
      who.hidden = true;
      if (x.chair === 'you') own.prepend(node); else root.append(node);
      talk.set(x.id, { node, who, chair: x.chair, user: x.user, to: x.to, since: performance.now(), size: null, far: null });
    }
  };
  /** puts the bubbles where they belong; `top` is the first free line under the bar of the page */
  const arrange = (w, h, top) => {
    if (!talk.size) return;
    const taken = [], mine = { right: own.offsetLeft + own.offsetWidth, top: own.offsetTop };
    for (const b of talk.values()) {
      const p = all[b.chair];
      if (b.chair === 'you') continue;
      if (!p.user || !p.head) { b.node.hidden = true; continue; }
      const far = p.box.hidden, [hx, hy, front] = p.head, out = !front || hx < 0 || hx > w, side = far && out ? (hx < w / 2 ? 'left' : 'right') : '';
      if (b.node.dataset.side !== side) { b.node.dataset.side = side; b.size = null; } // the arrow makes it wider
      if (b.far !== far || b.node.hidden) { b.far = far; b.node.hidden = false; b.who.hidden = !far; b.size = null; }
      const [bw, bh] = sized(b, b.node), size = far ? [0, 0] : sized(p, p.box);
      let x = far ? (out ? (hx < w / 2 ? 0 : w) : hx) : p.x, y = far ? (front ? hy : h * 0.4) : p.y - size[1] / 2 - bh / 2 - 5;
      if (!far && y - bh / 2 < top - 30) { y = p.y + size[1] / 2 + bh / 2 + 5; x += (x < w / 2 ? 1 : -1) * (bw / 2 + 48); } // no room above: beside the face, not on it
      x = Math.min(w - bw / 2 - 8, Math.max(bw / 2 + 8, x));
      y = Math.min(h * 0.56, Math.max(top - 30 + bh / 2, y));
      if (y + bh / 2 > mine.top - 4 && x - bw / 2 < mine.right + 6) x = mine.right + 8 + bw / 2; // never over your own plate and hint
      for (let n = 0; n < 6; n += 1) { const hit = taken.find((q) => Math.abs(q.x - x) < (q.w + bw) / 2 + 4 && Math.abs(q.y - y) < (q.h + bh) / 2 + 4); if (!hit) break; y = hit.y + (hit.h + bh) / 2 + 5; }
      taken.push({ x, y, w: bw, h: bh });
      b.node.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%)';
    }
  };
  const wipe = (c) => { act(all[c], ''); reveal(c, null, null); all[c].box.classList.remove('is-folded', 'is-winner'); };
  const clean = () => CHAIRS.forEach(wipe);
  const fold = (id) => all[id].box.classList.add('is-folded');

  return {
    buttons,
    free(on) { camera.hidden = !on; },
    show(on) { root.hidden = !on; },
    /** seat numbers of the page: it puts the medals of a tournament at the plates */
    seats(numbers) { CHAIRS.forEach((c, i) => { all[c].box.dataset.seatNo = numbers[i] || ''; }); },
    people(at, seat) {
      for (const c of CHAIRS) {
        const p = all[c], s = at[c] ? seat(at[c]) : null;
        if (p.user !== (at[c] || null)) { wipe(c); p.box.classList.remove('is-turn'); p.track.hidden = p.dealer.hidden = true; } // nothing of the player before
        p.user = at[c] || null;
        const before = [p.name.textContent, p.photo.dataset.url, p.badge.dataset.url, p.note.textContent].join('|');
        text(p.name, c === 'you' ? words.you : s?.name || '');
        picture(p.photo, s && !s.isBot ? s.avatar : null); // a bot looks like its figure
        picture(p.badge, s?.badge ? '/img/supporter/supporter-' + s.badge.tier + '-small.svg' : null, s?.badge?.label);
        text(p.note, s?.note || '');
        p.note.hidden = !s?.note;
        show(p);
        if (before !== [p.name.textContent, p.photo.dataset.url, p.badge.dataset.url, p.note.textContent].join('|')) changed(p);
      }
    },
    away(id, user) { const p = all[id]; if (p.user !== user) return; p.user = null; p.box.classList.remove('is-turn', 'is-folded', 'is-winner'); show(p); },
    state(s) { clean(); stacks(s.stacks); button(s.button); s.folded.forEach((c) => c && fold(c)); turn(s.actor); for (const [c, cards] of Object.entries(s.shown)) reveal(c, cards, null); setPot(s.pot); },
    hand(h) { clean(); button(h.button); stacks(h.stacks); turn(null); setPot(0); },
    turn,
    best: (b) => hinted(b),
    bubbles,
    arrange,
    /** where the head of somebody is in the picture, also outside of it */
    head(id, x, y, front) { all[id].head = [x, y, front]; },
    /** players who can be told "nice hand" with one tap */
    offers(list) { for (const c of CHAIRS) all[c].nice.hidden = !list.includes(c); },
    street() { turn(null); for (const c of CHAIRS) if (!all[c].box.classList.contains('is-folded') && all[c].act.dataset.kind !== 'allin') act(all[c], ''); },
    stacks,
    reveal,
    event(e) {
      if (e.stacks) stacks(e.stacks);
      if (e.pot !== undefined) setPot(e.pot);
      if (e.type === 'blind') act(all[e.who], words.blind + ' ' + say.format(e.amount));
      if (e.type !== 'action') return;
      turn(null);
      const sum = e.amount > 0 ? ' ' + say.format(e.amount) : '';
      act(all[e.who], (e.allIn ? words.allIn : words[e.action]) + sum, e.allIn ? 'allin' : e.action.toLowerCase());
      if (e.action === 'FOLD') fold(e.who);
    },
    award(amounts, winners) { turn(null); for (const c of winners) { all[c].box.classList.add('is-winner'); act(all[c], '+' + say.format(amounts[c] || 0), 'win'); } },
    /** the time of the page is the time of the game; it is shown only while the picture shows the same player */
    clock(c, chairOf) {
      const id = c && chairOf(c.userId), p = id && all[id];
      if (!p || !(c.totalMs > 0)) { for (const k of CHAIRS) all[k].track.hidden = true; return; }
      p.track.hidden = false;
      p.track.classList.toggle('is-short', c.leftMs < 5000);
      p.bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, c.leftMs / c.totalMs)).toFixed(3) + ')';
    },
    // the scene says where the heads are
    plate(id, x, y, visible) {
      const p = all[id];
      if (id === 'you') return;
      if (p.seen !== visible) { p.seen = visible; show(p); }
      if (!visible || !p.user) return;
      const nx = Math.round(x), ny = Math.round(y);
      if (nx === p.x && ny === p.y) return;
      p.x = nx; p.y = ny;
      p.box.style.transform = 'translate(' + nx + 'px,' + ny + 'px) translate(-50%,-50%)';
    },
    size(id) { const p = all[id]; if (p.box.hidden) return [0, 0]; return sized(p, p.box); },
    close() { root.remove(); }
  };
}
