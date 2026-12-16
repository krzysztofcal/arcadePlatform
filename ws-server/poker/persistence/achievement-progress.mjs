// #803: pure per-participant facts for achievements. Recording happens in one round trip in
// settled-hand-progress.mjs (private.poker_record_settled_hand).
const STRAIGHT_FLUSH = 9;

// Pure (spec FR-000): a won pot is a share of a contested pot (return entries excluded), regardless of net.
export function achievementHandFacts({ userId, participant, showdown, bigBlind }) {
  const pots = Array.isArray(showdown?.potsAwarded) ? showdown.potsAwarded : [];
  const reason = typeof showdown?.reason === "string" ? showdown.reason.trim().toLowerCase() : "";
  const folded = participant?.folded === true;
  let won = false;
  let potShare = 0;
  for (const pot of pots) {
    if (!pot || pot.returnUserId) continue;
    const winners = Array.isArray(pot.winners) ? pot.winners : [];
    if (!winners.includes(userId) || folded) continue;
    won = true;
    const amount = Number.isSafeInteger(pot.amount) ? pot.amount : 0;
    // Same split as the payout: winners are in seat order and the first (amount % n) of them get +1 CH.
    const share = Math.floor(amount / winners.length) + (winners.indexOf(userId) < amount % winners.length ? 1 : 0);
    potShare = Math.max(potShare, share);
  }
  const showdownWin = won && reason === "computed";
  const hand = showdown?.handsByUserId?.[userId];
  const category = showdownWin && Number.isInteger(hand?.category) ? hand.category : 0;
  // The evaluator reports a straight flush's high card in ranks[0] (the A-2-3-4-5 wheel is 5), so a royal is 14.
  const royal = category === STRAIGHT_FLUSH && Array.isArray(hand?.ranks) && hand.ranks[0] === 14;
  return { won, showdownWin, category, royal, potShare: Number.isFinite(bigBlind) && bigBlind > 0 ? potShare : 0 };
}
