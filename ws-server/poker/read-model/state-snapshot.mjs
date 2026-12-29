import { normalizePublicPokerIdentity } from "./public-poker-identity.mjs";

function normalizeSeat(value) {
  return Number.isInteger(value) ? value : null;
}

function normalizeString(value) {
  return typeof value === "string" ? value : "";
}

function normalizeMemberCount(value, members) {
  if (Number.isInteger(value) && value >= 0) {
    return value;
  }
  return members.length;
}

function stableMembers(members) {
  const rows = Array.isArray(members) ? members : [];
  return rows
    .filter((member) => member && typeof member.userId === "string" && Number.isInteger(member.seat))
    .map((member) => ({ userId: member.userId, seat: member.seat }))
    .sort((a, b) => {
      if (a.seat !== b.seat) {
        return a.seat - b.seat;
      }
      return a.userId.localeCompare(b.userId);
    });
}

function normalizeCards(cards) {
  if (!Array.isArray(cards)) {
    return [];
  }
  return cards.filter((card) => typeof card === "string");
}

function normalizeActionList(actions) {
  if (!Array.isArray(actions)) {
    return [];
  }
  return actions.filter((action) => typeof action === "string");
}

function normalizeSeatRows(seats, { publicProfileStorageBaseUrl = "" } = {}) {
  if (!Array.isArray(seats)) {
    return [];
  }
  return seats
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
      if (seat.isBot !== true) {
        const profile = normalizePublicPokerIdentity(seat.profile, { storageBaseUrl: publicProfileStorageBaseUrl });
        if (profile) normalized.profile = profile;
      }
      return normalized;
    });
}

function normalizeStacks(stacks) {
  if (!stacks || typeof stacks !== "object" || Array.isArray(stacks)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(stacks).filter(([userId, amount]) => typeof userId === "string" && userId && Number.isFinite(Number(amount)))
      .map(([userId, amount]) => [userId, Number(amount)])
  );
}

function normalizeNumericUserMap(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value)
      .filter(([userId, amount]) => typeof userId === "string" && userId && Number.isFinite(Number(amount)))
      .map(([userId, amount]) => [userId, Number(amount)])
  );
}

function normalizeTurnTimerField(value) {
  return Number.isFinite(value) ? value : null;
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

function normalizePlayerState(playerState) {
  if (!playerState || typeof playerState !== "object" || Array.isArray(playerState)) {
    return null;
  }
  const allowedStatuses = new Set(["ACTIVE", "OUT_OF_CHIPS", "WAITING_NEXT_HAND", "EJECTION_PENDING", "REMOVED"]);
  const status = typeof playerState.status === "string" ? playerState.status.trim().toUpperCase() : "";
  if (!allowedStatuses.has(status) || !Number.isInteger(playerState.stack) || playerState.stack < 0) {
    return null;
  }
  return {
    status,
    stack: playerState.stack,
    canRebuy: playerState.canRebuy === true
  };
}

export function normalizePrivateBranch(privateBranch, { userId, youSeat }) {
  const base = { userId, seat: youSeat };
  if (!privateBranch || typeof privateBranch !== "object" || Array.isArray(privateBranch)) {
    return base;
  }

  const holeCards = normalizeCards(privateBranch.holeCards);
  const playerState = normalizePlayerState(privateBranch.playerState);
  return {
    ...base,
    holeCards,
    ...(playerState ? { playerState } : {}),
    ...(privateBranch.inactivity && ["pending", "removed"].includes(privateBranch.inactivity.status)
      ? { inactivity: { status: privateBranch.inactivity.status, isSinglePlayer: privateBranch.inactivity.isSinglePlayer === true } } : {})
  };
}

// Both subscription formats must identify tournament play before the first action.
// tableView is a per-recipient registry lookup and returns null for cash tables.
function attachTournamentView(payload, tournamentRuntime, tableId, userId) {
  const view = tournamentRuntime?.tableView(tableId, userId);
  if (view) payload.tournament = view;
}

export function buildTableStatePayload({ tableState, tableSnapshot, userId, tournamentRuntime }) {
  const payload = {
    tableId: tableState.tableId,
    members: Array.isArray(tableState.members) ? tableState.members : []
  };

  attachTournamentView(payload, tournamentRuntime, tableState.tableId, userId);
  if (!tableSnapshot || typeof tableSnapshot !== "object") {
    return payload;
  }

  if (typeof tableSnapshot.roomId === "string" && tableSnapshot.roomId) payload.roomId = tableSnapshot.roomId;
  if (typeof tableSnapshot.status === "string" && tableSnapshot.status) payload.status = tableSnapshot.status;
  if (Number.isInteger(tableSnapshot.stateVersion)) payload.stateVersion = tableSnapshot.stateVersion;
  if (Number.isInteger(tableSnapshot.memberCount)) payload.memberCount = tableSnapshot.memberCount;
  if (Number.isInteger(tableSnapshot.maxSeats)) payload.maxSeats = tableSnapshot.maxSeats;
  if (Number.isSafeInteger(tableSnapshot.buyIn) && tableSnapshot.buyIn > 0) payload.buyIn = tableSnapshot.buyIn;
  if (Number.isInteger(tableSnapshot.youSeat)) payload.youSeat = tableSnapshot.youSeat;
  if (Number.isInteger(tableSnapshot.dealerSeatNo)) payload.dealerSeatNo = tableSnapshot.dealerSeatNo;
  if (Array.isArray(tableSnapshot.seats)) payload.seats = tableSnapshot.seats;
  if (tableSnapshot.stacks && typeof tableSnapshot.stacks === "object" && !Array.isArray(tableSnapshot.stacks)) payload.stacks = tableSnapshot.stacks;
  if (Number.isInteger(tableSnapshot.bigBlind) && tableSnapshot.bigBlind > 0) payload.bigBlind = tableSnapshot.bigBlind;
  if (tableSnapshot.hand && typeof tableSnapshot.hand === "object") {
    payload.hand = { ...tableSnapshot.hand };
    if (!Number.isInteger(payload.hand.dealerSeatNo) && Number.isInteger(tableSnapshot.dealerSeatNo)) {
      payload.hand.dealerSeatNo = tableSnapshot.dealerSeatNo;
    }
  }
  if (tableSnapshot.board && typeof tableSnapshot.board === "object") payload.board = tableSnapshot.board;
  if (tableSnapshot.pot && typeof tableSnapshot.pot === "object") payload.pot = tableSnapshot.pot;
  if (tableSnapshot.turn && typeof tableSnapshot.turn === "object") payload.turn = tableSnapshot.turn;
  if (tableSnapshot.legalActions && typeof tableSnapshot.legalActions === "object") payload.legalActions = tableSnapshot.legalActions;
  if (tableSnapshot.projectedLegalActions && typeof tableSnapshot.projectedLegalActions === "object") payload.projectedLegalActions = tableSnapshot.projectedLegalActions;
  if (tableSnapshot.actionConstraints && typeof tableSnapshot.actionConstraints === "object") payload.actionConstraints = tableSnapshot.actionConstraints;
  if (Array.isArray(tableSnapshot.members)) payload.authoritativeMembers = tableSnapshot.members;
  if (tableSnapshot.showdown && typeof tableSnapshot.showdown === "object") payload.showdown = tableSnapshot.showdown;
  if (tableSnapshot.handSettlement && typeof tableSnapshot.handSettlement === "object") payload.handSettlement = tableSnapshot.handSettlement;
  if (Number.isSafeInteger(tableSnapshot.settlementRevealDueAt) && tableSnapshot.settlementRevealDueAt >= 0) payload.settlementRevealDueAt = tableSnapshot.settlementRevealDueAt;

  // Identyczny bezpieczny kontrakt jak buildStateSnapshotPayload:
  // prywatny branch tylko dla siedzącego usera, hole cards przeciwników nie wyciekają.
  const youSeat = Number.isInteger(tableSnapshot.youSeat) ? tableSnapshot.youSeat : null;
  if (youSeat !== null && typeof userId === "string" && userId) {
    payload.private = normalizePrivateBranch(tableSnapshot?.private, { userId, youSeat });
  }

  return payload;
}

export function buildStateSnapshotPayload({ tableSnapshot, userId, tournamentRuntime, publicProfileStorageBaseUrl = "", settlementRevealDueAt = null }) {
  const tableId = normalizeString(tableSnapshot?.tableId);
  const stateVersion = Number.isInteger(tableSnapshot?.stateVersion) ? tableSnapshot.stateVersion : 0;
  const maxSeats = Number.isInteger(tableSnapshot?.maxSeats) ? tableSnapshot.maxSeats : null;
  const members = stableMembers(tableSnapshot?.members);
  const memberCount = normalizeMemberCount(tableSnapshot?.memberCount, members);
  const youSeat = normalizeSeat(tableSnapshot?.youSeat);

  const table = {
    tableId,
    members,
    memberCount
  };

  if (typeof tableSnapshot?.status === "string" && tableSnapshot.status) {
    table.status = tableSnapshot.status;
  }

  if (maxSeats !== null) {
    table.maxSeats = maxSeats;
  }
  const buyIn = Number(tableSnapshot?.buyIn);
  if (Number.isSafeInteger(buyIn) && buyIn > 0) {
    table.buyIn = buyIn;
  }

  const payload = {
    stateVersion,
    table,
    you: {
      userId,
      seat: youSeat
    },
    public: {
      roomId: normalizeString(tableSnapshot?.roomId) || tableId,
      hand: {
        handId: typeof tableSnapshot?.hand?.handId === "string" ? tableSnapshot.hand.handId : null,
        status: typeof tableSnapshot?.hand?.status === "string" ? tableSnapshot.hand.status : null,
        round: typeof tableSnapshot?.hand?.round === "string" ? tableSnapshot.hand.round : null,
        dealerSeatNo: Number.isInteger(tableSnapshot?.hand?.dealerSeatNo)
          ? tableSnapshot.hand.dealerSeatNo
          : (Number.isInteger(tableSnapshot?.dealerSeatNo) ? tableSnapshot.dealerSeatNo : null)
      },
      board: {
        cards: normalizeCards(tableSnapshot?.board?.cards)
      },
      seats: normalizeSeatRows(tableSnapshot?.seats, { publicProfileStorageBaseUrl }),
      stacks: normalizeStacks(tableSnapshot?.stacks),
      bigBlind: Number.isInteger(tableSnapshot?.bigBlind) && tableSnapshot.bigBlind > 0 ? tableSnapshot.bigBlind : null,
      betThisRoundByUserId: normalizeNumericUserMap(tableSnapshot?.betThisRoundByUserId),
      committedByUserId: normalizeNumericUserMap(tableSnapshot?.committedByUserId),
      pot: {
        total: Number.isFinite(tableSnapshot?.pot?.total) ? tableSnapshot.pot.total : null,
        sidePots: Array.isArray(tableSnapshot?.pot?.sidePots) ? tableSnapshot.pot.sidePots : []
      },
      turn: {
        userId: typeof tableSnapshot?.turn?.userId === "string" ? tableSnapshot.turn.userId : null,
        seat: normalizeSeat(tableSnapshot?.turn?.seat),
        startedAt: normalizeTurnTimerField(tableSnapshot?.turn?.startedAt),
        deadlineAt: normalizeTurnTimerField(tableSnapshot?.turn?.deadlineAt)
      },
      legalActions: {
        seat: normalizeSeat(tableSnapshot?.legalActions?.seat),
        actions: normalizeActionList(tableSnapshot?.legalActions?.actions)
      },
      projectedLegalActions: {
        seat: normalizeSeat(tableSnapshot?.projectedLegalActions?.seat),
        actions: normalizeActionList(tableSnapshot?.projectedLegalActions?.actions)
      },
      actionConstraints: {
        toCall: Number.isFinite(tableSnapshot?.actionConstraints?.toCall) ? Number(tableSnapshot.actionConstraints.toCall) : null,
        minRaiseTo: Number.isFinite(tableSnapshot?.actionConstraints?.minRaiseTo) ? Number(tableSnapshot.actionConstraints.minRaiseTo) : null,
        maxRaiseTo: Number.isFinite(tableSnapshot?.actionConstraints?.maxRaiseTo) ? Number(tableSnapshot.actionConstraints.maxRaiseTo) : null,
        maxBetAmount: Number.isFinite(tableSnapshot?.actionConstraints?.maxBetAmount) ? Number(tableSnapshot.actionConstraints.maxBetAmount) : null,
        minBetAmount: Number.isFinite(tableSnapshot?.actionConstraints?.minBetAmount) ? Number(tableSnapshot.actionConstraints.minBetAmount) : null
      },
      lastBettingRoundActionByUserId: normalizeLastBettingRoundActionByUserId(tableSnapshot?.lastBettingRoundActionByUserId)
    }
  };

  if (youSeat !== null || tableSnapshot?.private?.inactivity) {
    payload.private = normalizePrivateBranch(tableSnapshot?.private, { userId, youSeat });
  }

  const showdown = normalizeShowdown(tableSnapshot?.showdown);
  if (showdown) {
    payload.public.showdown = showdown;
  }

  const handSettlement = normalizeHandSettlement(tableSnapshot?.handSettlement);
  if (handSettlement) {
    const refund = tableSnapshot.handSettlement.uncalledReturn;
    if (showdown?.reason === "all_folded" && typeof refund?.userId === "string" && Number.isSafeInteger(refund.amount) && refund.amount > 0) {
      handSettlement.uncalledReturn = { userId: refund.userId, amount: refund.amount };
    }
    payload.public.handSettlement = handSettlement;
  }

  if (Number.isSafeInteger(settlementRevealDueAt) && settlementRevealDueAt >= 0) {
    payload.public.settlementRevealDueAt = settlementRevealDueAt;
  }

  attachTournamentView(payload, tournamentRuntime, tableId, userId);
  return payload;
}

// Shared by the resume handler and its fundamental regression: never replay old identity.
export async function refreshResumeSnapshot({ tableManager, tableId, userId, reason }) {
  await tableManager.refreshPublicProfiles(tableId, { force: reason === "public_profile_refresh_required" });
  return tableManager.tableSnapshot(tableId, userId);
}
