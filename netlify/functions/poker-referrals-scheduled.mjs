import { beginSql, klog } from './_shared/supabase-admin.mjs';
import { evaluatePending, referralOrigin, referralSettings } from './_shared/poker-referrals.mjs';

export async function runReferralSweep(begin=beginSql,log=klog) {
  const owners = await begin(async tx => {
    const settings = await referralSettings(tx);
    await tx.unsafe(`delete from private.referral_intents where digest in
      (select digest from private.referral_intents where expires_at<=now() order by expires_at limit 200)`);
    if (!settings.admissions && !settings.grants) {
      const [row] = await tx.unsafe("select 1 from private.referral_pairs where state='tracking' limit 1");
      if (!row) return [];
    }
    return tx.unsafe(`select inviter,
      floor(extract(epoch from (now()-check_at))/60)::int as delay_minutes
      from private.referral_pairs
      where state in ('tracking','qualified') and check_at<=now() and inviter is not null
      order by check_at,id limit 1`);
  });
  // Calculate age in PostgreSQL so deployment clock skew cannot mask backlog.
  const oldestDueMinutes=owners[0]?.delay_minutes ?? 0;
  const result={paid:0,failed:0,held:0,qualified:0,oldestDueMinutes};
  if (oldestDueMinutes>=1440) log('referral_backlog_warning',{oldestDueMinutes});
  for (const id of new Set(owners.map(row=>row.inviter))) {
    try {
      const committed=await begin(tx=>evaluatePending(tx,id));
      result.paid+=committed.paid;
      result.held+=committed.held;
      result.qualified+=committed.qualified;
    }
    catch {
      result.failed++;
      // A failing owner must not starve the entire queue. This never changes eligibility.
      await begin(tx=>tx.unsafe(`update private.referral_pairs set check_at=now()+interval '30 minutes'
        where inviter=$1 and state in ('tracking','qualified') and check_at<=now()`,[id]));
    }
  }
  if (result.held) log('referral_reconciliation_required',{held:result.held});
  if (result.qualified>=5) log('referral_qualification_spike',{qualified:result.qualified});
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
