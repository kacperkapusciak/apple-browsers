// Ported from .maestro/onboarding_tests/01 and 02. The flows are out of date: they expect a "Let’s Do It!"
// button and three app variants (mh, mk, mo) that no longer exist, so the steps follow today's screens, as
// iOS/AtbUITests/TimeBoundContextualOnboardingUITests.swift does. 01 and 02 differ only in the variant that
// showed the Dock step, which everyone now gets. 03, the Dock step at the end of the journey, has no
// equivalent left.
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';

test('onboards, with the Dock step in the introduction', async ({ ddg }) => {
  await ddg.install({
    isOnboardingCompleted: 'false',
    currentAppVariant: 'mh',
    'ff.slideToDelete': 'false',
    'ff.onboardingDuckAIFlow': 'false',
  });

  // shared/onboarding.yaml
  await ddg.tapUntil(ddg.button('Let’s get started!'), ddg.text('Set things up your way'));
  await ddg.text(/^Search and/).tap();
  await ddg.button('Next').tap();
  await expect(ddg.text(/Protections activated/)).toBeVisible();
  await ddg.button('Skip').tap();
  await expect(ddg.text('Want easy access to private AI chat in the address bar?')).toBeVisible();
  await ddg.text('Search only').tap();
  await ddg.button('Next').tap();
  await expect(ddg.text('Where should I put your address bar?')).toBeVisible();
  await ddg.button('Next').tap();
  await expect(ddg.text('Add me to your Dock!')).toBeVisible();
  await expect(ddg.button('Show Me How')).toBeVisible();
  await ddg.button('Skip').tap();
  await expect(ddg.text('Which color looks best on me?')).toBeVisible();
  await ddg.button('Next').tap();

  await expect(ddg.text('Now, try a private search!')).toBeVisible();
  await ddg.text('Surprise me!').tap();
  await expect(ddg.text('That’s DuckDuckGo Search!')).toBeVisible();
  await expect(ddg.text('Private. Fast. Fewer ads.')).toBeVisible();
  await ddg.button('Got it!').tap();
  await expect(ddg.text('Next, try visiting a site!')).toBeVisible();
  await ddg.text('Surprise me!').tap();
  await expect(ddg.button('Got it!')).toBeVisible();
  await ddg.button('Privacy Icon').tap();
  await expect(ddg.text('View Tracker Companies')).toBeVisible();
  await ddg.button('Done').tap();
  await ddg.button('Got it!').tap();
  await expect(ddg.text(/Instantly clear your browsing activity with the Fire Button\./)).toBeVisible();
  await ddg.burn();
  await expect(ddg.text('You’ve got this!')).toBeVisible();
  await ddg.tapAway(ddg.button('High five!'));
});
