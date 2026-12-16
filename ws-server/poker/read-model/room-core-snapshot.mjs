import { computeProjectedLegalActions, computeSharedLegalActions } from "../shared/poker-primitives.mjs";
import { normalizePublicPokerIdentity } from "./public-poker-identity.mjs";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

function withoutPrivateState(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) {
    return state;
  }
  const { holeCardsByUserId, deck, handSeed, handStartStacksByUserId, ...rest } = state;
  return rest;
}


function normalizeCards(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((card) => typeof card === "string");
}

function normalizeActions(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((action) => typeof action === "string");
}

function normalizeSeatRows(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((seat) => seat && typeof seat.userId === "string" && Number.isInteger(seat.seatNo))
    .map((seat) => {
      const normalized = {
        userId: seat.userId,
        seatNo: seat.seatNo,
        status: typeof seat.status === "string" ? seat.status : "ACTIVE"
      };
      if (seat.isBot === true) normalized.isBot = true;
      if (typeof seat.botProfile === "string" && seat.botProfile) normalized.botProfile = seat.botProfile;
      if (seat.leaveAfterHand === true) normalized.leaveAfterHand = true;
      return normalized;
    });
}

function normalizeSeatDetails(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const entries = Object.entries(value)
    .filter(([userId]) => typeof userId === "string" && userId)
    .map(([userId, details]) => [userId, {
      isBot: details?.isBot === true,
      botProfile: typeof details?.botProfile === "string" ? details.botProfile : null,
      leaveAfterHand: details?.leaveAfterHand === true
    }]);
  return Object.fromEntries(entries);
}

function normalizeStacks(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const entries = Object.entries(value).filter(([userId, amount]) => typeof userId === "string" && userId && Number.isFinite(Number(amount)));
  return Object.fromEntries(entries.map(([userId, amount]) => [userId, Number(amount)]));
}

function normalizeNumericUserMap(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const entries = Object.entries(value).filter(([userId, amount]) => typeof userId === "string" && userId && Number.isFinite(Number(amount)));
  return Object.fromEntries(entries.map(([userId, amount]) => [userId, Number(amount)]));
}

function normalizeLastBettingRoundActionByUserId(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const allowed = new Set(["fold", "check", "call", "raise", "all_in"]);
  return Object.fromEntries(
    Object.entries(value)
      .filter(([userId, action]) => typeof userId === "string" && userId && typeof action === "string" && allowed.has(action))
  );
}

function normalizeMemberSeatRows(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((member) => member && typeof member.userId === "string" && Number.isInteger(member.seat))
    .map((member) => ({ userId: member.userId, seatNo: member.seat, status: "ACTIVE" }));
}

function resolvePublicSeats({ statePublic, members, coreState, publicProfilesByUserId, publicProfileStorageBaseUrl, tableStatus }) {
  const stateSeats = normalizeSeatRows(statePublic?.seats);
  const memberSeats = normalizeMemberSeatRows(members);
  const seatDetailsByUserId = normalizeSeatDetails(coreState?.seatDetailsByUserId);
  const foldedByUserId = asObject(statePublic?.foldedByUserId) || {};
  const leftTableByUserId = asObject(statePublic?.leftTableByUserId) || {};
  const byUserId = new Map(memberSeats.map((seat) => [seat.userId, seat]));
  for (const seat of stateSeats) byUserId.set(seat.userId, { ...(byUserId.get(seat.userId) || {}), ...seat });
  const baseSeats = [...byUserId.values()].sort((left, right) => left.seatNo - right.seatNo || left.userId.localeCompare(right.userId));
  return baseSeats.filter((seat) => leftTableByUserId[seat.userId] !== true
    || (tableStatus !== "CLOSED" && statePublic?.inactivityEjectionByUserId?.[seat.userId] && stateSeats.some(owned => owned.userId === seat.userId))).map((seat) => {
    const details = seatDetailsByUserId[seat.userId] || null;
    const merged = { ...seat };
    if (foldedByUserId[seat.userId] === true) {
      merged.status = "FOLDED";
    }
    if (details?.isBot) merged.isBot = true;
    if (details?.botProfile) merged.botProfile = details.botProfile;
    if (details?.leaveAfterHand) merged.leaveAfterHand = true;
    if (!merged.isBot) {
      const profile = normalizePublicPokerIdentity(publicProfilesByUserId?.[seat.userId], { storageBaseUrl: publicProfileStorageBaseUrl });
      if (profile) merged.profile = profile;
    }
    return merged;
  });
}

function resolvePublicStacks({ statePublic, coreState, seats }) {
  const stateStacks = normalizeStacks(statePublic?.stacks);
  const fallbackStacks = { ...normalizeStacks(coreState?.publicStacks), ...stateStacks };
  if (Object.keys(fallbackStacks).length <= 0) {
    return {};
  }
  if (!Array.isArray(seats) || seats.length <= 0) {
    return fallbackStacks;
  }
  const allowedUserIds = new Set(seats.map((seat) => seat.userId));
  return Object.fromEntries(Object.entries(fallbackStacks).filter(([userId]) => allowedUserIds.has(userId)));
}

function resolvePotTotal(statePublic) {
  if (Number.isFinite(statePublic?.potTotal)) {
    return statePublic.potTotal;
  }
  if (Number.isFinite(statePublic?.pot)) {
    return statePublic.pot;
  }
  return 0;
}

function resolveSidePots(statePublic) {
  return Array.isArray(statePublic?.sidePots) ? statePublic.sidePots : [];
}

function resolveRoundFromPhase(phase) {
  if (typeof phase !== "string") {
    return null;
  }
  if (phase === "PREFLOP" || phase === "FLOP" || phase === "TURN" || phase === "RIVER") {
    return phase;
  }
  return null;
}

function resolveTurnTimerField(value) {
  return Number.isFinite(value) ? value : null;
}

function resolveTurnTimer({ statePublic, turnUserId }) {
  const liveRound = resolveRoundFromPhase(statePublic?.phase);
  const hasTurnUser = typeof turnUserId === "string" && turnUserId.trim().length > 0;
  if (!liveRound || !hasTurnUser) {
    return { startedAt: null, deadlineAt: null };
  }
  return {
    startedAt: resolveTurnTimerField(statePublic?.turnStartedAt),
    deadlineAt: resolveTurnTimerField(statePublic?.turnDeadlineAt)
  };
}


function resolveTurnIdentity({ statePublic, turnUserId, turnSeat }) {
  const liveRound = resolveRoundFromPhase(statePublic?.phase);
  const hasTurnUser = typeof turnUserId === "string" && turnUserId.trim().length > 0;
  if (!liveRound || !hasTurnUser) {
    return { userId: null, seat: null };
  }
  return { userId: turnUserId, seat: turnSeat };
}

function normalizeAwardedPots(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((pot) => pot && typeof pot === "object" && !Array.isArray(pot))
    .map((pot) => ({
      amount: Number.isFinite(Number(pot.amount)) ? Number(pot.amount) : 0,
      winners: Array.isArray(pot.winners) ? pot.winners.filter((userId) => typeof userId === "string") : [],
      eligibleUserIds: Array.isArray(pot.eligibleUserIds)
        ? pot.eligibleUserIds.filter((userId) => typeof userId === "string")
        : []
    }));
}

function normalizeShowdown(showdown) {
  if (!showdown || typeof showdown !== "object" || Array.isArray(showdown)) {
    return null;
  }
  const normalized = {
    winners: Array.isArray(showdown.winners) ? showdown.winners.filter((userId) => typeof userId === "string") : [],
    potsAwarded: normalizeAwardedPots(showdown.potsAwarded),
    potAwardedTotal: Number.isFinite(showdown.potAwardedTotal)
      ? showdown.potAwardedTotal
      : Number.isFinite(showdown.potAwarded)
        ? showdown.potAwarded
        : 0,
    reason: typeof showdown.reason === "string" ? showdown.reason : null,
    handId: typeof showdown.handId === "string" ? showdown.handId : null
  };
  if (Array.isArray(showdown.revealedShowdownParticipants)) {
    normalized.revealedShowdownParticipants = showdown.revealedShowdownParticipants
      .filter((entry) => entry && typeof entry.userId === "string")
      .map((entry) => ({
        userId: entry.userId,
        holeCards: normalizeCards(entry.holeCards)
      }))
      .filter((entry) => entry.holeCards.length === 2);
  }
  return normalized;
}

function normalizeHandSettlement(handSettlement) {
  if (!handSettlement || typeof handSettlement !== "object" || Array.isArray(handSettlement)) {
    return null;
  }
  return {
    handId: typeof handSettlement.handId === "string" ? handSettlement.handId : null,
    settledAt: typeof handSettlement.settledAt === "string" ? handSettlement.settledAt : null,
    payouts: handSettlement.payouts && typeof handSettlement.payouts === "object" && !Array.isArray(handSettlement.payouts)
      ? handSettlement.payouts
      : {}
  };
}

function resolvePrivateBranch({ state, statePublic, userId, youSeat, stack, isBot, tableStatus }) {
  const intent = state?.inactivityEjectionByUserId?.[userId];
  if (intent) {
    const retained = state?.seats?.some(seat => seat?.userId === userId)
      || Object.prototype.hasOwnProperty.call(state?.stacks || {}, userId);
    const pending = tableStatus !== "CLOSED" && retained;
    return { userId, seat: youSeat, holeCards: [],
      inactivity: { status: pending ? "pending" : "removed", isSinglePlayer: intent.isSinglePlayer === true },
      playerState: { status: pending ? "EJECTION_PENDING" : "REMOVED", stack: Number.isInteger(stack) ? stack : 0, canRebuy: false } };
  }
  if (!Number.isInteger(youSeat)) {
    return null;
  }

  const holeCards = normalizeCards(state?.holeCardsByUserId?.[userId]);
  const handSeats = Array.isArray(statePublic?.handSeats) ? statePublic.handSeats : Array.isArray(statePublic?.seats) ? statePublic.seats : [];
  const phase = typeof state?.phase === "string" ? state.phase.trim().toUpperCase() : "";
  // A settled hand is over: the player may still be listed in the previous
  // hand's handSeats, but is not in any live hand and can rebuy for the next one.
  const inCurrentHand = phase !== "SETTLED" && handSeats.some((seat) => seat?.userId === userId);
  const waiting = statePublic?.waitingForNextHandByUserId?.[userId] === true;
  const status = waiting ? "WAITING_NEXT_HAND" : stack === 0 && !inCurrentHand ? "OUT_OF_CHIPS" : "ACTIVE";
  const branch = {
    userId,
    seat: youSeat,
    holeCards
  };
  if (Number.isInteger(stack) && stack >= 0) {
    branch.playerState = {
      status,
      stack,
      canRebuy: isBot !== true && tableStatus === "OPEN" && stack === 0 && !inCurrentHand && !waiting
    };
  }
  return branch;
}

function hasLeftTable(statePublic, userId) {
  if (typeof userId !== "string" || !userId) {
    return false;
  }
  const leftTableByUserId = asObject(statePublic?.leftTableByUserId) || {};
  return leftTableByUserId[userId] === true;
}

function resolveRevealedShowdownParticipants({ statePublic, state }) {
  if (statePublic?.phase !== "SETTLED") {
    return [];
  }
  if (statePublic?.showdown?.reason !== "computed") {
    return [];
  }
  const potsAwarded = Array.isArray(statePublic?.showdown?.potsAwarded) ? statePublic.showdown.potsAwarded : [];
  const comparedUserIds = [];
  const comparedUserIdSet = new Set();
  potsAwarded.forEach((pot) => {
    if (!pot || typeof pot !== "object" || !Array.isArray(pot.eligibleUserIds) || pot.eligibleUserIds.length < 2) return;
    pot.eligibleUserIds.forEach((userId) => {
      if (typeof userId !== "string" || !userId || comparedUserIdSet.has(userId)) return;
      comparedUserIdSet.add(userId);
      comparedUserIds.push(userId);
    });
  });
  if (comparedUserIds.length === 0) {
    const winners = Array.isArray(statePublic?.showdown?.winners)
      ? statePublic.showdown.winners.filter((value) => typeof value === "string" && value)
      : [];
    winners.forEach((userId) => {
      if (comparedUserIdSet.has(userId)) return;
      comparedUserIdSet.add(userId);
      comparedUserIds.push(userId);
    });
  }
  if (comparedUserIds.length === 0) {
    return [];
  }
  const holeCardsByUserId = asObject(state?.holeCardsByUserId) || {};
  return comparedUserIds
    .map((userId) => ({
      userId,
      holeCards: normalizeCards(holeCardsByUserId[userId])
    }))
    .filter((entry) => entry.holeCards.length === 2);
}

export function projectRoomCoreSnapshot({ tableId, roomId, coreState, members, userId, youSeat, tableStatus = "OPEN", publicProfilesByUserId = {}, publicProfileStorageBaseUrl = "" }) {
  const state = asObject(coreState?.pokerState) || asObject(coreState?.state);
  const statePublic = state ? withoutPrivateState(state) : null;
  let publicSeats = resolvePublicSeats({ statePublic, members, coreState, publicProfilesByUserId, publicProfileStorageBaseUrl, tableStatus });
  const publicStacks = resolvePublicStacks({ statePublic, coreState, seats: publicSeats });
  const handSeats = Array.isArray(statePublic?.handSeats) ? statePublic.handSeats : Array.isArray(statePublic?.seats) ? statePublic.seats : [];
  const publicPhase = typeof state?.phase === "string" ? state.phase.trim().toUpperCase() : "";
  const currentHandUserIds = new Set(handSeats.map((seat) => seat?.userId).filter((seatUserId) => typeof seatUserId === "string" && seatUserId));
  publicSeats = publicSeats.map((seat) => {
    if (statePublic?.inactivityEjectionByUserId?.[seat.userId]) return { ...seat, status: "EJECTION_PENDING" };
    if (seat.isBot === true) return seat;
    const stack = Number(publicStacks[seat.userId]);
    if (statePublic?.waitingForNextHandByUserId?.[seat.userId] === true) return { ...seat, status: "WAITING_NEXT_HAND" };
    // In SETTLED the previous hand is over; a player with stack 0 is not in a
    // live hand and is shown as OUT_OF_CHIPS so a manual/auto rebuy is possible
    // before the next hand starts.
    const inCurrentHand = publicPhase !== "SETTLED" && currentHandUserIds.has(seat.userId);
    if (Number.isInteger(stack) && stack === 0 && !inCurrentHand) return { ...seat, status: "OUT_OF_CHIPS" };
    return seat;
  });
  const effectiveYouSeat = hasLeftTable(statePublic, userId) || state?.inactivityEjectionByUserId?.[userId] ? null : youSeat;

  if (!statePublic) {
    return {
      roomId,
      seats: publicSeats,
      stacks: publicStacks,
      bigBlind: null,
      hand: {
        handId: null,
        status: members.length > 0 ? "LOBBY" : "EMPTY",
        round: null,
        dealerSeatNo: null
      },
      board: {
        cards: []
      },
      pot: {
        total: 0,
        sidePots: []
      },
      turn: {
        userId: members[0]?.userId ?? null,
        seat: Number.isInteger(members[0]?.seat) ? members[0].seat : null,
        startedAt: null,
        deadlineAt: null
      },
      legalActions: {
        seat: null,
        actions: []
      },
      projectedLegalActions: {
        seat: null,
        actions: []
      },
      betThisRoundByUserId: {},
      committedByUserId: {},
      private: Number.isInteger(effectiveYouSeat)
        ? {
            userId,
            seat: effectiveYouSeat,
            holeCards: []
          }
        : null
    };
  }

  const turnUserId = typeof statePublic.turnUserId === "string" ? statePublic.turnUserId : null;
  const seatByUserId = asObject(coreState?.seats) || {};
  const turnSeat = Number.isInteger(seatByUserId[turnUserId]) ? seatByUserId[turnUserId] : null;
  const turnIdentity = resolveTurnIdentity({ statePublic, turnUserId, turnSeat });
  const turnTimer = resolveTurnTimer({ statePublic, turnUserId: turnIdentity.userId });
  const isTurnPlayer = Number.isInteger(effectiveYouSeat) && turnUserId === userId;
  const legalInfo = Number.isInteger(effectiveYouSeat)
    ? computeSharedLegalActions({ statePublic, userId })
    : { actions: [], toCall: null, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null, minBetAmount: null };
  // For a seated viewer who is not acting, expose the projected pre-action
  // amount constraints (real toCall/minRaiseTo/minBetAmount from the same
  // authoritative rules) instead of nulls, so the client never falls back to
  // an invented 1 CH minimum for a queued BET/RAISE.
  const constraintsInfo = Number.isInteger(effectiveYouSeat) && !isTurnPlayer
    ? computeProjectedLegalActions({ statePublic, userId })
    : legalInfo;

  const snapshot = {
    roomId: typeof statePublic.roomId === "string" ? statePublic.roomId : roomId || tableId,
    seats: publicSeats,
    stacks: publicStacks,
    bigBlind: Number.isInteger(statePublic?.bigBlind) && statePublic.bigBlind > 0 ? statePublic.bigBlind : null,
    hand: {
      handId: typeof statePublic.handId === "string" && statePublic.handId.trim() ? statePublic.handId : null,
      status: typeof statePublic.phase === "string" ? statePublic.phase : null,
      round: resolveRoundFromPhase(statePublic.phase),
      dealerSeatNo: Number.isInteger(statePublic.dealerSeatNo) ? statePublic.dealerSeatNo : null
    },
    board: {
      cards: normalizeCards(statePublic.community)
    },
    pot: {
      total: resolvePotTotal(statePublic),
      sidePots: resolveSidePots(statePublic)
    },
    turn: {
      userId: turnIdentity.userId,
      seat: turnIdentity.seat,
      startedAt: turnTimer.startedAt,
      deadlineAt: turnTimer.deadlineAt
    },
    legalActions: {
      seat: Number.isInteger(effectiveYouSeat) ? effectiveYouSeat : null,
      actions: Number.isInteger(effectiveYouSeat) ? normalizeActions(legalInfo.actions) : []
    },
    // Authoritative pre-action action list for a seated viewer who is not
    // acting (e.g. RAISE presence honors reopening rights); empty for the
    // current actor and observers. The browser uses this instead of inferring
    // raising rights from numeric constraints.
    projectedLegalActions: Number.isInteger(effectiveYouSeat) && !isTurnPlayer
      ? { seat: effectiveYouSeat, actions: normalizeActions(constraintsInfo.actions) }
      : { seat: null, actions: [] },
    actionConstraints: {
      toCall: Number.isFinite(constraintsInfo.toCall) ? constraintsInfo.toCall : null,
      minRaiseTo: Number.isFinite(constraintsInfo.minRaiseTo) ? constraintsInfo.minRaiseTo : null,
      maxRaiseTo: Number.isFinite(constraintsInfo.maxRaiseTo) ? constraintsInfo.maxRaiseTo : null,
      maxBetAmount: Number.isFinite(constraintsInfo.maxBetAmount) ? constraintsInfo.maxBetAmount : null,
      minBetAmount: Number.isFinite(constraintsInfo.minBetAmount) ? constraintsInfo.minBetAmount : null
    },
    betThisRoundByUserId: normalizeNumericUserMap(statePublic.betThisRoundByUserId),
    committedByUserId: normalizeNumericUserMap(statePublic.committedByUserId),
    lastBettingRoundActionByUserId: normalizeLastBettingRoundActionByUserId(statePublic.lastBettingRoundActionByUserId),
    private: resolvePrivateBranch({
      state,
      statePublic,
      userId,
      youSeat: effectiveYouSeat,
      stack: Number.isInteger(Number(publicStacks[userId])) ? Number(publicStacks[userId]) : null,
      isBot: coreState?.seatDetailsByUserId?.[userId]?.isBot === true,
      tableStatus
    })
  };

  const showdown = normalizeShowdown(statePublic.showdown);
  if (showdown) {
    const revealedShowdownParticipants = resolveRevealedShowdownParticipants({ statePublic, state });
    if (revealedShowdownParticipants.length > 0) {
      showdown.revealedShowdownParticipants = revealedShowdownParticipants;
    }
    snapshot.showdown = showdown;
  }

  const handSettlement = normalizeHandSettlement(statePublic.handSettlement);
  if (handSettlement) {
    // Installed clients require exactly one all_folded pot and matching payouts.
    // Keep both credits in durable state, expose the return separately on the wire.
    const refund = statePublic.showdown?.potsAwarded?.[1];
    if (showdown?.reason === "all_folded" && showdown.potsAwarded.length === 2 && refund?.returnUserId) {
      const [main] = showdown.potsAwarded;
      showdown.potsAwarded = [main];
      showdown.potAwardedTotal = main.amount;
      handSettlement.payouts = { ...handSettlement.payouts };
      delete handSettlement.payouts[refund.returnUserId];
      handSettlement.uncalledReturn = { userId: refund.returnUserId, amount: refund.amount };
    }
    snapshot.handSettlement = handSettlement;
  }

  return snapshot;
}
