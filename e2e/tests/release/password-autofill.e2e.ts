// Ported from .maestro/release_tests/password-autofill.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

const AUTOPROMPT = `${PRIVACY_TEST_PAGES}/autofill/autoprompt`;
const EMAIL = 'test@example.com';

test('generates, saves and fills a password', async ({ ddg, screen }) => {
  const saved = ddg.text('Use a saved password?');
  await ddg.setup();
  await ddg.enrollFaceId();
  await ddg.open(`${AUTOPROMPT}/0-standard-signup-form.html`);
  await expect(ddg.text('Password generation during signup')).toBeVisible();
  await screen.getByRole('textbox', 'Email').fill(EMAIL);
  await screen.getByRole('textbox', 'Password').tap();
  await expect(ddg.text('Use a strong password from DuckDuckGo?')).toBeVisible();
  await ddg.tapAway(ddg.button('Use Strong Password'));
  await ddg.text('Sign up').tap();
  await expect(ddg.text('Success')).toBeVisible();

  await ddg.openMenuItem('Passwords');
  await expect(ddg.text(EMAIL)).toBeHidden();
  await ddg.unlock(ddg.text(EMAIL));
  await expect(ddg.text('privacy-test-pages.site')).toBeVisible();
  await ddg.button('Close').tap();

  await ddg.visit(`${AUTOPROMPT}/1-standard-login-form.html`);
  await expect(saved).toBeVisible();
  await ddg.tapAway(ddg.button(new RegExp(EMAIL)));
  await ddg.unlock(ddg.text('Submitted!'));

  await ddg.visit(`${AUTOPROMPT}/3-multistep-form.html`);
  await expect(ddg.text('Submitted!')).toBeHidden();
  await expect(saved).toBeVisible();
  await ddg.tapAway(ddg.button(new RegExp(EMAIL)));
  await ddg.unlock(ddg.text('Password'));
  await ddg.text('Password').tap();
  await expect(saved).toBeVisible();
  await ddg.button(new RegExp(EMAIL)).tap();
  await expect(ddg.text('Submitted!')).toBeVisible();
});
