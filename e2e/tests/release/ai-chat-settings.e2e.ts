// Ported from .maestro/release_tests/ai-chat-settings.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';

test('Duck.ai Settings follows the Duck.ai toggle and opens duck.ai', async ({ ddg, screen }) => {
  const row = ddg.id('Settings.AIFeatures.DuckAISettings');
  // The row and the switch in it share the id; only a tap on the switch flips it.
  const toggle = screen.getByTestId('Settings.AIFeatures.EnableToggle', { visible: true }).last();
  await ddg.setup();
  await ddg.openSettings('AI Features');
  await screen.scrollUntilVisible(row);
  await expect(ddg.text('Duck.ai Settings')).toBeVisible();

  // Turning Duck.ai off hides the row
  await ddg.id('Settings.AIFeatures.List').swipe({ direction: 'up', momentum: 'fast' });
  await toggle.tap();
  await expect(row).toBeHidden();
  await expect(ddg.text('Duck.ai Settings')).toBeHidden();

  // Turning it on brings the row back
  await toggle.tap();
  await screen.scrollUntilVisible(row);
  await expect(row).toBeVisible();

  await row.tap();

  await expect(ddg.text('AI Features')).toBeHidden();
  await expect(ddg.text(/duck\.ai/i)).toBeVisible();
});
