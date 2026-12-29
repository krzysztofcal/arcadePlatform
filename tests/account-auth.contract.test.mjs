import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { createHash } from "node:crypto";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("account auth UI supports validated signup and Supabase password recovery", async () => {
  const [html, page, auth] = await Promise.all([read("account.html"), read("js/account-page.js"), read("js/auth/supabaseClient.js")]);
  const signup=html.slice(html.indexOf('id="signupForm"'),html.indexOf('</form>',html.indexOf('id="signupForm"')));
  assert.match(signup,/data-i18n="publicProfileSignupNotice"/);
  assert.ok(signup.indexOf('data-i18n="publicProfileSignupNotice"')<signup.indexOf('type="submit"'));
  assert.ok(html.indexOf('id="googleProfileNotice"')<html.indexOf('id="googleSignInButton"'));
  assert.match(page,/setBlockVisibility\(nodes.googleProfileNotice, googleEnabled\)/);
  assert.equal((html.match(/data-i18n="publicProfileSignupNotice"/g)||[]).length,2);
  assert.match(html,/Signed-in users can view your profile/);
  const translations=await read('js/i18n.js');
  assert.match(translations,/Zalogowani użytkownicy mogą zobaczyć Twój profil/);
  assert.match(html, /id="signupPassword"[^>]*minlength="8"/);
  assert.match(html, /id="signupPasswordConfirm"[^>]*minlength="8"/);
  assert.match(html, /id="forgotPasswordButton"/);
  assert.match(html, /id="passwordResetForm"[^>]*hidden/);
  assert.match(html, /id="passwordRecoveryForm"[^>]*hidden/);
  assert.match(page, /password !== passwordConfirm/);
  assert.match(page, /event === 'PASSWORD_RECOVERY'/);
  assert.match(page, /window\.location\.hash = 'accountPanel'/);
  assert.match(auth, /resetPasswordForEmail/);
  assert.match(auth, /updateUser\(\{ password: password \}\)/);
});

test("Supabase auth replays an early PASSWORD_RECOVERY event to a late page listener", async () => {
  const source = await read("js/auth/supabaseClient.js");
  const user = { id: "recovery-user", email: "recovery@example.com" };
  const session = { user, access_token: "token" };
  const document = { readyState: "complete", getElementById: () => null, querySelector: () => null, addEventListener() {}, documentElement: { dataset: {} } };
  const window = {
    document,
    location: { origin: "https://arcade.test", protocol: "https:", search: "", hash: "" },
    SUPABASE_CONFIG: { SUPABASE_URL: "https://stage.supabase.co", SUPABASE_ANON_KEY: "anon" },
    supabase: { createClient: () => ({ auth: {
      getSession: async () => ({ data: { session } }),
      onAuthStateChange(callback) { callback("PASSWORD_RECOVERY", session); return { data: { subscription: { unsubscribe() {} } } }; },
      updateUser: async () => ({ data: { user } }),
    } }) },
  };
  vm.runInNewContext(source, { window, document, Promise, console });
  let replay = null;
  window.SupabaseAuth.onAuthChange((event, replayUser) => { replay = { event, user: replayUser }; });
  await Promise.resolve();
  assert.equal(replay?.event, "PASSWORD_RECOVERY");
  assert.equal(replay?.user?.id, user.id);
  assert.equal(window.SupabaseAuth.isPasswordRecoveryPending(), true);
  await window.SupabaseAuth.updatePassword("new-password-123");
  assert.equal(window.SupabaseAuth.isPasswordRecoveryPending(), false);
});

test("type=recovery URL without a PASSWORD_RECOVERY event does not lock the account UI", async () => {
  const source = await read("js/auth/supabaseClient.js");
  const user = { id: "ordinary-user", email: "ordinary@example.com" };
  const session = { user, access_token: "token" };
  const document = { readyState: "complete", getElementById: () => null, querySelector: () => null, addEventListener() {}, documentElement: { dataset: {} } };
  const window = {
    document,
    location: { origin: "https://arcade.test", protocol: "https:", search: "?type=recovery", hash: "" },
    SUPABASE_CONFIG: { SUPABASE_URL: "https://stage.supabase.co", SUPABASE_ANON_KEY: "anon" },
    supabase: { createClient: () => ({ auth: {
      getSession: async () => ({ data: { session } }),
      onAuthStateChange(callback) { callback("INITIAL_SESSION", session); return { data: { subscription: { unsubscribe() {} } } }; },
    } }) },
  };
  vm.runInNewContext(source, { window, document, Promise, console });
  let replayedRecovery = false;
  window.SupabaseAuth.onAuthChange((event) => { if (event === "PASSWORD_RECOVERY") replayedRecovery = true; });
  await Promise.resolve();
  assert.equal(replayedRecovery, false);
  assert.equal(window.SupabaseAuth.isPasswordRecoveryPending(), false);
  assert.equal((await window.SupabaseAuth.getCurrentUser())?.id, user.id);
});

async function googleHarness({ enabled = true, hash = '', providerEnabled = true, githubEnabled = false, facebookEnabled = false, fetchOk = true, redirectUrl, protocol = 'https:', clientMode = 'ready', sessionPromise, mobilePoker } = {}) {
  const source = await read('js/auth/supabaseClient.js');
  const calls = { oauth: [], navigation: [], history: [], logs: [], fetchCount: 0, mobileOAuth: [] };
  const document = { readyState: 'loading', addEventListener() {} };
  const window = {
    location: { origin: 'https://arcade.test', protocol, pathname: '/account.html', search: '?next=https://evil.test', hash,
      assign(url) { calls.navigation.push(url); } },
    history: { replaceState(_state, _title, url) { calls.history.push(url); } },
    SUPABASE_CONFIG: { SUPABASE_URL: 'https://stage.supabase.co', SUPABASE_ANON_KEY: 'anon', AUTH_GOOGLE_ENABLED: enabled, AUTH_FACEBOOK_AUTH0_ENABLED: facebookEnabled },
    KLog: { log(label, payload) { calls.logs.push({ label, payload }); } },
    supabase: { createClient: () => ({ auth: {
      getSession: () => sessionPromise || Promise.resolve({ data: { session: { user: { id: 'private-user', email: 'private@example.com' }, expires_at: 123 } } }),
      signInWithPassword: async () => ({ data: { session: { user: { id: 'password-user' } } }, error: null }),
      signOut: async () => ({ error: null }),
      signInWithOAuth: async (options) => { calls.oauth.push(options); return { data: { flowId: 'flow-1', url: redirectUrl || `https://stage.supabase.co/auth/v1/authorize?provider=${options.provider}&redirect_to=${encodeURIComponent(options.options.redirectTo)}` + (options.options.queryParams ? '&' + new URLSearchParams({ scopes: options.options.scopes, ...options.options.queryParams }) : '') } }; },
    } }) },
  };
  if (mobilePoker) {
    window.MobilePoker = {
      openOAuth: async (url) => { calls.mobileOAuth.push(url); },
      ...mobilePoker,
    };
  }
  if (clientMode === 'missing') delete window.supabase;
  if (clientMode === 'throws') window.supabase.createClient = () => { throw new Error('SDK failed'); };
  if (clientMode === 'broken') window.supabase.createClient = () => ({ auth: {} });
  if (clientMode === 'session-throws') window.supabase.createClient = () => ({ auth: { getSession() { throw new Error('private SDK error'); } } });
  const fetch = async () => {
    calls.fetchCount += 1;
    return { ok: fetchOk, json: async () => ({ external: { google: providerEnabled, github: githubEnabled, facebook: !facebookEnabled } }) };
  };
  vm.runInNewContext(source, { window, document, Promise, URL, URLSearchParams, fetch, console });
  document.readyState = 'complete';
  return { auth: window.SupabaseAuth, calls, window, document };
}

test('Google login is default-off and does not call SDK when disabled', async () => {
  const { auth, calls } = await googleHarness({ enabled: false });
  assert.equal(auth.isGoogleEnabled(), false);
  await assert.rejects(auth.signInWithGoogle(), /google_unavailable/);
  assert.equal(calls.oauth.length, 0);
});

test('Google redirects only to fixed same-origin account page with basic identity scopes', async () => {
  const { auth, calls } = await googleHarness();
  await auth.signInWithGoogle('https://evil.test/steal');
  assert.equal(calls.oauth[0].provider, 'google');
  assert.equal(calls.oauth[0].options.redirectTo, 'https://arcade.test/account.html');
  assert.equal(calls.oauth[0].options.scopes, 'openid email profile');
  assert.equal(calls.oauth[0].options.skipBrowserRedirect, true);
  assert.equal(calls.navigation.length, 1);
});

test('Unconfigured Google and unsafe authorize URL fail closed without navigation', async () => {
  for (const config of [{ providerEnabled: false }, { redirectUrl: 'https://evil.test/auth/v1/authorize' }, { protocol: 'file:' }]) {
    const { auth, calls } = await googleHarness(config);
    await assert.rejects(auth.signInWithGoogle());
    assert.equal(calls.navigation.length, 0);
  }
});

test('GitHub login caches settings and rejects github_unavailable when disabled', async () => {
  const { auth, calls } = await googleHarness({ enabled: false, githubEnabled: false });
  assert.equal(await auth.isGithubEnabled(), false);
  assert.equal(await auth.isGithubEnabled(), false);
  assert.equal(calls.fetchCount, 1);
  await assert.rejects(auth.signInWithGithub(), /github_unavailable/);
  assert.equal(calls.oauth.length, 0);
  assert.equal(calls.navigation.length, 0);
});

test('GitHub redirects only to fixed same-origin account page and stays off in every APK', async () => {
  const { auth, calls } = await googleHarness({ enabled: false, githubEnabled: true });
  assert.equal(await auth.isGithubEnabled(), true);
  await auth.signInWithGithub();
  assert.equal(calls.fetchCount, 1);
  assert.equal(calls.oauth[0].provider, 'github');
  assert.equal(calls.oauth[0].options.redirectTo, 'https://arcade.test/account.html');
  assert.equal(calls.oauth[0].options.scopes, 'read:user user:email');
  assert.equal(calls.oauth[0].options.skipBrowserRedirect, true);
  assert.equal(calls.navigation.length, 1);

  // WWW only (#1651): the APK never shows the button nor starts a request, with or without the Auth Tab.
  const redirectTo = 'https://play.kcswh.pl/app/auth/callback';
  for (const mobilePoker of [{ nativeGoogle: true, redirectTo }, { redirectTo, async openAuthTab() { throw new Error('must not open'); } }]) {
    const apk = await googleHarness({ enabled: false, githubEnabled: true, mobilePoker });
    assert.equal(await apk.auth.isGithubEnabled(), false);
    await assert.rejects(apk.auth.signInWithGithub(), /^Error: github_unavailable$/);
    assert.deepEqual([apk.calls.fetchCount, apk.calls.oauth.length, apk.calls.mobileOAuth.length, apk.calls.navigation.length], [0, 0, 0, 0]);
  }
});

test('Tampered GitHub authorize URL and settings errors fail closed without navigation', async () => {
  for (const [config, pattern] of [
    [{ githubEnabled: true, redirectUrl: `https://evil.test/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent('https://arcade.test/account.html')}` }, /github_failed/],
    [{ githubEnabled: true, redirectUrl: `https://stage.supabase.co/auth/v1/other?provider=github&redirect_to=${encodeURIComponent('https://arcade.test/account.html')}` }, /github_failed/],
    [{ githubEnabled: true, redirectUrl: `https://stage.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('https://arcade.test/account.html')}` }, /github_failed/],
    [{ githubEnabled: true, redirectUrl: `https://stage.supabase.co/auth/v1/authorize?provider=github&provider=google&redirect_to=${encodeURIComponent('https://arcade.test/account.html')}` }, /github_failed/],
    [{ githubEnabled: true, protocol: 'file:' }, /github_unavailable/],
    [{ githubEnabled: true, fetchOk: false }, /github_failed/],
    [{ githubEnabled: true, redirectUrl: 'https://stage.supabase.co/auth/v1/authorize?provider=github' }, /github_failed/],
    [{ githubEnabled: true, redirectUrl: `https://stage.supabase.co/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent('https://evil.test/account.html')}` }, /github_failed/],
    [{ githubEnabled: true, redirectUrl: `https://stage.supabase.co/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent('https://arcade.test/account.html')}&redirect_to=x` }, /github_failed/],
  ]) {
    const { auth, calls } = await googleHarness(config);
    await assert.rejects(auth.signInWithGithub(), pattern);
    assert.equal(calls.navigation.length, 0);
    assert.equal(calls.mobileOAuth.length, 0);
  }
});

const signedOut = Promise.resolve({ data: { session: null } });

test('Facebook uses only the configured Auth0 connection, independent of the legacy Facebook setting', async () => {
  const hidden = await googleHarness({ sessionPromise: signedOut });
  assert.equal(await hidden.auth.isFacebookEnabled(), false);
  await assert.rejects(hidden.auth.signInWithFacebook(), /facebook_unavailable/);
  assert.equal(hidden.calls.oauth.length, 0);
  const { auth, calls } = await googleHarness({ facebookEnabled: true, sessionPromise: signedOut });
  assert.equal(await auth.isFacebookEnabled(), true);
  await auth.signInWithFacebook();
  assert.equal(calls.oauth[0].provider, 'custom:auth0-facebook');
  assert.equal(calls.oauth[0].options.scopes, 'openid');
  assert.equal(calls.oauth[0].options.queryParams.connection, 'facebook');
  assert.equal(calls.oauth[0].options.skipBrowserRedirect, true);
  assert.equal(calls.oauth[0].options.redirectTo, 'https://arcade.test/account.html');
  assert.equal(calls.navigation.length, 1);
  assert.equal(calls.fetchCount, 0);
  const active = await googleHarness({ facebookEnabled: true });
  await assert.rejects(active.auth.signInWithFacebook(), /facebook_unavailable/);
  assert.equal(active.calls.oauth.length, 0, 'photo confirmation cannot replace the signed-in account');
});

test('Reject mixed Facebook authorization requests without a redirect or legacy retry', async () => {
  const target = 'https://stage.supabase.co/auth/v1/authorize?provider=custom%3Aauth0-facebook&scopes=openid&connection=facebook&redirect_to=https%3A%2F%2Farcade.test%2Faccount.html';
  for (const redirectUrl of [
    target.replace('stage.supabase.co', 'evil.test'), target.replace('authorize', 'other'),
    target.replace('custom%3Aauth0-facebook', 'facebook'), target + '&provider=google',
    target.replace('connection=facebook', 'connection=other'), target + '&connection=other',
    target.replace('scopes=openid', 'scopes=email'), target + '&scopes=openid',
    target.replace('arcade.test', 'evil.test'), target + '&redirect_to=x',
  ]) {
    const { auth, calls } = await googleHarness({ facebookEnabled: true, sessionPromise: signedOut, redirectUrl });
    await assert.rejects(auth.signInWithFacebook(), /facebook_failed/);
    assert.deepEqual([calls.oauth.length, calls.navigation.length, calls.mobileOAuth.length], [1, 0, 0]);
  }
});

test('Only the native bridge enables Facebook in the APK, even with an older browser bridge present', async () => {
  const mobilePoker = { redirectTo: 'https://play.kcswh.pl/app/auth/callback', openAuthTab() { assert.fail(); } };
  const old = await googleHarness({ facebookEnabled: true, mobilePoker });
  assert.equal(await old.auth.isFacebookEnabled(), false);
  await assert.rejects(old.auth.signInWithFacebook(), /facebook_unavailable/);
  const native = await googleHarness({ mobilePoker: { ...mobilePoker, async signInWithFacebook() { throw new Error('auth_cancelled'); } } });
  assert.equal(await native.auth.isFacebookEnabled(), true);
  await assert.rejects(native.auth.signInWithFacebook(), /auth_cancelled/);
  assert.equal(native.calls.oauth.length + native.calls.navigation.length + native.calls.mobileOAuth.length, 0);
});

test('A failed OAuth sign-in shows its message and unlocks every provider button', async () => {
  const source = await read('js/account-page.js');
  const block = source.slice(source.indexOf('  var OAUTH_PROVIDERS = {'), source.indexOf('  function handleSignIn(e){'));
  const run = async (provider, failure, mobile) => {
    const button = () => ({ disabled: false, setAttribute() {}, removeAttribute() {} });
    const nodes = { googleSignIn: button(), githubSignIn: button(), facebookSignIn: button() };
    const fail = () => Promise.reject(failure);
    const statuses = [];
    const context = { nodes, auth: { signInWithGoogle: fail, signInWithGithub: fail, signInWithFacebook: fail }, window: { MobilePoker: mobile },
      deletionReceivedOwnerId: null, t: (key) => key, setStatus: (message, tone) => statuses.push([message, tone]) };
    vm.runInNewContext(`${block}\nthis.start = handleOAuthSignIn;`, context);
    context.start(provider);
    assert.ok(Object.values(nodes).every((node) => node.disabled));
    await new Promise((resolve) => setImmediate(resolve));
    assert.ok(Object.values(nodes).every((node) => !node.disabled), `${provider} buttons stay locked`);
    return statuses.at(-1);
  };
  for (const provider of ['google', 'github', 'facebook']) {
    assert.deepEqual(await run(provider, new Error(`${provider}_failed`)), [`${provider}Failed`, 'error']);
  }
  const native = { signInWithFacebook() {} };
  assert.deepEqual(await run('facebook', new Error('auth_cancelled'), native), ['authCallbackCancelled', 'info']);
  assert.deepEqual(await run('facebook', new Error('FB01'), native), ['facebookAppRequired (FB01)', 'error']);
  assert.deepEqual(await run('facebook', new Error('FB08'), native), ['facebookFailed (FB08)', 'error']);
  assert.deepEqual(await run('facebook', new Error('FB08 private'), native), ['facebookFailed', 'error']);
});

test('A refused password sign-in or signup shows an error, never a success', async () => {
  const source = await read('js/account-page.js');
  const block = source.slice(source.indexOf('  function requireAuthSuccess(res){'), source.indexOf('  function showPasswordReset(show){'));
  const run = async (method, error) => {
    const field = (value) => ({ value, focus() {} });
    const statuses = [], events = [];
    const context = { authBusy: false, deletionReceivedOwnerId: null, setOAuthButtonsBusy() {}, validEmail: () => true, t: (key) => key,
      nodes: { signInEmail: field('a@example.invalid'), signInPass: field('wrong-password'),
        signUpEmail: field('a@example.invalid'), signUpPass: field('wrong-password'), signUpPassConfirm: field('wrong-password') },
      auth: { [method]: async () => ({ data: { user: null, session: null }, error }) },
      window: { PokerEvents: (name) => events.push(name) }, setStatus: (message, tone) => statuses.push([message, tone]) };
    vm.runInNewContext(`${block}\nthis.signIn = handleSignIn; this.signUp = handleSignUp;`, context);
    context[method]({ preventDefault() {} });
    await new Promise((resolve) => setImmediate(resolve));
    return { status: statuses.at(-1), events };
  };
  assert.deepEqual(await run('signIn', { code: 'invalid_credentials', status: 400, message: 'Invalid login credentials' }),
    { status: ['invalidCredentials', 'error'], events: ['poker_sign_in_failed'] });
  assert.deepEqual((await run('signIn', { status: 429 })).status, ['authTooManyAttempts', 'error']);
  assert.deepEqual((await run('signUp', { code: 'unexpected_failure', status: 500 })).status, ['signUpError', 'error']);
});

test('OAuth callback errors are controlled and scrubbed without logging provider text', async () => {
  const { auth, calls } = await googleHarness({ hash: '#error=access_denied&error_description=secret-provider-text' });
  assert.equal(auth.getAuthCallbackError(), 'auth_cancelled');
  await auth.getCurrentUser();
  assert.equal(calls.history.at(-1), '/account.html');
  assert.doesNotMatch(JSON.stringify(calls.logs), /private-user|example.com|expires_at|secret-provider-text/);
});

test('only a successful web social return signals the matching photo owner', async () => {
  for (const [hash, offered] of [['', false], ['#access_token=fake&type=recovery', false],
    ['#error=access_denied', false], ['#access_token=fake&provider_token=example', true]]) {
    const { auth } = await googleHarness({ hash });
    await auth.getCurrentUser();
    assert.equal(auth.returnedFromSocialLogin('private-user'), offered);
    assert.equal(auth.returnedFromSocialLogin('other'), false);
  }
});

test('Token callback history is cleaned after SDK consumption; recovery remains SDK-owned', async () => {
  const { auth, calls } = await googleHarness({ hash: '#access_token=secret&refresh_token=secret&type=recovery' });
  assert.equal(calls.history.length, 0);
  await auth.getCurrentUser();
  assert.equal(calls.history.at(-1), '/account.html');
  assert.doesNotMatch(JSON.stringify(calls.logs), /secret|private-user|example.com/);
});


test('Password recovery callback errors stay generic even with Google disabled', async () => {
  const { auth, calls } = await googleHarness({ enabled: false, hash: '#error=access_denied&error_code=otp_expired&error_description=private-text' });
  assert.equal(auth.getAuthCallbackError(), 'auth_failed');
  await auth.getCurrentUser();
  assert.equal(calls.history.at(-1), '/account.html');
  assert.doesNotMatch(JSON.stringify(calls.logs), /private-text/);
});


test('Unavailable Supabase SDK cleans access/refresh callback without leaking tokens', async () => {
  for (const hash of ['#access_token=secret&refresh_token=secret', '#refresh_token=secret']) {
   for (const clientMode of ['missing', 'throws', 'broken', 'session-throws']) {
    const { auth, calls } = await googleHarness({ clientMode, hash });
    assert.equal(await auth.getCurrentUser(), null);
    assert.equal(calls.history.at(-1), '/account.html');
    assert.doesNotMatch(JSON.stringify(calls.logs), /secret/);
   }
  }
});

test('Starting SDK consumes callback before history cleanup', async () => {
  let finish;
  const sessionPromise = new Promise(resolve => { finish = resolve; });
  const { auth, calls } = await googleHarness({ sessionPromise, hash: '#access_token=secret&refresh_token=secret' });
  const userPromise = auth.getCurrentUser();
  await Promise.resolve();
  assert.equal(calls.history.length, 0);
  finish({ data: { session: { user: { id: 'sdk-user' } } } });
  assert.equal((await userPromise).id, 'sdk-user');
  assert.equal(calls.history.at(-1), '/account.html');
});

test('Successful password login clears old callback failure before later sign-out', async () => {
  const { auth } = await googleHarness({ hash: '#error=server_error' });
  assert.equal(auth.getAuthCallbackError(), 'auth_failed');
  await auth.signIn('password@example.test', 'test-password');
  await auth.signOut();
  assert.equal(auth.getAuthCallbackError(), null);
});


test('Missing SDK during page loading waits for deferred SDK before cleaning callback', async () => {
  const { auth, calls, window, document } = await googleHarness({ clientMode: 'missing', hash: '#access_token=secret&refresh_token=secret' });
  document.readyState = 'loading';
  let onReady;
  document.addEventListener = (event, callback) => { if (event === 'DOMContentLoaded') onReady = callback; };
  const pending = auth.getCurrentUser();
  assert.equal(calls.history.length, 0);
  window.supabase = { createClient: () => ({ auth: { getSession: async () => ({ data: { session: { user: { id: 'late-sdk-user' } } } }) } }) };
  document.readyState = 'interactive';
  onReady();
  assert.equal((await pending).id, 'late-sdk-user');
  assert.equal(calls.history.at(-1), '/account.html');
});

test('Failed password login preserves callback failure until a successful retry', async () => {
  const { auth } = await googleHarness({ hash: '#error=server_error' });
  auth.getClient().auth.signInWithPassword = async () => ({ error: { message: 'invalid credentials' } });
  await auth.signIn('password@example.test', 'invalid-password');
  assert.equal(auth.getAuthCallbackError(), 'auth_failed');
});

async function sessionRaceFixture(deferred = false) {
  let user = { id: 'user-a' }, callback, resolveInitial, reads = 0, clears = 0, profileReads = 0;
  const document = { readyState: 'complete', getElementById: () => null, querySelector: () => null, addEventListener() {}, documentElement: { dataset: {} } };
  const window = { document, location: { origin: 'https://arcade.test', protocol: 'https:', search: '', hash: '' },
    SUPABASE_CONFIG: { SUPABASE_URL: 'https://stage.supabase.co', SUPABASE_ANON_KEY: 'anon' },
    ProfileClient: { clear(){ clears++; }, getMe: async () => { profileReads++; return { displayName: 'Player', avatar: { variant: 'wizard-indigo' } }; } },
    supabase: { createClient: () => ({ auth: {
      getSession(){ if (deferred && reads++ === 0) return new Promise(resolve => { resolveInitial = resolve; }); return Promise.resolve({ data: { session: user ? { user } : null } }); },
      onAuthStateChange(fn){ callback = fn; return { data: { subscription: { unsubscribe(){} } } }; }
    } }) }
  };
  vm.runInNewContext(await read('js/auth/supabaseClient.js'), { window, document, Promise, console });
  const flush = () => new Promise(resolve => setImmediate(resolve));
  await flush();
  return { flush, get clears(){ return clears; }, get profileReads(){ return profileReads; },
    emit(event, next = user){ user = next; callback(event, user ? { user } : null); },
    resolveInitial(){ resolveInitial({ data: { session: { user: { id: 'user-a' } } } }); }
  };
}

test('Auth session refreshes preserve same-user reads and invalidate identity changes', async () => {
  const f = await sessionRaceFixture();
  const baseline = f.clears;
  for (const event of ['INITIAL_SESSION', 'TOKEN_REFRESHED', 'SIGNED_IN']) { f.emit(event); await f.flush(); }
  assert.equal(f.clears, baseline);
  f.emit('SIGNED_IN', { id: 'user-b' }); await f.flush(); assert.equal(f.clears, baseline + 1);
  f.emit('SIGNED_OUT', null); await f.flush(); assert.equal(f.clears, baseline + 2);
});

test('An initial session read cannot overwrite a newer Auth event', async () => {
  const f = await sessionRaceFixture(true);
  f.emit('SIGNED_IN', { id: 'user-b' }); await f.flush(); const reads = f.profileReads;
  f.resolveInitial(); await f.flush(); assert.equal(f.profileReads, reads);
});

async function accountReadFixture(getMe) {
  const source = await read('js/account-page.js');
  // Exercise the actual private async coordinator without a DOM-rendering suite.
  const start = source.indexOf('  async function recordProfileFailure(');
  const coordinatorStart = source.indexOf('  function loadPublicProfile(');
  const fixtureStart = start === -1 ? coordinatorStart : start;
  const end = source.indexOf('\n  function handlePublicProfileSave', start);
  const events = { rendered: [], hidden: 0, errors: 0, logs: [], states: [], access: [], flushes: [] };
  const statusNode = { dataset: { source: 'profile' } };
  const context = vm.createContext({ currentUser: { id: 'user-a' }, publicProfileGeneration: 1, publicProfileInFlight: null, pokerProjectionInFlight: null,
    window: { ProfileClient: { getMe }, SupabaseAuthBridge:{getAccessToken:async()=> 'private-token'}, KLog:{syncAdminAccess(active){events.access.push(active);},flush(force){events.flushes.push(force);}} }, auth:{getCurrentUser:async()=>context.currentUser}, fetch:async()=>({ok:true,json:async()=>({isAdmin:true,userId:context.currentUser.id})}), AbortController,setTimeout,clearTimeout, profileLoadState: 'idle', nodes: { status: statusNode }, getUserKey: user => user?.id,
    renderPublicProfile: profile => events.rendered.push(profile), renderPokerProjection(){}, clearPokerProjection(){},
    setBlockVisibility(){ events.hidden++; }, setStatus(message,tone,source){ if(tone==='error')events.errors++;events.states.push(context.profileLoadState);statusNode.dataset.source=source||'auth'; },
    t: (_, fallback) => fallback, klog: (kind, data) => events.logs.push({ kind, data }), Promise
  });
  vm.runInContext(source.slice(fixtureStart, end), context);
  return { context, events, load: async () => {const value=await vm.runInContext('loadPublicProfile(true)', context);await new Promise(resolve=>setImmediate(resolve));return value;}, loadPoker: () => vm.runInContext('loadPokerProjection(true)', context) };
}
const cancelledRead = () => Object.assign(new Error('stale_identity'), { code: 'stale_identity' });

test('A cancelled profile read retries once and preserves the saved avatar', async () => {
  let calls = 0;
  const f = await accountReadFixture(async () => { if (++calls === 1) throw cancelledRead(); return { avatar: { type: 'default', variant: 'wizard-indigo' } }; });
  await f.load(); assert.equal(calls, 2); assert.equal(f.events.rendered[0].avatar.variant, 'wizard-indigo');
  assert.equal(f.events.hidden, 0); assert.equal(f.events.errors, 0); assert.equal(f.events.logs.length, 0);
});

test('The cancel retry is bounded and genuine profile failures are not retried', async () => {
  let calls = 0; const f = await accountReadFixture(async () => { calls++; throw cancelledRead(); });
  await f.load(); assert.equal(calls, 2); assert.equal(f.events.errors, 0); assert.equal(f.events.hidden, 0);
  let failures = 0; const g = await accountReadFixture(async () => { failures++; throw new Error('server_error'); });
  await g.load(); assert.equal(failures, 1); assert.equal(g.events.errors, 1); assert.equal(g.events.hidden, 1);
});

test('An identity-changed profile request cannot retry or repaint another account', async () => {
  let reject, calls = 0; const f = await accountReadFixture(() => { calls++; return new Promise((_, fail) => { reject = fail; }); });
  const pending = f.load(); f.context.currentUser = { id: 'user-b' }; f.context.publicProfileGeneration++;
  reject(cancelledRead()); await pending; assert.equal(calls, 1); assert.equal(f.events.rendered.length, 0); assert.equal(f.events.errors, 0);
});

test('Account summary starts with a neutral placeholder, never a bot or saved-user guess', async () => {
  const html = await read('account.html'); const avatar = html.match(/<div[^>]*id="accountSummaryAvatar"[^>]*>[\s\S]*?<\/div>/)[0];
  assert.doesNotMatch(avatar, /background-image|bot-female|wizard-indigo/); assert.match(avatar, />AH<\/div>/);
});

test('ProfileClient rejects old responses even after switching A to B and back to A', async () => {
  let userId = 'user-a', release, calls = 0;
  const window = { SupabaseAuth: { getCurrentUser: async () => ({ id: userId }) }, SupabaseAuthBridge: { getAccessToken: async () => 'token' } };
  const document = { dispatchEvent(){} };
  vm.runInNewContext(await read('js/profile-client.js'), { window, document, Promise, URL, Date, CustomEvent: class {},
    fetch: async () => { if (++calls === 1) await new Promise(resolve => { release = resolve; }); return { ok: true, json: async () => ({ displayName: calls === 1 ? 'Old A' : 'Fresh A' }) }; }
  });
  const pending = window.ProfileClient.getMe();
  while (!release) await new Promise(resolve => setImmediate(resolve));
  userId = 'user-b'; window.ProfileClient.clear(); userId = 'user-a'; window.ProfileClient.clear(); release();
  await assert.rejects(pending, error => error.code === 'stale_identity');
  const profile = await window.ProfileClient.getMe(); assert.equal(profile.displayName, 'Fresh A'); assert.equal(calls, 2);
});


test('Account profile renders before a slow Poker projection, and failed Poker stays in its own section', async () => {
  let releasePoker, holdPoker = true; const reads = [];
  const f = await accountReadFixture(async (force, options) => {
    reads.push(options && options.includePoker === true ? 'poker' : 'base');
    if (options && options.includePoker && holdPoker) { await new Promise(resolve => { releasePoker = resolve; }); throw new TypeError('synthetic WS timeout'); }
    return { avatar: { type: 'default', variant: 'wizard-indigo' } };
  });
  const poker = []; f.context.renderPokerProjection = value => poker.push(value);
  const pokerLoad = f.loadPoker(); await f.load();
  assert.deepEqual(reads, ['poker', 'base']); assert.equal(f.events.rendered.length, 1); assert.equal(f.context.profileLoadState, 'success'); assert.equal(poker.length, 0);
  releasePoker(); await pokerLoad;
  assert.deepEqual(poker, [null]); assert.equal(f.events.errors, 0); assert.equal(f.context.profileLoadState, 'success');
  // A throwing Poker renderer is contained: no rejection escapes and the profile state is unchanged.
  holdPoker = false; f.context.renderPokerProjection = () => { throw new TypeError('private render failure'); };
  await f.loadPoker(); assert.equal(f.events.errors, 0); assert.equal(f.events.rendered.length, 1);
});

async function profileClientFixture(respond){
  const requests = [], announced = [];
  const window = { SupabaseAuth: { getCurrentUser: async () => ({ id: 'user-a' }) }, SupabaseAuthBridge: { getAccessToken: async () => 'h.' + Buffer.from(JSON.stringify({ sub: 'user-a' })).toString('base64url') + '.s' } };
  vm.runInNewContext(await read('js/profile-client.js'), { window, document: { dispatchEvent(event){ announced.push(event.type); } }, Promise, URL, Date, CustomEvent: class { constructor(type){ this.type = type; } }, atob: value => Buffer.from(value, 'base64').toString('binary'),
    fetch: async (url, options) => { const entry = { url, method: options.method, body: options.body }; requests.push(entry); await new Promise((resolve, reject) => { entry.release = resolve; entry.fail = reject; }); return respond(entry); } });
  // Bounded wait: a regression that answers without the network fails with a clear assertion instead of hanging.
  const until = async count => { for (let i = 0; i < 200 && requests.length < count; i++) await new Promise(resolve => setImmediate(resolve)); assert.equal(requests.length, count, 'expected a new network read'); };
  return { client: window.ProfileClient, requests, announced, until };
}

test('ProfileClient shares identical in-flight reads, even forced ones, but never across a write or invalidation', async () => {
  let name = 'v1';
  const f = await profileClientFixture(() => ({ ok: true, json: async () => ({ displayName: name }) }));
  const a = f.client.getMe(true), b = f.client.getMe(false), c = f.client.getMe(true, { includePoker: true }), d = f.client.getMe(true, { includePoker: true });
  await f.until(2);
  assert.deepEqual(f.requests.map(r => r.url), ['/.netlify/functions/profile-me', '/.netlify/functions/profile-me?includePoker=1']);
  f.requests[0].release(); f.requests[1].release(); assert.equal(await b, await a); assert.equal(await c, await d);
  const old = f.client.getMe(true); await f.until(3);
  const write = f.client.updateMe({ leaderboardVisible: false }); await f.until(4);
  const afterWrite = f.client.getMe(false); await f.until(5);           // does not join the read started before the write
  const beforeInvalidate = f.client.getMe(true); f.client.invalidate(); const afterInvalidate = f.client.getMe(true); await f.until(6);
  assert.equal(f.requests.filter(r => r.method === 'GET').length, 5);
  for (const r of f.requests) r.release(); await Promise.all([old, write, afterWrite, beforeInvalidate, afterInvalidate]);
});

test('ProfileClient keeps no finished answer, so lost, overlapping or later-applied writes never leave a stale profile', async () => {
  let server = 'old';
  const f = await profileClientFixture(entry => entry.method === 'PATCH' ? { ok: true, json: async () => ({ displayName: JSON.parse(entry.body).leaderboardVisible ? 'A' : 'B' }) } : { ok: true, json: async () => ({ displayName: server }) });
  const read = async (count, expected) => { const p = f.client.getMe(false); await f.until(count); f.requests[count - 1].release(); assert.equal((await p).displayName, expected); };
  await read(1, 'old');
  // Lost response: the server applies the write only after a stale read.
  const lost = f.client.updateMe({ leaderboardVisible: false }); await f.until(2); f.requests[1].fail(new TypeError('connection reset'));
  await assert.rejects(lost, TypeError); await read(3, 'old'); server = 'B'; await read(4, 'B');
  // Overlap: A starts first and lands last on the server; B answers first.
  const writeA = f.client.updateMe({ leaderboardVisible: true }); await f.until(5); const writeB = f.client.updateMe({ leaderboardVisible: false }); await f.until(6);
  f.requests[5].release(); await writeB; f.requests[4].release(); await writeA; server = 'A'; await read(7, 'A');
  // A Google photo action that loses its response but is applied later: only invalidate() is called (by request()).
  f.client.invalidate(); server = 'photo-old'; await read(8, 'photo-old'); server = 'photo-new'; await read(9, 'photo-new');
});

test('ProfileClient announces only answers not older than the newest profileRevision, never a lost or unreadable body (#1312)', async () => {
  let body = 'ok', revision = 1;
  // The revision is the server's at the moment each answer is released.
  const f = await profileClientFixture(() => { const rev = revision; return { ok: true, status: 200, json: async () => { if (body === 'lost') throw new TypeError('body stream lost'); if (body === 'array') return []; return { displayName: 'saved', profileRevision: rev }; } }; });
  const once = async (count, payload) => { const p = f.client.updateMe(payload); await f.until(count); f.requests[count - 1].release(); return p; };
  assert.equal((await once(1, { leaderboardVisible: true })).displayName, 'saved'); assert.deepEqual(f.announced, ['profile:updated']);
  f.announced.length = 0;
  for (const kind of ['lost', 'array']) { body = kind; await assert.rejects(once(f.requests.length + 1, { leaderboardVisible: true }), error => error.code === 'invalid_response'); }
  assert.deepEqual(f.announced, []);
  // Overlap: A is answered by the server first (revision 5), B later (revision 6); B's answer arrives first.
  body = 'ok'; const a = f.client.updateMe({ leaderboardVisible: true }); await f.until(4);
  const b = f.client.updateMe({ leaderboardVisible: false }); await f.until(5);
  revision = 6; f.requests[4].release(); await b; revision = 5; f.requests[3].release(); assert.equal((await a).profileRevision, 5);
  assert.deepEqual(f.announced, ['profile:updated'], 'only the newer answer is announced');
  // A read overtaken by that write is read again once and returns the newer profile.
  const read = f.client.getMe(false); await f.until(6); revision = 4; f.requests[5].release(); await f.until(7); revision = 6; f.requests[6].release();
  assert.equal((await read).profileRevision, 6);
  body = 'lost'; const lost = f.client.getMe(true); await f.until(8); f.requests[7].release(); await assert.rejects(lost, error => error.code === 'invalid_response');
});

test('ProfileClient.publish refuses a profile read for another account and B starts its own revision history (#1312)', async () => {
  let user = 'user-a', rev = 9; const announced = [];
  const window = { SupabaseAuth: { getCurrentUser: async () => ({ id: user }) }, SupabaseAuthBridge: { getAccessToken: async () => 'token' } };
  vm.runInNewContext(await read('js/profile-client.js'), { window, WeakMap, document: { dispatchEvent(event){ announced.push(event.type); } }, Promise, URL, Date, CustomEvent: class { constructor(type){ this.type = type; } },
    fetch: async () => { const r = rev; return { ok: true, json: async () => ({ displayName: user, profileRevision: r }) }; } });
  const client = window.ProfileClient;
  const profileA = await client.getMe(true);
  user = 'user-b'; // the session switched before the module announced A's read
  assert.equal(await client.publish(profileA), false); assert.equal(await client.publish(profileA, 'user-a'), false);
  assert.deepEqual(announced, []);
  client.clear(); rev = 3; const profileB = await client.getMe(true);
  assert.equal(profileB.profileRevision, 3, 'a lower revision of B is not treated as stale');
  assert.equal(await client.publish(profileB), true); assert.deepEqual(announced, ['profile:updated']);
});

test('A forced Account refresh after an invalidation renders only its own newer read', async () => {
  const reads = [];
  const f = await accountReadFixture(() => new Promise(resolve => reads.push(resolve)));
  const older = vm.runInContext('loadPublicProfile(true)', f.context); const newer = vm.runInContext('loadPublicProfile(true)', f.context);
  assert.equal(reads.length, 2);
  reads[1]({ displayName: 'after-write' }); await newer; reads[0]({ displayName: 'before-write' }); await older;
  assert.deepEqual(f.events.rendered.map(p => p.displayName), ['after-write']); assert.equal(f.context.profileLoadState, 'success');
});

test('profile read states clear an old error after a new successful read', async () => {
  let fail = true; const f = await accountReadFixture(async()=>{if(fail)throw new Error('server_error');return {avatar:{variant:'wizard-indigo'}};});
  await f.load(); fail=false;await f.load();assert.deepEqual(f.events.states,['loading','error','loading','success']);
});

test('Auth success cannot overwrite a pending or failed profile status', async () => {
  const source=await read('js/account-page.js'),start=source.indexOf('  function setStatus('),end=source.indexOf('\n  function ',start+10);
  const status={textContent:'Profile failed',dataset:{source:'profile',tone:'error'},hidden:false};
  const c=vm.createContext({nodes:{status},currentUser:{id:'user-a'},profileLoadState:'error',deletionReceivedOwnerId:''});vm.runInContext(source.slice(start,end),c);
  vm.runInContext("setStatus('Signed in','success','auth')",c);assert.equal(status.textContent,'Profile failed');
  c.profileLoadState='success';vm.runInContext("setStatus('Signed in','success','profile')",c);assert.equal(status.textContent,'Signed in');
  c.profileLoadState='error';vm.runInContext("setStatus('Other action completed','success')",c);assert.equal(status.textContent,'Other action completed');
});

async function googlePanelFixture(clock) {
  const items = new Map(); const node = id => { if(!items.has(id))items.set(id,{hidden:true,disabled:false,checked:false,textContent:'',attributes:{},setAttribute(k,v){this.attributes[k]=v;},getAttribute(k){return this.attributes[k];}});return items.get(id); };
  const state={importEnabled:true,googleLinked:true,copyStored:false,photoInUse:false,consent:null,noticeVersion:'g2'};
  const session={access_token:'fake',user:{id:'user-a'}};
  const server={copyConflict:false,reads:0,posts:0,statusEvents:0,holdPost:null,bodies:[],profileEvents:[]};
  const window={SupabaseAuth:{getCurrentUser:async()=>session.user,getClient:()=>({auth:{getSession:async()=>({data:{session}})}})}};
  const document={readyState:'loading',getElementById:node,addEventListener(){},dispatchEvent(event){if(event.type==='profile:updated')server.profileEvents.push(event.detail);else server.statusEvents++;}};
  const source=(await read('js/profile-google-photo.js')).replace('window.ProfileGooglePhoto = { load: load,','window.ProfileGooglePhoto = { renderForTest: render, runForTest: run, load: load,');
  vm.runInNewContext(source,{window,document,Promise,AbortController,setTimeout:clock?clock.setTimeout:setTimeout,clearTimeout:clock?clock.clearTimeout:clearTimeout,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options&&options.detail;}},fetch:async(_url,options)=>{
    var getSnapshot=options.method==='GET'?JSON.parse(JSON.stringify(state)):null;
    if(options.method==='POST'){
      server.posts++;server.bodies.push(JSON.parse(options.body));
      if(server.onPost)server.onPost(server.bodies.at(-1),state);
      if(server.postError)throw server.postError;
      if(server.postResponse)return server.postResponse;
      if(server.bodies.at(-1).action==='select'){state.photoInUse=true;state.avatarRevision=server.bodies.at(-1).expectedRevision+1;}
      if(server.holdPost)await server.holdPost;
      if(server.copyConflict){state.copyStored=true;return {ok:false,status:409,json:async()=>({error:'photo_copy_exists'})};}
    }else {server.reads++;if(server.holdGet)await Promise.race([server.holdGet,new Promise((resolve,reject)=>{if(options.signal)options.signal.addEventListener('abort',()=>reject(new Error('synthetic aborted')),{once:true});})]);if(server.getError)throw server.getError;}
    return {ok:true,json:async()=>{const data=getSnapshot||JSON.parse(JSON.stringify(state));if(options.method==='POST')delete data.previewAvatar;return data;}};
  }});
  return {api:window.ProfileGooglePhoto,node,state,session,server,window};
}

test('A Google photo action records its profileRevision, so an older overlapping PATCH answer is not announced (#1312)', async()=>{
  const announced = [], patches = [];
  const clientWindow = { SupabaseAuth: { getCurrentUser: async () => ({ id: 'user-a' }) }, SupabaseAuthBridge: { getAccessToken: async () => 'token' } };
  vm.runInNewContext(await read('js/profile-client.js'), { window: clientWindow, document: { dispatchEvent(event){ announced.push(event.type); } }, Promise, URL, Date, CustomEvent: class { constructor(type){ this.type = type; } },
    fetch: async () => { const entry = {}; patches.push(entry); const rev = await new Promise(resolve => { entry.release = resolve; }); return { ok: true, json: async () => ({ displayName: 'saved', avatarRevision: 1, profileRevision: rev }) }; } });
  const real = clientWindow.ProfileClient;
  const patch = async (rev) => { const before = patches.length; const p = real.updateMe({ leaderboardVisible: true }); while (patches.length === before) await new Promise(r => setImmediate(r)); patches.at(-1).release(rev); return p; };
  const f = await googlePanelFixture();
  f.window.ProfileClient = { updateMe: real.updateMe, invalidate: real.invalidate, publish: real.publish, clear(){}, applyAvatar(){}, getMe: async () => ({ avatarRevision: 1, avatar: { type: 'default', variant: 'wizard-indigo' } }) };
  Object.assign(f.state, { copyStored: true, photoInUse: true, consent: { decision: 'granted' }, profileRevision: 10 }); await f.api.load();
  await f.api.runForTest('withdraw');
  announced.length = 0; // the photo panel's own profile refresh
  await patch(9); assert.deepEqual(announced, [], 'a PATCH answer older than the photo action is not announced');
  await patch(11); assert.deepEqual(announced, ['profile:updated'], 'a newer PATCH answer is announced');
});

test('Google photo offers, active photos and pending deletion have exclusive actions', async()=>{
  const f=await googlePanelFixture();f.api.renderForTest(f.state);assert.equal(f.node('googlePhotoOffer').hidden,false);assert.equal(f.node('googlePhotoWithdraw').hidden,true);assert.equal(f.node('googlePhotoReconnect').hidden,true);
  f.api.renderForTest({...f.state,photoInUse:true,consent:{decision:'granted'}});assert.equal(f.node('googlePhotoOffer').hidden,true);assert.equal(f.node('googlePhotoWithdraw').hidden,false);
  f.api.renderForTest({...f.state,copyStored:true,consent:{decision:'withdrawn'}});assert.equal(f.node('googlePhotoOffer').hidden,true);assert.equal(f.node('googlePhotoWithdraw').hidden,false);assert.equal(f.node('googlePhotoReconnect').hidden,true);
});

test('Google reauthentication is offered only after a failed import and hides the import form',async()=>{
  const f=await googlePanelFixture();await f.api.load();assert.equal(f.node('googlePhotoReconnect').hidden,true);
  await f.api.runForTest('import');assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);assert.equal(f.server.posts,0);assert.equal(f.server.reads,1);assert.equal(f.node('googlePhotoReconnect').hidden,false);assert.equal(f.node('googlePhotoOffer').hidden,true);assert.equal(f.node('googlePhotoWithdraw').hidden,true);
});


test('an import copy conflict refreshes status once and offers withdrawal without retrying import', async()=>{
  const f=await googlePanelFixture();await f.api.load();f.session.provider_token='fake-proof';f.server.copyConflict=true;
  await f.api.runForTest('import');assert.equal(f.server.posts,1);assert.equal(f.server.reads,2);
  assert.equal(f.node('googlePhotoWithdraw').hidden,false);assert.equal(f.node('googlePhotoOffer').hidden,true);assert.equal(f.node('googlePhotoReconnect').hidden,true);
});

test('Profile failures identify read versus rendering without logging private exception contents', async () => {
  for (const stage of ['read', 'render_public_profile']) {
    const failure = Object.assign(new TypeError('private response or account data'), {code:'private-value'});
    let reads = 0;
    const f = await accountReadFixture(async () => { reads++; if(stage==='read')throw failure;return {avatar:{variant:'wizard-indigo'}}; });
    if(stage==='render_public_profile')f.context.renderPublicProfile=()=>{throw failure;};
    await f.load();
    assert.equal(reads,1);
    assert.equal(f.events.errors,1);
    assert.equal(f.events.logs.length,1);
    assert.equal(f.events.logs[0].data.stage,stage);
    assert.equal(f.events.logs[0].data.exceptionType,'TypeError');
    assert.equal(f.events.logs[0].data.code,'request_failed');
    assert.doesNotMatch(JSON.stringify(f.events.logs),/private/);
  }
});

test('An older profile success or failure cannot overwrite a newer identity success', async () => {
  for (const fails of [false,true]) {
    let resolveOld,rejectOld,reads=0;
    const f=await accountReadFixture(()=>++reads===1?new Promise((resolve,reject)=>{resolveOld=resolve;rejectOld=reject;}):Promise.resolve({handle:'new-account'}));
    const old=f.load();
    f.context.currentUser={id:'user-b'};f.context.publicProfileGeneration++;f.context.publicProfileInFlight=null;
    await f.load();
    if(fails)rejectOld(new TypeError('private old response'));else resolveOld({handle:'old-account'});
    await old;
    assert.deepEqual(f.events.rendered,[{handle:'new-account'}]);
    assert.equal(f.context.profileLoadState,'success');assert.equal(f.events.errors,0);
    if(fails)assert.equal(f.events.logs.length,0);
  }
});


test('Profile diagnostics verify admin identity, flush one sanitized error and revoke access', async () => {
  const f=await accountReadFixture(async()=>{throw Object.assign(new TypeError('private email/token/response'),{code:'private-code'});});
  let requests=0;
  f.context.fetch=async(url,options)=>{requests++;assert.equal(url,'/.netlify/functions/admin-me');assert.equal(options.headers.Authorization,'Bearer private-token');return {ok:true,json:async()=>({isAdmin:true,userId:'user-a'})};};
  await f.load();
  assert.equal(requests,1);assert.equal(f.events.logs.length,1);assert.deepEqual(f.events.access,[true,false]);assert.deepEqual(f.events.flushes,[true]);
  assert.deepEqual(Object.keys(f.events.logs[0].data).sort(),['code','currentRequest','exceptionType','stage']);
  assert.doesNotMatch(JSON.stringify(f.events.logs),/private|user-a|Bearer|@/);
});

test('Profile diagnostics fail closed for denied, malformed or mismatched admin responses', async () => {
  for(const response of [
    {ok:false,json:async()=>({isAdmin:false})},
    {ok:true,json:async()=>({isAdmin:false,userId:'user-a'})},
    {ok:true,json:async()=>({isAdmin:'true',userId:'user-a'})},
    {ok:true,json:async()=>({isAdmin:true,userId:'user-b'})},
    {ok:true,json:async()=>null},
    {ok:true,json:async()=>{throw new SyntaxError('private invalid body');}},
    null
  ]){
    const f=await accountReadFixture(async()=>{throw new Error('private failure');});
    let requests=0;f.context.fetch=async()=>{requests++;if(!response)throw new Error('private fetch failure');return response;};
    await f.load();assert.equal(requests,1);assert.equal(f.events.logs.length,0);assert.equal(f.events.access.length,0);assert.equal(f.events.flushes.length,0);
  }
});

test('Profile diagnostics discard verification after switching identities, including switching back', async()=>{
  for(const switchBack of [false,true]){
    let release;const f=await accountReadFixture(async()=>{throw new Error('private failure');});
    f.context.fetch=()=>new Promise(resolve=>{release=resolve;});
    await f.load();assert.equal(typeof release,'function');
    f.context.currentUser={id:'user-b'};f.context.publicProfileGeneration++;
    if(switchBack){f.context.currentUser={id:'user-a'};f.context.publicProfileGeneration++;}
    release({ok:true,json:async()=>({isAdmin:true,userId:'user-a'})});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(f.events.logs.length,0);assert.equal(f.events.access.length,0);assert.equal(f.events.flushes.length,0);
  }
});

test('A single verified profile failure survives recorder access revocation in existing storage', async()=>{
  const f=await accountReadFixture(async()=>{throw new TypeError('private profile response');});
  const storage=new Map();
  f.context.window.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)};
  f.context.window.location={search:''};f.context.window.dispatchEvent=()=>{};
  vm.runInContext(await read('js/debug.js'),f.context);
  f.context.klog=(kind,data)=>{f.events.logs.push({kind,data});f.context.window.KLog.log(kind,data);};
  await f.load();
  const persisted=JSON.parse(storage.get('kcswh:debug:log'));
  assert.equal(persisted.length,1);assert.match(persisted[0],/profile:account_load_failed/);assert.match(persisted[0],/render|read/);
  assert.doesNotMatch(persisted[0],/private|user-a|Bearer|@/);
  assert.equal(f.context.window.KLog.isAdmin(),false);assert.equal(f.context.window.KLog.getText(),'');
  // A new page restores only the buffer, never administrator authority.
  vm.runInContext(await read('js/debug.js'),f.context);
  assert.equal(f.context.window.KLog.isAdmin(),false);assert.equal(f.context.window.KLog.getText(),'');
});


test('Verified Google consent and copy do not lock Arcade selection; unresolved identity still does',async()=>{
 const f=await googlePanelFixture();assert.equal(f.api.isArcadeSelectionLocked('user-a'),true);
 await f.api.load();assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
 f.state.copyStored=true;f.state.photoInUse=true;f.state.consent={decision:'granted'};await f.api.load();assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
 f.state.photoInUse=false;f.state.consent={decision:'withdrawn'};await f.api.load();assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
 f.state.copyStored=false;await f.api.load();assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
 f.session.user={id:'user-b'};assert.equal(f.api.isArcadeSelectionLocked('user-b'),true);
});


test('Google import and withdrawal lock Arcade selection and notify on both busy transitions',async()=>{
 for(const action of ['import','withdraw']){
  const f=await googlePanelFixture();f.session.provider_token='synthetic-proof';await f.api.load();
  assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
  let release;f.server.holdPost=new Promise(resolve=>{release=resolve;});
  const before=f.server.statusEvents,pending=f.api.runForTest(action);
  assert.equal(f.api.isArcadeSelectionLocked('user-a'),true);assert.equal(f.server.statusEvents,before+1);
  while(!f.server.posts)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.api.isArcadeSelectionLocked('user-a'),true);release();await pending;
  assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);assert.ok(f.server.statusEvents>before+1);
 }
});

test('Verified Google selection prevents an Arcade saved marker even when its signed URL is unavailable',async()=>{
 const source=await read('js/account-page.js'),start=source.indexOf('  function syncAvatarSelection('),end=source.indexOf('  function renderAvatarGallery(',start);
 const button={dataset:{variant:'wizard-indigo'},lastChild:{hidden:false},attributes:{},setAttribute(k,v){this.attributes[k]=v;}};
 const gallery={children:[button],setAttribute(){}};let locked=true;
 const context={doc:{getElementById:id=>id==='arcadeAvatarGallery'?gallery:null},publicProfile:{avatarVariant:'wizard-indigo',avatar:{type:'default',variant:'wizard-indigo'}},avatarSelection:'google',avatarMessage:'',avatarSaving:null,nodes:{publicAvatarSave:{setAttribute(){}}},savedAvatarSelection:()=> 'google',googleAvatarChoice:()=>null,hasGoogleAvatar:()=>false,avatarSelectionLocked:()=>locked,allowedAvatarVariants:()=>['wizard-indigo'],t:(_,fallback)=>fallback};
 vm.runInNewContext(source.slice(start,end)+'syncAvatarSelection();',context);
 assert.equal(button.attributes['aria-pressed'],'false');assert.equal(button.attributes['data-saved'],'false');assert.equal(button.lastChild.hidden,true);assert.equal(button.disabled,true);assert.equal(context.nodes.publicAvatarSave.disabled,true);
 locked=false;context.avatarSelection='wizard-indigo';context.savedAvatarSelection=()=> 'wizard-indigo';vm.runInNewContext('syncAvatarSelection();',context);
 assert.equal(button.attributes['aria-pressed'],'true');assert.equal(button.attributes['data-saved'],'true');assert.equal(button.lastChild.hidden,false);
});


test('Google gallery choice uses existing consent and CAS, refreshes confirmed profile and rejects switched accounts',async()=>{
 for(const switched of [false,true]){
  const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'},photoInUse:false,avatarRevision:2,previewAvatar:{type:'uploaded',url:'synthetic-preview'}});
  await f.api.load();assert.equal(f.api.getChoice('user-a').type,'uploaded');assert.equal(f.api.getChoice('other'),null);assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
  f.window.ProfileClient={getMe:async()=>({avatar:{type:'uploaded'},avatarRevision:3})};
  let release;f.server.holdPost=new Promise(resolve=>{release=resolve;});
  const selecting=f.api.select(2,{userId:'user-a',isCurrent:()=>true});
  while(!f.server.posts)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.api.isArcadeSelectionLocked('user-a'),true);assert.deepEqual(f.server.bodies,[{action:'select',expectedRevision:2}]);
  if(switched)f.session.user={id:'user-b'};release();
  if(switched){await assert.rejects(selecting,{code:'stale_identity'});assert.equal(f.server.profileEvents.length,0);}
  else{const result=await selecting;assert.equal(result.avatarRevision,3);assert.equal(f.server.profileEvents.length,1);assert.equal(f.api.isSelected('user-a',3),true);}
 }
});


test('Failed Google select reconciles once, unlocks Arcade and preserves withdrawal without retrying POST',async()=>{
 for(const denied of [false,true]){
  const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'},photoInUse:false,avatarRevision:2,previewAvatar:{type:'uploaded',url:'synthetic-preview'}});await f.api.load();
  if(denied)f.server.postResponse={ok:false,status:409,json:async()=>({error:'photo_copy_unavailable'})};else f.server.postError=new TypeError('synthetic offline');
  await assert.rejects(f.api.select(2,{userId:'user-a',isCurrent:()=>true}));
  assert.equal(f.server.posts,1);assert.equal(f.server.reads,2);assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
  assert.equal(f.node('googlePhotoPanel').hidden,false);assert.equal(f.node('googlePhotoWithdraw').hidden,false);
  if(denied)assert.match(f.node('googlePhotoState').textContent,/unavailable/);
 }
});

test('Failed reconciliation keeps only withdrawal available, not an unverified photo choice',async()=>{
 const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'},photoInUse:false,avatarRevision:2,previewAvatar:{type:'uploaded',url:'synthetic-preview'}});await f.api.load();
 f.server.postError=new TypeError('synthetic offline');f.server.getError=new TypeError('synthetic offline');
 await assert.rejects(f.api.select(2,{userId:'user-a',isCurrent:()=>true}));
 assert.equal(f.server.posts,1);assert.equal(f.server.reads,2);assert.equal(f.api.isArcadeSelectionLocked('user-a'),true);assert.equal(f.api.getChoice('user-a'),null);
 assert.equal(f.node('googlePhotoWithdraw').hidden,false);assert.equal(f.node('googlePhotoOffer').hidden,true);
});

test('Confirmed withdrawal is not reported as failed when the subsequent profile refresh fails',async()=>{
 const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'}});await f.api.load();
 Object.assign(f.state,{copyStored:false,consent:{decision:'withdrawn'},copyDeleted:true});f.window.ProfileClient={clear(){},getMe:async()=>{throw new TypeError('synthetic read failed');}};
 await f.api.runForTest('withdraw');assert.equal(f.server.posts,1);assert.equal(f.server.reads,2);assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);
 assert.match(f.node('googlePhotoState').textContent,/copy was deleted/);assert.equal(f.api.getChoice('user-a'),null);
});


test('Same-owner background GET preserves display choice but never authorizes it before verification',async()=>{
 for(const fails of [false,true]){
  const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'},photoInUse:true,avatarRevision:2,previewAvatar:{type:'uploaded',url:'synthetic-preview'}});await f.api.load();
  const choice=f.api.getChoice('user-a');let release;f.server.holdGet=new Promise(resolve=>{release=resolve;});if(fails)f.server.getError=new TypeError('synthetic offline');
  const pending=f.api.load();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.api.getChoice('user-a',true),choice);assert.equal(f.api.getChoice('user-a'),null);assert.equal(f.api.isArcadeSelectionLocked('user-a'),true);
  release();await pending;if(fails){assert.equal(f.api.getChoice('user-a',true),null);assert.equal(f.api.getPresentation('user-a').state,'unavailable');}else assert.equal(f.api.getChoice('user-a',true).url,choice.url);
  assert.equal(f.api.isArcadeSelectionLocked('user-a'),fails);
  f.session.user=null;await f.api.load();assert.equal(f.api.getChoice('user-a',true),null);
 }
});

test('Verified missing or withdrawn copy removes the display choice after a background refresh',async()=>{
 for(const withdrawn of [false,true]){
  const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'},previewAvatar:{type:'uploaded',url:'synthetic-preview'}});await f.api.load();
  delete f.state.previewAvatar;if(withdrawn){f.state.consent={decision:'withdrawn'};f.state.copyStored=false;}
  await f.api.load();assert.equal(f.api.getChoice('user-a',true),null);assert.equal(f.api.getChoice('user-a'),null);
 }
});


test('Background status never retains a previous account photo after identity change or access denial',async()=>{
 for(const denied of [false,true]){
  const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'},previewAvatar:{type:'uploaded',url:'synthetic-preview'}});await f.api.load();
  let release;f.server.holdGet=new Promise(resolve=>{release=resolve;});const pending=f.api.load();while(f.server.reads<2)await new Promise(resolve=>setImmediate(resolve));
  if(denied)f.server.getError={status:403};else f.session.user={id:'user-b'};release();await pending;
  assert.equal(f.api.getChoice('user-a',true),null);assert.equal(f.api.getChoice('user-b',true),null);
 }
});


test('Withdrawal invalidates an older pending status GET so it cannot restore the deleted photo',async()=>{
 const f=await googlePanelFixture();Object.assign(f.state,{copyStored:true,consent:{decision:'granted'},photoInUse:true,previewAvatar:{type:'uploaded',url:'synthetic-preview'}});await f.api.load();
 let release;f.server.holdGet=new Promise(resolve=>{release=resolve;});const old=f.api.load();while(f.server.reads<2)await new Promise(resolve=>setImmediate(resolve));
 f.server.holdGet=null;Object.assign(f.state,{copyStored:false,photoInUse:false,consent:{decision:'withdrawn'},copyDeleted:true});delete f.state.previewAvatar;
 await f.api.runForTest('withdraw');release();await old;
 assert.equal(f.api.getChoice('user-a',true),null);assert.equal(f.node('googlePhotoWithdraw').hidden,true);assert.equal(f.node('googlePhotoOffer').hidden,false);
 assert.equal(f.server.posts,1);assert.equal(f.server.reads,3);assert.equal(f.node('googlePhotoPanel').getAttribute('aria-busy'),'false');
});


test('Initial delayed photo status is explicitly loading and never offers an unverified photo',async()=>{
 const f=await googlePanelFixture();assert.equal(f.api.getPresentation('user-a').state,'pending');assert.equal(f.api.getPresentation('user-a').avatar,null);assert.equal(f.api.getPresentation(null),null);let release;f.server.holdGet=new Promise(resolve=>{release=resolve;});const loading=f.api.load();while(!f.server.reads)await new Promise(resolve=>setImmediate(resolve));
 assert.equal(f.node('googlePhotoPanel').hidden,true);assert.equal(f.node('googlePhotoPanel').getAttribute('aria-busy'),'true');assert.equal(f.api.getChoice('user-a'),null);assert.equal(f.api.isArcadeSelectionLocked('user-a'),true);
 assert.equal(f.api.getPresentation('user-a').state,'pending');assert.equal(f.api.getPresentation('user-a').avatar,null);release();await loading;assert.equal(f.api.isArcadeSelectionLocked('user-a'),false);assert.equal(f.api.getPresentation('user-a'),null);
});


test('Failed initial photo GET offers read-only retry; confirmed OFF removes the placeholder',async()=>{
 for(const failure of [new TypeError('synthetic offline'),{status:404},{status:503},null]){
  const f=await googlePanelFixture();if(failure)f.server.getError=failure;else f.state.googleLinked=false;
  await f.api.load();const retryable=!!failure&&failure.status!==404;assert.equal(f.node('googlePhotoPanel').hidden,!retryable);assert.equal(f.node('googlePhotoPanel').getAttribute('aria-busy'),'false');assert.equal(f.api.getChoice('user-a'),null);assert.equal(f.node('googlePhotoRetry').hidden,!retryable);assert.equal(f.api.getPresentation('user-a')?.state,retryable?'unavailable':undefined);if(retryable){f.server.getError=null;await f.api.load();assert.equal(f.api.getPresentation('user-a'),null);assert.equal(f.server.posts,0);}
 }
});


async function reimportFixture(clock){
 const f=await googlePanelFixture(clock);f.session.provider_token='synthetic-proof';f.state.avatarRevision=1;let copies=0;
 f.server.onPost=(body,state)=>{state.avatarRevision++;if(body.action==='import'){copies++;Object.assign(state,{copyStored:true,photoInUse:true,copyDeleted:false,consent:{decision:'granted'},previewAvatar:{type:'uploaded',url:'synthetic-copy-'+copies}});}else if(body.action==='withdraw'){Object.assign(state,{copyStored:false,photoInUse:false,copyDeleted:true,consent:{decision:'withdrawn'}});delete state.previewAvatar;}};
 f.window.ProfileClient={clear(){},applyAvatar(){},getMe:async()=>({avatarRevision:f.state.avatarRevision,avatar:f.state.photoInUse?{type:'uploaded'}:{type:'default',variant:'wizard-indigo'}})};
 await f.api.load();return f;
}

test('POST-confirmed copy stays pending and its GET runs even when the independent profile refresh fails',async()=>{
 const f=await reimportFixture();let releasePost,releaseGet;f.server.holdPost=new Promise(r=>{releasePost=r;});f.server.holdGet=new Promise(r=>{releaseGet=r;});let profiles=0;
 f.window.ProfileClient.getMe=async()=>{profiles++;throw new TypeError('private failure');};const pending=f.api.runForTest('import');assert.equal(f.api.getPresentation('user-a').state,'pending');assert.equal(f.api.isSelected('user-a',1),false);
 while(!f.server.posts)await new Promise(r=>setImmediate(r));releasePost();while(f.server.reads<2)await new Promise(r=>setImmediate(r));
 assert.equal(profiles,1);assert.equal(f.api.getPresentation('user-a').state,'pending');assert.equal(f.api.getChoice('user-a'),null);assert.equal(f.api.isSelected('user-a',1),true);
 releaseGet();await pending;assert.equal(f.api.getPresentation('user-a').state,'ready');assert.equal(f.server.profileEvents.length,0);assert.equal(f.node('googlePhotoRetry').hidden,false);assert.equal(f.server.posts,1);
 f.server.holdGet=null;f.window.ProfileClient.getMe=async()=>({avatarRevision:2,avatar:{type:'uploaded'}});await f.api.load(true);
 assert.equal(f.server.posts,1);assert.equal(f.server.profileEvents.length,1);assert.equal(f.node('googlePhotoRetry').hidden,true);
});

test('withdraw then reimport without page reload retains the new pending tile until its own preview arrives',async()=>{
 const f=await reimportFixture();await f.api.runForTest('import');const old=f.api.getChoice('user-a').url;
 const removing=f.api.runForTest('withdraw');assert.equal(f.api.getPresentation('user-a'),null);assert.equal(f.api.getChoice('user-a',true),null);await removing;assert.equal(f.api.getPresentation('user-a'),null);
 let release;f.server.holdGet=new Promise(r=>{release=r;});const importing=f.api.runForTest('import');assert.equal(f.api.getPresentation('user-a').state,'pending');
 while(f.server.reads<4)await new Promise(r=>setImmediate(r));assert.equal(f.api.getPresentation('user-a').state,'pending');assert.equal(f.api.getChoice('user-a'),null);
 release();await importing;assert.equal(f.api.getPresentation('user-a').state,'ready');assert.notEqual(f.api.getChoice('user-a').url,old);assert.equal(f.server.posts,3);
});

test('a missing preview or GET failure ends loading with read-only retry, never a repeated POST',async()=>{
 for(const fails of ['missing','network','empty']){
  const f=await reimportFixture();let release;f.server.holdPost=new Promise(r=>{release=r;});const importing=f.api.runForTest('import');while(!f.server.posts)await new Promise(r=>setImmediate(r));if(fails==='empty')f.state.previewAvatar.url='';else delete f.state.previewAvatar;if(fails==='network')f.server.getError=new TypeError('synthetic offline');release();await importing;
  assert.equal(f.api.getPresentation('user-a').state,'unavailable');assert.equal(f.api.getChoice('user-a'),null);assert.equal(f.node('googlePhotoRetry').hidden,false);assert.equal(f.node('googlePhotoPanel').getAttribute('aria-busy'),'false');assert.equal(f.server.posts,1);
  await assert.rejects(f.api.select(2,{userId:'user-a',isCurrent:()=>true}),{code:'stale_identity'});assert.equal(f.server.posts,1);
  f.server.getError=null;f.state.previewAvatar={type:'uploaded',url:'synthetic-retry'};await f.api.load(true);assert.equal(f.api.getPresentation('user-a').state,'ready');assert.equal(f.server.posts,1);
 }
});

test('old preview reads cannot restore a photo after withdraw, logout or replacement identity',async()=>{
 for(const action of ['withdraw','logout','switch']){
  const f=await reimportFixture();await f.api.runForTest('import');let release;f.server.holdGet=new Promise(r=>{release=r;});const old=f.api.load();while(f.server.reads<3)await new Promise(r=>setImmediate(r));f.server.holdGet=null;
  if(action==='withdraw')await f.api.runForTest('withdraw');else{f.session.user=action==='logout'?null:{id:'user-b'};Object.assign(f.state,{copyStored:false,photoInUse:false,consent:null});delete f.state.previewAvatar;await f.api.load();}
  release();await old;assert.equal(f.api.getPresentation('user-a'),null);assert.equal(f.api.getChoice('user-a',true),null);assert.equal(f.api.getPresentation('user-b'),null);
 }
});


test('an older import read completion cannot unlock a newer pending withdrawal',async()=>{
 const f=await reimportFixture();let releaseGet;f.server.holdGet=new Promise(r=>{releaseGet=r;});const importing=f.api.runForTest('import');while(f.server.reads<2)await new Promise(r=>setImmediate(r));
 f.server.holdGet=null;let releasePost;f.server.holdPost=new Promise(r=>{releasePost=r;});const withdrawing=f.api.runForTest('withdraw');while(f.server.posts<2)await new Promise(r=>setImmediate(r));releaseGet();await importing;
 assert.equal(f.api.isArcadeSelectionLocked('user-a',true),true);assert.equal(f.api.getPresentation('user-a'),null);releasePost();await withdrawing;assert.equal(f.api.getPresentation('user-a'),null);assert.equal(f.server.posts,2);
});

test('a preview GET deadline ends the pending state and permits only an explicit read retry',async()=>{
 const timers=[];const f=await reimportFixture({setTimeout:(fn,ms)=>{const timer={fn,ms};timers.push(timer);return timer;},clearTimeout:timer=>{timer.cleared=true;}});
 f.server.holdGet=new Promise(()=>{});const importing=f.api.runForTest('import');while(f.server.reads<2)await new Promise(r=>setImmediate(r));
 const deadline=timers.at(-1);assert.ok(deadline.ms>10000);deadline.fn();await importing;
 assert.equal(f.api.getPresentation('user-a').state,'unavailable');assert.equal(f.node('googlePhotoRetry').hidden,false);assert.equal(f.server.posts,1);assert.equal(deadline.cleared,true);
});


test('First owned photo read reserves a neutral tile through identity verification and removes old-account data',async()=>{
 const f=await googlePanelFixture();let resolveOwner;const getUser=f.window.SupabaseAuth.getCurrentUser;f.window.SupabaseAuth.getCurrentUser=()=>new Promise(r=>{resolveOwner=r;});
 const loading=f.api.load();assert.equal(f.api.getPresentation('user-a').state,'pending');assert.equal(f.api.getPresentation('user-a').avatar,null);f.window.SupabaseAuth.getCurrentUser=getUser;
 Object.assign(f.state,{copyStored:true,photoInUse:true,consent:{decision:'granted'},previewAvatar:{type:'uploaded',url:'synthetic-owner-a'}});resolveOwner(f.session.user);await loading;
 assert.equal(f.api.getPresentation('user-a').state,'ready');assert.equal(f.api.getChoice('user-a').url,'synthetic-owner-a');
 let release;f.server.holdGet=new Promise(r=>{release=r;});f.session.user={id:'user-b'};Object.assign(f.state,{copyStored:false,photoInUse:false,consent:null});delete f.state.previewAvatar;
 const switching=f.api.load();assert.equal(f.api.getPresentation('user-b').avatar,null);while(f.server.reads<2)await new Promise(r=>setImmediate(r));
 assert.equal(f.api.getPresentation('user-a'),null);assert.equal(f.api.getPresentation('user-b').state,'pending');assert.equal(f.api.getChoice('user-b',true),null);release();await switching;assert.equal(f.api.getPresentation('user-b'),null);
});


test('A confirmed OFF response does not reserve a Google tile again for the same owner',async()=>{
 const f=await googlePanelFixture();f.server.getError={status:404};await f.api.load();assert.equal(f.api.getPresentation('user-a'),null);
 let release;f.server.holdGet=new Promise(r=>{release=r;});const reloading=f.api.load();while(f.server.reads<2)await new Promise(r=>setImmediate(r));
 assert.equal(f.api.getPresentation('user-a'),null);release();await reloading;assert.equal(f.api.getPresentation('user-a'),null);
 f.session.user={id:'user-b'};f.server.holdGet=new Promise(r=>{release=r;});const switching=f.api.load();while(f.server.reads<3)await new Promise(r=>setImmediate(r));
 assert.equal(f.api.getPresentation('user-b').state,'pending');assert.equal(f.api.getPresentation('user-b').avatar,null);release();await switching;
});

test('A failed explicit read-only retry keeps unavailable and permits a later retry without POST',async()=>{
 const f=await googlePanelFixture();f.server.getError={status:503};await f.api.load();assert.equal(f.api.getPresentation('user-a').state,'unavailable');
 f.window.ProfileClient={getMe:async()=>{throw new TypeError('synthetic profile failure');}};await f.api.load(true);
 assert.equal(f.api.getPresentation('user-a').state,'unavailable');assert.equal(f.node('googlePhotoRetry').hidden,false);assert.equal(f.node('googlePhotoPanel').hidden,false);assert.equal(f.node('googlePhotoPanel').getAttribute('aria-busy'),'false');assert.equal(f.api.getChoice('user-a'),null);assert.equal(f.server.posts,0);
 f.server.getError=null;await f.api.load(true);assert.equal(f.api.getPresentation('user-a'),null);assert.equal(f.server.posts,0);
});

async function accountRenderFixture(respond) {
  const source = await read('js/account-page.js');
  const start = source.indexOf('  function renderUser(user){');
  const end = source.indexOf('\n  function handlePublicProfileSave', start);
  const events = { rendered: [], pokerRendered: [], errors: 0, states: [], baseReads: 0, pokerReads: 0 };
  const statusNode = { dataset: { source: 'profile' } };
  const context = vm.createContext({
    currentUser: null,
    publicProfileGeneration: 0,
    publicProfileInFlight: null,
    pokerProjectionInFlight: null,
    profileLoadState: 'idle',
    pokerLoadState: 'idle',
    avatarSelection: null,
    avatarSaving: null,
    avatarMessage: '',
    publicProfile: null,
    publicProfileSaveResetTimer: null,
    deletionReceivedOwnerId: '',
    deletionAttempt: null,
    signupConfirmationPending: false,
    doc: { getElementById: () => null, createElement: () => ({ appendChild() {}, setAttribute() {} }), createDocumentFragment: () => ({ appendChild() {} }) },
    document: { getElementById: () => null },
    nodes: {
      forms: {}, account: {}, deletionInfo: {}, chipPanel: {},
      signupConfirmation: {}, publicProfileEditor: {}, status: statusNode,
      userEmail: {}, userName: {},
    },
    window: {
      ProfileClient: {
        getMe: async (force, options) => {
          if (options && options.includePoker) {
            events.pokerReads++;
          } else {
            events.baseReads++;
          }
          if (typeof respond === 'function') {
            const custom = await respond(force, options);
            if (custom !== undefined) return custom;
          }
          return { displayName: 'Player', avatarVariant: 'wizard-indigo', avatar: { variant: 'wizard-indigo' }, poker: { tables: [] } };
        },
        updateMe: async (data) => {
          events.savedData = data;
          return { displayName: 'Player', avatarVariant: data.avatarVariant, avatarRevision: 2 };
        },
        clear: () => { events.clientCleared = true; },
      },
      ArcadeTerms: {
        isReady: () => true,
        getAvatarVariants: () => ['wizard-indigo', 'knight-cyan'],
      },
      ProfileGooglePhoto: {
        load: async () => {},
        select: async () => ({ displayName: 'Player', avatarVariant: 'google', avatarRevision: 2 }),
      },
      SupabaseAuthBridge: { getAccessToken: async () => 'private-token' },
      KLog: { syncAdminAccess() {}, flush() {}, push() {} },
    },
    auth: { getCurrentUser: async () => context.currentUser },
    fetch: async () => ({ ok: true, json: async () => ({ isAdmin: true, userId: context.currentUser?.id }) }),
    AbortController, setTimeout, clearTimeout,
    getUserKey: user => user ? String(user.id || user.user_id || user.sub || 'current') : '',
    renderPublicProfile: profile => events.rendered.push(profile),
    renderPokerProjection: profile => events.pokerRendered.push(profile),
    clearPokerProjection() {},
    renderAvatarGallery() {},
    setBlockVisibility() {},
    setWelcomeBonusVisibility() {},
    focusDeletionLink() {},
    clearChips() {},
    resetDeletionAttempt() {},
    setStatus(message, tone, source) {
      if (tone === 'error') events.errors++;
      events.states.push(context.profileLoadState);
      statusNode.dataset.source = source || 'auth';
    },
    t: (_, fallback) => fallback,
    tf: (_, __, fallback) => fallback,
    klog: () => {},
    Promise,
  });
  vm.runInContext(source.slice(start, end), context);
  const flush = async () => {
    for (let i = 0; i < 20; i++) await new Promise(resolve => setImmediate(resolve));
  };
  return {
    context,
    events,
    render: async (user) => {
      context.renderUser(user);
      await flush();
    },
    saveAvatar: async () => {
      const res = await vm.runInContext('saveAvatar()', context);
      await flush();
      return res;
    },
    loadProfile: async (force) => {
      const res = await vm.runInContext(`loadPublicProfile(${force ? 'true' : 'false'})`, context);
      await flush();
      return res;
    },
  };
}

test('Account renderUser skips base and poker getMe on same-user auth events after success', async () => {
  const f = await accountRenderFixture();
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1);
  assert.equal(f.events.pokerReads, 1);
  assert.equal(f.context.profileLoadState, 'success');
  assert.equal(f.context.pokerLoadState, 'success');

  // Same-user event (INITIAL_SESSION / SIGNED_IN / TOKEN_REFRESHED)
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1, 'same-user event must not trigger new base getMe');
  assert.equal(f.events.pokerReads, 1, 'same-user event must not trigger new poker getMe');

  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1);
  assert.equal(f.events.pokerReads, 1);
});

test('Account renderUser reads again after an earlier failure on same user', async () => {
  let failBase = true;
  const f = await accountRenderFixture(async (force, options) => {
    if (!options?.includePoker && failBase) throw new Error('profile_fail');
    return { displayName: 'Player', poker: { tables: [] } };
  });

  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1);
  assert.equal(f.events.pokerReads, 1);
  assert.equal(f.context.profileLoadState, 'error');
  assert.equal(f.context.pokerLoadState, 'success');

  // Next same-user event: profile reads again because it failed earlier, poker does not reload
  failBase = false;
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 2, 'failed profile must be retried on next same-user event');
  assert.equal(f.events.pokerReads, 1, 'successful poker must not reload when only profile failed');
  assert.equal(f.context.profileLoadState, 'success');
});

test('Account renderUser retries only Poker after a Poker-only failure on same user', async () => {
  let failPoker = true;
  const f = await accountRenderFixture(async (force, options) => {
    if (options?.includePoker && failPoker) throw new Error('poker_fail');
    return { displayName: 'Player', poker: { tables: [] } };
  });

  await f.render({ id: 'user-1' });
  assert.equal(f.context.profileLoadState, 'success');
  assert.equal(f.context.pokerLoadState, 'error', 'a failed Poker read must not stay loading');

  failPoker = false;
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1, 'successful profile must not reload when only Poker failed');
  assert.equal(f.events.pokerReads, 2, 'failed Poker must be retried on the next same-user event');
  assert.equal(f.context.pokerLoadState, 'success');
});

test('Account renderUser retries Poker after an answer without a Poker projection', async () => {
  let pokerAvailable = false;
  const f = await accountRenderFixture(async (force, options) => {
    if (options?.includePoker) return { displayName: 'Player', poker: pokerAvailable ? { tables: [] } : null };
    return { displayName: 'Player' };
  });

  await f.render({ id: 'user-1' });
  assert.equal(f.context.pokerLoadState, 'error', 'HTTP 200 with poker:null must not count as a successful Poker read');

  pokerAvailable = true;
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1, 'the successful profile must not reload');
  assert.equal(f.events.pokerReads, 2, 'an unavailable Poker projection must be retried on the next same-user event');
  assert.equal(f.context.pokerLoadState, 'success');
});

test('Account renderUser retries Poker after two cancelled (stale_identity) Poker reads', async () => {
  let cancelPoker = true;
  const f = await accountRenderFixture(async (force, options) => {
    if (options?.includePoker && cancelPoker) throw Object.assign(new Error('stale_identity'), { code: 'stale_identity' });
    return { displayName: 'Player', poker: { tables: [] } };
  });

  await f.render({ id: 'user-1' });
  assert.equal(f.events.pokerReads, 2, 'a cancelled Poker read gets exactly one fresh retry');
  assert.equal(f.context.pokerLoadState, 'idle', 'a twice-cancelled Poker read must not stay loading');

  cancelPoker = false;
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1, 'successful profile must not reload');
  assert.equal(f.events.pokerReads, 3, 'cancelled Poker must be retried on the next same-user event');
  assert.equal(f.context.pokerLoadState, 'success');
});

test('Account switch or sign-out followed by sign-in reloads both profile and poker', async () => {
  const f = await accountRenderFixture();
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1);
  assert.equal(f.events.pokerReads, 1);

  // Account switch to user-2
  await f.render({ id: 'user-2' });
  assert.equal(f.events.baseReads, 2, 'account switch must trigger base getMe');
  assert.equal(f.events.pokerReads, 2, 'account switch must trigger poker getMe');

  // Sign out (user null)
  await f.render(null);
  assert.equal(f.events.baseReads, 2);
  assert.equal(f.events.pokerReads, 2);

  // Sign in again with user-1
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 3, 'sign-in after sign-out must reload base profile');
  assert.equal(f.events.pokerReads, 3, 'sign-in after sign-out must reload poker projection');
});

test('Account avatar save conflict forces profile reload', async () => {
  const f = await accountRenderFixture();
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1);
  assert.equal(f.events.pokerReads, 1);

  // Drive real avatar save handler (saveAvatar around line ~574) with a conflict retry that calls loadPublicProfile(true)
  f.context.avatarSelection = 'knight-cyan';
  f.context.window.ProfileClient.updateMe = async () => {
    throw { code: 'stale_avatar_revision' };
  };
  await f.saveAvatar();
  assert.equal(f.events.baseReads, 2, 'saveAvatar handler must trigger a new base read on conflict retry');
  assert.equal(f.events.pokerReads, 1, 'avatar save should not reload poker');

  // Explicit profile reload also forces new base read without touching poker
  await f.loadProfile(true);
  assert.equal(f.events.baseReads, 3, 'explicit profile refresh must reload');
  assert.equal(f.events.pokerReads, 1, 'explicit profile reload must not force poker reload');
});

test('Successful avatar save through real handler renders profile and clears ProfileClient without extra reload', async () => {
  const f = await accountRenderFixture();
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1);
  assert.equal(f.events.pokerReads, 1);

  // Drive real avatar save handler with a successful response
  f.context.avatarSelection = 'knight-cyan';
  f.context.window.ProfileClient.updateMe = async (data) => {
    return {
      displayName: 'Player',
      avatarVariant: data.avatarVariant,
      avatarRevision: 2,
      avatar: { variant: data.avatarVariant },
    };
  };

  await f.saveAvatar();
  assert.equal(f.events.baseReads, 1, 'successful avatar save must not trigger redundant base read');
  assert.equal(f.events.pokerReads, 1, 'successful avatar save must not reload poker');
  assert.equal(f.events.clientCleared, true, 'ProfileClient.clear() must be called on successful avatar save');
  assert.equal(f.context.avatarMessage, 'arcadeAvatarSaved', 'avatar message must be arcadeAvatarSaved');
  assert.equal(f.context.publicProfile.avatarVariant, 'knight-cyan', 'publicProfile must be updated with new variant');

  // Subsequent same-user event after successful save does not re-read
  await f.render({ id: 'user-1' });
  assert.equal(f.events.baseReads, 1, 'same-user render after successful avatar save must not re-read');
  assert.equal(f.events.pokerReads, 1, 'same-user render after successful avatar save must not reload poker');
});

// #1595 exercises only the URL, temporary ticket and auth boundaries with synthetic sessions.
const invitationOrigin = 'https://arcade.test';
const inviteCode = 'Ab3_-yz'.repeat(3) + 'x';
const invitePath = '/invite#ref=' + inviteCode;
const inviteTicket = 't'.repeat(43);
const preparedTicket = 'p'.repeat(43);
const nextTask = () => new Promise(resolve => setImmediate(resolve));

async function invitation({ path = invitePath, storage = new Map(), tab = new Map(), session = null, status = 200, mobile = false, rejectPreparation = false, notices = [], bindResponses = [], hidden = false } = {}) {
  const calls = [], replaced = [], googleEmail = {}, retry = {}, timers = new Map();
  let time = Date.now();
  class Clock extends Date { static now() { return time; } }
  function schedule(fn, delay) { timers.set(fn, time + delay); return fn; }
  async function advance(ms) {
    time += ms;
    for (const [fn, when] of [...timers]) {
      if (time >= when && timers.delete(fn)) fn();
    }
    await nextTask();
  }
  let listener;
  const store = map => ({
    getItem: key => map.get(key) || null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key),
  });
  const window = {
    MOBILE_POKER_CONFIG: mobile ? { apiOrigin: invitationOrigin } : null,
    MobilePokerSecurity: { bind: config => ({ config }) },
    ArcadeApi: { url: path => path },
    SupabaseAuth: {
      isGoogleEnabled: () => true,
      onAuthChange(fn) { listener = fn; },
      getClient: () => ({ auth: { getSession: async () => ({ data: { session } }) } }),
    },
    I18N: { t: key => key, format: key => key },
  };
  const fetch = async (url, options) => {
    const body = options.body && JSON.parse(options.body);
    calls.push({ url, body, auth: options.headers.Authorization });
    if (body?.action === 'prepare' && rejectPreparation) throw new Error('timeout');
    if (body?.action === 'bind' && bindResponses.length) {
      const code = bindResponses.shift();
      if (code === 'timeout') throw new Error('timeout');
      return { status: code, ok: code === 200, json: async () => ({ ok: code === 200 }) };
    }
    if (!body && notices.length) return { ok:true, json: async () => ({enabled:true,paused:true,notices}) };
    const data = ['intent','prepare'].includes(body?.action)
      ? { ticket: body.action === 'intent' ? inviteTicket : preparedTicket, expiresAt: new Date(time + 120000).toISOString() }
      : { enabled: false, ok: true };
    return { status, ok: status === 200, json: async () => data };
  };
  vm.runInNewContext(await read('js/referrals.js'), {
    window, fetch, location: new URL(path, invitationOrigin), history: { replaceState: (...args) => replaced.push(args[2]) },
    document: { hidden, getElementById: id => id === 'inviteGoogleEmail' ? googleEmail : id === 'inviteRetry' ? retry : {dataset:{}}, addEventListener() {} }, localStorage: store(storage), sessionStorage: store(tab),
    TextEncoder, crypto: { subtle: { digest: async (name, bytes) => createHash(name).update(bytes).digest() } },
    Date: Clock, setTimeout: schedule, clearTimeout: fn => timers.delete(fn), AbortController,
  });
  const api = window.PokerReferrals;
  api.mount();
  await nextTask();
  return { calls, storage, tab, api, replaced, googleEmail, advance, retry: () => retry.onclick(),
    signIn(value) { session = value; listener('SIGNED_IN', value.user, value); } };
}

test('invitation entry consumes only a single exact fragment and keeps credentials out of requests and storage', async () => {
  for (const path of [invitePath + '&ref=2', invitePath + '#access_token=test', invitePath.replace('#', '?u=1#'), '/invite#ref=%2F', '/invite#access_token=bad']) {
    const invalid = await invitation({ path });
    assert.deepEqual(invalid.replaced, ['/account.html']);
    assert.equal(invalid.calls.length, 0);
  }
  const route = await invitation({ mobile: true, path: '/account.html' });
  assert.equal(route.api.open('https://other.invalid' + invitePath), false);
  assert.equal(route.api.open(invitationOrigin + invitePath + '&code=test'), false);
  assert.equal(route.api.open(invitationOrigin + invitePath), true);
  await nextTask();
  assert.deepEqual(route.calls.at(-1), { url: '/.netlify/functions/poker-referrals', body: { action: 'intent', code: inviteCode }, auth: undefined });
  assert.doesNotMatch([...route.storage.values()].join(), new RegExp(inviteCode));
});

test('email invite follows the returned account through verification and rejects account switches, late replacement and expiry', async () => {
  for (const first of ['matching', 'different', 'expired']) {
    const { api, storage, calls } = await invitation();
    const user = { id: 'matching', email: 'private@example.invalid' };
    await api.signup('email', async () => {
      assert.deepEqual(calls.at(-1), { url: '/.netlify/functions/poker-referrals', body: { action: 'prepare', ticket: inviteTicket, email: user.email }, auth: undefined });
      assert.equal(JSON.parse([...storage.values()][0]).ticket, preparedTicket);
      return { data: { user } };
    }, user.email);
    assert.doesNotMatch([...storage.values()].join(), /private|example|access_token|matching/);
    const saved = JSON.parse([...storage.values()][0]);
    assert.deepEqual(Object.keys(saved).sort(), ['digest', 'expiresAt', 'flow', 'ticket']);
    assert.equal(saved.digest, createHash('sha256').update(preparedTicket + '|' + user.id).digest('hex'));
    const later = await invitation({ storage, path: invitePath.replace(inviteCode, 'b'.repeat(22)) });
    assert.equal(later.calls.length, 0);
    if (first === 'expired') {
      const [key, value] = [...storage][0];
      storage.set(key, JSON.stringify({ ...JSON.parse(value), expiresAt: new Date(0).toISOString() }));
    }
    later.signIn({ user: { id: first === 'expired' ? user.id : first }, access_token: 'synthetic' });
    await nextTask();
    const binds = later.calls.filter(c => c.body);
    assert.deepEqual(binds, first === 'matching' ? [{
      url: '/.netlify/functions/poker-referrals', body: { action: 'bind', ticket: preparedTicket }, auth: 'Bearer synthetic',
    }] : []);
    assert.equal(storage.size, 0);
  }
});

test('Google invitation binds only on initiating return, including native sign-in, and unavailable referrals do not block signup', async () => {
  const session = { user: { id: 'first', app_metadata: { provider: 'google' } }, access_token: 'synthetic' };
  const start = await invitation();
  start.googleEmail.value = 'private@example.invalid';
  await start.api.signup('google', async () => {});
  assert.equal(start.googleEmail.value, '');
  assert.equal(start.calls.at(-1).body.email, 'private@example.invalid');
  assert.doesNotMatch([...start.tab.values(), ...start.storage.values()].join(), /private|example|access_token/);
  const other = await invitation({ path: '/account.html', storage: start.storage, session });
  assert.equal(other.calls.some(c => c.body), false);
  const back = await invitation({ path: '/account.html', storage: start.storage, tab: start.tab, session });
  assert.equal(back.calls.filter(c => c.body?.action === 'bind').length, 1);
  assert.equal(start.storage.size + start.tab.size, 0);
  const native = await invitation();
  native.googleEmail.value = 'private@example.invalid';
  await native.api.signup('google', async () => native.signIn(session));
  await nextTask();
  assert.equal(native.calls.filter(c => c.body?.action === 'bind').length, 1);
  const disabled = await invitation({ status: 403 });
  assert.equal(await disabled.api.signup('email', async () => 'signup'), 'signup');
  assert.equal(disabled.storage.size, 0);
});

test('skipping the Google email or failing invitation preparation preserves login without attribution', async () => {
  for (const [flow, email] of [['google',''], ['google','private@example.invalid'], ['email','private@example.invalid']]) {
    const client = await invitation({ rejectPreparation: true });
    client.googleEmail.value = email;
    const session = { user: { id: 'first', app_metadata: { provider: flow } }, access_token: 'synthetic' };
    const result = await client.api.signup(flow, async () => { client.signIn(session); return 'ok'; }, email);
    assert.equal(result, 'ok');
    assert.equal(client.calls.filter(c => c.body?.action === 'prepare').length, email ? 1 : 0);
    assert.equal(client.calls.some(c => c.body?.action === 'bind'), false);
    assert.equal(client.storage.size, 0);
    assert.doesNotMatch([...client.tab.values()].join(), /private|example|access_token/);
  }
});

test('referral acknowledgement uses the active owner and advances a full authenticated batch only', async () => {
  const session = { user: { id: 'first' }, access_token: 'synthetic' };
  const notices = Array.from({length:20}, (_, i) => ({ id:'12345678-2222-4333-8444-' + String(i).padStart(12, '0'), amount:500 }));
  const ids = notices.map(item => item.id);
  const client = await invitation({ path:'/account.html', session, notices });
  await client.api.acknowledge('different', ids);
  await client.api.acknowledge('first', ['not-a-receipt']);
  assert.equal(client.calls.length, 1);
  await client.api.acknowledge('first', [...ids, ids[0]]);
  assert.deepEqual(client.calls[1], { url:'/.netlify/functions/poker-referrals', body:{action:'ack', ids}, auth:'Bearer synthetic' });
  assert.equal(client.calls.length, 3);
  assert.equal(client.calls[2].body, null);
  const stale = client.api.acknowledge('first', ids);
  client.signIn({ user: { id: 'second' }, access_token: 'new-session' });
  await stale;
  assert.equal(client.calls.filter(call => call.body).length, 1);
  const single = await invitation({ path:'/account.html', session, notices:notices.slice(0, 1) });
  await single.api.acknowledge('first', ids);
  assert.deepEqual(single.calls[1].body, {action:'ack', ids:[ids[0]]});
  assert.equal(single.calls.length, 2);
});

test('transient invitation binding retries once in foreground, then waits for a deliberate retry with a fresh session', async () => {
  const session = { user:{ id:'verified' }, access_token:'initial' };
  const client = await invitation({ bindResponses:['timeout', 429, 200] });
  await client.api.signup('email', async () => ({data:{ user:session.user }}), 'verified@example.invalid');
  client.signIn(session);
  await nextTask();
  const binds = () => client.calls.filter(c => c.body?.action === 'bind');
  await client.advance(14999);
  assert.equal(binds().length, 1);
  client.signIn({ ...session, access_token:'refreshed' });
  await client.advance(1);
  assert.equal(binds().length, 2);
  assert.equal(binds().at(-1).auth, 'Bearer refreshed');
  await client.retry();
  await client.advance(60000);
  assert.equal(binds().length, 2, 'no rapid retries or polling');
  assert.equal(client.storage.size, 1);
  await Promise.all([client.retry(),client.retry()]);
  assert.equal(binds().length, 3);
  assert.equal(client.storage.size, 0);
});

test('retry cannot cross account changes, run in the background or outlive the ticket', async () => {
  for (const outcome of ['switch', 'expired', 'terminal']) {
    const client = await invitation({ bindResponses:[outcome === 'terminal' ? 409 : 503], hidden:outcome === 'expired' });
    const first = { user:{ id:'first', app_metadata:{ provider:'google' } }, access_token:'initial' };
    client.googleEmail.value = 'first@example.invalid';
    await client.api.signup('google', async () => client.signIn(first));
    await nextTask();
    if (outcome === 'switch') client.signIn({ ...first, user:{...first.user, id:'other'} });
    await client.advance(15000);
    if (outcome === 'expired') assert.equal(client.storage.size, 1);
    else assert.equal(client.storage.size, 0);
    await client.advance(105000);
    await client.retry();
    assert.equal(client.storage.size, 0);
    assert.equal(client.calls.filter(c => c.body?.action === 'bind').length, 1);
  }
});

test('double submit rotates an invitation once and starts one signup until completion', async () => {
  const { api, calls, storage } = await invitation();
  let starts=0, finish;
  const start = () => { starts++; return new Promise(resolve=>{finish=resolve;}); };
  const submit = () => api.signup('email',start,'user@example.test');
  const first=submit(), second=submit();
  await nextTask();
  const during=submit();
  assert.equal(starts,1);
  assert.equal(calls.filter(c=>c.body?.action==='prepare').length,1);
  finish({data:{user:{id:'matching'}}});
  await Promise.all([first,second,during]);
  assert.ok(JSON.parse([...storage.values()][0]).digest);
});
