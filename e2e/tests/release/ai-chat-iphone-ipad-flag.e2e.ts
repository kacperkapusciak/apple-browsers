// Ported from .maestro/release_tests/ai-chat-iphone-ipad-flag.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';

test('the iPad-only Duck.ai toggle does not affect iPhone', async ({ ddg, screen }) => {
  const chatButton = ddg.id('Browser.OmniBar.Button.AIChat');
  const iPadSearch = ddg.id('Browser.OmniBar.Button.ModeToggle.Search');
  const iPadChat = ddg.id('Browser.OmniBar.Button.ModeToggle.AIChat');
  const searchOnly = ddg.id('Settings.AIFeatures.Picker.SearchOnly');
  const searchAndChat = ddg.id('Settings.AIFeatures.Picker.SearchAndDuckAI');
  await ddg.setup({ 'ff.iPadAIToggle': 'true' });
  await expect(ddg.addressBar).toBeVisible();
  await expect(chatButton).toBeVisible();
  await expect(iPadSearch).toBeHidden();
  await expect(iPadChat).toBeHidden();

  // The iPhone settings are still there
  await ddg.openSettings('AI Features');
  await expect(ddg.text('Duck.ai')).toBeVisible();
  await expect(searchOnly).toBeVisible();
  await expect(searchAndChat).toBeVisible();
  await screen.scrollUntilVisible(ddg.text('Manage Duck.ai Shortcuts'));
  await ddg.text('Manage Duck.ai Shortcuts').tap();
  await expect(ddg.text('Address Bar')).toBeVisible();
  await ddg.button('AI Features').tap();

  // Search & Duck.ai
  await searchAndChat.tap();
  await ddg.leaveSettings();
  await ddg.addressBar.tap();
  await expect(ddg.id('AddressBar.Button.DuckAI')).toBeVisible();
  await expect(iPadSearch).toBeHidden();
  await expect(iPadChat).toBeHidden();
  await ddg.id('UnifiedToggleInput.Button.Dismiss').tap();

  // Search Only
  await ddg.openSettings('AI Features');
  await searchOnly.tap();
  await ddg.leaveSettings();
  await expect(chatButton).toBeVisible();
  await expect(iPadSearch).toBeHidden();
  await expect(iPadChat).toBeHidden();
});
