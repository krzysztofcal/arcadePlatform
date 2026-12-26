import { REACTIONS, COOLDOWN, BUBBLE } from './social.js';

export const NAMES = { p1: 'Halina', p2: 'Leon', p3: 'Marek', p4: 'Ruta', p5: 'Kai' };

const OPPONENTS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const ALL_SEATS = ['you', ...OPPONENTS];

const COPY = {
  pl: {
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
    thinking: (who) => `${who} myśli…`,
    rebuy: (who) => `${who}: dokupiono do 500`,
    blind: (who, amount) => `${who}: blind ${amount}`,
    winSingle: (who, amount, hand) => `${who === 'you' ? 'Wygrywasz' : `${who} wygrywa`} ${amount}${hand ? `: ${hand}` : ''}`,
    splitPot: (parts, hand) => `Podział puli: ${parts}${hand ? ` (${hand})` : ''}`,
    sidePot: (idx, total, text) => `${total > 1 ? `Boczna ${idx}` : 'Pula boczna'}: ${text}`,
    peekAria: (cards) => `Twoje karty: ${cards}`,
    amountAria: 'Kwota zakładu',
    hudAria: 'Interfejs gry',
    reactionsAria: 'Reakcje',
    timedOut: (act) => `Czas minął: ${act}`,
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
    thinking: (who) => `${who} thinking…`,
    rebuy: (who) => `${who}: rebuy to 500`,
    blind: (who, amount) => `${who}: blind ${amount}`,
    winSingle: (who, amount, hand) => `${who === 'you' ? 'You win' : `${who} wins`} ${amount}${hand ? `: ${hand}` : ''}`,
    splitPot: (parts, hand) => `Split pot: ${parts}${hand ? ` (${hand})` : ''}`,
    sidePot: (idx, total, text) => `${total > 1 ? `Side ${idx}` : 'Side pot'}: ${text}`,
    peekAria: (cards) => `Your cards: ${cards}`,
    amountAria: 'Bet amount',
    hudAria: 'Game HUD',
    reactionsAria: 'Reactions',
    timedOut: (act) => `Time is up: ${act}`,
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

function zeroSix() {
  return { you: 0, p1: 0, p2: 0, p3: 0, p4: 0, p5: 0 };
}

function startSix() {
  return { you: 500, p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 };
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

export function createHud6(root, { lang, onAct, onNext, onPeek, onReact } = {}) {
  const locale = lang === 'en' ? COPY.en : COPY.pl;
  const langKey = lang === 'en' ? 'en' : 'pl';

  const hud = el('div', 'duel-hud hud6');
  hud.setAttribute('aria-label', locale.hudAria);

  const platesLayer = el('div', 'hud6-plates');
  const opponentMap = new Map();

  for (const id of OPPONENTS) {
    const plateEl = el('div', 'duel-plate hud6-plate');
    plateEl.dataset.seat = id;
    plateEl.hidden = true;
    const head = el('div', 'duel-plate__head');
    const nameEl = el('span', 'duel-plate__name', NAMES[id] || id);
    const dealerEl = el('span', 'duel-dealer', 'D');
    dealerEl.hidden = true;
    head.append(nameEl, dealerEl);
    const meta = el('div', 'duel-plate__meta');
    const stackEl = el('strong', 'duel-plate__stack', '500');
    const actionEl = el('span', 'duel-plate__bet hud6-plate__act');
    actionEl.hidden = true;
    meta.append(stackEl, actionEl);
    const clockSec = el('span', 'hud6-clock-sec');
    clockSec.hidden = true;
    const clockTrack = el('div', 'hud6-clock-track');
    clockTrack.hidden = true;
    const clockFill = el('div', 'hud6-clock-fill');
    clockTrack.append(clockFill);
    plateEl.append(head, meta, clockSec, clockTrack);

    const bubbleEl = el('div', 'hud6-bubble hud6-bubble--opp');
    bubbleEl.hidden = true;
    const bubbleEmoji = el('span', 'hud6-bubble__emoji');
    const bubbleText = el('span', 'hud6-bubble__text');
    bubbleEl.append(bubbleEmoji, bubbleText);

    platesLayer.append(plateEl, bubbleEl);
    opponentMap.set(id, {
      plate: plateEl,
      dealer: dealerEl,
      stack: stackEl,
      action: actionEl,
      clockSec,
      clockTrack,
      clockFill,
      bubble: bubbleEl,
      bubbleEmoji,
      bubbleText,
      bubbleActive: false,
      folded: false,
      allIn: false,
      lastAction: '',
      x: null,
      y: null,
      visible: false
    });
  }

  const topBar = el('div', 'duel-hud__top hud6__top');
  const leftSpacer = el('div', 'duel-hud__spacer');
  const potWrap = el('div', 'duel-pot');
  const potLabel = el('span', 'duel-pot__label', locale.pot);
  const potValue = el('strong', 'duel-pot__value', '0');
  potWrap.append(potLabel, potValue);
  const rightSpacer = el('div', 'duel-hud__spacer');
  topBar.append(leftSpacer, potWrap, rightSpacer);

  const bottomDock = el('div', 'duel-hud__bottom');

  const message = el('div', 'duel-msg hud6-msg');
  message.setAttribute('aria-live', 'polite');
  message.hidden = true;
  const msgMain = el('span', 'hud6-msg__main');
  const msgSub = el('span', 'hud6-msg__sub');
  msgSub.hidden = true;
  message.append(msgMain, msgSub);

  const bottomGrid = el('div', 'duel-hud__grid');

  const selfArea = el('div', 'duel-self hud6-self');
  const cardsBtn = el('button', 'duel-cards');
  cardsBtn.type = 'button';
  cardsBtn.hidden = true;

  const selfWrap = el('div', 'hud6-self-wrap');
  const selfPlate = el('div', 'duel-plate duel-plate--you hud6-plate--you');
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
  const selfClockSec = el('span', 'hud6-clock-sec');
  selfClockSec.hidden = true;
  const selfClockTrack = el('div', 'hud6-clock-track');
  selfClockTrack.hidden = true;
  const selfClockFill = el('div', 'hud6-clock-fill');
  selfClockTrack.append(selfClockFill);
  selfPlate.append(selfHead, selfMeta, selfClockSec, selfClockTrack);

  const selfBubble = el('div', 'hud6-bubble hud6-bubble--you');
  selfBubble.hidden = true;
  const selfBubbleEmoji = el('span', 'hud6-bubble__emoji');
  const selfBubbleText = el('span', 'hud6-bubble__text');
  selfBubble.append(selfBubbleEmoji, selfBubbleText);
  selfWrap.append(selfPlate, selfBubble);

  const reactBtn = el('button', 'hud6-react-btn');
  reactBtn.type = 'button';
  reactBtn.setAttribute('aria-label', locale.reactionsAria);
  reactBtn.setAttribute('aria-expanded', 'false');
  const reactIcon = el('span', 'hud6-react-btn__icon', '🙂');
  const reactCd = el('span', 'hud6-react-btn__cd');
  reactCd.hidden = true;
  reactBtn.append(reactIcon, reactCd);

  const reactPanel = el('div', 'hud6-react-panel');
  reactPanel.hidden = true;
  reactPanel.setAttribute('role', 'group');
  reactPanel.setAttribute('aria-label', locale.reactionsAria);
  for (const [key, item] of Object.entries(REACTIONS)) {
    if (!item.human) continue;
    const itemBtn = el('button', 'hud6-react-item');
    itemBtn.type = 'button';
    itemBtn.dataset.reaction = key;
    const eSpan = el('span', 'hud6-react-item__emoji', item.emoji);
    const tSpan = el('span', 'hud6-react-item__text', item[langKey]);
    itemBtn.append(eSpan, tSpan);
    reactPanel.append(itemBtn);
  }

  selfArea.append(cardsBtn, selfWrap, reactBtn, reactPanel);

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

  const ownClockWrap = el('div', 'hud6-own-clock');
  ownClockWrap.hidden = true;
  const ownClockTrack = el('div', 'hud6-own-clock__track');
  const ownClockFill = el('div', 'hud6-own-clock__fill');
  ownClockTrack.append(ownClockFill);
  const ownClockSec = el('span', 'hud6-own-clock__sec');
  ownClockWrap.append(ownClockTrack, ownClockSec);

  const actionsRow = el('div', 'duel-actions');
  const foldBtn = el('button', 'duel-btn duel-btn--fold', 'Fold');
  const callBtn = el('button', 'duel-btn duel-btn--call', 'Check');
  const raiseBtn = el('button', 'duel-btn duel-btn--raise', 'Bet');
  [foldBtn, callBtn, raiseBtn].forEach((b) => { b.type = 'button'; });
  actionsRow.append(foldBtn, callBtn, raiseBtn);

  const nextBtn = el('button', 'duel-btn duel-btn--next', locale.nextHand);
  nextBtn.type = 'button';
  nextBtn.hidden = true;

  controls.append(sizingRow, ownClockWrap, actionsRow, nextBtn);
  bottomGrid.append(selfArea, controls);
  bottomDock.append(message, bottomGrid);
  hud.append(platesLayer, topBar, bottomDock);
  root.append(hud);

  const state = {
    busy: false,
    yourTurn: false,
    ended: false,
    pot: 0,
    bets: zeroSix(),
    stacks: startSix(),
    legal: null,
    sliderAmount: 0,
    sizing: false,
    showdownHands: null
  };

  function actorLabel(who) {
    return who === 'you' ? locale.you : (NAMES[who] || who);
  }

  function translateHand(name) {
    return locale.hands[name] || name || '';
  }

  function setMessage(mainText, subText = '') {
    const main = mainText || '';
    const sub = subText || '';
    msgMain.textContent = main;
    msgSub.textContent = sub;
    msgSub.hidden = !sub;
    message.hidden = !main && !sub;
  }

  function renderOpponentAction(entry, id) {
    const text = entry.lastAction || (state.bets[id] > 0 ? String(state.bets[id]) : '');
    if (text) {
      entry.action.textContent = text;
      entry.action.hidden = false;
    } else {
      entry.action.textContent = '';
      entry.action.hidden = true;
    }
  }

  function renderStacksAndBets() {
    selfStack.textContent = String(state.stacks.you ?? 0);
    potValue.textContent = String(state.pot);
    if (state.bets.you > 0) {
      selfBet.textContent = String(state.bets.you);
      selfBet.hidden = false;
    } else {
      selfBet.hidden = true;
    }
    for (const id of OPPONENTS) {
      const entry = opponentMap.get(id);
      entry.stack.textContent = String(state.stacks[id] ?? 0);
      renderOpponentAction(entry, id);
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

  function setTurnHighlight(who) {
    selfPlate.classList.toggle('is-turn', who === 'you');
    for (const id of OPPONENTS) {
      const entry = opponentMap.get(id);
      const isTurn = id === who;
      entry.plate.classList.toggle('is-turn', isTurn);
      entry.plate.classList.toggle('is-thinking', isTurn);
    }
  }

  function setWinnerHighlight(winners) {
    const set = new Set(Array.isArray(winners) ? winners : []);
    selfPlate.classList.toggle('is-winner', set.has('you'));
    for (const id of OPPONENTS) {
      opponentMap.get(id).plate.classList.toggle('is-winner', set.has(id));
    }
  }

  function clearWinnerHighlight() {
    selfPlate.classList.remove('is-winner');
    for (const id of OPPONENTS) {
      opponentMap.get(id).plate.classList.remove('is-winner');
    }
  }

  function formatPotSummary(pot) {
    const potWinners = Array.isArray(pot?.winners) ? pot.winners : [];
    if (potWinners.length === 0) return '';
    const hand = translateHand(state.showdownHands?.[potWinners[0]]?.name);
    if (potWinners.length === 1) {
      const w = potWinners[0];
      const won = pot.shares?.[w] ?? pot.amount ?? 0;
      return locale.winSingle(w === 'you' ? 'you' : actorLabel(w), won, hand);
    }
    const parts = potWinners.map((w) => `${actorLabel(w)} ${pot.shares?.[w] ?? 0}`).join(', ');
    return locale.splitPot(parts, hand);
  }

  function formatSidePotShort(pot) {
    const potWinners = Array.isArray(pot?.winners) ? pot.winners : [];
    if (potWinners.length === 0) return '';
    const hand = translateHand(state.showdownHands?.[potWinners[0]]?.name);
    if (potWinners.length === 1) {
      const w = potWinners[0];
      const won = pot.shares?.[w] ?? pot.amount ?? 0;
      return `${actorLabel(w)} ${won}${hand ? ` (${hand})` : ''}`;
    }
    const parts = potWinners.map((w) => `${actorLabel(w)} ${pot.shares?.[w] ?? 0}`).join(', ');
    return `${parts}${hand ? ` (${hand})` : ''}`;
  }

  function formatActionLabel(event) {
    const act = event.action;
    if (act === 'FOLD') return 'Fold';
    if (event.allIn) return 'All in';
    if (act === 'CHECK') return 'Check';
    if (act === 'CALL') return `Call ${event.amount}`;
    if (act === 'BET') return `Bet ${event.amount}`;
    if (act === 'RAISE') return `Raise ${event.bets?.[event.who] ?? event.amount}`;
    return '';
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

  const clockUi = { who: null, sec: -1, scale: -1, hue: -1, warn: false };
  const bubbleTimers = new Map();
  let panelOpen = false;
  let cooldownUntil = 0;
  let cooldownTimer = null;

  function getClockTarget(who) {
    if (who === 'you') {
      return { plate: selfPlate, secEl: selfClockSec, trackEl: selfClockTrack, fillEl: selfClockFill };
    }
    const entry = opponentMap.get(who);
    if (!entry) return null;
    return { plate: entry.plate, secEl: entry.clockSec, trackEl: entry.clockTrack, fillEl: entry.clockFill };
  }

  function hideClockTarget(who) {
    const t = getClockTarget(who);
    if (!t) return;
    t.trackEl.hidden = true;
    t.secEl.hidden = true;
    t.plate.classList.remove('is-clock-warn');
  }

  function positionOpponentBubble(entry) {
    if (!entry.bubbleActive || !entry.visible) {
      entry.bubble.hidden = true;
      return;
    }
    entry.bubble.hidden = false;
    const vw = root.clientWidth || window.innerWidth || 360;
    const vh = root.clientHeight || window.innerHeight || 800;
    const bw = entry.bubble.offsetWidth || 96;
    const bh = entry.bubble.offsetHeight || 28;
    const ph = entry.plate.offsetHeight || 42;
    const margin = 8;
    const halfBw = bw / 2;
    const bx = Math.max(margin + halfBw, Math.min(vw - margin - halfBw, entry.x));
    const aboveY = entry.y - ph / 2 - bh - 8;
    let by;
    if (aboveY >= margin) {
      by = aboveY;
      entry.bubble.classList.remove('is-below');
    } else {
      by = Math.min(vh - bh - margin, entry.y + ph / 2 + 8);
      entry.bubble.classList.add('is-below');
    }
    entry.bubble.style.transform = `translate(${Math.round(bx - halfBw)}px, ${Math.round(by)}px)`;
  }

  function closePanel() {
    if (!panelOpen) return;
    panelOpen = false;
    reactPanel.hidden = true;
    reactBtn.setAttribute('aria-expanded', 'false');
  }

  function syncCooldown() {
    const leftMs = cooldownUntil - Date.now();
    if (leftMs <= 0) {
      if (cooldownTimer) {
        clearInterval(cooldownTimer);
        cooldownTimer = null;
      }
      cooldownUntil = 0;
      reactBtn.disabled = false;
      reactIcon.hidden = false;
      reactCd.hidden = true;
      reactCd.textContent = '';
      return;
    }
    const sec = String(Math.ceil(leftMs / 1000));
    if (reactCd.textContent !== sec) reactCd.textContent = sec;
  }

  function startCooldown() {
    cooldownUntil = Date.now() + COOLDOWN * 1000;
    reactBtn.disabled = true;
    reactIcon.hidden = true;
    reactCd.hidden = false;
    reactCd.textContent = String(COOLDOWN);
    if (cooldownTimer) clearInterval(cooldownTimer);
    cooldownTimer = setInterval(syncCooldown, 200);
  }

  function handleReactToggle() {
    if (reactBtn.disabled) return;
    if (panelOpen) {
      closePanel();
    } else {
      panelOpen = true;
      reactPanel.hidden = false;
      reactBtn.setAttribute('aria-expanded', 'true');
    }
  }

  function handlePanelClick(e) {
    const btn = e.target.closest('[data-reaction]');
    if (!btn) return;
    const key = btn.dataset.reaction;
    closePanel();
    startCooldown();
    if (typeof onReact === 'function') onReact(key);
  }

  function handleDocKeydown(e) {
    if (e.key === 'Escape' && panelOpen) {
      closePanel();
      reactBtn.focus();
    }
  }

  function handleDocPointerdown(e) {
    if (panelOpen && !reactPanel.contains(e.target) && !reactBtn.contains(e.target)) {
      closePanel();
    }
  }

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
  reactBtn.addEventListener('click', handleReactToggle);
  reactPanel.addEventListener('click', handlePanelClick);
  document.addEventListener('keydown', handleDocKeydown);
  document.addEventListener('pointerdown', handleDocPointerdown);

  renderStacksAndBets();
  renderControls();

  return {
    plate(id, x, y, visible) {
      const entry = opponentMap.get(id);
      if (!entry) return;
      const show = Boolean(visible) && Number.isFinite(x) && Number.isFinite(y);
      const visChanged = entry.visible !== show;
      if (visChanged) {
        entry.visible = show;
        entry.plate.hidden = !show;
      }
      if (!show) {
        if (visChanged && entry.bubbleActive) entry.bubble.hidden = true;
        return;
      }
      const nx = Math.round(x);
      const ny = Math.round(y);
      const moved = entry.x !== nx || entry.y !== ny;
      if (moved) {
        entry.x = nx;
        entry.y = ny;
        entry.plate.style.transform = `translate(${nx}px, ${ny}px) translate(-50%, -50%)`;
      }
      if (entry.bubbleActive && (moved || visChanged)) {
        positionOpponentBubble(entry);
      }
    },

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
          state.bets = zeroSix();
          state.stacks = { ...event.stacks };
          selfBtn.hidden = event.button !== 'you';
          selfPlate.classList.remove('is-folded');
          for (const id of OPPONENTS) {
            const entry = opponentMap.get(id);
            entry.dealer.hidden = event.button !== id;
            entry.folded = false;
            entry.allIn = false;
            entry.lastAction = '';
            entry.plate.classList.remove('is-folded');
          }
          cardsBtn.hidden = true;
          cardsBtn.replaceChildren();
          clearWinnerHighlight();
          setTurnHighlight(null);
          renderStacksAndBets();
          renderControls();
          setMessage(locale.handNo(event.handNo));
          break;
        }
        case 'blind': {
          state.bets = { ...event.bets };
          state.stacks = { ...event.stacks };
          state.pot = event.pot;
          const entry = opponentMap.get(event.who);
          if (entry) {
            if (state.stacks[event.who] === 0) {
              entry.allIn = true;
              entry.lastAction = 'All in';
            } else {
              entry.lastAction = String(event.amount);
            }
          }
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
          setTurnHighlight(event.who);
          renderControls();
          if (state.yourTurn) setMessage(locale.yourTurn);
          break;
        }
        case 'think': {
          setTurnHighlight(event.who);
          setMessage(locale.thinking(actorLabel(event.who)));
          break;
        }
        case 'action': {
          state.yourTurn = false;
          state.legal = null;
          state.bets = { ...event.bets };
          state.stacks = { ...event.stacks };
          state.pot = event.pot;
          setTurnHighlight(null);
          const actionText = formatActionLabel(event);
          if (event.who === 'you') {
            if (event.action === 'FOLD') selfPlate.classList.add('is-folded');
          } else {
            const entry = opponentMap.get(event.who);
            if (entry) {
              entry.lastAction = actionText;
              if (event.action === 'FOLD') {
                entry.folded = true;
                entry.plate.classList.add('is-folded');
              }
              if (event.allIn) entry.allIn = true;
            }
          }
          renderStacksAndBets();
          renderControls();
          setMessage(`${actorLabel(event.who)}: ${actionText}`);
          break;
        }
        case 'street': {
          state.bets = zeroSix();
          state.pot = event.pot;
          for (const id of OPPONENTS) {
            const entry = opponentMap.get(id);
            if (!entry.folded && !entry.allIn) entry.lastAction = '';
          }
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
          state.bets = zeroSix();
          state.pot = 0;
          renderStacksAndBets();
          const winners = event.winners || [];
          setWinnerHighlight(winners);
          const pots = Array.isArray(event.pots) ? event.pots : [];
          if (pots.length > 0) {
            const mainText = formatPotSummary(pots[0]);
            const sidePots = pots.slice(1);
            const subText = sidePots
              .map((p, idx) => locale.sidePot(idx + 1, sidePots.length, formatSidePotShort(p)))
              .join(' · ');
            setMessage(mainText, subText);
          } else if (winners.length > 0) {
            const hand = translateHand(state.showdownHands?.[winners[0]]?.name);
            if (winners.length === 1) {
              const w = winners[0];
              setMessage(locale.winSingle(w === 'you' ? 'you' : actorLabel(w), event.amounts?.[w] ?? 0, hand));
            } else {
              const parts = winners.map((w) => `${actorLabel(w)} ${event.amounts?.[w] ?? 0}`).join(', ');
              setMessage(locale.splitPot(parts, hand));
            }
          }
          break;
        }
        case 'end': {
          state.ended = true;
          state.yourTurn = false;
          state.legal = null;
          state.stacks = { ...event.stacks };
          setTurnHighlight(null);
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

    setClock(clockState) {
      if (!clockState || !clockState.who) {
        if (clockUi.who === null) return;
        hideClockTarget(clockUi.who);
        ownClockWrap.hidden = true;
        ownClockWrap.classList.remove('is-warn');
        clockUi.who = null;
        clockUi.sec = -1;
        clockUi.scale = -1;
        clockUi.hue = -1;
        clockUi.warn = false;
        return;
      }
      const who = clockState.who;
      const target = getClockTarget(who);
      if (!target) {
        if (clockUi.who !== null) this.setClock(null);
        return;
      }
      const ratio = Math.max(0, Math.min(1, Number(clockState.ratio ?? 0)));
      const sec = Math.max(0, Math.ceil(Number(clockState.left ?? 0)));
      const scale = Math.round(ratio * 240) / 240;
      const hue = Math.round(ratio * 120);
      const warn = Boolean(clockState.warn);
      const switched = who !== clockUi.who;

      if (switched) {
        if (clockUi.who !== null) hideClockTarget(clockUi.who);
        target.trackEl.hidden = false;
        target.secEl.hidden = false;
        ownClockWrap.hidden = who !== 'you';
      }
      if (switched || sec !== clockUi.sec) {
        const secText = String(sec);
        target.secEl.textContent = secText;
        if (who === 'you') ownClockSec.textContent = secText;
      }
      if (switched || scale !== clockUi.scale) {
        const tf = `scaleX(${scale})`;
        target.fillEl.style.transform = tf;
        if (who === 'you') ownClockFill.style.transform = tf;
      }
      if (switched || hue !== clockUi.hue) {
        const color = `hsl(${hue}, 82%, 52%)`;
        target.fillEl.style.backgroundColor = color;
        if (who === 'you') ownClockFill.style.backgroundColor = color;
      }
      if (switched || warn !== clockUi.warn) {
        target.plate.classList.toggle('is-clock-warn', warn);
        if (who === 'you') ownClockWrap.classList.toggle('is-warn', warn);
        else ownClockWrap.classList.remove('is-warn');
      }

      clockUi.who = who;
      clockUi.sec = sec;
      clockUi.scale = scale;
      clockUi.hue = hue;
      clockUi.warn = warn;
    },

    showReaction(who, key) {
      const item = REACTIONS[key];
      if (!item) return;
      const text = item[langKey];
      const prevTimer = bubbleTimers.get(who);
      if (prevTimer) clearTimeout(prevTimer);

      if (who === 'you') {
        selfBubbleEmoji.textContent = item.emoji;
        selfBubbleText.textContent = text;
        selfBubble.hidden = false;
        bubbleTimers.set('you', setTimeout(() => {
          bubbleTimers.delete('you');
          selfBubble.hidden = true;
        }, BUBBLE * 1000));
        return;
      }

      const entry = opponentMap.get(who);
      if (!entry) return;
      entry.bubbleEmoji.textContent = item.emoji;
      entry.bubbleText.textContent = text;
      entry.bubbleActive = true;
      positionOpponentBubble(entry);
      bubbleTimers.set(who, setTimeout(() => {
        bubbleTimers.delete(who);
        entry.bubbleActive = false;
        entry.bubble.hidden = true;
      }, BUBBLE * 1000));
    },

    timedOut(kind) {
      const raw = typeof kind === 'string' ? kind : kind?.type;
      const label = String(raw || '').toUpperCase() === 'CHECK' ? 'Check' : 'Fold';
      setMessage(locale.timedOut(label));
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
      reactBtn.removeEventListener('click', handleReactToggle);
      reactPanel.removeEventListener('click', handlePanelClick);
      document.removeEventListener('keydown', handleDocKeydown);
      document.removeEventListener('pointerdown', handleDocPointerdown);
      if (cooldownTimer) {
        clearInterval(cooldownTimer);
        cooldownTimer = null;
      }
      for (const t of bubbleTimers.values()) clearTimeout(t);
      bubbleTimers.clear();
      hud.remove();
    }
  };
}
