// Ported from .maestro/unified_toggle_input/{test_ai_chat_tab_header,test_chat_tab_*,test_enter_chat_from_web}.yaml,
// one test per flow
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { dismissModals, enterChatTab, flags, ID, openChatTab, sendPrompt } from '../support/duck-ai.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('ai_chat_tab_header', async ({ ddg }) => {
  await openChatTab(ddg);
  await expect(ddg.text('Free Plan')).toBeVisible();
  await expect(ddg.text('Upgrade')).toBeVisible();
  await expect(ddg.text('Close tab')).toBeHidden();
  await expect(ddg.text('New')).toBeVisible();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.id(ID.duckAiMode)).toBeHidden();
  // The button has no id on iOS 26 and later.
  await ddg.tapUntil(ddg.button('Tab Switcher'), ddg.id('TabSwitcher.Button.DuckChat').or(ddg.button('Duck.ai')).first());
});

test('chat_tab_chevron_button', async ({ ddg }) => {
  const chevron = ddg.id('AIChat.Header.Button.Chevron');
  await ddg.setup({
    isInternalUser: 'true',
    ...flags('browsingMenuSheetEnabledByDefault', 'aiChatTabHandoffImprovements', 'aiChatTabHomeButton'),
  });
  await enterChatTab(ddg);
  await expect(ddg.text('Recent chats')).toBeVisible();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(chevron).toBeVisible();
  await expect(ddg.text('Close tab')).toBeHidden();
  await chevron.tap();
  await expect(ddg.text('Recent chats')).toBeHidden();
  await expect(ddg.id(ID.modelChip)).toBeHidden();
  await expect(chevron).toBeHidden();
});

test('chat_tab_model_picker', async ({ ddg }) => {
  await openChatTab(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
});

test('chat_tab_new_button', async ({ ddg }) => {
  await openChatTab(ddg);
  await expect(ddg.text('Close tab')).toBeHidden();
  await expect(ddg.text('New')).toBeVisible();
});

test('chat_tab_new_chat', async ({ ddg }) => {
  await openChatTab(ddg);
  await ddg.text('Recent chats').tap();
  await expect(ddg.text('Chats')).toBeVisible();
  await expect(ddg.text('No recent chats')).toBeVisible();
  await ddg.text('New Chat').tap();
  await expect(ddg.text('Recent chats')).toBeVisible();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
});

test('chat_tab_send_prompt', async ({ ddg }) => {
  await openChatTab(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await sendPrompt(ddg, 'What is a duck?');
  await dismissModals(ddg);
  await expect(ddg.text('What is a duck?')).toBeVisible();
});

test('chat_tab_stop_generating', async ({ ddg }) => {
  const prompt = 'Explain the life cycle of a duck in detail.';
  const stop = ddg.text('Stop generating');
  await openChatTab(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await sendPrompt(ddg, prompt);
  const agree = ddg.button('Agree');
  await agree.or(stop).first().waitFor();
  if (await agree.isVisible()) await agree.tap();
  await stop.tap();
  await expect(stop).toBeHidden();
  await expect(ddg.text(prompt)).toBeVisible();
});

test('chat_tab_toolbar_buttons', async ({ ddg }) => {
  await openChatTab(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.id(ID.reasoning)).toBeVisible();
  await expect(ddg.text(/^Add$/)).toBeVisible();
  await expect(ddg.text(/^Tools$/)).toBeHidden();
});

test('enter_chat_from_web', async ({ ddg }) => {
  await ddg.setup(flags('browsingMenuSheetEnabledByDefault', 'aiChatTabHandoffImprovements'));
  await ddg.open(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.openMenu();
  await ddg.text('Duck.ai').tap();
  await dismissModals(ddg);
  await expect(ddg.text('Close tab')).toBeHidden();
  await expect(ddg.text('Recent chats')).toBeVisible();
  await expect(ddg.text('Free Plan')).toBeVisible();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
});
