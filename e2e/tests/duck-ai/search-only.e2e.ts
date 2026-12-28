// Ported from .maestro/unified_toggle_input/test_search_only_website_active_ai_shortcut_prompt.yaml
import { expect } from 'e2e';
import { type DuckDuckGo, test } from '../support/ddg.ts';
import { askAboutPage, dismissModals, enterChatTab, flags, ID, setInput } from '../support/duck-ai.ts';
import { PRIVACY_TAB, PRIVACY_TEST_PAGES } from '../support/pages.ts';

async function expectNoModes(ddg: DuckDuckGo): Promise<void> {
  await expect(ddg.id(ID.aiChat)).toBeVisible();
  await expect(ddg.id(ID.searchMode)).toBeHidden();
  await expect(ddg.id(ID.duckAiMode)).toBeHidden();
}

async function openChat(ddg: DuckDuckGo): Promise<void> {
  await ddg.id(ID.aiChat).tap();
  await dismissModals(ddg);
  await expect(ddg.text('Recent chats')).toBeVisible();
  await expect(ddg.id(ID.sheet)).toBeHidden();
}

test('search_only_website_active_ai_shortcut_prompt', async ({ ddg, screen }) => {
  const backToPage = async () => {
    await ddg.openTabSwitcher();
    if (!(await ddg.text(PRIVACY_TAB).isVisible())) {
      await screen.swipe({ from: { x: '50%', y: '40%' }, to: { x: '50%', y: '80%' } });
    }
    await ddg.tapAway(ddg.text(PRIVACY_TAB));
    await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
    await ddg.addressBar.tap();
    await expect(ddg.addressBar).toBeFocused();
  };

  await ddg.setup(flags('browsingMenuSheetEnabledByDefault', 'aiChatTabHandoffImprovements', 'contextualDuckAIMode'));
  await setInput(ddg, 'SearchOnly');

  // From an empty tab
  await ddg.addressBar.tap();
  await expectNoModes(ddg);
  await enterChatTab(ddg);
  await expect(ddg.text('Recent chats')).toBeVisible();
  await expect(ddg.id(ID.modelChip)).toBeVisible();

  // From a page: about the page, then a new chat
  await ddg.openNewTab();
  await ddg.open(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await askAboutPage(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.id(ID.sheet)).toBeHidden();
  await ddg.id(ID.aiChat).tap();
  await expect(ddg.id(ID.modelChip)).toBeHidden();
  await ddg.addressBar.tap();
  await expectNoModes(ddg);
  await openChat(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.text(/privacy-test-pages/)).toBeHidden();

  // The typed address becomes the prompt
  await backToPage();
  await ddg.addressBar.fill('https://example.com');
  await expect.poll(() => ddg.address()).toBe('https://example.com');
  await openChat(ddg);
  await expect(ddg.text(/example\.com/)).toBeVisible();

  // An empty address bar
  await backToPage();
  await ddg.addressBar.clear();
  await openChat(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();

  // The typed question becomes the prompt
  await backToPage();
  await ddg.addressBar.fill('What is a duck?');
  await expect.poll(() => ddg.address()).toBe('What is a duck?');
  await openChat(ddg);
  await expect(ddg.text('What is a duck?')).toBeVisible();
});
