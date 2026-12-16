// #798: pure per-participant facts for daily missions. Recording happens in one round trip in
// settled-hand-progress.mjs (private.poker_record_settled_hand).
// Pure: what a settled hand means for one participant (research R5/R6).
export function missionHandFacts({ participant, auditMeta }) {
  const payout = Number.isSafeInteger(participant?.payout) ? participant.payout : 0;
  const contribution = Number.isSafeInteger(participant?.contribution) ? participant.contribution : 0;
  const folded = participant?.folded === true;
  const showdown = auditMeta?.reason === "computed" && !folded;
  const winners = Array.isArray(auditMeta?.winners) ? auditMeta.winners : [];
  const soleSurvivor = auditMeta?.reason === "all_folded" && !folded;
  const won = !folded && payout > 0 && payout > contribution && (winners.includes(participant.userId) || soleSurvivor);
  return { won, showdown, net: payout - contribution };
}
