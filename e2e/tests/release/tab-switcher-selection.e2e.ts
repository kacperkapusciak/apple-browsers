// Ported from .maestro/release_tests/tab-switcher-selection.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES, SEARCH_COMPANY } from '../support/pages.ts';

test('selects and closes tabs in the tab switcher', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.pullToRefresh();
  await ddg.openNewTab();
  await ddg.visit(SEARCH_COMPANY);
  await expect(ddg.text(/Search engine/)).toBeVisible();

  // Enter selection mode from the Edit menu
  await ddg.pullToRefresh();
  await ddg.openTabSwitcher();
  await expect(ddg.text('2 Private Tabs')).toBeVisible();
  await ddg.button('Edit').tap();
  await ddg.text('Select Tabs').tap();
  await expect(ddg.text('2 Private Tabs')).toBeVisible();

  // Select all, deselect all
  await ddg.button('Select All').tap();
  await expect(ddg.text('2 Selected')).toBeVisible();
  await ddg.button('Deselect All').tap();
  await expect(ddg.text('2 Private Tabs')).toBeVisible();
  await expect(ddg.button('Select All')).toBeVisible();

  // Close the selected tab
  await ddg.text(/Privacy Test Pages/).tap();
  await expect(ddg.text('1 Selected')).toBeVisible();
  // In the More Menu on iOS 18; its own button since iOS 26.
  await ddg.button('Close 1 Tab').tap();
  await expect(ddg.text('Close tab?')).toBeVisible();
  await ddg.button('Close Tab').tap();
  await expect(ddg.text('1 Private Tab')).toBeVisible();
  await ddg.button('Done').tap();

  // Long press to enter selection mode
  await ddg.text('Open "Ad Click Flow" at www.search-company.site').longPress();
  await ddg.text('Select Tab').tap();
  await expect(ddg.text('1 Selected')).toBeVisible();
  await ddg.button('Done').tap();
});
