import { buildBootstrappedPokerState, buildNextHandStateFromSettled } from '../../../ws-server/poker/engine/poker-engine.mjs';
import { applyAction, needsBlindRunout, runOutBlinds } from '../../../ws-server/poker/shared/poker-action-reducer.mjs';
import { computeSharedLegalActions, toCardCodes } from '../../../ws-server/poker/shared/poker-primitives.mjs';
import { chooseBotActionProfiled, enrichBotLegalActions, clampRandom } from '../../../ws-server/poker/shared/poker-bot-strategy.mjs';
import { prepareSeed } from '../../../poker/offline/browser-crypto.mjs';

const STARTING_STACK = 500;
const MIN_STACK_FOR_HAND = 2;

function formatBestHand(hand) {
  if (!hand) return { name: 'HIGH_CARD', cards: [] };
  const isRoyal = hand.name === 'STRAIGHT_FLUSH' && hand.ranks?.[0] === 14;
  return {
    name: isRoyal ? 'ROYAL_FLUSH' : hand.name,
    cards: toCardCodes(hand.best5)
  };
}

function computeBotThinkMs(state, random) {
  const roll = clampRandom(random);
  let ms = 900 + Math.floor(roll * 650);
  if (state.phase === 'TURN') ms += 140;
  else if (state.phase === 'RIVER') ms += 280;
  const toCall = Math.max(0, Number(state.toCallByUserId?.bot ?? 0));
  const stack = Math.max(0, Number(state.stacks?.bot ?? 0));
  const pot = Math.max(1, Number(state.potTotal ?? 1));
  if (toCall > 0) {
    const ratio = Math.min(1, toCall / Math.max(1, Math.min(pot, stack)));
    ms += 240 + Math.round(ratio * 520);
  }
  if (stack <= Number(state.bigBlind ?? 2) * 5 || (toCall > 0 && toCall >= stack)) {
    ms += 180;
  }
  return Math.max(900, Math.min(2600, Math.round(ms)));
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

export function createDuel({
  emit = async () => {},
  random = Math.random,
  uuid = () => globalThis.crypto.randomUUID(),
  now = Date.now,
  prepare = prepareSeed
} = {}) {
  const tableId = `duel-${uuid()}`;
  let handNo = 0;
  let state = null;
  let busy = false;

  const nowIso = () => new Date(now()).toISOString();

  function makeCoreState(version, pokerState = null) {
    return {
      version,
      roomId: tableId,
      members: [
        { userId: 'you', seat: 1 },
        { userId: 'bot', seat: 2 }
      ],
      seats: { you: 1, bot: 2 },
      seatDetailsByUserId: {
        you: { isBot: false, botProfile: 'NORMAL' },
        bot: { isBot: true, botProfile: 'NORMAL' }
      },
      pokerState
    };
  }

  async function emitHandIntro(handState) {
    const button = handState.dealerSeatNo === 1 ? 'you' : 'bot';
    const startStacks = {
      you: Number(handState.handStartStacksByUserId.you),
      bot: Number(handState.handStartStacksByUserId.bot)
    };
    await emit({ type: 'hand', handNo, button, stacks: { ...startStacks } });

    const sbWho = button;
    const bbWho = sbWho === 'you' ? 'bot' : 'you';
    const sbAmount = Number(handState.contributionsByUserId[sbWho] ?? 0);
    const bbAmount = Number(handState.contributionsByUserId[bbWho] ?? 0);

    const bets1 = { you: 0, bot: 0, [sbWho]: sbAmount };
    const stacks1 = { ...startStacks, [sbWho]: startStacks[sbWho] - sbAmount };
    await emit({ type: 'blind', who: sbWho, amount: sbAmount, bets: bets1, stacks: stacks1, pot: sbAmount });

    const bets2 = { ...bets1, [bbWho]: bbAmount };
    const stacks2 = { ...stacks1, [bbWho]: stacks1[bbWho] - bbAmount };
    await emit({ type: 'blind', who: bbWho, amount: bbAmount, bets: bets2, stacks: stacks2, pot: sbAmount + bbAmount });

    await emit({ type: 'deal', you: handState.holeCardsByUserId.you.slice() });
  }

  async function emitSettlement(before, after, postActionPot, postActionStacks) {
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

      const hands = after.showdown?.handsByUserId || {};
      await emit({
        type: 'showdown',
        you: after.holeCardsByUserId.you.slice(),
        bot: after.holeCardsByUserId.bot.slice(),
        best: {
          you: formatBestHand(hands.you),
          bot: formatBestHand(hands.bot)
        }
      });
    }

    let refundWho = null;
    let refundAmount = 0;
    if (isFold) {
      const contribYou = Number(after.contributionsByUserId?.you ?? 0);
      const contribBot = Number(after.contributionsByUserId?.bot ?? 0);
      if (contribYou !== contribBot) {
        refundWho = contribYou > contribBot ? 'you' : 'bot';
        refundAmount = Math.abs(contribYou - contribBot);
      }
    } else {
      const returnPot = (after.showdown?.potsAwarded || []).find((p) => typeof p?.returnUserId === 'string' && p.returnUserId);
      if (returnPot) {
        refundWho = returnPot.returnUserId;
        refundAmount = Number(returnPot.amount ?? 0);
      }
    }

    if (refundWho && refundAmount > 0) {
      await emit({ type: 'refund', who: refundWho, amount: refundAmount });
    }

    const winners = Array.isArray(after.showdown?.winners) ? after.showdown.winners.slice() : [];
    const finalStacks = { you: Number(after.stacks.you ?? 0), bot: Number(after.stacks.bot ?? 0) };
    const amounts = {};
    for (const w of winners) {
      const base = Number(postActionStacks[w] ?? 0) + (w === refundWho ? refundAmount : 0);
      amounts[w] = finalStacks[w] - base;
    }

    await emit({ type: 'award', winners, amounts, stacks: { ...finalStacks } });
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

    const postActionStacks = {
      you: Number(before.stacks.you ?? 0) - (who === 'you' ? added : 0),
      bot: Number(before.stacks.bot ?? 0) - (who === 'bot' ? added : 0)
    };
    const postActionBets = {
      you: Number(before.betThisRoundByUserId.you ?? 0) + (who === 'you' ? added : 0),
      bot: Number(before.betThisRoundByUserId.bot ?? 0) + (who === 'bot' ? added : 0)
    };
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
      await emitSettlement(before, after, postActionPot, postActionStacks);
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
      if (state.turnUserId === 'you') {
        await emit({ type: 'turn', who: 'you', legal: normalizeLegal(state) });
        return;
      }
      if (state.turnUserId !== 'bot') {
        const prev = state;
        const settled = needsBlindRunout(prev) ? runOutBlinds(prev, nowIso()) : prev;
        state = settled;
        await emitSettlement(prev, settled, prev.potTotal, { you: prev.stacks.you, bot: prev.stacks.bot });
        return;
      }
      await emit({ type: 'turn', who: 'bot' });
      const ms = computeBotThinkMs(state, random);
      await emit({ type: 'think', who: 'bot', ms });
      const legalInfo = computeSharedLegalActions({ statePublic: state, userId: 'bot' });
      const botAction = chooseBotActionProfiled(
        enrichBotLegalActions(legalInfo),
        { userId: 'bot', profile: 'NORMAL', state, random }
      );
      if (!botAction) throw new Error('No legal bot decision');
      await executeAction('bot', botAction);
    }
  }

  return {
    async start() {
      if (busy || state !== null) return false;
      busy = true;
      try {
        handNo = 1;
        await prepare(`ws_seed_${tableId}_${handNo}_2`);
        const initial = buildBootstrappedPokerState({
          tableId,
          coreState: makeCoreState(handNo),
          startingStacks: { you: STARTING_STACK, bot: STARTING_STACK }
        });
        if (!initial) throw new Error('Duel start deal failed');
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
        const stacks = { ...state.stacks };
        for (const id of ['you', 'bot']) {
          const oldStack = Number(stacks[id] ?? 0);
          if (oldStack < MIN_STACK_FOR_HAND) {
            const added = STARTING_STACK - oldStack;
            stacks[id] = STARTING_STACK;
            await emit({ type: 'rebuy', who: id, amount: added, stacks: { you: stacks.you, bot: stacks.bot } });
          }
        }
        state = { ...state, stacks };
        handNo += 1;
        await prepare(`ws_seed_${tableId}_${handNo}_2`);
        const nextHand = buildNextHandStateFromSettled({
          tableId,
          coreState: makeCoreState(handNo, state),
          settledState: state,
          nextVersion: handNo
        });
        if (!nextHand) throw new Error('Duel next hand failed');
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
