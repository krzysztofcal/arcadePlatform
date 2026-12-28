import { REACTIONS, COOLDOWN, BUBBLE, GIFTS, GIFT_COOLDOWN, GIFTS_SHOWN, PURSE } from './social.js';
import { GUESTS } from './visits.js';
import {
  Ahead,
  AutoNext,
  History,
  POKER_HANDS,
  PREACTION_DELAY_SECONDS,
  ReactionHistory,
  bestFiveOf,
  bestOf,
  loadSettings,
  saveSettings
} from './comfort.js';

export const NAMES = { p1: 'Halina', p2: 'Leon', p3: 'Marek', p4: 'Ruta', p5: 'Kai' };

const OPPONENTS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const DEFAULT_GUESTS = { p1: 'grandma', p2: 'student', p3: 'marek', p4: 'red', p5: 'young' };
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
    giftsAria: 'Sklep z prezentami',
    purse: (n) => `Portfel na niby: ${n} CH`,
    recipient: 'Odbiorca',
    send: 'Wyślij',
    giftFor: (who) => `Prezent dla: ${who}`,
    giftLine: (from, to, emoji, name) => `${from} → ${to}: ${emoji} ${name}`,
    left: (who, amount) => `${who} odchodzi od stołu: ${amount}`,
    leftBust: (who) => `${who} odchodzi bez żetonów`,
    joined: (who, amount) => `${who} siada do stołu: ${amount}`,
    timedOut: (act) => `Czas minął: ${act}`,
    youHave: (hand) => `Masz: ${hand}`,
    aheadCancelled: 'Ruch z góry anulowany',
    menuAria: 'Menu stołu',
    closeAria: 'Zamknij',
    handsTitle: 'Układy pokerowe',
    historyTitle: 'Historia rozdań',
    reactionHistoryTitle: 'Historia reakcji',
    settingsTitle: 'Ustawienia',
    historyEmpty: 'Przy tym stole nie zakończyło się jeszcze żadne rozdanie.',
    reactionHistoryEmpty: 'Brak reakcji',
    historyAllFolded: 'Pozostali spasowali',
    historyPot: (n) => `Pula ${n}`,
    historyYours: 'Twoje',
    settingAutoNext: 'Następne rozdanie automatycznie',
    settingBubbles: 'Dymki reakcji',
    settingReactionHistory: 'Historia reakcji',
    settingBotReactions: 'Reakcje botów',
    settingHandHint: 'Podpowiedź układu',
    settingCelebrations: 'Animacje wygranych',
    settingAutoRebuy: 'Automatyczne dokupienie, gdy zabraknie żetonów',
    devTitle: 'Dla dewelopera',
    devTable: 'Stół',
    devRoom: 'Tło',
    leaveMenu: 'Opuść stół',
    leaveConfirmTitle: 'Opuścić stół?',
    leaveConfirmWarn: 'Karty zostaną spasowane, a żetony w puli przepadną.',
    leaveConfirmYes: 'Opuść stół',
    leaveConfirmStay: 'Zostań',
    summaryTitle: 'Podsumowanie gry',
    summaryTime: 'Czas przy stole',
    summaryHands: 'Rozdania',
    summaryWon: 'Wygrane',
    summaryBiggestPot: 'Największa pula',
    summaryBoughtIn: 'Wpisowe',
    summaryTaken: 'Zabrane ze stołu',
    summaryBest: 'Najlepszy układ',
    summaryFarewell: 'Dziękujemy za grę! Do zobaczenia przy stole.',
    summaryAgain: 'Zagraj ponownie',
    nextHandCount: (sec) => `Następne rozdanie (${sec})`,
    sittingOut: 'Poza grą',
    outOfChipsTitle: 'Skończyły się żetony',
    outOfChipsCopy: 'Gra przy stole trwa dalej. Dokup żetony, aby dołączyć do następnego rozdania.',
    buyIn500: 'Dokup 500',
    keepWatching: 'Oglądaj dalej',
    joiningNextHand: 'Dołączysz w następnym rozdaniu',
    celebPot: 'WIELKA PULA',
    celebStreak: (n) => `SERIA WYGRANYCH ×${n}`,
    celebWinAmount: (amt) => `WYGRANA ${amt}`,
    celebExceptional: 'WYJĄTKOWY UKŁAD',
    celebHands: {
      STRAIGHT: 'STRIT',
      FLUSH: 'KOLOR',
      FULL_HOUSE: 'FULL',
      QUADS: 'KARETA',
      STRAIGHT_FLUSH: 'POKER',
      ROYAL_FLUSH: 'POKER KRÓLEWSKI'
    },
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
    giftsAria: 'Gift Shop',
    purse: (n) => `Pretend purse: ${n} CH`,
    recipient: 'Recipient',
    send: 'Send',
    giftFor: (who) => `Gift for: ${who}`,
    giftLine: (from, to, emoji, name) => `${from} → ${to}: ${emoji} ${name}`,
    left: (who, amount) => `${who} leaves the table: ${amount}`,
    leftBust: (who) => `${who} leaves with no chips`,
    joined: (who, amount) => `${who} sits down: ${amount}`,
    timedOut: (act) => `Time is up: ${act}`,
    youHave: (hand) => `You have: ${hand}`,
    aheadCancelled: 'Pre-action cancelled',
    menuAria: 'Table menu',
    closeAria: 'Close',
    handsTitle: 'Poker hands',
    historyTitle: 'Hand history',
    reactionHistoryTitle: 'Reaction history',
    settingsTitle: 'Settings',
    historyEmpty: 'No finished hands yet at this table.',
    reactionHistoryEmpty: 'No reactions yet',
    historyAllFolded: 'Everyone else folded',
    historyPot: (n) => `Pot ${n}`,
    historyYours: 'Yours',
    settingAutoNext: 'Deal the next hand automatically',
    settingBubbles: 'Reaction bubbles',
    settingReactionHistory: 'Reaction history',
    settingBotReactions: 'Bot reactions',
    settingHandHint: 'Hand hint',
    settingCelebrations: 'Celebration animations',
    settingAutoRebuy: 'Rebuy automatically when out of chips',
    devTitle: 'Developer',
    devTable: 'Table',
    devRoom: 'Background',
    leaveMenu: 'Leave table',
    leaveConfirmTitle: 'Leave the table?',
    leaveConfirmWarn: 'Your cards will be folded and the chips in the pot are lost.',
    leaveConfirmYes: 'Leave table',
    leaveConfirmStay: 'Stay',
    summaryTitle: 'Game summary',
    summaryTime: 'Time at table',
    summaryHands: 'Hands',
    summaryWon: 'Hands won',
    summaryBiggestPot: 'Biggest pot',
    summaryBoughtIn: 'Bought in',
    summaryTaken: 'Taken from table',
    summaryBest: 'Best hand',
    summaryFarewell: 'Thanks for playing! See you at the table.',
    summaryAgain: 'Play again',
    nextHandCount: (sec) => `Next hand (${sec})`,
    sittingOut: 'Sitting out',
    outOfChipsTitle: 'Out of chips',
    outOfChipsCopy: 'The table will keep playing. Buy in to join the next hand.',
    buyIn500: 'Buy in 500',
    keepWatching: 'Keep watching',
    joiningNextHand: 'Joining next hand',
    celebPot: 'MONSTER POT',
    celebStreak: (n) => `WIN STREAK ×${n}`,
    celebWinAmount: (amt) => `WIN ${amt}`,
    celebExceptional: 'EXCEPTIONAL HAND',
    celebHands: {
      STRAIGHT: 'STRAIGHT',
      FLUSH: 'FLUSH',
      FULL_HOUSE: 'FULL HOUSE',
      QUADS: 'FOUR OF A KIND',
      STRAIGHT_FLUSH: 'STRAIGHT FLUSH',
      ROYAL_FLUSH: 'ROYAL FLUSH'
    },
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

function makeMiniCardNode(code) {
  const suit = code.slice(-1);
  const card = el('span', RED_SUITS.has(suit) ? 'hud6-mini-card is-red' : 'hud6-mini-card');
  card.append(el('span', 'hud6-mini-card__r', formatRank(code)), el('span', 'hud6-mini-card__s', SUIT_GLYPH[suit] || suit));
  return card;
}

function normalizeCardCode(card) {
  if (typeof card !== 'string') return '';
  return card.trim().toUpperCase();
}

function makingCardsFromBest(best) {
  if (!best || !best.name || best.name === 'HIGH_CARD') return new Set();
  const raw = Array.isArray(best.cards) ? best.cards.map(normalizeCardCode).filter(Boolean) : [];
  if (raw.length === 0) return new Set();
  if (raw.length < 5) return new Set(raw);
  if (best.name === 'PAIR' || best.name === 'TWO_PAIR' || best.name === 'TRIPS' || best.name === 'QUADS') {
    const targetCount = best.name === 'TRIPS' ? 3 : best.name === 'QUADS' ? 4 : 2;
    const rankCounts = new Map();
    for (const c of raw) {
      const rank = c.slice(0, -1);
      rankCounts.set(rank, (rankCounts.get(rank) || 0) + 1);
    }
    return new Set(raw.filter((c) => rankCounts.get(c.slice(0, -1)) === targetCount));
  }
  return new Set(raw);
}

function makeSmallCardNode(code, baseClass, { isBest = false, isKicker = false } = {}) {
  const norm = normalizeCardCode(code);
  const suit = norm.slice(-1);
  const cls = [baseClass];
  if (RED_SUITS.has(suit)) cls.push('is-red');
  if (isBest) cls.push('is-best');
  if (isKicker) cls.push('is-kicker');
  const card = el('span', cls.join(' '));
  card.dataset.card = norm;
  card.append(
    el('span', `${baseClass}__r`, formatRank(norm)),
    el('span', `${baseClass}__s`, SUIT_GLYPH[suit] || suit)
  );
  return card;
}

function prefersReducedMotion() {
  try {
    return typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function hasAheadLegal(legal) {
  return Boolean(legal && (legal.canFold || legal.canCheck || legal.call > 0 || (legal.raiseKind && legal.allIn != null)));
}

function formatHistoryTime(ms) {
  try {
    return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(rem)}` : `${m}:${pad(rem)}`;
}

export function createHud6(root, { lang, onAct, onNext, onPeek, onReact, onGift, onBest, dev, nextIn, onLeave, onAgain } = {}) {
  const locale = lang === 'en' ? COPY.en : COPY.pl;
  const langKey = lang === 'en' ? 'en' : 'pl';
  const ahead = new Ahead();
  const history = new History();
  const reactionHistory = new ReactionHistory();
  const autoNext = new AutoNext();
  let settings = loadSettings();

  const hud = el('div', 'duel-hud hud6');
  hud.setAttribute('aria-label', locale.hudAria);

  const platesLayer = el('div', 'hud6-plates');
  const opponentMap = new Map();

  for (const id of OPPONENTS) {
    const plateEl = el('div', 'duel-plate hud6-plate');
    plateEl.dataset.seat = id;
    plateEl.setAttribute('role', 'button');
    plateEl.tabIndex = 0;
    plateEl.setAttribute('aria-label', locale.giftFor(NAMES[id] || id));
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
    const revealEl = el('div', 'hud6-reveal');
    revealEl.hidden = true;
    const revealCards = el('div', 'hud6-reveal__cards');
    const revealName = el('div', 'hud6-reveal__name');
    revealEl.append(revealCards, revealName);
    const giftsRow = el('div', 'hud6-gifts hud6-gifts--opp');
    giftsRow.hidden = true;
    const giftHint = el('span', 'hud6-plate__gift-hint', '🎁');
    giftHint.setAttribute('aria-hidden', 'true');
    plateEl.append(head, meta, revealEl, clockSec, clockTrack, giftHint, giftsRow);

    const bubbleEl = el('div', 'hud6-bubble hud6-bubble--opp');
    bubbleEl.hidden = true;
    const bubbleEmoji = el('span', 'hud6-bubble__emoji');
    const bubbleText = el('span', 'hud6-bubble__text');
    bubbleEl.append(bubbleEmoji, bubbleText);

    platesLayer.append(plateEl, bubbleEl);
    opponentMap.set(id, {
      plate: plateEl,
      nameEl,
      dealer: dealerEl,
      stack: stackEl,
      action: actionEl,
      revealEl,
      revealCards,
      revealName,
      revealedKey: '',
      sizeW: 0,
      sizeH: 0,
      sizeDirty: true,
      clockSec,
      clockTrack,
      clockFill,
      giftHint,
      giftsRow,
      gifts: [],
      bubble: bubbleEl,
      bubbleEmoji,
      bubbleText,
      bubbleActive: false,
      guest: DEFAULT_GUESTS[id] || null,
      name: NAMES[id] || id,
      seated: true,
      folded: false,
      allIn: false,
      lastAction: '',
      x: null,
      y: null,
      visible: false
    });
  }

  const topBar = el('div', 'duel-hud__top hud6__top');
  const leftSpacer = el('div', 'duel-hud__spacer hud6__left');
  const menuBtn = el('button', 'hud6-menu-btn', '☰');
  menuBtn.type = 'button';
  menuBtn.setAttribute('aria-label', locale.menuAria);
  menuBtn.setAttribute('aria-expanded', 'false');
  leftSpacer.append(menuBtn);
  const potWrap = el('div', 'duel-pot');
  const potLabel = el('span', 'duel-pot__label', locale.pot);
  const potValue = el('strong', 'duel-pot__value', '0');
  potWrap.append(potLabel, potValue);
  const rightSpacer = el('div', 'duel-hud__spacer');
  topBar.append(leftSpacer, potWrap, rightSpacer);

  const menuPanel = el('div', 'hud6-menu-panel');
  menuPanel.hidden = true;
  menuPanel.setAttribute('role', 'menu');
  menuPanel.setAttribute('aria-label', locale.menuAria);
  const menuHandsBtn = el('button', 'hud6-menu-item', locale.handsTitle);
  const menuHistoryBtn = el('button', 'hud6-menu-item', locale.historyTitle);
  const menuRHistoryBtn = el('button', 'hud6-menu-item hud6-menu-item--count');
  const menuRHistoryLabel = el('span', 'hud6-menu-item__label', locale.reactionHistoryTitle);
  const menuRHistoryCount = el('span', 'hud6-menu-item__count', '0');
  menuRHistoryBtn.append(menuRHistoryLabel, menuRHistoryCount);
  menuRHistoryBtn.hidden = !settings.reactionHistory;
  const menuSettingsBtn = el('button', 'hud6-menu-item', locale.settingsTitle);
  const menuLeaveBtn = el('button', 'hud6-menu-item hud6-menu-item--leave', locale.leaveMenu);
  [menuHandsBtn, menuHistoryBtn, menuRHistoryBtn, menuSettingsBtn, menuLeaveBtn].forEach((b) => {
    b.type = 'button';
    b.setAttribute('role', 'menuitem');
  });
  menuPanel.append(menuHandsBtn, menuHistoryBtn, menuRHistoryBtn, menuSettingsBtn, menuLeaveBtn);

  function makeSubpanel(titleText, extraClass) {
    const panel = el('section', `hud6-subpanel ${extraClass}`);
    panel.hidden = true;
    panel.setAttribute('aria-label', titleText);
    const head = el('div', 'hud6-subpanel__head');
    const title = el('h2', 'hud6-subpanel__title', titleText);
    const closeBtn = el('button', 'hud6-subpanel__close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', locale.closeAria);
    head.append(title, closeBtn);
    const body = el('div', 'hud6-subpanel__body');
    panel.append(head, body);
    return { panel, title, closeBtn, body };
  }

  const handsSub = makeSubpanel(locale.handsTitle, 'hud6-hands-panel');
  const handsList = el('ol', 'hud6-hands-list');
  POKER_HANDS.forEach((item, idx) => {
    const li = el('li', 'hud6-hands-item');
    const textWrap = el('div', 'hud6-hands-item__text');
    const top = el('div', 'hud6-hands-item__top');
    top.append(el('span', 'hud6-hands-item__rank', String(idx + 1)), el('strong', 'hud6-hands-item__name', item[langKey].name));
    textWrap.append(top, el('span', 'hud6-hands-item__desc', item[langKey].desc));
    const cardsRow = el('div', 'hud6-hands-item__cards');
    for (const c of item.cards) cardsRow.append(makeMiniCardNode(c));
    li.append(textWrap, cardsRow);
    handsList.append(li);
  });
  handsSub.body.append(handsList);

  const historySub = makeSubpanel(locale.historyTitle, 'hud6-history-panel');
  const historyEmpty = el('p', 'hud6-history-empty', locale.historyEmpty);
  const historyList = el('ol', 'hud6-history-list');
  historySub.body.append(historyEmpty, historyList);

  const rhistorySub = makeSubpanel(locale.reactionHistoryTitle, 'hud6-rhistory-panel');
  const rhistoryEmpty = el('p', 'hud6-history-empty', locale.reactionHistoryEmpty);
  const rhistoryList = el('ol', 'hud6-rhistory-list');
  rhistorySub.body.append(rhistoryEmpty, rhistoryList);

  const settingsSub = makeSubpanel(locale.settingsTitle, 'hud6-settings-panel');
  const settingsList = el('div', 'hud6-settings-list');
  function makeSettingRow(key, labelText) {
    const row = el('label', 'hud6-setting');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'hud6-setting__input';
    input.checked = settings[key];
    input.dataset.setting = key;
    const text = el('span', 'hud6-setting__label', labelText);
    row.append(input, text);
    return { row, input };
  }
  const setAutoNextRow = makeSettingRow('autoNext', locale.settingAutoNext);
  const setBubblesRow = makeSettingRow('bubbles', locale.settingBubbles);
  const setReactionHistoryRow = makeSettingRow('reactionHistory', locale.settingReactionHistory);
  const setBotReactRow = makeSettingRow('botReactions', locale.settingBotReactions);
  const setHandHintRow = makeSettingRow('handHint', locale.settingHandHint);
  const setCelebRow = makeSettingRow('celebrations', locale.settingCelebrations);
  const setAutoRebuyRow = makeSettingRow('autoRebuy', locale.settingAutoRebuy);
  settingsList.append(
    setAutoNextRow.row,
    setBubblesRow.row,
    setReactionHistoryRow.row,
    setBotReactRow.row,
    setHandHintRow.row,
    setCelebRow.row,
    setAutoRebuyRow.row
  );
  const hasDev = Boolean(dev && typeof dev === 'object');
  const devTableBtns = new Map();
  const devRoomBtns = new Map();
  let devVisible = hasDev ? Boolean(dev.open) : false;
  let devTaps = [];
  let devSection = null;
  let devIdsEl = null;
  if (hasDev) {
    settingsSub.title.classList.add('hud6-subpanel__title--tap');
    devSection = el('div', 'hud6-dev');
    devSection.hidden = !devVisible;
    devSection.append(el('div', 'hud6-dev__title', locale.devTitle));
    const makeDevRow = (labelText, items, kind, map) => {
      const row = el('div', 'hud6-setting hud6-dev__row');
      row.append(el('span', 'hud6-setting__label', labelText));
      const listEl = el('div', 'hud6-dev__list');
      for (const item of (Array.isArray(items) ? items : [])) {
        if (!item || typeof item.id !== 'string' || !item.id) continue;
        const btn = el('button', 'hud6-dev__btn');
        btn.type = 'button';
        btn.dataset.devKind = kind;
        btn.dataset.devId = item.id;
        btn.setAttribute('aria-label', item[langKey] || item.en || item.pl || item.id);
        btn.setAttribute('aria-pressed', 'false');
        const dot = el('span', 'hud6-dev__dot');
        if (item.dot) dot.style.backgroundColor = item.dot;
        btn.append(dot);
        listEl.append(btn);
        map.set(item.id, btn);
      }
      row.append(listEl);
      return row;
    };
    devSection.append(
      makeDevRow(locale.devTable, dev.tables, 'table', devTableBtns),
      makeDevRow(locale.devRoom, dev.rooms, 'room', devRoomBtns)
    );
    devIdsEl = el('div', 'hud6-dev__ids');
    devSection.append(devIdsEl);
    settingsList.append(devSection);
  }
  settingsSub.body.append(settingsList);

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
  const cardsWrap = el('div', 'hud6-cards-wrap');
  const bestEl = el('div', 'hud6-best');
  bestEl.hidden = true;
  const bestLabelEl = el('span', 'hud6-best__label');
  const bestCardsEl = el('div', 'hud6-best__cards');
  bestCardsEl.hidden = true;
  bestEl.append(bestLabelEl, bestCardsEl);
  const cardsBtn = el('button', 'duel-cards');
  cardsBtn.type = 'button';
  cardsBtn.hidden = true;
  cardsWrap.append(bestEl, cardsBtn);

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
  const selfStatusEl = el('div', 'hud6-plate__status', locale.sittingOut);
  selfStatusEl.hidden = true;
  const selfClockSec = el('span', 'hud6-clock-sec');
  selfClockSec.hidden = true;
  const selfClockTrack = el('div', 'hud6-clock-track');
  selfClockTrack.hidden = true;
  const selfClockFill = el('div', 'hud6-clock-fill');
  selfClockTrack.append(selfClockFill);
  const selfGiftsRow = el('div', 'hud6-gifts hud6-gifts--you');
  selfGiftsRow.hidden = true;
  selfPlate.append(selfHead, selfMeta, selfStatusEl, selfClockSec, selfClockTrack, selfGiftsRow);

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

  const giftBtn = el('button', 'hud6-react-btn hud6-gift-btn');
  giftBtn.type = 'button';
  giftBtn.setAttribute('aria-label', locale.giftsAria);
  giftBtn.setAttribute('aria-expanded', 'false');
  const giftIcon = el('span', 'hud6-react-btn__icon', '🎁');
  const giftCd = el('span', 'hud6-react-btn__cd');
  giftCd.hidden = true;
  giftBtn.append(giftIcon, giftCd);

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

  const giftPanel = el('div', 'hud6-gift-panel');
  giftPanel.hidden = true;
  giftPanel.setAttribute('role', 'group');
  giftPanel.setAttribute('aria-label', locale.giftsAria);
  const giftHead = el('div', 'hud6-gift-head');
  const giftPurseEl = el('span', 'hud6-gift-purse', locale.purse(PURSE));
  giftHead.append(giftPurseEl);
  const giftTargetLabel = el('span', 'hud6-gift-label', locale.recipient);
  const giftTargetsRow = el('div', 'hud6-gift-targets');
  const targetBtns = new Map();
  for (const id of OPPONENTS) {
    const tBtn = el('button', 'hud6-gift-target', NAMES[id] || id);
    tBtn.type = 'button';
    tBtn.dataset.target = id;
    tBtn.setAttribute('aria-pressed', 'false');
    giftTargetsRow.append(tBtn);
    targetBtns.set(id, tBtn);
  }
  const giftItemsGrid = el('div', 'hud6-gift-grid');
  const giftItemBtns = new Map();
  for (const [key, item] of Object.entries(GIFTS)) {
    const gBtn = el('button', 'hud6-gift-item');
    gBtn.type = 'button';
    gBtn.dataset.gift = key;
    gBtn.setAttribute('aria-pressed', 'false');
    const gEmoji = el('span', 'hud6-gift-item__emoji', item.emoji);
    const gName = el('span', 'hud6-gift-item__name', item[langKey]);
    const gPrice = el('span', 'hud6-gift-item__price', `${item.price} CH`);
    gBtn.append(gEmoji, gName, gPrice);
    giftItemsGrid.append(gBtn);
    giftItemBtns.set(key, gBtn);
  }
  const giftSendBtn = el('button', 'hud6-gift-send', locale.send);
  giftSendBtn.type = 'button';
  giftSendBtn.disabled = true;
  giftPanel.append(giftHead, giftTargetLabel, giftTargetsRow, giftItemsGrid, giftSendBtn);

  selfArea.append(cardsWrap, selfWrap, reactBtn, giftBtn, reactPanel, giftPanel);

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

  const aheadRow = el('div', 'hud6-ahead-row');
  aheadRow.hidden = true;
  function makeAheadBtn(slot, mod, labelText) {
    const btn = el('button', `hud6-ahead ${mod}`);
    btn.type = 'button';
    btn.dataset.slot = slot;
    btn.setAttribute('aria-pressed', 'false');
    btn.append(el('span', 'hud6-ahead__mark', '✓'), el('span', 'hud6-ahead__label', labelText));
    return btn;
  }
  const aheadFoldBtn = makeAheadBtn('fold', 'hud6-ahead--fold', 'Fold');
  const aheadCallBtn = makeAheadBtn('call', 'hud6-ahead--call', 'Check');
  const aheadAllInBtn = makeAheadBtn('allIn', 'hud6-ahead--allin', 'All in');
  const aheadBetBtn = makeAheadBtn('bet', 'hud6-ahead--bet', 'Bet');
  aheadRow.append(aheadFoldBtn, aheadCallBtn, aheadBetBtn, aheadAllInBtn);

  const actionsRow = el('div', 'duel-actions');
  const foldBtn = el('button', 'duel-btn duel-btn--fold', 'Fold');
  const callBtn = el('button', 'duel-btn duel-btn--call', 'Check');
  const raiseBtn = el('button', 'duel-btn duel-btn--raise', 'Bet');
  [foldBtn, callBtn, raiseBtn].forEach((b) => { b.type = 'button'; });
  actionsRow.append(foldBtn, callBtn, raiseBtn);

  const nextBtn = el('button', 'duel-btn duel-btn--next', locale.nextHand);
  nextBtn.type = 'button';
  nextBtn.hidden = true;

  const watchActionsRow = el('div', 'hud6-watch-actions');
  watchActionsRow.hidden = true;
  const watchBuyBtn = el('button', 'duel-btn duel-btn--next hud6-watch-buy', locale.buyIn500);
  watchBuyBtn.type = 'button';
  watchActionsRow.append(watchBuyBtn);

  const rebuyPanel = el('section', 'hud6-rebuy-panel');
  rebuyPanel.hidden = true;
  rebuyPanel.setAttribute('aria-label', locale.outOfChipsTitle);
  const rebuyTitle = el('h2', 'hud6-rebuy-panel__title', locale.outOfChipsTitle);
  const rebuyCopy = el('p', 'hud6-rebuy-panel__copy', locale.outOfChipsCopy);
  const rebuyActions = el('div', 'hud6-rebuy-panel__actions');
  const rebuyPanelBuyBtn = el('button', 'duel-btn duel-btn--next hud6-rebuy-panel__buy', locale.buyIn500);
  rebuyPanelBuyBtn.type = 'button';
  const rebuyPanelWatchBtn = el('button', 'duel-btn hud6-rebuy-panel__watch', locale.keepWatching);
  rebuyPanelWatchBtn.type = 'button';
  rebuyActions.append(rebuyPanelBuyBtn, rebuyPanelWatchBtn);
  rebuyPanel.append(rebuyTitle, rebuyCopy, rebuyActions);

  const quickGiftPanel = el('div', 'hud6-quick-gift');
  quickGiftPanel.hidden = true;
  quickGiftPanel.setAttribute('role', 'group');
  const quickGiftHead = el('div', 'hud6-quick-gift__head');
  const quickGiftGrid = el('div', 'hud6-quick-gift__grid');
  const quickGiftBtns = new Map();
  for (const [key, item] of Object.entries(GIFTS)) {
    const qBtn = el('button', 'hud6-quick-gift__item');
    qBtn.type = 'button';
    qBtn.dataset.gift = key;
    qBtn.append(
      el('span', 'hud6-quick-gift__emoji', item.emoji),
      el('span', 'hud6-quick-gift__name', item[langKey]),
      el('span', 'hud6-quick-gift__price', `${item.price} CH`)
    );
    quickGiftGrid.append(qBtn);
    quickGiftBtns.set(key, qBtn);
  }
  quickGiftPanel.append(quickGiftHead, quickGiftGrid);

  const leavePanel = el('section', 'hud6-leave-panel');
  leavePanel.hidden = true;
  leavePanel.setAttribute('aria-label', locale.leaveConfirmTitle);
  const leaveTitle = el('h2', 'hud6-leave-panel__title', locale.leaveConfirmTitle);
  const leaveWarn = el('p', 'hud6-leave-panel__warn', locale.leaveConfirmWarn);
  leaveWarn.hidden = true;
  const leaveActions = el('div', 'hud6-leave-panel__actions');
  const leaveConfirmBtn = el('button', 'duel-btn hud6-leave-panel__yes', locale.leaveConfirmYes);
  leaveConfirmBtn.type = 'button';
  const leaveStayBtn = el('button', 'duel-btn duel-btn--next hud6-leave-panel__stay', locale.leaveConfirmStay);
  leaveStayBtn.type = 'button';
  leaveActions.append(leaveConfirmBtn, leaveStayBtn);
  leavePanel.append(leaveTitle, leaveWarn, leaveActions);

  const summaryPanel = el('section', 'hud6-summary-panel');
  summaryPanel.hidden = true;
  summaryPanel.setAttribute('aria-label', locale.summaryTitle);
  const summaryTitle = el('h2', 'hud6-summary-panel__title', locale.summaryTitle);
  const summaryNet = el('div', 'hud6-summary-net', '0');
  const summaryStats = el('dl', 'hud6-summary-stats');
  const makeStatRow = (labelText) => {
    const row = el('div', 'hud6-summary-stat');
    const dt = el('dt', 'hud6-summary-stat__label', labelText);
    const dd = el('dd', 'hud6-summary-stat__value', '0');
    row.append(dt, dd);
    summaryStats.append(row);
    return dd;
  };
  const summaryTimeVal = makeStatRow(locale.summaryTime);
  const summaryHandsVal = makeStatRow(locale.summaryHands);
  const summaryWonVal = makeStatRow(locale.summaryWon);
  const summaryBiggestVal = makeStatRow(locale.summaryBiggestPot);
  const summaryBoughtVal = makeStatRow(locale.summaryBoughtIn);
  const summaryTakenVal = makeStatRow(locale.summaryTaken);
  const summaryBestWrap = el('div', 'hud6-summary-best');
  const summaryBestHead = el('div', 'hud6-summary-best__head');
  summaryBestHead.append(el('span', 'hud6-summary-best__label', locale.summaryBest));
  const summaryBestName = el('strong', 'hud6-summary-best__name', '—');
  summaryBestHead.append(summaryBestName);
  const summaryBestCards = el('div', 'hud6-summary-best__cards');
  summaryBestWrap.append(summaryBestHead, summaryBestCards);
  const summaryFarewell = el('p', 'hud6-summary-farewell', locale.summaryFarewell);
  const summaryAgainBtn = el('button', 'duel-btn duel-btn--next hud6-summary-again', locale.summaryAgain);
  summaryAgainBtn.type = 'button';
  summaryPanel.append(summaryTitle, summaryNet, summaryStats, summaryBestWrap, summaryFarewell, summaryAgainBtn);

  const celebEl = el('div', 'hud6-celeb');
  celebEl.hidden = true;
  celebEl.setAttribute('aria-hidden', 'true');

  controls.append(sizingRow, ownClockWrap, aheadRow, actionsRow, watchActionsRow, nextBtn);
  bottomGrid.append(selfArea, controls);
  bottomDock.append(message, bottomGrid);
  hud.append(
    platesLayer,
    celebEl,
    topBar,
    menuPanel,
    handsSub.panel,
    historySub.panel,
    rhistorySub.panel,
    settingsSub.panel,
    quickGiftPanel,
    leavePanel,
    rebuyPanel,
    bottomDock,
    summaryPanel
  );
  root.append(hud);

  const state = {
    busy: false,
    yourTurn: false,
    ended: false,
    pot: 0,
    bets: zeroSix(),
    stacks: startSix(),
    legal: null,
    ahead: null,
    hole: [],
    board: [],
    selfFolded: false,
    selfSittingOut: false,
    pendingBuyIn: false,
    outOfChipsOpen: false,
    sliderAmount: 0,
    sizing: false,
    showdownHands: null
  };
  let pendingPreaction = null;
  let activeMenuSurface = null;
  let lastBestKey = '';
  let celebTimer = null;
  let celebExitTimer = null;
  let selfSizeW = 0;
  let selfSizeH = 0;
  let selfSizeDirty = true;
  let quitted = false;
  let leavingInFlight = false;
  let destroyed = false;

  function emitOnBest(cards) {
    const clean = Array.isArray(cards) ? cards : [];
    const key = clean.join(',');
    if (key === lastBestKey) return;
    lastBestKey = key;
    if (typeof onBest === 'function') onBest(clean.slice());
  }

  function clearCelebration() {
    if (celebTimer) {
      clearTimeout(celebTimer);
      celebTimer = null;
    }
    if (celebExitTimer) {
      clearTimeout(celebExitTimer);
      celebExitTimer = null;
    }
    celebEl.hidden = true;
    celebEl.className = 'hud6-celeb';
    celebEl.style.left = '';
    celebEl.style.top = '';
    celebEl.replaceChildren();
  }

  function clearOpponentReveal(entry) {
    if (!entry) return;
    if (!entry.revealEl.hidden || entry.revealedKey) {
      entry.revealedKey = '';
      entry.revealEl.hidden = true;
      entry.revealCards.replaceChildren();
      entry.revealName.textContent = '';
      entry.sizeDirty = true;
    }
    entry.giftHint.hidden = !entry.seated;
  }

  function applyReveal(who, cards, best) {
    hud.classList.add('is-reveal');
    if (who === 'you') {
      if (state.hole.length === 0 && Array.isArray(cards) && cards.length === 2) {
        state.hole = cards.slice();
      }
      updateBestLabel();
      return;
    }
    const entry = opponentMap.get(who);
    if (!entry || !entry.seated || entry.folded) return;
    if (!Array.isArray(cards) || cards.length === 0) return;
    let resolvedBest = best && typeof best === 'object' && best.name ? best : null;
    if (!resolvedBest && state.board.length >= 3) {
      resolvedBest = bestOf(cards, state.board);
    }
    const bestCodes = Array.isArray(resolvedBest?.cards) ? resolvedBest.cards : [];
    const key = `${cards.join(',')}|${resolvedBest?.name || ''}|${bestCodes.join(',')}`;
    if (entry.revealedKey === key) return;
    entry.revealedKey = key;
    const makingSet = makingCardsFromBest(resolvedBest);
    const cardNodes = cards.slice(0, 2).map((code) => {
      const norm = normalizeCardCode(code);
      return makeSmallCardNode(norm, 'hud6-reveal-card', { isBest: makingSet.has(norm) });
    });
    entry.revealCards.replaceChildren(...cardNodes);
    const label = resolvedBest?.name ? translateHand(resolvedBest.name) : '';
    entry.revealName.textContent = label;
    entry.revealName.hidden = !label;
    entry.revealEl.hidden = false;
    entry.giftHint.hidden = true;
    entry.sizeDirty = true;
    if (entry.bubbleActive) positionOpponentBubble(entry);
  }

  function clearPendingPreaction() {
    pendingPreaction = null;
  }

  function updateBestLabel() {
    if (!settings.handHint || state.selfFolded || state.selfSittingOut || state.hole.length !== 2) {
      bestEl.hidden = true;
      bestLabelEl.textContent = '';
      bestCardsEl.replaceChildren();
      bestCardsEl.hidden = true;
      selfArea.classList.remove('has-best', 'has-best-cards');
      for (const card of cardsBtn.children) card.classList.remove('is-best');
      emitOnBest([]);
      return;
    }
    if (state.board.length < 3) {
      const pre = bestOf(state.hole, []);
      const handName = pre ? pre.name : 'HIGH_CARD';
      const making = handName === 'PAIR' ? pre.cards : [];
      const bestSet = new Set(making);
      bestLabelEl.textContent = locale.youHave(translateHand(handName));
      bestCardsEl.replaceChildren();
      bestCardsEl.hidden = true;
      bestEl.hidden = false;
      selfArea.classList.add('has-best');
      selfArea.classList.remove('has-best-cards');
      for (const card of cardsBtn.children) {
        card.classList.toggle('is-best', bestSet.has(card.dataset.card));
      }
      emitOnBest(making);
      return;
    }
    const res = bestFiveOf(state.hole, state.board);
    if (!res) {
      bestEl.hidden = true;
      bestLabelEl.textContent = '';
      bestCardsEl.replaceChildren();
      bestCardsEl.hidden = true;
      selfArea.classList.remove('has-best', 'has-best-cards');
      for (const card of cardsBtn.children) card.classList.remove('is-best');
      emitOnBest([]);
      return;
    }
    const makingSet = new Set(res.cards);
    bestLabelEl.textContent = locale.youHave(translateHand(res.name));
    const cardNodes = res.best5.map((code) => makeSmallCardNode(code, 'hud6-best-card', {
      isBest: makingSet.has(code),
      isKicker: !makingSet.has(code)
    }));
    bestCardsEl.replaceChildren(...cardNodes);
    bestCardsEl.hidden = false;
    bestEl.hidden = false;
    selfArea.classList.add('has-best', 'has-best-cards');
    for (const card of cardsBtn.children) {
      card.classList.toggle('is-best', makingSet.has(card.dataset.card));
    }
    emitOnBest(res.cards);
  }

  function renderAheadControls() {
    const showAhead = !state.selfSittingOut && !state.yourTurn && !state.ended && hasAheadLegal(state.ahead);
    aheadRow.hidden = !showAhead;
    if (!state.yourTurn) syncSizing(showAhead && ahead.slot === 'bet');
    if (!showAhead) return;
    const l = state.ahead;
    const callAmt = Number(l?.call ?? 0);
    aheadFoldBtn.disabled = !l?.canFold;
    aheadFoldBtn.setAttribute('aria-pressed', String(ahead.slot === 'fold'));

    const callLabel = aheadCallBtn.querySelector('.hud6-ahead__label');
    if (callLabel) callLabel.textContent = callAmt > 0 ? `Call ${callAmt}` : 'Check';
    aheadCallBtn.disabled = !(callAmt > 0 || l?.canCheck);
    aheadCallBtn.setAttribute('aria-pressed', String(ahead.slot === 'call'));

    const canBet = Boolean(l?.raiseKind && l.minRaise != null && l.maxRaise != null);
    const betLabel = aheadBetBtn.querySelector('.hud6-ahead__label');
    if (betLabel) betLabel.textContent = `${l?.raiseKind === 'RAISE' ? 'Raise' : 'Bet'}${canBet ? ` ${ahead.slot === 'bet' ? ahead.amount : l.minRaise}` : ''}`;
    aheadBetBtn.disabled = !canBet;
    aheadBetBtn.setAttribute('aria-pressed', String(ahead.slot === 'bet'));

    aheadAllInBtn.disabled = !(l?.raiseKind && l?.allIn != null);
    aheadAllInBtn.setAttribute('aria-pressed', String(ahead.slot === 'allIn'));
  }

  /** what the slider works on: the own turn, or the bet that is chosen ahead of it */
  function sizingLegal() { return state.yourTurn ? state.legal : ahead.slot === 'bet' ? state.ahead : null; }

  function syncSizing(open) {
    const legal = sizingLegal(), on = open && !!legal?.raiseKind && legal.minRaise != null && legal.maxRaise != null;
    if (!state.yourTurn) sizingRow.hidden = !on;
    if (on) {
      slider.min = String(legal.minRaise);
      slider.max = String(legal.maxRaise);
      slider.step = '1';
      state.sliderAmount = clampInt((state.yourTurn ? state.sliderAmount : ahead.amount) || legal.minRaise, legal.minRaise, legal.maxRaise);
      slider.value = String(state.sliderAmount);
    } else {
      slider.min = '0';
      slider.max = '0';
      slider.value = '0';
    }
    slider.disabled = !on;
    [chipMin, chipHalf, chipPot, chipAllIn].forEach((b) => { b.disabled = !on; });
  }

  function syncNextButtonLabel() {
    if (state.ended && settings.autoNext && autoNext.armed) {
      nextBtn.textContent = locale.nextHandCount(autoNext.secondsLeft);
    } else {
      nextBtn.textContent = locale.nextHand;
    }
  }

  function actorLabel(who) {
    if (who === 'you') return locale.you;
    const entry = opponentMap.get(who);
    return entry?.name || NAMES[who] || who;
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
    const hidden = !text;
    if (entry.action.textContent !== text || entry.action.hidden !== hidden) {
      entry.action.textContent = text;
      entry.action.hidden = hidden;
      entry.sizeDirty = true;
    }
  }

  function renderStacksAndBets() {
    const youStackText = String(state.stacks.you ?? 0);
    if (selfStack.textContent !== youStackText) {
      selfStack.textContent = youStackText;
      selfSizeDirty = true;
    }
    potValue.textContent = String(state.pot);
    if (state.bets.you > 0) {
      const betText = String(state.bets.you);
      if (selfBet.textContent !== betText || selfBet.hidden) {
        selfBet.textContent = betText;
        selfBet.hidden = false;
        selfSizeDirty = true;
      }
    } else if (!selfBet.hidden) {
      selfBet.hidden = true;
      selfSizeDirty = true;
    }
    for (const id of OPPONENTS) {
      const entry = opponentMap.get(id);
      const stackText = String(state.stacks[id] ?? 0);
      if (entry.stack.textContent !== stackText) {
        entry.stack.textContent = stackText;
        entry.sizeDirty = true;
      }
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
    const active = !state.selfSittingOut && state.yourTurn && !state.ended && !state.busy && pendingPreaction === null;
    const legal = state.legal;

    if (!active) state.sizing = false;
    if (state.yourTurn) sizingRow.hidden = !active || !state.sizing;
    actionsRow.hidden = state.selfSittingOut || !(state.yourTurn && !state.ended);
    renderAheadControls();

    watchActionsRow.hidden = !state.selfSittingOut;
    watchBuyBtn.disabled = state.pendingBuyIn;
    watchBuyBtn.textContent = state.pendingBuyIn ? locale.joiningNextHand : locale.buyIn500;

    rebuyPanel.hidden = !state.outOfChipsOpen;
    rebuyPanelBuyBtn.disabled = state.busy || !state.outOfChipsOpen;
    rebuyPanelWatchBtn.disabled = state.busy || !state.outOfChipsOpen;

    nextBtn.hidden = !state.ended || state.outOfChipsOpen || (state.selfSittingOut && settings.autoNext);
    nextBtn.disabled = state.busy || !state.ended;
    syncNextButtonLabel();

    foldBtn.disabled = !active || !legal?.canFold;

    if (legal?.call > 0) {
      callBtn.textContent = `Call ${legal.call}`;
      callBtn.disabled = !active;
    } else {
      callBtn.textContent = 'Check';
      callBtn.disabled = !active || !legal?.canCheck;
    }

    const canRaise = active && !!legal?.raiseKind && legal.minRaise != null && legal.maxRaise != null;
    if (state.yourTurn) syncSizing(canRaise);
    raiseBtn.disabled = !canRaise;
    syncRaiseLabel();
  }

  function setSliderAmount(val) {
    const legal = sizingLegal();
    if (!legal || legal.minRaise == null || legal.maxRaise == null) return;
    state.sliderAmount = clampInt(val, legal.minRaise, legal.maxRaise);
    slider.value = String(state.sliderAmount);
    if (!state.yourTurn) { ahead.resize(state.sliderAmount, legal); renderAheadControls(); }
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
    if (state.busy || !state.ended || state.outOfChipsOpen) return;
    autoNext.stop();
    if (typeof onNext === 'function') {
      if (state.selfSittingOut) {
        onNext({ sitOut: !state.pendingBuyIn });
      } else {
        onNext();
      }
    }
  }

  function handleRebuyBuy() {
    if (state.busy || !state.ended || !state.outOfChipsOpen) return;
    state.outOfChipsOpen = false;
    autoNext.stop();
    renderControls();
    if (typeof onNext === 'function') onNext({ sitOut: false });
  }

  function handleRebuyWatch() {
    if (state.busy || !state.ended || !state.outOfChipsOpen) return;
    state.outOfChipsOpen = false;
    autoNext.stop();
    renderControls();
    if (typeof onNext === 'function') onNext({ sitOut: true });
  }

  function handleWatchBuyClick() {
    if (!state.selfSittingOut || state.pendingBuyIn) return;
    // busy: the others are still playing this hand, so the choice waits for the next one
    if (state.ended && !state.busy) {
      autoNext.stop();
      state.pendingBuyIn = true;
      renderControls();
      if (typeof onNext === 'function') onNext({ sitOut: false });
      return;
    }
    state.pendingBuyIn = true;
    renderControls();
  }

  function handleFold() {
    if (!state.yourTurn || state.busy || pendingPreaction !== null || !state.legal?.canFold) return;
    if (typeof onAct === 'function') onAct({ type: 'FOLD' });
  }

  function handleCallOrCheck() {
    if (!state.yourTurn || state.busy || pendingPreaction !== null || !state.legal) return;
    if (state.legal.call > 0) {
      if (typeof onAct === 'function') onAct({ type: 'CALL' });
    } else if (state.legal.canCheck) {
      if (typeof onAct === 'function') onAct({ type: 'CHECK' });
    }
  }

  function handleRaise() {
    if (!state.yourTurn || state.busy || pendingPreaction !== null || !state.legal?.raiseKind) return;
    if (!state.sizing) {
      state.sizing = true;
      renderControls();
      return;
    }
    if (typeof onAct === 'function') {
      onAct({ type: state.legal.raiseKind, amount: state.sliderAmount });
    }
  }

  function handleAheadClick(e) {
    const btn = e.target.closest('[data-slot]');
    if (!btn || btn.disabled || state.yourTurn || state.ended) return;
    ahead.choose(btn.dataset.slot, state.ahead, state.ahead?.minRaise ?? null);
    renderAheadControls();
  }

  function handleSliderInput() {
    setSliderAmount(Number(slider.value));
  }

  function computePreset(kind) {
    const legal = sizingLegal();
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
  const selfGifts = [];
  let panelOpen = false;
  let cooldownUntil = 0;
  let cooldownTimer = null;
  let giftPanelOpen = false;
  let giftCooldownUntil = 0;
  let giftCooldownTimer = null;
  let purseAmount = PURSE;
  let selectedTarget = null;
  let lastRecipient = null;
  let selectedGift = null;
  let quickGiftTarget = null;
  let quickGiftAnchor = null;
  let quickPickerW = 0;
  let quickPickerH = 0;
  let quickSafeBottom = 0;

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
      const giftOffset = entry.gifts.length > 0 ? 20 : 0;
      by = Math.min(vh - bh - margin, entry.y + ph / 2 + 8 + giftOffset);
      entry.bubble.classList.add('is-below');
    }
    entry.bubble.style.transform = `translate(${Math.round(bx - halfBw)}px, ${Math.round(by)}px)`;
  }

  function renderGiftRow(rowEl, list) {
    rowEl.replaceChildren(...list.map((emoji) => el('span', 'hud6-gift-badge', emoji)));
    rowEl.hidden = list.length === 0;
  }

  function clearSeatGifts(who) {
    if (who === 'you') {
      selfGifts.length = 0;
      renderGiftRow(selfGiftsRow, selfGifts);
      return;
    }
    const entry = opponentMap.get(who);
    if (!entry) return;
    entry.gifts.length = 0;
    renderGiftRow(entry.giftsRow, entry.gifts);
    if (entry.bubbleActive) positionOpponentBubble(entry);
  }

  function clearSeatBubble(who) {
    const prevTimer = bubbleTimers.get(who);
    if (prevTimer) {
      clearTimeout(prevTimer);
      bubbleTimers.delete(who);
    }
    if (who === 'you') {
      selfBubble.hidden = true;
      return;
    }
    const entry = opponentMap.get(who);
    if (!entry) return;
    entry.bubbleActive = false;
    entry.bubble.hidden = true;
  }

  function clearClock() {
    if (clockUi.who === null) return;
    hideClockTarget(clockUi.who);
    ownClockWrap.hidden = true;
    ownClockWrap.classList.remove('is-warn');
    clockUi.who = null;
    clockUi.sec = -1;
    clockUi.scale = -1;
    clockUi.hue = -1;
    clockUi.warn = false;
  }

  function setSeatGuest(id, guest) {
    const entry = opponentMap.get(id);
    if (!entry) return;
    entry.guest = guest || null;
    entry.seated = Boolean(entry.guest);
    const label = entry.seated ? (GUESTS[entry.guest]?.name || entry.guest) : '';
    entry.name = label;
    if (entry.nameEl.textContent !== label) {
      entry.nameEl.textContent = label;
      entry.sizeDirty = true;
    }
    entry.plate.setAttribute('aria-label', entry.seated ? locale.giftFor(label) : '');
    entry.plate.tabIndex = entry.seated ? 0 : -1;
    const tBtn = targetBtns.get(id);
    if (tBtn) {
      tBtn.textContent = label;
      tBtn.hidden = !entry.seated;
    }
    if (!entry.seated) {
      entry.visible = false;
      entry.plate.hidden = true;
      entry.giftHint.hidden = true;
      clearOpponentReveal(entry);
      clearSeatGifts(id);
      clearSeatBubble(id);
      if (quickGiftTarget === id) closeQuickGift();
      if (clockUi.who === id) clearClock();
      if (selectedTarget === id) selectedTarget = null;
      if (lastRecipient === id) lastRecipient = null;
    } else if (!entry.revealEl.hidden) {
      entry.giftHint.hidden = true;
    } else {
      entry.giftHint.hidden = false;
    }
  }

  function syncQuickGift() {
    if (!quickGiftTarget || !opponentMap.get(quickGiftTarget)?.seated) {
      closeQuickGift();
      return;
    }
    const inCooldown = giftCooldownUntil > Date.now();
    for (const [key, btn] of quickGiftBtns.entries()) {
      const affordable = purseAmount >= GIFTS[key].price;
      btn.disabled = inCooldown || !affordable;
    }
  }

  function measureQuickGiftBounds() {
    const vw = root.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 360) || 360;
    const vh = root.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 800) || 800;
    const margin = 8;
    quickPickerW = quickGiftPanel.offsetWidth || 244;
    quickPickerH = quickGiftPanel.offsetHeight || 160;
    let safeBottom = vh - margin;
    for (const row of [actionsRow, aheadRow, sizingRow, nextBtn, watchActionsRow]) {
      if (row.hidden) continue;
      const rect = row.getBoundingClientRect();
      if (rect && rect.height > 0 && rect.top - 8 < safeBottom) {
        safeBottom = rect.top - 8;
      }
    }
    if (safeBottom < margin + quickPickerH) {
      safeBottom = Math.max(margin + quickPickerH, vh - margin);
    }
    quickSafeBottom = safeBottom;
    return { vw, vh, margin };
  }

  function positionQuickGiftPicker(entry, remeasure = false) {
    if (!entry || !entry.seated || !entry.visible || quickGiftPanel.hidden) return;
    const vw = root.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 360) || 360;
    const vh = root.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 800) || 800;
    const margin = 8;
    if (remeasure || !quickPickerW || !quickPickerH || !quickSafeBottom) {
      measureQuickGiftBounds();
    }
    const pw = entry.sizeW || 96;
    const ph = entry.sizeH || 48;
    const bw = quickPickerW;
    const bh = quickPickerH;
    const safeBottom = Math.min(vh - margin, quickSafeBottom || (vh - margin));
    const maxTop = Math.max(margin, safeBottom - bh);
    const maxLeft = Math.max(margin, vw - margin - bw);
    const pLeft = entry.x - pw / 2;
    const pRight = entry.x + pw / 2;
    const pTop = entry.y - ph / 2;
    const pBottom = entry.y + ph / 2;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    let left;
    let top;
    if (pRight + 8 + bw <= vw - margin) {
      left = pRight + 8;
      top = clamp(pTop, margin, maxTop);
    } else if (pLeft - bw - 8 >= margin) {
      left = pLeft - bw - 8;
      top = clamp(pTop, margin, maxTop);
    } else if (pBottom + 8 + bh <= safeBottom) {
      left = clamp(entry.x - bw / 2, margin, maxLeft);
      top = pBottom + 8;
    } else if (pTop - bh - 8 >= margin) {
      left = clamp(entry.x - bw / 2, margin, maxLeft);
      top = Math.min(maxTop, pTop - bh - 8);
    } else {
      left = clamp(entry.x - bw / 2, margin, maxLeft);
      top = clamp(pBottom + 8, margin, maxTop);
    }
    quickGiftPanel.style.left = `${Math.round(left)}px`;
    quickGiftPanel.style.top = `${Math.round(top)}px`;
  }

  function closeQuickGift() {
    if (!quickGiftTarget && quickGiftPanel.hidden) return;
    quickGiftTarget = null;
    quickGiftAnchor = null;
    quickGiftPanel.hidden = true;
  }

  function openQuickGift(seatId) {
    const entry = opponentMap.get(seatId);
    if (!entry || !entry.seated || !entry.visible || quitted) return;
    closePanel();
    closeGiftPanel();
    closeMenuSurfaces();
    quickGiftTarget = seatId;
    lastRecipient = seatId;
    const heading = locale.giftFor(entry.name);
    quickGiftHead.textContent = heading;
    quickGiftPanel.setAttribute('aria-label', heading);
    quickGiftPanel.hidden = false;
    syncQuickGift();
    quickGiftAnchor = { x: entry.x, y: entry.y };
    positionQuickGiftPicker(entry, true);
  }

  function syncGiftShop() {
    giftPurseEl.textContent = locale.purse(purseAmount);
    if (selectedTarget && !opponentMap.get(selectedTarget)?.seated) {
      selectedTarget = null;
    }
    for (const [id, btn] of targetBtns.entries()) {
      const seated = Boolean(opponentMap.get(id)?.seated);
      btn.hidden = !seated;
      btn.setAttribute('aria-pressed', String(seated && selectedTarget === id));
    }
    if (selectedGift && (!GIFTS[selectedGift] || purseAmount < GIFTS[selectedGift].price)) {
      selectedGift = null;
    }
    for (const [key, btn] of giftItemBtns.entries()) {
      const affordable = purseAmount >= GIFTS[key].price;
      btn.disabled = !affordable;
      btn.setAttribute('aria-pressed', String(selectedGift === key && affordable));
    }
    const inCooldown = giftCooldownUntil > Date.now();
    giftSendBtn.disabled = inCooldown || !selectedTarget || !selectedGift;
  }

  function renderHistory() {
    const items = history.entries;
    historyList.replaceChildren();
    historyEmpty.hidden = items.length > 0;
    for (const entry of items) {
      const li = el('li', 'hud6-history-item');
      const meta = el('div', 'hud6-history-meta');
      const timeStr = formatHistoryTime(entry.time);
      meta.append(
        el('span', 'hud6-history-no', `#${entry.handNo}${timeStr ? ` · ${timeStr}` : ''}`),
        el('span', 'hud6-history-pot', locale.historyPot(entry.pot))
      );
      li.append(meta);

      const boardRow = el('div', 'hud6-history-board');
      if (entry.board.length > 0) {
        const boardCards = el('div', 'hud6-history-cards');
        for (const c of entry.board) boardCards.append(makeMiniCardNode(c));
        boardRow.append(boardCards);
      }
      if (!entry.showdown) {
        boardRow.append(el('span', 'hud6-history-folded', locale.historyAllFolded));
      }
      if (boardRow.childNodes.length > 0) li.append(boardRow);

      for (const w of entry.winners) {
        const wRow = el('div', 'hud6-history-winner');
        const whoLabel = w.who === 'you' ? locale.you : w.name;
        const handPart = w.handName ? ` · ${translateHand(w.handName)}` : '';
        wRow.append(
          el('span', 'hud6-history-winner__who', `${whoLabel}${handPart}`),
          el('span', 'hud6-history-winner__amt', `+${w.amount}`)
        );
        li.append(wRow);
      }

      const selfRow = el('div', 'hud6-history-self');
      const holeWrap = el('div', 'hud6-history-hole');
      if (entry.hole.length > 0) {
        holeWrap.append(el('span', 'hud6-history-hole__lbl', `${locale.historyYours}:`));
        for (const c of entry.hole) holeWrap.append(makeMiniCardNode(c));
      }
      const resText = entry.yourResult > 0 ? `+${entry.yourResult}` : String(entry.yourResult);
      const resClass = entry.yourResult > 0 ? 'hud6-history-res is-pos' : entry.yourResult < 0 ? 'hud6-history-res is-neg' : 'hud6-history-res';
      selfRow.append(holeWrap, el('span', resClass, resText));
      li.append(selfRow);
      historyList.append(li);
    }
  }

  function syncReactionHistoryCount() {
    const count = reactionHistory.entries.length;
    menuRHistoryCount.textContent = String(count);
  }

  function renderReactionHistory() {
    const items = reactionHistory.entries;
    rhistoryList.replaceChildren();
    rhistoryEmpty.hidden = items.length > 0;
    for (const entry of items) {
      const def = REACTIONS[entry.key];
      if (!def) continue;
      const li = el('li', 'hud6-rhistory-item');
      const author = el('span', 'hud6-rhistory-item__who', entry.who === 'you' ? locale.you : entry.name);
      const body = el('span', 'hud6-rhistory-item__text', `${def.emoji} ${def[langKey]}`);
      const timeStr = formatHistoryTime(entry.time);
      const timeEl = el('span', 'hud6-rhistory-item__time', timeStr);
      li.append(author, body, timeEl);
      rhistoryList.append(li);
    }
  }

  function syncDevSection() {
    if (!hasDev || !devSection) return;
    devSection.hidden = !devVisible;
    const cur = typeof dev.now === 'function' ? (dev.now() || {}) : {};
    for (const [id, btn] of devTableBtns.entries()) {
      btn.setAttribute('aria-pressed', String(id === cur.table));
    }
    for (const [id, btn] of devRoomBtns.entries()) {
      btn.setAttribute('aria-pressed', String(id === cur.room));
    }
    if (devIdsEl) {
      devIdsEl.textContent = [cur.table || '', cur.room || ''].filter(Boolean).join(' · ');
    }
  }

  function hasLiveCardsInHand() {
    return !state.ended && !state.selfFolded && !state.selfSittingOut && state.hole.length === 2;
  }

  function syncLeaveConfirm() {
    if (leavePanel.hidden) return;
    leaveWarn.hidden = !hasLiveCardsInHand();
  }

  function showSummary(summary) {
    const net = Math.round(Number(summary?.net ?? 0));
    const netText = net > 0 ? `+${net}` : net < 0 ? `−${Math.abs(net)}` : '0';
    summaryNet.textContent = netText;
    summaryNet.className = net > 0
      ? 'hud6-summary-net is-pos'
      : net < 0
        ? 'hud6-summary-net is-neg'
        : 'hud6-summary-net is-zero';
    summaryTimeVal.textContent = formatDuration(summary?.seconds ?? 0);
    summaryHandsVal.textContent = String(summary?.hands ?? 0);
    summaryWonVal.textContent = String(summary?.won ?? 0);
    summaryBiggestVal.textContent = String(summary?.biggestPot ?? 0);
    summaryBoughtVal.textContent = String(summary?.boughtIn ?? 0);
    summaryTakenVal.textContent = String(summary?.stack ?? 0);

    const best = summary?.best && summary.best.name ? summary.best : null;
    if (best && Array.isArray(best.cards) && best.cards.length === 5) {
      summaryBestName.textContent = translateHand(best.name);
      const makingSet = makingCardsFromBest(best);
      const nodes = best.cards.map((code) => {
        const norm = normalizeCardCode(code);
        return makeSmallCardNode(norm, 'hud6-best-card', {
          isBest: makingSet.has(norm),
          isKicker: !makingSet.has(norm)
        });
      });
      summaryBestCards.replaceChildren(...nodes);
      summaryBestCards.hidden = false;
    } else {
      summaryBestName.textContent = '—';
      summaryBestCards.replaceChildren();
      summaryBestCards.hidden = true;
    }
    summaryPanel.hidden = false;
  }

  function closeMenuSurfaces() {
    if (activeMenuSurface === null) return;
    activeMenuSurface = null;
    menuPanel.hidden = true;
    handsSub.panel.hidden = true;
    historySub.panel.hidden = true;
    rhistorySub.panel.hidden = true;
    settingsSub.panel.hidden = true;
    leavePanel.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  function openMenuSurface(surface) {
    closePanel();
    closeGiftPanel();
    closeQuickGift();
    if (surface === 'menu') syncReactionHistoryCount();
    menuPanel.hidden = surface !== 'menu';
    handsSub.panel.hidden = surface !== 'hands';
    historySub.panel.hidden = surface !== 'history';
    rhistorySub.panel.hidden = surface !== 'reactionHistory';
    settingsSub.panel.hidden = surface !== 'settings';
    leavePanel.hidden = surface !== 'leave';
    if (surface === 'history') renderHistory();
    if (surface === 'reactionHistory') {
      renderReactionHistory();
      rhistorySub.body.scrollTop = rhistorySub.body.scrollHeight;
    }
    if (surface === 'settings') syncDevSection();
    if (surface === 'leave') syncLeaveConfirm();
    activeMenuSurface = surface;
    menuBtn.setAttribute('aria-expanded', 'true');
  }

  function closePanel() {
    if (!panelOpen) return;
    panelOpen = false;
    reactPanel.hidden = true;
    reactBtn.setAttribute('aria-expanded', 'false');
  }

  function closeGiftPanel() {
    if (!giftPanelOpen) return;
    giftPanelOpen = false;
    giftPanel.hidden = true;
    giftBtn.setAttribute('aria-expanded', 'false');
  }

  function openGiftPanel(recipientId = null) {
    closePanel();
    closeQuickGift();
    closeMenuSurfaces();
    selectedGift = null;
    if (recipientId && opponentMap.get(recipientId)?.seated) {
      selectedTarget = recipientId;
      lastRecipient = recipientId;
    } else if (!selectedTarget && lastRecipient && opponentMap.get(lastRecipient)?.seated) {
      selectedTarget = lastRecipient;
    }
    giftPanelOpen = true;
    giftPanel.hidden = false;
    giftBtn.setAttribute('aria-expanded', 'true');
    syncGiftShop();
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

  function syncGiftCooldown() {
    const leftMs = giftCooldownUntil - Date.now();
    if (leftMs <= 0) {
      if (giftCooldownTimer) {
        clearInterval(giftCooldownTimer);
        giftCooldownTimer = null;
      }
      giftCooldownUntil = 0;
      giftBtn.disabled = false;
      giftIcon.hidden = false;
      giftCd.hidden = true;
      giftCd.textContent = '';
      if (giftPanelOpen) syncGiftShop();
      if (quickGiftTarget) syncQuickGift();
      return;
    }
    const sec = String(Math.ceil(leftMs / 1000));
    if (giftCd.textContent !== sec) giftCd.textContent = sec;
  }

  function startGiftCooldown() {
    giftCooldownUntil = Date.now() + GIFT_COOLDOWN * 1000;
    giftBtn.disabled = true;
    giftIcon.hidden = true;
    giftCd.hidden = false;
    giftCd.textContent = String(GIFT_COOLDOWN);
    if (giftCooldownTimer) clearInterval(giftCooldownTimer);
    giftCooldownTimer = setInterval(syncGiftCooldown, 200);
  }

  function handleReactToggle() {
    if (reactBtn.disabled || quitted) return;
    if (panelOpen) {
      closePanel();
    } else {
      closeGiftPanel();
      closeQuickGift();
      closeMenuSurfaces();
      panelOpen = true;
      reactPanel.hidden = false;
      reactBtn.setAttribute('aria-expanded', 'true');
    }
  }

  function handleMenuToggle() {
    if (quitted) return;
    if (activeMenuSurface !== null) {
      closeMenuSurfaces();
    } else {
      openMenuSurface('menu');
    }
  }

  const onMenuHands = () => openMenuSurface('hands');
  const onMenuHistory = () => openMenuSurface('history');
  const onMenuRHistory = () => openMenuSurface('reactionHistory');
  const onMenuSettings = () => openMenuSurface('settings');
  const onMenuLeave = () => openMenuSurface('leave');
  const onSubClose = () => {
    closeMenuSurfaces();
    menuBtn.focus();
  };

  function handleSettingsTitleClick() {
    if (!hasDev) return;
    const nowTs = Date.now();
    devTaps = devTaps.filter((t) => nowTs - t <= 3000);
    devTaps.push(nowTs);
    if (devTaps.length >= 5) {
      devTaps = [];
      devVisible = !devVisible;
      syncDevSection();
    }
  }

  function handleDevClick(e) {
    if (!hasDev) return;
    const btn = e.target.closest('[data-dev-kind][data-dev-id]');
    if (!btn) return;
    const kind = btn.dataset.devKind;
    const id = btn.dataset.devId;
    const cur = typeof dev.now === 'function' ? (dev.now() || {}) : {};
    if (kind === 'table') {
      dev.set?.({ table: id, room: cur.room });
    } else if (kind === 'room') {
      dev.set?.({ table: cur.table, room: id });
    }
    syncDevSection();
  }

  function handleSettingChange(e) {
    const key = e.target?.dataset?.setting;
    if (!key || !(key in settings)) return;
    settings = saveSettings({ ...settings, [key]: Boolean(e.target.checked) });
    if (key === 'bubbles' && !settings.bubbles) {
      clearSeatBubble('you');
      for (const id of OPPONENTS) clearSeatBubble(id);
    }
    if (key === 'reactionHistory') {
      menuRHistoryBtn.hidden = !settings.reactionHistory;
      syncReactionHistoryCount();
      if (!settings.reactionHistory && activeMenuSurface === 'reactionHistory') {
        closeMenuSurfaces();
      }
    }
    if (key === 'handHint') {
      updateBestLabel();
    }
    if (key === 'celebrations' && !settings.celebrations) {
      clearCelebration();
    }
    if (key === 'autoRebuy' && settings.autoRebuy && state.outOfChipsOpen) {
      state.outOfChipsOpen = false;
      autoNext.start();
      renderControls();
    }
    if (key === 'autoNext') {
      if (state.ended && !state.outOfChipsOpen && settings.autoNext && !autoNext.armed) autoNext.start();
      renderControls();
    }
  }

  function handleLeaveStay() {
    if (leavingInFlight) return;
    closeMenuSurfaces();
    menuBtn.focus();
  }

  async function handleLeaveConfirm() {
    if (leavingInFlight || quitted) return;
    leavingInFlight = true;
    quitted = true;
    leaveConfirmBtn.disabled = true;
    leaveStayBtn.disabled = true;
    autoNext.stop();
    clearPendingPreaction();
    clearCelebration();
    clearClock();
    if (cooldownTimer) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
    }
    if (giftCooldownTimer) {
      clearInterval(giftCooldownTimer);
      giftCooldownTimer = null;
    }
    for (const t of bubbleTimers.values()) clearTimeout(t);
    bubbleTimers.clear();
    closeMenuSurfaces();
    closePanel();
    closeGiftPanel();
    closeQuickGift();
    platesLayer.hidden = true;
    topBar.hidden = true;
    bottomDock.hidden = true;
    selfArea.hidden = true;
    controls.hidden = true;
    message.hidden = true;
    menuBtn.hidden = true;
    rebuyPanel.hidden = true;
    celebEl.hidden = true;
    try {
      const summary = typeof onLeave === 'function' ? await onLeave() : null;
      if (!destroyed) {
        showSummary(summary || {
          seconds: 0,
          hands: 0,
          won: 0,
          boughtIn: 500,
          stack: 0,
          net: -500,
          biggestPot: 0,
          best: null
        });
      }
    } finally {
      leavingInFlight = false;
    }
  }

  function handleSummaryAgain() {
    if (typeof onAgain === 'function') onAgain();
  }

  function handleGiftToggle() {
    if (giftBtn.disabled || quitted) return;
    if (giftPanelOpen) {
      closeGiftPanel();
    } else {
      openGiftPanel(lastRecipient);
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

  function handleGiftPanelClick(e) {
    const targetBtn = e.target.closest('[data-target]');
    if (targetBtn) {
      selectedTarget = targetBtn.dataset.target;
      lastRecipient = selectedTarget;
      syncGiftShop();
      return;
    }
    const giftItemBtn = e.target.closest('[data-gift]');
    if (giftItemBtn && !giftItemBtn.disabled) {
      const key = giftItemBtn.dataset.gift;
      selectedGift = selectedGift === key ? null : key;
      syncGiftShop();
    }
  }

  function handleGiftSend() {
    if (!selectedTarget || !selectedGift) return;
    if (purseAmount < GIFTS[selectedGift]?.price || giftCooldownUntil > Date.now()) return;
    const to = selectedTarget;
    const key = selectedGift;
    lastRecipient = to;
    selectedGift = null;
    closeGiftPanel();
    startGiftCooldown();
    if (typeof onGift === 'function') onGift(to, key);
  }

  function handleQuickGiftClick(e) {
    const btn = e.target.closest('[data-gift]');
    if (!btn || btn.disabled) return;
    const key = btn.dataset.gift;
    const to = quickGiftTarget;
    if (!to || !opponentMap.get(to)?.seated) {
      closeQuickGift();
      return;
    }
    if (purseAmount < GIFTS[key]?.price || giftCooldownUntil > Date.now()) return;
    lastRecipient = to;
    closeQuickGift();
    startGiftCooldown();
    if (typeof onGift === 'function') onGift(to, key);
  }

  function handlePlateClick(e) {
    if (quitted) return;
    const plate = e.target.closest('.hud6-plate[data-seat]');
    if (!plate) return;
    const seatId = plate.dataset.seat;
    if (!opponentMap.get(seatId)?.seated) return;
    if (quickGiftTarget === seatId) {
      closeQuickGift();
    } else {
      openQuickGift(seatId);
    }
  }

  function handlePlateKeydown(e) {
    if (quitted) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const plate = e.target.closest('.hud6-plate[data-seat]');
    if (!plate) return;
    const seatId = plate.dataset.seat;
    if (!opponentMap.get(seatId)?.seated) return;
    e.preventDefault();
    if (quickGiftTarget === seatId) {
      closeQuickGift();
    } else {
      openQuickGift(seatId);
    }
  }

  function handleDocKeydown(e) {
    if (e.key !== 'Escape') return;
    if (activeMenuSurface !== null) {
      closeMenuSurfaces();
      menuBtn.focus();
    } else if (panelOpen) {
      closePanel();
      reactBtn.focus();
    } else if (giftPanelOpen) {
      closeGiftPanel();
      giftBtn.focus();
    } else if (quickGiftTarget) {
      const seat = quickGiftTarget;
      closeQuickGift();
      const entry = opponentMap.get(seat);
      if (entry?.seated && entry.visible) entry.plate.focus();
    }
  }

  function handleDocPointerdown(e) {
    if (activeMenuSurface !== null) {
      const insideMenu = menuPanel.contains(e.target)
        || handsSub.panel.contains(e.target)
        || historySub.panel.contains(e.target)
        || rhistorySub.panel.contains(e.target)
        || settingsSub.panel.contains(e.target)
        || leavePanel.contains(e.target)
        || menuBtn.contains(e.target);
      if (!insideMenu) closeMenuSurfaces();
    }
    if (panelOpen && !reactPanel.contains(e.target) && !reactBtn.contains(e.target)) {
      closePanel();
    }
    if (giftPanelOpen && !giftPanel.contains(e.target) && !giftBtn.contains(e.target)) {
      closeGiftPanel();
    }
    if (quickGiftTarget && !quickGiftPanel.contains(e.target) && !e.target.closest('.hud6-plate[data-seat]')) {
      closeQuickGift();
    }
  }

  menuBtn.addEventListener('click', handleMenuToggle);
  menuHandsBtn.addEventListener('click', onMenuHands);
  menuHistoryBtn.addEventListener('click', onMenuHistory);
  menuRHistoryBtn.addEventListener('click', onMenuRHistory);
  menuSettingsBtn.addEventListener('click', onMenuSettings);
  menuLeaveBtn.addEventListener('click', onMenuLeave);
  handsSub.closeBtn.addEventListener('click', onSubClose);
  historySub.closeBtn.addEventListener('click', onSubClose);
  rhistorySub.closeBtn.addEventListener('click', onSubClose);
  settingsSub.closeBtn.addEventListener('click', onSubClose);
  settingsSub.title.addEventListener('click', handleSettingsTitleClick);
  if (devSection) devSection.addEventListener('click', handleDevClick);
  leaveConfirmBtn.addEventListener('click', handleLeaveConfirm);
  leaveStayBtn.addEventListener('click', handleLeaveStay);
  summaryAgainBtn.addEventListener('click', handleSummaryAgain);
  settingsList.addEventListener('change', handleSettingChange);
  aheadRow.addEventListener('click', handleAheadClick);
  cardsBtn.addEventListener('click', handlePeek);
  nextBtn.addEventListener('click', handleNext);
  rebuyPanelBuyBtn.addEventListener('click', handleRebuyBuy);
  rebuyPanelWatchBtn.addEventListener('click', handleRebuyWatch);
  watchBuyBtn.addEventListener('click', handleWatchBuyClick);
  foldBtn.addEventListener('click', handleFold);
  callBtn.addEventListener('click', handleCallOrCheck);
  raiseBtn.addEventListener('click', handleRaise);
  slider.addEventListener('input', handleSliderInput);
  chipMin.addEventListener('click', onMinClick);
  chipHalf.addEventListener('click', onHalfClick);
  chipPot.addEventListener('click', onPotClick);
  chipAllIn.addEventListener('click', onAllInClick);
  reactBtn.addEventListener('click', handleReactToggle);
  giftBtn.addEventListener('click', handleGiftToggle);
  reactPanel.addEventListener('click', handlePanelClick);
  giftPanel.addEventListener('click', handleGiftPanelClick);
  giftSendBtn.addEventListener('click', handleGiftSend);
  quickGiftPanel.addEventListener('click', handleQuickGiftClick);
  platesLayer.addEventListener('click', handlePlateClick);
  platesLayer.addEventListener('keydown', handlePlateKeydown);
  document.addEventListener('keydown', handleDocKeydown);
  document.addEventListener('pointerdown', handleDocPointerdown);

  renderStacksAndBets();
  renderControls();

  return {
    plate(id, x, y, visible) {
      if (quitted) return;
      const entry = opponentMap.get(id);
      if (!entry) return;
      const show = entry.seated && Boolean(visible) && Number.isFinite(x) && Number.isFinite(y);
      const visChanged = entry.visible !== show;
      if (visChanged) {
        entry.visible = show;
        entry.plate.hidden = !show;
        if (show) entry.sizeDirty = true;
      }
      if (!show) {
        if (visChanged && entry.bubbleActive) entry.bubble.hidden = true;
        if (quickGiftTarget === id) closeQuickGift();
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
      if (quickGiftTarget === id && quickGiftAnchor) {
        const dx = nx - quickGiftAnchor.x;
        const dy = ny - quickGiftAnchor.y;
        if (dx * dx + dy * dy > 1600) {
          quickGiftAnchor = { x: nx, y: ny };
          positionQuickGiftPicker(entry, true);
        }
      }
    },

    size(id) {
      if (id === 'you') {
        if (selfSizeDirty && !hud.hidden) {
          selfSizeW = selfPlate.offsetWidth || 0;
          selfSizeH = selfPlate.offsetHeight || 0;
          selfSizeDirty = false;
        }
        return [selfSizeW, selfSizeH];
      }
      const entry = opponentMap.get(id);
      if (!entry || !entry.seated || !entry.visible || entry.plate.hidden) {
        return [0, 0];
      }
      if (entry.sizeDirty) {
        entry.sizeW = entry.plate.offsetWidth || 0;
        entry.sizeH = entry.plate.offsetHeight || 0;
        entry.sizeDirty = false;
      }
      return [entry.sizeW, entry.sizeH];
    },

    reveal(who, cards, best = null) {
      if (quitted) return;
      applyReveal(who, cards, best);
    },

    celebrate(selection) {
      clearCelebration();
      if (quitted || !selection || !selection.kind || !settings.celebrations || prefersReducedMotion()) return false;
      const isOwn = selection.who === 'you';
      let anchorEntry = null;
      if (!isOwn) {
        anchorEntry = opponentMap.get(selection.who);
        if (!anchorEntry || !anchorEntry.seated || !anchorEntry.visible) return false;
      }

      const ring = el('div', 'hud6-celeb__ring');
      const art = el('div', 'hud6-celeb__art');
      const hero = el('div', 'hud6-celeb__hero');

      let kindClass = 'hand';
      let titleText = '';
      let captionText = '';

      if (selection.kind === 'hand') {
        kindClass = 'hand';
        const cards = Array.isArray(selection.cards) ? selection.cards.slice(0, 5) : [];
        cards.forEach((code, idx) => {
          const norm = normalizeCardCode(code);
          const suit = norm.slice(-1);
          const cardNode = el('span', RED_SUITS.has(suit) ? 'hud6-celeb__card is-red' : 'hud6-celeb__card');
          cardNode.style.setProperty('--fan', `${(idx - 2) * 12}deg`);
          cardNode.style.setProperty('--rise', `${Math.abs(idx - 2) * 4}px`);
          cardNode.append(
            el('span', 'hud6-celeb__card-r', formatRank(norm)),
            el('span', 'hud6-celeb__card-s', SUIT_GLYPH[suit] || suit)
          );
          hero.append(cardNode);
        });
        titleText = locale.celebHands[selection.name] || translateHand(selection.name).toUpperCase();
        captionText = locale.celebExceptional;
      } else if (selection.kind === 'pot') {
        kindClass = 'pot';
        for (let i = 0; i < 5; i += 1) {
          const chip = el('span', i % 2 ? 'hud6-celeb__chip is-alt' : 'hud6-celeb__chip');
          chip.style.setProperty('--fan', `${(i - 2) * 16}deg`);
          hero.append(chip);
        }
        titleText = locale.celebPot;
        captionText = locale.celebWinAmount(selection.amount ?? 0);
      } else if (selection.kind === 'streak') {
        kindClass = 'streak';
        const count = Number.isFinite(Number(selection.count)) ? Math.floor(Number(selection.count)) : 3;
        hero.append(el('span', 'hud6-celeb__streak', `×${count}`));
        titleText = locale.celebStreak(count);
        captionText = locale.celebExceptional;
      } else {
        return false;
      }

      art.append(hero, el('strong', 'hud6-celeb__title', titleText), el('span', 'hud6-celeb__caption', captionText));
      celebEl.className = `hud6-celeb hud6-celeb--${kindClass} ${isOwn ? 'hud6-celeb--own' : 'hud6-celeb--other'}`;
      celebEl.append(ring, art);

      for (let i = 0; i < 10; i += 1) {
        const spark = el('i', 'hud6-celeb__spark');
        const angle = (Math.PI * 2 * i) / 10;
        const rx = isOwn ? 130 : 62;
        const ry = isOwn ? 56 : 30;
        spark.style.setProperty('--x', `${Math.round(Math.cos(angle) * rx)}px`);
        spark.style.setProperty('--y', `${Math.round(Math.sin(angle) * ry)}px`);
        spark.style.setProperty('--delay', `${(i % 4) * 45}ms`);
        celebEl.append(spark);
      }

      if (!isOwn && anchorEntry) {
        const vw = root.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 360) || 360;
        const vh = root.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 800) || 800;
        const ph = anchorEntry.plate.offsetHeight || 44;
        const cx = Math.max(88, Math.min(vw - 88, anchorEntry.x));
        const aboveTop = anchorEntry.y - ph / 2 - 6;
        if (aboveTop >= 92) {
          celebEl.style.left = `${Math.round(cx)}px`;
          celebEl.style.top = `${Math.round(aboveTop)}px`;
        } else {
          celebEl.classList.add('is-below');
          const belowTop = Math.min(vh - 230, anchorEntry.y + ph / 2 + 6);
          celebEl.style.left = `${Math.round(cx)}px`;
          celebEl.style.top = `${Math.round(belowTop)}px`;
        }
      } else {
        celebEl.style.left = '';
        celebEl.style.top = '';
      }

      celebEl.hidden = false;
      celebTimer = setTimeout(() => {
        celebTimer = null;
        celebEl.classList.add('is-exit');
        celebExitTimer = setTimeout(() => {
          celebExitTimer = null;
          clearCelebration();
        }, 400);
      }, 1600);
      return true;
    },

    handle(event, aheadLegal) {
      if (quitted || !event || typeof event !== 'object') return;
      history.on(event);
      let cancelledPreaction = false;
      switch (event.type) {
        case 'seats': {
          for (const id of OPPONENTS) {
            setSeatGuest(id, event.seated?.[id] || null);
          }
          syncGiftShop();
          break;
        }
        case 'leave': {
          const leavingName = (event.guest && GUESTS[event.guest]?.name) || actorLabel(event.who);
          setSeatGuest(event.who, null);
          if (event.stacks) state.stacks = { ...event.stacks };
          renderStacksAndBets();
          syncGiftShop();
          setMessage(event.reason === 'bust'
            ? locale.leftBust(leavingName)
            : locale.left(leavingName, Number(event.amount ?? 0)));
          break;
        }
        case 'join': {
          setSeatGuest(event.who, event.guest);
          const entry = opponentMap.get(event.who);
          if (entry) {
            entry.folded = false;
            entry.allIn = false;
            entry.lastAction = '';
            if (!entry.dealer.hidden) {
              entry.dealer.hidden = true;
              entry.sizeDirty = true;
            }
            clearOpponentReveal(entry);
            entry.plate.classList.remove('is-folded', 'is-turn', 'is-thinking', 'is-winner');
          }
          if (event.stacks) state.stacks = { ...event.stacks };
          renderStacksAndBets();
          syncGiftShop();
          setMessage(locale.joined(GUESTS[event.guest]?.name || actorLabel(event.who), Number(event.amount ?? 500)));
          break;
        }
        case 'rebuy': {
          state.stacks = { ...event.stacks };
          if (event.who === 'you') {
            state.outOfChipsOpen = false;
            state.pendingBuyIn = false;
          }
          renderStacksAndBets();
          renderControls();
          setMessage(locale.rebuy(actorLabel(event.who)));
          break;
        }
        case 'sit': {
          if (event.who === 'you') {
            state.selfSittingOut = Boolean(event.out);
            if (!state.selfSittingOut) state.pendingBuyIn = false;
            selfPlate.classList.toggle('is-sitting-out', state.selfSittingOut);
            if (selfStatusEl.hidden !== !state.selfSittingOut) {
              selfStatusEl.hidden = !state.selfSittingOut;
              selfSizeDirty = true;
            }
            if (state.selfSittingOut) {
              ahead.clear();
              state.ahead = null;
              if (clockUi.who === 'you') clearClock();
            }
            updateBestLabel();
            renderControls();
          }
          break;
        }
        case 'hand': {
          hud.classList.remove('is-reveal');
          ahead.clear();
          clearPendingPreaction();
          autoNext.stop();
          clearCelebration();
          state.ahead = null;
          state.ended = false;
          state.yourTurn = false;
          state.legal = null;
          state.hole = [];
          state.board = [];
          state.selfFolded = false;
          state.outOfChipsOpen = false;
          if (!state.selfSittingOut) state.pendingBuyIn = false;
          state.showdownHands = null;
          state.pot = 0;
          state.bets = zeroSix();
          state.stacks = { ...event.stacks };
          if (selfBtn.hidden !== (event.button !== 'you')) {
            selfBtn.hidden = event.button !== 'you';
            selfSizeDirty = true;
          }
          selfPlate.classList.remove('is-folded');
          for (const id of OPPONENTS) {
            const entry = opponentMap.get(id);
            const hideDealer = event.button !== id;
            if (entry.dealer.hidden !== hideDealer) {
              entry.dealer.hidden = hideDealer;
              entry.sizeDirty = true;
            }
            entry.folded = false;
            entry.allIn = false;
            entry.lastAction = '';
            clearOpponentReveal(entry);
            entry.plate.classList.remove('is-folded');
          }
          cardsBtn.hidden = true;
          cardsBtn.replaceChildren();
          updateBestLabel();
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
          if (aheadLegal !== undefined) {
            state.ahead = aheadLegal;
            if (event.who === 'you' && Number(state.stacks?.you ?? 0) <= 0) {
              ahead.clear();
            } else if (hasAheadLegal(aheadLegal) && ahead.sync(aheadLegal).cancelled) {
              cancelledPreaction = true;
            }
          }
          renderStacksAndBets();
          renderAheadControls();
          setMessage(cancelledPreaction ? locale.aheadCancelled : locale.blind(actorLabel(event.who), event.amount));
          break;
        }
        case 'deal': {
          state.hole = (event.you || []).slice();
          if (state.hole.length === 2 && !state.selfSittingOut) {
            cardsBtn.replaceChildren(...state.hole.map(makeCardNode));
            cardsBtn.setAttribute('aria-label', locale.peekAria(state.hole.join(' ')));
            cardsBtn.hidden = false;
          } else {
            cardsBtn.replaceChildren();
            cardsBtn.hidden = true;
          }
          updateBestLabel();
          if (aheadLegal !== undefined) state.ahead = aheadLegal;
          renderAheadControls();
          setMessage(locale.dealt);
          break;
        }
        case 'turn': {
          state.yourTurn = event.who === 'you';
          state.legal = state.yourTurn ? event.legal : null;
          clearPendingPreaction();
          if (state.yourTurn) {
            state.ahead = null;
            if (state.legal?.minRaise != null) {
              state.sliderAmount = state.legal.minRaise;
            }
            const taken = ahead.take(state.legal);
            if (taken.cancelled) {
              cancelledPreaction = true;
            } else if (taken.action) {
              pendingPreaction = { action: taken.action, left: PREACTION_DELAY_SECONDS };
            }
          } else if (aheadLegal !== undefined) {
            state.ahead = aheadLegal;
            if (ahead.sync(aheadLegal).cancelled) cancelledPreaction = true;
          }
          setTurnHighlight(event.who);
          renderControls();
          if (cancelledPreaction) setMessage(locale.aheadCancelled);
          else if (state.yourTurn) setMessage(locale.yourTurn);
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
          clearPendingPreaction();
          state.bets = { ...event.bets };
          state.stacks = { ...event.stacks };
          state.pot = event.pot;
          setTurnHighlight(null);
          const actionText = formatActionLabel(event);
          if (event.who === 'you') {
            if (event.action === 'FOLD') {
              state.selfFolded = true;
              selfPlate.classList.add('is-folded');
              updateBestLabel();
            }
            if (event.action === 'FOLD' || Number(state.stacks?.you ?? 0) <= 0) {
              ahead.clear();
            }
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
          if (aheadLegal !== undefined) {
            state.ahead = aheadLegal;
            if (hasAheadLegal(aheadLegal) && ahead.sync(aheadLegal).cancelled) cancelledPreaction = true;
          }
          renderStacksAndBets();
          renderControls();
          setMessage(cancelledPreaction ? locale.aheadCancelled : `${actorLabel(event.who)}: ${actionText}`);
          break;
        }
        case 'street': {
          state.bets = zeroSix();
          state.pot = event.pot;
          state.board = Array.isArray(event.board) ? event.board.slice() : state.board.concat(event.cards || []);
          for (const id of OPPONENTS) {
            const entry = opponentMap.get(id);
            if (!entry.folded && !entry.allIn) entry.lastAction = '';
          }
          updateBestLabel();
          if (aheadLegal !== undefined) {
            state.ahead = aheadLegal;
            if (hasAheadLegal(aheadLegal) && ahead.sync(aheadLegal).cancelled) cancelledPreaction = true;
          }
          renderStacksAndBets();
          renderAheadControls();
          const label = event.street === 'FLOP' ? 'Flop' : event.street === 'TURN' ? 'Turn' : 'River';
          setMessage(cancelledPreaction ? locale.aheadCancelled : `${label}: ${(event.cards || []).join(' ')}`);
          break;
        }
        case 'showdown': {
          state.showdownHands = event.best || null;
          if (event.hands && typeof event.hands === 'object') {
            for (const [who, cards] of Object.entries(event.hands)) {
              applyReveal(who, cards, event.best?.[who] || null);
            }
          }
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
          ahead.clear();
          clearPendingPreaction();
          state.ahead = null;
          state.ended = true;
          state.yourTurn = false;
          state.legal = null;
          state.stacks = { ...event.stacks };
          const needsRebuyPrompt = !state.selfSittingOut && Number(state.stacks.you ?? 0) < 2 && !settings.autoRebuy;
          if (needsRebuyPrompt) {
            state.outOfChipsOpen = true;
            autoNext.stop();
          } else {
            state.outOfChipsOpen = false;
            autoNext.start(nextIn?.());
          }
          if (activeMenuSurface === 'history') renderHistory();
          setTurnHighlight(null);
          renderStacksAndBets();
          renderControls();
          break;
        }
      }
      syncLeaveConfirm();
    },

    setBusy(flag) {
      if (quitted) return;
      state.busy = Boolean(flag);
      renderControls();
    },

    setClock(clockState) {
      if (quitted) return;
      if (!clockState || !clockState.who) {
        clearClock();
        return;
      }
      const who = clockState.who;
      if (who === 'you' && state.selfSittingOut) {
        clearClock();
        return;
      }
      if (who !== 'you' && !opponentMap.get(who)?.seated) {
        clearClock();
        return;
      }
      const target = getClockTarget(who);
      if (!target) {
        clearClock();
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
      if (quitted) return;
      const item = REACTIONS[key];
      if (!item) return;
      const entry = who === 'you' ? null : opponentMap.get(who);
      if (who !== 'you' && (!entry || !entry.seated)) return;

      if (settings.reactionHistory) {
        reactionHistory.add({
          who,
          name: who === 'you' ? locale.you : entry.name,
          key
        });
        if (activeMenuSurface === 'menu') syncReactionHistoryCount();
        if (activeMenuSurface === 'reactionHistory') {
          renderReactionHistory();
          rhistorySub.body.scrollTop = rhistorySub.body.scrollHeight;
        }
      }

      if (!settings.bubbles) return;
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
      if (quitted) return;
      const raw = typeof kind === 'string' ? kind : kind?.type;
      const label = String(raw || '').toUpperCase() === 'CHECK' ? 'Check' : 'Fold';
      setMessage(locale.timedOut(label));
    },

    setPurse(amount) {
      const n = Number(amount);
      purseAmount = Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
      syncGiftShop();
      if (quickGiftTarget) syncQuickGift();
    },

    showGift(from, to, key) {
      if (quitted) return;
      const gift = GIFTS[key];
      if (!gift) return;
      if (to !== 'you' && !opponentMap.get(to)?.seated) return;
      setMessage(locale.giftLine(actorLabel(from), actorLabel(to), gift.emoji, gift[langKey]));
      if (to === 'you') {
        selfGifts.unshift(gift.emoji);
        if (selfGifts.length > GIFTS_SHOWN) selfGifts.length = GIFTS_SHOWN;
        renderGiftRow(selfGiftsRow, selfGifts);
        return;
      }
      const entry = opponentMap.get(to);
      if (!entry) return;
      entry.gifts.unshift(gift.emoji);
      if (entry.gifts.length > GIFTS_SHOWN) entry.gifts.length = GIFTS_SHOWN;
      renderGiftRow(entry.giftsRow, entry.gifts);
      if (entry.bubbleActive) positionOpponentBubble(entry);
    },

    clearGifts(who) {
      if (!who || who === 'you') {
        clearSeatGifts('you');
        if (who === 'you') return;
      }
      if (who) {
        clearSeatGifts(who);
        return;
      }
      for (const id of OPPONENTS) clearSeatGifts(id);
    },

    tick(dt) {
      if (quitted) return;
      const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
      if (pendingPreaction) {
        if (!state.yourTurn || state.ended || state.busy) {
          clearPendingPreaction();
          renderControls();
        } else {
          pendingPreaction.left -= step;
          if (pendingPreaction.left <= 0) {
            const action = pendingPreaction.action;
            clearPendingPreaction();
            renderControls();
            if (typeof onAct === 'function') onAct(action);
          }
        }
      }
      if (state.ended && !state.outOfChipsOpen) {
        const res = autoNext.tick(step, {
          enabled: settings.autoNext,
          paused: activeMenuSurface !== null || panelOpen || giftPanelOpen || quickGiftTarget !== null || state.busy
        });
        syncNextButtonLabel();
        if (res.trigger) handleNext();
      }
    },

    settings() {
      return { ...settings };
    },

    isPanelOpen() {
      return activeMenuSurface !== null || panelOpen || giftPanelOpen || quickGiftTarget !== null;
    },

    history() {
      return history.entries;
    },

    reactionHistory() {
      return reactionHistory.entries;
    },

    ahead() {
      return { slot: ahead.slot, mode: ahead.mode, amount: ahead.amount };
    },

    destroy() {
      destroyed = true;
      menuBtn.removeEventListener('click', handleMenuToggle);
      menuHandsBtn.removeEventListener('click', onMenuHands);
      menuHistoryBtn.removeEventListener('click', onMenuHistory);
      menuRHistoryBtn.removeEventListener('click', onMenuRHistory);
      menuSettingsBtn.removeEventListener('click', onMenuSettings);
      menuLeaveBtn.removeEventListener('click', onMenuLeave);
      handsSub.closeBtn.removeEventListener('click', onSubClose);
      historySub.closeBtn.removeEventListener('click', onSubClose);
      rhistorySub.closeBtn.removeEventListener('click', onSubClose);
      settingsSub.closeBtn.removeEventListener('click', onSubClose);
      settingsSub.title.removeEventListener('click', handleSettingsTitleClick);
      if (devSection) devSection.removeEventListener('click', handleDevClick);
      leaveConfirmBtn.removeEventListener('click', handleLeaveConfirm);
      leaveStayBtn.removeEventListener('click', handleLeaveStay);
      summaryAgainBtn.removeEventListener('click', handleSummaryAgain);
      settingsList.removeEventListener('change', handleSettingChange);
      aheadRow.removeEventListener('click', handleAheadClick);
      cardsBtn.removeEventListener('click', handlePeek);
      nextBtn.removeEventListener('click', handleNext);
      rebuyPanelBuyBtn.removeEventListener('click', handleRebuyBuy);
      rebuyPanelWatchBtn.removeEventListener('click', handleRebuyWatch);
      watchBuyBtn.removeEventListener('click', handleWatchBuyClick);
      foldBtn.removeEventListener('click', handleFold);
      callBtn.removeEventListener('click', handleCallOrCheck);
      raiseBtn.removeEventListener('click', handleRaise);
      slider.removeEventListener('input', handleSliderInput);
      chipMin.removeEventListener('click', onMinClick);
      chipHalf.removeEventListener('click', onHalfClick);
      chipPot.removeEventListener('click', onPotClick);
      chipAllIn.removeEventListener('click', onAllInClick);
      reactBtn.removeEventListener('click', handleReactToggle);
      giftBtn.removeEventListener('click', handleGiftToggle);
      reactPanel.removeEventListener('click', handlePanelClick);
      giftPanel.removeEventListener('click', handleGiftPanelClick);
      giftSendBtn.removeEventListener('click', handleGiftSend);
      quickGiftPanel.removeEventListener('click', handleQuickGiftClick);
      platesLayer.removeEventListener('click', handlePlateClick);
      platesLayer.removeEventListener('keydown', handlePlateKeydown);
      document.removeEventListener('keydown', handleDocKeydown);
      document.removeEventListener('pointerdown', handleDocPointerdown);
      if (cooldownTimer) {
        clearInterval(cooldownTimer);
        cooldownTimer = null;
      }
      if (giftCooldownTimer) {
        clearInterval(giftCooldownTimer);
        giftCooldownTimer = null;
      }
      for (const t of bubbleTimers.values()) clearTimeout(t);
      bubbleTimers.clear();
      clearCelebration();
      hud.remove();
    }
  };
}
