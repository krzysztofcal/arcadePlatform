import { wait } from './tween.js';

/** The page ?proba=1: two movements again and again, taken from films or made the old way, so that they can be compared. */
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
  row(['Krupierka rozdaje', () => state.what === 'karty', choose('karty', 'krupierka')], ['Marek stawia', () => state.what === 'zetony', choose('zetony', 'marek')]);
  row(['Ruch z filmu', () => state.film, () => { state.film = director.recorded = true; }], ['Poprzedni', () => !state.film, () => { state.film = director.recorded = false; }], ['Wolniej', () => state.slow, () => { state.slow = !state.slow; tempo(state.slow ? 0.35 : 1); }]);
  paint();
  panel.hidden = false;
  go('krupierka', true);
  const rounds = {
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
      await wait(1.6);
    }
  };
  for (;;) await rounds[state.what]();
}
