// The writer and recovery must derive exactly the same durable HAND_SETTLED metadata.
const SETTLEMENT_AUDIT_VERSION = 2;
function normalizeCardCode(value) {
  if (typeof value === "string") {
    const code = value.trim().toUpperCase();
    return /^(10|[2-9TJQKA])[CDHS]$/.test(code) ? code.replace(/^10/, "T") : null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const suit = typeof value.s === "string" ? value.s.trim().toUpperCase() : "";
  if (!/[CDHS]/.test(suit)) {
    return null;
  }
  const rankValue = value.r;
  const rank = typeof rankValue === "number"
    ? (rankValue === 14 ? "A" : rankValue === 13 ? "K" : rankValue === 12 ? "Q" : rankValue === 11 ? "J" : rankValue === 10 ? "T" : String(rankValue))
    : typeof rankValue === "string"
      ? rankValue.trim().toUpperCase().replace(/^10$/, "T")
      : "";
  return /^(?:[2-9TJQKA])$/.test(rank) ? `${rank}${suit}` : null;
}

export function normalizeCardList(cards) {
  if (!Array.isArray(cards)) {
    return [];
  }
  return cards.map(normalizeCardCode).filter(Boolean);
}

function normalizeStringList(values) {
  if (!Array.isArray(values)) {
    return [];
  }
  return values.filter((value) => typeof value === "string" && value.trim()).map((value) => value.trim());
}

function normalizePayoutMap(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value)
      .filter(([userId, amount]) => typeof userId === "string" && userId.trim() && Number.isFinite(Number(amount)))
      .map(([userId, amount]) => [userId.trim(), Number(amount)])
  );
}

export function normalizeAuditString(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

export function normalizeAuditNumber(value) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function normalizeAuditChipAmount(value) {
  const numberValue = normalizeAuditNumber(value);
  return numberValue !== null && Number.isInteger(numberValue) && numberValue >= 0 ? numberValue : null;
}

function hasOwn(value, key) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? Object.prototype.hasOwnProperty.call(value, key)
    : false;
}

function sumAuditAmounts(values) {
  return values.reduce((total, value) => total + value, 0);
}

function normalizePotsAwarded(potsAwarded) {
  if (!Array.isArray(potsAwarded)) {
    return [];
  }
  return potsAwarded
    .filter((pot) => pot && typeof pot === "object" && !Array.isArray(pot))
    .map((pot) => {
      const normalized = {
        amount: Number.isFinite(Number(pot.amount)) ? Number(pot.amount) : 0,
        winners: normalizeStringList(pot.winners),
        eligibleUserIds: normalizeStringList(pot.eligibleUserIds)
      };
      const returnUserId = normalizeAuditString(pot.returnUserId);
      if (returnUserId) normalized.returnUserId = returnUserId;
      return normalized;
    });
}

function buildSettlementAuditDetails({ state, potsAwarded, payoutByUserId }) {
  const flags = new Set();
  const handSeats = Array.isArray(state?.handSeats) ? state.handSeats : [];
  if (handSeats.length === 0) flags.add("HAND_SEATS_MISSING");

  const foldedByUserId = state?.foldedByUserId;
  const contributionsByUserId = state?.contributionsByUserId;
  const stacks = state?.stacks;
  const handStartStacksByUserId = state?.handStartStacksByUserId;
  const participants = [];
  const participantUserIds = new Set();

  for (const seat of handSeats) {
    const userId = normalizeAuditString(seat?.userId);
    const seatNo = Number.isInteger(seat?.seatNo) ? seat.seatNo : null;
    if (!userId || seatNo === null || participantUserIds.has(userId)) {
      flags.add("HAND_SEATS_INVALID");
      continue;
    }
    participantUserIds.add(userId);

    const contribution = normalizeAuditChipAmount(contributionsByUserId?.[userId]);
    const endingStack = normalizeAuditChipAmount(stacks?.[userId]);
    const payout = hasOwn(payoutByUserId, userId)
      ? normalizeAuditChipAmount(payoutByUserId[userId])
      : 0;
    const persistedStartingStack = hasOwn(handStartStacksByUserId, userId)
      ? normalizeAuditChipAmount(handStartStacksByUserId[userId])
      : null;
    let startingStack = persistedStartingStack;

    if (persistedStartingStack === null) {
      flags.add("STARTING_STACK_DERIVED");
      const derivedStartingStack = endingStack !== null && contribution !== null && payout !== null
        ? endingStack + contribution - payout
        : null;
      startingStack = derivedStartingStack !== null && derivedStartingStack >= 0 ? derivedStartingStack : null;
      if (startingStack === null) flags.add("STARTING_STACK_MISSING");
    }
    if (contribution === null) flags.add("CONTRIBUTION_MISSING");
    if (endingStack === null) flags.add("ENDING_STACK_MISSING");
    if (payout === null) flags.add("PAYOUT_INVALID");

    participants.push({
      userId,
      seatNo,
      folded: foldedByUserId?.[userId] === true,
      startingStack,
      endingStack,
      contribution,
      payout
    });
  }

  for (const userId of Object.keys(payoutByUserId)) {
    if (!participantUserIds.has(userId)) flags.add("PAYOUT_USER_NOT_IN_HAND_SEATS");
  }

  let contestablePotTotal = 0;
  let returnedTotal = 0;
  let awardedPotTotal = 0;
  for (const pot of potsAwarded) {
    const amount = normalizeAuditChipAmount(pot.amount);
    if (amount === null) {
      flags.add("POT_AMOUNT_INVALID");
      continue;
    }
    awardedPotTotal += amount;
    const returnUserId = normalizeAuditString(pot.returnUserId);
    if (returnUserId) {
      returnedTotal += amount;
      if (pot.eligibleUserIds.length !== 1 || pot.eligibleUserIds[0] !== returnUserId
        || pot.winners.length !== 1 || pot.winners[0] !== returnUserId) {
        flags.add("RETURN_POT_INVALID");
      }
    } else {
      contestablePotTotal += amount;
    }
  }

  const startingStackTotal = participants.length > 0 && participants.every((participant) => participant.startingStack !== null)
    ? sumAuditAmounts(participants.map((participant) => participant.startingStack))
    : null;
  const endingStackTotal = participants.length > 0 && participants.every((participant) => participant.endingStack !== null)
    ? sumAuditAmounts(participants.map((participant) => participant.endingStack))
    : null;
  const contributionTotal = participants.length > 0 && participants.every((participant) => participant.contribution !== null)
    ? sumAuditAmounts(participants.map((participant) => participant.contribution))
    : null;
  const payoutTotal = Object.values(payoutByUserId).every((amount) => normalizeAuditChipAmount(amount) !== null)
    ? sumAuditAmounts(Object.values(payoutByUserId).map((amount) => normalizeAuditChipAmount(amount)))
    : null;

  let stackConservationDelta = null;
  let potConservationDelta = null;
  let payoutConservationDelta = null;
  if (startingStackTotal !== null && endingStackTotal !== null && contributionTotal !== null && payoutTotal !== null) {
    stackConservationDelta = startingStackTotal - endingStackTotal - contributionTotal + payoutTotal;
  }
  if (contributionTotal !== null) {
    potConservationDelta = contributionTotal - contestablePotTotal - returnedTotal;
  }
  if (payoutTotal !== null) {
    payoutConservationDelta = awardedPotTotal - payoutTotal;
  }

  for (const participant of participants) {
    if ([participant.startingStack, participant.endingStack, participant.contribution, participant.payout].every((value) => value !== null)
      && participant.startingStack !== participant.endingStack + participant.contribution - participant.payout) {
      flags.add("PLAYER_STACK_CONSERVATION_MISMATCH");
    }
  }

  // A transfer to the wrong stack can still balance every conservation delta.
  if (state.showdown?.reason === "all_folded" && contributionTotal !== null && participants.length >= 2) {
    const [top, second] = [...participants].sort((a, b) => b.contribution - a.contribution);
    const winner = state.showdown.winners?.[0];
    const excess = top.userId === winner ? 0 : top.contribution - second.contribution;
    const returns = potsAwarded.filter(pot => pot.returnUserId);
    const expected = new Map([[winner, contributionTotal - excess]]);
    if (excess) expected.set(top.userId, excess);
    const validReturn = excess === 0
      ? returns.length === 0
      : returns.length === 1 && returns[0].returnUserId === top.userId && returnedTotal === excess;
    if (!validReturn || !participants.some(player => player.userId === winner && !player.folded)
      || participants.some(player => player.payout !== (expected.get(player.userId) ?? 0))) {
      flags.add("FOLD_PAYOUT_MISMATCH");
    }
  }

  const deltas = [stackConservationDelta, potConservationDelta, payoutConservationDelta];
  const hasMismatch = deltas.some((delta) => delta !== null && delta !== 0)
    || flags.has("PLAYER_STACK_CONSERVATION_MISMATCH")
    || flags.has("FOLD_PAYOUT_MISMATCH")
    || flags.has("RETURN_POT_INVALID")
    || flags.has("POT_AMOUNT_INVALID");
  const hasIncompleteData = deltas.some((delta) => delta === null)
    || flags.has("HAND_SEATS_MISSING")
    || flags.has("HAND_SEATS_INVALID")
    || flags.has("STARTING_STACK_DERIVED")
    || flags.has("STARTING_STACK_MISSING")
    || flags.has("CONTRIBUTION_MISSING")
    || flags.has("ENDING_STACK_MISSING")
    || flags.has("PAYOUT_INVALID")
    || flags.has("PAYOUT_USER_NOT_IN_HAND_SEATS");

  return {
    participants,
    integrity: {
      status: hasMismatch ? "MISMATCH" : hasIncompleteData ? "INCOMPLETE" : "OK",
      flags: [...flags].sort(),
      startingStackTotal,
      endingStackTotal,
      contributionTotal,
      contestablePotTotal,
      returnedTotal,
      awardedPotTotal,
      payoutTotal,
      stackConservationDelta,
      potConservationDelta,
      payoutConservationDelta
    }
  };
}

export function buildSettlementAuditMeta({ tableId, state }) {
  const handId = typeof state?.handSettlement?.handId === "string" && state.handSettlement.handId.trim()
    ? state.handSettlement.handId.trim()
    : (typeof state?.handId === "string" ? state.handId.trim() : "");
  if (!tableId || !handId || state?.phase !== "SETTLED" || !state?.handSettlement) {
    return null;
  }
  const meta = {
    auditVersion: SETTLEMENT_AUDIT_VERSION,
    tableId,
    handId,
    settledAt: typeof state.handSettlement?.settledAt === "string" ? state.handSettlement.settledAt : null,
    reason: typeof state?.showdown?.reason === "string" ? state.showdown.reason : null,
    communityCards: normalizeCardList(state?.community),
    winners: normalizeStringList(state?.showdown?.winners),
    payoutByUserId: normalizePayoutMap(state?.handSettlement?.payouts),
    potsAwarded: normalizePotsAwarded(state?.showdown?.potsAwarded)
  };
  const details = buildSettlementAuditDetails({
    state,
    potsAwarded: meta.potsAwarded,
    payoutByUserId: meta.payoutByUserId
  });
  meta.participants = details.participants;
  meta.integrity = details.integrity;
  return meta;
}
