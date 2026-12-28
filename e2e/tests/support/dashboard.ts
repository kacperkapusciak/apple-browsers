import { expect } from 'e2e';
import type { DuckDuckGo } from './ddg.ts';

const BLOCKED =
  "The following third-party domains’ requests were blocked from loading because they were identified as tracking requests. If a company's requests are loaded, it can allow them to profile you.";
const LOADED =
  "The following third-party domains’ requests were loaded. If a company's requests are loaded, it can allow them to profile you, though our other web tracking protections still apply.";
const NONE_LOADED = 'We did not identify any requests from third-party domains.';
const AD_CLICKED =
  'The following domain’s requests were loaded because a publisher-company.site ad on DuckDuckGo was recently clicked. These requests help evaluate ad effectiveness. All ads on DuckDuckGo are non-profiling.';

/**
 * Opens the privacy dashboard and checks which of the ad company's requests loaded.
 * `conversion` is what happened to convert.ad-company.site: loaded after an ad click the app
 * recognised, blocked otherwise.
 */
export async function expectDashboard(ddg: DuckDuckGo, conversion: 'loaded' | 'blocked'): Promise<void> {
  await ddg.loaded();
  await ddg.tapUntil(ddg.button('Privacy Icon'), ddg.text('View Tracker Companies'));
  await ddg.tapUntil(ddg.text('View Tracker Companies'), ddg.text(BLOCKED));
  await expect(ddg.text('About our Web Tracking Protections')).toBeVisible();
  await expect(ddg.text(/Ad Company$/)).toBeVisible();
  await expect(ddg.text('ad-company.site')).toBeVisible();
  if (conversion === 'blocked') await expect(ddg.text('convert.ad-company.site')).toBeVisible();
  // The first page stays in the tree behind this one, so wait for this one to go.
  await ddg.tapAway(ddg.text('Back'));

  const outcome = ddg.text(conversion === 'blocked' ? NONE_LOADED : LOADED);
  await ddg.tapUntil(ddg.text('View Non-Tracker Companies'), outcome);
  await expect(ddg.text('About our Web Tracking Protections')).toBeVisible();
  if (conversion === 'blocked') return;
  await expect(ddg.text(AD_CLICKED)).toBeVisible();
  await expect(ddg.text('How our search ads impact our protections')).toBeVisible();
  await expect(ddg.text(/Ad Company$/)).toBeVisible();
  await expect(ddg.text('convert.ad-company.site')).toBeVisible();
}

/** From a list of companies back to the page. */
export async function closeDashboard(ddg: DuckDuckGo): Promise<void> {
  await ddg.tapAway(ddg.text('Back'));
  await ddg.button('Done').tap();
}

export async function openAd(ddg: DuckDuckGo, id: number, name: string): Promise<void> {
  await ddg.open(`https://www.search-company.site/#ad-id-${id}`);
  await ddg.tapUntil(ddg.text(name), ddg.text('Publisher site'));
  await ddg.loaded();
}
