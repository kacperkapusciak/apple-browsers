// Ported from .maestro/release_tests/local-storage.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { LOCAL_STORAGE } from '../support/pages.ts';

test('fireproofing keeps site data through the fire button', async ({ ddg }) => {
  await ddg.setup();

  // Add a cookie
  await ddg.visit(LOCAL_STORAGE);
  await expect(ddg.text('Storage Counter: undefined')).toBeVisible();
  await expect(ddg.text(/^Cookie Counter:/)).toBeVisible();
  await expect(ddg.text('Cookie Counter: 1')).toBeHidden();
  await expect(ddg.text('Storage Counter: 1')).toBeHidden();
  await ddg.text('Manual Increment').tap();
  await ddg.text('Manual Increment').tap();
  await expect(ddg.text('Cookie Counter: 2')).toBeVisible();
  await expect(ddg.text('Storage Counter: 2')).toBeVisible();

  // Fireproofed data survives
  await ddg.openMenuItem('Fireproof This Site');
  await ddg.tapAway(ddg.button('Fireproof'));
  await ddg.burn();
  await expect(ddg.text(LOCAL_STORAGE)).toBeHidden();
  await ddg.visit(LOCAL_STORAGE);
  await expect(ddg.text('Storage Counter: 2')).toBeVisible();
  await expect(ddg.text('Cookie Counter: 2')).toBeVisible();

  // Without fireproofing it does not
  await ddg.openMenuItem('Remove Fireproofing');
  await ddg.burn();
  await expect(ddg.text(LOCAL_STORAGE)).toBeHidden();
  await ddg.visit(LOCAL_STORAGE);
  await expect(ddg.text('Storage Counter: undefined')).toBeVisible();
  await expect(ddg.text(/^Cookie Counter:/)).toBeVisible();
});
