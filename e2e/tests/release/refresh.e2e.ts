// Ported from .maestro/release_tests/refresh.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('offers a refresh button once a page has loaded', async ({ ddg }) => {
  await ddg.setup();
  await expect(ddg.button('Refresh page')).toBeHidden();

  await ddg.visit(PRIVACY_TEST_PAGES);

  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await expect(ddg.button('Refresh page')).toBeVisible();
  await ddg.button('Refresh page').tap();
});
