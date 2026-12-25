// Ported from .maestro/release_tests/tabswitcher.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES, SEARCH_COMPANY } from '../support/pages.ts';

test('bookmarks every open tab from the tab switcher', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.openTabSwitcher();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.button('New Tab').tap();
  await ddg.visit(SEARCH_COMPANY);
  await expect(ddg.text('Search engine')).toBeVisible();

  // Bookmark all
  await ddg.openTabSwitcher();
  await ddg.button('Edit').tap();
  await ddg.text('Select Tabs').tap();
  await ddg.button('More Menu').tap();
  await ddg.text('Bookmark All Tabs').tap();
  await expect(ddg.text('Bookmark 2 tabs?')).toBeVisible();
  await ddg.button('Bookmark').tap();
  await ddg.button('Done').tap();

  // Check style switching works
  // A toggle on iOS 18; a menu since iOS 26.
  for (const style of ['List', 'Grid']) {
    await ddg.id('TabSwitcher.Button.ViewStyle').tap();
    await ddg.button(style).tap();
  }

  // Check bookmarks were added
  await ddg.button('Done').tap();
  await ddg.openMenuItem('Bookmarks');
  await expect(ddg.text('Privacy Test Pages - Home')).toBeVisible();
  await expect(ddg.text('Ad Click Flow')).toBeVisible();
});
