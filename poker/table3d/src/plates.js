const el = (tag, name, text) => { const e = document.createElement(tag); e.className = name; if (text !== undefined) e.textContent = text; return e; };
const CHAIRS = ['you', 'p1', 'p2', 'p3', 'p4', 'p5'];
const SUIT = { S: '♠', H: '♥', D: '♦', C: '♣' };
const TEXT = {
  pl: { FOLD: 'Pas', CHECK: 'Czeka', CALL: 'Sprawdza', BET: 'Stawia', RAISE: 'Podbija', allIn: 'All in', blind: 'Blind', pot: 'Pula', you: 'Ty' },
  en: { FOLD: 'Fold', CHECK: 'Check', CALL: 'Call', BET: 'Bet', RAISE: 'Raise', allIn: 'All in', blind: 'Blind', pot: 'Pot', you: 'You' }
};

/** Name plates over the heads: name, chips, last move, time to move, cards at the reveal. They follow the picture, not the server. */
export function createPlates(layer, { lang = 'en' } = {}) {
  const words = TEXT[lang] || TEXT.en, say = new Intl.NumberFormat(lang), root = el('div', 'table3d-plates'), all = {};
  root.hidden = true;
  const pot = el('div', 'table3d-pot');
  root.append(pot);
  for (const id of CHAIRS) {
    const box = el('div', 'table3d-plate' + (id === 'you' ? ' table3d-plate--you' : '')), head = el('div', 'table3d-plate__head'), name = el('span', 'table3d-plate__name'), dealer = el('span', 'table3d-plate__dealer', 'D');
    const line = el('div', 'table3d-plate__line'), stack = el('strong', 'table3d-plate__stack'), act = el('span', 'table3d-plate__act'), open = el('div', 'table3d-plate__open'), hand = el('div', 'table3d-plate__hand'), track = el('div', 'table3d-plate__clock'), bar = el('i', 'table3d-plate__bar');
    head.append(name, dealer); line.append(stack, act); track.append(bar);
    box.append(head, line, open, hand, track);
    dealer.hidden = act.hidden = open.hidden = hand.hidden = track.hidden = box.hidden = true;
    root.append(box);
    all[id] = { box, name, dealer, stack, act, open, hand, track, bar, user: null, seen: false, x: 0, y: 0, size: null };
  }
  layer.append(root);
  const text = (e, value) => { if (e.textContent !== value) e.textContent = value; };
  const changed = (p) => { p.size = null; };
  const show = (p) => { const on = Boolean(p.user) && (p.seen || p === all.you); if (p.box.hidden === on) { p.box.hidden = !on; changed(p); } };
  const act = (p, value, kind = '') => { text(p.act, value || ''); p.act.hidden = !value; p.act.dataset.kind = kind; changed(p); };
  const stacks = (map) => { for (const id of CHAIRS) if (map && all[id].user) { text(all[id].stack, say.format(map[id] || 0)); changed(all[id]); } };
  const setPot = (n) => { pot.hidden = !(n > 0); if (n > 0) text(pot, words.pot + ' ' + say.format(n)); };
  const turn = (id) => { for (const c of CHAIRS) { all[c].box.classList.toggle('is-turn', c === id); if (c !== id) all[c].track.hidden = true; } };
  const button = (id) => { for (const c of CHAIRS) all[c].dealer.hidden = c !== id; };
  const reveal = (id, cards, best) => {
    const p = all[id];
    p.open.replaceChildren(...(cards || []).map((c) => { const e = el('span', 'table3d-card' + ('HD'.includes(c[1]) ? ' is-red' : '')); e.append(el('b', '', c[0] === 'T' ? '10' : c[0]), el('i', '', SUIT[c[1]] || '')); return e; }));
    p.open.hidden = !cards;
    text(p.hand, best?.name || '');
    p.hand.hidden = !best?.name;
    if (cards) act(p, '');
    changed(p);
  };
  const clean = () => { for (const c of CHAIRS) { act(all[c], ''); reveal(c, null, null); all[c].box.classList.remove('is-folded', 'is-winner'); } };
  const fold = (id) => all[id].box.classList.add('is-folded');

  return {
    show(on) { root.hidden = !on; },
    people(at, seat) {
      for (const c of CHAIRS) {
        const p = all[c], s = at[c] ? seat(at[c]) : null;
        p.user = at[c] || null;
        text(p.name, c === 'you' ? words.you : s?.name || '');
        show(p);
        changed(p);
      }
    },
    away(id, user) { const p = all[id]; if (p.user !== user) return; p.user = null; p.box.classList.remove('is-turn', 'is-folded', 'is-winner'); show(p); },
    state(s) { clean(); stacks(s.stacks); button(s.button); s.folded.forEach((c) => c && fold(c)); turn(s.actor); for (const [c, cards] of Object.entries(s.shown)) reveal(c, cards, null); setPot(s.pot); },
    hand(h) { clean(); button(h.button); stacks(h.stacks); turn(null); setPot(0); },
    turn,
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
    size(id) { const p = all[id]; if (p.box.hidden) return [0, 0]; return (p.size ||= [p.box.offsetWidth, p.box.offsetHeight]); },
    close() { root.remove(); }
  };
}
