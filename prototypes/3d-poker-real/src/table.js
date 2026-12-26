import { buildBootstrappedPokerState, buildNextHandStateFromSettled } from '../../../ws-server/poker/engine/poker-engine.mjs';
import { applyAction, needsBlindRunout, runOutBlinds } from '../../../ws-server/poker/shared/poker-action-reducer.mjs';
import { computeSharedLegalActions, toCardCodes } from '../../../ws-server/poker/shared/poker-primitives.mjs';
import { chooseBotActionProfiled, enrichBotLegalActions, clampRandom } from '../../../ws-server/poker/shared/poker-bot-strategy.mjs';
import { prepareSeed } from '../../../poker/offline/browser-crypto.mjs';

const SEATS = ['you', 'p1', 'p2', 'p3', 'p4', 'p5'];
const BOT_PROFILES = {
  p1: 'TIGHT',
  p2: 'LOOSE',
  p3: 'NORMAL',
  p4: 'TIGHT',
  p5: 'LOOSE'
};
const STARTING_STACK = 500;
const MIN_STACK_FOR_HAND = 2;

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

function normalizeLegal(state) {
  if (!state || state.phase === 'SETTLED' || state.turnUserId !== 'you') {
    return { canFold: false, canCheck: false, call: 0, minRaise: null, maxRaise: null, raiseKind: null, allIn: null };
  }
  const info = computeSharedLegalActions({ statePublic: state, userId: 'you' });
  const actions = Array.isArray(info.actions) ? info.actions : [];
  const stack = Math.max(0, Number(state.stacks?.you ?? 0));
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
  prepare = prepareSeed
} = {}) {
  const tableId = `table-${uuid()}`;
  let handNo = 0;
  let state = null;
  let busy = false;

  const nowIso = () => new Date(now()).toISOString();

  function makeCoreState(version, pokerState = null) {
    const members = SEATS.map((userId, index) => ({ userId, seat: index + 1 }));
    const seats = {};
    const seatDetailsByUserId = {};
    for (const { userId, seat } of members) {
      seats[userId] = seat;
      seatDetailsByUserId[userId] = userId === 'you'
        ? { isBot: false, botProfile: 'NORMAL' }
        : { isBot: true, botProfile: BOT_PROFILES[userId] };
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
    const startStacks = pickSix(handState.handStartStacksByUserId);
    await emit({ type: 'hand', handNo, button, order: order.slice(), stacks: { ...startStacks } });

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
    await emit({ type: 'blind', who: sbWho, amount: sbAmount, bets: bets1, stacks: stacks1, pot: sbAmount });

    const bets2 = { ...bets1, [bbWho]: bbAmount };
    const stacks2 = { ...stacks1, [bbWho]: stacks1[bbWho] - bbAmount };
    await emit({ type: 'blind', who: bbWho, amount: bbAmount, bets: bets2, stacks: stacks2, pot: sbAmount + bbAmount });

    await emit({ type: 'deal', order: order.slice(), you: handState.holeCardsByUserId.you.slice() });
  }

  async function emitSettlement(before, after, postActionPot) {
    const isFold = after.showdown?.reason === 'all_folded';
    if (!isFold) {
      const beforeLen = Array.isArray(before.community) ? before.community.length : 0;
      const community = Array.isArray(after.community) ? after.community : [];
      if (beforeLen < 3 && community.length >= 3) {
        await emit({ type: 'street', street: 'FLOP', cards: community.slice(0, 3), board: community.slice(0, 3), pot: postActionPot });
      }
      if (beforeLen < 4 && community.length >= 4) {
        await emit({ type: 'street', street: 'TURN', cards: community.slice(3, 4), board: community.slice(0, 4), pot: postActionPot });
      }
      if (beforeLen < 5 && community.length >= 5) {
        await emit({ type: 'street', street: 'RIVER', cards: community.slice(4, 5), board: community.slice(0, 5), pot: postActionPot });
      }

      const handsByUser = after.showdown?.handsByUserId || {};
      const hands = {};
      const best = {};
      for (const id of SEATS) {
        if (after.foldedByUserId?.[id]) continue;
        hands[id] = after.holeCardsByUserId[id].slice();
        best[id] = formatBestHand(handsByUser[id]);
      }
      await emit({ type: 'showdown', hands, best });
    }

    const potsAwarded = Array.isArray(after.showdown?.potsAwarded) ? after.showdown.potsAwarded : [];
    const returnPot = potsAwarded.find((p) => typeof p?.returnUserId === 'string' && p.returnUserId);
    const refundWho = returnPot ? returnPot.returnUserId : null;
    const refundAmount = returnPot ? Number(returnPot.amount ?? 0) : 0;

    if (refundWho && refundAmount > 0) {
      await emit({ type: 'refund', who: refundWho, amount: refundAmount });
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

    await emit({ type: 'award', pots, winners, amounts, stacks: { ...finalStacks } });
    await emit({ type: 'end', handNo, stacks: { ...finalStacks } });
  }

  async function executeAction(who, action) {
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

    await emit({
      type: 'action',
      who,
      action: result.action,
      allIn,
      amount: added,
      bets: postActionBets,
      stacks: postActionStacks,
      pot: postActionPot
    });

    if (after.phase === 'SETTLED') {
      await emitSettlement(before, after, postActionPot);
      return true;
    }

    if (after.phase !== before.phase) {
      const beforeLen = Array.isArray(before.community) ? before.community.length : 0;
      await emit({
        type: 'street',
        street: after.phase,
        cards: after.community.slice(beforeLen),
        board: after.community.slice(),
        pot: postActionPot
      });
    }
    return true;
  }

  async function driveTurns() {
    while (state && state.phase !== 'SETTLED') {
      const actor = state.turnUserId;
      if (actor === 'you') {
        await emit({ type: 'turn', who: 'you', legal: normalizeLegal(state) });
        return;
      }
      if (!actor || !BOT_PROFILES[actor]) {
        const prev = state;
        if (!needsBlindRunout(prev)) {
          throw new Error(`Unexpected turnUserId: ${actor}`);
        }
        const settled = runOutBlinds(prev, nowIso());
        state = settled;
        await emitSettlement(prev, settled, prev.potTotal);
        return;
      }
      await emit({ type: 'turn', who: actor });
      const ms = computeBotThinkMs(state, actor, random);
      await emit({ type: 'think', who: actor, ms });
      const legalInfo = computeSharedLegalActions({ statePublic: state, userId: actor });
      const botState = {
        ...state,
        holeCardsByUserId: { [actor]: state.holeCardsByUserId?.[actor] }
      };
      const botAction = chooseBotActionProfiled(
        enrichBotLegalActions(legalInfo),
        { userId: actor, profile: BOT_PROFILES[actor], state: botState, random }
      );
      if (!botAction) throw new Error(`No legal bot decision for ${actor}`);
      await executeAction(actor, botAction);
    }
  }

  return {
    async start() {
      if (busy || state !== null) return false;
      busy = true;
      try {
        handNo = 1;
        await prepare(`ws_seed_${tableId}_${handNo}_${SEATS.length}`);
        const initial = buildBootstrappedPokerState({
          tableId,
          coreState: makeCoreState(handNo),
          startingStacks: pickSix(null, STARTING_STACK)
        });
        if (!initial) throw new Error('Table start deal failed');
        state = initial;
        await emitHandIntro(initial);
        await driveTurns();
        return true;
      } finally {
        busy = false;
      }
    },

    async act(action) {
      if (busy || !state || state.phase === 'SETTLED' || state.turnUserId !== 'you') {
        return false;
      }
      busy = true;
      try {
        const ok = await executeAction('you', action);
        if (!ok) return false;
        if (state.phase !== 'SETTLED') {
          await driveTurns();
        }
        return true;
      } finally {
        busy = false;
      }
    },

    async next() {
      if (busy || !state || state.phase !== 'SETTLED') return false;
      busy = true;
      try {
        const stacks = pickSix(state.stacks);
        for (const id of SEATS) {
          const oldStack = Number(stacks[id] ?? 0);
          if (oldStack < MIN_STACK_FOR_HAND) {
            const added = STARTING_STACK - oldStack;
            stacks[id] = STARTING_STACK;
            await emit({ type: 'rebuy', who: id, amount: added, stacks: { ...stacks } });
          }
        }
        state = { ...state, stacks };
        handNo += 1;
        await prepare(`ws_seed_${tableId}_${handNo}_${SEATS.length}`);
        const nextHand = buildNextHandStateFromSettled({
          tableId,
          coreState: makeCoreState(handNo, state),
          settledState: state,
          nextVersion: handNo
        });
        if (!nextHand) throw new Error('Table next hand failed');
        state = nextHand;
        await emitHandIntro(nextHand);
        await driveTurns();
        return true;
      } finally {
        busy = false;
      }
    },

    legal() {
      return normalizeLegal(state);
    }
  };
}
