const NEXT_STREET = { PREFLOP: 'FLOP', FLOP: 'TURN', TURN: 'RIVER' };
const LIVE_PHASES = new Set(['PREFLOP', 'FLOP', 'TURN', 'RIVER']);

function isObj(v) { return Boolean(v) && typeof v === 'object' && !Array.isArray(v); }
function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function sameArray(a, b) { return a.length === b.length && a.every((v, i) => v === b[i]); }
function sameNumMap(a, b, keys) {
  return Object.keys(a).length === keys.length && keys.every((k) => hasOwn(a, k) && a[k] === b[k]);
}

/** a number, or a number written as text; anything else counts as missing and can never throw */
function num(v) { return typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN; }
/** only plain values, so that nothing nested is shared with the payload */
function plainFields(o) { return Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || ['string', 'number', 'boolean'].includes(typeof v))); }

function cloneProfile(p) {
  if (!isObj(p)) return null;
  const out = {};
  if (typeof p.handle === 'string') out.handle = p.handle;
  if (typeof p.displayName === 'string') out.displayName = p.displayName;
  if (isObj(p.avatar)) out.avatar = plainFields(p.avatar);
  if (typeof p.supporterBadge === 'string') out.supporterBadge = p.supporterBadge;
  return out;
}

function cloneSeats(seats) {
  return seats.map((s) => ({
    userId: s.userId, seatNo: s.seatNo, status: s.status,
    isBot: s.isBot, profile: cloneProfile(s.profile), botProfile: s.botProfile
  }));
}

function cloneCardsMap(map) {
  const out = {};
  for (const [k, v] of Object.entries(map)) out[k] = Array.isArray(v) ? v.slice() : null;
  return out;
}

function buildSyncView(v) {
  return {
    handId: v.handId, phase: v.phase, button: v.button, seats: cloneSeats(v.seats),
    stacks: { ...v.stacks }, bets: { ...v.bets }, pot: v.pot, board: v.board.slice(),
    hole: cloneCardsMap(v.hole), shown: cloneCardsMap(v.shown), folded: v.folded.slice(), actor: v.actor
  };
}

function cloneView(v) {
  return {
    ...buildSyncView(v),
    tableId: v.tableId, stateVersion: v.stateVersion, viewerId: v.viewerId,
    dealerSeatNo: v.dealerSeatNo, potTotal: v.potTotal, turn: { ...v.turn }, lastActions: { ...v.lastActions },
    showdown: v.showdown ? {
      ...v.showdown, winners: v.showdown.winners.slice(),
      potsAwarded: v.showdown.potsAwarded.map((p) => ({ amount: p.amount, winners: p.winners.slice(), eligibleUserIds: p.eligibleUserIds.slice() })),
      ...(v.showdown.revealedShowdownParticipants ? {
        revealedShowdownParticipants: v.showdown.revealedShowdownParticipants.map((e) => ({ userId: e.userId, holeCards: e.holeCards.slice() }))
      } : {})
    } : null,
    handSettlement: v.handSettlement ? {
      ...v.handSettlement,
      ...(v.handSettlement.uncalledReturn ? { uncalledReturn: { ...v.handSettlement.uncalledReturn } } : {}),
      payouts: isObj(v.handSettlement.payouts) ? { ...v.handSettlement.payouts } : v.handSettlement.payouts
    } : null
  };
}

function normalizeView(payload) {
  if (!isObj(payload) || !isObj(payload.public) || !isObj(payload.public.hand)) return null;
  const pub = payload.public;
  const hand = pub.hand;
  const tableId = typeof payload.table?.tableId === 'string' ? payload.table.tableId : '';
  const stateVersion = Number.isInteger(payload.stateVersion) ? payload.stateVersion : 0;
  const viewerId = typeof payload.you?.userId === 'string' && payload.you.userId ? payload.you.userId : null;
  const handId = typeof hand.handId === 'string' && hand.handId ? hand.handId : null;
  const phase = typeof hand.status === 'string' && hand.status ? hand.status.trim().toUpperCase() : null;
  const dealerSeatNo = Number.isInteger(hand.dealerSeatNo) ? hand.dealerSeatNo : null;
  const board = Array.isArray(pub.board?.cards) ? pub.board.cards.filter((c) => typeof c === 'string') : [];

  const seats = [];
  const seen = new Set();
  // A tournament keeps the seat of an eliminated player until its end; at the 3D table they get up when a hand starts without them.
  const eliminated = (u) => isObj(payload.tournament) && u !== viewerId && !(num(pub.stacks?.[u]) > 0)
    && !(isObj(pub.betThisRoundByUserId) && hasOwn(pub.betThisRoundByUserId, u));
  for (const s of (Array.isArray(pub.seats) ? pub.seats : [])) {
    if (!isObj(s) || typeof s.userId !== 'string' || !s.userId || !Number.isInteger(s.seatNo) || seen.has(s.userId) || eliminated(s.userId)) continue;
    seen.add(s.userId);
    seats.push({
      userId: s.userId, seatNo: s.seatNo,
      status: typeof s.status === 'string' && s.status ? s.status.trim().toUpperCase() : 'ACTIVE',
      isBot: s.isBot === true, profile: cloneProfile(s.profile),
      botProfile: typeof s.botProfile === 'string' && s.botProfile ? s.botProfile : null
    });
  }
  seats.sort((a, b) => a.seatNo - b.seatNo || a.userId.localeCompare(b.userId));

  const rawStacks = isObj(pub.stacks) ? pub.stacks : {};
  const rawBets = isObj(pub.betThisRoundByUserId) ? pub.betThisRoundByUserId : {};
  const stacks = {};
  const bets = {};
  const dealtIn = new Set();
  const folded = [];
  let sumBets = 0;

  for (const s of seats) {
    const u = s.userId;
    const st = num(rawStacks[u]);
    stacks[u] = Number.isFinite(st) && st >= 0 ? st : 0;
    if (hasOwn(rawBets, u) && s.status !== 'WAITING_NEXT_HAND' && s.status !== 'OUT_OF_CHIPS') dealtIn.add(u);
    if (s.status === 'FOLDED') folded.push(u);
    const b = phase !== 'SETTLED' && hasOwn(rawBets, u) ? num(rawBets[u]) : 0;
    bets[u] = Number.isFinite(b) && b >= 0 ? b : 0;
    sumBets += bets[u];
  }

  // what has to be matched counts also when the one who bet it has left the table
  const topBet = phase === 'SETTLED' ? 0 : Math.max(0, ...Object.values(rawBets).map(num).filter(Number.isFinite));

  const rawPot = num(pub.pot?.total);
  const potTotal = Number.isFinite(rawPot) && rawPot >= 0 ? rawPot : 0;
  const pot = !handId || phase === 'SETTLED' ? 0 : potTotal - sumBets;
  const button = (dealerSeatNo !== null ? seats.find((s) => s.seatNo === dealerSeatNo)?.userId : null) ?? null;

  const turnObj = isObj(pub.turn) ? pub.turn : {};
  const turn = {
    userId: typeof turnObj.userId === 'string' && turnObj.userId ? turnObj.userId : null,
    startedAt: Number.isFinite(turnObj.startedAt) ? turnObj.startedAt : null,
    deadlineAt: Number.isFinite(turnObj.deadlineAt) ? turnObj.deadlineAt : null
  };

  const lastActions = {};
  if (isObj(pub.lastBettingRoundActionByUserId)) {
    for (const [u, a] of Object.entries(pub.lastBettingRoundActionByUserId)) {
      if (typeof a === 'string' && a) lastActions[u] = a;
    }
  }

  let showdown = null;
  const shown = {};
  if (isObj(pub.showdown)) {
    const sd = pub.showdown;
    const reason = typeof sd.reason === 'string' ? sd.reason : null;
    showdown = {
      handId: typeof sd.handId === 'string' ? sd.handId : null, reason,
      potAwardedTotal: Number.isFinite(num(sd.potAwardedTotal)) ? num(sd.potAwardedTotal) : 0,
      winners: Array.isArray(sd.winners) ? sd.winners.filter((u) => typeof u === 'string') : [],
      potsAwarded: Array.isArray(sd.potsAwarded) ? sd.potsAwarded.filter(isObj).map((p) => ({
        amount: Number.isFinite(num(p.amount)) ? num(p.amount) : 0,
        winners: Array.isArray(p.winners) ? p.winners.filter((u) => typeof u === 'string') : [],
        eligibleUserIds: Array.isArray(p.eligibleUserIds) ? p.eligibleUserIds.filter((u) => typeof u === 'string') : []
      })) : []
    };
    if (reason !== 'all_folded' && Array.isArray(sd.revealedShowdownParticipants)) {
      const revealed = [];
      for (const e of sd.revealedShowdownParticipants) {
        if (!isObj(e) || typeof e.userId !== 'string' || !Array.isArray(e.holeCards)) continue;
        const cards = e.holeCards.filter((c) => typeof c === 'string');
        if (cards.length !== 2) continue;
        revealed.push({ userId: e.userId, holeCards: cards });
        shown[e.userId] = cards.slice();
      }
      if (revealed.length) showdown.revealedShowdownParticipants = revealed;
    }
  }

  let handSettlement = null;
  if (isObj(pub.handSettlement)) {
    const hs = pub.handSettlement;
    handSettlement = {
      handId: typeof hs.handId === 'string' ? hs.handId : null,
      settledAt: typeof hs.settledAt === 'string' ? hs.settledAt : null,
      payouts: isObj(hs.payouts) ? plainFields(hs.payouts) : null,
      ...(isObj(hs.uncalledReturn) ? { uncalledReturn: plainFields(hs.uncalledReturn) } : {})
    };
  }

  const rawHole = Array.isArray(payload.private?.holeCards) ? payload.private.holeCards.filter((c) => typeof c === 'string') : [];
  const viewerCards = viewerId && dealtIn.has(viewerId) && rawHole.length === 2 ? rawHole.slice() : [];
  const hole = {};
  for (const s of seats) {
    if (dealtIn.has(s.userId) && s.status !== 'FOLDED') {
      hole[s.userId] = s.userId === viewerId && viewerCards.length === 2 ? viewerCards.slice() : null;
    }
  }

  return {
    tableId, stateVersion, viewerId, handId, phase, dealerSeatNo, button, seats,
    stacks, bets, pot, potTotal, board, hole, shown, folded, actor: turn.userId,
    turn, lastActions, showdown, handSettlement, _dealtIn: dealtIn, _viewerCards: viewerCards, _topBet: topBet
  };
}

function emitSettlementTail(prev, next, postPot, curStacks, pres, bestHand, events) {
  // The server completes the board even when everybody folded; `extra` tells the scene that nobody waits for these cards.
  const extra = next.showdown?.reason === 'all_folded' ? { extra: true } : {};
  for (const [st, len, start] of [['FLOP', 3, 0], ['TURN', 4, 3], ['RIVER', 5, 4]]) {
    if (prev.board.length < len && next.board.length >= len) {
      events.push({ type: 'street', street: st, cards: next.board.slice(start, len), board: next.board.slice(0, len), pot: postPot, ...extra });
    }
  }
  if (next.showdown?.reason !== 'all_folded') {
    const hands = {};
    const best = {};
    for (const [u, cards] of Object.entries(next.shown)) {
      hands[u] = cards.slice();
      try { best[u] = bestHand(cards.slice(), next.board.slice()); } catch { best[u] = null; }
    }
    events.push({ type: 'showdown', hands, best });
  }
  for (const p of pres.pots) {
    if (p.kind !== 'return') continue;
    const who = p.recipients[0].userId;
    curStacks[who] = (curStacks[who] ?? 0) + p.amount;
    events.push({ type: 'refund', who, amount: p.amount });
  }
  const pots = [];
  const amounts = {};
  for (const p of pres.pots) {
    if (p.kind === 'return') continue;
    const potWinners = p.recipients.map((r) => r.userId);
    const shares = {};
    for (const r of p.recipients) {
      shares[r.userId] = r.amount;
      amounts[r.userId] = (amounts[r.userId] || 0) + r.amount;
      curStacks[r.userId] = (curStacks[r.userId] ?? 0) + r.amount;
    }
    const last = pots[pots.length - 1];
    if (last && sameArray(last.winners, potWinners)) {
      last.amount += p.amount;
      for (const w of potWinners) last.shares[w] += shares[w];
    } else pots.push({ amount: p.amount, winners: potWinners, shares });
  }
  const winners = next.showdown?.winners?.length ? next.showdown.winners.filter((u) => hasOwn(amounts, u)) : Object.keys(amounts);
  events.push({ type: 'award', pots, winners, amounts, stacks: { ...curStacks } });
  events.push({ type: 'end', handId: next.handId, stacks: { ...curStacks } });
}

function buildNewHandEvents(prev, next) {
  if (prev.handId !== null && prev.phase !== 'SETTLED') return null;
  if (next.phase !== 'PREFLOP' || next.board.length > 0 || Object.keys(next.lastActions).length > 0) return null;
  const inHand = next.seats.filter((s) => next._dealtIn.has(s.userId));
  const btnIdx = inHand.findIndex((s) => s.userId === next.button);
  if (btnIdx === -1 || inHand.length < 2) return null;
  const order = inHand.map((_, i) => inHand[(btnIdx + 1 + i) % inHand.length].userId);
  const [sbWho, bbWho] = order.length === 2 ? [next.button, order[0]] : [order[0], order[1]];
  const sbAmt = next.bets[sbWho] ?? 0;
  const bbAmt = next.bets[bbWho] ?? 0;
  if (sbAmt <= 0 || bbAmt <= 0 || next.potTotal !== sbAmt + bbAmt) return null;
  if (next.seats.some((s) => s.userId !== sbWho && s.userId !== bbWho && next.bets[s.userId] !== 0)) return null;

  const events = [];
  const prevSeats = new Map(prev.seats.map((s) => [s.userId, s]));
  const nextSeats = new Map(next.seats.map((s) => [s.userId, s]));
  const curStacks = { ...prev.stacks };
  const curBets = {};

  for (const s of prev.seats) {
    if (!nextSeats.has(s.userId)) {
      const amount = curStacks[s.userId] ?? 0;
      delete curStacks[s.userId];
      events.push({ type: 'leave', who: s.userId, amount, stacks: { ...curStacks } });
    }
  }
  const preBlind = (u) => next.stacks[u] + (u === sbWho ? sbAmt : u === bbWho ? bbAmt : 0);
  for (const s of next.seats) {
    curBets[s.userId] = 0;
    if (!prevSeats.has(s.userId)) {
      const amount = preBlind(s.userId);
      curStacks[s.userId] = amount;
      events.push({ type: 'join', who: s.userId, seatNo: s.seatNo, isBot: s.isBot, profile: cloneProfile(s.profile), amount, stacks: { ...curStacks } });
    }
  }
  for (const s of next.seats) {
    if (!prevSeats.has(s.userId)) continue;
    const target = preBlind(s.userId);
    const old = curStacks[s.userId] ?? 0;
    if (target < old) return null;
    if (target > old) {
      curStacks[s.userId] = target;
      events.push({ type: 'rebuy', who: s.userId, amount: target - old, stacks: { ...curStacks } });
    }
  }

  events.push({ type: 'hand', handId: next.handId, button: next.button, order: order.slice(), stacks: { ...curStacks } });
  let curPot = 0;
  for (const [who, amount] of [[sbWho, sbAmt], [bbWho, bbAmt]]) {
    curStacks[who] -= amount; curBets[who] += amount; curPot += amount;
    events.push({ type: 'blind', who, amount, bets: { ...curBets }, stacks: { ...curStacks }, pot: curPot });
  }
  const you = next.viewerId && next._dealtIn.has(next.viewerId) && next._viewerCards.length === 2 ? next._viewerCards.slice() : null;
  events.push({ type: 'deal', order: order.slice(), you });
  if (next.turn.userId) {
    if (!next._dealtIn.has(next.turn.userId) || next.stacks[next.turn.userId] <= 0) return null;
    events.push({ type: 'turn', who: next.turn.userId, startedAt: next.turn.startedAt, deadlineAt: next.turn.deadlineAt });
  } else if (order.length !== 2 || (next.stacks[sbWho] > 0 && next.stacks[bbWho] > 0)) return null;
  return events;
}

function buildSameHandEvents(prev, next, pres, bestHand) {
  if (next.dealerSeatNo !== prev.dealerSeatNo) return null;
  const prevSeats = new Map(prev.seats.map((s) => [s.userId, s]));
  const nextSeats = new Map(next.seats.map((s) => [s.userId, s]));
  const curStacks = { ...prev.stacks };
  const curBets = { ...prev.bets };
  const events = [];
  const actor = prev.turn.userId;
  let actorLeftOnFold = false;
  let leftOutOfTurn = false;

  for (const s of prev.seats) {
    if (nextSeats.has(s.userId)) continue;
    if (!prev._dealtIn.has(s.userId) || s.status === 'FOLDED') {
      const amount = curStacks[s.userId] ?? 0;
      delete curStacks[s.userId]; delete curBets[s.userId];
      events.push({ type: 'leave', who: s.userId, amount, stacks: { ...curStacks } });
    } else if (s.userId === actor && LIVE_PHASES.has(prev.phase) && !actorLeftOnFold) {
      actorLeftOnFold = true;
    } else if (LIVE_PHASES.has(prev.phase) && actor) {
      // somebody gives up their cards and goes while another player is thinking; what they have bet stays in the middle
      leftOutOfTurn = true;
      const amount = curStacks[s.userId] ?? 0;
      events.push({ type: 'action', who: s.userId, action: 'FOLD', allIn: false, amount: 0, bets: { ...curBets }, stacks: { ...curStacks }, pot: prev.potTotal });
      delete curStacks[s.userId]; delete curBets[s.userId];
      events.push({ type: 'leave', who: s.userId, amount, stacks: { ...curStacks } });
    } else return null;
  }
  for (const s of next.seats) {
    if (prevSeats.has(s.userId)) continue;
    if (next._dealtIn.has(s.userId)) return null;
    curStacks[s.userId] = next.stacks[s.userId]; curBets[s.userId] = 0;
    events.push({ type: 'join', who: s.userId, seatNo: s.seatNo, isBot: s.isBot, profile: cloneProfile(s.profile), amount: next.stacks[s.userId], stacks: { ...curStacks } });
  }

  if (prev.phase === 'SETTLED') {
    if (next.phase !== 'SETTLED' || next.potTotal !== prev.potTotal || !sameArray(prev.board, next.board)) return null;
    for (const s of next.seats) {
      if (!prevSeats.has(s.userId)) continue;
      if (next.stacks[s.userId] < curStacks[s.userId]) return null;
      if (next.stacks[s.userId] > curStacks[s.userId]) {
        const amount = next.stacks[s.userId] - curStacks[s.userId];
        curStacks[s.userId] = next.stacks[s.userId];
        events.push({ type: 'rebuy', who: s.userId, amount, stacks: { ...curStacks } });
      }
    }
    return events;
  }

  const received = {};
  if (next.phase === 'SETTLED') {
    for (const [u, awards] of Object.entries(pres.byUserId)) received[u] = awards.reduce((s, a) => s + a.amount, 0);
  }

  let moved = actorLeftOnFold || next.phase !== prev.phase || !sameArray(prev.board, next.board) || next.potTotal !== prev.potTotal;
  for (const s of next.seats) {
    if (!prevSeats.has(s.userId)) continue;
    const u = s.userId;
    const sameFold = (s.status === 'FOLDED') === (prevSeats.get(u).status === 'FOLDED');
    const sameAct = next.phase !== prev.phase || (next.bets[u] === curBets[u] && next.lastActions[u] === prev.lastActions[u]);
    const sameStack = next.stacks[u] === curStacks[u] + (received[u] || 0);
    if (u === actor) { if (!sameStack || !sameFold || !sameAct) moved = true; continue; }
    if (!sameStack || !sameFold || !sameAct) return null;
  }

  if (!moved) {
    if (next.turn.userId !== prev.turn.userId) return null;
    if (next.turn.userId && (leftOutOfTurn || next.turn.startedAt !== prev.turn.startedAt || next.turn.deadlineAt !== prev.turn.deadlineAt)) {
      events.push({ type: 'turn', who: next.turn.userId, startedAt: next.turn.startedAt, deadlineAt: next.turn.deadlineAt });
    }
    return events;
  }

  if (prev.turn.userId === null) {
    if (prev.phase !== 'PREFLOP' || next.phase !== 'SETTLED' || prev._dealtIn.size !== 2 || next.board.length !== 5 || pres.totalAmount !== prev.potTotal) return null;
    emitSettlementTail(prev, next, prev.potTotal, curStacks, pres, bestHand, events);
    return events;
  }

  if (!actor || !prev._dealtIn.has(actor)) return null;
  const maxPrevBet = prev._topBet;
  const actorPrevBet = prev.bets[actor] ?? 0;
  const added = next.phase === 'SETTLED'
    ? pres.totalAmount - prev.potTotal
    : curStacks[actor] - (actorLeftOnFold ? curStacks[actor] : next.stacks[actor]);
  if (added < 0 || added > curStacks[actor]) return null;
  if (!actorLeftOnFold && next.stacks[actor] !== curStacks[actor] - added + (received[actor] || 0)) return null;
  if (actorLeftOnFold && (added !== 0 || (received[actor] || 0) !== 0)) return null;

  const actorFolded = actorLeftOnFold || nextSeats.get(actor)?.status === 'FOLDED';
  let action;
  if (added === 0) {
    if (actorFolded) {
      if (prevSeats.get(actor).status === 'FOLDED') return null;
      action = 'FOLD';
    } else {
      if (maxPrevBet !== actorPrevBet) return null;
      action = 'CHECK';
    }
  } else {
    if (actorFolded) return null;
    const newBet = actorPrevBet + added;
    if (maxPrevBet === 0) action = 'BET';
    else if (newBet <= maxPrevBet) {
      if (newBet < maxPrevBet && curStacks[actor] - added > 0) return null;
      action = 'CALL';
    } else action = 'RAISE';
  }

  const postPot = prev.potTotal + added;
  curStacks[actor] -= added; curBets[actor] += added;
  events.push({ type: 'action', who: actor, action, allIn: added > 0 && curStacks[actor] === 0, amount: added, bets: { ...curBets }, stacks: { ...curStacks }, pot: postPot });

  if (actorLeftOnFold) {
    const amount = curStacks[actor];
    delete curStacks[actor]; delete curBets[actor];
    events.push({ type: 'leave', who: actor, amount, stacks: { ...curStacks } });
  }

  const newMaxBet = Math.max(maxPrevBet, actorPrevBet + added);
  const activeAfter = prev.seats.map((s) => s.userId).filter((u) => prev._dealtIn.has(u)
    && prevSeats.get(u).status !== 'FOLDED' && !(u === actor && action === 'FOLD') && (curStacks[u] ?? 0) > 0);
  const closable = () => {
    if (activeAfter.length === 0) return true;
    const betOf = (u) => (u === actor ? actorPrevBet + added : (prev.bets[u] ?? 0));
    if (activeAfter.some((u) => betOf(u) !== newMaxBet)) return false;
    // Equal bets close the street. The big blind may still move after calls only (#1690); when that view is missing, the street simply goes on.
    return activeAfter.length === 1 || newMaxBet > 0 || activeAfter.every((u) => u === actor || prev.lastActions[u] != null);
  };

  if (next.phase === 'SETTLED') {
    if (postPot !== pres.totalAmount) return null;
    if (next.showdown?.reason !== 'all_folded' && (!closable() || (prev.phase !== 'RIVER' && activeAfter.length > 1))) return null;
    emitSettlementTail(prev, next, postPot, curStacks, pres, bestHand, events);
    return events;
  }

  if (next.phase === prev.phase) {
    if (!sameArray(prev.board, next.board) || next.potTotal !== postPot || !next.turn.userId || next.turn.userId === actor) return null;
    events.push({ type: 'turn', who: next.turn.userId, startedAt: next.turn.startedAt, deadlineAt: next.turn.deadlineAt });
    return events;
  }

  // somebody has already acted on the new street: a view is missing
  if (Object.keys(next.lastActions).length > 0) return null;
  const expectedBoardLen = prev.board.length + (next.phase === 'FLOP' ? 3 : 1);
  if (next.phase !== NEXT_STREET[prev.phase] || !closable() || !next.turn.userId || next.potTotal !== postPot
    || next.board.length !== expectedBoardLen || !sameArray(prev.board, next.board.slice(0, prev.board.length))) return null;
  events.push({ type: 'street', street: next.phase, cards: next.board.slice(prev.board.length), board: next.board.slice(), pot: postPot });
  events.push({ type: 'turn', who: next.turn.userId, startedAt: next.turn.startedAt, deadlineAt: next.turn.deadlineAt });
  return events;
}

function verifyEvents(prev, next, events) {
  let { handId, phase, button, pot, actor } = prev;
  const seats = new Map(prev.seats.map((s) => [s.userId, s.seatNo]));
  const stacks = { ...prev.stacks };
  const bets = { ...prev.bets };
  let board = prev.board.slice();
  const folded = new Set(prev.folded);

  const sweep = () => { for (const u of Object.keys(bets)) { pot += bets[u]; bets[u] = 0; } };
  const totalPot = () => pot + Object.values(bets).reduce((s, v) => s + v, 0);

  for (const e of events) {
    if (e.type === 'leave') {
      if (!seats.has(e.who) || e.amount !== stacks[e.who]) return false;
      pot += bets[e.who] || 0; // what they have bet stays in the middle
      if (button === e.who) button = null; // the chair is empty until the next hand
      seats.delete(e.who); delete stacks[e.who]; delete bets[e.who]; folded.delete(e.who);
    } else if (e.type === 'join') {
      if (seats.has(e.who)) return false;
      seats.set(e.who, e.seatNo); stacks[e.who] = e.amount; bets[e.who] = 0;
    } else if (e.type === 'rebuy') stacks[e.who] += e.amount;
    else if (e.type === 'hand') {
      handId = e.handId; phase = 'PREFLOP'; button = e.button; actor = null;
      folded.clear(); board = []; pot = 0;
      for (const u of Object.keys(bets)) bets[u] = 0;
    } else if (e.type === 'blind') { stacks[e.who] -= e.amount; bets[e.who] = (bets[e.who] || 0) + e.amount; }
    else if (e.type === 'turn') actor = e.who;
    else if (e.type === 'action') {
      actor = null;
      if (e.action === 'FOLD') folded.add(e.who);
      else if (e.amount > 0) { stacks[e.who] -= e.amount; bets[e.who] = (bets[e.who] || 0) + e.amount; }
    } else if (e.type === 'street') { actor = null; phase = e.street; sweep(); board = board.concat(e.cards); }
    else if (e.type === 'showdown') actor = null;
    else if (e.type === 'refund') { sweep(); stacks[e.who] += e.amount; pot -= e.amount; }
    else if (e.type === 'award') {
      actor = null; sweep();
      for (const p of e.pots) { for (const [w, amt] of Object.entries(p.shares)) stacks[w] += amt; pot -= p.amount; }
    } else if (e.type === 'end') { phase = 'SETTLED'; actor = null; pot = 0; for (const u of Object.keys(bets)) bets[u] = 0; }

    const keys = [...seats.keys()];
    if (e.stacks && !sameNumMap(e.stacks, stacks, keys)) return false;
    if (e.bets && !sameNumMap(e.bets, bets, keys)) return false;
    if (hasOwn(e, 'pot') && e.pot !== totalPot()) return false;
  }

  const nextKeys = next.seats.map((s) => s.userId);
  const nextFolded = new Set(next.folded);
  return seats.size === next.seats.length && next.seats.every((s) => seats.get(s.userId) === s.seatNo)
    && handId === next.handId && phase === next.phase && button === next.button && actor === next.actor
    && pot === next.pot && sameArray(board, next.board)
    && sameNumMap(stacks, next.stacks, nextKeys) && sameNumMap(bets, next.bets, nextKeys)
    && folded.size === nextFolded.size && [...folded].every((u) => nextFolded.has(u));
}

export function createLiveFeed({ settlement, bestHand = () => null }) {
  let last = null;
  const syncOut = (next, why) => { last = next; return [{ type: 'sync', why, view: buildSyncView(next) }]; };

  function push(payload, frame = {}) {
    const next = normalizeView(payload);
    if (!next) return [];
    if (!last) return syncOut(next, 'first');
    if (frame?.initial === true) return syncOut(next, 'initial');
    if (next.tableId !== last.tableId || next.viewerId !== last.viewerId) return syncOut(next, 'table');
    if (next.stateVersion < last.stateVersion) return [];

    const prevSeats = new Map(last.seats.map((s) => [s.userId, s.seatNo]));
    if (next.seats.some((s) => prevSeats.has(s.userId) && prevSeats.get(s.userId) !== s.seatNo)) return syncOut(next, 'seat');

    let pres = null;
    if (next.phase === 'SETTLED') {
      try { pres = settlement({ showdown: next.showdown, handSettlement: next.handSettlement }); } catch { pres = null; }
      if (!pres || pres.valid !== true || pres.handId !== next.handId) return syncOut(next, 'settlement');
    }

    const events = next.handId !== last.handId ? buildNewHandEvents(last, next) : buildSameHandEvents(last, next, pres, bestHand);
    if (!events) return syncOut(next, 'gap');
    if (!verifyEvents(last, next, events)) return syncOut(next, 'mismatch');
    last = next;
    return events;
  }

  return { push, view: () => (last ? cloneView(last) : null) };
}
