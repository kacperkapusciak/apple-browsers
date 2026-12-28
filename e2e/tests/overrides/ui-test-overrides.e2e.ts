// Ported from .maestro/ui_test_overrides/ui_test_overrides.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { openDebugMenu } from '../support/duck-ai.ts';

test('launch arguments override feature flags and experiments', async ({ ddg }) => {
  await ddg.setup({ 'ff.uiTestFeatureFlag': 'true', 'experiment.uiTestExperiment': 'treatment' });
  await openDebugMenu(ddg);
  await ddg.scrollTo(ddg.text('UI Test Overrides'));
  await ddg.text('UI Test Overrides').tap();
  await expect(ddg.id('ui-test-override-ff-value')).toHaveText('ENABLED');
  await expect(ddg.id('ui-test-override-experiment-value')).toHaveText('treatment');
});
