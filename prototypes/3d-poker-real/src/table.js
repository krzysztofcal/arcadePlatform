import { buildBootstrappedPokerState, buildNextHandStateFromSettled } from '../../../ws-server/poker/engine/poker-engine.mjs';
import { applyAction, needsBlindRunout, runOutBlinds } from '../../../ws-server/poker/shared/poker-action-reducer.mjs';
import { computeProjectedLegalActions, computeSharedLegalActions, toCardCodes } from '../../../ws-server/poker/shared/poker-primitives.mjs';
import { chooseBotActionProfiled, enrichBotLegalActions, clampRandom } from '../../../ws-server/poker/shared/poker-bot-strategy.mjs';
import { prepareSeed } from '../../../poker/offline/browser-crypto.mjs';
import { Visits, GUESTS } from './visits.js';

const SEATS = ['you', 'p1', 'p2', 'p3', 'p4', 'p5'];
const BOT_CHAIRS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const STARTING_STACK = 500;
const MIN_STACK_FOR_HAND = 2;

function activeUserIds(seated) {
  return ['you', ...BOT_CHAIRS.filter((id) => seated?.[id] != null)];
}

function deleteKeys(obj, key) {
  if (!obj || typeof obj !== 'object') return obj;
  const copy = { ...obj };
  delete copy[key];
  return copy;
}

function removeSeatFromState(pokerState, chair) {
  const mapKeys = [
    'stacks',
    'handStartStacksByUserId',
    'contributionsByUserId',
    'betThisRoundByUserId',
    'toCallByUserId',
    'actedThisRoundByUserId',
    'lastBettingRoundActionByUserId',
    'foldedByUserId',
    'holeCardsByUserId',
    'inactivityEjectionByUserId',
    'missedTurnsByUserId',
    'pendingAutoSitOutByUserId',
    'sitOutByUserId',
    'leftTableByUserId',
    'waitingForNextHandByUserId'
  ];
  const next = { ...pokerState };
  for (const k of mapKeys) {
    if (next[k] && typeof next[k] === 'object') {
      next[k] = deleteKeys(next[k], chair);
    }
  }
  return next;
}

function clearSeatForJoin(pokerState, chair) {
  const clearKeys = [
    'inactivityEjectionByUserId',
    'missedTurnsByUserId',
    'pendingAutoSitOutByUserId',
    'sitOutByUserId',
    'leftTableByUserId',
    'waitingForNextHandByUserId'
  ];
  const next = { ...pokerState };
  for (const k of clearKeys) {
    if (next[k] && typeof next[k] === 'object') {
      next[k] = deleteKeys(next[k], chair);
    }
  }
  next.stacks = { ...(next.stacks || {}), [chair]: STARTING_STACK };
  return next;
}

function normalizeDealerBeforeNext(settledState, coreState) {
  const members = Array.isArray(coreState?.members) ? coreState.members : [];
  const eligible = members
    .filter((m) => !settledState?.sitOutByUserId?.[m.userId]
      && Number(settledState?.stacks?.[m.userId] ?? 0) >= (m.userId === 'you' ? 1 : MIN_STACK_FOR_HAND))
    .slice()
    .sort((a, b) => a.seat - b.seat);
  if (eligible.length === 0) return settledState;
  const prevDealer = Number(settledState?.dealerSeatNo);
  if (eligible.some((m) => m.seat === prevDealer)) return settledState;
  let beforeIdx = -1;
  for (let i = 0; i < eligible.length; i += 1) {
    if (eligible[i].seat < prevDealer) beforeIdx = i;
  }
  const anchorIdx = beforeIdx === -1 ? eligible.length - 1 : beforeIdx;
  return { ...settledState, dealerSeatNo: eligible[anchorIdx].seat };
}

function pickSix(source, fallback = 0) {
  const out = {};
  for (const id of SEATS) {
    out[id] = Number(source?.[id] ?? fallback);
  }
  return out;
}

function formatBestHand(hand) {
  if (!hand) return { name: 'HIGH_CARD', cards: [] };
  const isRoyal = hand.name === 'STRAIGHT_FLUSH' && hand.ranks?.[0] === 14;
  return {
    name: isRoyal ? 'ROYAL_FLUSH' : hand.name,
    cards: toCardCodes(hand.best5)
  };
}

function computeBotThinkMs(state, who, random) {
  const roll = clampRandom(random);
  let ms = 900 + Math.floor(roll * 650);
  if (state.phase === 'TURN') ms += 140;
  else if (state.phase === 'RIVER') ms += 280;
  const toCall = Math.max(0, Number(state.toCallByUserId?.[who] ?? 0));
  const stack = Math.max(0, Number(state.stacks?.[who] ?? 0));
  const pot = Math.max(1, Number(state.potTotal ?? 1));
  if (toCall > 0) {
    const ratio = Math.min(1, toCall / Math.max(1, Math.min(pot, stack)));
    ms += 240 + Math.round(ratio * 520);
  }
  if (stack <= Number(state.bigBlind ?? 2) * 5 || (toCall > 0 && toCall >= stack)) {
    ms += 180;
  }
  const duelMs = Math.max(900, Math.min(2600, Math.round(ms)));
  const [lo, hi] = state.foldedByUserId?.you ? [450, 900] : [700, 1900];
  return Math.round(lo + ((duelMs - 900) / (2600 - 900)) * (hi - lo));
}

const EMPTY_LEGAL = {
  canFold: false,
  canCheck: false,
  call: 0,
  minRaise: null,
  maxRaise: null,
  raiseKind: null,
  allIn: null
};

function formatLegal(info, stack) {
  const actions = Array.isArray(info?.actions) ? info.actions : [];
  if (actions.length === 0) return { ...EMPTY_LEGAL };
  const canFold = actions.includes('FOLD');
  const canCheck = actions.includes('CHECK');
  const call = actions.includes('CALL') ? Math.min(stack, Math.max(0, Number(info.toCall ?? 0))) : 0;
  if (actions.includes('BET')) {
    return {
      canFold,
      canCheck,
      call,
      minRaise: info.minBetAmount,
      maxRaise: info.maxBetAmount,
      raiseKind: 'BET',
      allIn: info.maxBetAmount
    };
  }
  if (actions.includes('RAISE')) {
    return {
      canFold,
      canCheck,
      call,
      minRaise: info.minRaiseTo,
      maxRaise: info.maxRaiseTo,
      raiseKind: 'RAISE',
      allIn: info.maxRaiseTo
    };
  }
  return { canFold, canCheck, call, minRaise: null, maxRaise: null, raiseKind: null, allIn: null };
}

function publicStateFor(state) {
  return {
    ...state,
    holeCardsByUserId: undefined,
    deck: undefined,
    handSeed: undefined
  };
}

function normalizeLegal(state) {
  if (!state || state.phase === 'SETTLED' || state.turnUserId !== 'you') {
    return { ...EMPTY_LEGAL };
  }
  const info = computeSharedLegalActions({ statePublic: publicStateFor(state), userId: 'you' });
  return formatLegal(info, Math.max(0, Number(state.stacks?.you ?? 0)));
}

function normalizeAhead(state) {
  if (!state || state.phase === 'SETTLED' || state.turnUserId === 'you'
    || state.waitingForNextHandByUserId?.you || state.sitOutByUserId?.you) {
    return { ...EMPTY_LEGAL };
  }
  const info = computeProjectedLegalActions({ statePublic: publicStateFor(state), userId: 'you' });
  return formatLegal(info, Math.max(0, Number(state.stacks?.you ?? 0)));
}

function computePotShares(amount, winners) {
  const shares = {};
  if (!Array.isArray(winners) || winners.length === 0) return shares;
  const base = Math.floor(amount / winners.length);
  let remainder = amount - base * winners.length;
  for (const id of winners) {
    const bonus = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    shares[id] = base + bonus;
  }
  return shares;
}

export function createTable({
  emit = async () => {},
  random = Math.random,
  uuid = () => globalThis.crypto.randomUUID(),
  now = Date.now,
  prepare = prepareSeed,
  visits = new Visits({ random })
} = {}) {
  const tableId = `table-${uuid()}`;
  let handNo = 0;
  let state = null;
  let busy = false;
  let youSittingOut = false;
  let quitResult = null;

  const nowIso = () => new Date(now()).toISOString();

  async function safeEmit(event) {
    if (quitResult) return;
    await emit(event);
  }

  function makeCoreState(version, pokerState = null, seated = visits.seated) {
    const members = [];
    const seats = {};
    const seatDetailsByUserId = {};
    for (let i = 0; i < SEATS.length; i += 1) {
      const userId = SEATS[i];
      if (userId !== 'you' && seated?.[userId] == null) continue;
      const seat = i + 1;
      members.push({ userId, seat });
      seats[userId] = seat;
      if (userId === 'you') {
        seatDetailsByUserId[userId] = { isBot: false, botProfile: 'NORMAL' };
      } else {
        const guest = seated[userId];
        seatDetailsByUserId[userId] = { isBot: true, botProfile: GUESTS[guest]?.profile || 'NORMAL' };
      }
    }
    return { version, roomId: tableId, members, seats, seatDetailsByUserId, pokerState };
  }

  async function emitHandIntro(handState) {
    const seats = Array.isArray(handState.handSeats) && handState.handSeats.length > 0
      ? handState.handSeats
      : SEATS.map((userId, i) => ({ userId, seatNo: i + 1 }));
    const dealerIdx = Math.max(0, seats.findIndex((s) => s.seatNo === handState.dealerSeatNo));
    const button = seats[dealerIdx].userId;
    const order = [];
    for (let i = 1; i <= seats.length; i += 1) {
      order.push(seats[(dealerIdx + i) % seats.length].userId);
    }
    const startStacks = pickSix({ ...handState.stacks, ...handState.handStartStacksByUserId });
    if (quitResult) return;
    await safeEmit({ type: 'hand', handNo, button, order: order.slice(), stacks: { ...startStacks } });
    if (quitResult) return;

    const blindPosters = order.filter((id) => Number(handState.contributionsByUserId?.[id] ?? 0) > 0);
    const sbWho = seats.length === 2 ? button : blindPosters[0];
    const bbWho = seats.length === 2
      ? order.find((id) => id !== button)
      : blindPosters[1];
    const sbAmount = Number(handState.contributionsByUserId?.[sbWho] ?? 0);
    const bbAmount = Number(handState.contributionsByUserId?.[bbWho] ?? 0);

    const bets1 = pickSix(null, 0);
    bets1[sbWho] = sbAmount;
    const stacks1 = { ...startStacks, [sbWho]: startStacks[sbWho] - sbAmount };
    await safeEmit({ type: 'blind', who: sbWho, amount: sbAmount, bets: bets1, stacks: stacks1, pot: sbAmount });
    if (quitResult) return;

    const bets2 = { ...bets1, [bbWho]: bbAmount };
    const stacks2 = { ...stacks1, [bbWho]: stacks1[bbWho] - bbAmount };
    await safeEmit({ type: 'blind', who: bbWho, amount: bbAmount, bets: bets2, stacks: stacks2, pot: sbAmount + bbAmount });
    if (quitResult) return;

    const youCards = Array.isArray(handState.holeCardsByUserId?.you) ? handState.holeCardsByUserId.you.slice() : [];
    await safeEmit({ type: 'deal', order: order.slice(), you: youCards });
  }

  async function emitSettlement(before, after, postActionPot) {
    if (quitResult) return;
    const isFold = after.showdown?.reason === 'all_folded';
    if (!isFold) {
      const beforeLen = Array.isArray(before.community) ? before.community.length : 0;
      const community = Array.isArray(after.community) ? after.community : [];
      if (beforeLen < 3 && community.length >= 3) {
        await safeEmit({ type: 'street', street: 'FLOP', cards: community.slice(0, 3), board: community.slice(0, 3), pot: postActionPot });
        if (quitResult) return;
      }
      if (beforeLen < 4 && community.length >= 4) {
        await safeEmit({ type: 'street', street: 'TURN', cards: community.slice(3, 4), board: community.slice(0, 4), pot: postActionPot });
        if (quitResult) return;
      }
      if (beforeLen < 5 && community.length >= 5) {
        await safeEmit({ type: 'street', street: 'RIVER', cards: community.slice(4, 5), board: community.slice(0, 5), pot: postActionPot });
        if (quitResult) return;
      }

      const handsByUser = after.showdown?.handsByUserId || {};
      const hands = {};
      const best = {};
      const handSeatIds = Array.isArray(after.handSeats) ? after.handSeats.map((s) => s.userId) : [];
      for (const id of handSeatIds) {
        if (after.foldedByUserId?.[id]) continue;
        hands[id] = after.holeCardsByUserId[id].slice();
        best[id] = formatBestHand(handsByUser[id]);
      }
      await safeEmit({ type: 'showdown', hands, best });
      if (quitResult) return;
    }

    const potsAwarded = Array.isArray(after.showdown?.potsAwarded) ? after.showdown.potsAwarded : [];
    const returnPot = potsAwarded.find((p) => typeof p?.returnUserId === 'string' && p.returnUserId);
    const refundWho = returnPot ? returnPot.returnUserId : null;
    const refundAmount = returnPot ? Number(returnPot.amount ?? 0) : 0;

    if (refundWho && refundAmount > 0) {
      await safeEmit({ type: 'refund', who: refundWho, amount: refundAmount });
      if (quitResult) return;
    }

    const pots = [];
    const amounts = {};
    for (const pot of potsAwarded) {
      if (typeof pot?.returnUserId === 'string' && pot.returnUserId) continue;
      const amount = Number(pot?.amount ?? 0);
      const potWinners = Array.isArray(pot?.winners) ? pot.winners.slice() : [];
      const shares = computePotShares(amount, potWinners);
      const last = pots[pots.length - 1];
      if (last && last.winners.join() === potWinners.join()) {
        last.amount += amount;
        for (const id of potWinners) last.shares[id] += shares[id];
      } else pots.push({ amount, winners: potWinners, shares });
      for (const [id, won] of Object.entries(shares)) {
        amounts[id] = (amounts[id] || 0) + won;
      }
    }

    const winners = Array.isArray(after.showdown?.winners) ? after.showdown.winners.slice() : [];
    const finalStacks = pickSix(after.stacks);

    await safeEmit({ type: 'award', pots, winners, amounts, stacks: { ...finalStacks } });
    if (quitResult) return;
    await safeEmit({ type: 'end', handNo, stacks: { ...finalStacks } });
  }

  async function executeAction(who, action) {
    if (quitResult) return false;
    const before = state;
    const normalizedType = typeof action?.type === 'string' ? action.type.trim().toUpperCase() : '';
    const rawAmount = action?.amount;
    const numericAmount = rawAmount == null ? undefined : Number(rawAmount);
    const result = applyAction({
      pokerState: before,
      userId: who,
      action: normalizedType,
      amount: numericAmount,
      nowIso: nowIso()
    });
    if (!result.ok) return false;

    const after = result.state;
    state = after;

    const beforeStack = Number(before.stacks[who] ?? 0);
    const beforeBet = Number(before.betThisRoundByUserId[who] ?? 0);
    const toCall = Math.max(0, Number(before.toCallByUserId[who] ?? 0));
    let added = 0;
    if (result.action === 'CALL') {
      added = Math.max(0, Math.min(beforeStack, toCall));
    } else if (result.action === 'BET') {
      added = Math.trunc(numericAmount);
    } else if (result.action === 'RAISE') {
      added = Math.trunc(numericAmount) - beforeBet;
    }

    const postActionStacks = pickSix(before.stacks);
    postActionStacks[who] = beforeStack - added;
    const postActionBets = pickSix(before.betThisRoundByUserId);
    postActionBets[who] = beforeBet + added;
    const postActionPot = Number(before.potTotal ?? 0) + added;
    const allIn = added > 0 && postActionStacks[who] === 0;

    await safeEmit({
      type: 'action',
      who,
      action: result.action,
      allIn,
      amount: added,
      bets: postActionBets,
      stacks: postActionStacks,
      pot: postActionPot
    });
    if (quitResult) return false;

    if (after.phase === 'SETTLED') {
      await emitSettlement(before, after, postActionPot);
      return !quitResult;
    }

    if (after.phase !== before.phase) {
      const beforeLen = Array.isArray(before.community) ? before.community.length : 0;
      await safeEmit({
        type: 'street',
        street: after.phase,
        cards: after.community.slice(beforeLen),
        board: after.community.slice(),
        pot: postActionPot
      });
      if (quitResult) return false;
    }
    return true;
  }

  async function driveTurns() {
    while (!quitResult && state && state.phase !== 'SETTLED') {
      const actor = state.turnUserId;
      if (actor === 'you') {
        await safeEmit({ type: 'turn', who: 'you', legal: normalizeLegal(state) });
        return;
      }
      const seated = visits.seated;
      const guest = actor ? seated[actor] : null;
      const profile = guest ? GUESTS[guest]?.profile : null;
      if (!actor || !profile) {
        const prev = state;
        if (!needsBlindRunout(prev)) {
          throw new Error(`Unexpected turnUserId: ${actor}`);
        }
        const settled = runOutBlinds(prev, nowIso());
        state = settled;
        await emitSettlement(prev, settled, prev.potTotal);
        return;
      }
      await safeEmit({ type: 'turn', who: actor });
      if (quitResult) return;
      const ms = computeBotThinkMs(state, actor, random);
      await safeEmit({ type: 'think', who: actor, ms });
      if (quitResult) return;
      const legalInfo = computeSharedLegalActions({ statePublic: state, userId: actor });
      const botState = {
        ...state,
        holeCardsByUserId: { [actor]: state.holeCardsByUserId?.[actor] }
      };
      const botAction = chooseBotActionProfiled(
        enrichBotLegalActions(legalInfo),
        { userId: actor, profile, state: botState, random }
      );
      if (!botAction) throw new Error(`No legal bot decision for ${actor}`);
      await executeAction(actor, botAction);
      if (quitResult) return;
    }
  }

  return {
    async start() {
      if (quitResult || busy || state !== null) return false;
      busy = true;
      try {
        handNo = 1;
        youSittingOut = false;
        const seated = visits.start();
        await safeEmit({ type: 'seats', seated });
        if (quitResult) return false;
        const initialStacks = {};
        for (const id of activeUserIds(seated)) {
          initialStacks[id] = STARTING_STACK;
        }
        await prepare(`ws_seed_${tableId}_${handNo}_${Object.keys(initialStacks).length}`);
        if (quitResult) return false;
        const initial = buildBootstrappedPokerState({
          tableId,
          coreState: makeCoreState(handNo, null, seated),
          startingStacks: initialStacks
        });
        if (!initial) throw new Error('Table start deal failed');
        state = initial;
        await emitHandIntro(initial);
        if (quitResult) return false;
        await driveTurns();
        return !quitResult;
      } finally {
        busy = false;
      }
    },

    async act(action) {
      if (quitResult || busy || !state || state.phase === 'SETTLED' || state.turnUserId !== 'you') {
        return false;
      }
      busy = true;
      try {
        const ok = await executeAction('you', action);
        if (quitResult || !ok) return false;
        if (state.phase !== 'SETTLED') {
          await driveTurns();
        }
        return !quitResult;
      } finally {
        busy = false;
      }
    },

    async next(opts = {}) {
      if (quitResult || busy || !state || state.phase !== 'SETTLED') return false;
      busy = true;
      try {
        const sitOutArg = opts && typeof opts === 'object' ? opts.sitOut : undefined;
        const nextSitOut = sitOutArg !== undefined ? Boolean(sitOutArg) : youSittingOut;
        const sitChanged = nextSitOut !== youSittingOut;

        const { leave, join } = visits.between(pickSix(state.stacks));
        for (const item of leave) {
          if (quitResult) return false;
          const amount = Number(state.stacks?.[item.who] ?? 0);
          state = removeSeatFromState(state, item.who);
          await safeEmit({
            type: 'leave',
            who: item.who,
            guest: item.guest,
            reason: item.reason,
            amount,
            stacks: pickSix(state.stacks)
          });
          if (quitResult) return false;
        }
        for (const item of join) {
          if (quitResult) return false;
          state = clearSeatForJoin(state, item.who);
          await safeEmit({
            type: 'join',
            who: item.who,
            guest: item.guest,
            amount: STARTING_STACK,
            stacks: pickSix(state.stacks)
          });
          if (quitResult) return false;
        }

        const seated = visits.seated;
        const activeIds = activeUserIds(seated);
        const stacks = { ...state.stacks };
        for (const id of activeIds) {
          if (quitResult) return false;
          if (id === 'you' && nextSitOut) continue;
          const oldStack = Number(stacks[id] ?? 0);
          if (oldStack < MIN_STACK_FOR_HAND) {
            const added = STARTING_STACK - oldStack;
            stacks[id] = STARTING_STACK;
            state = { ...state, stacks: { ...stacks } };
            await safeEmit({ type: 'rebuy', who: id, amount: added, stacks: pickSix(stacks) });
            if (quitResult) return false;
          }
        }
        youSittingOut = nextSitOut;
        const sitOutByUserId = { ...(state.sitOutByUserId || {}) };
        if (youSittingOut) sitOutByUserId.you = true;
        else delete sitOutByUserId.you;
        state = { ...state, stacks, sitOutByUserId };

        if (sitChanged) {
          await safeEmit({ type: 'sit', who: 'you', out: youSittingOut });
          if (quitResult) return false;
        }

        handNo += 1;
        const dealCount = nextSitOut ? activeIds.length - 1 : activeIds.length;
        await prepare(`ws_seed_${tableId}_${handNo}_${dealCount}`);
        if (quitResult) return false;
        const core = makeCoreState(handNo, state, seated);
        const settledForNext = normalizeDealerBeforeNext(state, core);
        const nextHand = buildNextHandStateFromSettled({
          tableId,
          coreState: core,
          settledState: settledForNext,
          nextVersion: handNo
        });
        if (!nextHand) throw new Error('Table next hand failed');
        state = nextHand;
        await emitHandIntro(nextHand);
        if (quitResult) return false;
        await driveTurns();
        return !quitResult;
      } finally {
        busy = false;
      }
    },

    quit() {
      if (quitResult) return { ...quitResult };
      const stack = Math.max(0, Number(state ? state.stacks?.you ?? 0 : STARTING_STACK)); // nothing is lost before the first hand
      quitResult = { stack };
      return { ...quitResult };
    },

    legal() {
      if (quitResult) return { ...EMPTY_LEGAL };
      return normalizeLegal(state);
    },

    ahead() {
      if (quitResult) return { ...EMPTY_LEGAL };
      return normalizeAhead(state);
    }
  };
}
