// Deterministic 5-player Texas Hold'em simulator, 7-card evaluator, and timeline builder.

export const SUITS = ['S', 'H', 'D', 'C'];
export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
export const RANK_LABELS = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
  10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A'
};

export const HAND_CATEGORY_PL = [
  'Wysoka karta',
  'Para',
  'Dwie pary',
  'Trójka',
  'Strit',
  'Kolor',
  'Ful',
  'Kareta',
  'Poker',
  'Poker królewski'
];

export const PLAYER_COUNT = 5;
export const STARTING_STACK = 1200;
export const SMALL_BLIND = 10;
export const BIG_BLIND = 20;

export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createDeck() {
  const deck = [];
  for (let s = 0; s < 4; s += 1) {
    for (let r = 0; r < 13; r += 1) {
      deck.push({
        id: s * 13 + r,
        suit: SUITS[s],
        suitIdx: s,
        rank: RANKS[r],
        label: RANK_LABELS[RANKS[r]]
      });
    }
  }
  return deck;
}

export function shuffleDeck(rng) {
  const deck = createDeck();
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

function encodeScore(cat, tiebreakers) {
  let score = cat;
  for (let i = 0; i < 5; i += 1) {
    score = score * 15 + (tiebreakers[i] || 0);
  }
  return score;
}

export function evaluate5Cards(cards5) {
  const ranks = [cards5[0].rank, cards5[1].rank, cards5[2].rank, cards5[3].rank, cards5[4].rank];
  ranks.sort((a, b) => b - a);

  const isFlush =
    cards5[0].suitIdx === cards5[1].suitIdx &&
    cards5[1].suitIdx === cards5[2].suitIdx &&
    cards5[2].suitIdx === cards5[3].suitIdx &&
    cards5[3].suitIdx === cards5[4].suitIdx;

  const counts = new Map();
  for (let i = 0; i < 5; i += 1) {
    counts.set(ranks[i], (counts.get(ranks[i]) || 0) + 1);
  }

  const groups = Array.from(counts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });

  let isStraight = false;
  let straightHigh = 0;
  if (groups.length === 5) {
    if (ranks[0] - ranks[4] === 4) {
      isStraight = true;
      straightHigh = ranks[0];
    } else if (ranks[0] === 14 && ranks[1] === 5 && ranks[2] === 4 && ranks[3] === 3 && ranks[4] === 2) {
      isStraight = true;
      straightHigh = 5;
    }
  }

  if (isFlush && isStraight) {
    const cat = straightHigh === 14 ? 9 : 8;
    return {
      cat,
      score: encodeScore(cat, [straightHigh]),
      namePl: HAND_CATEGORY_PL[cat]
    };
  }
  if (groups[0][1] === 4) {
    return {
      cat: 7,
      score: encodeScore(7, [groups[0][0], groups[1][0]]),
      namePl: HAND_CATEGORY_PL[7]
    };
  }
  if (groups[0][1] === 3 && groups[1][1] === 2) {
    return {
      cat: 6,
      score: encodeScore(6, [groups[0][0], groups[1][0]]),
      namePl: HAND_CATEGORY_PL[6]
    };
  }
  if (isFlush) {
    return {
      cat: 5,
      score: encodeScore(5, ranks),
      namePl: HAND_CATEGORY_PL[5]
    };
  }
  if (isStraight) {
    return {
      cat: 4,
      score: encodeScore(4, [straightHigh]),
      namePl: HAND_CATEGORY_PL[4]
    };
  }
  if (groups[0][1] === 3) {
    return {
      cat: 3,
      score: encodeScore(3, [groups[0][0], groups[1][0], groups[2][0]]),
      namePl: HAND_CATEGORY_PL[3]
    };
  }
  if (groups[0][1] === 2 && groups[1][1] === 2) {
    return {
      cat: 2,
      score: encodeScore(2, [groups[0][0], groups[1][0], groups[2][0]]),
      namePl: HAND_CATEGORY_PL[2]
    };
  }
  if (groups[0][1] === 2) {
    return {
      cat: 1,
      score: encodeScore(1, [groups[0][0], groups[1][0], groups[2][0], groups[3][0]]),
      namePl: HAND_CATEGORY_PL[1]
    };
  }
  return {
    cat: 0,
    score: encodeScore(0, ranks),
    namePl: HAND_CATEGORY_PL[0]
  };
}

export function evaluate7Cards(cards) {
  let best = null;
  const n = cards.length;
  for (let a = 0; a < n - 4; a += 1) {
    for (let b = a + 1; b < n - 3; b += 1) {
      for (let c = b + 1; c < n - 2; c += 1) {
        for (let d = c + 1; d < n - 1; d += 1) {
          for (let e = d + 1; e < n; e += 1) {
            const combo = [cards[a], cards[b], cards[c], cards[d], cards[e]];
            const res = evaluate5Cards(combo);
            if (!best || res.score > best.score) {
              best = { ...res, best5: combo };
            }
          }
        }
      }
    }
  }
  return best;
}

function holeStrength(c1, c2) {
  const hi = Math.max(c1.rank, c2.rank);
  const lo = Math.min(c1.rank, c2.rank);
  const suited = c1.suitIdx === c2.suitIdx ? 0.08 : 0;
  const pair = c1.rank === c2.rank ? 0.25 + hi * 0.02 : 0;
  const gap = Math.abs(hi - lo) <= 2 ? 0.06 : 0;
  return Math.min(1, (hi + lo * 0.5) / 22 + suited + pair + gap);
}

function distributePots(contributed, folded, scores, buttonSeat) {
  const n = contributed.length;
  const payouts = new Array(n).fill(0);
  const levels = Array.from(new Set(contributed.filter((v) => v > 0))).sort((a, b) => a - b);
  let prevLevel = 0;
  const primaryWinners = new Set();

  for (let li = 0; li < levels.length; li += 1) {
    const level = levels[li];
    const slice = level - prevLevel;
    let slicePot = 0;
    const eligible = [];
    for (let i = 0; i < n; i += 1) {
      if (contributed[i] >= level) {
        slicePot += slice;
        if (!folded[i]) {
          eligible.push(i);
        }
      }
    }
    if (eligible.length === 0) {
      for (let i = 0; i < n; i += 1) {
        if (contributed[i] >= level) eligible.push(i);
      }
    }

    let bestScore = -1;
    for (let idx = 0; idx < eligible.length; idx += 1) {
      const seat = eligible[idx];
      if (scores[seat] > bestScore) bestScore = scores[seat];
    }

    const winners = eligible.filter((s) => scores[s] === bestScore);
    if (li === 0) {
      for (let w = 0; w < winners.length; w += 1) primaryWinners.add(winners[w]);
    }

    const share = Math.floor(slicePot / winners.length);
    let rem = slicePot - share * winners.length;
    for (let w = 0; w < winners.length; w += 1) {
      payouts[winners[w]] += share;
    }
    if (rem > 0) {
      for (let offset = 1; offset <= n && rem > 0; offset += 1) {
        const s = (buttonSeat + offset) % n;
        if (winners.includes(s)) {
          payouts[s] += 1;
          rem -= 1;
        }
      }
    }
    prevLevel = level;
  }

  return { payouts, primaryWinners: Array.from(primaryWinners) };
}

export function simulateHand(inputStacks, buttonSeat, seed, options = {}) {
  const rng = createRng(seed);
  const stacks = inputStacks.map((v) => Math.max(0, Math.round(v)));
  const startTotal = stacks.reduce((a, b) => a + b, 0);
  const deck = shuffleDeck(rng);

  // Verify card uniqueness invariant at source
  const seen = new Set();
  for (let i = 0; i < deck.length; i += 1) {
    if (seen.has(deck[i].id)) throw new Error('Duplicate card in deck');
    seen.add(deck[i].id);
  }

  const holeCards = [];
  let deckPos = 0;
  for (let p = 0; p < PLAYER_COUNT; p += 1) {
    holeCards.push([deck[deckPos], deck[deckPos + 1]]);
    deckPos += 2;
  }
  const board = deck.slice(deckPos, deckPos + 5);

  const contributed = new Array(PLAYER_COUNT).fill(0);
  const streetBet = new Array(PLAYER_COUNT).fill(0);
  const folded = new Array(PLAYER_COUNT).fill(false);
  const allIn = new Array(PLAYER_COUNT).fill(false);

  const events = [];
  let t = 0;

  function snapshotChips(potAmount) {
    return {
      stacks: stacks.slice(),
      streetBet: streetBet.slice(),
      pot: potAmount
    };
  }

  let pot = 0;

  function assertConservation(tag) {
    const sumStacks = stacks.reduce((a, b) => a + b, 0);
    const sumStreet = streetBet.reduce((a, b) => a + b, 0);
    if (sumStacks + sumStreet + pot !== startTotal) {
      throw new Error(`Chip conservation violated at ${tag}: ${sumStacks}+${sumStreet}+${pot} != ${startTotal}`);
    }
  }

  // Shuffle phase
  events.push({
    type: 'shuffle',
    start: t,
    end: t + 0.9,
    ...snapshotChips(pot)
  });
  t += 0.9;

  // Blinds
  const sbSeat = (buttonSeat + 1) % PLAYER_COUNT;
  const bbSeat = (buttonSeat + 2) % PLAYER_COUNT;

  function postBlind(seat, amount, label) {
    const paid = Math.min(stacks[seat], amount);
    stacks[seat] -= paid;
    streetBet[seat] += paid;
    contributed[seat] += paid;
    if (stacks[seat] === 0) allIn[seat] = true;
    events.push({
      type: 'blind',
      seat,
      amount: paid,
      label,
      start: t,
      end: t + 0.45,
      ...snapshotChips(pot)
    });
    t += 0.45;
    assertConservation(label);
  }

  postBlind(sbSeat, SMALL_BLIND, 'Mały blind');
  postBlind(bbSeat, BIG_BLIND, 'Duży blind');

  // Deal 2 hole cards clockwise starting at SB
  for (let round = 0; round < 2; round += 1) {
    for (let offset = 1; offset <= PLAYER_COUNT; offset += 1) {
      const seat = (buttonSeat + offset) % PLAYER_COUNT;
      events.push({
        type: 'dealHole',
        seat,
        cardIndex: round,
        card: holeCards[seat][round],
        start: t,
        end: t + 0.40,
        ...snapshotChips(pot)
      });
      t += 0.36;
    }
  }
  t += 0.25;

  // Players peek at cards (0.45s slide in, 0.50s bend up, 1.90s hold, 0.25s release)
  events.push({
    type: 'peek',
    start: t,
    end: t + 3.1,
    ...snapshotChips(pot)
  });
  t += 3.1;

  function activeSeatsCount() {
    let c = 0;
    for (let i = 0; i < PLAYER_COUNT; i += 1) if (!folded[i]) c += 1;
    return c;
  }

  function runBettingRound(streetName, firstToAct, initialHighBet) {
    if (activeSeatsCount() <= 1) return;
    let canActCount = 0;
    for (let i = 0; i < PLAYER_COUNT; i += 1) {
      if (!folded[i] && !allIn[i]) canActCount += 1;
    }
    if (canActCount <= 1) return;

    let highBet = initialHighBet;
    let minRaise = BIG_BLIND;
    let raisesThisStreet = 0;
    const acted = new Array(PLAYER_COUNT).fill(false);

    let cursor = firstToAct;
    let safety = 0;
    while (safety < 30) {
      safety += 1;
      // Check if round is finished
      let pending = false;
      for (let i = 0; i < PLAYER_COUNT; i += 1) {
        if (!folded[i] && !allIn[i]) {
          if (!acted[i] || streetBet[i] < highBet) {
            pending = true;
            break;
          }
        }
      }
      if (!pending || activeSeatsCount() <= 1) break;

      if (!folded[cursor] && !allIn[cursor]) {
        const toCall = Math.max(0, highBet - streetBet[cursor]);
        const strength = streetName === 'preflop'
          ? holeStrength(holeCards[cursor][0], holeCards[cursor][1])
          : Math.min(1, evaluate7Cards([...holeCards[cursor], ...board.slice(0, streetName === 'flop' ? 3 : streetName === 'turn' ? 4 : 5)]).cat / 6 + 0.25);

        const roll = rng();
        const preferShowdown = options.preferShowdown && activeSeatsCount() <= 3;

        let action = 'check';
        let label = 'Check';
        let addAmount = 0;

        if (toCall === 0) {
          if (raisesThisStreet < 2 && (strength > 0.56 || roll > 0.68) && stacks[cursor] >= BIG_BLIND) {
            const betSize = Math.min(stacks[cursor], BIG_BLIND * (roll > 0.85 ? 2 : 1));
            addAmount = betSize;
            action = betSize === stacks[cursor] ? 'allin' : 'bet';
            label = action === 'allin' ? 'All in' : `Bet ${betSize}`;
            highBet = streetBet[cursor] + betSize;
            minRaise = Math.max(BIG_BLIND, betSize);
            raisesThisStreet += 1;
            for (let k = 0; k < PLAYER_COUNT; k += 1) acted[k] = false;
          } else {
            action = 'check';
            label = 'Check';
          }
        } else {
          const isHand0Hero = options.preferShowdown && cursor === 0;
          const canFold = !isHand0Hero && (!preferShowdown || activeSeatsCount() > 3) && toCall > 0 && strength < 0.45 && roll < 0.52;
          if (canFold) {
            action = 'fold';
            label = 'Fold';
            folded[cursor] = true;
          } else if (raisesThisStreet < 2 && strength > 0.72 && roll > 0.62 && stacks[cursor] > toCall + minRaise) {
            const raiseAmt = Math.min(stacks[cursor], toCall + minRaise * (roll > 0.88 ? 2 : 1));
            addAmount = raiseAmt;
            const newTotal = streetBet[cursor] + raiseAmt;
            action = raiseAmt === stacks[cursor] ? 'allin' : 'raise';
            label = action === 'allin' ? 'All in' : `Raise ${newTotal}`;
            if (newTotal > highBet) {
              minRaise = Math.max(minRaise, newTotal - highBet);
              highBet = newTotal;
              for (let k = 0; k < PLAYER_COUNT; k += 1) acted[k] = false;
            }
            raisesThisStreet += 1;
          } else {
            const paid = Math.min(stacks[cursor], toCall);
            addAmount = paid;
            action = paid === stacks[cursor] ? 'allin' : 'call';
            label = action === 'allin' ? 'All in' : `Call ${paid}`;
          }
        }

        if (addAmount > 0) {
          stacks[cursor] -= addAmount;
          streetBet[cursor] += addAmount;
          contributed[cursor] += addAmount;
          if (stacks[cursor] === 0) allIn[cursor] = true;
        }
        acted[cursor] = true;

        const dur = action === 'check' ? 0.75 : 1.05;
        events.push({
          type: 'action',
          street: streetName,
          seat: cursor,
          action,
          amount: addAmount,
          label,
          start: t,
          end: t + dur,
          ...snapshotChips(pot)
        });
        t += dur;
        assertConservation(`${streetName}-${cursor}`);
      }
      cursor = (cursor + 1) % PLAYER_COUNT;
    }

    // Gather street bets to pot
    const roundTotal = streetBet.reduce((a, b) => a + b, 0);
    if (roundTotal > 0) {
      const prevBets = streetBet.slice();
      pot += roundTotal;
      for (let i = 0; i < PLAYER_COUNT; i += 1) streetBet[i] = 0;
      events.push({
        type: 'gatherPot',
        street: streetName,
        fromBets: prevBets,
        added: roundTotal,
        start: t,
        end: t + 0.85,
        ...snapshotChips(pot)
      });
      t += 0.85;
      assertConservation(`gather-${streetName}`);
    }
  }

  // Preflop betting
  runBettingRound('preflop', (buttonSeat + 3) % PLAYER_COUNT, BIG_BLIND);

  // Flop
  let revealedBoard = 0;
  if (activeSeatsCount() > 1) {
    revealedBoard = 3;
    events.push({
      type: 'dealBoard',
      street: 'flop',
      fromIdx: 0,
      toIdx: 3,
      cards: board.slice(0, 3),
      start: t,
      end: t + 1.5,
      ...snapshotChips(pot)
    });
    t += 1.5;
    runBettingRound('flop', (buttonSeat + 1) % PLAYER_COUNT, 0);
  }

  // Turn
  if (activeSeatsCount() > 1) {
    revealedBoard = 4;
    events.push({
      type: 'dealBoard',
      street: 'turn',
      fromIdx: 3,
      toIdx: 4,
      cards: [board[3]],
      start: t,
      end: t + 0.95,
      ...snapshotChips(pot)
    });
    t += 0.95;
    runBettingRound('turn', (buttonSeat + 1) % PLAYER_COUNT, 0);
  }

  // River
  if (activeSeatsCount() > 1) {
    revealedBoard = 5;
    events.push({
      type: 'dealBoard',
      street: 'river',
      fromIdx: 4,
      toIdx: 5,
      cards: [board[4]],
      start: t,
      end: t + 0.95,
      ...snapshotChips(pot)
    });
    t += 0.95;
    runBettingRound('river', (buttonSeat + 1) % PLAYER_COUNT, 0);
  }

  // Evaluate hands & showdown
  const scores = new Array(PLAYER_COUNT).fill(-1);
  const evals = new Array(PLAYER_COUNT).fill(null);
  const isShowdown = activeSeatsCount() > 1;

  if (isShowdown) {
    for (let i = 0; i < PLAYER_COUNT; i += 1) {
      if (!folded[i]) {
        const res = evaluate7Cards([...holeCards[i], ...board]);
        scores[i] = res.score;
        evals[i] = res;
      }
    }
  } else {
    for (let i = 0; i < PLAYER_COUNT; i += 1) {
      if (!folded[i]) scores[i] = 1;
    }
  }

  const { payouts, primaryWinners } = distributePots(contributed, folded, scores, buttonSeat);
  const wonPot = pot;

  if (isShowdown) {
    const winSeat = primaryWinners[0];
    const winName = evals[winSeat] ? evals[winSeat].namePl : '';
    events.push({
      type: 'showdown',
      winners: primaryWinners,
      winName,
      folded: folded.slice(),
      evals: evals.map((e) => (e ? e.namePl : null)),
      start: t,
      end: t + 1.8,
      ...snapshotChips(pot)
    });
    t += 1.8;
  }

  // Award pot
  pot = 0;
  for (let i = 0; i < PLAYER_COUNT; i += 1) {
    stacks[i] += payouts[i];
  }
  assertConservation('award');

  events.push({
    type: 'awardPot',
    winners: primaryWinners,
    payouts: payouts.slice(),
    awardedAmount: wonPot,
    winName: isShowdown && evals[primaryWinners[0]] ? evals[primaryWinners[0]].namePl : 'Pas rywali',
    start: t,
    end: t + 2.4,
    ...snapshotChips(pot)
  });
  t += 2.4;

  // Collect cards back to deck
  events.push({
    type: 'collect',
    start: t,
    end: t + 1.3,
    ...snapshotChips(pot)
  });
  t += 1.3;

  return {
    seed,
    buttonSeat,
    startStacks: inputStacks.slice(),
    endStacks: stacks.slice(),
    startTotal,
    endTotal: stacks.reduce((a, b) => a + b, 0),
    holeCards,
    board,
    revealedBoard,
    folded,
    evals,
    payouts,
    primaryWinners,
    isShowdown,
    events,
    duration: t
  };
}

export class PokerTimeline {
  constructor(baseSeed = 4207) {
    this.baseSeed = baseSeed;
    this.hands = [];
    this.cumulativeEnd = [];
    this.ensureHandsUntil(120);
  }

  ensureHandIndex(idx) {
    while (this.hands.length <= idx) {
      const i = this.hands.length;
      let prevStacks;
      if (i === 0) {
        prevStacks = new Array(PLAYER_COUNT).fill(STARTING_STACK);
      } else {
        prevStacks = this.hands[i - 1].endStacks.slice();
        // Top up any busted player between hands cleanly
        for (let p = 0; p < PLAYER_COUNT; p += 1) {
          if (prevStacks[p] < BIG_BLIND * 3) {
            prevStacks[p] = STARTING_STACK;
          }
        }
      }
      const buttonSeat = i % PLAYER_COUNT;
      // Use deterministic hand seed that produces a full showdown on hand 0
      const seed = i === 0 ? this.baseSeed : (this.baseSeed + i * 7919) >>> 0;
      const hand = simulateHand(prevStacks, buttonSeat, seed, { preferShowdown: i === 0 });
      this.hands.push(hand);
      const prevEnd = i === 0 ? 0 : this.cumulativeEnd[i - 1];
      this.cumulativeEnd.push(prevEnd + hand.duration);
    }
  }

  ensureHandsUntil(timeSec) {
    let idx = Math.max(0, this.hands.length - 1);
    while (this.hands.length === 0 || this.cumulativeEnd[this.hands.length - 1] <= timeSec) {
      this.ensureHandIndex(idx);
      idx += 1;
    }
  }

  getStateAt(globalTimeSec) {
    const t = Math.max(0, globalTimeSec);
    this.ensureHandsUntil(t + 1);
    let handIdx = 0;
    while (handIdx < this.cumulativeEnd.length - 1 && t >= this.cumulativeEnd[handIdx]) {
      handIdx += 1;
    }
    const handStart = handIdx === 0 ? 0 : this.cumulativeEnd[handIdx - 1];
    const localT = t - handStart;
    const hand = this.hands[handIdx];

    let activeEvent = hand.events[hand.events.length - 1];
    let activeIdx = hand.events.length - 1;
    for (let i = 0; i < hand.events.length; i += 1) {
      const ev = hand.events[i];
      if (localT >= ev.start && localT < ev.end) {
        activeEvent = ev;
        activeIdx = i;
        break;
      }
    }

    const dur = Math.max(0.001, activeEvent.end - activeEvent.start);
    const progress = Math.max(0, Math.min(1, (localT - activeEvent.start) / dur));

    return {
      globalTime: t,
      handIndex: handIdx,
      localTime: localT,
      hand,
      activeEvent,
      activeIdx,
      progress
    };
  }
}
