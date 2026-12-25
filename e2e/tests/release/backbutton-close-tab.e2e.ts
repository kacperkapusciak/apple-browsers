// Ported from .maestro/release_tests/backbutton-close-tab.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TAB, PRIVACY_TEST_PAGES, SEARCH_COMPANY } from '../support/pages.ts';

test('the back button closes a tab opened from a link', async ({ ddg }) => {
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

  // Long press a link and open it in a new tab
  await ddg.text(/1 major tracker loaded via script/).longPress();
  await ddg.text('Open in New Tab').tap();

  await ddg.button('Browse Back').tap();

  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
});
