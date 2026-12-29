import { beginSql, klog } from './_shared/supabase-admin.mjs';
import { dueInviters, evaluatePending, referralOrigin } from './_shared/poker-referrals.mjs';

export async function runReferralSweep(begin=beginSql,log=klog,evaluate=evaluatePending) {
  const owners=await begin(async tx=>{
    await tx.unsafe(`delete from private.referral_intents where digest in
      (select digest from private.referral_intents where expires_at<=now() order by expires_at limit 200)`);
    return tx.unsafe(dueInviters);
  });
  const result={qualified:0,paid:0,held:0,failed:0};
  const until=Date.now()+15000;
  for (const {inviter} of owners) {
    if (Date.now()>until) break;
    try {
      const committed=await begin(tx=>evaluate(tx,inviter));
      for (const key of Object.keys(committed)) result[key]+=committed[key];
    } catch {
      result.failed++;
      // One failing inviter must not hold up the queue. Eligibility and the deadline never change here.
      await begin(tx=>tx.unsafe(`update private.referral_pairs set check_at=now()+interval '30 minutes'
        where inviter=$1 and state in ('tracking','qualified') and check_at<=now()`,[inviter]));
    }
  }
  if (result.held) log('referral_reconciliation_required',{held:result.held});
  if (owners.length) log('referral_sweep',result);
  return result;
}

export default async () => {
  if (referralOrigin()!=='https://play.kcswh.pl') return;
  try {
    await runReferralSweep();
  } catch (error) {
    if (error.code!=='42P01') klog('referral_sweep_failed',{});
  }
};
export const config = { schedule:'*/10 * * * *' };
