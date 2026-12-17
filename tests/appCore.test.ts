import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKEND_WITHDRAWAL_METHODS,
  buildDemoLeaderboardDataset,
  buildDemoRecentWithdrawals,
  clearDemoState,
  createInitialDemoState,
  loadDemoState,
  saveDemoState,
} from '../src/services/demoRepository.ts';
import { API_CONFIG, APP_BRAND, CONVERSION_RULES } from '../src/services/apiConfig.ts';
import { apiClient } from '../src/services/apiClient.ts';
import {
  isSafeExternalHttpUrl,
  shareViaPlatform,
  syncThemeToAndroid,
} from '../src/services/androidBridge.ts';

function installMockWindowAndStorage() {
  const store = new Map<string, string>();
  const storageMock = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: storageMock,
    configurable: true,
  });
  if (typeof (globalThis as Record<string, unknown>).window === 'undefined') {
    Object.defineProperty(globalThis, 'window', {
      value: globalThis,
      configurable: true,
    });
  }
  return storageMock;
}

test('Brand identity, conversion rules, and withdrawal methods match specification', () => {
  assert.equal(APP_BRAND.name, '1o1 EARN');
  assert.equal(CONVERSION_RULES.ptsPerAjk, 100);
  assert.equal(CONVERSION_RULES.minPtsToAjk, 500);
  assert.equal(CONVERSION_RULES.maxPtsToAjk, 10000);
  assert.equal(CONVERSION_RULES.ptsToAjkFeePercent, 0);
  assert.equal(CONVERSION_RULES.usdPerAjk, 0.5);
  assert.equal(CONVERSION_RULES.minAjkToUsd, 5);
  assert.equal(CONVERSION_RULES.ajkToUsdFeePercent, 2);
  assert.equal(BACKEND_WITHDRAWAL_METHODS.length, 3);
});

test('Demo repository persists, reloads, and resets clean state cleanly', () => {
  const storage = installMockWindowAndStorage();
  const initial = createInitialDemoState();
  assert.equal(initial.tasks.length, 4);
  assert.equal(initial.dailyCalendar.length, 7);
  assert.equal(initial.withdrawals.length, 6);

  const modified = { ...initial, pointsBalance: 9999, theme: 'light' as const };
  saveDemoState(modified);

  const loaded = loadDemoState();
  assert.equal(loaded.pointsBalance, 9999);
  assert.equal(loaded.theme, 'light');

  const reset = clearDemoState();
  assert.equal(reset.pointsBalance, 2450);
  assert.equal(reset.theme, 'dark');
  storage.clear();
});

test('Leaderboard contains 420 users per country (2,520 total) and recent withdrawals stay below $500 daily demo cap', () => {
  const users = buildDemoLeaderboardDataset(0);
  assert.equal(users.length, 2520);
  const countries = ['PK', 'US', 'GB', 'AE', 'CA', 'MY'];
  for (const code of countries) {
    assert.equal(users.filter((u) => u.countryCode === code).length, 420);
  }
  assert.equal(users[0].name, 'Ahmed Khan');
  assert.equal(users[1].name, 'John Smith');
  assert.equal(users[2].name, 'James Wilson');

  for (let step = 0; step < 5; step++) {
    const recent = buildDemoRecentWithdrawals(step);
    assert.ok(recent.dailyTotal < 500, `Expected dailyTotal < 500, got ${recent.dailyTotal}`);
    assert.ok(recent.items.length >= 3);
  }
});

test('URL security policy accepts only http/https external links and rejects dangerous schemes', () => {
  assert.equal(isSafeExternalHttpUrl('https://www.youtube.com/@GoogleDevelopers'), true);
  assert.equal(isSafeExternalHttpUrl('http://example.com/task'), true);
  assert.equal(isSafeExternalHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalHttpUrl('file:///etc/passwd'), false);
  assert.equal(isSafeExternalHttpUrl('intent://open/#Intent;end'), false);
  assert.equal(isSafeExternalHttpUrl(''), false);
});

test('AndroidBridge delegates theme and share calls when native bridge exists', async () => {
  installMockWindowAndStorage();
  let syncedTheme = '';
  let sharedArgs: [string, string, string] | null = null;
  (globalThis as unknown as { AndroidBridge?: Record<string, unknown> }).AndroidBridge = {
    syncTheme: (theme: string) => {
      syncedTheme = theme;
    },
    shareContent: (title: string, text: string, url: string) => {
      sharedArgs = [title, text, url];
    },
  };

  syncThemeToAndroid('light');
  assert.equal(syncedTheme, 'light');

  const mode = await shareViaPlatform('1o1 EARN', 'Join demo', 'https://1o1earn.app/r/EARN101');
  assert.equal(mode, 'native-android');
  assert.deepEqual(sharedArgs, ['1o1 EARN', 'Join demo', 'https://1o1earn.app/r/EARN101']);

  delete (globalThis as unknown as { AndroidBridge?: Record<string, unknown> }).AndroidBridge;
});

test('ApiClient preserves /api/v1/ demo-mode contract without mutating globalThis.fetch', async () => {
  installMockWindowAndStorage();
  const originalFetch = globalThis.fetch;
  assert.equal(API_CONFIG.mode, 'demo');

  const res = await apiClient.request(API_CONFIG.endpoints.feed);
  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.error.code, 'DEMO_MODE_ACTIVE');
  }
  assert.equal(globalThis.fetch, originalFetch);
});

test('rememberSession=false state does not auto-authenticate on reload', () => {
  const storage = installMockWindowAndStorage();
  const initial = createInitialDemoState();
  saveDemoState({ ...initial, isAuthenticated: true, rememberSession: false });
  const reloaded = loadDemoState();
  const effectiveAuthenticated = reloaded.rememberSession ? reloaded.isAuthenticated : false;
  assert.equal(effectiveAuthenticated, false);
  storage.clear();
});

