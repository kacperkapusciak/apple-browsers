// Ported from .maestro/privacy_tests/11 and 12, one test per flow
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { openDebugMenu } from '../support/duck-ai.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

const SCRIPTS = `${PRIVACY_TEST_PAGES}/content-scope-scripts/infra`;
const BOOKMARK = 'DuckDuckGo - Protection. Privacy. Peace of mind.';
// The flow's script, shortened: iOS reports only the first 512 characters of a field, so `fill` cannot confirm more.
const BOOKMARKLET =
  "javascript:(()=>{const v={'screen.availTop':0,'screen.availLeft':0,'screen.availWidth':screen.width,'screen.availHeight':screen.height,'screen.colorDepth':24,'screen.pixelDepth':24,'window.screenY':0,'window.screenLeft':0};const bad=results.results.find(t=>v[t.id]!==undefined&&v[t.id]!==t.value);const p=document.createElement('p');p.innerHTML=bad?'TEST FAILED: '+bad.id:'TEST PASSED';document.body.prepend(p)})();";

test('11 content scope experiments', async ({ ddg, screen }) => {
  await ddg.setup();
  await openDebugMenu(ddg);
  // Internal User: the first switch that is off.
  await screen.getByRole('switch', { checked: false, visible: true }).first().tap();
  await ddg.scrollTo(ddg.text('Configuration URLs'));
  await ddg.text('Configuration URLs').tap();
  await ddg.text('Privacy Config').tap();
  await ddg.alertField.fill(`${SCRIPTS}/config/conditional-matching-experiments.json`);
  await ddg.button('Override').tap();
  await ddg.button('Debug').tap();
  await ddg.leaveSettings();
  await ddg.visit(`${SCRIPTS}/pages/conditional-matching-experiments.html`);
  await expect(ddg.text('pass, application status')).toBeVisible();
});

test('12 fingerprinting protection', async ({ ddg }) => {
  await ddg.setup();
  await ddg.open('https://duckduckgo.com');
  await expect(ddg.text(/DuckDuckGo/)).toBeVisible();
  await ddg.openMenu();
  await ddg.text('Add Bookmark').tap();
  await ddg.openMenuItem('Bookmarks');
  await expect(ddg.text(BOOKMARK)).toBeVisible();
  await ddg.tapUntil(ddg.button('Edit'), ddg.button(`Remove ${BOOKMARK}`));
  await ddg.text(BOOKMARK).tap();
  await ddg.id('Bookmarks.Editor.URL').fill(BOOKMARKLET);
  await ddg.button('Save').tap();
  await ddg.button('Done').tap();
  await ddg.button('Done').tap();
  await ddg.burn();
  await ddg.dismissLaunchKeyboard();

  await ddg.open(`${PRIVACY_TEST_PAGES}/privacy-protections/fingerprinting/?run`);
  await expect(ddg.text('⚠️ Please note that:')).toBeVisible();
  await ddg.openMenuItem('Bookmarks');
  await ddg.tapUntil(ddg.text(BOOKMARK), ddg.text('TEST PASSED'));

  await ddg.openMenuItem('Bookmarks');
  await ddg.tapUntil(ddg.button('Edit'), ddg.button(`Remove ${BOOKMARK}`));
  await ddg.text(BOOKMARK).tap();
  await ddg.scrollTo(ddg.id('Bookmarks.Editor.Delete'));
  await ddg.id('Bookmarks.Editor.Delete').tap();
  await expect(ddg.text('Delete?')).toBeVisible();
  await ddg.button('Delete').tap();
  await expect(ddg.text('No bookmarks added yet')).toBeVisible();
  await ddg.button('Done').tap();
  await ddg.button('Done').tap();
  await ddg.burn();
});
