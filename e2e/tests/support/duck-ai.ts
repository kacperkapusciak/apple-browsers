import { expect } from 'e2e';
import type { DuckDuckGo } from './ddg.ts';
import { PRIVACY_TEST_PAGES } from './pages.ts';

export const LONG_URL = 'https://en.wikipedia.org/wiki/Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch';
export const SPOOFING_INDEX = `${PRIVACY_TEST_PAGES}/security/address-bar-spoofing/index.html`;

export const ID = {
  aiChat: 'Browser.OmniBar.Button.AIChat',
  modelChip: 'AIChat.Toolbar.Button.ModelChip',
  reasoning: 'AIChat.Toolbar.Button.Reasoning',
  submit: 'AIChat.Toolbar.Button.Submit',
  searchMode: 'AddressBar.Button.Search',
  duckAiMode: 'AddressBar.Button.DuckAI',
  sheet: 'AIChat.ContextualSheet',
  closeSheet: 'AIChat.ContextualSheet.CloseButton',
  attached: 'AIChat.ContextChip.AttachedTitle',
  placeholder: 'AIChat.ContextChip.Placeholder',
  removeContext: 'AIChat.ContextChip.RemoveButton',
} as const;

/** The launch arguments of the folder's flows, which leave out setup.yaml's `ff.slideToDelete`. */
export function flags(...names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => (name.startsWith('!') ? [`ff.${name.slice(1)}`, 'false'] : [`ff.${name}`, 'true'])));
}

/** dismiss_chat_open_modals.yaml, and the "Agree" some flows look for after it. */
export async function dismissModals(ddg: DuckDuckGo): Promise<void> {
  await ddg.tapIfShown(ddg.button(/^(Agree and Continue|Agree)$/));
  for (let i = 0; i < 2; i += 1) {
    if (await ddg.text('×').isVisible()) await ddg.text('×').tap();
  }
}

/** open_chat_tab.yaml */
export async function openChatTab(ddg: DuckDuckGo): Promise<void> {
  await ddg.setup(flags('browsingMenuSheetEnabledByDefault', 'aiChatTabHandoffImprovements', 'unifiedToggleInputSimplifiedPromptBox'));
  await enterChatTab(ddg);
  await expect(ddg.text('Recent chats')).toBeVisible();
}

export async function enterChatTab(ddg: DuckDuckGo): Promise<void> {
  await ddg.id(ID.aiChat).tap();
  await ddg.tapIfShown(ddg.text('New Chat'));
  await dismissModals(ddg);
}

/** open_contextual_duckai_from_address_bar.yaml */
export async function askAboutPage(ddg: DuckDuckGo): Promise<void> {
  await ddg.id(ID.aiChat).tap();
  await expect(ddg.text('New Chat')).toBeVisible();
  await ddg.text('Ask About Page').tap();
  await expect(ddg.text('New Chat')).toBeHidden();
}

/** set_search_and_duckai.yaml and set_search_only.yaml */
export async function setInput(ddg: DuckDuckGo, mode: 'SearchAndDuckAI' | 'SearchOnly'): Promise<void> {
  await ddg.openSettings('AI Features');
  await ddg.id(`Settings.AIFeatures.Picker.${mode}`).tap();
  await ddg.leaveSettings();
}

/** `tapOn: searchEntry`, then a tap on the input's Search or Duck.ai mode. */
export async function editIn(ddg: DuckDuckGo, mode: 'searchMode' | 'duckAiMode'): Promise<void> {
  await ddg.addressBar.tap();
  await expect(ddg.id(ID.duckAiMode)).toBeVisible();
  await ddg.id(ID[mode]).tap();
}

export async function sendPrompt(ddg: DuckDuckGo, prompt: string): Promise<void> {
  await ddg.addressBar.tap();
  await ddg.addressBar.fill(prompt);
  await ddg.id(ID.submit).tap();
}

export async function closeSheet(ddg: DuckDuckGo): Promise<void> {
  await ddg.id(ID.closeSheet).tap();
  await expect(ddg.id(ID.sheet)).toBeHidden();
}

/** open_debug_menu.yaml */
export async function openDebugMenu(ddg: DuckDuckGo): Promise<void> {
  await ddg.openSettings();
  await ddg.scrollTo(ddg.text('All debug options'));
  await ddg.tapUntil(ddg.text('All debug options'), ddg.id('Settings.Debug.InternalUser.identifier'));
}

/** seed_duckai_usage_warning.yaml */
export async function seedUsageWarning(ddg: DuckDuckGo, preset: string): Promise<void> {
  await openDebugMenu(ddg);
  await ddg.scrollTo(ddg.text('AI Chat'));
  await ddg.text('AI Chat').tap();
  await ddg.text('Duck.ai Usage Warnings').tap();
  await expect(ddg.text('Daily limit reached')).toBeVisible();
  await ddg.scrollTo(ddg.text(preset));
  await ddg.text(preset).tap();
  await ddg.button('AI Chat').tap();
  await expect(ddg.text('Native Input Footer Messages')).toBeVisible();
  await ddg.button('Debug').tap();
  await ddg.leaveSettings();
}
