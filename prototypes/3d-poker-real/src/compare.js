import { wait } from '../../../poker/table3d/src/tween.js';
import { GESTURES } from '../../../poker/table3d/src/gestures.js';

/** The page ?proba=1: the movements again and again, taken from films or made the old way, so that they can be compared. */
export async function compare({ panel, director, chips, go, tempo }) {
  const state = { what: 'karty', film: true, slow: false }, buttons = [];
  const paint = () => { for (const [b, on] of buttons) b.setAttribute('aria-pressed', String(on())); };
  const row = (...items) => {
    const box = document.createElement('div');
    for (const [text, on, click] of items) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = text;
      b.addEventListener('click', () => { click(); paint(); });
      buttons.push([b, on]); box.append(b);
    }
    panel.append(box);
  };
  const choose = (what, shot) => () => { state.what = what; go(shot); };
  row(['Krupierka rozdaje', () => state.what === 'karty', choose('karty', 'krupierka')], ['Marek: żetony', () => state.what === 'zetony', choose('zetony', 'marek')], ['Marek: karty', () => state.what === 'gra', choose('gra', 'marek')]);
  row(['Marek: reakcje', () => state.what === 'reakcje', choose('reakcje', 'p3')], ['Ruta: reakcje', () => state.what === 'reakcje4', choose('reakcje4', 'p4')], ['Ty: reakcje', () => state.what === 'reakcje0', choose('reakcje0', 'gracz')]);
  row(['Wejścia i wyjścia', () => state.what === 'goscie', choose('goscie', 'caly')]);
  row(['Ruch z filmu', () => state.film, () => { state.film = director.recorded = true; }], ['Poprzedni', () => !state.film, () => { state.film = director.recorded = false; }], ['Wolniej', () => state.slow, () => { state.slow = !state.slow; tempo(state.slow ? 0.35 : 1); }]);
  paint();
  panel.hidden = false;
  go('krupierka', true);
  let open = false;
  let next = 0;
  const reactions = (who) => async () => { await director.react(who, GESTURES[next++ % GESTURES.length]); await wait(0.9); };
  const rounds = {
    reakcje: reactions('p3'),
    reakcje4: reactions('p4'),
    reakcje0: reactions('you'),
    goscie: async () => { // gets up, walks out, comes back
      const who = ['p3', 'p5', 'p1', 'p4', 'p2'][next++ % 5], { guest } = director.people[who];
      chips.set('stack-' + who, 500);
      await director.leave({ who, amount: 500 });
      await wait(1.2);
      await director.arrive({ who, guest, amount: 500 });
      await wait(1.2);
    },
    karty: async () => {
      await director.deal(['QS', '9H'], ['p3', 'you']);
      await wait(0.5);
      if (state.what === 'karty') await director.street(['QH', '7C', '2D'], 'FLOP');
      await wait(0.9);
      await director.clear();
      await wait(0.6);
    },
    zetony: async () => {
      chips.set('stack-p3', 500); chips.set('bet-p3', 0);
      await wait(0.5);
      await director.push('p3', 60, false);
      await wait(1);
      if (state.what === 'zetony') await director.push('p3', 440, true);
      await wait(1.2);
      if (state.what === 'zetony') await director.rake('p3', 500);
      await wait(1.4);
    },
    gra: async () => {
      open = !open;
      director.folded = new Set();
      await director.deal(['QS', '9H'], ['p3']);
      await wait(0.3);
      await director.peek('p3', 1.6);
      await wait(0.7);
      if (state.what === 'gra') await director.play({ type: 'action', who: 'p3', action: 'CHECK' });
      await wait(1);
      if (open) await director.show('p3', ['QS', '9H']); else await director.play({ type: 'action', who: 'p3', action: 'FOLD' });
      await wait(1.6);
      await director.clear();
      chips.set('bet-p3', 0);
      await wait(0.8);
    }
  };
  for (;;) await rounds[state.what]();
}
