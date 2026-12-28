// Ported from .maestro/unified_toggle_input/test_contextual_*.yaml, one test per flow
import { expect } from 'e2e';
import { type DuckDuckGo, test } from '../support/ddg.ts';
import { askAboutPage, closeSheet, dismissModals, flags, ID, sendPrompt, SPOOFING_INDEX } from '../support/duck-ai.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

async function openPage(ddg: DuckDuckGo, url: string, title: RegExp): Promise<void> {
  await ddg.open(url);
  await expect(ddg.text(title)).toBeVisible();
}

const openHome = (ddg: DuckDuckGo) => openPage(ddg, PRIVACY_TEST_PAGES, /Privacy Test Pages/);
const openSpoofing = (ddg: DuckDuckGo) => openPage(ddg, SPOOFING_INDEX, /Address Bar Spoofing/);

/** The address bar's Duck.ai button closes the input it opened. */
async function leaveInput(ddg: DuckDuckGo): Promise<void> {
  await ddg.id(ID.aiChat).tap();
  await expect(ddg.id(ID.modelChip)).toBeHidden();
}

async function submitFirstPrompt(ddg: DuckDuckGo, prompt: string): Promise<void> {
  await sendPrompt(ddg, prompt);
  await dismissModals(ddg);
  await expect(ddg.id(ID.sheet)).toBeVisible();
}

/** Opens the sheet again, then expand_contextual_uti.yaml. */
async function reopenSheet(ddg: DuckDuckGo): Promise<void> {
  await ddg.id(ID.aiChat).tap();
  await expect(ddg.id(ID.sheet)).toBeVisible();
  await ddg.addressBar.tap();
}

async function attachPage(ddg: DuckDuckGo): Promise<void> {
  await ddg.text(/^Add$/).tap();
  await ddg.text('Ask About Page').tap();
  await expect(ddg.id(ID.attached)).toBeVisible();
}

async function removePage(ddg: DuckDuckGo): Promise<void> {
  await ddg.id(ID.removeContext).tap();
  await expect(ddg.id(ID.attached)).toBeHidden();
}

test('contextual_immediate_uti_manual_context_clears_after_navigation', async ({ ddg }) => {
  await ddg.setup(flags('contextualDuckAIMode', 'aiChatContextualUnifiedToggleInput', '!aiChatAutoAttachContextByDefault', 'unifiedToggleInputSimplifiedPromptBox'));
  await openHome(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.sheet)).toBeHidden();
  await expect(ddg.id(ID.attached)).toBeVisible();
  await removePage(ddg);
  await expect(ddg.id(ID.placeholder)).toBeHidden();
  await attachPage(ddg);

  await leaveInput(ddg);
  await openSpoofing(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.attached)).toBeVisible();
  await expect(ddg.id(ID.placeholder)).toBeHidden();
});

test('contextual_immediate_uti_manual_context_clears_after_post_submit_navigation', async ({ ddg }) => {
  await ddg.setup(flags('contextualDuckAIMode', 'aiChatContextualUnifiedToggleInput', '!aiChatAutoAttachContextByDefault', 'unifiedToggleInputSimplifiedPromptBox'));
  await openHome(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.sheet)).toBeHidden();
  await expect(ddg.id(ID.attached)).toBeVisible();
  await submitFirstPrompt(ddg, 'First contextual UTI prompt');
  await closeSheet(ddg);

  await openSpoofing(ddg);
  await reopenSheet(ddg);
  await expect(ddg.text(/^Add$/)).toBeVisible();
  await expect(ddg.id(ID.attached)).toBeHidden();
  await expect(ddg.id(ID.placeholder)).toBeHidden();
  await ddg.text(/^Add$/).tap();
  await expect(ddg.text('Ask About Page')).toBeVisible();
});

test('contextual_immediate_uti_pre_submit_context', async ({ ddg }) => {
  await ddg.setup(flags('contextualDuckAIMode', 'aiChatContextualUnifiedToggleInput', 'aiChatAutoAttachContextByDefault'));
  await openHome(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.sheet)).toBeHidden();
  await expect(ddg.id('summarize-page')).toBeVisible();
  await expect(ddg.id(ID.attached)).toBeVisible();
  await removePage(ddg);
  await expect(ddg.id(ID.placeholder)).toBeHidden();

  await leaveInput(ddg);
  await openSpoofing(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.attached)).toBeVisible();
  await submitFirstPrompt(ddg, 'First contextual UTI prompt');
  await closeSheet(ddg);

  await reopenSheet(ddg);
  await expect(ddg.id(ID.attached)).toBeHidden();
  await expect(ddg.id(ID.placeholder)).toBeHidden();
  await closeSheet(ddg);

  await openPage(ddg, 'https://example.com', /Example Domain/);
  await reopenSheet(ddg);
  await expect(ddg.id(ID.attached)).toBeVisible();
});

test('contextual_immediate_uti_pre_submit_toolbar', async ({ ddg }) => {
  await ddg.setup(flags('contextualDuckAIMode', 'aiChatContextualUnifiedToggleInput', '!aiChatAutoAttachContextByDefault', 'unifiedToggleInputSimplifiedPromptBox'));
  await openHome(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.sheet)).toBeHidden();
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.text(/^Add$/)).toBeVisible();
  await expect(ddg.id(ID.placeholder)).toBeHidden();
  await expect(ddg.id(ID.attached)).toBeVisible();
  await removePage(ddg);

  await ddg.text(/^Add$/).tap();
  await expect(ddg.text('Add Images')).toBeVisible();
  await expect(ddg.text('Add Files')).toBeVisible();
  await ddg.text('Ask About Page').tap();
  await expect(ddg.id(ID.attached)).toBeVisible();
  await expect(ddg.id(ID.placeholder)).toBeHidden();
});

test('contextual_web_uti_auto_attach_regression', async ({ ddg }) => {
  await ddg.setup(flags('contextualDuckAIMode', '!aiChatContextualUnifiedToggleInput', 'aiChatAutoAttachContextByDefault'));
  await openHome(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.sheet)).toBeHidden();
  await expect(ddg.id(ID.submit)).toBeVisible();
  await submitFirstPrompt(ddg, 'First contextual prompt');
  await expect(ddg.text('First contextual prompt')).toBeVisible({ timeout: 60_000 });
  await closeSheet(ddg);

  await openSpoofing(ddg);
  await reopenSheet(ddg);
  await expect(ddg.id(ID.attached)).toBeVisible();
  await expect(ddg.text('Attach Page Content')).toBeHidden();
});

test('contextual_web_uti_manual_attach_regression', async ({ ddg }) => {
  await ddg.setup(flags('contextualDuckAIMode', '!aiChatContextualUnifiedToggleInput', '!aiChatAutoAttachContextByDefault', 'unifiedToggleInputSimplifiedPromptBox'));
  await openHome(ddg);
  await askAboutPage(ddg);
  await expect(ddg.id(ID.sheet)).toBeHidden();
  await expect(ddg.id(ID.placeholder)).toBeHidden();
  await submitFirstPrompt(ddg, 'First contextual prompt');
  await ddg.addressBar.tap();
  await expect(ddg.text(/^Add$/)).toBeVisible({ timeout: 60_000 });
  await expect(ddg.id(ID.placeholder)).toBeHidden();
  await closeSheet(ddg);

  await openSpoofing(ddg);
  await reopenSheet(ddg);
  await expect(ddg.text(/^Add$/)).toBeVisible();
  await expect(ddg.id(ID.attached)).toBeHidden();
  await attachPage(ddg);
  await closeSheet(ddg);

  await openPage(ddg, `${PRIVACY_TEST_PAGES}/features/geolocation.html`, /Geolocation/i);
  await reopenSheet(ddg);
  await expect(ddg.id(ID.attached)).toBeHidden();
  await expect(ddg.id(ID.placeholder)).toBeHidden();
  await ddg.text(/^Add$/).tap();
  await expect(ddg.text('Ask About Page')).toBeVisible();
});
