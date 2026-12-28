// Ported from .maestro/browser_features/duckai_chrome_shortcut_*.yaml, .maestro/ipad_duckai and
// .maestro/release_tests/ai-chat-ipad.yaml, one test per flow
import { expect } from 'e2e';
import { type DuckDuckGo, test } from '../support/ddg.ts';
import { closeSheet, flags, ID } from '../support/duck-ai.ts';

const picker = (mode: string) => `Settings.AIFeatures.Picker.${mode}`;
const MODES = ['Browser.OmniBar.Button.ModeToggle.Search', 'Browser.OmniBar.Button.ModeToggle.AIChat'] as const;
const menuButton = (ddg: DuckDuckGo) => ddg.id('Browser.TabsBar.AIChatMenuButton');

/** duckai_chrome_shortcut_setup.yaml */
async function setup(ddg: DuckDuckGo): Promise<void> {
  await ddg.setup(flags('browsingMenuSheetEnabledByDefault', 'aiChatChromeMenuButtonIPad', 'contextualDuckAIMode', 'aiChatAddressBarRecentChats'));
  await expect(menuButton(ddg)).toBeVisible();
}

async function openExample(ddg: DuckDuckGo): Promise<void> {
  await ddg.open('https://example.com');
  await expect(ddg.text(/Example Domain/)).toBeVisible();
}

async function openShortcuts(ddg: DuckDuckGo): Promise<void> {
  await ddg.openSettings('AI Features');
  await ddg.scrollTo(ddg.text('Manage Duck.ai Shortcuts'));
  await ddg.text('Manage Duck.ai Shortcuts').tap();
}

test('duckai_chrome_shortcut_contextual_sheet_toggle', async ({ ddg }) => {
  await setup(ddg);
  await openExample(ddg);
  await menuButton(ddg).tap();
  await ddg.text('Ask About Page').tap();
  await expect(ddg.id(ID.sheet)).toBeVisible();
  await closeSheet(ddg);
  await menuButton(ddg).tap();
  await expect(ddg.text('Ask About Page')).toBeVisible();
});

test('duckai_chrome_shortcut_global_disable', async ({ ddg }) => {
  await setup(ddg);
  for (const shown of [false, true]) {
    await ddg.openSettings('AI Features');
    await ddg.id('Settings.AIFeatures.EnableToggle').tap();
    await ddg.leaveSettings();
    if (shown) await expect(menuButton(ddg)).toBeVisible();
    else await expect(menuButton(ddg)).toBeHidden();
  }
});

test('duckai_chrome_shortcut_menu_actions', async ({ ddg, screen }) => {
  await setup(ddg);
  await menuButton(ddg).tap();
  await expect(ddg.text('New Chat')).toBeVisible();
  await expect(ddg.text('Chats')).toBeVisible();
  await expect(ddg.text('Ask About Page')).toBeHidden();
  await screen.tapAt({ x: '50%', y: '90%' });
  await expect(ddg.text('New Chat')).toBeHidden();
  await openExample(ddg);
  await menuButton(ddg).tap();
  await expect(ddg.text('New Chat')).toBeVisible();
  await expect(ddg.text('Ask About Page')).toBeVisible();
  await expect(ddg.text('Chats')).toBeVisible();
});

test('duckai_chrome_shortcut_settings_toggle', async ({ ddg }) => {
  await setup(ddg);
  for (const shown of [false, true]) {
    await openShortcuts(ddg);
    await ddg.id('Settings.AIChat.TabBarToggle').tap();
    await ddg.button('AI Features').tap();
    await ddg.leaveSettings();
    if (shown) await expect(menuButton(ddg)).toBeVisible();
    else await expect(menuButton(ddg)).toBeHidden();
  }
});

test('duckai_chrome_shortcut_tap_opens_duckai', async ({ ddg }) => {
  await setup(ddg);
  await menuButton(ddg).tap();
  await ddg.text('New Chat').tap();
  await expect(ddg.text('Ask anything privately')).toBeVisible();
});

test('duckai_chrome_shortcut_visible_on_duckai_page', async ({ ddg }) => {
  await setup(ddg);
  await ddg.open('https://duck.ai');
  await expect(menuButton(ddg)).toBeVisible();
});

// The controls hang below a 60-point-high list, and the iOS driver leaves out whatever is outside
// its scroll view, so e2e cannot see them (e2e-inc/e2e#4440). Maestro can.
test('ipad_duckai_bar_controls', { fail: 'the iOS driver leaves the controls out of the tree' }, async ({ ddg }) => {
  const controls = ['ModelPicker', 'ReasoningPicker', 'ToolPicker', 'Attach'].map((name) => ddg.id(`AIChat.Omnibar.iPad.${name}`));
  await ddg.setup({ isInternalUser: 'true' });
  await ddg.openSettings('AI Features');
  await ddg.scrollTo(ddg.id(picker('SearchAndDuckAI')));
  await ddg.id(picker('SearchAndDuckAI')).tap();
  await ddg.leaveSettings();
  await ddg.addressBar.tap();
  for (const mode of MODES) await expect(ddg.id(mode)).toBeVisible();
  for (const control of controls) await expect(control).toBeHidden();
  await ddg.id(MODES[1]).tap();
  for (const control of controls) await expect(control).toBeVisible();
});

test('ai-chat-ipad', async ({ ddg }) => {
  await ddg.setup(flags('iPadAIToggle'));
  await ddg.openSettings('AI Features');
  await expect(ddg.text('Duck.ai')).toBeVisible();
  await ddg.scrollTo(ddg.id(picker('SearchAndDuckAI')));
  await expect(ddg.id(picker('SearchOnly'))).toBeVisible();
  await expect(ddg.id(picker('SearchAndDuckAI'))).toBeVisible();
  await ddg.scrollTo(ddg.text('Manage Duck.ai Shortcuts'));
  await ddg.text('Manage Duck.ai Shortcuts').tap();
  // "Address Bar" in the flow; this version calls the shortcut "Tab Bar".
  await expect(ddg.text('Tab Bar')).toBeVisible();
  await ddg.button('AI Features').tap();
  await ddg.scrollTo(ddg.id(picker('SearchAndDuckAI')));
  await ddg.id(picker('SearchAndDuckAI')).tap();
  await ddg.leaveSettings();
  await ddg.addressBar.tap();
  for (const mode of MODES) await expect(ddg.id(mode)).toBeVisible();

  await ddg.openSettings('AI Features');
  await ddg.scrollTo(ddg.id(picker('SearchOnly')));
  await ddg.id(picker('SearchOnly')).tap();
  await ddg.leaveSettings();
  for (const mode of MODES) await expect(ddg.id(mode)).toBeHidden();
});
