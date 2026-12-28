// Ported from .maestro/ad_click_detection_flow_tests, one test per flow
import { expectDashboard, openAd } from '../support/dashboard.ts';
import { test } from '../support/ddg.ts';

const FLOWS = [
  [1, 'yjs heuristic: no ad_domain, u3 included', 'SERP Ad (heuristic)', 'blocked'],
  [2, 'mjs heuristic: no ad_domain, dsl included', 'Shopping Tab Ad (heuristic)', 'blocked'],
  [3, 'yjs heuristic: no ad_domain, u3 missing', 'SERP Ad (heuristic)', 'blocked'],
  [4, 'mjs heuristic: no ad_domain, dsl missing', 'Shopping Tab Ad (heuristic)', 'blocked'],
  [5, 'yjs heuristic: empty ad_domain', 'SERP Ad (heuristic)', 'loaded'],
  [6, 'mjs heuristic: empty ad_domain', 'Shopping Tab Ad (heuristic)', 'loaded'],
  [7, 'yjs: ad_domain provided', 'SERP Ad (SERP-provided)', 'loaded'],
  [8, 'mjs: ad_domain provided', 'Shopping Tab Ad (SERP-provided)', 'loaded'],
  [9, 'yjs: incorrect ad_domain', 'SERP Ad (SERP-provided)', 'blocked'],
  [10, 'mjs: incorrect ad_domain', 'Shopping Tab Ad (SERP-provided)', 'blocked'],
  [11, 'yjs: ad_domain is not a domain', 'SERP Ad (heuristic)', 'loaded'],
  [12, 'mjs: ad_domain is not a domain', 'Shopping Tab Ad (heuristic)', 'loaded'],
  [13, 'yjs: ad_domain is a subdomain of the advertiser', 'SERP Ad (SERP-provided)', 'loaded'],
  [14, 'mjs: ad_domain is a subdomain of the advertiser', 'Shopping Tab Ad (SERP-provided)', 'loaded'],
] as const;

for (const [id, title, ad, conversion] of FLOWS) {
  test(`ad ${id}, ${title}: the conversion request is ${conversion}`, async ({ ddg }) => {
    await ddg.setup();
    await openAd(ddg, id, `[Ad ${id}] ${ad}`);
    await expectDashboard(ddg, conversion);
  });
}
