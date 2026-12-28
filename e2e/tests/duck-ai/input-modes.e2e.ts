// Ported from .maestro/unified_toggle_input/{test_unified_*,test_uti_multiline_*,test_uti_single_line_*}.yaml,
// one test per flow
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { dismissModals, editIn, flags, ID, LONG_URL, openChatTab, setInput } from '../support/duck-ai.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

const MENU = flags('browsingMenuSheetEnabledByDefault');

test('unified_input_search', async ({ ddg }) => {
  await ddg.setup(MENU);
  await setInput(ddg, 'SearchAndDuckAI');
  await editIn(ddg, 'searchMode');
  await expect(ddg.id(ID.modelChip)).toBeHidden();
  await ddg.addressBar.fill(PRIVACY_TEST_PAGES);
  await ddg.submit();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await expect(ddg.id(ID.duckAiMode)).toBeHidden();
  await expect(ddg.id(ID.aiChat)).toBeVisible();
});

test('unified_input_send_prompt', async ({ ddg }) => {
  await ddg.setup(MENU);
  await setInput(ddg, 'SearchAndDuckAI');
  await editIn(ddg, 'duckAiMode');
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await ddg.addressBar.fill('What is a duck?');
  await expect(ddg.text('What is a duck?')).toBeVisible();
  await ddg.tapAway(ddg.id(ID.submit));
  await dismissModals(ddg);
  // The flow looks for a "Close tab" button, which this version no longer has.
  await expect(ddg.id(ID.duckAiMode)).toBeHidden();
  await expect(ddg.text('What is a duck?')).toBeVisible();
});

test('unified_input_toolbar_buttons', async ({ ddg }) => {
  await ddg.setup({
    launchProfile: '{"duckAI":{"enabled":true,"searchInput":true}}',
    ...flags('unifiedToggleInputSimplifiedPromptBox'),
  });
  await editIn(ddg, 'duckAiMode');
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.id(ID.reasoning)).toBeVisible();
  await expect(ddg.text(/^Add$/)).toBeVisible();
  await expect(ddg.text(/^Tools$/)).toBeHidden();
});

test('unified_toggle_input', async ({ ddg }) => {
  const prompt = 'What is a tokamak?';
  await ddg.setup(MENU);
  await setInput(ddg, 'SearchAndDuckAI');
  await editIn(ddg, 'duckAiMode');
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await ddg.id(ID.searchMode).tap();
  await expect(ddg.id(ID.modelChip)).toBeHidden();
  await ddg.addressBar.fill(prompt);
  await expect.poll(() => ddg.address()).toBe(prompt);
  await ddg.id(ID.duckAiMode).tap();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect.poll(() => ddg.address()).toBe(prompt);
});

test('uti_multiline_contextual', async ({ ddg }) => {
  await ddg.setup(MENU);
  await ddg.open(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.openMenu();
  await ddg.text('Duck.ai').tap();
  await dismissModals(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.id(ID.searchMode)).toBeHidden();
  await expect(ddg.id(ID.duckAiMode)).toBeHidden();
  await ddg.addressBar.tap();
  await ddg.addressBar.fill(LONG_URL);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
});

test('uti_multiline_duck_ai_mode', async ({ ddg }) => {
  await ddg.setup(MENU);
  await setInput(ddg, 'SearchAndDuckAI');
  await editIn(ddg, 'duckAiMode');
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await ddg.addressBar.fill(LONG_URL);
  await expect(ddg.addressBar).toBeVisible();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
});

test('uti_multiline_duck_ai_tab', async ({ ddg }) => {
  await openChatTab(ddg);
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await ddg.addressBar.tap();
  await ddg.addressBar.fill(LONG_URL);
  await expect(ddg.id(ID.searchMode)).toBeHidden();
  await expect(ddg.id(ID.duckAiMode)).toBeHidden();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
});

test('uti_single_line_no_toggle', async ({ ddg }) => {
  await ddg.setup(MENU);
  await setInput(ddg, 'SearchOnly');
  await ddg.addressBar.tap();
  await expect(ddg.addressBar).toBeFocused();
  await expect(ddg.id(ID.searchMode)).toBeHidden();
  await expect(ddg.id(ID.duckAiMode)).toBeHidden();
  await ddg.addressBar.fill(LONG_URL);
  await expect(ddg.addressBar).toBeVisible();
  await expect(ddg.id(ID.modelChip)).toBeHidden();
});

test('uti_single_line_search_mode', async ({ ddg }) => {
  await ddg.setup(MENU);
  await setInput(ddg, 'SearchAndDuckAI');
  await editIn(ddg, 'searchMode');
  await ddg.addressBar.fill(LONG_URL);
  await expect(ddg.id(ID.modelChip)).toBeHidden();
  await expect(ddg.addressBar).toBeVisible();
});
