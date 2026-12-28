// Ported from .maestro/release_tests/password-management.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { fillField, leavePasswords, openPasswords, unlockPasswords } from '../support/passwords.ts';

const HIDDEN = '•••••••••••••••';

test('adds, edits, finds and deletes a password', async ({ ddg, screen }) => {
  await ddg.setup();
  await ddg.enrollFaceId();
  await openPasswords(ddg);
  await ddg.button('Add 24').tap();
  await fillField(ddg, 'Field_PasswordName', 'Netflix');
  await fillField(ddg, 'Field_Username', 'test2@example.com');
  await fillField(ddg, 'Field_Password', 'secure!password');
  await fillField(ddg, 'Field_Address', 'netflix.com');
  await fillField(ddg, 'Field_Notes', 'A subscription based streaming site.');
  await ddg.button('Save').tap();
  await ddg.button('Passwords').tap();
  await leavePasswords(ddg);

  await openPasswords(ddg);
  await unlockPasswords(ddg, 'Netflix');
  await ddg.text('test2@example.com').tap();
  await expect(ddg.text('Delete Password')).toBeVisible();
  await expect(ddg.text('Netflix')).toBeVisible();
  await expect(ddg.text('test2@example.com')).toBeVisible();
  await expect(ddg.text('A subscription based streaming site.')).toBeVisible();
  await expect(ddg.text(HIDDEN)).toBeVisible();
  await ddg.button('Show Password').tap();
  await expect(ddg.text('secure!password')).toBeVisible();
  await ddg.button('Hide Password').tap();
  await expect(ddg.text(HIDDEN)).toBeVisible();

  await ddg.button('Edit').tap();
  await fillField(ddg, 'Field_PasswordName', 'Netflix Streaming');
  await fillField(ddg, 'Field_Username', 'test3@example.com');
  await fillField(ddg, 'Field_Password', 'secure?password');
  await fillField(ddg, 'Field_Address', 'netflix.com/login');
  await fillField(ddg, 'Field_Notes', 'A subscription site.');
  await ddg.button('Save').tap();
  await ddg.button('Passwords').tap();
  await expect(ddg.text('Netflix Streaming')).toBeVisible();
  await expect(ddg.text('test3@example.com')).toBeVisible();

  const search = screen.getByRole('searchbox', { visible: true }).or(ddg.text('Search passwords')).first();
  await search.tap();
  await search.fill('ZZZ');
  await expect(ddg.text('No Results')).toBeVisible();
  await expect(ddg.text('Netflix Streaming')).toBeHidden();
  await search.fill('Net');
  await expect(ddg.text(/^N$/i)).toBeVisible();
  await expect(ddg.text('Netflix Streaming')).toBeVisible();
  await ddg.button(/^(Cancel|close)$/i).tap();

  await ddg.text('test3@example.com').tap();
  await expect(ddg.text('Netflix Streaming')).toBeVisible();
  await expect(ddg.text('test3@example.com')).toBeVisible();
  await expect(ddg.text('A subscription site.')).toBeVisible();
  await expect(ddg.text(HIDDEN)).toBeVisible();
  await ddg.button('Show Password').tap();
  await expect(ddg.text('secure?password')).toBeVisible();
  await ddg.text('Delete Password').tap();
  await expect(ddg.text('Are you sure you want to delete this password?')).toBeVisible();
  await ddg.tapAway(ddg.confirmButton('Delete Password'));
  await expect(ddg.text('Passwords')).toBeVisible();
  await expect(ddg.text(/Netflix/)).toBeHidden();
});
