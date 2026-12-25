// Ported from .maestro/release_tests/favorites.yaml
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

test('adds a favorite and removes it from bookmarks', async ({ ddg }) => {
  const favorite = ddg.text('Privacy Test Pages - Home');
  await ddg.setup();
  await ddg.visit(PRIVACY_TEST_PAGES);
  await expect(ddg.text(/Privacy Test Pages/)).toBeVisible();

  // Add, remove and add again from the menu
  await ddg.openMenu();
  await ddg.text('Add Favorite').tap();
  await ddg.openMenu();
  await ddg.text('Remove Favorite').tap();
  await ddg.openMenu();
  await ddg.text('Add Favorite').tap();

  // The new tab page and the suggestions show it
  await ddg.openNewTab();
  await favorite.tap();
  await expect(ddg.text('privacy-test-pages.site')).toBeVisible();
  await ddg.type('pri');
  await expect(ddg.id(/^Autocomplete\.Suggestions\.ListItem\.Favorite-pri/)).toBeVisible();
  await ddg.dismissEditing();

  // Remove it from the bookmarks screen
  await ddg.openMenuItem('Bookmarks');
  await expect(favorite).toBeVisible();
  await ddg.button('Edit').tap();
  await expect(favorite).toBeVisible();
  await ddg.button('Remove Privacy Test Pages - Home').tap();
  await ddg.button('Delete').tap();
  await expect(favorite).toBeHidden();
  await expect(ddg.text('No bookmarks added yet')).toBeVisible();
});
