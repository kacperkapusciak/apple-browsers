// Ported from .maestro/release_tests/bookmarks-multi.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('bookmarks many tabs and deletes them as a folder', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();

  for (let page = 0; page < 4; page += 1) {
    await ddg.visit(`${PRIVACY_TEST_PAGES}/${page}`);
    await expect(ddg.text(`Cannot GET /${page}`)).toBeVisible();
    await ddg.openNewTab();
  }

  await ddg.dismissLaunchKeyboard();
  await ddg.openTabSwitcher();
  await ddg.button('Edit').tap();
  await ddg.text('Select Tabs').tap();
  await ddg.button('More Menu').tap();
  await ddg.text('Bookmark All Tabs').tap();
  await expect(ddg.text('Bookmark 5 tabs?')).toBeVisible();
  await ddg.button('Bookmark').tap();
  await ddg.button('Done').tap();
  await ddg.button('Done').tap();

  // Move the bookmarks into a folder
  await ddg.button('Bookmarks').tap();
  await ddg.button('Add Folder').tap();
  await ddg.folderTitle.fill('Examples');
  await ddg.button('Save').tap();
  await ddg.button('Edit').tap();
  for (let bookmark = 0; bookmark < 4; bookmark += 1) {
    await ddg.button('chevron').tap();
    await ddg.text('Examples').tap();
    await ddg.button('Save').tap();
  }
  await ddg.button('Done').tap();
  await expect(ddg.text('Example')).toBeHidden();
  await expect(ddg.text('Examples')).toBeVisible();

  // Delete the folder
  await ddg.button('Edit').tap();
  await ddg.button('Remove Examples').tap();
  await ddg.button('Delete').tap();
  await expect(ddg.text('Delete Examples?')).toBeVisible();
  await expect(ddg.text('Are you sure you want to delete this folder and 4 items?')).toBeVisible();
  await ddg.button('Delete').tap();
  await ddg.button('Done').tap();
  await expect(ddg.text('No bookmarks added yet')).toBeVisible();
});
