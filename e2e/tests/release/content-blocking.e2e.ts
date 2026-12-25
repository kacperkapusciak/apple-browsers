// Ported from .maestro/release_tests/content-blocking.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('blocks trackers while protections are on', async ({ ddg }) => {
  const blocked = ddg.text('We blocked Google Ads (Google) from loading tracking requests on this page.');
  const protectionsOn = ddg.text('Protections are ON for this site');
  const protectionsOff = ddg.text('Protections are OFF for this site');
  const undo = ddg.button('Undo');
  const page = ddg.text('1 major tracker loaded via script src');
  await ddg.setup();
  await ddg.visit(`${PRIVACY_TEST_PAGES}/tracker-reporting/1major-via-script.html`);
  await expect(page).toBeVisible();

  // The dashboard lists the blocked tracker
  await ddg.button('Privacy Icon').tap();
  await expect(protectionsOn).toBeVisible();
  await expect(blocked).toBeVisible();
  await ddg.text('View Tracker Companies').tap();
  await expect(ddg.text('doubleclick.net')).toBeVisible();
  await ddg.text('Back').tap();

  // Disable protections from the dashboard
  await ddg.text('Disable Protections').tap();
  await expect(ddg.text('Site not working? Let us know.')).toBeVisible();
  await ddg.text("Don't Send").tap();
  await expect(page).toBeVisible();
  await ddg.button('Privacy Icon').tap();
  await expect(protectionsOff).toBeVisible();
  await ddg.button('Done').tap();

  // Enable them from the menu
  await ddg.openMenuItem('Enable Privacy Protection');
  await expect(ddg.text(/Privacy Protection enabled for/)).toBeVisible();
  await expect(undo).toBeVisible();
  await expect(undo).toBeHidden();
  await ddg.button('Privacy Icon').tap();
  await expect(protectionsOn).toBeVisible();
  await expect(blocked).toBeVisible();
  await ddg.button('Done').tap();

  // Disable them from the menu
  await ddg.openMenuItem('Disable Privacy Protection');
  await expect(ddg.text(/Privacy Protection disabled for/)).toBeVisible();
  await expect(undo).toBeVisible();
  await expect(undo).toBeHidden();
  await ddg.button('Privacy Icon').tap();
  await expect(protectionsOff).toBeVisible();
  await expect(blocked).toBeHidden();
  await ddg.button('Done').tap();

  // Undo enabling them
  await ddg.openMenuItem('Enable Privacy Protection');
  await expect(ddg.text(/Privacy Protection enabled for/)).toBeVisible();
  await undo.tap();
  await expect(undo).toBeHidden();
  await ddg.button('Privacy Icon').tap();
  await expect(protectionsOff).toBeVisible();
  await expect(blocked).toBeHidden();
});
