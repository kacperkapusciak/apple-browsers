// Ported from .maestro/sync_tests/01, 03 and 06: each creates and deletes its own account
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { createAccount, deleteAccount, logout, pasteCode, recoverAccount, setupSync } from '../support/sync.ts';

test('01 create account', async ({ ddg }) => {
  await setupSync(ddg);
  await createAccount(ddg);
  await deleteAccount(ddg);
});

test('03 recover account', async ({ ddg }) => {
  await setupSync(ddg);
  await createAccount(ddg);
  await logout(ddg);
  await recoverAccount(ddg);
  await deleteAccount(ddg);
});

test('06 delete account', async ({ ddg }) => {
  await setupSync(ddg);
  await createAccount(ddg);
  await deleteAccount(ddg);
  await ddg.text('Sync With Another Device').tap();
  await pasteCode(ddg);
  await expect(ddg.text('Sync failed.')).toBeVisible();
  await expect(ddg.text('Please try again.')).toBeVisible();
  await ddg.tapAway(ddg.button('Got It'));
});
