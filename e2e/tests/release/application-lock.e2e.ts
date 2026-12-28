// Ported from .maestro/release_tests/application-lock.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('application lock asks before showing the app', async ({ ddg, screen }) => {
  const appLock = screen.getByRole('switch', { visible: true }).first();
  await ddg.setup();
  await ddg.enrollFaceId();
  await ddg.openSettings('General');
  await expect(appLock).not.toBeChecked();
  await appLock.tap();
  await expect(appLock).toBeChecked();

  await ddg.launch({});
  await expect(ddg.addressBar).toBeHidden();
  await ddg.unlock(ddg.addressBar);
  await ddg.dismissLaunchKeyboard();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();

  await ddg.openSettings('General');
  await expect(appLock).toBeChecked();
  await appLock.tap();
  await expect(appLock).not.toBeChecked();
  await ddg.launch({});
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
});
