// Eligibility decides who wins matched chips. The uncalled cap depends on
// everyone who contributed, including players who have already left.
export function foldAwards({ state, winnerUserId, potAmount, stacks, buildSidePots }) {
  const contributionsByUserId = state.contributionsByUserId ?? {};
  const participantUserIds = state.handSeats?.length
    ? state.handSeats.map(seat => seat.userId)
    : Object.keys(contributionsByUserId);
  const pots = buildSidePots({ contributionsByUserId, participantUserIds, eligibleUserIds: [winnerUserId] });
  const refund = pots.find(pot => pot.returnUserId && pot.returnUserId !== winnerUserId);
  const amount = potAmount - (refund?.amount ?? 0);
  const potsAwarded = [{ amount, winners: [winnerUserId], eligibleUserIds: [winnerUserId] }];
  const payouts = { [winnerUserId]: amount };
  if (refund) {
    const owner = refund.returnUserId;
    if (!Object.hasOwn(stacks, owner) || pots.reduce((sum, pot) => sum + pot.amount, 0) !== potAmount) {
      throw new Error("showdown_invalid_uncalled_return");
    }
    potsAwarded.push({ amount: refund.amount, winners: [owner], eligibleUserIds: [owner], returnUserId: owner });
    payouts[owner] = refund.amount;
  }
  return { potsAwarded, payouts };
}
