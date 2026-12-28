// Ported from .maestro/release_tests/password-authentication.yaml
import { test } from '../support/ddg.ts';
import { fillField, leavePasswords, openPasswords, unlockPasswords } from '../support/passwords.ts';

test('passwords ask for authentication', async ({ ddg }) => {
  await ddg.setup();
  await ddg.enrollFaceId();
  await openPasswords(ddg);
  await ddg.button('Add 24').tap();
  await fillField(ddg, 'Field_PasswordName', 'Example');
  await ddg.button('Save').tap();
  await ddg.button('Passwords').tap();
  await leavePasswords(ddg);

  // Initial authentication
  await openPasswords(ddg);
  await unlockPasswords(ddg, 'Example');
  await leavePasswords(ddg);

  // After backgrounding from the browser
  await ddg.leaveAndReturn();
  await openPasswords(ddg);
  await unlockPasswords(ddg, 'Example');

  // After backgrounding from the password list
  await ddg.leaveAndReturn();
  await unlockPasswords(ddg, 'Example');
  await leavePasswords(ddg);
});
