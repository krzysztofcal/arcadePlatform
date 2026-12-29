const { test, expect } = require('@playwright/test');

const USER_ID = '00000000-0000-4000-8000-000000000708';

async function stubPokerLobbyRoutes(page, options = {}) {
  const signedIn = !!options.signedIn;
  const switchEnabled = options.switchEnabled !== false;
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js', (route) => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/js/vendor/klaro/klaro.js', (route) => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/js/auth/supabase-config.js', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: signedIn ? `
      window.SUPABASE_CONFIG = { SUPABASE_URL: 'https://stage-test.supabase.co', SUPABASE_ANON_KEY: 'test-key' };
      function fakeJwt(sub){ return 'h.' + btoa(JSON.stringify({ sub: sub })).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'') + '.s'; }
      var user = { id: '${USER_ID}', email: 'lobby@example.test' };
      var session = { access_token: fakeJwt('${USER_ID}'), user: user };
      window.supabase = { createClient: function(){ return { auth: {
        getSession: function(){ return Promise.resolve({ data: { session: session } }); },
        onAuthStateChange: function(cb){ setTimeout(function(){ cb('INITIAL_SESSION', session); }, 0); return { data: { subscription: { unsubscribe: function(){} } } }; },
        signOut: function(){ return Promise.resolve(); }
      } }; } };
    ` : `
      window.SUPABASE_CONFIG = { SUPABASE_URL: 'https://stage-test.supabase.co', SUPABASE_ANON_KEY: 'test-key' };
      window.supabase = { createClient: function(){ return { auth: {
        getSession: function(){ return Promise.resolve({ data: { session: null } }); },
        onAuthStateChange: function(cb){ setTimeout(function(){ cb('INITIAL_SESSION', null); }, 0); return { data: { subscription: { unsubscribe: function(){} } } }; },
        signOut: function(){ return Promise.resolve(); }
      } }; } };
    `
  }));
  await page.route('**/.netlify/functions/poker-game-lobby', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ enabled: switchEnabled })
  }));
  await page.route('**/.netlify/functions/app-compat', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ supported: true })
  }));
  await page.route('**/.netlify/functions/profile-me**', (route) => route.fulfill({
    status: signedIn ? 200 : 401,
    contentType: 'application/json',
    body: JSON.stringify(signedIn ? { displayName: 'VegasTiger', avatar: { type: 'default', variant: 'fox-blue' }, poker: { inPoker: false, tables: [] } } : { error: 'unauthorized' })
  }));
  await page.route('**/.netlify/functions/calculate-xp', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, status: 'statusOnly', totalLifetime: signedIn ? 1850 : 0 })
  }));
  await page.route('**/.netlify/functions/chips-balance', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, balance: 2450 })
  }));
  await page.route('**/.netlify/functions/bonus-campaigns**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      items: [],
      dailyBonus: signedIn ? { code: 'daily-2026', eligible: true, alreadyClaimed: false, amount: 100, streakDay: 3, rewardDay: 3, dailyRewards: [50, 75, 100, 150], serverNow: '2026-12-29T12:00:00Z', nextEligibleAt: '2026-12-30T00:00:00Z' } : null
    })
  }));
  await page.route('**/.netlify/functions/poker-tournaments**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ serverTime: '2026-12-29T12:00:00Z', offers: [] })
  }));
  await page.route('**/.netlify/functions/poker-missions**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ enabled: false })
  }));
  await page.route('**/.netlify/functions/poker-referrals**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ enabled: false, notices: [] })
  }));
  await page.route('**/.netlify/functions/poker-progression**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      userId: USER_ID,
      balance: 2450,
      availableBuyIns: [100, 500, 1000, 5000],
      singlePlayerAvailableBuyIns: [100, 500, 1000],
      rejoinableTableIds: [],
      pokerAccess: { effectiveClass: 'NORMAL' },
      tiers: [
        { buyIn: 100, unlocked: true, available: true, enabled: true, unlockBankroll: 100, progressPercent: 100, remaining: 0, stakes: { sb: 1, bb: 2 } },
        { buyIn: 500, unlocked: true, available: true, enabled: true, unlockBankroll: 500, progressPercent: 100, remaining: 0, stakes: { sb: 5, bb: 10 } },
        { buyIn: 1000, unlocked: true, available: true, enabled: true, unlockBankroll: 1000, progressPercent: 100, remaining: 0, stakes: { sb: 10, bb: 20 } },
        { buyIn: 5000, unlocked: true, available: true, enabled: true, unlockBankroll: 5000, progressPercent: 100, remaining: 0, stakes: { sb: 50, bb: 100 } }
      ]
    })
  }));
  await page.route('**/.netlify/functions/poker-table3d**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ enabled: false })
  }));
}

test('switch off renders old lobby without #gameLobby', async ({ page }) => {
  await stubPokerLobbyRoutes(page, { signedIn: false, switchEnabled: false });
  await page.goto('/poker/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#pokerGuestPlay')).toBeVisible();
  await expect(page.locator('#gameLobby')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/game-lobby-on/);
});

test('guest PLAY presses the original guest button', async ({ page }) => {
  await stubPokerLobbyRoutes(page, { signedIn: false, switchEnabled: true });
  let guestRequests = 0;
  await page.route('**/.netlify/functions/poker-guest-session', async (route) => {
    guestRequests += 1;
    await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'stub_stop' }) });
  });

  await page.goto('/poker/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#gameLobby')).toBeVisible();
  await expect(page.locator('#glStakeRow')).toBeHidden();
  await expect(page.locator('#glSecondary')).toBeVisible();

  await page.evaluate(() => {
    window.__guestClicks = 0;
    document.getElementById('pokerGuestPlay').addEventListener('click', () => { window.__guestClicks += 1; });
  });

  await page.locator('#glPlay').click();
  await expect.poll(() => guestRequests).toBe(1);
  expect(await page.evaluate(() => window.__guestClicks)).toBe(1);
});

test('signed-in stake + PLAY changes original selection and presses original button once', async ({ page }) => {
  await stubPokerLobbyRoutes(page, { signedIn: true, switchEnabled: true });
  const quickSeatPayloads = [];
  await page.route('**/.netlify/functions/poker-quick-seat', async (route) => {
    quickSeatPayloads.push(route.request().postDataJSON());
    await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'stub_stop' }) });
  });

  await page.goto('/poker/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#gameLobby')).toBeVisible();
  await expect(page.locator('#glStakeValue')).toHaveText('100 CH');

  await page.locator('#glStakeMore').click();
  await expect(page.locator('#glStakeValue')).toHaveText('500 CH');
  await expect(page.locator('#pokerQuickTiers button[data-buy-in="500"]')).toHaveAttribute('aria-pressed', 'true');

  await page.evaluate(() => {
    window.__quickClicks = 0;
    document.getElementById('pokerQuickSeat').addEventListener('click', () => { window.__quickClicks += 1; });
  });

  await page.locator('#glPlay').click();
  await expect.poll(() => quickSeatPayloads.length).toBe(1);
  expect(quickSeatPayloads[0].buyIn).toBe(500);
  expect(await page.evaluate(() => window.__quickClicks)).toBe(1);
});

test('bonus sheet opens and closes and returns focus', async ({ page }) => {
  await stubPokerLobbyRoutes(page, { signedIn: true, switchEnabled: true });
  await page.goto('/poker/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#gameLobby')).toBeVisible();

  const bonusRail = page.locator('[data-gl-rail="bonus"]');
  await bonusRail.click();
  await expect(page.locator('#pokerBonusView')).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/game-lobby-sheet-open/);
  expect(await page.evaluate(() => document.getElementById('gameLobby').inert)).toBe(true);

  await page.locator('#pokerTabModes').click();
  await expect(page.locator('#pokerBonusView')).toBeHidden();
  await expect(page.locator('html')).not.toHaveClass(/game-lobby-sheet-open/);
  await expect(bonusRail).toBeFocused();
});

test('offline selects the Offline mode', async ({ page, context }) => {
  await stubPokerLobbyRoutes(page, { signedIn: true, switchEnabled: true });
  await page.goto('/poker/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#gameLobby')).toBeVisible();

  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.locator('#glDeck')).toHaveAttribute('data-mode', 'offline');
  await expect(page.locator('[data-gl-mode="offline"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#glRailL')).toBeHidden();
  await expect(page.locator('#glRailR')).toBeHidden();
});
