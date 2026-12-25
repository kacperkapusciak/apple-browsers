// Ported from .maestro/release_tests/backgrounding.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('keeps the page and the menus working after backgrounding', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();

  await ddg.leaveAndReturn();

  await expect(ddg.text('Privacy Test Pages')).toBeVisible();
  await ddg.openMenu();
  await ddg.text('Add Bookmark').tap();
  await ddg.button('Privacy Icon').tap();
  await expect(ddg.text('Protections are ON for this site')).toBeVisible();
  await ddg.button('Done').tap();

  // Background again from the new tab page
  await ddg.openNewTab();
  await ddg.leaveAndReturn();

  await ddg.dismissEditing();
  await ddg.openSettings();
  await expect(ddg.id('Settings.ListItem.Field_DefaultBrowser')).toBeVisible();
  await ddg.closeSettings();
  await ddg.button('Bookmarks').tap();
  await expect(ddg.text('Privacy Test Pages - Home')).toBeVisible();
  await ddg.button('Done').tap();
  await ddg.openTabSwitcher();
});
