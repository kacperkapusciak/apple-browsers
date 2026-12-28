// Ported from .maestro/privacy_tests/01 to 09, one test per flow
import { expect } from 'e2e';
import { closeDashboard, expectDashboard, openAd } from '../support/dashboard.ts';
import { type DuckDuckGo, test } from '../support/ddg.ts';

const AD = '[Ad 5] SERP Ad (heuristic)';
const SEARCH = 'https://www.search-company.site/#ad-id-5';

/** The onboarding tip Maestro taps with `optional: true`. */
const dismissTip = (ddg: DuckDuckGo) => ddg.tapIfShown(ddg.text('High five!'), 2_000);

async function openAdAndCheck(ddg: DuckDuckGo): Promise<void> {
  await openAd(ddg, 5, AD);
  await expectDashboard(ddg, 'loaded');
  await closeDashboard(ddg);
}

async function openInNewTab(ddg: DuckDuckGo, link: string): Promise<void> {
  await ddg.text(link).longPress();
  await ddg.text('Open in New Tab').tap();
}

async function pay(ddg: DuckDuckGo): Promise<void> {
  await ddg.loaded();
  await ddg.text('Pay').tap();
  await expect(ddg.text(/Order complete/)).toBeVisible();
}

async function openTShirt(ddg: DuckDuckGo): Promise<void> {
  await ddg.text('Publisher site').tap();
  await dismissTip(ddg);
  await ddg.loaded();
  await ddg.text('Green T-shirt').tap();
  await expect(ddg.text('Buy now')).toBeVisible();
  await ddg.loaded();
  await ddg.text('Buy now').tap();
}

test('01 single site, single tab', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);

  await ddg.text('Buy now').tap();
  await dismissTip(ddg);
  await expect(ddg.text('Checkout')).toBeVisible();
  await expectDashboard(ddg, 'loaded');
  await closeDashboard(ddg);

  await pay(ddg);
  await expectDashboard(ddg, 'loaded');
});

test('02 single site, ad opened in a new tab', async ({ ddg }) => {
  await ddg.setup();
  await ddg.open(SEARCH);
  await openInNewTab(ddg, AD);
  await expect(ddg.text('Publisher site')).toBeVisible();
  await expectDashboard(ddg, 'loaded');
  await closeDashboard(ddg);

  await ddg.text('Buy now').tap();
  await dismissTip(ddg);
  await expect(ddg.text('Checkout')).toBeVisible();
  await expectDashboard(ddg, 'loaded');
  await closeDashboard(ddg);

  await pay(ddg);
  await expectDashboard(ddg, 'loaded');
});

test('03 single site, checkout opened in a new tab', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);

  await openInNewTab(ddg, 'Buy now');
  await expect(ddg.text('Checkout')).toBeVisible();
  await expectDashboard(ddg, 'loaded');
  await closeDashboard(ddg);

  await ddg.loaded();
  await ddg.text('Pay').tap();
  await dismissTip(ddg);
  await expect(ddg.text(/Order complete/)).toBeVisible();
  await expectDashboard(ddg, 'loaded');
});

test('04 single site, another product', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);

  await openTShirt(ddg);
  await pay(ddg);
  await expectDashboard(ddg, 'loaded');
});

test('05 several sites, single tab', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);

  await openTShirt(ddg);
  await expect(ddg.text('Pay with payment-company!')).toBeVisible();
  await ddg.loaded();
  await ddg.text('Pay with payment-company!').tap();
  await expect(ddg.text('Pay First Party')).toBeVisible();
  await expectDashboard(ddg, 'blocked');
  await closeDashboard(ddg);

  await pay(ddg);
  await expectDashboard(ddg, 'loaded');
});

test('06 the attribution stays in its tab', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);
  await expect(ddg.text('Publisher site')).toBeVisible();

  await ddg.openNewTab();
  await ddg.open('https://www.publisher-company.site/product.html?p=200');
  await expect(ddg.text('Red shoes')).toBeVisible();
  await ddg.text('Buy now').tap();
  await dismissTip(ddg);
  await pay(ddg);
  await expectDashboard(ddg, 'blocked');
});

test('07 a browser restart ends the attribution', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);

  await ddg.text('Buy now').tap();
  await dismissTip(ddg);
  await expect(ddg.text('Pay')).toBeVisible();
  await expectDashboard(ddg, 'loaded');
  await closeDashboard(ddg);

  await ddg.launch();
  await pay(ddg);
  await expectDashboard(ddg, 'blocked');
});

test('08 back and forward', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);

  await openTShirt(ddg);
  await expect(ddg.text('Pay with payment-company!')).toBeVisible();
  await ddg.loaded();
  await ddg.text('Pay with payment-company!').tap();
  await expect(ddg.text('Pay First Party')).toBeVisible();
  await expectDashboard(ddg, 'blocked');
  await closeDashboard(ddg);

  await ddg.button('Browse Back').tap();
  await expect(ddg.text('Pay with payment-company!')).toBeVisible();
  await ddg.button('Browse Back').tap();
  await expect(ddg.text('Buy now')).toBeVisible();
  await ddg.button('Browse Forward').tap();
  await expect(ddg.text('Pay with payment-company!')).toBeVisible();
  await ddg.button('Browse Forward').tap();
  await expect(ddg.text('Pay First Party')).toBeVisible();
  await ddg.loaded();
  await ddg.text('Pay').tap();
  await expect(ddg.text(/Order complete/)).toBeVisible();
  await expectDashboard(ddg, 'loaded');
});

test('09 refresh', async ({ ddg }) => {
  await ddg.setup();
  await openAdAndCheck(ddg);

  await openTShirt(ddg);
  await expect(ddg.text('Pay with payment-company!')).toBeVisible();
  await ddg.loaded();
  await ddg.text('Pay with payment-company!').tap();
  await expect(ddg.text('Pay First Party')).toBeVisible();
  await expectDashboard(ddg, 'blocked');
  await closeDashboard(ddg);

  await ddg.button(/^Refresh page$/i).tap();
  await ddg.loaded();
  await ddg.text('Pay').tap();
  await expect(ddg.text(/Order complete/)).toBeVisible();
  await expectDashboard(ddg, 'loaded');
});
