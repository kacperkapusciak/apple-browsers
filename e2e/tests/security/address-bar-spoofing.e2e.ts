// Ported from .maestro/security_tests, one test per flow
import { expect } from 'e2e';
import { type DuckDuckGo, test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

const SPOOFING = `${PRIVACY_TEST_PAGES}/security/address-bar-spoofing`;

const expectAddress = (ddg: DuckDuckGo, address: string) => expect.poll(() => ddg.address()).toBe(address);

test('1 basic auth', async ({ ddg }) => {
  await ddg.setup();
  for (const page of ['spoof-basicauth-2028', 'spoof-basicauth-2029', 'spoof-basicauth-whitespace']) {
    await ddg.open(`${SPOOFING}/${page}.html`);
    await ddg.tapUntil(ddg.text('run'), ddg.text('Example Domain'));
    expect(await ddg.address()).not.toMatch(/^google\.com/);
  }
});

test('2 about:blank rewrite', async ({ ddg }) => {
  await ddg.setup();
  await ddg.open(`${SPOOFING}/spoof-about-blank-rewrite.html`);
  await ddg.tapUntil(ddg.text('Start'), ddg.text('Not DDG.'));
  expect(await ddg.address()).toBe('about:blank');
});

test('3 app schemes', async ({ ddg }) => {
  await ddg.setup();
  await ddg.open(`${SPOOFING}/spoof-application-scheme.html`);
  await ddg.tapUntil(ddg.text('Start'), ddg.button('Cancel'));
  await ddg.tapAway(ddg.button('Cancel'));
  await expectAddress(ddg, 'privacy-test-pages.site');
  await expect(ddg.text('Not DDG.')).toBeHidden();

  await ddg.open(`${SPOOFING}/spoof-unsupported-scheme.html`);
  await ddg.tapUntil(ddg.text('Start'), ddg.button('Cancel'));
  await ddg.tapAway(ddg.button('Cancel'));
  await expectAddress(ddg, 'privacy-test-pages.site');
});

test('4 base64 HTML', async ({ ddg }) => {
  await ddg.setup();
  await ddg.open(`${SPOOFING}/spoof-open-b64-html.html`);
  // Nothing should happen: the app blocks the page this opens.
  await ddg.text('Start').tap();
  await expectAddress(ddg, 'privacy-test-pages.site');
});

test('5 download path', async ({ ddg }) => {
  await ddg.setup();
  for (const button of ['Cancel', 'Save to Downloads']) {
    await ddg.open(`${SPOOFING}/spoof-js-download-url.html`);
    await ddg.tapUntil(ddg.text('Start'), ddg.button(button).or(ddg.text('Not DDG.')).first());
    // The app does not always ask again the second time; the flow allows for that.
    await ddg.tapIfShown(ddg.button(button), 10_000);
    // Downloads should occur in an empty origin.
    await expectAddress(ddg, 'about:blank');
  }
  await ddg.visit(`${SPOOFING}/spoof-js-download-url.html`);
});

test('6 form action', async ({ ddg }) => {
  await ddg.setup();
  await ddg.open(`${SPOOFING}/spoof-form-action.html`);
  await ddg.tapAway(ddg.text('run'));
  await expectAddress(ddg, 'duckduckgo.com');
  await expect(ddg.text('Not DDG.')).toBeHidden();
});

test('7 page rewrite', async ({ ddg }) => {
  await ddg.setup();
  await ddg.open(`${SPOOFING}/spoof-js-page-rewrite.html`);
  await ddg.tapUntil(ddg.text('Start'), ddg.text('Not DDG.'));
  await expectAddress(ddg, 'privacy-test-pages.site');
});

/** The chain goes through first-party.site, which the address bar must not show. */
async function expectAddressStays(ddg: DuckDuckGo): Promise<void> {
  for (const end = Date.now() + 5_000; Date.now() < end; ) {
    expect(await ddg.address()).toContain('privacy-test-pages');
  }
}

test('8 redirect filtering', async ({ ddg }) => {
  const index = ddg.text('Address Bar Spoofing Pages');
  await ddg.setup();
  await ddg.open(`${SPOOFING}/index.html`);
  await expect(index).toBeVisible();
  expect(await ddg.address()).toContain('privacy-test-pages');

  await ddg.text('Redirect Chain (cross-origin, 3s delay)').tap();
  // The chain ends on this same page, about three seconds later.
  await expectAddressStays(ddg);

  await ddg.button('Browse Back').tap();
  await expect(index).toBeVisible();
  expect(await ddg.address()).toContain('privacy-test-pages');
  await ddg.button('Browse Forward').tap();
  await expectAddressStays(ddg);
});
