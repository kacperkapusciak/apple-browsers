// Ported from .maestro/release_tests/bookmarks.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('adds, files and deletes a bookmark', async ({ ddg, screen }) => {
  const bookmark = ddg.text('Privacy Test Pages - Home');
  await ddg.setup();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.openMenu();
  await ddg.text('Add Bookmark').tap();

  // The bookmark shows in search results and opens
  await ddg.openNewTab();
  await ddg.type('pri');
  await expect(bookmark).toBeVisible();
  await expect(ddg.text('privacy-test-pages.site')).toBeVisible();
  await bookmark.tap();
  await expect(ddg.button('Browsing Menu')).toBeVisible();
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();
  await ddg.pullToRefresh();
  await ddg.openMenuItem('Bookmarks');
  await expect(bookmark).toBeVisible();

  // Move it into a new folder
  await ddg.tapUntil(ddg.button('Edit'), ddg.button('Remove Privacy Test Pages - Home'));
  await ddg.button('chevron').tap();
  await ddg.addFolder('Test Folder');
  await ddg.button('Save').tap();
  await ddg.button('Done').tap();
  await expect(ddg.button('Remove Privacy Test Pages - Home')).toBeHidden();
  await ddg.text('Test Folder').tap();
  await expect(bookmark).toBeVisible();

  // Move it into a nested folder
  await ddg.tapUntil(ddg.button('Edit'), ddg.button('Remove Privacy Test Pages - Home'));
  await ddg.button('chevron').tap();
  await ddg.addFolder('Test Folder 2');
  await expect(ddg.text('Test Folder')).toBeVisible();
  await ddg.button('Save').tap();
  await ddg.button('Done').tap();
  await expect(ddg.button('Remove Privacy Test Pages - Home')).toBeHidden();
  await ddg.text('Test Folder').tap();
  await ddg.text('Test Folder 2').tap();

  // Delete the bookmark
  await ddg.tapUntil(ddg.button('Edit'), ddg.button('Remove Privacy Test Pages - Home'));
  await ddg.button('chevron').tap();
  // `hideKeyboard` is a scroll in Maestro
  await screen.scrollUntilVisible(ddg.text('Delete'));
  await ddg.text('Delete').tap();
  await expect(ddg.text('Delete?')).toBeVisible();
  await ddg.button('Delete').tap();
  await expect(bookmark).toBeHidden();
  await expect(ddg.text('Test Folder 2')).toBeVisible();
  await ddg.text('Test Folder').tap();
  await expect(bookmark).toBeHidden();
  await ddg.button('Bookmarks').tap();

  // Remove the folder
  await ddg.tapUntil(ddg.button('Edit'), ddg.button('Remove Test Folder'));
  await ddg.button('Remove Test Folder').tap();
  await ddg.button('Delete').tap();
  await expect(ddg.text('Delete Test Folder?')).toBeVisible();
  await ddg.button('Delete').tap();
  await expect(ddg.text('No bookmarks added yet')).toBeVisible();
  await ddg.button('Done').tap();
  await ddg.button('Done').tap();
});
