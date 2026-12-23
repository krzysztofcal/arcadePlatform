// Disposable integration experiment for #1646. Never run as an application or a CI test.
// See specs/1646-facebook-login/quickstart.md. No live project or account inputs.
import { randomBytes, createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const lab = fileURLToPath(new URL('../../.local/fb-spike/', import.meta.url));
const requireLab = createRequire(lab + 'package.json');
const requireMobile = createRequire(new URL('../../mobile/poker/package.json', import.meta.url));
const demo = 'demo-arcade-fb-spike';
const version = 'v2.200.0';
const archiveHash = '99584134a45538a950f880ed53edc2a08164e08b1d5fd8c61afde968c856bb3f';
const random = () => randomBytes(36).toString('hex');
const klog = message => process.stdout.write(message + '\n');
const stop = new AbortController();
const timeout = ms => AbortSignal.any([stop.signal, AbortSignal.timeout(ms)]);

function check(condition, label) {
  if (!condition) throw Object.assign(new Error(label), { name: 'LabError' });
}

async function listen(server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return 'http://127.0.0.1:' + server.address().port;
}

async function checkDiscovery(url, secret) {
  // This throwaway admin fixture belongs exclusively to the local unmodified Auth binary.
  const admin = requireLab('jsonwebtoken').sign({ role: 'service_role' }, secret, { expiresIn: 60 });
  async function register(identifier, issuer) {
    return fetch(url + '/admin/custom-providers', {
      method: 'POST', redirect: 'error', signal: timeout(12000),
      headers: { authorization: 'Bearer ' + admin, 'content-type': 'application/json' },
      body: JSON.stringify({ provider_type: 'oidc', identifier: 'custom:' + identifier, name: identifier,
        issuer, client_id: demo, client_secret: random(), enabled: true })
    });
  }
  const control = await register('control', 'https://accounts.google.com');
  check(control.status === 201, 'OIDC control failed');
  const response = await register('firebase', 'https://securetoken.google.com/' + demo);
  const error = await response.json();
  check(response.status === 400 && error.error_code === 'validation_failed' &&
    error.msg?.includes('authorization_endpoint') && error.msg.includes('token_endpoint'),
    'Firebase discovery result changed');
  klog('Local OIDC control 201. Firebase 400, missing authorization_endpoint and token_endpoint.');
  for (const [grant, request, reason] of [
    ['id_token', { provider: 'facebook', access_token: 'fixture' }, 'id_token required'],
    ['urn:ietf:params:oauth:grant-type:token-exchange', {}, 'unsupported_grant_type']
  ]) {
    const result = await fetch(url + '/token?grant_type=' + encodeURIComponent(grant), {
      method: 'POST', redirect: 'error', signal: timeout(5000),
      headers: { 'content-type': 'application/json' }, body: JSON.stringify(request)
    });
    const data = await result.json();
    check(result.status === 400 && (data.error_description || data.msg) === reason, 'Grant result changed');
    klog('Local Auth 400, ' + reason);
  }
}

async function emulatorLogin(base, subject) {
  // The emulator cannot process real Facebook access tokens. Its ID-token fixtures
  // are unsigned. Inspect their shape only. Never accept them for authentication.
  const postBody = new URLSearchParams({ providerId: 'facebook.com',
    id_token: JSON.stringify({ sub: subject, email: subject + '@example.invalid' }) });
  const result = await fetch(base + '/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo', {
    method: 'POST', headers: { 'content-type': 'application/json' }, redirect: 'error',
    signal: timeout(5000),
    body: JSON.stringify({ postBody: postBody.toString(), requestUri: 'http://localhost', returnSecureToken: true })
  });
  check(result.ok, 'Emulator sign-in failed');
  const data = await result.json();
  const claims = JSON.parse(Buffer.from(data.idToken.split('.')[1], 'base64url'));
  check(claims.iss === 'https://securetoken.google.com/' + demo && claims.aud === demo &&
    claims.sub === data.localId && claims.firebase.sign_in_provider === 'facebook.com', 'Unexpected fixture');
  const ids = claims.firebase.identities['facebook.com'];
  check(ids.length === 1 && ids[0] === subject, 'Unexpected provider identity');
  return { subject: ids[0], uid: data.localId, token: data.idToken, fresh: data.isNewUser };
}

async function exercise(url, emulator, secret) {
  const { GoTrueClient } = requireMobile('@supabase/auth-js');
  const { legacyHandler: mint } = await import('../../netlify/functions/ws-mint-token.mjs');
  const { verifyToken } = await import('../../ws-server/poker/auth/verify-token.mjs');
  process.env.SUPABASE_JWT_SECRET = secret;
  process.env.WS_AUTH_TEST_SECRET = random();
  process.env.XP_CORS_ALLOW = 'https://localhost';
  const saved = new Map();
  const storage = { getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v), removeItem: k => saved.delete(k) };
  const connect = () => new GoTrueClient({ url, storage, storageKey: 'fixture', autoRefreshToken: false,
    detectSessionInUrl: false, persistSession: true, fetch: (target, options) => {
      check(new URL(target).origin === url, 'Unexpected Auth target');
      return fetch(target, { ...options, redirect: 'error', signal: timeout(5000) });
    } });
  const credentials = { email: 'control@example.invalid', password: random() };
  let client = connect();
  const initial = await client.signUp(credentials);
  check(!initial.error && initial.data.session?.user.id, 'Local signup failed');
  const player = initial.data.user.id;
  async function verifyStoredSession() {
    // Verify persistence and ask the local Auth server to confirm the user before WS mint.
    const { data: { session }, error } = await client.getSession();
    check(!error && session?.user.id === player && session.access_token, 'Unexpected stored session');
    const confirmed = await client.getUser(session.access_token);
    check(!confirmed.error && confirmed.data.user?.id === player, 'Auth did not confirm the stored user');
    const response = await mint({ httpMethod: 'POST', headers: { origin: 'https://localhost',
      authorization: 'Bearer ' + session.access_token }, body: '{}' });
    const body = JSON.parse(response.body);
    check(response.statusCode === 200 && body.mode === 'user' && body.userId === player, 'WS mint failed');
    const verified = verifyToken({ token: body.token });
    check(verified.ok && verified.userId === player, 'WS identity changed');
  }
  async function logout() {
    const signOut = await client.signOut();
    const state = await client.getSession();
    check(!signOut.error && !state.error && state.data.session === null, 'Logout failed');
  }
  await verifyStoredSession();
  client = connect();
  await verifyStoredSession();
  check(!(await client.refreshSession()).error, 'Refresh failed');
  await verifyStoredSession();
  await logout();

  // Assumed pre-existing reference. A comparison is not proof of account ownership.
  const reference = { provider: 'facebook', provider_id: '10002001', user_id: player };
  const match = row => reference.provider === 'facebook' && row.subject === reference.provider_id ? reference.user_id : null;
  const first = await emulatorLogin(emulator, reference.provider_id);
  const other = await emulatorLogin(emulator, '10002002');
  check(first.fresh && first.uid !== player && match(first) === player, 'Missing fixture reference');
  check(other.fresh && other.uid !== first.uid && !match(other), 'Fixture identity collision');
  for (let i = 0; i < 5; i++) {
    const again = await emulatorLogin(emulator, reference.provider_id);
    check(!again.fresh && again.uid === first.uid && match(again) === player, 'Unstable provider identity');
  }
  klog('Firebase emulator: 5/5 stable fixture matches, second subject distinct.');
  const denied = await client.signInWithIdToken({ provider: 'custom:firebase', token: first.token });
  const state = await client.getSession();
  check(denied.error?.status === 400 && denied.error.code === 'validation_failed' && !denied.data?.session && !state.error && state.data.session === null,
    'Unregistered provider result changed');
  for (let i = 0; i < 5; i++) {
    const { error } = await client.signInWithPassword(credentials);
    check(!error, 'Control login failed');
    await verifyStoredSession();
    await logout();
  }
  klog('Password control: SDK restore, refresh, WS mint and verification, 5/5 login and logout.');
}

async function run() {
  check(process.argv[2] === '--local-only' && process.argv.length === 3, 'Expected --local-only');
  check(Object.keys(process.env).every(key => ['PATH', 'LANG', 'LC_ALL', 'TZ'].includes(key)), 'Run with an empty environment');
  check(process.platform === 'linux' && process.arch === 'x64' && process.getuid() !== 0, 'Use non-root Linux x64');
  const archive = lab + 'auth.tar.xz';
  check(createHash('sha256').update(readFileSync(archive)).digest('hex') === archiveHash, 'Auth archive mismatch');
  check(requireLab('./node_modules/firebase-tools/package.json').version === '16.0.1', 'Emulator version mismatch');
  check(requireMobile('@supabase/auth-js/package.json').version === '2.118.0', 'APK SDK version mismatch');
  check(requireLab('jsonwebtoken/package.json').version === '9.0.3', 'Unexpected local token library');
  const { createApp } = requireLab('./node_modules/firebase-tools/lib/emulator/auth/server.js');
  const app = await createApp(demo);
  const pg = '/usr/lib/postgresql/17/bin/';
  const env = { PATH: '/usr/bin:/bin', LANG: 'C', GOMAXPROCS: '1', GOMEMLIMIT: '110MiB' };
  const secret = random();
  const reservation = createServer();
  const url = await listen(reservation);
  reservation.close();
  process.once('SIGINT', () => stop.abort());
  process.once('SIGTERM', () => stop.abort());
  const dir = mkdtempSync(lab + 'run-');
  let auth, emulator;
  const command = (bin, args, vars = env) => execFileSync(bin, args, {
    cwd: dir, env: vars, timeout: 16000, stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8'
  }).trim();
  const sql = query => command(pg + 'psql', ['-XAt', '-h', dir, '-p', '5432', '-U', 'spike', '-d', 'postgres',
    '-v', 'ON_ERROR_STOP=1', '-c', query]);
  try {
    check(/^[/a-zA-Z0-9._-]+$/.test(dir) && dir.length < 91, 'Need short socket path');
    command('/usr/bin/tar', ['-xJf', archive, '--no-same-owner', '--no-same-permissions', 'auth', 'migrations']);
    command(pg + 'initdb', ['-D', 'pg', '-U', 'spike', '--encoding=UTF8', '--no-locale', '--auth-host=reject', '--auth-local=trust']);
    stop.signal.throwIfAborted();
    command(pg + 'pg_ctl', ['-D', 'pg', '-w', '-t', '10', '-l', 'postgres.log', '-o',
      '-k ' + dir + ' -c listen_addresses= -c shared_buffers=12MB -c max_connections=12 -c jit=off', 'start']);
    check(sql("show listen_addresses") === '', 'PostgreSQL must use a private socket');
    sql('create role postgres; create schema auth; create role authenticated; create role anon; create role service_role; create role supabase_auth_admin;');
    const dsn = 'postgres://spike@/postgres?host=' + dir + '&sslmode=disable&search_path=auth';
    const local = { ...env, DB_NAMESPACE: 'auth', DATABASE_URL: dsn, GOTRUE_DB_DATABASE_URL: dsn,
      GOTRUE_DB_DRIVER: 'postgres', GOTRUE_DB_MAX_POOL_SIZE: '4', API_EXTERNAL_URL: url, GOTRUE_SITE_URL: url,
      GOTRUE_API_HOST: '127.0.0.1', GOTRUE_API_PORT: new URL(url).port, GOTRUE_JWT_ADMIN_ROLES: 'service_role',
      GOTRUE_JWT_AUD: 'authenticated', GOTRUE_JWT_DEFAULT_GROUP_NAME: 'authenticated', GOTRUE_JWT_SECRET: secret,
      GOTRUE_CUSTOM_OAUTH_ENABLED: 'true', GOTRUE_EXTERNAL_EMAIL_ENABLED: 'true', GOTRUE_MAILER_AUTOCONFIRM: 'true' };
    stop.signal.throwIfAborted();
    command(dir + '/auth', ['migrate'], local);
    stop.signal.throwIfAborted();
    auth = spawn(dir + '/auth', ['serve'], { cwd: dir, env: local, stdio: 'ignore' });
    await once(auth, 'spawn');
    let ready = false;
    for (let i = 0; i < 40 && !ready && auth.exitCode === null; i++) {
      await sleep(100, null, { signal: stop.signal });
      const response = await fetch(url + '/health', { redirect: 'error', signal: timeout(600) }).catch(() => null);
      ready = response?.ok && (await response.json()).version === version;
    }
    check(ready && auth.exitCode === null, 'Local Auth startup failed');
    await checkDiscovery(url, secret);
    check(sql('select count(*) from auth.sessions') === '0', 'Unexpected prior session');
    emulator = createServer(app);
    await exercise(url, await listen(emulator), secret);
    check(sql('select (select count(*) from auth.users), (select count(*) from auth.sessions), (select count(*) from auth.refresh_tokens)') === '1|0|0', 'Unexpected final control state');
  } finally {
    emulator?.close();
    emulator?.closeAllConnections();
    if (auth?.pid && auth.exitCode === null && auth.signalCode === null) {
      auth.kill();
      const timer = setTimeout(() => auth.kill('SIGKILL'), 3000);
      await once(auth, 'exit');
      clearTimeout(timer);
    }
    if (existsSync(dir + '/pg/postmaster.pid')) command(pg + 'pg_ctl', ['-D', 'pg', '-m', 'immediate', '-w', 'stop']);
    rmSync(dir, { recursive: true, force: true });
  }
}

run().then(() => {
  klog('Direct Firebase to Supabase Auth: BLOCKED. No Facebook session established.');
}).catch(error => {
  const reason = error.name === 'LabError' ? error.message : 'check setup and connectivity';
  klog('Experiment inconclusive. ' + reason);
  process.exitCode = 1;
});
