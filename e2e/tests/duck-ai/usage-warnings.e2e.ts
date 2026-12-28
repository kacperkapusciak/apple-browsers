// Ported from .maestro/unified_toggle_input/test_uti_duckai_warnings_*.yaml, one test per flow
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { editIn, flags, ID, seedUsageWarning, setInput } from '../support/duck-ai.ts';

const FLAGS = ['aiChatNativeStorage', '!duckAINativeTermsOfService', 'browsingMenuSheetEnabledByDefault'];
const footer = (name: string) => `AIChat.Footer.${name}`;

test('uti_duckai_warnings_approaching', async ({ ddg }) => {
  const card = ddg.id(footer('Card.usageWarning'));
  await ddg.setup({ isInternalUser: 'true', ...flags('utiDuckAIWarnings', ...FLAGS) });
  await setInput(ddg, 'SearchAndDuckAI');
  await seedUsageWarning(ddg, 'Approaching weekly limit (90%)');

  await editIn(ddg, 'duckAiMode');
  await expect(card).toBeVisible();
  await expect(ddg.id(footer('Label.Title'))).toHaveText('90% of weekly limit');
  await expect(ddg.id(footer('Label.Subtitle'))).toBeVisible();
  await expect(ddg.id(footer('Icon.UsageRing'))).toBeVisible();
  await expect(ddg.id(footer('Icon.Alert'))).toBeHidden();
  await expect(ddg.id(footer('Button.Dismiss'))).toBeVisible();

  await ddg.id(ID.searchMode).tap();
  await expect(card).toBeHidden();
  await ddg.id(ID.duckAiMode).tap();
  await expect(card).toBeVisible();
  await ddg.id(footer('Button.Dismiss')).tap();
  await expect(card).toBeHidden();

  await ddg.dismissEditing();
  await editIn(ddg, 'duckAiMode');
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(card).toBeHidden();
});

test('uti_duckai_warnings_disabled', async ({ ddg }) => {
  await ddg.setup({ isInternalUser: 'true', ...flags('!utiDuckAIWarnings', ...FLAGS) });
  await setInput(ddg, 'SearchAndDuckAI');
  await seedUsageWarning(ddg, 'Weekly limit reached');
  await editIn(ddg, 'duckAiMode');
  await expect(ddg.id(ID.modelChip)).toBeVisible();
  await expect(ddg.id(footer('Card.outOfUsage'))).toBeHidden();
});

test('uti_duckai_warnings_limit_reached', async ({ ddg }) => {
  const card = ddg.id(footer('Card.outOfUsage'));
  await ddg.setup({ isInternalUser: 'true', ...flags('utiDuckAIWarnings', ...FLAGS) });
  await setInput(ddg, 'SearchAndDuckAI');

  await seedUsageWarning(ddg, 'Weekly limit reached');
  await editIn(ddg, 'duckAiMode');
  await expect(card).toBeVisible();
  await expect(ddg.id(footer('Label.Title'))).toHaveText('Weekly usage limit reached');
  await expect(ddg.id(footer('Icon.Alert'))).toBeVisible();
  await expect(ddg.id(footer('Icon.UsageRing'))).toBeHidden();
  await expect(ddg.id(footer('Button.Dismiss'))).toBeHidden();
  await expect(ddg.id(footer('Button.Primary'))).toBeHidden();
  await ddg.dismissEditing();

  await seedUsageWarning(ddg, 'Daily limit reached');
  await editIn(ddg, 'duckAiMode');
  await expect(card).toBeVisible();
  await expect(ddg.id(footer('Label.Title'))).toHaveText('Daily limit reached');
  await expect(ddg.id(footer('Icon.Alert'))).toBeVisible();
  await expect(ddg.id(footer('Button.Dismiss'))).toBeHidden();
  await expect(ddg.id(footer('Button.Primary'))).toBeVisible();
});
