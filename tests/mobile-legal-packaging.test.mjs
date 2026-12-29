import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, cp, mkdir, writeFile, rm, readdir, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const PRIVACY_A1_SHA256 = { pl: '706b8ab2855a8eb77c139ce22da5b3cfc1ebf28a1d5878febca385608bd366de', en: 'ba49aaefb9e8e441c87f24bc0cae0f4d1bba809e91e45441f0ce7646f8bcf759' };
const TERMS_A1_SHA256 = { pl: 'c16ae10d74f829875b9fa0f5e6d9b7cba058e1671b709eed2c7bb3d1b1e22479', en: '5ce77ceaf1f77dc854a1e5065d992b37d85fda2e6d8c872c19b2902a441cfc72' };
const legal = 'specs/1114-arcade-profiles-avatars/legal-drafts/';
const main = html => html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
const normalize = text => text.replace(/\s+/g, ' ').trim();
const htmlText = html => normalize(html.replace(/<\/(?:p|h[1-6]|li|th|td|tr)>/g, ' ').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
const markdownText = text => normalize(text.replace(/^\|[-| ]+\|\s*$/gm, '').replace(/^#{1,6} /gm, '').replace(/^- /gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\|/g, ' '));

test('approved legal content, historical policies and the active legal aliases survive the real web packager', async (t) => {
  const fixture = await mkdtemp(path.join(tmpdir(), 'arcade-legal-package-'));
  try {
    await cp(root, fixture, { recursive: true, filter: source => !path.relative(root, source).split(path.sep).some(part => ['.git', 'node_modules', 'www'].includes(part)) });
    // SDK execution is outside this packaging test. No dependency install or network.
    const vendor = path.join(fixture, 'mobile/poker/node_modules/@supabase/supabase-js/dist/umd');
    await mkdir(vendor, { recursive: true });
    await writeFile(path.join(vendor, 'supabase.js'), '/* inert SDK packaging fixture */');
    const gitDir = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { cwd: root, encoding: 'utf8' }).trim();
    execFileSync(process.execPath, ['mobile/poker/package-web.mjs'], { cwd: fixture, env: { PATH: process.env.PATH, GIT_DIR: gitDir, GIT_WORK_TREE: fixture }, stdio: 'pipe' });
    const manifest = JSON.parse(await readFile(path.join(root, legal, 'manifest.json'), 'utf8'));
    const receipt = JSON.parse(await readFile(path.join(fixture, 'mobile/poker/www/build-receipt.json'), 'utf8'));
    for (const [file, expectedHash] of Object.entries(manifest.files)) {
      const md = await readFile(path.join(root, legal, file), 'utf8');
      assert.equal(createHash('sha256').update(md).digest('hex'), expectedHash);
      const [kind, lang] = file.split('.');
      const page = `legal/${kind}.${manifest.candidateVersion}.${lang}.html`;
      assert.ok(receipt.sourcePages.includes(page), `missing packaged ${page}`);
      const source = await readFile(path.join(root, page), 'utf8');
      const packaged = await readFile(path.join(fixture, 'mobile/poker/www', page), 'utf8');
      assert.equal(htmlText(main(source)), markdownText(md), `approved text mismatch: ${file}`);
      assert.equal(main(packaged), main(source), `packaging changed legal content: ${page}`);
      assert.match(packaged, /Arcade Hub/);
      if (kind === 'privacy') {
        assert.match(packaged, /id="account-deletion"/);
        assert.match(packaged, /href="mailto:contact@kcswh\.pl"/);
      }
    }
    const a3Dir = 'specs/1157-settled-data-retention/legal-candidate-a3/';
    const a3 = JSON.parse(await readFile(path.join(root, a3Dir, 'manifest.json'), 'utf8'));
    for (const [file, expectedHash] of Object.entries(a3.files)) {
      const page = `legal/${file}`;
      const source = await readFile(path.join(root, page), 'utf8');
      assert.equal(createHash('sha256').update(source).digest('hex'), expectedHash, `a3 hash mismatch: ${page}`);
      assert.equal(source, await readFile(path.join(root, a3Dir, file), 'utf8'), `a3 differs from accepted candidate: ${page}`);
      assert.ok(receipt.sourcePages.includes(page), `missing packaged ${page}`);
      const packaged = await readFile(path.join(fixture, 'mobile/poker/www', page), 'utf8');
      assert.equal(main(packaged), main(source), `packaging changed legal content: ${page}`);
      assert.equal(htmlText(main(packaged)), htmlText(main(source)));
      assert.match(packaged, /id="account-deletion"/);
      assert.match(packaged, /href="mailto:contact@kcswh\.pl"/);
    }
    assert.ok(!receipt.sourcePages.some(page => page.startsWith('legal/terms.') && page.includes(a3.candidateVersion)), 'a3 adds no Terms page');
    const a4 = JSON.parse(await readFile(path.join(root, 'specs/1140-ugc-safety/legal-candidate-a4/manifest.json'), 'utf8'));
    assert.equal(a4.candidateVersion, '2026-11-20-a4');
    assert.equal(a4.previousVersion, a3.candidateVersion);
    assert.deepEqual(Object.keys(a4.files).sort(), ['privacy.2026-11-20-a4.en.html', 'privacy.2026-11-20-a4.pl.html']);
    for (const [file, expectedHash] of Object.entries(a4.files)) {
      const page = `legal/${file}`;
      const source = await readFile(path.join(root, page), 'utf8');
      assert.equal(createHash('sha256').update(source).digest('hex'), expectedHash, `a4 hash mismatch: ${page}`);
      const lang = file.split('.')[2];
      const previous = `legal/privacy.${a3.candidateVersion}.${lang}.html`;
      assert.equal(a4.basedOn[previous], a3.files[`privacy.${a3.candidateVersion}.${lang}.html`], `a4 predecessor mismatch: ${previous}`);
      assert.ok(receipt.sourcePages.includes(page), `missing packaged ${page}`);
      const packaged = await readFile(path.join(fixture, 'mobile/poker/www', page), 'utf8');
      assert.equal(main(packaged), main(source), `packaging changed legal content: ${page}`);
      assert.equal(htmlText(main(packaged)), htmlText(main(source)));
      assert.match(packaged, /id="account-deletion"/);
      assert.match(packaged, /href="mailto:contact@kcswh\.pl"/);
    }
    const a5 = JSON.parse(await readFile(path.join(root, 'specs/1140-ugc-safety/legal-candidate-a5/manifest.json'), 'utf8'));
    assert.equal(a5.candidateVersion, '2026-11-21-a5');
    assert.equal(a5.previousVersion, a4.candidateVersion);
    for (const lang of ['pl', 'en']) {
      const file = `privacy.${a5.candidateVersion}.${lang}.html`;
      const page = `legal/${file}`;
      const source = await readFile(path.join(root, page), 'utf8');
      assert.equal(createHash('sha256').update(source).digest('hex'), a5.files[file]);
      assert.equal(a5.basedOn[`legal/privacy.${a4.candidateVersion}.${lang}.html`], a4.files[`privacy.${a4.candidateVersion}.${lang}.html`]);
      assert.ok(receipt.sourcePages.includes(page));
      const packaged = await readFile(path.join(fixture, 'mobile/poker/www', page), 'utf8');
      assert.equal(main(packaged), main(source));
      assert.match(packaged, /id="account-deletion"/);
    }
    // #1140: Privacy a6 and Terms a3 are immutable once OWNER-approved; their base versions stay intact.
    const a6a3 = JSON.parse(await readFile(path.join(root, 'specs/1140-production-activation/legal-a6-a3/manifest.json'), 'utf8'));
    for (const [page, expectedHash] of Object.entries({ ...a6a3.basedOn, ...a6a3.files })) {
      const source = await readFile(path.join(root, page), 'utf8');
      assert.equal(createHash('sha256').update(source).digest('hex'), expectedHash, `legal file changed: ${page}`);
    }
    // #1306 T015: the Privacy a7 candidate (optional Android crash reports) and its a6 base stay byte-identical to the manifest.
    const a7 = JSON.parse(await readFile(path.join(root, 'specs/1306-android-crash-diagnostics/legal-candidate-a7/manifest.json'), 'utf8'));
    for (const [page, expectedHash] of Object.entries({ ...a7.basedOn, ...a7.files })) {
      const source = await readFile(path.join(root, page), 'utf8');
      assert.equal(createHash('sha256').update(source).digest('hex'), expectedHash, `legal file changed: ${page}`);
    }
    // #1427 T023: the approved Privacy a8 (photo consent on the app consent screen) and its a7 base stay byte-identical to the manifest.
    const a8 = JSON.parse(await readFile(path.join(root, 'specs/1427-consent-center/legal-candidate-a8/manifest.json'), 'utf8'));
    for (const [page, expectedHash] of Object.entries({ ...a8.basedOn, ...a8.files })) {
      const source = await readFile(path.join(root, page), 'utf8');
      assert.equal(createHash('sha256').update(source).digest('hex'), expectedHash, `legal file changed: ${page}`);
    }
    assert.ok(!receipt.sourcePages.some(page => page.startsWith('legal/terms.') && page.includes(a4.candidateVersion)), 'a4 adds no Terms page');
    for (const lang of ['pl', 'en']) {
      for (const version of ['2026-10-26-a1', manifest.candidateVersion, '2026-11-26-a3', '2026-12-10-a4', '2026-12-15-a5', '2026-12-29-a6']) {
        assert.ok(receipt.sourcePages.includes(`legal/terms.${version}.${lang}.html`));
      }
      for (const version of ['2026-10-26-a1', manifest.candidateVersion, '2026-11-26-a6', a7.privacyVersion, a8.privacyVersion, '2026-12-10-a9', '2026-12-11-a10', '2026-12-13-a11', '2026-12-14-a12', '2026-12-21-a13', '2026-12-22-a14', '2026-12-22-a15', '2026-12-24-a16', '2026-12-27-a17', '2026-12-29-a18']) {
        assert.ok(receipt.sourcePages.includes(`legal/privacy.${version}.${lang}.html`));
      }
      const packagedTermsA3 = await readFile(path.join(fixture, `mobile/poker/www/legal/terms.2026-11-26-a3.${lang}.html`), 'utf8');
      const termsA3 = await readFile(path.join(root, `legal/terms.2026-11-26-a3.${lang}.html`), 'utf8');
      assert.equal(main(packagedTermsA3), main(termsA3));
      const packagedPrivacyA6 = await readFile(path.join(fixture, `mobile/poker/www/legal/privacy.2026-11-26-a6.${lang}.html`), 'utf8');
      const privacyA6 = await readFile(path.join(root, `legal/privacy.2026-11-26-a6.${lang}.html`), 'utf8');
      assert.equal(main(packagedPrivacyA6), main(privacyA6));
      const packagedPrivacyA7 = await readFile(path.join(fixture, `mobile/poker/www/legal/privacy.${a7.privacyVersion}.${lang}.html`), 'utf8');
      const privacyA7 = await readFile(path.join(root, `legal/privacy.${a7.privacyVersion}.${lang}.html`), 'utf8');
      assert.equal(main(packagedPrivacyA7), main(privacyA7));
      assert.match(privacyA7, /id="crash-reports"/);
      const packagedPrivacyA8 = await readFile(path.join(fixture, `mobile/poker/www/legal/privacy.${a8.privacyVersion}.${lang}.html`), 'utf8');
      const privacyA8 = await readFile(path.join(root, `legal/privacy.${a8.privacyVersion}.${lang}.html`), 'utf8');
      assert.equal(main(packagedPrivacyA8), main(privacyA8));
      const alias = await readFile(path.join(root, `legal/privacy.${lang}.html`), 'utf8');
      assert.match(alias, /id="account-deletion"/);
      assert.match(alias, /href="mailto:contact@kcswh\.pl"/);
      // The active Privacy alias and its versioned page must agree in the packaged app.
      const active = await readFile(path.join(fixture, `mobile/poker/www/legal/privacy.2026-12-29-a18.${lang}.html`), 'utf8');
      const inner = html => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
      assert.equal(inner(alias), inner(active), 'active Privacy alias must equal Privacy a18');
      const packagedAlias = await readFile(path.join(fixture, `mobile/poker/www/legal/privacy.${lang}.html`), 'utf8');
      assert.equal(main(packagedAlias), main(alias), 'packaging changed the active Privacy alias');
      const legacy = await readFile(path.join(root, `legal/privacy.2026-10-26-a1.${lang}.html`), 'utf8');
      assert.equal(createHash('sha256').update(legacy).digest('hex'), PRIVACY_A1_SHA256[lang], 'Privacy a1 must stay immutable');
      // Both the alias and the versioned link used by the acceptance dialog must be packaged.
      const terms = await readFile(path.join(root, `legal/terms.${lang}.html`), 'utf8');
      const activeTerms = await readFile(path.join(fixture, `mobile/poker/www/legal/terms.2026-12-29-a6.${lang}.html`), 'utf8');
      assert.equal(inner(terms), inner(activeTerms), 'active Terms alias must equal Terms a6');
      const packagedTerms = await readFile(path.join(fixture, `mobile/poker/www/legal/terms.${lang}.html`), 'utf8');
      assert.equal(main(packagedTerms), main(terms), 'packaging changed the active Terms alias');
      const termsA1 = await readFile(path.join(root, `legal/terms.2026-10-26-a1.${lang}.html`), 'utf8');
      assert.equal(createHash('sha256').update(termsA1).digest('hex'), TERMS_A1_SHA256[lang], 'Terms a1 must stay immutable');
    }
    assert.equal(receipt.securityChecks.csp, 'PASS');
    assert.equal(receipt.securityChecks.sri, 'PASS');
    const account = await readFile(path.join(fixture, 'mobile/poker/www/account.html'), 'utf8');
    const deletionInfo = account.match(/<section\b[^>]*id="account-deletion"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(deletionInfo, 'existing Account must expose the external deletion-request entry point');
    assert.match(deletionInfo.match(/^<section[^>]*>/)[0], /\bhidden\b/);
    assert.ok(account.indexOf(deletionInfo) > account.indexOf('id="authForms"'), 'entry point stays after authForms; account-page resolves its WWW-only visibility');
    assert.match(deletionInfo, /Arcade Poker/);
    assert.match(deletionInfo, /href="#signinForm"/);
    assert.match(deletionInfo, /href="mailto:contact@kcswh\.pl"/);
    assert.match(account, /id="deleteAccountButton"/);
    const lobby = await readFile(path.join(fixture, 'mobile/poker/www/poker/index.html'), 'utf8');
    assert.doesNotMatch(lobby, /<nav class="shortcuts"/,'APK must not retain a second navigation source');
    for (const page of [account,lobby]) assert.match(page,/sidebar\.js/, 'Account and Lobby share the same navigation renderer');

    const audioJs = await readFile(path.join(fixture, 'mobile/poker/www/mobile/audio.js'), 'utf8');
    assert.ok(audioJs.includes('MobilePokerAudio'), 'www/mobile/audio.js must be packaged');
    const bonusWav = await readFile(path.join(fixture, 'mobile/poker/www/mobile/audio/bonus_coins.mp3'));
    const audioManifest = JSON.parse(await readFile(path.join(root, 'mobile/poker/audio/manifest.json'), 'utf8'));
    const bonusEntry = audioManifest.assets.find(a => a.file === 'bonus_coins.mp3');
    assert.ok(bonusEntry, 'manifest must contain bonus entry');
    const bonusSha256 = createHash('sha256').update(bonusWav).digest('hex');
    assert.equal(bonusSha256, bonusEntry.sha256, 'packaged bonus_coins.mp3 sha256 must equal the manifest');
    // #1146 PR3/PR4: every table cue and dealer line is packaged unchanged and listed in the receipt.
    for (const entry of audioManifest.assets.filter(a => /^(card|chips|dealer)_/.test(a.cue))) {
      const packaged = await readFile(path.join(fixture, 'mobile/poker/www/mobile/audio', entry.file));
      assert.equal(createHash('sha256').update(packaged).digest('hex'), entry.sha256, 'packaged ' + entry.file);
      assert.ok(receipt.audio.files.some(f => f.name === entry.file && f.sha256 === entry.sha256), 'receipt lists ' + entry.file);
    }
    // The licensed lobby track is only decrypted in the APK workflow: the encrypted file is never packaged.
    assert.ok(!receipt.audio.files.some(f => f.name.endsWith('.enc')), 'encrypted audio is never packaged');
    await assert.rejects(readFile(path.join(fixture, 'mobile/poker/www/mobile/audio/lobby.mp3.enc')));
    assert.ok(receipt.audio.files.some(f => f.name === 'bonus_coins.mp3' && f.sha256 === bonusEntry.sha256), 'receipt includes bonus_coins.mp3');

    const table = await readFile(path.join(fixture, 'mobile/poker/www/poker/table-v2.html'), 'utf8');
    for (const tier of ['bronze', 'silver', 'gold']) {
      const svgPath = `img/supporter/supporter-${tier}-small.svg`;
      assert.equal(
        await readFile(path.join(fixture, 'mobile/poker/www', svgPath), 'utf8'),
        await readFile(path.join(root, svgPath), 'utf8'),
        `packaged ${svgPath} must match source`
      );
    }
    for (const [pageName, pageHtml] of [['poker/index.html', lobby], ['poker/table-v2.html', table], ['account.html', account]]) {
      const audioIdx = pageHtml.indexOf('<script src="/mobile/audio.js" defer></script>');
      const runtimeIdx = pageHtml.indexOf('<script src="/mobile/runtime.js" defer></script>');
      assert.ok(audioIdx !== -1, `${pageName} must contain /mobile/audio.js tag`);
      assert.ok(runtimeIdx !== -1, `${pageName} must contain /mobile/runtime.js tag`);
      assert.ok(audioIdx < runtimeIdx, `${pageName} must contain audio.js tag before runtime.js tag`);
      assert.ok(pageHtml.includes('<script src="/mobile/legal.js"></script>'), `${pageName} must load the local Terms manifest`);
    }
    // #1554: the manifest lists exactly the Terms versions bundled in this APK.
    const legalScript = await readFile(path.join(fixture, 'mobile/poker/www/mobile/legal.js'), 'utf8');
    const localTerms = JSON.parse(legalScript.match(/^window\.MOBILE_POKER_LEGAL = Object\.freeze\((\{.*\})\);\n$/)[1]).terms;
    assert.ok(localTerms.includes('2026-12-29-a6'), 'manifest lists the bundled a6 Terms');
    for (const version of localTerms) for (const lang of ['en', 'pl']) await readFile(path.join(fixture, 'mobile/poker/www/legal', `terms.${version}.${lang}.html`));

    const offlinePlay = await readFile(path.join(fixture, 'mobile/poker/www/poker/offline/play.html'), 'utf8');
    const expectedAudioHash = 'sha256-' + createHash('sha256').update(await readFile(path.join(fixture, 'mobile/poker/www/mobile/audio.js'))).digest('base64');
    const expectedAudioTag = `<script src="/mobile/audio.js" integrity="${expectedAudioHash}" defer></script>`;
    const audioMatches = offlinePlay.match(/<script src="\/mobile\/audio\.js"[^>]*>/g) || [];
    assert.equal(audioMatches.length, 1, 'packaged poker/offline/play.html contains exactly one mobile/audio.js script tag');
    assert.ok(offlinePlay.includes(expectedAudioTag), 'packaged script tag must match expected tag with SRI integrity');
    const rendererIdx = offlinePlay.indexOf('<script src="/poker/offline/renderer.generated.js"');
    const offlineAudioIdx = offlinePlay.indexOf(expectedAudioTag);
    assert.ok(offlineAudioIdx !== -1 && offlineAudioIdx < rendererIdx, 'audio.js placed before the renderer tag');
    const offlineCsp = offlinePlay.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1] || '';
    const scriptSrcMatch = offlineCsp.match(/script-src\s+([^;]+)/);
    assert.ok(scriptSrcMatch, 'offline play CSP must contain script-src');
    const scriptSrc = scriptSrcMatch[1];
    assert.ok(scriptSrc.includes(`'${expectedAudioHash}'`), 'script-src must contain audio.js hash');
    assert.ok(!scriptSrc.includes("'self'"), "script-src has no 'self'");
    assert.ok(!scriptSrc.includes("'unsafe-inline'"), "script-src has no 'unsafe-inline'");
    assert.ok(!scriptSrc.includes('https:'), "script-src has no 'https:'");
    assert.ok(offlineCsp.includes("connect-src 'none'"), "CSP still contains connect-src 'none'");
    assert.doesNotMatch(offlinePlay, /\/mobile\/runtime\.js/, 'offline play references no /mobile/runtime.js');
    assert.doesNotMatch(offlinePlay, /\/mobile\/config\.js/, 'offline play references no /mobile/config.js');
    assert.doesNotMatch(offlinePlay, /\/mobile\/security\.js/, 'offline play references no /mobile/security.js');
    assert.doesNotMatch(offlinePlay, /supabase/i, 'offline play references no supabase');

    const shopPages = [
      ['account.html', 'getSupporterBadges', 'js/account-page.js'],
      ['poker/index.html', 'pokerSupporterShop', '/poker/poker.js']
    ];
    const www = path.join(fixture, 'mobile/poker/www');
    const billingPath = 'mobile/support-billing.js';
    const packageEnv = { PATH: process.env.PATH, GIT_DIR: gitDir, GIT_WORK_TREE: fixture };

    await t.test('shared shop pages and scripts never reference support-billing.js', async () => {
      for (const [page] of shopPages) {
        assert.doesNotMatch(await readFile(path.join(root, page), 'utf8'), /support-billing\.js/, page);
      }
      for (const script of ['js/account-page.js', 'poker/poker.js', 'js/profile-client.js']) {
        assert.doesNotMatch(await readFile(path.join(root, script), 'utf8'), /support-billing\.js/, script);
      }
    });

    for (const [channel, billing] of [['stage', false], ['stage', true], ['production', false], ['production', true]]) {
      await t.test(`${channel} package with billing ${billing ? 'enabled' : 'disabled'}`, async () => {
        if (billing || channel === 'production') {
          await rm(www, { recursive: true });
          if (channel === 'production') {
            await copyFile(path.join(fixture, 'mobile/poker/capacitor.production.json'), path.join(fixture, 'mobile/poker/capacitor.config.json'));
          }
          const billingEnv = billing
            ? (channel === 'production' ? { MOBILE_PRODUCTION_BILLING: '1' } : { MOBILE_STAGE_AAB: '1', MOBILE_STAGE_BILLING: '1' })
            : {};
          execFileSync(process.execPath, ['mobile/poker/package-web.mjs'], {
            cwd: fixture,
            env: {
              ...packageEnv,
              MOBILE_CHANNEL: channel,
              ...billingEnv,
              MOBILE_VERSION_NAME: '1.0.0',
              MOBILE_VERSION_CODE: '1'
            },
            stdio: 'pipe'
          });
        }
        const scripts = (await readdir(www, { recursive: true })).filter(file => path.basename(file) === 'support-billing.js');
        assert.deepEqual(scripts, billing ? [billingPath] : []);
        const sceneRoot = 'poker/table3d/';
        const packaged3d = (await readdir(www, { recursive: true }))
          .map(file => file.replace(/\\/g, '/')).filter(file => file.startsWith(sceneRoot));
        for (const file of ['loader.js', 'scene.js', 'table3d.css', 'files.json']) assert.ok(packaged3d.includes(sceneRoot + file), file);
        assert.ok(packaged3d.every(file => !/\.mjs$|\/(src|pack)\//.test(file)), 'no scene sources or build tools');
        const assets = await readdir(path.join(root, sceneRoot, 'assets'), { recursive: true });
        for (const file of assets) assert.ok(packaged3d.includes(sceneRoot + 'assets/' + file.replace(/\\/g, '/')), file);
        for (const page of ['poker/index.html', 'poker/table-v2.html']) {
          const pageHtml = await readFile(path.join(www, page), 'utf8');
          assert.match(pageHtml, /src="\/poker\/table3d\/loader\.js"/);
          assert.doesNotMatch(pageHtml, /src="\/poker\/table3d\/scene\.js"/, 'load only on demand');
        }
        assert.doesNotMatch(await readFile(path.join(www, 'poker/offline/play.html'), 'utf8'), /\/poker\/table3d\//);
        const packagedReceipt = JSON.parse(await readFile(path.join(www, 'build-receipt.json'), 'utf8'));
        assert.equal(packagedReceipt.securityChecks.csp, 'PASS');
        assert.equal(packagedReceipt.securityChecks.sri, 'PASS');
        if (channel === 'production') {
          assert.equal(packagedReceipt.apiOrigin, 'https://play.kcswh.pl');
          assert.equal(packagedReceipt.appId, 'pl.kcswh.arcadepoker');
          if (billing) assert.equal(packagedReceipt.productionBilling, true);
          else assert.equal('productionBilling' in packagedReceipt, false);
        }
        for (const [page, trigger, controller] of shopPages) {
          const html = await readFile(path.join(www, page), 'utf8');
          const entry = html.match(new RegExp(`<button\\b[^>]*\\bid="${trigger}"[^>]*>`))?.[0];
          assert.match(entry || '', /\s+hidden(?=\s|>)/, `${page} shop entry starts hidden`);
          const references = [...html.matchAll(/<script\b[^>]*src="([^"]*support-billing\.js)"[^>]*>/g)];
          assert.deepEqual(references.map(match => match[1]), billing ? ['/' + billingPath] : [], page);
          if (billing) {
            const controllerIndex = html.indexOf(`<script src="${controller}"`);
            assert.ok(controllerIndex > references[0].index, `${page} loads billing before its controller`);
          }
        }
      });
    }
  } finally {
    await rm(fixture, { recursive: true, force: true });
  }
});
