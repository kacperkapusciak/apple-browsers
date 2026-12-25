// Ported from .maestro/release_tests/autoclear.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { LOCAL_STORAGE } from '../support/pages.ts';

test('clears tabs and data after the app was left', async ({ ddg, screen }) => {
  await ddg.setup({ 'autoclear-ui-test': true });

  // Enable autoclear
  await ddg.openSettings();
  await expect(ddg.id('Settings.ListItem.Field_DefaultBrowser')).toBeVisible();
  await screen.scrollUntilVisible(ddg.text('Data Clearing'));
  await ddg.text('Data Clearing').tap();
  await expect(ddg.text('Off')).toBeVisible();
  await ddg.text('Automatically Delete Data').tap();
  await ddg.id('AutoclearEnabledToggle').tap();
  await ddg.text('App Exit, Inactive for 5 Minutes').tap();
  await ddg.button('Data Clearing').tap();
  await ddg.leaveSettings();

  // Add a cookie
  await ddg.visit(LOCAL_STORAGE);
  await expect(ddg.text('Storage Counter: undefined')).toBeVisible();
  await expect(ddg.text(/^Cookie Counter:/)).toBeVisible();
  await expect(ddg.text('Cookie Counter: 1')).toBeHidden();
  await expect(ddg.text('Storage Counter: 1')).toBeHidden();
  await ddg.text('Manual Increment').tap();
  await expect(ddg.text('Cookie Counter: 1')).toBeVisible();
  await expect(ddg.text('Storage Counter: 1')).toBeVisible();

  // Load a new tab
  await ddg.openNewTab();
  await ddg.visit('https://example.com');
  await expect(ddg.text(/Example Domain/)).toBeVisible();

  // `autoclear-ui-test` shortens the five minutes to five seconds of real time (AutoClear.swift).
  await ddg.leaveAndReturn({ awayFor: 6_000 });

  await expect(ddg.button('Tab Switcher')).toBeVisible();
  await expect(ddg.text('https://example.com/')).toBeHidden();
  await expect(ddg.text('Search or enter address')).toBeVisible();
  await ddg.openTabSwitcher();
  await expect(ddg.text('Example Domain')).toBeHidden();
  await expect(ddg.text('1 Private Tab')).toBeVisible();
  await ddg.button('Done').tap();
  await ddg.visit(LOCAL_STORAGE);
  await expect(ddg.text('Storage Counter: undefined')).toBeVisible();
  await expect(ddg.text(/^Cookie Counter:/)).toBeVisible();
});
