// Ported from .maestro/release_tests/ai-chat.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TAB, PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('Duck.ai opens from every entry point until it is turned off', async ({ ddg, screen }) => {
  const chatButton = ddg.id('Browser.OmniBar.Button.AIChat');
  // iOS 26 drops the id Maestro uses (TabSwitcher.Button.DuckChat) from the tab switcher's toolbar.
  const tabSwitcherChat = screen.getByRole('toolbar').getByRole('button', 'Duck.ai');
  const plan = ddg.text('Free Plan');
  await ddg.setup({ 'ff.browsingMenuSheetEnabledByDefault': 'true', 'ff.aiChatTabHandoffImprovements': 'true' });

  // New tab page
  await chatButton.tap();
  const newChat = ddg.text('New Chat');
  const agree = ddg.text('Agree and Continue');
  await expect(newChat.or(agree).or(plan).first()).toBeVisible();
  if (await newChat.isVisible()) await newChat.tap();
  await expect(agree.or(plan).first()).toBeVisible();
  if (await agree.isVisible()) await agree.tap();
  await expect(plan).toBeVisible();
  await expect(ddg.text('Upgrade')).toBeVisible();
  await expect(ddg.text('Close tab')).toBeHidden();
  await expect(ddg.text('Recent chats')).toBeVisible();
  await expect(ddg.text('New')).toBeVisible();
  await expect(ddg.id('AIChat.Toolbar.Button.ModelChip')).toBeVisible();

  // Browsing menu on a page
  await ddg.openNewTab();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.openMenu();
  await ddg.text('Duck.ai').tap();
  await expect(plan).toBeVisible();

  // Tab switcher
  await ddg.openTabSwitcher();
  await ddg.text(PRIVACY_TAB).tap();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.openTabSwitcher();
  await tabSwitcherChat.tap();
  await ddg.text('New Chat').tap();
  await expect(plan).toBeVisible();
  await ddg.openTabSwitcher();
  await ddg.text(PRIVACY_TAB).tap();

  // Turn Duck.ai off
  await ddg.openSettings('AI Features');
  await screen.getByTestId('Settings.AIFeatures.EnableToggle', { visible: true }).last().tap();
  await ddg.leaveSettings();
  await expect(chatButton).toBeHidden();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.openMenu();
  await expect(ddg.text('Settings')).toBeVisible();
  await expect(ddg.text('Duck.ai')).toBeHidden();
  await ddg.text('Settings').tap();
  await ddg.closeSettings();
  await ddg.openTabSwitcher();
  await expect(ddg.button('New Tab')).toBeVisible();
  await expect(tabSwitcherChat).toBeHidden();
});
