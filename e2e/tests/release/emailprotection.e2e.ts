// Ported from .maestro/release_tests/emailprotection.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';

test('opens Email Protection from settings', async ({ ddg }) => {
  await ddg.setup();

  await ddg.openSettings('Email Protection');
  await ddg.text('Enable Email Protection').tap();

  await expect(ddg.text('Email protection, simplified.')).toBeVisible();
  await ddg.addressBar.tap();
  await expect(ddg.addressBar).toHaveValue('https://duckduckgo.com/email/');
});
