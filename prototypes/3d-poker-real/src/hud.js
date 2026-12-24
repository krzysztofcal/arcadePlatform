const COPY = {
  pl: {
    opponent: 'Przeciwnik',
    you: 'Ty',
    pot: 'Pula',
    min: 'Min',
    halfPot: '1/2 puli',
    fullPot: 'Pula',
    allIn: 'All in',
    nextHand: 'Następne rozdanie',
    handNo: (n) => `Rozdanie #${n}`,
    dealt: 'Rozdano karty',
    yourTurn: 'Twój ruch',
    thinking: 'Przeciwnik myśli…',
    rebuy: (who) => `${who}: dokupiono do 500`,
    blind: (who, amount) => `${who}: blind ${amount}`,
    refund: (who, amount) => `Zwrot ${amount} (${who})`,
    youWin: (amount, hand) => `Wygrywasz ${amount}${hand ? `: ${hand}` : ''}`,
    botWin: (amount, hand) => `Przeciwnik wygrywa ${amount}${hand ? `: ${hand}` : ''}`,
    splitPot: (a, b, hand) => `Podział puli ${a} / ${b}${hand ? `: ${hand}` : ''}`,
    peekAria: (cards) => `Twoje karty: ${cards}`,
    amountAria: 'Kwota zakładu',
    hudAria: 'Interfejs gry',
    hands: {
      HIGH_CARD: 'wysoka karta',
      PAIR: 'para',
      TWO_PAIR: 'dwie pary',
      TRIPS: 'trójka',
      STRAIGHT: 'strit',
      FLUSH: 'kolor',
      FULL_HOUSE: 'ful',
      QUADS: 'kareta',
      STRAIGHT_FLUSH: 'poker',
      ROYAL_FLUSH: 'poker królewski'
    }
  },
  en: {
    opponent: 'Opponent',
    you: 'You',
    pot: 'Pot',
    min: 'Min',
    halfPot: '1/2 pot',
    fullPot: 'Pot',
    allIn: 'All in',
    nextHand: 'Next hand',
    handNo: (n) => `Hand #${n}`,
    dealt: 'Cards dealt',
    yourTurn: 'Your turn',
    thinking: 'Opponent thinking…',
    rebuy: (who) => `${who}: rebuy to 500`,
    blind: (who, amount) => `${who}: blind ${amount}`,
    refund: (who, amount) => `Refund ${amount} (${who})`,
    youWin: (amount, hand) => `You win ${amount}${hand ? `: ${hand}` : ''}`,
    botWin: (amount, hand) => `Opponent wins ${amount}${hand ? `: ${hand}` : ''}`,
    splitPot: (a, b, hand) => `Split pot ${a} / ${b}${hand ? `: ${hand}` : ''}`,
    peekAria: (cards) => `Your cards: ${cards}`,
    amountAria: 'Bet amount',
    hudAria: 'Game HUD',
    hands: {
      HIGH_CARD: 'high card',
      PAIR: 'pair',
      TWO_PAIR: 'two pair',
      TRIPS: 'three of a kind',
      STRAIGHT: 'straight',
      FLUSH: 'flush',
      FULL_HOUSE: 'full house',
      QUADS: 'four of a kind',
      STRAIGHT_FLUSH: 'straight flush',
      ROYAL_FLUSH: 'royal flush'
    }
  }
};

const SUIT_GLYPH = { S: '♠', H: '♥', D: '♦', C: '♣' };
const RED_SUITS = new Set(['H', 'D']);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clampInt(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function formatRank(code) {
  const rank = code.slice(0, -1);
  return rank === 'T' ? '10' : rank;
}

function makeCardNode(code) {
  const suit = code.slice(-1);
  const card = el('span', RED_SUITS.has(suit) ? 'duel-card is-red' : 'duel-card');
  card.dataset.card = code;
  const r = el('span', 'duel-card__rank', formatRank(code));
  const s = el('span', 'duel-card__suit', SUIT_GLYPH[suit] || suit);
  card.append(r, s);
  return card;
}

export function createHud(root, { onAct, onNext, onPeek, lang } = {}) {
  const locale = lang === 'en' ? COPY.en : COPY.pl;

  const hud = el('div', 'duel-hud');
  hud.setAttribute('aria-label', locale.hudAria);

  // Top bar: opponent plate (top-left) + pot pill (middle top)
  const topBar = el('div', 'duel-hud__top');

  const botPlate = el('div', 'duel-plate duel-plate--bot');
  const botHead = el('div', 'duel-plate__head');
  const botName = el('span', 'duel-plate__name', locale.opponent);
  const botBtn = el('span', 'duel-dealer', 'D');
  botBtn.hidden = true;
  botHead.append(botName, botBtn);
  const botMeta = el('div', 'duel-plate__meta');
  const botStack = el('strong', 'duel-plate__stack', '500');
  const botBet = el('span', 'duel-plate__bet');
  botBet.hidden = true;
  botMeta.append(botStack, botBet);
  botPlate.append(botHead, botMeta);

  const potWrap = el('div', 'duel-pot');
  const potLabel = el('span', 'duel-pot__label', locale.pot);
  const potValue = el('strong', 'duel-pot__value', '0');
  potWrap.append(potLabel, potValue);

  const topSpacer = el('div', 'duel-hud__spacer');
  topBar.append(botPlate, potWrap, topSpacer);

  // Bottom dock: your cards + stack (bottom-left), message line, action row / next button
  const bottomDock = el('div', 'duel-hud__bottom');

  const message = el('p', 'duel-msg');
  message.setAttribute('aria-live', 'polite');

  const bottomGrid = el('div', 'duel-hud__grid');

  const selfArea = el('div', 'duel-self');
  const cardsBtn = el('button', 'duel-cards');
  cardsBtn.type = 'button';
  cardsBtn.hidden = true;

  const selfPlate = el('div', 'duel-plate duel-plate--you');
  const selfHead = el('div', 'duel-plate__head');
  const selfName = el('span', 'duel-plate__name', locale.you);
  const selfBtn = el('span', 'duel-dealer', 'D');
  selfBtn.hidden = true;
  selfHead.append(selfName, selfBtn);
  const selfMeta = el('div', 'duel-plate__meta');
  const selfStack = el('strong', 'duel-plate__stack', '500');
  const selfBet = el('span', 'duel-plate__bet');
  selfBet.hidden = true;
  selfMeta.append(selfStack, selfBet);
  selfPlate.append(selfHead, selfMeta);
  selfArea.append(cardsBtn, selfPlate);

  const controls = el('div', 'duel-controls');

  const sizingRow = el('div', 'duel-sizing');
  const chipsRow = el('div', 'duel-chips');
  const chipMin = el('button', 'duel-chip', locale.min);
  const chipHalf = el('button', 'duel-chip', locale.halfPot);
  const chipPot = el('button', 'duel-chip', locale.fullPot);
  const chipAllIn = el('button', 'duel-chip', locale.allIn);
  [chipMin, chipHalf, chipPot, chipAllIn].forEach((b) => { b.type = 'button'; });
  chipsRow.append(chipMin, chipHalf, chipPot, chipAllIn);

  const sliderWrap = el('div', 'duel-slider-wrap');
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'duel-slider';
  slider.setAttribute('aria-label', locale.amountAria);
  sliderWrap.append(slider);

  sizingRow.append(chipsRow, sliderWrap);

  const actionsRow = el('div', 'duel-actions');
  const foldBtn = el('button', 'duel-btn duel-btn--fold', 'Fold');
  const callBtn = el('button', 'duel-btn duel-btn--call', 'Check');
  const raiseBtn = el('button', 'duel-btn duel-btn--raise', 'Bet');
  [foldBtn, callBtn, raiseBtn].forEach((b) => { b.type = 'button'; });
  actionsRow.append(foldBtn, callBtn, raiseBtn);

  const nextBtn = el('button', 'duel-btn duel-btn--next', locale.nextHand);
  nextBtn.type = 'button';
  nextBtn.hidden = true;

  controls.append(sizingRow, actionsRow, nextBtn);
  bottomGrid.append(selfArea, controls);
  bottomDock.append(message, bottomGrid);
  hud.append(topBar, bottomDock);
  root.append(hud);

  const state = {
    busy: false,
    yourTurn: false,
    ended: false,
    pot: 0,
    bets: { you: 0, bot: 0 },
    stacks: { you: 500, bot: 500 },
    legal: null,
    sliderAmount: 0,
    sizing: false,
    showdownHands: null
  };

  function actorLabel(who) {
    return who === 'you' ? locale.you : locale.opponent;
  }

  function translateHand(name) {
    return locale.hands[name] || name || '';
  }

  function renderStacksAndBets() {
    selfStack.textContent = String(state.stacks.you);
    botStack.textContent = String(state.stacks.bot);
    potValue.textContent = String(state.pot);

    if (state.bets.you > 0) {
      selfBet.textContent = String(state.bets.you);
      selfBet.hidden = false;
    } else {
      selfBet.hidden = true;
    }
    if (state.bets.bot > 0) {
      botBet.textContent = String(state.bets.bot);
      botBet.hidden = false;
    } else {
      botBet.hidden = true;
    }
  }

  function syncRaiseLabel() {
    const legal = state.legal;
    const kind = legal?.raiseKind === 'RAISE' ? 'Raise' : 'Bet';
    if (legal && legal.raiseKind) {
      raiseBtn.textContent = state.sizing ? `${kind} ${state.sliderAmount}` : kind;
    } else {
      raiseBtn.textContent = kind;
    }
  }

  function renderControls() {
    const active = state.yourTurn && !state.ended && !state.busy;
    const legal = state.legal;

    if (!active) state.sizing = false;
    // the table stays uncovered: sizes appear after the first tap on Bet / Raise
    sizingRow.hidden = !active || !state.sizing;
    actionsRow.hidden = !active;
    nextBtn.hidden = !state.ended;
    nextBtn.disabled = state.busy || !state.ended;

    foldBtn.disabled = !active || !legal?.canFold;

    if (legal?.call > 0) {
      callBtn.textContent = `Call ${legal.call}`;
      callBtn.disabled = !active;
    } else {
      callBtn.textContent = 'Check';
      callBtn.disabled = !active || !legal?.canCheck;
    }

    const canRaise = active && !!legal?.raiseKind && legal.minRaise != null && legal.maxRaise != null;
    if (canRaise) {
      slider.min = String(legal.minRaise);
      slider.max = String(legal.maxRaise);
      slider.step = '1';
      state.sliderAmount = clampInt(state.sliderAmount || legal.minRaise, legal.minRaise, legal.maxRaise);
      slider.value = String(state.sliderAmount);
    } else {
      slider.min = '0';
      slider.max = '0';
      slider.value = '0';
    }

    slider.disabled = !canRaise;
    raiseBtn.disabled = !canRaise;
    [chipMin, chipHalf, chipPot, chipAllIn].forEach((b) => { b.disabled = !canRaise; });
    syncRaiseLabel();
  }

  function setSliderAmount(val) {
    const legal = state.legal;
    if (!legal || legal.minRaise == null || legal.maxRaise == null) return;
    state.sliderAmount = clampInt(val, legal.minRaise, legal.maxRaise);
    slider.value = String(state.sliderAmount);
    syncRaiseLabel();
  }

  function setMessage(text) {
    message.textContent = text || '';
  }

  function setWinnerHighlight(winners) {
    const set = new Set(Array.isArray(winners) ? winners : []);
    selfPlate.classList.toggle('is-winner', set.has('you'));
    botPlate.classList.toggle('is-winner', set.has('bot'));
  }

  function clearWinnerHighlight() {
    selfPlate.classList.remove('is-winner');
    botPlate.classList.remove('is-winner');
  }

  function handlePeek() {
    if (typeof onPeek === 'function') onPeek();
  }

  function handleNext() {
    if (state.busy || !state.ended) return;
    if (typeof onNext === 'function') onNext();
  }

  function handleFold() {
    if (!state.yourTurn || state.busy || !state.legal?.canFold) return;
    if (typeof onAct === 'function') onAct({ type: 'FOLD' });
  }

  function handleCallOrCheck() {
    if (!state.yourTurn || state.busy || !state.legal) return;
    if (state.legal.call > 0) {
      if (typeof onAct === 'function') onAct({ type: 'CALL' });
    } else if (state.legal.canCheck) {
      if (typeof onAct === 'function') onAct({ type: 'CHECK' });
    }
  }

  function handleRaise() {
    if (!state.yourTurn || state.busy || !state.legal?.raiseKind) return;
    if (!state.sizing) {
      state.sizing = true;
      renderControls();
      return;
    }
    if (typeof onAct === 'function') {
      onAct({ type: state.legal.raiseKind, amount: state.sliderAmount });
    }
  }

  function handleSliderInput() {
    setSliderAmount(Number(slider.value));
  }

  function computePreset(kind) {
    const legal = state.legal;
    if (!legal || !legal.raiseKind) return 0;
    if (kind === 'min') return legal.minRaise;
    if (kind === 'allIn') return legal.maxRaise;
    const currentBet = (state.bets.you || 0) + (legal.call || 0);
    const potAfterCall = state.pot + (legal.call || 0);
    const target = kind === 'half'
      ? currentBet + potAfterCall / 2
      : currentBet + potAfterCall;
    return clampInt(target, legal.minRaise, legal.maxRaise);
  }

  const onMinClick = () => setSliderAmount(computePreset('min'));
  const onHalfClick = () => setSliderAmount(computePreset('half'));
  const onPotClick = () => setSliderAmount(computePreset('pot'));
  const onAllInClick = () => setSliderAmount(computePreset('allIn'));

  cardsBtn.addEventListener('click', handlePeek);
  nextBtn.addEventListener('click', handleNext);
  foldBtn.addEventListener('click', handleFold);
  callBtn.addEventListener('click', handleCallOrCheck);
  raiseBtn.addEventListener('click', handleRaise);
  slider.addEventListener('input', handleSliderInput);
  chipMin.addEventListener('click', onMinClick);
  chipHalf.addEventListener('click', onHalfClick);
  chipPot.addEventListener('click', onPotClick);
  chipAllIn.addEventListener('click', onAllInClick);

  renderStacksAndBets();
  renderControls();

  return {
    handle(event) {
      if (!event || typeof event !== 'object') return;
      switch (event.type) {
        case 'rebuy': {
          state.stacks = { ...event.stacks };
          renderStacksAndBets();
          setMessage(locale.rebuy(actorLabel(event.who)));
          break;
        }
        case 'hand': {
          state.ended = false;
          state.yourTurn = false;
          state.legal = null;
          state.showdownHands = null;
          state.pot = 0;
          state.bets = { you: 0, bot: 0 };
          state.stacks = { ...event.stacks };
          selfBtn.hidden = event.button !== 'you';
          botBtn.hidden = event.button !== 'bot';
          cardsBtn.hidden = true;
          cardsBtn.replaceChildren();
          clearWinnerHighlight();
          botPlate.classList.remove('is-thinking');
          renderStacksAndBets();
          renderControls();
          setMessage(locale.handNo(event.handNo));
          break;
        }
        case 'blind': {
          state.bets = { ...event.bets };
          state.stacks = { ...event.stacks };
          state.pot = event.pot;
          renderStacksAndBets();
          setMessage(locale.blind(actorLabel(event.who), event.amount));
          break;
        }
        case 'deal': {
          cardsBtn.replaceChildren(...(event.you || []).map(makeCardNode));
          cardsBtn.setAttribute('aria-label', locale.peekAria((event.you || []).join(' ')));
          cardsBtn.hidden = false;
          setMessage(locale.dealt);
          break;
        }
        case 'turn': {
          state.yourTurn = event.who === 'you';
          state.legal = state.yourTurn ? event.legal : null;
          if (state.yourTurn && state.legal?.minRaise != null) {
            state.sliderAmount = state.legal.minRaise;
          }
          botPlate.classList.toggle('is-thinking', event.who === 'bot');
          renderControls();
          if (state.yourTurn) setMessage(locale.yourTurn);
          break;
        }
        case 'think': {
          botPlate.classList.add('is-thinking');
          setMessage(locale.thinking);
          break;
        }
        case 'action': {
          state.yourTurn = false;
          state.legal = null;
          state.bets = { ...event.bets };
          state.stacks = { ...event.stacks };
          state.pot = event.pot;
          botPlate.classList.remove('is-thinking');
          renderStacksAndBets();
          renderControls();
          const whoText = actorLabel(event.who);
          const act = event.action;
          if (act === 'FOLD') setMessage(`${whoText}: Fold`);
          else if (act === 'CHECK') setMessage(`${whoText}: Check`);
          else if (act === 'CALL') setMessage(`${whoText}: Call ${event.amount}`);
          else if (act === 'BET') setMessage(`${whoText}: Bet ${event.amount}`);
          else if (act === 'RAISE') setMessage(`${whoText}: Raise ${event.bets?.[event.who] ?? event.amount}`);
          break;
        }
        case 'street': {
          state.bets = { you: 0, bot: 0 };
          state.pot = event.pot;
          renderStacksAndBets();
          const label = event.street === 'FLOP' ? 'Flop' : event.street === 'TURN' ? 'Turn' : 'River';
          setMessage(`${label}: ${(event.cards || []).join(' ')}`);
          break;
        }
        case 'showdown': {
          state.showdownHands = event.best || null;
          break;
        }
        case 'refund': {
          state.stacks = {
            ...state.stacks,
            [event.who]: Number(state.stacks[event.who] ?? 0) + Number(event.amount ?? 0)
          };
          state.pot = Math.max(0, state.pot - Number(event.amount ?? 0));
          renderStacksAndBets();
          break;
        }
        case 'award': {
          state.stacks = { ...event.stacks };
          state.bets = { you: 0, bot: 0 };
          state.pot = 0;
          renderStacksAndBets();
          const winners = event.winners || [];
          setWinnerHighlight(winners);
          if (winners.length === 2) {
            const hand = translateHand(state.showdownHands?.you?.name);
            setMessage(locale.splitPot(event.amounts?.you ?? 0, event.amounts?.bot ?? 0, hand));
          } else if (winners[0] === 'you') {
            const hand = translateHand(state.showdownHands?.you?.name);
            setMessage(locale.youWin(event.amounts?.you ?? 0, hand));
          } else if (winners[0] === 'bot') {
            const hand = translateHand(state.showdownHands?.bot?.name);
            setMessage(locale.botWin(event.amounts?.bot ?? 0, hand));
          }
          break;
        }
        case 'end': {
          state.ended = true;
          state.yourTurn = false;
          state.legal = null;
          state.stacks = { ...event.stacks };
          botPlate.classList.remove('is-thinking');
          renderStacksAndBets();
          renderControls();
          break;
        }
      }
    },

    setBusy(flag) {
      state.busy = Boolean(flag);
      renderControls();
    },

    destroy() {
      cardsBtn.removeEventListener('click', handlePeek);
      nextBtn.removeEventListener('click', handleNext);
      foldBtn.removeEventListener('click', handleFold);
      callBtn.removeEventListener('click', handleCallOrCheck);
      raiseBtn.removeEventListener('click', handleRaise);
      slider.removeEventListener('input', handleSliderInput);
      chipMin.removeEventListener('click', onMinClick);
      chipHalf.removeEventListener('click', onHalfClick);
      chipPot.removeEventListener('click', onPotClick);
      chipAllIn.removeEventListener('click', onAllInClick);
      hud.remove();
    }
  };
}
