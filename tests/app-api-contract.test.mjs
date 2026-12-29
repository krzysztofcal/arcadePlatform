// #1554: installed apps update whenever they want. Server changes stay additive: these are the fields
// an already-installed Android app reads. Renaming or removing one breaks old APKs; add a new field instead.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import './_setup/xp-test-env.mjs';

const ORIGIN = 'https://arcade.test';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('app-compat: dormant by default, blocks only below an OWNER-set minimum, never leaks errors', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { createAppCompatHandler } = await import('../netlify/functions/app-compat.mjs');
  const db = new PGlite();
  try {
    await db.exec('create role anon;create role authenticated;create role service_role;');
    await db.exec(await read('supabase/migrations/20261216120000_app_compat_policy.sql'));
    let clock = 0, reads = 0;
    const handler = createAppCompatHandler({ now: () => clock, executeSql: async q => { reads++; return (await db.query(q)).rows; } });
    const get = versionCode => handler({ httpMethod: 'GET', headers: { origin: ORIGIN }, queryStringParameters: { versionCode } });
    const body = response => JSON.parse(response.body);

    const unset = await get('17');
    assert.equal(unset.statusCode, 200);
    assert.deepEqual(body(unset), { minSupportedVersionCode: null, supported: true }, 'migration leaves the gate off');
    assert.equal(unset.headers['cache-control'], 'no-store');

    await db.exec('update private.app_compat_policy set min_supported_version_code=20 where singleton');
    assert.equal(body(await get('17')).supported, true, 'a warm instance reuses the value for up to 60 s');
    assert.equal(reads, 1);
    clock += 60_000;
    assert.deepEqual(body(await get('17')), { minSupportedVersionCode: 20, supported: false });
    assert.deepEqual(body(await get('20')), { minSupportedVersionCode: 20, supported: true });
    assert.equal(body(await get('nonsense')).supported, true, 'an unreadable versionCode is never blocked by the server answer');

    const failing = createAppCompatHandler({ executeSql: async () => { throw Object.assign(new Error('relation missing'), { code: '42P01' }); } });
    const down = await failing({ httpMethod: 'GET', headers: { origin: ORIGIN }, queryStringParameters: { versionCode: '17' } });
    assert.equal(down.statusCode, 503);
    assert.deepEqual(JSON.parse(down.body), { error: 'unavailable' });
    assert.equal((await handler({ httpMethod: 'GET', headers: { origin: 'https://evil.invalid' } })).statusCode, 403);
    assert.equal((await handler({ httpMethod: 'POST', headers: { origin: ORIGIN } })).statusCode, 405);
  } finally {
    await db.close();
  }
});

test('profile-onboarding GET keeps the Terms fields installed apps read', async () => {
  const { createOnboardingHandler } = await import('../netlify/functions/profile-onboarding.mjs');
  const id = '11111111-1111-4111-8111-111111111111';
  const handler = createOnboardingHandler({
    verifyGuest: () => ({ ok: false }),
    verifySupabaseJwt: async () => ({ valid: true, userId: id }),
    checkFirstWelcomePending: async () => null,
    beginSql: async fn => fn({ unsafe: async q => q.includes('profile_terms_policy') ? [{ version: '2026-12-15-a5', active: true, variants_enabled: true }] : [] }),
  });
  const response = await handler({ httpMethod: 'GET', headers: { origin: ORIGIN, authorization: 'Bearer test' } });
  assert.equal(response.statusCode, 200);
  const status = JSON.parse(response.body);
  assert.equal(status.version, '2026-12-15-a5');
  assert.equal(status.required, true);
  assert.equal(status.current, false);
  assert.ok(Array.isArray(status.avatarVariants));
  for (const key of ['termsUrl', 'privacyUrl']) assert.equal(typeof status[key], 'string', key);
});

test('Terms link: local file when bundled, the same version online when the APK lacks it, web unchanged', async () => {
  const source = await read('js/profile-onboarding.js');
  const fn = source.slice(source.indexOf(' function termsHref('), source.indexOf('\n }\n', source.indexOf(' function termsHref(')) + 3);
  const make = win => new Function('window', fn + '\nreturn termsHref;')(win);
  const app = { MOBILE_POKER_CONFIG: { apiOrigin: 'https://play.kcswh.pl' }, MOBILE_POKER_LEGAL: { terms: ['2026-12-10-a4'] } };
  assert.equal(make(app)('2026-12-10-a4', 'pl'), '/legal/terms.2026-12-10-a4.pl.html');
  assert.equal(make(app)('2026-12-15-a5', 'en'), 'https://play.kcswh.pl/legal/terms.2026-12-15-a5.en.html');
  assert.equal(make(app)('../x?', 'en'), '/legal/terms.../x?.en.html', 'unsafe versions never leave the app');
  assert.equal(make({})('2026-12-15-a5', 'pl'), '/legal/terms.2026-12-15-a5.pl.html', 'web keeps the relative link');
});

async function runGate({ answer, online = true, stored = null, versionCode = 17 }) {
  const source = await read('mobile/poker/runtime.js');
  const body = source.slice(source.indexOf('  var PLAY_IDS'), source.indexOf("  document.addEventListener('DOMContentLoaded'"));
  const appended = [], logs = [], requests = [], storage = new Map(stored ? [['mobilePokerCompatOk', stored]] : []);
  const node = () => ({ attrs: {}, children: [], setAttribute(k, v) { this.attrs[k] = v; }, appendChild(c) { this.children.push(c); }, focus() {} });
  const document = { documentElement: { lang: 'pl' }, getElementById: id => appended.find(n => n.id === id) || null, createElement: node, body: { appendChild: n => appended.push(n) } };
  const window = {
    MOBILE_POKER_BUILD: { versionCode },
    fetch: async (url, options) => { requests.push({ url, options }); if (answer instanceof Error) throw answer; return { ok: answer.status === 200, json: async () => answer.body }; },
  };
  const sessionStorage = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) };
  const run = new Function('window', 'document', 'navigator', 'sessionStorage', 'bound', 'config', 'klog', body + '\nreturn checkAppCompat;');
  run(window, document, { onLine: online }, sessionStorage, { channel: 'production' }, { apiOrigin: 'https://play.kcswh.pl' }, k => logs.push(k))();
  await new Promise(resolve => setTimeout(resolve, 10));
  return { screen: appended.find(n => n.id === 'mobileUpdateRequired'), requests, storage, logs };
}

test('app gate: unset, errors and offline never block; a minimum above this build shows the PL/EN update screen', async () => {
  const off = await runGate({ answer: { status: 200, body: { minSupportedVersionCode: null, supported: true } } });
  assert.equal(off.screen, undefined);
  assert.equal(off.requests[0].url, 'https://play.kcswh.pl/.netlify/functions/app-compat?versionCode=17');
  assert.equal(off.storage.get('mobilePokerCompatOk'), '17', 'one check per app session');
  assert.equal((await runGate({ answer: { status: 200, body: {} }, stored: '17' })).requests.length, 0);
  assert.equal((await runGate({ answer: { status: 503, body: { error: 'unavailable' } } })).screen, undefined);
  assert.equal((await runGate({ answer: new Error('network') })).screen, undefined);
  assert.equal((await runGate({ answer: { status: 200, body: { minSupportedVersionCode: 99 } }, online: false })).requests.length, 0);
  assert.equal((await runGate({ answer: { status: 200, body: { minSupportedVersionCode: 17 } } })).screen, undefined);

  const blocked = await runGate({ answer: { status: 200, body: { minSupportedVersionCode: 18, supported: false } } });
  assert.ok(blocked.screen, 'update screen shown');
  assert.equal(blocked.storage.has('mobilePokerCompatOk'), false, 'a blocked build asks again on every page');
  const [title, , play, offline] = blocked.screen.children;
  assert.equal(title.textContent, 'Zaktualizuj aplikację');
  assert.equal(play.href, 'https://play.google.com/store/apps/details?id=pl.kcswh.arcadepoker');
  assert.equal(offline.href, '/poker/offline/play.html', 'Offline Poker stays reachable');
});

test('Poker missions expose the Android progress, reset and payout fields', async () => {
  const { createPokerMissionsHandler } = await import('../netlify/functions/poker-missions.mjs');
  const row = { slot: 2, kind: 'showdowns', difficulty: 'medium', progress: 4, target: 4,
    param: 0, reward: 100, completed_at: new Date(), claimed_at: null };
  const handler = createPokerMissionsHandler({
    env: { CHIPS_ENABLED: '1' },
    verifySupabaseJwt: async () => ({ valid: true, userId: '11111111-1111-4111-8111-111111111111' }),
    assertAccountActive: async () => {},
    beginSql: fn => fn({ unsafe: async q => {
      if (q.includes('poker_mission_settings')) return [{ enabled: true, all_bonus: 100, daily_cap: 400 }];
      if (q.includes('clock_timestamp() as now')) return [{ now: '2026-12-16T13:00:00Z' }];
      if (q.includes('as total')) return [{ total: 0 }];
      if (q.includes('from public.poker_mission_days')) return [row];
      return [];
    } }),
    postTransaction: async () => ({ transaction: { id: 'receipt' }, account: { balance: 499 } })
  });
  const call = async httpMethod => {
    const response = await handler({ httpMethod, headers: { origin: ORIGIN, authorization: 'Bearer test' }, body: '{"slot":2}' });
    assert.equal(response.statusCode, 200);
    return JSON.parse(response.body);
  };
  const status = await call('GET');
  assert.equal(status.enabled, true);
  assert.equal(status.day, '2026-12-16');
  assert.equal(status.resetsAt, '2026-12-17T00:00:00.000Z');
  const mission = status.missions[0];
  for (const field of ['slot', 'kind', 'progress', 'target', 'reward', 'param']) assert.equal(mission[field], row[field]);
  assert.ok(mission.completed && mission.claimed === false);
  assert.equal(status.allBonus.reward, 100);
  assert.equal(status.allBonus.claimable, false);
  assert.equal(status.allBonus.claimed, false);
  const payment = await call('POST');
  assert.equal(payment.claimed, true);
  assert.equal(payment.amount, 100);
  assert.equal(payment.account.balance, 499);
});

test('profile-public keeps its fields for installed apps; achievements are additive and absent when off or unavailable (#803)', async () => {
  const { createProfilePublicHandler } = await import('../netlify/functions/profile-public.mjs');
  const id = '11111111-1111-4111-8111-111111111111';
  const base = { env: { PUBLIC_PROFILES_ENABLED: '1' }, publicProfilesSwitch: async () => true, verifySupabaseJwt: async () => ({ valid: true, userId: id }), allowPublicRead: async () => true,
    findPublicProfile: async () => ({ userId: id, handle: 'player-1', displayName: 'Player 1', avatarVariant: 'fox-blue', publicProfileBlocked: false }),
    attachPublishedPhotos: async (list) => list, getUserXpTotal: async () => 120 };
  const event = { httpMethod: 'GET', headers: { origin: ORIGIN, authorization: 'Bearer t' }, queryStringParameters: { handle: 'player-1' } };
  const offRes = await createProfilePublicHandler({ ...base, readPublicAchievements: async () => null })(event);
  const onRes = await createProfilePublicHandler({ ...base, readPublicAchievements: async () => [{ code: 'first_win', icon: '🏆', name: { en: 'First win', pl: 'Pierwsza wygrana' }, unlockedAt: '2026-12-16T12:00:00.000Z' }] })(event);
  assert.equal(offRes.statusCode, 200);
  assert.equal(onRes.statusCode, 200);
  const off = JSON.parse(offRes.body);
  const on = JSON.parse(onRes.body);
  // The installed-app contract (as on main before #803): exactly these fields for this sample.
  const expected = { handle: 'player-1', displayName: 'Player 1', avatar: { type: 'default', variant: 'fox-blue' }, xp: 120, level: off.level };
  assert.deepEqual(off, expected);
  assert.ok(Number.isInteger(off.level) && off.level >= 1);
  const { achievements, achievementsCount, ...onBase } = on;
  assert.deepEqual(onBase, expected, 'enabling achievements adds fields only');
  assert.equal('achievements' in off || 'achievementsCount' in off, false);
  assert.equal(achievementsCount, achievements.length);
  assert.deepEqual(Object.keys(achievements[0]).sort(), ['code', 'icon', 'name', 'unlockedAt']);
});

test('fold settlement keeps a single winning pot for installed clients and exposes the refund separately', async () => {
  const { projectRoomCoreSnapshot } = await import('../ws-server/poker/read-model/room-core-snapshot.mjs');
  const { buildStateSnapshotPayload } = await import('../ws-server/poker/read-model/state-snapshot.mjs');
  const { materializeShowdownAndPayout } = await import('../ws-server/poker/snapshot-runtime/poker-materialize-showdown.mjs');
  const seats = [{ userId: 'a', seatNo: 1 }, { userId: 'b', seatNo: 2 }];
  const { nextState } = materializeShowdownAndPayout({
    state: { phase: 'PREFLOP', handId: 'h', seats, pot: 22, foldedByUserId: { a: true },
      contributionsByUserId: { a: 20, b: 2 }, stacks: { a: 80, b: 98 } }
  });
  const tableSnapshot = projectRoomCoreSnapshot({ coreState: { pokerState: nextState }, members: [], userId: 'a', youSeat: 1 });
  const payload = buildStateSnapshotPayload({ tableSnapshot, userId: 'a' });
  for (const snapshot of [tableSnapshot, payload.public]) {
    assert.equal(snapshot.showdown.potAwardedTotal, 4);
    assert.deepEqual(snapshot.showdown.potsAwarded, [{ amount: 4, winners: ['b'], eligibleUserIds: ['b'] }]);
    assert.deepEqual(snapshot.handSettlement.payouts, { b: 4 });
    assert.deepEqual(snapshot.handSettlement.uncalledReturn, { userId: 'a', amount: 18 });
    assert.deepEqual(snapshot.stacks, { a: 98, b: 102 });
  }
  assert.deepEqual(nextState.handSettlement.payouts, { a: 18, b: 4 });
});

test('referrals: public discovery, strict methods, input, auth and rate limits', async () => {
  const {createReferralHandler} = await import('../netlify/functions/poker-referrals.mjs');
  let admissions = false;
  const handler = createReferralHandler({
    origin:ORIGIN, verify:async()=>({valid:false}), allow:async event=>event.httpMethod==='GET',
    isSwitchEnabled:async()=>admissions, beginSql:()=>{throw new Error('unexpected database use');}
  });
  const call = (httpMethod, body, headers={origin:ORIGIN}) => handler({httpMethod,body:JSON.stringify(body),headers});
  for (const withToken of [false,true]) {
    const throttled=createReferralHandler({origin:ORIGIN,verify:async()=>({valid:true,userId:'test'}),
      allow:async(event,id)=>withToken && !id,beginSql:()=>{throw new Error('unexpected database use');}});
    assert.equal((await throttled({httpMethod:'GET',headers:withToken?{authorization:'Bearer test'}:{}})).statusCode,429);
  }
  const get = await call('GET');
  assert.equal(get.headers['cache-control'],'no-store');
  assert.deepEqual(JSON.parse(get.body),{enabled:false});
  admissions=true;
  assert.deepEqual(JSON.parse((await call('GET')).body),{enabled:true});
  assert.equal((await call('GET',null,{origin:'https://invalid.invalid'})).statusCode,403);
  assert.equal((await call('OPTIONS')).statusCode,204);
  assert.equal((await call('DELETE')).statusCode,405);
  const intent={action:'intent',code:'x'.repeat(22)};
  assert.equal((await call('POST',{...intent,userId:'other'})).statusCode,400);
  assert.equal((await call('POST',{...intent,code:'bad'})).statusCode,400);
  assert.equal((await call('POST',intent)).statusCode,429);
  const preparation={action:'prepare',ticket:'a'.repeat(43),email:'test@example.test'};
  assert.equal((await call('POST',preparation)).statusCode,429);
  assert.equal((await call('POST',{...preparation,email:'bad'})).statusCode,400);
  const bind={httpMethod:'POST',headers:{origin:ORIGIN},body:JSON.stringify({action:'bind',ticket:'a'.repeat(43)})};
  assert.equal((await createReferralHandler({origin:ORIGIN,allow:async()=>true})(bind)).statusCode,401);
  for (const allowIp of [false,true]) {
    const order=[];
    const limited=createReferralHandler({origin:ORIGIN,
      allow:async(event,id)=>{order.push(id?'account':'ip');return !id && allowIp;},
      verify:async()=>{order.push('verify');return {valid:true,userId:'test'};},
      beginSql:()=>{throw new Error('unexpected database use');}});
    const response=await limited({...bind,headers:{authorization:'Bearer test'}});
    assert.equal(response.statusCode,429);
    assert.deepEqual(order,allowIp?['ip','verify','account']:['ip']);
  }
  assert.equal((await call('GET',null,{authorization:'Bearer invalid'})).statusCode,401);
});

test("Classic-only clients cannot mistake a simultaneous Cup registration for a refundable Classic seat", async () => {
  const { fixture, U } = await import("./_setup/poker-tournament-fixture.mjs");
  const { ensureNextSlot, readTournamentSummary, registerForTournament, unregisterFromTournament } =
    await import("../netlify/functions/_shared/poker-tournaments.mjs");
  const f = await fixture({ balance: 5000 });
  try {
    for (const migration of ["20261218000622_poker_special_cycle", "20261218002152_poker_event_calendar"]) {
      await f.db.exec(await readFile(new URL("../supabase/migrations/" + migration + ".sql", import.meta.url), "utf8"));
    }
    const classic = await f.setOpenSlot(600);
    const start = new Date(classic.slot_at).toISOString().slice(0, 16);
    await f.db.query("update public.poker_tournaments set slot_at = date_trunc('minute',slot_at)");
    const cup = { kind: "CUP_GOLD", name: "Gold Cup", enabled: true, theme: "royal", start, zone: "UTC",
      repeat: "once", registrationMinutes: 30, entryCh: 2500, firstPercent: 70, qualifyingDays: 0 };
    await f.db.query("update private.tournament_settings set event_calendar = $1::jsonb", [JSON.stringify([cup])]);
    await f.run(tx => ensureNextSlot(tx));
    const summary = n => f.run(tx => readTournamentSummary(tx, { userId: U(n) }));
    const { next, events } = await summary(1);
    assert.equal(next.entryCh, 100);
    assert.equal(events.find(e => e.kind === cup.kind).slotAt, next.slotAt);
    const buy = (n, extra) => f.run(tx => registerForTournament(tx, {
      userId: U(n), slotAt: next.slotAt, requestKey: "same-start-" + n, ...extra
    }, f.deps));
    const entry = await buy(1, { kind: cup.kind, entryCh: 2500 });
    const mine = (await summary(1)).me;
    assert.equal(mine.balanceCh, 2500);
    const offer = events.find(e => e.kind === cup.kind);
    assert.equal(offer.series.name, "Gold Cup");
    assert.equal(offer.entryCh, 2500);
    assert.equal(offer.remaining, 24);
    const { me: { waiting } } = await f.run(tx => readTournamentSummary(tx, { userId: U(1), waiting: true }));
    assert.equal(waiting.tournamentId, entry.tournamentId);
    assert.equal(waiting.seats, 6);
    assert.equal(waiting.startingStack, 1500);
    assert.deepEqual(waiting.players, [{ seatNo: 1, mine: true, avatar: { type: "default", variant: "default" } }]);
    assert.equal(mine.registeredSlotAt, null);
    assert.equal(mine.entryId, null);
    assert.deepEqual(mine.registration, { kind: cup.kind, slotAt: next.slotAt, entryId: entry.entryId });
    const withdraw = (n, entryId) => f.run(tx => unregisterFromTournament(tx, {
      userId: U(n), requestKey: "legacy-unregister-" + n, entryId
    }, f.deps));
    await assert.rejects(withdraw(1, mine.entryId), { code: "invalid_request" });
    const normal = await buy(2);
    const legacy = (await summary(2)).me;
    assert.equal(legacy.registeredSlotAt, next.slotAt);
    assert.equal(legacy.entryId, normal.entryId);
    await withdraw(2, legacy.entryId);
    assert.equal(await f.bal(U(2)), 5000);
    assert.equal(await f.bal(U(1)), 2500);
    await withdraw(1, mine.registration.entryId);
    assert.equal(await f.bal(U(1)), 5000);
    assert.equal((await summary(1)).me.registration, null);
  } finally { await f.db.close(); }
});

test('WS Leave keeps the rejection and signals a committed exit only after the authoritative write', async () => {
  const { handleLeaveCommand } = await import('../ws-server/poker/handlers/leave.mjs');
  for (const committed of [false, true]) {
    const replies = [];
    await handleLeaveCommand({
      frame: { requestId: 'exit' }, connState: { session: { userId: 'player' } }, tableId: 'cash',
      loadAuthoritativeLeaveExecutor: async () => async () => ({ ok: committed, code: 'state_invalid' }),
      restoreTableFromPersisted: async () => ({ ok: false, code: 'restore_error' }),
      sendCommandResult: (_ws, _conn, payload) => replies.push(payload)
    });
    assert.deepEqual(replies, [{ requestId: 'exit', tableId: 'cash', status: 'rejected',
      reason: committed ? 'restore_error' : 'state_invalid', ...(committed ? { leaveCommitted: true } : {}) }]);
  }
});

test('settled tournament snapshots include the seat awards and personal prize used by Android', async () => {
  const { DEFAULT_TOURNAMENT_RULES } = await import('../shared/poker-domain/tournament.mjs');
  const { createTournamentRuntime } = await import('../ws-server/poker/runtime/tournament-runtime.mjs');
  const { registerTournamentTable, unregisterTournamentTable } = await import('../ws-server/poker/runtime/tournament-registry.mjs');
  const { buildStateSnapshotPayload } = await import('../ws-server/poker/read-model/state-snapshot.mjs');
  const runtime = createTournamentRuntime({ db: {}, tableManager: {} });
  const series = { theme: 'royal', name: 'Gold Cup' };
  const entries = [390, 210, 0, 0, 0, 0].map((prize_ch, i) => ({
    user_id: 'p' + i, seat_no: i + 1, place: i + 1, shared_places: 1, prize_ch
  }));
  registerTournamentTable('cup', { tournamentId: 't', state: 'FINISHED', startedAtMs: Date.now(),
    rules: { ...DEFAULT_TOURNAMENT_RULES, series }, entries });
  try {
    const { tournament } = buildStateSnapshotPayload({
      tableSnapshot: { tableId: 'cup', seats: [] }, userId: 'p1', tournamentRuntime: runtime
    });
    assert.equal(tournament.entryCh, 100);
    assert.deepEqual(tournament.series, series);
    assert.deepEqual(tournament.levels, DEFAULT_TOURNAMENT_RULES.levels);
    assert.equal(tournament.myPrizeCh, 210);
    assert.deepEqual(tournament.standings[1], { seatNo: 2, place: 2, sharedPlaces: 1, prizeCh: 210 });
  } finally { unregisterTournamentTable('cup'); }
});

test('photo status preserves direct Facebook proof semantics for installed clients and adds a separate Auth0 capability', async () => {
  const { googlePhotoStatus } = await import('../netlify/functions/_shared/profile-google-photo.mjs');
  const status = await googlePhotoStatus('00000000-0000-4000-8000-000000000001', {
    env: { GOOGLE_PHOTO_IMPORT_ENABLED: '1', UGC_SAFETY_ENABLED: '1', SUPABASE_URL: 'https://krydukthwdvccggbyjfw.supabase.co' },
    facebookPhotoEnabled: true,
    executeSql: async () => [{ facebook_linked: false, auth0_facebook_linked: true }],
  });
  assert.equal(status.googleLinked, false);
  assert.equal(status.photoProvider, null);
  assert.deepEqual(status.facebook, { linked: false, auth0Linked: true, importEnabled: true, noticeVersion: '2026-12-22-f1' });
  assert.equal('signInOffer' in status, false);
  const extended = await googlePhotoStatus('00000000-0000-4000-8000-000000000001', {
    env: { GOOGLE_PHOTO_IMPORT_ENABLED: '1', UGC_SAFETY_ENABLED: '1' },
    facebookPhotoEnabled: true, signInOfferEnabled: true,
    executeSql: async () => [{ facebook_linked: false, auth0_facebook_linked: true, facebook_answered: false,
      avatar_revision: 1, google_photo_suppressed: false, public_profile_blocked: false }],
  });
  assert.deepEqual(extended, { ...status, avatarRevision: 1, signInOffer: { google: false, facebook: true } });
});

test('rescue contract exposes the displayed amount, claim version, next availability and wallet receipt', async () => {
  const { createPokerRescueHandler } = await import('../netlify/functions/poker-rescue.mjs');
  const row = { balance: '15', next_entry_seq: '5', pending: false, server_now: '2026-12-29T10:00:00Z' };
  const handler = createPokerRescueHandler({
    env: { CHIPS_ENABLED: '1' }, isSwitchEnabled: async () => true,
    verifySupabaseJwt: async () => ({ valid: true, userId: '11111111-1111-4111-8111-111111111111' }),
    beginSql: fn => fn({ unsafe: async q => q.includes('as present') ? [{ present: true, deleting: false }] : [row] }),
    postTransaction: async () => ({ transaction: { id: 'receipt' }, account: { balance: '100' } })
  });
  const call = async body => {
    const response = await handler({ httpMethod: body ? 'POST' : 'GET',
      headers: { origin: ORIGIN, authorization: 'Bearer test' }, body: JSON.stringify(body) });
    assert.equal(response.statusCode, 200);
    assert.equal(response.headers['cache-control'], 'no-store');
    return JSON.parse(response.body);
  };
  const offer = await call();
  assert.equal(offer.enabled, true);
  assert.equal(offer.reason, 'ready');
  assert.equal(offer.target, 100);
  assert.equal(offer.amount, 85);
  assert.equal(offer.remaining, 3);
  assert.match(offer.offerId, /^[0-9a-f]{64}$/);
  const payment = await call({ offerId: offer.offerId });
  assert.equal(payment.claimed, true);
  assert.equal(payment.amount, 85);
  assert.equal(payment.account.balance, 100);
  assert.equal(payment.transactionId, 'receipt');
  row.claimed_at = row.server_now;
  row.daily_count = 3;
  const wait = await call();
  assert.equal(wait.reason, 'limit');
  assert.equal(wait.serverNow, '2026-12-29T10:00:00.000Z');
  assert.equal(wait.nextEligibleAt, '2026-12-30T00:00:00.000Z');
  assert.equal(wait.offerId, undefined);
});

test('live table: Android and web have independent 3D switches and distinct boolean contracts', async () => {
  const { createPokerTable3dHandler } = await import('../netlify/functions/poker-table3d.mjs');
  const get = async (platform, enabledName, valid = true) => {
    const calls = [];
    const handler = createPokerTable3dHandler({
      verifySupabaseJwt: async () => ({ valid, userId: 'player' }),
      featureSwitches: { isEnabled: async name => {
        calls.push(name);
        if (enabledName === 'error') throw new Error('test');
        return name === enabledName;
      } }
    });
    const result = await handler({
      httpMethod: 'GET', headers: { origin: ORIGIN, authorization: 'Bearer test' },
      queryStringParameters: platform ? { platform } : {}
    });
    assert.equal(result.statusCode, valid ? 200 : 401);
    assert.deepEqual(calls, valid ? [platform === 'android' ? 'poker_table_3d_android' : 'poker_table_3d'] : []);
    return JSON.parse(result.body);
  };
  await get('android', 'poker_table_3d_android', false);
  assert.deepEqual(await get('android', 'poker_table_3d_android'), { androidEnabled: true });
  assert.deepEqual(await get('android', 'poker_table_3d'), { androidEnabled: false });
  assert.deepEqual(await get('android', 'error'), { androidEnabled: false });
  assert.deepEqual(await get(null, 'poker_table_3d_android'), { enabled: false });
  assert.deepEqual(await get(null, 'poker_table_3d'), { enabled: true });
});
