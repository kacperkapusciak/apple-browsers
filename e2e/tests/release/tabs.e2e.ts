// Ported from .maestro/release_tests/tabs.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TAB, PRIVACY_TEST_PAGES, SEARCH_COMPANY } from '../support/pages.ts';

test('opens, switches and closes tabs', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();

  // Add tab
  await ddg.openTabSwitcher();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.button('New Tab').tap();
  await ddg.visit(SEARCH_COMPANY);
  await expect(ddg.text('Search engine')).toBeVisible();

  // Switch tab
  await ddg.openTabSwitcher();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await expect(ddg.text(/Ad Click Flow/)).toBeVisible();
  await expect(ddg.text('2 Private Tabs')).toBeVisible();
  await ddg.text(PRIVACY_TAB).tap();
  await expect(ddg.text(/Ad Click Flow/)).toBeHidden();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.pullToRefresh();

  // Suggestions
  await ddg.type('ad click');
  await ddg.text(/Switch to Tab.*search-company.site/).tap();
  await expect(ddg.text(/Ad Click Flow/)).toBeVisible();
  await ddg.type('privacy');
  await ddg.text(/Switch to Tab.*privacy-test-pages.site/).tap();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.pullToRefresh();

  // Close tab
  await ddg.openTabSwitcher();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await expect(ddg.text(/Ad Click Flow/)).toBeVisible();
  await expect(ddg.text('2 Private Tabs')).toBeVisible();
  await ddg.text('Close "Ad Click Flow" at www.search-company.site').tap();
  await expect(ddg.text(/Ad Click Flow/)).toBeHidden();
  await expect(ddg.text('1 Private Tab')).toBeVisible();
  await ddg.button('Done').tap();

  // Switch tabs from a new tab
  await ddg.pullToRefresh();
  await ddg.openTabSwitcher();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.button('New Tab').tap();
  await ddg.type('privacy');
  await ddg.text(/Switch to Tab.*privacy-test-pages.site/).tap();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.pullToRefresh();
  await ddg.openTabSwitcher();
  await expect(ddg.text('1 Private Tab')).toBeVisible();
});
