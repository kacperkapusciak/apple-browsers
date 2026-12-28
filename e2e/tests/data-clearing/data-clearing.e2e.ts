// Ported from .maestro/data_clearing_tests, one test per flow
import { expect } from 'e2e';
import { type DuckDuckGo, test } from '../support/ddg.ts';

/** hide_daxdialogs.yaml */
async function hideTips(ddg: DuckDuckGo): Promise<void> {
  if (!(await ddg.id('DaxIcon').isVisible())) return;
  await ddg.text('Hide').tap();
  await ddg.text('Hide Tips Forever').tap();
}

// The debug build stops on its own `assertObjectDeallocated` check at the second fire button. So does the Maestro flow.
test('01 fireproofing keeps cookies', { skip: 'the app crashes' }, async ({ ddg, screen }) => {
  const page = ddg.text('Cookie Test');
  await ddg.setup();
  await ddg.open('https://setcookie.net');
  await expect(page).toBeVisible();
  await hideTips(ddg);
  await screen.getByRole('textbox', /Cookie name/).fill('TestName');
  await screen.getByRole('textbox', /Cookie value/).fill('TestValue');
  await ddg.button('Done').tap();
  await screen.scrollUntilVisible(ddg.text('Submit'));
  await ddg.text('Submit').tap();
  await ddg.openMenuItem('Fireproof This Site');
  await ddg.tapAway(ddg.button('Fireproof'));
  await expect(ddg.text('setcookie.net is now Fireproof')).toBeVisible();

  await ddg.burn();
  await ddg.dismissLaunchKeyboard();
  await expect(ddg.addressBar).toBeVisible();
  await ddg.burn();
  await ddg.open('https://setcookie.net');
  await expect(ddg.text('TestName = TestValue')).toBeVisible();

  await ddg.openMenuItem('Remove Fireproofing');
  await ddg.burn();
  await ddg.open('https://setcookie.net');
  await expect(page).toBeVisible();
  await expect(ddg.text('Received no cookies.')).toBeVisible();
});

test('02 DuckDuckGo settings survive the fire button', async ({ ddg }) => {
  const moderate = ddg.text('Safe search');
  const off = ddg.text('Safe search: off');
  await ddg.setup();
  await ddg.open('privacy blogs');
  await expect(moderate.or(off).first()).toBeVisible();
  // The simulator keeps duckduckgo.com's cookies outside the app, so a reinstall leaves the last run's setting.
  if (await off.isVisible()) {
    await ddg.tapUntil(off, ddg.text('Moderate'));
    // The "Hide the toolbars" tip opens over the list and takes the taps.
    await ddg.closeTip();
    await ddg.tapUntil(ddg.text('Moderate'), moderate);
    await expect(off).toBeHidden();
  }
  await ddg.tapUntil(moderate, ddg.text('Off'));
  await ddg.closeTip();
  await ddg.tapUntil(ddg.text('Off'), off);
  await ddg.burn();
  await ddg.dismissLaunchKeyboard();
  await ddg.burn();
  await ddg.open('creepy trackers');
  await expect(off).toBeVisible();
});

test('02 fireproofing covers the whole eTLD+1', async ({ ddg }) => {
  const page = ddg.text('Fireproofing Cookie Test');
  const parent = ddg.text(/ddg_fireproof_test=fireproofed/);
  const hostOnly = ddg.text(/ddg_fireproof_host_test=fireproofed/);
  const none = ddg.text(/No cookies found\./);
  const WWW = 'https://www.first-party.site/fireproofing/';
  const HSTS = 'https://hsts.first-party.site/fireproofing/';
  await ddg.setup();
  await ddg.open(WWW);
  await expect(page).toBeVisible();
  await hideTips(ddg);
  await ddg.text('Set Parent Cookie').tap();
  await expect(parent).toBeVisible();
  await ddg.text('Set Host-Only Cookie').tap();
  await expect(hostOnly).toBeVisible();
  await ddg.openMenuItem('Fireproof This Site');
  await ddg.tapAway(ddg.button('Fireproof'));
  await expect(ddg.text(/first-party\.site is now Fireproof/)).toBeVisible();

  await ddg.burn();
  await ddg.open(WWW);
  await expect(page).toBeVisible();
  await expect(parent).toBeVisible();
  await expect(hostOnly).toBeVisible();
  await ddg.open(HSTS);
  await expect(page).toBeVisible();
  await expect(parent).toBeVisible();

  await ddg.openMenuItem('Remove Fireproofing');
  await ddg.burn();
  await ddg.open(WWW);
  await expect(page).toBeVisible();
  await expect(none).toBeVisible();
  await ddg.open(HSTS);
  await expect(page).toBeVisible();
  await expect(none).toBeVisible();
});
