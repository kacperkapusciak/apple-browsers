// Ported from .maestro/release_tests/browsing.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('loads a site from the address bar', async ({ ddg }) => {
  await ddg.setup();

  await ddg.visit(PRIVACY_TEST_PAGES);

  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
});
