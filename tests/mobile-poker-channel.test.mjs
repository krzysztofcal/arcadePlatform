import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdtempSync, copyFileSync, mkdirSync, writeFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  ANALYTICS_DISABLED_DEFAULTS,
  buildFullBackupContentXml,
  buildDataExtractionRulesXml,
  facebookConfig,
  META_DISABLED,
  callbackIntentFilter,
  assertFirebaseConfig,
  buildResources,
  configureDiagnosticsManifest,
  configureManifest,
  resolveChannel,
  APPROVED_PRODUCTION_APP_ID,
  assertChannelIdentity,
  releaseVersion,
  stageBillingEnabled,
  productionBillingEnabled,
  billingEnabled,
  buildIdentity,
  verifyPackagedConfig,
  LAUNCHER_BACKGROUND,
  launcherIconResources,
  googleWebClientId,
  googleSignInResource,
  GOOGLE_SIGNIN_DEPENDENCIES,
  removeUnusedLibraryPermissions,
  disableFirebaseAutoInit,
  stripStageQaJava,
  stripStageBillingJava
} from '../mobile/poker/configure-android.mjs';
import { verifyMergedDiagnosticsManifest } from '../mobile/poker/verify-android-diagnostics.mjs';

// Synthetic, well-formed public Web OAuth client ID (not a real client).
const TEST_GOOGLE_WEB_CLIENT_ID = '123456789012-abcdefghijklmnopqrstuvwxyz012345.apps.googleusercontent.com';

const require = createRequire(import.meta.url);
const security = require('../mobile/poker/security.cjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '..');

const stageConfig = JSON.parse(readFileSync(new URL('../mobile/poker/stage-public.json', import.meta.url), 'utf8'));
const prodConfig = JSON.parse(readFileSync(new URL('../mobile/poker/production-public.json', import.meta.url), 'utf8'));

function makeJwt(payload, header = { alg: 'HS256', typ: 'JWT' }, sig = 'fakesig') {
  const h = typeof header === 'string' ? header : Buffer.from(JSON.stringify(header)).toString('base64url');
  const b = typeof payload === 'string' ? payload : Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${h}.${b}.${sig}`;
}

test('production config: validateProduction passes, validate throws (#1286 gate), channel === "production", anon JWT ref/role correct', () => {
  assert.equal(security.validateProduction(prodConfig), prodConfig);
  assert.throws(() => security.validate(prodConfig), /Invalid public Stage configuration/);
  assert.equal(security.channel(prodConfig), 'production');

  const anonPayload = JSON.parse(Buffer.from(prodConfig.supabaseAnonKey.split('.')[1], 'base64url').toString());
  assert.equal(anonPayload.ref, 'otbqfijerkieoxwpxjnm');
  assert.equal(anonPayload.role, 'anon');
});

test('bind: stage and production bind channel, config, and channel redirect', () => {
  const boundStage = security.bind(stageConfig);
  assert.equal(boundStage.channel, 'stage');
  assert.equal(boundStage.config, stageConfig);
  assert.equal(boundStage.redirectTo, 'arcadepoker-stage://auth/callback');

  const boundProd = security.bind(prodConfig);
  assert.equal(boundProd.channel, 'production');
  assert.equal(boundProd.config, prodConfig);
  assert.equal(boundProd.redirectTo, 'https://play.kcswh.pl/app/auth/callback');
});

test('redirectFor returns exact channel redirect string and throws on unknown channel', () => {
  assert.equal(security.redirectFor('stage'), 'arcadepoker-stage://auth/callback');
  assert.equal(security.redirectFor('production'), 'https://play.kcswh.pl/app/auth/callback');
  assert.throws(() => security.redirectFor('unknown'), /Unknown channel/);
  assert.throws(() => security.redirectFor(''), /Unknown channel/);
});

test('bind rejects mixed tuples, swapped anon keys, and crafted service_role JWT', () => {
  // Mixed tuples
  assert.throws(() => security.bind({ ...stageConfig, apiOrigin: prodConfig.apiOrigin }));
  assert.throws(() => security.bind({ ...prodConfig, apiOrigin: stageConfig.apiOrigin }));
  assert.throws(() => security.bind({ ...stageConfig, wsUrl: prodConfig.wsUrl }));
  assert.throws(() => security.bind({ ...prodConfig, supabaseUrl: stageConfig.supabaseUrl }));

  // Swapped anon keys
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: stageConfig.supabaseAnonKey }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...stageConfig, supabaseAnonKey: prodConfig.supabaseAnonKey }), /Invalid public anon key/);

  // Crafted service_role JWT
  const serviceRoleJwt = makeJwt({ iss: 'supabase', ref: 'otbqfijerkieoxwpxjnm', role: 'service_role' });
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: serviceRoleJwt }), /Invalid public anon key/);

  // Corrupted / malformed anon keys (segment counts, empty segments)
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: 'not-a-jwt' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: 'a.b' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: '.payload.sig' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: 'h.payload.' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: 'h..sig' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: 'h.p.s.extra' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: 'a.invalid-base64!.c' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: 'a.' + Buffer.from('not json').toString('base64url') + '.c' }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: null }), /Invalid public anon key/);

  // Non-JSON header
  const badHeaderJwt = `${Buffer.from('not-json').toString('base64url')}.${Buffer.from(JSON.stringify({ ref: 'otbqfijerkieoxwpxjnm', role: 'anon' })).toString('base64url')}.sig`;
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: badHeaderJwt }), /Invalid public anon key/);

  // Header missing or non-string alg
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: makeJwt({ ref: 'otbqfijerkieoxwpxjnm', role: 'anon' }, { typ: 'JWT' }) }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: makeJwt({ ref: 'otbqfijerkieoxwpxjnm', role: 'anon' }, { alg: 123, typ: 'JWT' }) }), /Invalid public anon key/);
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: makeJwt({ ref: 'otbqfijerkieoxwpxjnm', role: 'anon' }, { alg: '', typ: 'JWT' }) }), /Invalid public anon key/);

  // Header with typ present and not 'JWT'
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: makeJwt({ ref: 'otbqfijerkieoxwpxjnm', role: 'anon' }, { alg: 'HS256', typ: 'JWE' }) }), /Invalid public anon key/);

  // Header without typ (typ is optional) passes
  const noTypJwt = makeJwt({ ref: 'otbqfijerkieoxwpxjnm', role: 'anon' }, { alg: 'HS256' });
  assert.equal(security.bind({ ...prodConfig, supabaseAnonKey: noTypJwt }).channel, 'production');

  // Payload with wrong ref
  assert.throws(() => security.bind({ ...prodConfig, supabaseAnonKey: makeJwt({ ref: 'wrongref', role: 'anon' }) }), /Invalid public anon key/);

  // Real Stage and Production keys pass
  assert.equal(security.bind(stageConfig).channel, 'stage');
  assert.equal(security.bind(prodConfig).channel, 'production');
});

test('stage config: validate passes, validateProduction throws, channel === "stage"', () => {
  assert.equal(security.validate(stageConfig).apiOrigin, stageConfig.apiOrigin);
  assert.throws(() => security.validateProduction(stageConfig), /Invalid public Production configuration/);
  assert.equal(security.channel(stageConfig), 'stage');
});

test('mixed tuples and invalid origin variants fail both validators and channel throws', () => {
  const fields = ['apiOrigin', 'supabaseUrl', 'wsUrl'];

  for (const field of fields) {
    // Stage config with one Production value
    const stageWithProd = { ...stageConfig, [field]: prodConfig[field] };
    assert.throws(() => security.validate(stageWithProd));
    assert.throws(() => security.validateProduction(stageWithProd));
    assert.throws(() => security.channel(stageWithProd));

    // Production config with one Stage value
    const prodWithStage = { ...prodConfig, [field]: stageConfig[field] };
    assert.throws(() => security.validate(prodWithStage));
    assert.throws(() => security.validateProduction(prodWithStage));
    assert.throws(() => security.channel(prodWithStage));
  }

  // Extra-path, credential, trailing-slash, and protocol variants of https://play.kcswh.pl
  const originVariants = [
    'https://play.kcswh.pl/',
    'https://play.kcswh.pl/path',
    'https://play.kcswh.pl/u/test',
    'https://user:pass@play.kcswh.pl',
    'https://user@play.kcswh.pl',
    'http://play.kcswh.pl',
    'https://play.kcswh.pl:443',
    'https://evil.kcswh.pl'
  ];

  for (const apiOrigin of originVariants) {
    const invalidProd = { ...prodConfig, apiOrigin };
    assert.throws(() => security.validateProduction(invalidProd));
    assert.throws(() => security.channel(invalidProd));
  }
});

test('forPreview still rejects a binding whose resulting config is Production', () => {
  const sha = 'a'.repeat(40);
  const binding = {
    prNumber: 1160,
    sourceSha: sha,
    apiOrigin: 'https://deploy-preview-1160--playkcswh.netlify.app',
    netlify: {
      deployId: '6ae3c8f8dfcc32f97a6aba47',
      sourceSha: sha,
      reviewId: 1160,
      context: 'deploy-preview',
      state: 'ready',
      siteId: 'f7e19a84-28f7-41f7-978a-f3b4552a404d',
      siteName: 'playkcswh',
      origin: 'https://deploy-preview-1160--playkcswh.netlify.app'
    }
  };

  // Binding with Production origin fails
  assert.throws(() => security.forPreview(stageConfig, { ...binding, apiOrigin: 'https://play.kcswh.pl' }, 1160, sha));

  // Passing Production config as base fails validation in forPreview
  assert.throws(() => security.forPreview(prodConfig, binding, 1160, sha));
});

test('packager fail-closed for production with stage config, preview binding, and bogus channel without creating www', (t) => {
  const wwwPath = path.join(rootDir, 'mobile/poker/www');
  if (existsSync(wwwPath)) {
    t.skip('mobile/poker/www already exists; skipping to avoid deletion or interference');
    return;
  }

  const cleanEnv = { ...process.env };
  delete cleanEnv.CI;
  delete cleanEnv.GITHUB_ACTIONS;

  // 1. MOBILE_CHANNEL=production with Stage capacitor config in rootDir fails before www
  const prodRun = spawnSync(process.execPath, ['mobile/poker/package-web.mjs'], {
    cwd: rootDir,
    env: { ...cleanEnv, MOBILE_CHANNEL: 'production' },
    encoding: 'utf8'
  });
  assert.notEqual(prodRun.status, 0);
  assert.match(prodRun.stderr, /Production appId mismatch/);
  assert.equal(existsSync(wwwPath), false);

  // 2. MOBILE_CHANNEL=bogus fails before www
  const bogusRun = spawnSync(process.execPath, ['mobile/poker/package-web.mjs'], {
    cwd: rootDir,
    env: { ...cleanEnv, MOBILE_CHANNEL: 'bogus' },
    encoding: 'utf8'
  });
  assert.notEqual(bogusRun.status, 0);
  assert.match(bogusRun.stderr, /Unknown MOBILE_CHANNEL/);
  assert.equal(existsSync(wwwPath), false);

  // 2b. An empty MOBILE_CHANNEL never silently selects Stage
  const emptyRun = spawnSync(process.execPath, ['mobile/poker/package-web.mjs'], {
    cwd: rootDir,
    env: { ...cleanEnv, MOBILE_CHANNEL: '' },
    encoding: 'utf8'
  });
  assert.notEqual(emptyRun.status, 0);
  assert.match(emptyRun.stderr, /Empty MOBILE_CHANNEL/);
  assert.equal(existsSync(wwwPath), false);

  // 3. Production with Preview binding env fails in a temp copy before creating www
  const tempPoker = mkdtempSync(path.join(os.tmpdir(), 'poker-packager-'));
  try {
    for (const name of ['package-web.mjs', 'configure-android.mjs', 'security.cjs', 'production-public.json', 'stage-public.json', 'package.json', 'licensed-audio.mjs']) {
      copyFileSync(path.join(rootDir, 'mobile/poker', name), path.join(tempPoker, name));
    }
    copyFileSync(path.join(rootDir, 'mobile/poker/capacitor.production.json'), path.join(tempPoker, 'capacitor.config.json'));
    const bindingRun = spawnSync(process.execPath, ['package-web.mjs'], {
      cwd: tempPoker,
      env: {
        ...cleanEnv,
        MOBILE_CHANNEL: 'production',
        MOBILE_PREVIEW_BINDING: '/tmp/fake-binding.json',
        MOBILE_VERSION_NAME: '1.0.0',
        MOBILE_VERSION_CODE: '1'
      },
      encoding: 'utf8'
    });
    assert.notEqual(bindingRun.status, 0);
    assert.match(bindingRun.stderr, /Production packaging cannot use a Preview binding/);
    assert.equal(existsSync(path.join(tempPoker, 'www')), false);
  } finally {
    rmSync(tempPoker, { recursive: true, force: true });
  }
});

test('stage regression: capacitor appId, redirectTo, and configure-android path derivation', () => {
  const capConfig = JSON.parse(readFileSync(new URL('../mobile/poker/capacitor.config.json', import.meta.url), 'utf8'));
  assert.equal(capConfig.appId, 'pl.kcswh.arcadepoker.stage');
  assert.equal(security.redirectTo, 'arcadepoker-stage://auth/callback');

  const configureSrc = readFileSync(new URL('../mobile/poker/configure-android.mjs', import.meta.url), 'utf8');
  assert.equal(configureSrc.includes('pl/kcswh/arcadepoker/stage'), false);

  const derivedPath = capConfig.appId.split('.').join('/');
  assert.equal(derivedPath, 'pl/kcswh/arcadepoker/stage');
});

const stageFilterLiteral = `<intent-filter>
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="arcadepoker-stage" android:host="auth" android:path="/callback" />
</intent-filter>`;

const prodFilterLiteral = `<intent-filter android:autoVerify="true">
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="https" android:host="play.kcswh.pl" android:path="/app/auth/callback" />
</intent-filter>`;

test('callbackIntentFilter: stage matches exact literal, production matches expected App Link filter, unknown throws', () => {
  // 1. callbackIntentFilter('stage') equals the exact current literal
  assert.equal(callbackIntentFilter('stage'), stageFilterLiteral);

  // 2. callbackIntentFilter('production') equals the exact expected Production filter string
  const prodFilter = callbackIntentFilter('production');
  assert.equal(prodFilter, prodFilterLiteral);
  assert.equal(prodFilter.includes('android:autoVerify="true"'), true);
  assert.equal(prodFilter.includes('android:scheme="https"'), true);
  assert.equal(prodFilter.includes('android:host="play.kcswh.pl"'), true);
  assert.equal(prodFilter.includes('android:path="/app/auth/callback"'), true);
  assert.equal(prodFilter.includes('android.intent.action.VIEW'), true);
  assert.equal(prodFilter.includes('android.intent.category.DEFAULT'), true);
  assert.equal(prodFilter.includes('android.intent.category.BROWSABLE'), true);
  assert.equal(prodFilter.includes('arcadepoker-stage'), false);
  assert.equal(prodFilter.includes('pathPrefix'), false);
  assert.equal(prodFilter.includes('pathPattern'), false);

  // Unknown throws
  assert.throws(() => callbackIntentFilter('bogus'), /Unknown MOBILE_CHANNEL/);
});

test('configureManifest: stage byte-identical, production App Link, idempotent guard, activity missing guard', () => {
  const minimalTemplate = `<manifest><application><activity android:name=".MainActivity">\n    <intent-filter>MAIN/LAUNCHER</intent-filter>\n</activity></application></manifest>`;

  // 3. Stage output equals the template with the old replacement applied
  const expectedStage = minimalTemplate.replace('</activity>', `${stageFilterLiteral}\n</activity>`);
  const stageOutput = configureManifest(minimalTemplate, 'stage');
  assert.equal(stageOutput, expectedStage);

  // Production output contains the App Link filter and no Stage scheme
  const prodOutput = configureManifest(minimalTemplate, 'production');
  assert.equal(prodOutput.includes(prodFilterLiteral), true);
  assert.match(prodOutput, /<intent-filter android:autoVerify="true">[^]*?<data android:scheme="https" android:host="play\.kcswh\.pl" android:path="\/invite" \/>/);
  assert.equal(prodOutput.includes('android:autoVerify="true"'), true);
  assert.equal(prodOutput.includes('arcadepoker-stage'), false);

  // Re-running on configured xml throws Callback already configured
  assert.throws(() => configureManifest(stageOutput, 'stage'), /Callback already configured/);
  assert.throws(() => configureManifest(stageOutput, 'production'), /Callback already configured/);
  assert.throws(() => configureManifest(prodOutput, 'stage'), /Callback already configured/);
  assert.throws(() => configureManifest(prodOutput, 'production'), /Callback already configured/);

  // Template without </activity> throws
  const templateNoActivity = '<manifest><application></application></manifest>';
  assert.throws(() => configureManifest(templateNoActivity, 'stage'), /Android template activity missing/);
  assert.throws(() => configureManifest(templateNoActivity, 'production'), /Android template activity missing/);
});

test('resolveChannel: undefined defaults to stage, empty/whitespace throws, valid channels preserved, unknown throws', () => {
  // 4. resolveChannel: undefined → stage; '' and '  ' → throw; 'bogus', 'Production', 'prod' → throw
  assert.equal(resolveChannel({}), 'stage');
  assert.equal(resolveChannel({ MOBILE_CHANNEL: undefined }), 'stage');
  assert.equal(resolveChannel({ MOBILE_CHANNEL: 'stage' }), 'stage');
  assert.equal(resolveChannel({ MOBILE_CHANNEL: 'production' }), 'production');

  assert.throws(() => resolveChannel({ MOBILE_CHANNEL: '' }), /Empty MOBILE_CHANNEL/);
  assert.throws(() => resolveChannel({ MOBILE_CHANNEL: '  ' }), /Empty MOBILE_CHANNEL/);
  assert.throws(() => resolveChannel({ MOBILE_CHANNEL: '\t\n' }), /Empty MOBILE_CHANNEL/);

  assert.throws(() => resolveChannel({ MOBILE_CHANNEL: 'bogus' }), /Unknown MOBILE_CHANNEL/);
  assert.throws(() => resolveChannel({ MOBILE_CHANNEL: 'Production' }), /Unknown MOBILE_CHANNEL/);
  assert.throws(() => resolveChannel({ MOBILE_CHANNEL: 'prod' }), /Unknown MOBILE_CHANNEL/);
});

test('assertChannelIdentity: stage with Stage id passes, mismatches throw, production approved id passes', () => {
  assert.equal(APPROVED_PRODUCTION_APP_ID, 'pl.kcswh.arcadepoker');

  // Stage with the Stage id passes
  assert.doesNotThrow(() => assertChannelIdentity('stage', 'pl.kcswh.arcadepoker.stage'));

  // Stage with another id throws Stage appId mismatch
  assert.throws(() => assertChannelIdentity('stage', 'pl.kcswh.arcadepoker.other'), /Stage appId mismatch/);
  assert.throws(() => assertChannelIdentity('stage', 'pl.kcswh.arcadepoker'), /Stage appId mismatch/);

  // Production with approved id passes
  assert.doesNotThrow(() => assertChannelIdentity('production', 'pl.kcswh.arcadepoker'));

  // Production with Stage id or other id throws Production appId mismatch
  assert.throws(() => assertChannelIdentity('production', 'pl.kcswh.arcadepoker.stage'), /Production appId mismatch/);
  assert.throws(() => assertChannelIdentity('production', 'pl.kcswh.arcadepoker.other'), /Production appId mismatch/);

  // Invalid ids throw Invalid appId in capacitor.config.json
  const invalidIds = ['', ' ', 'pl', '123.app.id', 'pl.kcswh.ArcadePoker', 'pl..kcswh', 'pl.kcswh/poker'];
  for (const invalidId of invalidIds) {
    assert.throws(() => assertChannelIdentity('stage', invalidId), /Invalid appId in capacitor\.config\.json/);
    assert.throws(() => assertChannelIdentity('production', invalidId), /Invalid appId in capacitor\.config\.json/);
  }

  // Unknown channel throws
  assert.throws(() => assertChannelIdentity('bogus', 'pl.kcswh.arcadepoker'), /Unknown MOBILE_CHANNEL/);
});

test('Billing is available only in an explicitly enabled Stage AAB or Production Billing build', () => {
  assert.equal(stageBillingEnabled('stage', {}), false);
  assert.equal(stageBillingEnabled('production', {}), false);
  assert.equal(stageBillingEnabled('stage', { MOBILE_STAGE_AAB: '1', MOBILE_STAGE_BILLING: '1' }), true);
  assert.throws(() => stageBillingEnabled('stage', { MOBILE_STAGE_BILLING: '1' }), /Stage AAB/);
  assert.throws(() => stageBillingEnabled('production', { MOBILE_STAGE_AAB: '1', MOBILE_STAGE_BILLING: '1' }), /Stage AAB/);

  assert.equal(productionBillingEnabled('production', {}), false);
  assert.equal(productionBillingEnabled('production', { MOBILE_PRODUCTION_BILLING: '' }), false);
  assert.equal(productionBillingEnabled('production', { MOBILE_PRODUCTION_BILLING: '0' }), false);
  assert.equal(productionBillingEnabled('production', { MOBILE_PRODUCTION_BILLING: '1' }), true);
  assert.equal(billingEnabled('production', {}), false);
  assert.equal(billingEnabled('production', { MOBILE_PRODUCTION_BILLING: '1' }), true);
  for (const ch of ['stage', 'bogus', '']) {
    assert.throws(() => productionBillingEnabled(ch, { MOBILE_PRODUCTION_BILLING: '1' }), /Production/);
    assert.throws(() => billingEnabled(ch, { MOBILE_PRODUCTION_BILLING: '1' }), /Production/);
  }
  assert.throws(() => billingEnabled('stage', { MOBILE_STAGE_AAB: '1', MOBILE_STAGE_BILLING: '1', MOBILE_PRODUCTION_BILLING: '1' }), /Production/);
  for (const bad of ['yes', 'true', '2', ' 1']) {
    assert.throws(() => productionBillingEnabled('production', { MOBILE_PRODUCTION_BILLING: bad }), /Production/);
  }
});

test('#1442 launcher icon: distinct per-channel background and unknown channels rejected', () => {
  assert.notEqual(LAUNCHER_BACKGROUND.production, LAUNCHER_BACKGROUND.stage);
  for (const channel of ['bogus', 'constructor', '']) assert.throws(() => launcherIconResources(channel), /Unknown MOBILE_CHANNEL/);
});

test('#1429 build identity uses the same version selection as Gradle for every build mode', () => {
  const sha = 'cdd4c0fa8f9eb877c8cb170b5fcb1526460da925';
  const stageAab = { MOBILE_STAGE_AAB: '1', MOBILE_VERSION_NAME: '0.1.1', MOBILE_VERSION_CODE: '2' };
  const billing = { ...stageAab, MOBILE_STAGE_BILLING: '1' };
  const prod = { MOBILE_VERSION_NAME: '1.0.3', MOBILE_VERSION_CODE: '4' };
  assert.deepEqual(buildIdentity('stage', releaseVersion('stage', {}), stageBillingEnabled('stage', {}), sha), { versionName: '0.0.1', versionCode: 1, variant: 'Stage', sha: 'cdd4c0fa' });
  assert.deepEqual(buildIdentity('stage', releaseVersion('stage', stageAab), stageBillingEnabled('stage', stageAab), sha), { versionName: '0.1.1', versionCode: 2, variant: 'Stage', sha: 'cdd4c0fa' });
  assert.deepEqual(buildIdentity('stage', releaseVersion('stage', billing), stageBillingEnabled('stage', billing), sha), { versionName: '0.1.1', versionCode: 2, variant: 'Stage Billing', sha: 'cdd4c0fa' });
  assert.deepEqual(buildIdentity('production', releaseVersion('production', prod), billingEnabled('production', {}), sha), { versionName: '1.0.3', versionCode: 4, variant: 'Production', sha: 'cdd4c0fa' });
  assert.deepEqual(buildIdentity('production', releaseVersion('production', prod), billingEnabled('production', { MOBILE_PRODUCTION_BILLING: '1' }), sha), { versionName: '1.0.3', versionCode: 4, variant: 'Production Billing', sha: 'cdd4c0fa' });
  assert.throws(() => buildIdentity('stage', releaseVersion('stage', {}), false, 'main'), /Invalid build SHA/);
  const packageWeb = readFileSync(new URL('../mobile/poker/package-web.mjs', import.meta.url), 'utf8');
  assert.match(packageWeb, /MOBILE_POKER_BUILD = Object\.freeze\(' \+ JSON\.stringify\(buildIdentity\(channel, version, billing, config\.sha\)\)/);
  const configure = readFileSync(new URL('../mobile/poker/configure-android.mjs', import.meta.url), 'utf8');
  assert.match(configure, /versionName "\$\{version\.name\}"/);
  assert.match(configure, /versionCode \$\{version\.code\}/);
  assert.doesNotMatch(readFileSync(new URL('../account.html', import.meta.url), 'utf8'), /mobileBuildFooter/, 'WWW Account stays unchanged');
});

test('releaseVersion: stage fixed, production valid, invalid or missing inputs throw', () => {
  // Stage is fixed and ignores env
  assert.deepEqual(releaseVersion('stage'), { name: '0.0.1', code: 1 });
  assert.deepEqual(releaseVersion('stage', {}), { name: '0.0.1', code: 1 });
  assert.deepEqual(releaseVersion('stage', { MOBILE_VERSION_NAME: 'bad', MOBILE_VERSION_CODE: 'bad' }), { name: '0.0.1', code: 1 });

  // Production valid
  assert.deepEqual(releaseVersion('stage', { MOBILE_STAGE_AAB: '1', MOBILE_VERSION_NAME: '0.1.0', MOBILE_VERSION_CODE: '2' }), { name: '0.1.0', code: 2 });
  assert.throws(() => releaseVersion('stage', { MOBILE_STAGE_AAB: '1', MOBILE_VERSION_NAME: '0.1.0', MOBILE_VERSION_CODE: 'bad' }), /Invalid MOBILE_VERSION_CODE/);

  assert.deepEqual(releaseVersion('production', { MOBILE_VERSION_NAME: '1.0.0', MOBILE_VERSION_CODE: '1' }), { name: '1.0.0', code: 1 });
  assert.deepEqual(releaseVersion('production', { MOBILE_VERSION_NAME: '10.20.300', MOBILE_VERSION_CODE: '2100000000' }), { name: '10.20.300', code: 2100000000 });

  // Missing or invalid MOBILE_VERSION_NAME
  assert.throws(() => releaseVersion('production', { MOBILE_VERSION_CODE: '1' }), /Invalid MOBILE_VERSION_NAME/);
  for (const badName of ['', '   ', '1.0', 'v1.0.0', '1.0.0.0', '1.0.0-beta', 'abc', null, 123]) {
    assert.throws(() => releaseVersion('production', { MOBILE_VERSION_NAME: badName, MOBILE_VERSION_CODE: '1' }), /Invalid MOBILE_VERSION_NAME/);
  }

  // Missing or invalid MOBILE_VERSION_CODE
  assert.throws(() => releaseVersion('production', { MOBILE_VERSION_NAME: '1.0.0' }), /Invalid MOBILE_VERSION_CODE/);
  for (const badCode of ['', '   ', '0', '01', '-1', '1.5', 'abc', '2100000001', '9999999999', null]) {
    assert.throws(() => releaseVersion('production', { MOBILE_VERSION_NAME: '1.0.0', MOBILE_VERSION_CODE: badCode }), /Invalid MOBILE_VERSION_CODE/);
  }

  // Unknown channel
  assert.throws(() => releaseVersion('bogus', {}), /Unknown MOBILE_CHANNEL/);
});

test('googleWebClientId: Stage gets none, Production requires a well-formed public Web client ID, unknown throws', () => {
  assert.equal(googleWebClientId('stage', { MOBILE_GOOGLE_WEB_CLIENT_ID: TEST_GOOGLE_WEB_CLIENT_ID }), null);
  assert.equal(googleWebClientId('production', { MOBILE_GOOGLE_WEB_CLIENT_ID: TEST_GOOGLE_WEB_CLIENT_ID }), TEST_GOOGLE_WEB_CLIENT_ID);
  for (const id of [undefined, '', ' ' + TEST_GOOGLE_WEB_CLIENT_ID, TEST_GOOGLE_WEB_CLIENT_ID + '\n', 'GOCSPX-secretlike', '123456789012-ABC.apps.googleusercontent.com', '123456789012-abcdefghijklmnop.apps.googleusercontent.com.evil', 'abc.apps.googleusercontent.com']) {
    assert.throws(() => googleWebClientId('production', { MOBILE_GOOGLE_WEB_CLIENT_ID: id }), /Invalid MOBILE_GOOGLE_WEB_CLIENT_ID/);
  }
  assert.throws(() => googleWebClientId('bogus', {}), /Unknown MOBILE_CHANNEL/);
  assert.throws(() => googleSignInResource('<string>x</string>'), /Invalid MOBILE_GOOGLE_WEB_CLIENT_ID/);
  assert.deepEqual(GOOGLE_SIGNIN_DEPENDENCIES.map((dep) => /^[a-z.]+:[a-z-]+:[0-9]+\.[0-9]+\.[0-9]+$/.test(dep)), GOOGLE_SIGNIN_DEPENDENCIES.map(() => true), 'pinned stable versions only');
});

test('removeUnusedLibraryPermissions: drops the biometric permissions pulled by Credential Manager, once', () => {
  const out = removeUnusedLibraryPermissions('<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application></application></manifest>');
  assert.match(out, /^<manifest xmlns:tools="http:\/\/schemas\.android\.com\/tools" xmlns:android=/);
  for (const name of ['android.permission.USE_BIOMETRIC', 'android.permission.USE_FINGERPRINT']) assert.ok(out.includes(`<uses-permission android:name="${name}" tools:node="remove" />\n<`), name);
  assert.throws(() => removeUnusedLibraryPermissions(out), /already configured/);
  assert.throws(() => removeUnusedLibraryPermissions('<resources/>'), /manifest missing/);
});

test('capacitor.production.json equals capacitor.config.json except appId and appName', () => {
  const stageCap = JSON.parse(readFileSync(new URL('../mobile/poker/capacitor.config.json', import.meta.url), 'utf8'));
  const prodCap = JSON.parse(readFileSync(new URL('../mobile/poker/capacitor.production.json', import.meta.url), 'utf8'));
  assert.equal(prodCap.appId, 'pl.kcswh.arcadepoker');
  assert.equal(prodCap.appName, 'Arcade Poker');
  assert.equal(stageCap.appId, 'pl.kcswh.arcadepoker.stage');
  assert.equal(stageCap.appName, 'Arcade Poker Stage');

  const { appId: _sId, appName: _sName, ...stageRest } = stageCap;
  const { appId: _pId, appName: _pName, ...prodRest } = prodCap;
  assert.deepEqual(prodRest, stageRest);
});

function addFirebaseFixture(dir) {
  const configure = path.join(dir, 'configure-android.mjs');
  writeFileSync(configure, readFileSync(configure, 'utf8').replace(
    /^const FIREBASE_PROJECT_ID = .*;$/m, "const FIREBASE_PROJECT_ID = 'poker-test';"
  ));
  writeFileSync(path.join(dir, 'google-services.json'), JSON.stringify({
    project_info: { project_id: 'poker-test', project_number: '123456789' },
    client: ['pl.kcswh.arcadepoker', 'pl.kcswh.arcadepoker.stage'].map((appId, index) => ({
      client_info: {
        mobilesdk_app_id: `1:123456789:android:aabbccdd${index}`,
        android_client_info: { package_name: appId },
      },
      api_key: [{ current_key: 'AIza' + 'a'.repeat(35) }],
    })),
  }));
  mkdirSync(path.join(dir, 'www'));
  writeFileSync(path.join(dir, 'www/build-receipt.json'), JSON.stringify({ sha: 'a'.repeat(40) }));
  writeFileSync(path.join(dir, 'android/build.gradle'), "classpath 'com.google.gms:google-services:4.4.4'\n");
  const appGradle = path.join(dir, 'android/app/build.gradle');
  writeFileSync(appGradle, readFileSync(appGradle, 'utf8') + `
try {
    def servicesJSON = file('google-services.json')
    if (servicesJSON.text) {
        apply plugin: 'com.google.gms.google-services'
    }
} catch(Exception e) {
    logger.info("google-services.json not found")
}
`);
}

// Minimal writable copy of the generated Android tree; never touches mobile/poker itself.
function androidFixture() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'configure-android-'));
  for (const name of ['configure-android.mjs', 'capacitor.config.json', 'PokerAudioPlugin.java', 'PokerGoogleSignInPlugin.java', 'PokerInvitePlugin.java', 'PokerDiagnosticsPlugin.java', 'PokerAnalyticsPlugin.java', 'launch-mark.xml', 'launcher-foreground.xml', 'launcher-monochrome.xml']) {
    copyFileSync(path.join(rootDir, 'mobile/poker', name), path.join(dir, name));
  }
  const files = {
    'android/app/src/main/AndroidManifest.xml': '<manifest><application><activity android:name=".MainActivity"><intent-filter><action android:name="android.intent.action.MAIN" /></intent-filter></activity></application></manifest>\n',
    'android/app/build.gradle': 'defaultConfig {\n  versionCode 1\n  versionName "1.0"\n}\ndependencies {\n    implementation project(\':capacitor-android\')\n}\n',
    'android/app/src/main/java/pl/kcswh/arcadepoker/stage/MainActivity.java': 'package pl.kcswh.arcadepoker.stage;\n\nimport com.getcapacitor.BridgeActivity;\n\npublic class MainActivity extends BridgeActivity {}\n',
    'android/app/src/main/res/values/styles.xml': '<style><item name="android:background">@null</item><item name="android:background">@drawable/splash</item></style>\n',
  };
  for (const [name, value] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), value);
  }
  mkdirSync(path.join(dir, 'android/app/src/main/res/drawable'), { recursive: true });
  mkdirSync(path.join(dir, 'android/app/src/main/res/mipmap-hdpi'), { recursive: true });
  writeFileSync(path.join(dir, 'android/app/src/main/res/mipmap-hdpi/ic_launcher.png'), 'template');
  addFirebaseFixture(dir);
  return dir;
}
function treeSnapshot(dir) {
  const out = {};
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else out[path.relative(dir, full)] = readFileSync(full).toString('base64');
    }
  };
  walk(dir);
  return out;
}
function runConfigure(dir, channel) {
  const env = { ...process.env };
  delete env.MOBILE_CHANNEL;
  delete env.MOBILE_STAGE_AAB;
  delete env.MOBILE_STAGE_BILLING;
  delete env.MOBILE_PRODUCTION_BILLING;
  if (channel !== undefined) env.MOBILE_CHANNEL = channel;
  return spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dir, env, encoding: 'utf8' });
}

function androidProductionFixture() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'configure-android-prod-'));
  for (const name of ['configure-android.mjs', 'PokerAudioPlugin.java', 'PokerGoogleSignInPlugin.java', 'PokerInvitePlugin.java', 'PokerDiagnosticsPlugin.java', 'PokerAnalyticsPlugin.java', 'launch-mark.xml', 'launcher-foreground.xml', 'launcher-monochrome.xml']) {
    copyFileSync(path.join(rootDir, 'mobile/poker', name), path.join(dir, name));
  }
  copyFileSync(path.join(rootDir, 'mobile/poker/capacitor.production.json'), path.join(dir, 'capacitor.config.json'));
  const files = {
    'android/app/src/main/AndroidManifest.xml': '<manifest><application><activity android:name=".MainActivity"><intent-filter><action android:name="android.intent.action.MAIN" /></intent-filter></activity></application></manifest>\n',
    'android/app/build.gradle': 'defaultConfig {\n  versionCode 1\n  versionName "1.0"\n}\ndependencies {\n    implementation project(\':capacitor-android\')\n}\n',
    'android/app/src/main/java/pl/kcswh/arcadepoker/MainActivity.java': 'package pl.kcswh.arcadepoker;\n\nimport com.getcapacitor.BridgeActivity;\n\npublic class MainActivity extends BridgeActivity {}\n',
    'android/app/src/main/res/values/styles.xml': '<style><item name="android:background">@null</item><item name="android:background">@drawable/splash</item></style>\n',
  };
  for (const [name, value] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), value);
  }
  mkdirSync(path.join(dir, 'android/app/src/main/res/drawable'), { recursive: true });
  mkdirSync(path.join(dir, 'android/app/src/main/res/mipmap-hdpi'), { recursive: true });
  writeFileSync(path.join(dir, 'android/app/src/main/res/mipmap-hdpi/ic_launcher.png'), 'template');
  addFirebaseFixture(dir);
  return dir;
}


// #1442: launcher icon comes from the splash mark; template bitmaps are removed; Stage background differs.
function assertLauncherIcon(dir, channel) {
  const res = path.join(dir, 'android/app/src/main/res');
  assert.equal(existsSync(path.join(res, 'mipmap-hdpi/ic_launcher.png')), false, 'template launcher bitmap removed');
  for (const name of ['mipmap-anydpi-v26/ic_launcher.xml', 'mipmap-anydpi-v26/ic_launcher_round.xml']) {
    const xml = readFileSync(path.join(res, name), 'utf8');
    assert.match(xml, /@drawable\/poker_launcher_foreground/);
    assert.match(xml, /@drawable\/poker_launcher_monochrome/);
  }
  for (const name of ['mipmap-anydpi/ic_launcher.xml', 'mipmap-anydpi/ic_launcher_round.xml']) assert.match(readFileSync(path.join(res, name), 'utf8'), /@drawable\/poker_launcher_foreground/);
  assert.equal(readFileSync(path.join(res, 'drawable/poker_launcher_foreground.xml'), 'utf8'), readFileSync(path.join(rootDir, 'mobile/poker/launcher-foreground.xml'), 'utf8'));
  assert.match(readFileSync(path.join(res, 'values/poker_launcher.xml'), 'utf8'), new RegExp(LAUNCHER_BACKGROUND[channel]));
}

test('Native Facebook build inputs are optional, atomic and isolated by channel', () => {
  const stage = { MOBILE_FACEBOOK_STAGE_CLIENT_TOKEN: 'a'.repeat(32) };
  const play = { MOBILE_FACEBOOK_PRODUCTION_CLIENT_TOKEN: 'b'.repeat(32),
    MOBILE_AUTH0_DOMAIN: 'arcade-test.eu.auth0.com', MOBILE_AUTH0_CLIENT_ID: 'C'.repeat(32) };
  for (const channel of ['stage', 'production']) assert.equal(facebookConfig(channel, {}), null);
  assert.throws(() => facebookConfig('stage', play));
  assert.throws(() => facebookConfig('production', stage));
  for (const name of Object.keys(play)) assert.throws(() => facebookConfig('production', { ...play, [name]: '' }));
  for (const domain of ['dev-v3trcqzgd3b2xceh.eu.auth0.com', 'other.test', 'a.eu.auth0.com/', 'x@a.eu.auth0.com']) {
    assert.throws(() => facebookConfig('production', { ...play, MOBILE_AUTH0_DOMAIN: domain }));
  }
  const former = 'dev-v3trcqzgd3b2xceh.eu.auth0.com';
  const reassigned = { ...play, MOBILE_AUTH0_DOMAIN: former, AUTH_FACEBOOK_AUTH0_STAGE_RETIRED: former };
  for (const inputs of [stage, reassigned, { AUTH_FACEBOOK_AUTH0_STAGE_RETIRED: former }]) {
    assert.throws(() => facebookConfig('stage', inputs));
  }
  for (const client of ['coGleVasb4SBd8tfZ23inhAaZEGv5OTm', 'dzX76FMHXcbOD7wq7S8u8C6bjntxSsKs']) {
    assert.throws(() => facebookConfig('production', { ...reassigned, MOBILE_AUTH0_CLIENT_ID: client }));
  }
  assert.throws(() => facebookConfig('production', { ...reassigned, AUTH_FACEBOOK_AUTH0_STAGE_RETIRED: '1' }));
  assert.throws(() => facebookConfig('production', { ...reassigned, ...stage }));
  assert.throws(() => facebookConfig('production', { ...reassigned, MOBILE_AUTH0_DOMAIN: play.MOBILE_AUTH0_DOMAIN }));
  const channel = 'production';
  for (const env of [play, reassigned]) {
    const dir = androidProductionFixture();
    try {
      for (const name of ['PokerFacebookPlugin.java', 'FacebookAuth0.java']) {
        copyFileSync(path.join(rootDir, 'mobile/poker', name), path.join(dir, name));
      }
      const result = spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dir, encoding: 'utf8',
        env: { ...process.env, MOBILE_CHANNEL: channel, MOBILE_GOOGLE_WEB_CLIENT_ID: TEST_GOOGLE_WEB_CLIENT_ID,
          MOBILE_VERSION_NAME: '1.2.3', MOBILE_VERSION_CODE: '42', ...env } });
      assert.equal(result.status, 0, result.stderr);
      const src = path.join(dir, 'android/app/src/main');
      const java = path.join(src, 'java/pl/kcswh/arcadepoker');
      assert.equal(JSON.parse(readFileSync(path.join(dir, 'capacitor.config.json'), 'utf8')).android.loggingBehavior, 'none');
      assert.match(readFileSync(path.join(java, 'MainActivity.java'), 'utf8'), /registerPlugin\(PokerFacebookPlugin.class\)/);
      const cfg = readFileSync(path.join(java, 'FacebookConfig.java'), 'utf8');
      assert.ok(cfg.includes('1736089374819526') && cfg.includes('https://' + env.MOBILE_AUTH0_DOMAIN + '/'));
      assert.ok(!cfg.includes('1763624255158143'));
      assert.doesNotMatch(result.stdout + result.stderr, /a{32}|b{32}/);
      for (const xml of [buildFullBackupContentXml(true), buildDataExtractionRulesXml(true)]) {
        assert.match(xml, /<exclude domain="sharedpref" path="\."/);
      }
      const template = readFileSync(path.join(src, 'AndroidManifest.xml'), 'utf8');
      for (const component of ['FacebookInitProvider', 'CustomTabActivity', 'CustomTabMainActivity']) {
        assert.match(template, new RegExp(component + '" tools:node="remove"'));
      }
      const meta = '<activity android:name="com.facebook.FacebookActivity" android:exported="false" />' +
        META_DISABLED.map(name => '<meta-data android:name="com.facebook.sdk.' + name + '" android:value="false" />').join('');
      const manifest = validMerged(channel).replace('</application>', meta + '</application>');
      verifyMergedDiagnosticsManifest(manifest, channel, {});
      const stageManifest = validMerged('stage').replace('</application>', meta + '</application>');
      assert.throws(() => verifyMergedDiagnosticsManifest(stageManifest, 'stage', {}), /Facebook SDK in Stage/);
      assert.throws(() => verifyMergedDiagnosticsManifest(manifest.replace('AutoLogAppEventsEnabled" android:value="false', 'AutoLogAppEventsEnabled" android:value="true'), channel, {}));
      assert.throws(() => verifyMergedDiagnosticsManifest(manifest + '<activity android:name="com.facebook.CustomTabActivity" />', channel, {}));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});

test('configure script: Production with Stage config and empty/unknown channels fail before any file write', () => {
  const dir = androidFixture();
  try {
    const before = treeSnapshot(dir);
    for (const [channel, message] of [['production', /Production appId mismatch/], ['', /Empty MOBILE_CHANNEL/], ['bogus', /Unknown MOBILE_CHANNEL/]]) {
      const run = runConfigure(dir, channel);
      assert.notEqual(run.status, 0);
      assert.match(run.stderr, message);
      assert.deepEqual(treeSnapshot(dir), before);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('configure script: Production in temporary tree with production config and version env writes expected files, missing version fails before write', () => {
  // 1. Missing version env fails before any write
  const dirMissing = androidProductionFixture();
  try {
    const before = treeSnapshot(dirMissing);
    const env = { ...process.env, MOBILE_CHANNEL: 'production' };
    delete env.MOBILE_VERSION_NAME;
    delete env.MOBILE_VERSION_CODE;
    const run = spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dirMissing, env, encoding: 'utf8' });
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /Invalid MOBILE_VERSION_NAME/);
    assert.deepEqual(treeSnapshot(dirMissing), before);
    // #1300: a Production build without a valid Google Web client ID also fails before any write.
    for (const id of [undefined, '', 'client-secret-or-junk', 'abc.apps.googleusercontent.com']) {
      const idEnv = { ...env, MOBILE_VERSION_NAME: '1.0.0', MOBILE_VERSION_CODE: '2' };
      if (id === undefined) delete idEnv.MOBILE_GOOGLE_WEB_CLIENT_ID; else idEnv.MOBILE_GOOGLE_WEB_CLIENT_ID = id;
      const idRun = spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dirMissing, env: idEnv, encoding: 'utf8' });
      assert.notEqual(idRun.status, 0);
      assert.match(idRun.stderr, /Invalid MOBILE_GOOGLE_WEB_CLIENT_ID/);
      assert.deepEqual(treeSnapshot(dirMissing), before);
    }
  } finally {
    rmSync(dirMissing, { recursive: true, force: true });
  }

  // 2. Valid production run writes App Link filter, versionName, versionCode, PokerAudioPlugin with production package
  const dir = androidProductionFixture();
  try {
    const env = {
      ...process.env,
      MOBILE_CHANNEL: 'production',
      MOBILE_VERSION_NAME: '1.2.3',
      MOBILE_VERSION_CODE: '42',
      MOBILE_GOOGLE_WEB_CLIENT_ID: TEST_GOOGLE_WEB_CLIENT_ID
    };
    const run = spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);

    const manifest = readFileSync(path.join(dir, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
    assert.ok(manifest.includes(callbackIntentFilter('production') + '\n</activity>'));
    assert.ok(manifest.includes('android:autoVerify="true"'));
    assert.ok(manifest.includes('play.kcswh.pl'));
    assert.ok(!manifest.includes('arcadepoker-stage'));
    assert.ok(manifest.includes('<uses-permission android:name="android.permission.USE_BIOMETRIC" tools:node="remove" />'));

    const gradle = readFileSync(path.join(dir, 'android/app/build.gradle'), 'utf8');
    assert.ok(gradle.includes('versionName "1.2.3"'));
    assert.ok(gradle.includes('versionCode 42'));
    assert.equal(gradle.includes('com.android.billingclient:billing'), false, 'Billing off adds no BillingClient dependency');

    const pluginPath = path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/PokerAudioPlugin.java');
    assert.ok(existsSync(pluginPath));
    const pluginSrc = readFileSync(pluginPath, 'utf8');
    assert.equal(pluginSrc.split(/\r?\n/, 1)[0], 'package pl.kcswh.arcadepoker;');

    const activityPath = path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/MainActivity.java');
    assert.ok(existsSync(activityPath));
    const activitySrc = readFileSync(activityPath, 'utf8');
    assert.ok(activitySrc.includes('registerPlugin(PokerAudioPlugin.class);'));
    assert.ok(activitySrc.includes('registerPlugin(PokerGoogleSignInPlugin.class);'));
    assert.doesNotMatch(activitySrc, /PokerAuthTabPlugin|PokerFacebookPlugin/);
    assert.doesNotMatch(gradle, /facebook-login|androidx.browser:browser/);
    assert.equal(activitySrc.includes('PokerSupportBillingPlugin'), false, 'Billing off registers no billing plugin');
    assert.equal(existsSync(path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/PokerSupportBillingPlugin.java')), false);
    assert.equal(existsSync(path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/PlayCheckoutFence.java')), false);
    assert.equal(existsSync(path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/PlayBillingPreviewTarget.java')), false);
    assert.doesNotMatch(manifest, /poker_billing_/);
    const googlePlugin = readFileSync(path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/PokerGoogleSignInPlugin.java'), 'utf8');
    assert.equal(googlePlugin.split(/\r?\n/, 1)[0], 'package pl.kcswh.arcadepoker;');
    for (const dep of GOOGLE_SIGNIN_DEPENDENCIES) assert.ok(gradle.includes(`implementation "${dep}"`), dep);
    assert.equal(readFileSync(path.join(dir, 'android/app/src/main/res/values/poker_google_signin.xml'), 'utf8'), googleSignInResource(TEST_GOOGLE_WEB_CLIENT_ID));
    assertLauncherIcon(dir, 'production');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('configure script: unset channel configures Stage, also through a symlinked entry point', () => {
  for (const viaLink of [false, true]) {
    const dir = androidFixture();
    try {
      if (viaLink) symlinkSync(path.join(dir, 'configure-android.mjs'), path.join(dir, 'configure-link.mjs'));
      const env = { ...process.env };
      delete env.MOBILE_CHANNEL;
      delete env.MOBILE_STAGE_AAB;
      delete env.MOBILE_STAGE_BILLING;
      delete env.MOBILE_PRODUCTION_BILLING;
      const run = spawnSync(process.execPath, [viaLink ? 'configure-link.mjs' : 'configure-android.mjs'], { cwd: dir, env, encoding: 'utf8' });
      assert.equal(run.status, 0, run.stderr);
      const manifest = readFileSync(path.join(dir, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
      assert.ok(manifest.includes(callbackIntentFilter('stage') + '\n</activity>'));
      assert.ok(!manifest.includes('play.kcswh.pl'));
      const gradle = readFileSync(path.join(dir, 'android/app/build.gradle'), 'utf8');
      assert.ok(gradle.includes('versionName "0.0.1"'));
      assert.ok(gradle.includes('versionCode 1'));
      const pluginSrc = readFileSync(path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/stage/PokerAudioPlugin.java'), 'utf8');
      assert.equal(pluginSrc.split(/\r?\n/, 1)[0], 'package pl.kcswh.arcadepoker.stage;');
      // #1300: Stage compiles the native Google plugin but gets no client ID, so it keeps browser OAuth.
      assert.ok(existsSync(path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/stage/PokerGoogleSignInPlugin.java')));
      assert.equal(existsSync(path.join(dir, 'android/app/src/main/java/pl/kcswh/arcadepoker/stage/PokerAuthTabPlugin.java')), false);
      assert.equal(existsSync(path.join(dir, 'android/app/src/main/res/values/poker_google_signin.xml')), false);
      assertLauncherIcon(dir, 'stage');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

const validMerged = (channel) => {
    const appId = channel === 'production' ? 'pl.kcswh.arcadepoker' : 'pl.kcswh.arcadepoker.stage';
    const eligible = 'true';
    return `<manifest package="${appId}">
      <uses-permission android:name="android.permission.INTERNET" />
      <uses-permission android:name="android.permission.WAKE_LOCK" />
      <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
      <uses-permission android:name="${appId}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION" />
      <application android:name="${appId}.PokerApplication" android:dataExtractionRules="@0x7f110001" android:fullBackupContent="@0x7f110002">
        <meta-data android:name="firebase_crashlytics_collection_enabled" android:value="false" />
        ${ANALYTICS_DISABLED_DEFAULTS.map(name => `<meta-data android:name="${name}" android:value="false" />`).join('')}
        <receiver android:name="com.google.android.gms.measurement.AppMeasurementReceiver" android:enabled="true" android:exported="false" />
        <service android:name="com.google.android.gms.measurement.AppMeasurementService" android:enabled="false" android:exported="false" />
        <service android:name="com.google.android.gms.measurement.AppMeasurementJobService" android:enabled="true" android:exported="false" />
        <meta-data android:name="poker_diagnostics_enabled" android:value="${eligible}" />
        <provider android:name="androidx.core.content.FileProvider" android:authorities="${appId}.fileprovider" />
        <provider android:name="androidx.startup.InitializationProvider" android:authorities="${appId}.androidx-startup">
          <meta-data android:name="androidx.lifecycle.ProcessLifecycleInitializer" android:value="androidx.startup" />
        </provider>
        <receiver android:name="${appId}.PokerDiagnosticsGateReceiver" android:enabled="false" android:exported="false" />
        <activity android:name="${appId}.PokerRestartActivity" android:exported="false" android:process=":restart" />
        <service android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService" android:enabled="false" />
        <receiver android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver" android:enabled="false" />
        <service android:name="com.google.android.datatransport.runtime.backends.TransportBackendDiscovery" android:enabled="false" />
        <service android:name="com.google.firebase.components.ComponentDiscoveryService" android:enabled="false" />
        <service android:name="com.google.firebase.sessions.SessionLifecycleService" android:enabled="false" />
      </application>
    </manifest>`;
  };

test('opt-in Stage AAB registers Billing and requires its permission in the artifact', () => {
  const dir = androidFixture();
  const env = { ...process.env, MOBILE_CHANNEL: 'stage', MOBILE_STAGE_AAB: '1',
    MOBILE_STAGE_BILLING: '1', MOBILE_VERSION_NAME: '0.2.0', MOBILE_VERSION_CODE: '2' };
  try {
    for (const name of ['PokerSupportBillingPlugin.java', 'PlayCheckoutFence.java', 'PlayBillingPreviewTarget.java']) {
      copyFileSync(path.join(rootDir, 'mobile/poker', name), path.join(dir, name));
    }
    const sha = 'a'.repeat(40);
    writeFileSync(path.join(dir, 'www/build-receipt.json'), JSON.stringify({ sha, stageBilling: true, prNumber: 23,
      preview: { netlify: { branch: 'codex/stage-fixture', deployId: 'b'.repeat(24), sourceSha: sha, context: 'deploy-preview', reviewId: 23,
        siteId: 'f7e19a84-28f7-41f7-978a-f3b4552a404d' } } }));
    const run = spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    const android = path.join(dir, 'android/app');
    assert.match(readFileSync(path.join(android, 'build.gradle'), 'utf8'), /com\.android\.billingclient:billing:9\.1\.0/);
    const java = path.join(android, 'src/main/java/pl/kcswh/arcadepoker/stage');
    assert.match(readFileSync(path.join(java, 'MainActivity.java'), 'utf8'), /registerPlugin\(PokerSupportBillingPlugin\.class\)/);
    const stageBillingJava = readFileSync(path.join(java, 'PokerSupportBillingPlugin.java'), 'utf8');
    assert.match(stageBillingJava, /status==403[\s\S]*"REFUSED"/);
    assert.match(stageBillingJava, /"SALES_DISABLED"\.equals\(outcome\) \|\| "REFUSED"\.equals\(outcome\)[\s\S]*finish\(op,"checkout_disabled"\)/);
    assert.match(readFileSync(path.join(android, 'src/main/AndroidManifest.xml'), 'utf8'), /https:\/\/deploy-preview-23--playkcswh\.netlify\.app/);
    const manifest = path.join(dir, 'merged.xml');
    // T014 (#1306): use a complete merged Stage manifest so the diagnostics checks pass and only Billing varies.
    const merged = validMerged('stage');
    const cut = merged.indexOf('<application');
    const base = merged.slice(0, cut);
    const permission = '<uses-permission android:name="com.android.vending.BILLING"/>';
    const app = merged.slice(cut);
    const verify = options => spawnSync(process.execPath,
      [path.join(rootDir, 'mobile/poker/verify-android-diagnostics.mjs'), manifest, 'stage'],
      { env: options, encoding: 'utf8' });
    writeFileSync(manifest, base + permission + app);
    assert.equal(verify(env).status, 0);
    assert.notEqual(verify({ ...env, MOBILE_STAGE_BILLING: '0' }).status, 0);
    writeFileSync(manifest, base + app);
    assert.notEqual(verify(env).status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('opt-in Production Billing registers plugin, fence, BillingClient and pinned Production origin without Stage resolver', () => {
  const dir = androidProductionFixture();
  const env = {
    ...process.env,
    MOBILE_CHANNEL: 'production',
    MOBILE_PRODUCTION_BILLING: '1',
    MOBILE_VERSION_NAME: '1.2.3',
    MOBILE_VERSION_CODE: '42',
    MOBILE_GOOGLE_WEB_CLIENT_ID: TEST_GOOGLE_WEB_CLIENT_ID
  };
  try {
    for (const name of ['PokerSupportBillingPlugin.java', 'PlayCheckoutFence.java', 'security.cjs', 'production-public.json']) {
      copyFileSync(path.join(rootDir, 'mobile/poker', name), path.join(dir, name));
    }
    const sha = 'a'.repeat(40);
    writeFileSync(path.join(dir, 'www/build-receipt.json'), JSON.stringify({
      sha, channel: 'production', productionBilling: true, appId: 'pl.kcswh.arcadepoker', apiOrigin: prodConfig.apiOrigin
    }));
    const run = spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);

    const android = path.join(dir, 'android/app');
    assert.match(readFileSync(path.join(android, 'build.gradle'), 'utf8'), /com\.android\.billingclient:billing:9\.1\.0/);
    const java = path.join(android, 'src/main/java/pl/kcswh/arcadepoker');
    assert.match(readFileSync(path.join(java, 'MainActivity.java'), 'utf8'), /registerPlugin\(PokerSupportBillingPlugin\.class\)/);
    assert.ok(existsSync(path.join(java, 'PlayCheckoutFence.java')));
    assert.equal(readFileSync(path.join(java, 'PlayCheckoutFence.java'), 'utf8').split(/\r?\n/, 1)[0], 'package pl.kcswh.arcadepoker;');
    assert.equal(existsSync(path.join(java, 'PlayBillingPreviewTarget.java')), false, 'PlayBillingPreviewTarget stays Stage-only');

    const billingJava = readFileSync(path.join(java, 'PokerSupportBillingPlugin.java'), 'utf8');
    assert.equal(billingJava.split(/\r?\n/, 1)[0], 'package pl.kcswh.arcadepoker;');
    assert.equal(/PlayBillingPreviewTarget|STAGE_BILLING|poker_billing_preview|poker_billing_branch/.test(billingJava), false);
    assert.match(billingJava, /https:\/\/play\.kcswh\.pl/);
    assert.match(billingJava, /arcade-play-support-production/);
    assert.match(billingJava, /"SALES_DISABLED"\.equals\(outcome\) \|\| "REFUSED"\.equals\(outcome\)/);
    assert.equal(billingJava.includes('"DISABLED"'), false, 'DISABLED synonym dropped per contract');
    assert.match(billingJava, /status==403[\s\S]*Object rawOutcome = reply\.opt\("outcome"\);[\s\S]*!\(rawOutcome instanceof String\) \|\| \(\(String\) rawOutcome\)\.isEmpty\(\)[\s\S]*"REFUSED"[\s\S]*reply\.put\("_status",status\)[\s\S]*catch \(IOException \| JSONException ignored\)[\s\S]*"REFUSED"[\s\S]*reply\.put\("_status",status\)/);
    assert.match(billingJava, /status==200 \|\| status==409[\s\S]*reply\.put\("_status",status\)/);
    assert.match(billingJava, /getSupportStatus\(PluginCall call\)[\s\S]*object\("action", "status"\)[\s\S]*reply\.optInt\("_status", -1\) == 200 && checkout instanceof String && "AVAILABLE"\.equals\(checkout\)/);
    assert.match(billingJava, /finish\(op,"checkout_disabled"\)/);
    const supportJs = readFileSync(path.join(rootDir, 'mobile/poker/support-billing.js'), 'utf8');
    assert.equal(supportJs.includes('checkout_blocked'), false);
    assert.equal(readFileSync(path.join(rootDir, 'js/i18n.js'), 'utf8').includes('supporterShop_checkout_blocked'), false);

    const manifest = readFileSync(path.join(android, 'src/main/AndroidManifest.xml'), 'utf8');
    assert.match(manifest, /<meta-data android:name="poker_billing_origin" android:value="https:\/\/play\.kcswh\.pl" \/>/);
    assert.doesNotMatch(manifest, /poker_billing_(preview|branch)|deploy-preview|arcadepoker-stage/);

    const merged = validMerged('production');
    const cut = merged.indexOf('<application');
    const billingMerged = merged.slice(0, cut) + '<uses-permission android:name="com.android.vending.BILLING"/>' + merged.slice(cut);
    assert.doesNotThrow(() => verifyMergedDiagnosticsManifest(billingMerged, 'production', { MOBILE_PRODUCTION_BILLING: '1' }));
    assert.throws(() => verifyMergedDiagnosticsManifest(billingMerged, 'production', {}), /Unexpected permission set/);
    assert.throws(() => verifyMergedDiagnosticsManifest(merged, 'production', { MOBILE_PRODUCTION_BILLING: '1' }), /Unexpected permission set/);
    assert.throws(() => stripStageBillingJava('PlayBillingPreviewTarget', 'production'), /Stage billing preview resolver/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('importing configure-android.mjs performs no file writes', async () => {
  const dir = androidFixture();
  try {
    const before = treeSnapshot(dir);
    await import(pathToFileURL(path.join(dir, 'configure-android.mjs')).href);
    assert.deepEqual(treeSnapshot(dir), before);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// #1302: the signing secrets exist only in the protected sign-aab job's signing step; the unsigned build keeps its checks.
test('release workflow: sign-aab after release-aab, protected environment, secrets only in the signing step', () => {
  const workflow = readFileSync(path.join(rootDir, '.github/workflows/android-release-aab.yml'), 'utf8');
  const [releaseJob, rest] = workflow.split('\n  sign-aab:\n');
  assert.ok(rest, 'sign-aab job exists');
  const [signJob, playJobs] = rest.split('\n  play-preflight:\n');
  assert.ok(playJobs, 'play-preflight job exists (#1560)');
  assert.match(workflow, /productionBilling:\n\s+description:[^\n]+\n\s+type: boolean\n\s+default: false/);
  assert.match(releaseJob, /MOBILE_PRODUCTION_BILLING:\s*\$\{\{\s*inputs\.productionBilling && '1' \|\| '0'\s*\}\}/);
  assert.match(releaseJob, /jar is unsigned/, 'the unsigned build still asserts an unsigned AAB');
  assert.doesNotMatch(releaseJob, /ANDROID_UPLOAD|secrets\.ANDROID/, 'no signing secret in the build job');
  assert.match(signJob, /^    needs: release-aab$/m);
  assert.match(signJob, /^    environment: android-signing$/m);
  assert.match(signJob, /^    if: github\.event_name == 'workflow_dispatch' && github\.ref == 'refs\/heads\/main' && github\.run_attempt == 1$/m);
  assert.match(signJob, /environmentFailures\(/, 'protection is verified before secrets are used');
  // #1560: an OWNER reviewer on android-signing is optional; main-only and no admin bypass stay mandatory.
  assert.match(signJob, /environmentFailures\(settings, branches, "krzysztofcal", true\)/);
  assert.match(signJob, /if \(withOwner\.length && withoutReviewer\.length\) throw/);
  assert.doesNotMatch(workflow, /^\s*pull_request/m, 'no PR trigger can reach signing secrets');
  const secretSteps = signJob.split('\n      - ').filter(step => step.includes('secrets.'));
  assert.equal(secretSteps.length, 1, 'exactly one step receives secrets');
  assert.match(secretSteps[0], /sign-release-aab\.sh/);
  assert.ok(signJob.indexOf('environmentFailures(') < signJob.indexOf('secrets.'), 'protection check runs before the signing step');
  assert.match(signJob, /ANDROID_UPLOAD_CERT_SHA256: '(?:[0-9A-F]{2}:){31}[0-9A-F]{2}'/);
  const [appLinks] = JSON.parse(readFileSync(path.join(rootDir, '.well-known/assetlinks.json'), 'utf8'));
  for (const fingerprint of appLinks.target.sha256_cert_fingerprints) {
    assert.ok(!signJob.includes(fingerprint), 'the upload certificate must be distinct from all Play signing certificates');
  }
  assert.doesNotMatch(signJob, /google-play|r0adkll|play\.googleapis/i, 'no Play upload inside the signing job');
  // #1560: the optional upload runs after signing, only on a testing track, behind the OWNER-approved publish environment.
  const [preflightJob, publishJob] = playJobs.split('\n  play-publish:\n');
  assert.match(preflightJob, /^    needs: sign-aab$/m);
  assert.match(workflow, /track:\n\s+description:[^\n]+\n\s+type: choice\n\s+options: \[none, internal, alpha\]\n\s+default: none/);
  assert.doesNotMatch(preflightJob, /secrets\.|environment:/, 'preflight has no secrets and no environment');
  assert.match(publishJob, /^    needs: play-preflight$/m);
  assert.match(publishJob, /^    environment: google-play-production-internal$/m);
  assert.doesNotMatch(playJobs, /ANDROID_UPLOAD|secrets\.ANDROID/, 'no signing secret after signing');
  const publishSecrets = publishJob.split('\n      - ').filter(step => step.includes('secrets.'));
  assert.equal(publishSecrets.length, 1);
  assert.match(publishSecrets[0], /PLAY_PRODUCTION_INTERNAL_JSON[\s\S]*play-production-internal\.mjs operate/);
  assert.match(workflow, /cancel-in-progress: false/, 'a run waiting for Play approval is never cancelled');
});

test('sign-release-aab.sh: synthetic upload key signs only with the pinned certificate and leaves no key material', { skip: spawnSync('keytool', ['-help']).error ? 'JDK keytool not available' : false }, () => {
  const work = mkdtempSync(path.join(os.tmpdir(), 'sign-aab-test-'));
  try {
    const keystore = path.join(work, 'synthetic.p12');
    // Disposable test-only key; never the real Play upload key.
    let r = spawnSync('keytool', ['-genkeypair', '-storetype', 'PKCS12', '-keystore', keystore, '-alias', 'upload', '-keyalg', 'RSA', '-keysize', '2048', '-dname', 'CN=synthetic-test', '-validity', '1', '-storepass', 'synthetic-pass', '-keypass', 'synthetic-pass'], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    r = spawnSync('keytool', ['-J-Duser.language=en', '-J-Duser.country=US', '-list', '-v', '-storetype', 'PKCS12', '-keystore', keystore, '-storepass', 'synthetic-pass', '-alias', 'upload'], { encoding: 'utf8' });
    const pin = /SHA256: ([0-9A-F:]{95})/.exec(r.stdout)[1];
    mkdirSync(path.join(work, 'content'));
    writeFileSync(path.join(work, 'content', 'payload.txt'), 'unsigned bundle payload\n');
    const unsigned = path.join(work, 'unsigned.aab');
    r = spawnSync('jar', ['cf', unsigned, '-C', path.join(work, 'content'), '.'], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const runnerTemp = path.join(work, 'runner-temp');
    mkdirSync(runnerTemp);
    const run = (extra) => spawnSync('bash', [path.join(rootDir, 'mobile/poker/sign-release-aab.sh')], { encoding: 'utf8', env: {
      PATH: process.env.PATH, RUNNER_TEMP: runnerTemp, UNSIGNED_AAB: unsigned,
      ANDROID_UPLOAD_KEYSTORE_BASE64: readFileSync(keystore).toString('base64'), ANDROID_UPLOAD_STORE_PASSWORD: 'synthetic-pass',
      EXPECTED_UPLOAD_CERT_SHA256: pin, ...extra } });
    const signed = path.join(work, 'signed.aab');
    // Fail closed: wrong pin, missing or malformed secrets, already signed input.
    const wrongPin = pin.replace(/^../, pin.startsWith('00') ? '11' : '00');
    for (const [extra, code] of [
      [{ SIGNED_AAB: signed, EXPECTED_UPLOAD_CERT_SHA256: wrongPin }, /upload_certificate_mismatch/],
      [{ SIGNED_AAB: signed, ANDROID_UPLOAD_STORE_PASSWORD: '' }, /store_password_secret_missing/],
      [{ SIGNED_AAB: signed, ANDROID_UPLOAD_KEYSTORE_BASE64: '' }, /keystore_secret_missing/],
      [{ SIGNED_AAB: signed, ANDROID_UPLOAD_KEYSTORE_BASE64: '%%%not-base64%%%' }, /keystore_secret_malformed|keystore_unreadable/],
      [{ SIGNED_AAB: signed, ANDROID_UPLOAD_STORE_PASSWORD: 'wrong-pass' }, /keystore_unreadable|upload_certificate_mismatch/],
      [{ SIGNED_AAB: signed, EXPECTED_UPLOAD_CERT_SHA256: pin.toLowerCase() }, /upload_certificate_pin_invalid/],
    ]) {
      const out = run(extra);
      assert.notEqual(out.status, 0);
      assert.match(out.stderr, code);
      assert.equal(existsSync(signed), false, 'no signed output on failure');
      assert.doesNotMatch(out.stdout + out.stderr, /synthetic-pass/, 'passwords never printed');
    }
    const ok = run({ SIGNED_AAB: signed });
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /sign_release_aab_PASS/);
    r = spawnSync('keytool', ['-J-Duser.language=en', '-J-Duser.country=US', '-printcert', '-jarfile', signed], { encoding: 'utf8' });
    assert.equal([...r.stdout.matchAll(/SHA256: ([0-9A-F:]{95})/g)].map(m => m[1]).join(), pin);
    const again = run({ UNSIGNED_AAB: signed, SIGNED_AAB: path.join(work, 'twice.aab') });
    assert.match(again.stderr, /input_not_unsigned/);
    // An upload entry issued by another certificate: only its own certificate is pinned, not an issuer.
    const chained = path.join(work, 'chained.p12');
    const kt = (...args) => { const out = spawnSync('keytool', ['-J-Duser.language=en', '-J-Duser.country=US', ...args], { encoding: 'utf8' }); assert.equal(out.status, 0, out.stderr); return out.stdout; };
    const store = ['-storetype', 'PKCS12', '-storepass', 'synthetic-pass'];
    kt('-genkeypair', ...store, '-keystore', path.join(work, 'ca.p12'), '-alias', 'ca', '-keyalg', 'RSA', '-keysize', '2048', '-dname', 'CN=synthetic-ca', '-validity', '1', '-ext', 'bc:c');
    kt('-exportcert', ...store, '-keystore', path.join(work, 'ca.p12'), '-alias', 'ca', '-rfc', '-file', path.join(work, 'ca.pem'));
    kt('-genkeypair', ...store, '-keystore', chained, '-alias', 'upload', '-keyalg', 'RSA', '-keysize', '2048', '-dname', 'CN=synthetic-chained', '-validity', '1');
    kt('-certreq', ...store, '-keystore', chained, '-alias', 'upload', '-file', path.join(work, 'upload.csr'));
    kt('-gencert', ...store, '-keystore', path.join(work, 'ca.p12'), '-alias', 'ca', '-rfc', '-infile', path.join(work, 'upload.csr'), '-outfile', path.join(work, 'upload.pem'), '-validity', '1');
    kt('-importcert', ...store, '-keystore', chained, '-alias', 'ca', '-file', path.join(work, 'ca.pem'), '-noprompt');
    kt('-importcert', ...store, '-keystore', chained, '-alias', 'upload', '-file', path.join(work, 'upload.pem'), '-noprompt');
    const chain = [...kt('-list', '-v', ...store, '-keystore', chained, '-alias', 'upload').matchAll(/SHA256: ([0-9A-F:]{95})/g)].map(m => m[1]);
    assert.equal(chain.length, 2, 'upload entry carries leaf and issuer');
    const chainedEnv = { ANDROID_UPLOAD_KEYSTORE_BASE64: readFileSync(chained).toString('base64') };
    const issuerPin = run({ ...chainedEnv, EXPECTED_UPLOAD_CERT_SHA256: chain[1], SIGNED_AAB: path.join(work, 'issuer.aab') });
    assert.match(issuerPin.stderr, /upload_certificate_mismatch/);
    const chainedSigned = path.join(work, 'chained-signed.aab');
    const chainedOk = run({ ...chainedEnv, EXPECTED_UPLOAD_CERT_SHA256: chain[0], SIGNED_AAB: chainedSigned });
    assert.equal(chainedOk.status, 0, chainedOk.stderr);
    assert.deepEqual([...kt('-printcert', '-jarfile', chainedSigned).matchAll(/SHA256: ([0-9A-F:]{95})/g)].map(m => m[1]), chain);
    assert.deepEqual(readdirSync(runnerTemp), [], 'temporary keystore and password files removed');
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test('Firebase configuration fails closed for a foreign project or ambiguous app', () => {
  const appId = 'pl.kcswh.arcadepoker.stage';
  const client = {
    client_info: { mobilesdk_app_id: '1:123456789:android:aabbccdd', android_client_info: { package_name: appId } },
    api_key: [{ current_key: 'AIza' + 'a'.repeat(35) }],
  };
  const config = { project_info: { project_id: 'poker-test', project_number: '123456789' }, client: [client] };
  assert.doesNotThrow(() => assertFirebaseConfig(config, appId, 'poker-test'));
  assert.throws(() => assertFirebaseConfig(config, appId, null), /pinned/);
  assert.throws(() => assertFirebaseConfig(config, appId, 'other-project'), /project/);
  assert.throws(() => assertFirebaseConfig(config, 'pl.kcswh.arcadepoker', 'poker-test'), /client/);
  assert.throws(() => assertFirebaseConfig({ ...config, client: [client, client] }, appId, 'poker-test'), /client/);
});

test('Both channels are diagnostics-eligible (Gate F); collection metadata defaults off on both', () => {
  const template = '<application></application>';
  for (const [channel, expectedEligibility] of [['stage', 'true'], ['production', 'true']]) {
    const manifest = configureDiagnosticsManifest(template, channel);
    assert.match(manifest, /name="firebase_crashlytics_collection_enabled" android:value="false"/);
    assert.match(manifest, new RegExp(`name="poker_diagnostics_enabled" android:value="${expectedEligibility}"`));
    assert.match(manifest, /android:name="\.PokerApplication"/);
    assert.match(manifest, /android:dataExtractionRules="@xml\/poker_diagnostics_data_extraction_rules"/);
    assert.match(manifest, /android:fullBackupContent="@xml\/poker_diagnostics_full_backup_content"/);
    assert.match(manifest, /<receiver android:name="\.PokerDiagnosticsGateReceiver" android:enabled="false" android:exported="false" \/>/);
    assert.match(manifest, /<activity android:name="\.PokerRestartActivity" android:exported="false" android:process=":restart"/);
    assert.throws(() => configureDiagnosticsManifest(manifest, channel), /metadata/);
    assert.throws(() => buildResources(channel, 'untrusted'), /source SHA/);
  }
});

test('disableFirebaseAutoInit removes FirebaseInitProvider, disables DataTransport/Firebase components, and configures Stage/Production fixtures', () => {
  const out = disableFirebaseAutoInit('<manifest><application></application></manifest>');
  assert.match(out, /^<manifest xmlns:tools="http:\/\/schemas\.android\.com\/tools">/);
  assert.ok(out.includes('<provider android:name="com.google.firebase.provider.FirebaseInitProvider" android:authorities="${applicationId}.firebaseinitprovider" tools:node="remove" />'));
  for (const [tag, cls] of [
    ['service', 'com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService'],
    ['receiver', 'com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver'],
    ['service', 'com.google.android.datatransport.runtime.backends.TransportBackendDiscovery'],
    ['service', 'com.google.firebase.components.ComponentDiscoveryService'],
    ['service', 'com.google.firebase.sessions.SessionLifecycleService'],
  ]) {
    assert.match(out, new RegExp(`<${tag} android:name="${cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" android:enabled="false" tools:node="merge"`), cls);
  }
  assert.throws(() => disableFirebaseAutoInit(out), /already configured/);
  assert.throws(() => disableFirebaseAutoInit('<application></application>'), /manifest/);
  assert.throws(() => disableFirebaseAutoInit('<manifest><application>'), /manifest/);
  assert.throws(() => disableFirebaseAutoInit('<manifest xmlns:tools="https://other.test"><application></application></manifest>'), /tools namespace/);

  for (const [dir, channel, extraEnv] of [
    [androidFixture(), undefined, {}],
    [androidProductionFixture(), 'production', {
      MOBILE_VERSION_NAME: '1.2.3',
      MOBILE_VERSION_CODE: '42',
      MOBILE_GOOGLE_WEB_CLIENT_ID: TEST_GOOGLE_WEB_CLIENT_ID,
    }],
  ]) {
    try {
      const env = { ...process.env, ...extraEnv };
      if (channel) env.MOBILE_CHANNEL = channel;
      else delete env.MOBILE_CHANNEL;
      const run = spawnSync(process.execPath, ['configure-android.mjs'], { cwd: dir, env, encoding: 'utf8' });
      assert.equal(run.status, 0, run.stderr);
      const effectiveChannel = channel || 'stage';
      const pkgDir = effectiveChannel === 'production' ? 'pl/kcswh/arcadepoker' : 'pl/kcswh/arcadepoker/stage';
      if (effectiveChannel === 'stage') {
        const java = path.join(dir, 'android/app/src/main/java', pkgDir);
        assert.doesNotMatch(readFileSync(path.join(dir, 'android/app/build.gradle'), 'utf8'), /com\.facebook/);
        assert.doesNotMatch(readFileSync(path.join(java, 'MainActivity.java'), 'utf8'), /PokerFacebook/);
        assert.ok(!readdirSync(java).some(file => file.includes('Facebook')));
      }
      const manifest = readFileSync(path.join(dir, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
      assert.match(manifest, /<manifest\b[^>]*xmlns:tools="http:\/\/schemas\.android\.com\/tools"/);
      assert.ok(manifest.includes('<provider android:name="com.google.firebase.provider.FirebaseInitProvider" android:authorities="${applicationId}.firebaseinitprovider" tools:node="remove" />'));
      assert.ok(manifest.includes('android:name=".PokerApplication"'));

      const appJava = readFileSync(path.join(dir, `android/app/src/main/java/${pkgDir}/PokerApplication.java`), 'utf8');
      assert.match(appJava, /super\.onCreate\(\);\s*if \(!isMainProcess\(this\)\) \{\s*return;\s*\}/);
      assert.ok(appJava.includes('PokerDiagnosticsPlugin.onApplicationCreate(this);'));
      assert.ok(existsSync(path.join(dir, `android/app/src/main/java/${pkgDir}/PokerDiagnosticsGateReceiver.java`)));
      const restartJava = readFileSync(path.join(dir, `android/app/src/main/java/${pkgDir}/PokerRestartActivity.java`), 'utf8');
      assert.ok(restartJava.includes('MainActivity.class'));

      const dataExtractionXml = readFileSync(path.join(dir, 'android/app/src/main/res/xml/poker_diagnostics_data_extraction_rules.xml'), 'utf8');
      const fullBackupXml = readFileSync(path.join(dir, 'android/app/src/main/res/xml/poker_diagnostics_full_backup_content.xml'), 'utf8');
      for (const xmlText of [dataExtractionXml, fullBackupXml]) {
        assert.equal(xmlText.includes('*'), false, 'backup rules must not contain wildcards');
        for (const exact of ['poker_analytics_consent.xml', 'com.google.android.gms.measurement.prefs.xml', 'google_app_measurement_local.db', 'poker_diagnostics_consent.xml', 'com.google.firebase.crashlytics.xml', '.crashlytics.v3', 'datastore', 'generatefid.lock', 'com.google.android.datatransport.events']) {
          assert.ok(xmlText.includes(exact), exact);
        }
      }
      assert.ok(dataExtractionXml.includes('<cloud-backup>') && dataExtractionXml.includes('<device-transfer>'));

      assert.match(manifest, /AnalyticsConnectorRegistrar" tools:node="remove"/);
      assert.match(manifest, /com.google.android.gms.permission.AD_ID" tools:node="remove"/);
      assert.match(manifest, /firebase_analytics_collection_enabled" android:value="false"/);
      const pluginJava = readFileSync(path.join(dir, `android/app/src/main/java/${pkgDir}/PokerDiagnosticsPlugin.java`), 'utf8');
      if (effectiveChannel === 'production') {
        assert.equal(/setQaFault|poker_qa_faults|setRunMarker|poker_qa_run_marker|qa_run|STAGE_QA/.test(pluginJava), false, 'Production Java strips Stage QA hooks');
      } else {
        assert.ok(pluginJava.includes('setQaFault'), 'Stage Java keeps Stage QA hooks');
        assert.ok(pluginJava.includes('setRunMarker'), 'Stage Java keeps Stage QA run marker hook');
        assert.ok(pluginJava.includes('qa_run'), 'Stage Java keeps Stage QA run marker custom key');
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  assert.throws(() => stripStageQaJava('setQaFault', 'production'), /Stage diagnostics QA hook/);
  assert.throws(() => stripStageQaJava('setRunMarker', 'production'), /Stage diagnostics QA hook/);
  assert.throws(() => stripStageQaJava('qa_run', 'production'), /Stage diagnostics QA hook/);
});

test('verifyMergedDiagnosticsManifest enforces provider, component enabled=false, allowlist, eligibility, and backup rules', () => {

  assert.doesNotThrow(() => verifyMergedDiagnosticsManifest(validMerged('stage'), 'stage'));
  assert.doesNotThrow(() => verifyMergedDiagnosticsManifest(validMerged('production'), 'production'));

  assert.throws(
    () => verifyMergedDiagnosticsManifest(validMerged('stage').replace('</application>', '<provider android:name="com.google.firebase.provider.FirebaseInitProvider" /></application>'), 'stage'),
    /FirebaseInitProvider/
  );
  assert.throws(
    () => verifyMergedDiagnosticsManifest(validMerged('stage').replace('JobInfoSchedulerService" android:enabled="false"', 'JobInfoSchedulerService" android:enabled="true"'), 'stage'),
    /enabled="false"/
  );
  assert.throws(
    () => verifyMergedDiagnosticsManifest(validMerged('stage').replace('AlarmManagerSchedulerBroadcastReceiver" android:enabled="false"', 'AlarmManagerSchedulerBroadcastReceiver"'), 'stage'),
    /enabled="false"/
  );
  assert.throws(
    () => verifyMergedDiagnosticsManifest(validMerged('stage').replace('</application>', '<service android:name="com.google.firebase.crashlytics.UnknownService" android:enabled="false" /></application>'), 'stage'),
    /Unknown Firebase\/DataTransport service/
  );
  assert.throws(
    () => verifyMergedDiagnosticsManifest(validMerged('stage').replace('</application>', '<provider android:name="com.example.UnknownProvider" /></application>'), 'stage'),
    /unknown Android provider/
  );
  assert.throws(
    () => verifyMergedDiagnosticsManifest(validMerged('stage').replace(' android:dataExtractionRules="@0x7f110001"', ''), 'stage'),
    /dataExtractionRules/
  );
  assert.throws(
    () => verifyMergedDiagnosticsManifest(validMerged('production').replace('poker_diagnostics_enabled" android:value="true"', 'poker_diagnostics_enabled" android:value="false"'), 'production'),
    /explicit true value for poker_diagnostics_enabled/
  );
});

test('Analytics manifest guard rejects implicit collection, ads, exposed components and Crashlytics coupling', () => {
  const valid = validMerged('stage');
  assert.doesNotThrow(() => verifyMergedDiagnosticsManifest(valid, 'stage'));
  for (const name of ['firebase_analytics_collection_enabled', 'google_analytics_default_allow_ad_storage', 'google_analytics_adid_collection_enabled']) {
    assert.throws(() => verifyMergedDiagnosticsManifest(valid.replace(name + '" android:value="false"', name + '" android:value="true"'), 'stage'), /explicit false/);
  }
  assert.throws(() => verifyMergedDiagnosticsManifest(valid.replace('android.permission.WAKE_LOCK', 'com.google.android.gms.permission.AD_ID'), 'stage'), /permission/);
  for (const component of ['AppMeasurementReceiver', 'AppMeasurementJobService']) {
    const prefix = component + '" android:enabled="true"';
    assert.throws(() => verifyMergedDiagnosticsManifest(valid.replace(prefix, component + '" android:enabled="false"'), 'stage'), /Analytics component/);
    assert.throws(() => verifyMergedDiagnosticsManifest(valid.replace(prefix + ' android:exported="false"', prefix + ' android:exported="true"'), 'stage'), /Analytics component/);
  }
  assert.throws(() => verifyMergedDiagnosticsManifest(valid.replace('AppMeasurementService" android:enabled="false"', 'AppMeasurementService" android:enabled="true"'), 'stage'), /Analytics component/);
  assert.throws(() => verifyMergedDiagnosticsManifest(valid.replace('</application>', '<meta-data android:name="AnalyticsConnectorRegistrar"/></application>'), 'stage'), /connector/);
});

test('Native Analytics accepts exactly the shared poker event vocabulary and forwards no caller payload', () => {
  const plugin = readFileSync(new URL('../mobile/poker/PokerAnalyticsPlugin.java', import.meta.url), 'utf8');
  const shared = readFileSync(new URL('../js/poker-events.js', import.meta.url), 'utf8');
  const vocabulary = source => [...source.matchAll(/['"](poker_[a-z_]+)['"]/g)].map(m => m[1]).sort();
  const native = vocabulary(plugin.match(/EVENTS = [^;]+;/)[0]);
  assert.ok(native.includes('poker_guest_start'));
  assert.deepEqual(native, vocabulary(shared.match(/allowed = [^;]+;/)[0]));
  assert.match(plugin, /if \(active != null && EVENTS\.contains\(name\)\) \{\s*try \{ active\.logEvent\(name, null\)/);
  assert.doesNotMatch(plugin, /FirebaseApp\.|FirebaseCrashlytics|setUserId|setUserProperty/);
});

test('PokerDiagnosticsPlugin enforces native eligibility, consent state machine, no-init cleanup, and withdrawal cutoff order', () => {
  const pluginSrc = readFileSync(new URL('../mobile/poker/PokerDiagnosticsPlugin.java', import.meta.url), 'utf8');
  assert.match(pluginSrc, /CONSENT_PREFS\s*=\s*"poker_diagnostics_consent"/);
  assert.match(pluginSrc, /WITHDRAWN_MARKER_NAME\s*=\s*"withdrawn_marker"/);
  assert.match(pluginSrc, /Log\.i\(LOG_TAG,\s*"consent=false firebase=skipped"\)/);
  assert.match(pluginSrc, /Log\.i\(LOG_TAG,\s*"consent=true firebase=initialized"\)/);

  const onAppStart = pluginSrc.indexOf('static void onApplicationCreate(');
  const setConsentStart = pluginSrc.indexOf('public void setConsent(');
  const runWithdrawStart = pluginSrc.indexOf('private static void runAsyncWithdrawal(');
  const getConsentStart = pluginSrc.indexOf('public void getConsent(');
  const reportStart = pluginSrc.indexOf('public void report(');
  assert.ok(onAppStart !== -1 && setConsentStart > onAppStart && runWithdrawStart > setConsentStart && getConsentStart > runWithdrawStart && reportStart > getConsentStart);

  const onAppBody = pluginSrc.slice(onAppStart, pluginSrc.indexOf('private static void registerLifecycleCallbacks('));
  const consentGuardPos = onAppBody.indexOf('if (eligible && "granted".equals(effectiveState) && !cleanupPending && gateEnabled)');
  const appFirebasePos = onAppBody.indexOf('FirebaseApp');
  const appCrashlyticsPos = onAppBody.indexOf('FirebaseCrashlytics');
  assert.ok(consentGuardPos !== -1 && appFirebasePos > consentGuardPos && appCrashlyticsPos > consentGuardPos, 'onApplicationCreate gates Firebase on eligible + granted + !cleanupPending + gateEnabled');
  assert.ok(onAppBody.includes('setTransportComponentsEnabled(context, false)'), 'disables transport components when not consented');
  assert.ok(onAppBody.includes('cancelDiagnosticsJobs(context)'), 'cancels DataTransport jobs by ComponentName');
  assert.ok(onAppBody.includes('deleteDataTransportQueueDb(context)'), 'deletes DataTransport queue db');
  assert.ok(onAppBody.includes('clearCleanupPending(context, prefs)'), 'clears cleanup_pending only after verified cleanup');

  for (const sdkPath of ['.crashlytics.v3', 'firebaseSessions', 'FirebaseHeartBeat', '.preferences_pb', 'generatefid.lock', 'PersistedInstallation.', 'com.google.android.datatransport.events', 'com.google.firebase.crashlytics.xml']) {
    assert.ok(pluginSrc.includes(sdkPath), `cleanup covers ${sdkPath}`);
  }
  assert.equal(pluginSrc.includes('cancelAll('), false, 'never calls JobScheduler.cancelAll()');

  const setConsentBody = pluginSrc.slice(setConsentStart, runWithdrawStart);
  assert.ok(setConsentBody.includes('isEligible(context)'), 'setConsent enforces native eligibility');
  assert.equal(setConsentBody.includes('!"stage".equals(buildChannel)'), false, 'setConsent uses eligibility gate rather than stage-only channel check');
  assert.ok(setConsentBody.includes('runNoInitCleanup(context)'), 'grant checks no-init cleanup precondition');
  assert.ok(setConsentBody.includes('commitConsentState('), 'persists consent synchronously via commit()');
  const initPos = setConsentBody.indexOf('FirebaseApp.initializeApp(');
  const deletePos = setConsentBody.indexOf('deleteUnsentReports()');
  const enablePos = setConsentBody.indexOf('setCrashlyticsCollectionEnabled(true)');
  assert.ok(initPos !== -1 && deletePos > initPos && enablePos > deletePos, 'grant runs initializeApp -> deleteUnsentReports -> setCrashlyticsCollectionEnabled(true)');

  const uncaughtPos = setConsentBody.indexOf('Thread.setDefaultUncaughtExceptionHandler');
  const markerPos = setConsentBody.indexOf('writeWithdrawnMarker(context)', uncaughtPos);
  const gateOffPos = setConsentBody.indexOf('setGateEnabled(context, false)', markerPos);
  const resolvePos = setConsentBody.indexOf('call.resolve(result)', gateOffPos);
  assert.ok(uncaughtPos !== -1 && markerPos > uncaughtPos && gateOffPos > markerPos && resolvePos > gateOffPos, 'withdrawal installs kill handler -> writes marker -> disables gate (cutoff) -> resolves call');

  const asyncWithdrawBody = pluginSrc.slice(runWithdrawStart, getConsentStart);
  const step3Pos = asyncWithdrawBody.indexOf('cancelDiagnosticsJobs(context)');
  const step4Pos = asyncWithdrawBody.indexOf('commitConsentState(');
  const step5Pos = asyncWithdrawBody.indexOf('FirebaseInstallations.getInstance().delete()');
  const step6FgPos = asyncWithdrawBody.indexOf('isAppInForeground(context)');
  const step6RestartPos = asyncWithdrawBody.indexOf('PokerRestartActivity.class');
  const step6KillPos = asyncWithdrawBody.indexOf('Process.killProcess(Process.myPid())');
  assert.ok(step3Pos !== -1 && step4Pos > step3Pos && step5Pos > step4Pos && step6FgPos > step5Pos && step6RestartPos > step6FgPos && step6KillPos > step6RestartPos, 'async withdrawal executes steps 3 -> 4 -> 5 -> 6 in exact order');
  assert.ok(asyncWithdrawBody.includes('FID_DELETE_TIMEOUT_MS, TimeUnit.MILLISECONDS'), 'FID delete enforces 5 s timeout');

  const getConsentBody = pluginSrc.slice(getConsentStart, reportStart);
  assert.ok(getConsentBody.includes('isEligible(context)'));
  assert.equal(getConsentBody.includes('initializeApp'), false, 'getConsent must not initialize Firebase');
  assert.equal(getConsentBody.includes('FirebaseCrashlytics'), false, 'getConsent must not touch Crashlytics');
  assert.equal(pluginSrc.includes('sendUnsentReports'), false, 'never calls sendUnsentReports');
});

test('AAB verification accepts only the generated config and matching build identity', () => {
  const sha = 'a'.repeat(40);
  const version = { name: '0.1.2', code: 3 };
  const config = { sha, apiOrigin: 'https://deploy-preview-1444--playkcswh.netlify.app' };
  const assignments = (channel, billing, identity = buildIdentity(channel, version, billing, sha)) =>
    'window.MOBILE_POKER_CONFIG = ' + JSON.stringify(config) + ';\n' +
    'window.MOBILE_POKER_BUILD = Object.freeze(' + JSON.stringify(identity) + ');\n';
  const script = assignments('stage', true);
  assert.deepEqual(verifyPackagedConfig(script, 'stage', version, true, sha), config);
  assert.deepEqual(verifyPackagedConfig(assignments('production', false), 'production', version, false, sha), config);
  assert.deepEqual(verifyPackagedConfig(assignments('production', true), 'production', version, true, sha), config);
  assert.throws(() => verifyPackagedConfig(assignments('production', false), 'production', version, true, sha), /build_identity_mismatch/);
  assert.throws(() => verifyPackagedConfig(script + 'alert(1);\n', 'stage', version, true, sha), /config_format/);
  assert.throws(() => verifyPackagedConfig(script.replace('\nwindow.MOBILE_POKER_BUILD', '\nalert(1);\nwindow.MOBILE_POKER_BUILD'), 'stage', version, true, sha), /config_format/);
  assert.throws(() => verifyPackagedConfig(assignments('stage', false), 'stage', version, true, sha), /build_identity_mismatch/);
  assert.throws(() => verifyPackagedConfig(script, 'stage', { ...version, code: 4 }, true, sha), /build_identity_mismatch/);
});
