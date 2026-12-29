import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import postgres from 'postgres';
import { postTransaction } from '../netlify/functions/_shared/chips-ledger.mjs';
import { evaluatePending } from '../netlify/functions/_shared/poker-referrals.mjs';
import { claimMission, readMissions } from '../netlify/functions/poker-missions.mjs';
import { claimBonusCampaign, tryFirstWelcome } from '../netlify/functions/_shared/bonus-campaigns.mjs';
import { claimWelcomeBonus } from '../netlify/functions/_shared/welcome-bonus.mjs';
import { acceptTerms } from '../shared/profile-terms.mjs';
import { createBonusCampaign, setBonusCampaignStatus } from '../netlify/functions/admin-bonus-campaigns.mjs';

const dbUrl = process.env.CHIPS_MIGRATIONS_TEST_DB_URL;
function gate() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}

test('Daily campaign PostgreSQL row lock, ledger replay and receipt rollback', { skip: !dbUrl, timeout: 30000 }, async (t) => {
  const target = new URL(dbUrl);
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(target.hostname), 'requires local disposable PostgreSQL');
  assert.match(target.pathname, /_test$/);
  const sql = postgres(dbUrl, { max: 4 });
  t.after(() => sql.end({ timeout: 1 }));
  const userId = randomUUID();
  await sql`insert into auth.users (id, created_at, is_anonymous) values (${userId}, '2025-01-01', false)`;
  const create = async () => {
    const code = 'daily-test-' + randomUUID();
    const rows = await sql`insert into public.bonus_campaigns
      (code,title,campaign_type,amount,status,starts_at,eligibility_type,eligibility_config,claim_policy,max_total_claims)
      values (${code},'Daily Test','poker_daily',25,'active','2025-01-01','all_accounts',
        '{"daily_rewards":[25,50,100,200]}'::jsonb,'daily',null) returning id`;
    return { id: rows[0].id, code };
  };
  const deps = { executeSql: (q,p) => sql.unsafe(q,p), beginSql: (fn) => sql.begin(fn) };

  const configured = await createBonusCampaign({ code: 'daily-admin-' + randomUUID(), title: 'Daily Admin',
    campaignType: 'poker_daily', amount: 25, startsAt: '2025-01-01T00:00:00Z',
    eligibilityType: 'all_accounts', claimPolicy: 'daily', maxTotalClaims: null,
    eligibilityConfig: { daily_rewards: [25,50,100,200] } }, userId, deps.executeSql);
  assert.deepEqual(configured.eligibilityConfig.daily_rewards, [25,50,100,200]);
  await setBonusCampaignStatus(configured.id, 'active', deps.executeSql, deps.beginSql);

  // Both preflights succeed before either enters its real payout transaction.
  const daily = await create();
  const ready = gate();
  let entrants = 0;
  const concurrent = { ...deps, beginSql: async (fn) => {
    if (++entrants === 2) ready.resolve();
    await ready.promise;
    return sql.begin(fn);
  } };
  const claims = await Promise.all([claimBonusCampaign(userId,daily.code,concurrent), claimBonusCampaign(userId,daily.code,concurrent)]);
  assert.equal(claims.filter((claim) => claim.claimed).length, 1);
  assert.equal(claims.filter((claim) => claim.alreadyClaimed && !claim.claimed).length, 1);
  const evidence = await sql`select bc.metadata, sum(e.amount)::bigint as net, count(e.id)::int as entries
    from public.bonus_claims bc join public.chips_entries e on e.transaction_id=bc.transaction_id
    where bc.campaign_id=${daily.id} group by bc.id`;
  assert.equal(evidence.length, 1);
  assert.equal(Number(evidence[0].net), 0);
  assert.equal(evidence[0].entries, 2);
  assert.equal(evidence[0].metadata.streak_day, 1);

  // End holds the actual campaign row while a claim with successful preflight waits.
  const ending = await create();
  const locked = gate();
  const release = gate();
  const attempting = gate();
  let endTask;
  t.after(() => release.resolve());
  const denied = claimBonusCampaign(userId, ending.code, { ...deps, beginSql: async (fn) => {
    endTask = sql.begin(async (tx) => {
      await tx`update public.bonus_campaigns set status='ended' where id=${ending.id}`;
      locked.resolve();
      await release.promise;
    });
    await locked.promise;
    return sql.begin(async (tx) => {
      const [{ pid }] = await tx`select pg_backend_pid() as pid`;
      attempting.resolve(pid);
      return fn(tx);
    });
  } });
  const pid = await attempting.promise;
  const deadline = Date.now() + 10000;
  while (true) {
    const [{ blocked }] = await sql`select cardinality(pg_blocking_pids(${pid})) > 0 as blocked`;
    if (blocked) break;
    assert.ok(Date.now() < deadline, 'claim must wait on End row lock');
    await new Promise((resolve) => setImmediate(resolve));
  }
  release.resolve();
  await endTask;
  assert.equal((await denied).reason, 'campaign_inactive');
  assert.equal((await sql`select id from public.bonus_claims where campaign_id=${ending.id}`).length, 0);

  // The real ledger write must disappear if its receipt cannot be written.
  const failing = await create();
  const [{ balance: before }] = await sql`select balance from public.chips_accounts where user_id=${userId}`;
  await assert.rejects(claimBonusCampaign(userId, failing.code, { ...deps, beginSql: (fn) => sql.begin((tx) => fn(new Proxy(tx, { get(target, key) {
    if (key === "unsafe") return (q,p) => q.includes("insert into public.bonus_claims") ? Promise.resolve([]) : target.unsafe(q,p);
    return Reflect.get(target, key);
  } }))) }), /bonus_claim_write_failed/);
  const [{ balance: after }] = await sql`select balance from public.chips_accounts where user_id=${userId}`;
  assert.equal(after, before);
  assert.equal((await sql`select id from public.chips_transactions where metadata->>'campaign_code'=${failing.code}`).length, 0);
  assert.equal((await sql`select transaction_id from public.chips_transaction_idempotency where idempotency_key like ${'bonus:' + failing.code + ':%'}`).length, 0);
});

test('Automatic Welcome Bonus PostgreSQL transaction, onboarding survival, and auto vs manual/legacy races', { skip: !dbUrl, timeout: 30000 }, async (t) => {
  const target = new URL(dbUrl);
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(target.hostname), 'requires local disposable PostgreSQL');
  assert.match(target.pathname, /_test$/);
  const sql = postgres(dbUrl, { max: 4 });
  const deps = { executeSql: (q, p = []) => sql.unsafe(q, p), beginSql: (fn) => sql.begin(fn) };
  const [policyBefore] = await sql`select version, active from private.profile_terms_policy where singleton = true`;
  t.after(async () => {
    try {
      if (policyBefore) {
        await sql`update private.profile_terms_policy set version = ${policyBefore.version}, active = ${policyBefore.active} where singleton = true`;
      }
    } finally {
      await sql.end({ timeout: 1 });
    }
  });
  await sql`update private.profile_terms_policy set active = true where singleton = true`;

  const cutoff = '2026-12-14T00:00:00.000Z';
  const createWelcome = async () => {
    const code = 'welcome-test-' + randomUUID();
    const rows = await sql`insert into public.bonus_campaigns
      (code,title,campaign_type,amount,status,starts_at,eligibility_type,eligibility_config,claim_policy,max_total_claims)
      values (${code},'Welcome Test','welcome',500,'active','2025-01-01','created_after',
        '{"created_at_gte":"2025-01-01T00:00:00Z"}'::jsonb,'once',null) returning id`;
    return { id: rows[0].id, code };
  };

  // 1. First eligible onboarding + concurrent manual Claim race -> exactly 1 balanced grant.
  const raceUser = randomUUID();
  await sql`insert into auth.users (id, created_at, is_anonymous) values (${raceUser}, '2026-12-14T01:00:00.000Z', false)`;
  await sql.begin((tx) => acceptTerms(tx, { kind: 'account', id: raceUser }, { version: policyBefore.version, requestId: 'auto-race-req-1' }));
  const raceCampaign = await createWelcome();
  const ready = gate();
  let entrants = 0;
  const raceDeps = {
    ...deps,
    beginSql: async (fn) => {
      if (++entrants === 2) ready.resolve();
      await ready.promise;
      return sql.begin(fn);
    },
  };
  const [autoRes, manualRes] = await Promise.all([
    tryFirstWelcome({
      userId: raceUser,
      requestId: 'auto-race-req-1',
      termsVersion: policyBefore.version,
      env: { CHIPS_ENABLED: '1', WELCOME_AUTO_GRANT_CUTOFF_UTC: cutoff, WELCOME_AUTO_GRANT_CAMPAIGN_CODE: raceCampaign.code },
      ...raceDeps,
    }),
    claimBonusCampaign(raceUser, raceCampaign.code, raceDeps),
  ]);
  const winners = [autoRes.outcome === 'granted', manualRes.claimed === true].filter(Boolean);
  assert.equal(winners.length, 1);
  const raceEvidence = await sql`select bc.transaction_id, sum(e.amount)::bigint as net, count(e.id)::int as entries
    from public.bonus_claims bc join public.chips_entries e on e.transaction_id=bc.transaction_id
    where bc.campaign_id=${raceCampaign.id} and bc.user_id=${raceUser} group by bc.id`;
  assert.equal(raceEvidence.length, 1);
  assert.equal(Number(raceEvidence[0].net), 0);
  assert.equal(raceEvidence[0].entries, 2);
  assert.equal((await sql`select balance::bigint as bal from public.chips_accounts where user_id=${raceUser}`)[0].bal, '500');

  // 2. Concurrent auto-welcome vs legacy claimWelcomeBonus -> at most 1 grant across PROMO_BONUS and WELCOME_BONUS.
  const legacyRaceUser = randomUUID();
  await sql`insert into auth.users (id, created_at, is_anonymous) values (${legacyRaceUser}, '2026-12-14T02:00:00.000Z', false)`;
  await sql.begin((tx) => acceptTerms(tx, { kind: 'account', id: legacyRaceUser }, { version: policyBefore.version, requestId: 'legacy-race-req-1' }));
  const legacyReady = gate();
  let legacyEntrants = 0;
  const legacyRaceDeps = {
    ...deps,
    env: { CHIPS_ENABLED: '1', WELCOME_AUTO_GRANT_CUTOFF_UTC: cutoff, WELCOME_AUTO_GRANT_CAMPAIGN_CODE: raceCampaign.code, WELCOME_BONUS_START_AT: '2025-01-01T00:00:00Z', WELCOME_BONUS_CHIPS: '500' },
    beginSql: async (fn) => {
      if (++legacyEntrants === 2) legacyReady.resolve();
      await legacyReady.promise;
      return sql.begin(fn);
    },
  };
  const [autoLegacyA, legacyB] = await Promise.all([
    tryFirstWelcome({
      userId: legacyRaceUser,
      requestId: 'legacy-race-req-1',
      termsVersion: policyBefore.version,
      ...legacyRaceDeps,
    }),
    claimWelcomeBonus(legacyRaceUser, legacyRaceDeps),
  ]);
  assert.equal([autoLegacyA.outcome === 'granted', legacyB.claimed === true].filter(Boolean).length, 1);
  assert.equal((await sql`select balance::bigint as bal from public.chips_accounts where user_id=${legacyRaceUser}`)[0].bal, '500');

  // 3. Bonus failure keeps committed terms receipt intact and yields pending_recovery with 0 chips.
  const failUser = randomUUID();
  await sql`insert into auth.users (id, created_at, is_anonymous) values (${failUser}, '2026-12-14T03:00:00.000Z', false)`;
  await sql.begin((tx) => acceptTerms(tx, { kind: 'account', id: failUser }, { version: policyBefore.version, requestId: 'fail-welcome-req-1' }));
  const failOutcome = await tryFirstWelcome({
    userId: failUser,
    requestId: 'fail-welcome-req-1',
    termsVersion: policyBefore.version,
    env: { CHIPS_ENABLED: '1', WELCOME_AUTO_GRANT_CUTOFF_UTC: cutoff, WELCOME_AUTO_GRANT_CAMPAIGN_CODE: raceCampaign.code },
    executeSql: deps.executeSql,
    beginSql: (fn) => sql.begin((tx) => fn(new Proxy(tx, {
      get(obj, key) {
        if (key === 'unsafe') return (q, p) => String(q).includes('insert into public.bonus_claims') ? Promise.resolve([]) : obj.unsafe(q, p);
        return Reflect.get(obj, key);
      },
    }))),
  });
  assert.deepEqual(failOutcome, { outcome: 'pending_recovery' });
  assert.equal((await sql`select count(*)::int as n from private.profile_terms_receipts where subject_kind='account' and subject_id=${failUser}`)[0].n, 1);
  assert.equal((await sql`select count(*)::int as n from public.bonus_claims where user_id=${failUser}`)[0].n, 0);

  // 4. Concurrent account-lifecycle lock waits via assertAccountActive instead of failing 40001 in bonus_claims trigger.
  const busyUser = randomUUID();
  await sql`insert into auth.users (id, created_at, is_anonymous) values (${busyUser}, '2026-12-14T04:00:00.000Z', false)`;
  await sql.begin((tx) => acceptTerms(tx, { kind: 'account', id: busyUser }, { version: policyBefore.version, requestId: 'busy-welcome-req-1' }));
  const blockerHeld = gate();
  const releaseBlocker = gate();
  t.after(() => releaseBlocker.resolve());
  const blockerTx = sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtextextended(${'account-lifecycle:' + busyUser}, 0))`;
    blockerHeld.resolve();
    await releaseBlocker.promise;
  });
  await blockerHeld.promise;
  const grantReady = gate();
  const grantPromise = tryFirstWelcome({
    userId: busyUser,
    requestId: 'busy-welcome-req-1',
    termsVersion: policyBefore.version,
    env: { CHIPS_ENABLED: '1', WELCOME_AUTO_GRANT_CUTOFF_UTC: cutoff, WELCOME_AUTO_GRANT_CAMPAIGN_CODE: raceCampaign.code },
    ...deps,
    beginSql: async (fn) => sql.begin(async (tx) => {
      const [{ pid }] = await tx`select pg_backend_pid() as pid`;
      grantReady.resolve(pid);
      return fn(tx);
    }),
  });
  const grantPid = await grantReady.promise;
  const waitDeadline = Date.now() + 10000;
  while (true) {
    const [{ blocked }] = await sql`select cardinality(pg_blocking_pids(${grantPid})) > 0 as blocked`;
    if (blocked) break;
    assert.ok(Date.now() < waitDeadline, 'auto grant must wait on account-lifecycle lock');
    await new Promise((resolve) => setImmediate(resolve));
  }
  releaseBlocker.resolve();
  await blockerTx;
  const busyOutcome = await grantPromise;
  assert.deepEqual(busyOutcome, { outcome: 'granted', code: raceCampaign.code, amount: 500, balance: 500 });
  assert.equal((await sql`select balance::bigint as bal from public.chips_accounts where user_id=${busyUser}`)[0].bal, '500');
  assert.equal((await sql`select count(*)::int as n from public.bonus_claims where user_id=${busyUser}`)[0].n, 1);

  // 5. Cheap permanent SQL statement counter per tryFirstWelcome call (no production log overhead).
  const countWelcomeStatements = (base) => {
    const counts = { statements: 0, txControls: 0 };
    const wrapTx = (tx) => {
      const wrapped = (strings, ...values) => {
        counts.statements += 1;
        return tx(strings, ...values);
      };
      wrapped.unsafe = (q, p = []) => {
        counts.statements += 1;
        return tx.unsafe(q, p);
      };
      wrapped.savepoint = (name, fn) => {
        counts.txControls += 2;
        return tx.savepoint(name, (spTx) => fn(wrapTx(spTx)));
      };
      wrapped.json = (value) => tx.json(value);
      return wrapped;
    };
    return {
      counts,
      deps: {
        executeSql: (q, p = []) => {
          counts.statements += 1;
          return base.executeSql(q, p);
        },
        beginSql: (fn) => {
          counts.txControls += 2;
          return base.beginSql((tx) => fn(wrapTx(tx)));
        },
      },
    };
  };
  const prevDeletionFlag = process.env.ACCOUNT_DELETION_ENABLED;
  try {
    for (const [deletionFlag, maxStatements] of [[undefined, 12], ['1', 19]]) {
      if (deletionFlag === undefined) delete process.env.ACCOUNT_DELETION_ENABLED;
      else process.env.ACCOUNT_DELETION_ENABLED = deletionFlag;
      const measuredUser = randomUUID();
      await sql`insert into auth.users (id, created_at, is_anonymous) values (${measuredUser}, '2026-12-14T05:00:00.000Z', false)`;
      await sql.begin((tx) => acceptTerms(tx, { kind: 'account', id: measuredUser }, { version: policyBefore.version, requestId: `measured-req-${measuredUser}` }));
      const metered = countWelcomeStatements(deps);
      const measuredOutcome = await tryFirstWelcome({
        userId: measuredUser,
        requestId: `measured-req-${measuredUser}`,
        termsVersion: policyBefore.version,
        env: { CHIPS_ENABLED: '1', WELCOME_AUTO_GRANT_CUTOFF_UTC: cutoff, WELCOME_AUTO_GRANT_CAMPAIGN_CODE: raceCampaign.code },
        ...metered.deps,
      });
      assert.deepEqual(measuredOutcome, { outcome: 'granted', code: raceCampaign.code, amount: 500, balance: 500 });
      assert.ok(
        metered.counts.statements <= maxStatements,
        `expected <= ${maxStatements} SQL statements for deletion=${String(deletionFlag)}, got ${metered.counts.statements}`,
      );
      assert.equal((await sql`select balance::bigint as bal from public.chips_accounts where user_id=${measuredUser}`)[0].bal, '500');
    }
  } finally {
    if (prevDeletionFlag === undefined) delete process.env.ACCOUNT_DELETION_ENABLED;
    else process.env.ACCOUNT_DELETION_ENABLED = prevDeletionFlag;
  }
});

test('Poker missions commit once with the deferred campaign guard installed', { skip: !dbUrl }, async (t) => {
  const target = new URL(dbUrl);
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(target.hostname), 'requires local disposable PostgreSQL');
  assert.match(target.pathname, /_test$/);
  const sql = postgres(dbUrl, { max: 2 });
  t.after(() => sql.end({ timeout: 1 }));
  const userId = randomUUID();
  await sql`insert into auth.users (id, is_anonymous) values (${userId}, false)`;
  const [settings] = await sql`select enabled from private.poker_mission_settings where singleton`;
  try {
    await sql`update private.poker_mission_settings set enabled = true where singleton`;
    const { day, missions, allBonus } = await sql.begin(tx => readMissions(tx, userId));
    await sql`update public.poker_mission_days set progress = target, completed_at = now()
      where user_id = ${userId} and day = ${day}`;
    // Reproduce the original failure at COMMIT. The rolled-back receipt must not block a real claim.
    await assert.rejects(sql.begin(tx => claimMission(tx, userId, 1, {
      postTransaction: payload => postTransaction({ ...payload, txType: 'PROMO_BONUS' })
    })), { code: '42501', message: 'Atomic bonus claim required' });

    const claim = slot => sql.begin(tx => claimMission(tx, userId, slot));
    const results = await Promise.allSettled([claim(1), claim(1)]);
    const paid = results.find(r => r.status === 'fulfilled');
    if (!paid) throw results[0].reason;
    assert.equal(results.find(r => r.status === 'rejected')?.reason.code, 'already_claimed');
    for (const slot of [2, 3, 'all']) await claim(slot);
    await assert.rejects(claim('all'), { code: 'already_claimed' });

    const receipts = await sql`
      select r.tx_type, r.replay_completed_at, jsonb_array_length(r.replay_entries) as entries,
             a.balance, (r.replay_transaction->>'id')::uuid = r.transaction_id as matched
      from public.chips_transaction_idempotency r
      join public.chips_accounts a on a.user_id = r.user_id and a.account_type = 'USER'
      where r.user_id = ${userId} and r.idempotency_key like ${'poker-mission:' + userId + ':' + day + ':%'}`;
    assert.equal(receipts.length, 4);
    for (const row of receipts) {
      assert.equal(row.tx_type, 'POKER_MISSION_REWARD');
      assert.ok(row.replay_completed_at && row.matched);
      assert.equal(row.entries, 2);
      assert.equal(Number(row.balance), missions.reduce((sum, m) => sum + m.reward, allBonus.reward));
    }
  } finally {
    await sql`update private.poker_mission_settings set enabled = ${settings.enabled} where singleton`;
  }
});

test('one referral hand pays both wallets with the real deferred campaign guard', { skip: !dbUrl }, async t => {
  const target = new URL(dbUrl);
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(target.hostname), 'requires local disposable PostgreSQL');
  assert.match(target.pathname, /_test$/);
  const sql = postgres(dbUrl, { max: 1 });
  t.after(() => sql.end({ timeout: 1 }));
  const previous = process.env.CHIPS_ENABLED;
  t.after(() => {
    if (previous === undefined) delete process.env.CHIPS_ENABLED;
    else process.env.CHIPS_ENABLED = previous;
  });
  process.env.CHIPS_ENABLED = '1';
  const rollback = new Error('roll back the local auth fixture and test settings');
  await assert.rejects(sql.begin(async tx => {
    // The disposable CI auth stub only supplies id, created_at and is_anonymous.
    await tx`alter table auth.users add column if not exists email_confirmed_at timestamptz,
      add column if not exists deleted_at timestamptz, add column if not exists banned_until timestamptz`;
    const [{ version }] = await tx`update private.profile_terms_policy set active=true where singleton returning version`;
    await tx`update private.referral_settings set grants=true where singleton`;
    const inviter = randomUUID(), invitee = randomUUID();
    for (const id of [inviter, invitee]) {
      await tx`insert into auth.users(id,email_confirmed_at) values(${id},now())`;
      await acceptTerms(tx, { kind:'account', id }, { version, requestId:randomUUID() });
      await tx`insert into public.chips_accounts(user_id,account_type) values(${id},'USER') on conflict do nothing`;
    }
    await tx`insert into private.referral_codes(inviter,code) values(${inviter},'abcdefghijklmnopqrstuv')`;
    const [{ id }] = await tx`insert into private.referral_pairs(inviter,invitee,account_created,verified_at,deadline)
      values(${inviter},${invitee},now(),now(),now()+interval '336 hours') returning id`;
    await tx`select private.referral_record_hand(${invitee},gen_random_uuid(),'1')`;

    // Force COMMIT-time triggers before rolling back the fixture. The former path fails both credits.
    await assert.rejects(tx.savepoint(async sp => {
      await evaluatePending(sp, inviter, payload => postTransaction({ ...payload, txType:'PROMO_BONUS' }));
      await sp`set constraints all immediate`;
    }), { code:'42501', message:'Atomic bonus claim required' });
    assert.equal((await evaluatePending(tx, inviter)).paid, 1);
    await tx`set constraints all immediate`;
    assert.equal((await evaluatePending(tx, inviter)).paid, 0);
    const receipts = await tx`select r.user_id,r.tx_type,a.balance::int as balance,
        jsonb_array_length(r.replay_entries) as entries,r.replay_completed_at
      from private.referral_pairs p join public.chips_transaction_idempotency r
        on r.transaction_id in (p.inviter_tx,p.invitee_tx)
      join public.chips_accounts a on a.user_id=r.user_id and a.account_type='USER'
      where p.id=${id} and p.state='paid'`;
    assert.deepEqual(Object.fromEntries(receipts.map(r => [r.user_id, r.balance])), { [inviter]:1000, [invitee]:500 });
    for (const r of receipts) {
      assert.equal(r.tx_type, 'POKER_REFERRAL_REWARD');
      assert.ok(r.replay_completed_at && r.entries === 2);
    }
    throw rollback;
  }), error => error === rollback);
});
