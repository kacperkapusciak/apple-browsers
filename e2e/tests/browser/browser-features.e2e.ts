// Ported from .maestro/browser_features/{opening_tabs,search_bar,state_restoration,swipe_tabs}.yaml, one test per flow
import { expect } from 'e2e';
import { type DuckDuckGo, test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES, SEARCH_COMPANY } from '../support/pages.ts';

/** check_number_of_tabs.yaml */
async function expectTabs(ddg: DuckDuckGo, title: string): Promise<void> {
  await ddg.pullToRefresh();
  await ddg.openTabSwitcher();
  await expect(ddg.text(title)).toBeVisible();
  await ddg.button('Done').tap();
}

test('opening tabs', async ({ ddg }) => {
  const page = ddg.text('A link that opens in a new window');
  await ddg.setup();
  await ddg.open(PRIVACY_TEST_PAGES);
  await ddg.text('Links Open in New Window').tap();
  await expect(page).toBeVisible();
  await expectTabs(ddg, '1 Private Tab');

  await ddg.text('Opens in new window').tap();
  await expect(page).toBeHidden();
  await expectTabs(ddg, '2 Private Tabs');
  await ddg.text('Close').tap();
  await expect(page).toBeVisible();

  await ddg.text('Opens in new window').tap();
  await expect(page).toBeHidden();
  await expectTabs(ddg, '2 Private Tabs');
  await ddg.button('Browse Back').tap();
  await expect(page).toBeVisible();
  await expectTabs(ddg, '1 Private Tab');
});

test('a refreshing page leaves the text in the address bar alone', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${PRIVACY_TEST_PAGES}/features/auto-refresh.html`);
  await expect(ddg.text('Website that refreshes every 3 seconds.')).toBeVisible();

  await ddg.addressBar.tap();
  let typed = '';
  for (const text of ['abcd', 'efgh', 'ijkl']) {
    typed += text;
    await ddg.addressBar.pressSequentially(text);
    await expect.poll(() => ddg.address()).toBe(typed);
    // The page refreshes every 3 s, so 5 s covers at least one refresh.
    await new Promise((resolve) => setTimeout(resolve, 5_000));
    expect(await ddg.address()).toBe(typed);
  }
});

test('tabs and their history survive a relaunch', async ({ ddg, screen }) => {
  const terms = ddg.text('DuckDuckGo Terms of Service');
  await ddg.setup();
  await ddg.open('https://duckduckgo.com');
  await expect(ddg.text(/^DuckDuckGo/)).toBeVisible();
  await screen.scrollUntilVisible(ddg.text('Terms of Service'), { timeout: 50_000 });
  // Out from behind the app's bottom bar.
  await ddg.scrollTo(ddg.text('Terms of Service'));
  // Scrolling hides the toolbars, and a tip about that can cover the link.
  await ddg.closeTip();
  await ddg.tapUntil(ddg.text('Terms of Service'), terms);
  await screen.scrollUntilVisible(ddg.text('Privacy Policy'), { timeout: 50_000 });
  // A tap on the status bar brings the toolbars back.
  await ddg.tapPointUntil({ x: '90%', y: '1%' }, ddg.button('Browse Back'));
  await ddg.button('Browse Back').tap();
  await expect(ddg.text(/^DuckDuckGo/)).toBeVisible();

  await ddg.openNewTab();
  await ddg.visit('https://example.com');
  await expect(ddg.text(/Example Domain/)).toBeVisible();

  await ddg.launch({});
  await ddg.openTabSwitcher();
  await screen.tapAt({ x: '20%', y: '25%' });
  await expect(ddg.text(/^DuckDuckGo/)).toBeVisible();
  await ddg.button('Browse Forward').tap();
  await expect(terms).toBeVisible();
});

test('swiping the address bar switches tabs', async ({ ddg, screen }) => {
  await ddg.setup();
  await ddg.visit(SEARCH_COMPANY);
  await expect(ddg.text('Search engine')).toBeVisible();
  await ddg.openNewTab();
  await ddg.visit(`${PRIVACY_TEST_PAGES}/features/favicon/`);
  await expect(ddg.text('Favicon Tests')).toBeVisible();

  await screen.swipe({ from: { x: '10%', y: '10%' }, to: { x: '90%', y: '10%' } });
  await expect(ddg.text('Search engine')).toBeVisible();
  await ddg.visit(`${PRIVACY_TEST_PAGES}/features/download/`);
  await expect(ddg.text('Download PDF')).toBeVisible();
});
