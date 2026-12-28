// Ported from .maestro/privacy_tests/10, 13, 14 and 15, one test per flow
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';

const WARNING = 'Warning: This site may be insecure';

test('10 expired certificate', async ({ ddg, screen }) => {
  const warning = ddg.text(WARNING);
  const search = ddg.text('[Ad 5] SERP Ad (heuristic)');
  await ddg.setup();
  await ddg.visit('https://www.search-company.site/#ad-id-5');
  await expect(search).toBeVisible();

  await ddg.visit('https://expired.badssl.com');
  await expect(warning).toBeVisible();
  await expect(ddg.id('Globe-24')).toBeVisible();
  await ddg.text('Leave This Site').tap();
  await expect(warning).toBeHidden();
  await expect(search).toBeVisible();

  await ddg.button('Browse Forward').tap();
  await expect(warning).toBeVisible();
  await ddg.button('Browse Back').tap();
  await expect(search).toBeVisible();
  await expect(warning).toBeHidden();

  await ddg.button('Browse Forward').tap();
  await expect(warning).toBeVisible();
  await expect(ddg.id('Globe-24')).toBeVisible();
  await ddg.text('Advanced').tap();
  await screen.scrollUntilVisible(ddg.text(/is expired/));
  await screen.scrollUntilVisible(ddg.text('Accept Risk and Visit Site'));
  await ddg.tapUntil(ddg.text('Accept Risk and Visit Site'), ddg.button('Privacy Icon'));
  await expect(ddg.text('expired.badssl.com')).toBeVisible();

  await ddg.button('Browse Back').tap();
  await expect(search).toBeVisible();
  await ddg.button('Browse Forward').tap();
  await expect(ddg.button('Privacy Icon')).toBeVisible({ timeout: 20_000 });
  await expect(ddg.text('expired.badssl.com')).toBeVisible();
});

for (const [title, host, reason] of [
  ['13 wrong host', 'wrong.host', /does not match/],
  ['14 self-signed certificate', 'self-signed', /not trusted by your device/],
  ['15 untrusted root', 'untrusted-root', /not trusted by your device/],
] as const) {
  test(title, async ({ ddg, screen }) => {
    await ddg.setup();
    // badssl.com drops a connection now and then.
    await expect(async () => {
      await ddg.visit(`https://${host}.badssl.com`);
      await expect(ddg.text(WARNING)).toBeVisible({ timeout: 15_000 });
    }).toPass({ timeout: 90_000 });
    await expect(ddg.id('Globe-24')).toBeVisible();
    await ddg.text('Advanced').tap();
    await screen.scrollUntilVisible(ddg.text(reason));
  });
}
