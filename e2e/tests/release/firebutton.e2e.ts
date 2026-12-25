// Ported from .maestro/release_tests/firebutton.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { LOCAL_STORAGE } from '../support/pages.ts';

test('the fire button clears tabs, history and site data', async ({ ddg }) => {
  const exampleTitle = ddg.text('Example Domain');
  const expectNoStoredData = async () => {
    await expect(ddg.text('Storage Counter: undefined')).toBeVisible();
    await expect(ddg.text(/^Cookie Counter:/)).toBeVisible();
  };
  const expectNoHistory = async () => {
    await ddg.type('ex');
    await expect(ddg.text('example.com')).toBeHidden();
    await expect(exampleTitle).toBeHidden();
  };
  await ddg.setup();

  // Add a cookie
  await ddg.visit(LOCAL_STORAGE);
  await expectNoStoredData();
  await expect(ddg.text('Cookie Counter: 1')).toBeHidden();
  await expect(ddg.text('Storage Counter: 1')).toBeHidden();
  await ddg.text('Manual Increment').tap();
  await expect(ddg.text('Cookie Counter: 1')).toBeVisible();
  await expect(ddg.text('Storage Counter: 1')).toBeVisible();

  // Visit a site and close its tab
  await ddg.openNewTab();
  await ddg.visit('https://example.com');
  await expect(ddg.text(/Example Domain/)).toBeVisible();
  await ddg.openTabSwitcher();
  await ddg.text('Close "Example Domain" at example.com').tap();
  await ddg.button('New Tab').tap();

  // It is in the history
  await ddg.type('ex');
  await expect(ddg.text('example.com')).toBeVisible();
  await exampleTitle.tap();

  // Clear from the page
  await ddg.burn();
  await expect(ddg.text('https://example.com/')).toBeHidden();
  await expect(ddg.text('Search or enter address')).toBeVisible();
  await ddg.dismissLaunchKeyboard();
  await ddg.openTabSwitcher();
  await expect(exampleTitle).toBeHidden();
  await expect(ddg.text('1 Private Tab')).toBeVisible();
  await ddg.button('Done').tap();
  await expectNoHistory();
  await ddg.addressBar.fill(LOCAL_STORAGE);
  await ddg.submit();
  await expectNoStoredData();

  // Clear from the tab switcher
  await ddg.openTabSwitcher();
  await expect(ddg.text('1 Private Tab')).toBeVisible();
  await ddg.burn();
  await expect(ddg.text(LOCAL_STORAGE)).toBeHidden();
  await expect(ddg.text('Search or enter address')).toBeVisible();
  await ddg.dismissLaunchKeyboard();
  await ddg.openTabSwitcher();
  await expect(exampleTitle).toBeHidden();
  await expect(ddg.text('1 Private Tab')).toBeVisible();
  await ddg.button('Done').tap();
  await expectNoHistory();
  await ddg.addressBar.fill(LOCAL_STORAGE);
  await ddg.submit();
  await expectNoStoredData();

  // Clear from the data clearing settings
  await ddg.openSettings('Data Clearing');
  await ddg.id('Settings.DataClearing.Button.ForgetAll').tap();
  await ddg.tapAway(ddg.id('alert.forget-data.confirm'));
  await ddg.leaveSettings();
  await expect(ddg.text(LOCAL_STORAGE)).toBeHidden();
  await expect(ddg.text('Search or enter address')).toBeVisible();
});
