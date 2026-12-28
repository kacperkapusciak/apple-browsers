// Ported from .maestro/sync_tests/02, 04 and 05. They sign in to an account that already holds data:
// CODE is its recovery code, from https://github.com/duckduckgo/sync_crypto/tree/main/action as in CI.
import { expect } from 'e2e';
import { type DuckDuckGo, test } from '../support/ddg.ts';
import { fillField } from '../support/passwords.ts';
import { copyRecoveryCode, login, logout, setupSync } from '../support/sync.ts';

const AUTOFILL = 'Passwords & Autofill';
const CARD = 'Maestro Test Card';
const LOGIN = 'My Personal Website';
const NFL = 'NFL.com | Official Site of the National Football League';
const GITHUB = 'DuckDuckGo · GitHub';
const STACK_OVERFLOW = 'Stack Overflow - Where Developers Learn, Share, & Build Careers';

const code = process.env.CODE ?? '';
test.beforeEach(() => test.skip(!code, 'needs CODE, a Sync recovery code'));

async function leaveAutofill(ddg: DuckDuckGo): Promise<void> {
  await ddg.button(AUTOFILL).tap();
  await ddg.leaveSettings();
}

async function openAutofill(ddg: DuckDuckGo, section: 'Passwords' | 'Credit Cards'): Promise<void> {
  await ddg.openSettings(AUTOFILL);
  await ddg.text(section).tap();
}

test('02 log in', async ({ ddg }) => {
  await setupSync(ddg, () => copyRecoveryCode(ddg, code));
  await login(ddg);
  await logout(ddg);
});

test('04 local data joins the account', async ({ ddg, screen }) => {
  await setupSync(ddg, async () => {
    // add_bookmarks_and_favorites.yaml
    await ddg.open('www.duckduckgo.com');
    await ddg.openMenu();
    await ddg.text('Add Favorite').tap();
    await ddg.open('www.spreadprivacy.com');
    await ddg.openMenu();
    await ddg.text('Add Bookmark').tap();
    await ddg.burn();
    await ddg.dismissLaunchKeyboard();

    // add_login_from_settings.yaml
    await openAutofill(ddg, 'Passwords');
    await ddg.button('Add 24').tap();
    await fillField(ddg, 'Field_PasswordName', LOGIN);
    await fillField(ddg, 'Field_Username', 'me@mypersonalwebsite.com');
    await fillField(ddg, 'Field_Address', 'mypersonalwebsite.com');
    await ddg.button('Save').tap();
    await ddg.button('Passwords').tap();
    await leaveAutofill(ddg);

    // add_credit_card_from_settings.yaml
    await openAutofill(ddg, 'Credit Cards');
    await ddg.unlock(ddg.text('Add Card'));
    await ddg.text('Add Card').tap();
    const number = screen.getByTestId('Field_CardNumber', { visible: true }).nth(1);
    await number.tap();
    await number.fill('378282246310005');
    await fillField(ddg, 'Field_SecurityCode', '123');
    await fillField(ddg, 'Field_CardName', 'Maestro Test');
    await fillField(ddg, 'Field_CardNickname', CARD);
    await ddg.button('Save').tap();
    await leaveAutofill(ddg);

    await copyRecoveryCode(ddg, code);
  });
  await login(ddg);
  await logout(ddg);
  await ddg.leaveSettings();

  // remove_local_bookmarks.yaml
  await ddg.button('Bookmarks').tap();
  await ddg.tapUntil(ddg.button('Edit'), ddg.button(/^Remove .*Spread Privacy/));
  await ddg.text(/Spread Privacy/).tap();
  await ddg.scrollTo(ddg.id('Bookmarks.Editor.Delete'));
  await ddg.id('Bookmarks.Editor.Delete').tap();
  await expect(ddg.text('Delete?')).toBeVisible();
  await ddg.button('Delete').tap();
  await ddg.button('Done').tap();
  await ddg.button('Done').tap();

  // remove_local_logins.yaml
  await openAutofill(ddg, 'Passwords');
  await ddg.unlock(ddg.text(LOGIN));
  await ddg.scrollTo(ddg.text(LOGIN));
  await ddg.text(LOGIN).tap();
  await ddg.text('Delete Password').tap();
  await ddg.tapAway(ddg.confirmButton('Delete Password'));
  await leaveAutofill(ddg);

  // remove_local_credit_cards.yaml
  await openAutofill(ddg, 'Credit Cards');
  await ddg.unlock(ddg.text(CARD));
  await ddg.scrollTo(ddg.text(CARD));
  await ddg.text(CARD).tap();
  await ddg.text('Delete Card').tap();
  await ddg.tapAway(ddg.confirmButton('Delete Card'));
  await leaveAutofill(ddg);
  await expect(ddg.addressBar).toBeVisible();
});

/** Needs the data `04` leaves in the account, like the flow it comes from. */
test('05 the account has the data', async ({ ddg }) => {
  const notNow = () => ddg.tapIfShown(ddg.text('Not Now'));
  await setupSync(ddg, () => copyRecoveryCode(ddg, code));
  await login(ddg);
  await ddg.leaveSettings();

  // sync_verify_bookmarks.yaml
  await notNow();
  await ddg.button('Bookmarks').tap();
  await notNow();
  for (const title of [/Spread Privacy/, STACK_OVERFLOW, 'DuckDuckGo — Privacy, simplified.', GITHUB, 'Wolfram|Alpha: Computational Intelligence']) {
    await expect(ddg.text(title)).toBeVisible();
  }
  for (const [folder, ...titles] of [
    ['news', 'Breaking News, Latest News and Videos | CNN', "News, sport and opinion from the Guardian's global edition | The Guardian"],
    ['code', 'GitHub - duckduckgo/Android: DuckDuckGo Android App', 'GitHub - duckduckgo/iOS: DuckDuckGo iOS Application'],
    ['sports', NFL, 'AS.com - Diario online deportivo. Fútbol, motor y mucho más'],
  ] as const) {
    await ddg.text(folder).tap();
    for (const title of titles) await expect(ddg.text(title)).toBeVisible();
    await ddg.button('Bookmarks').tap();
  }
  await ddg.button('Done').tap();

  // sync_verify_unified_favorites.yaml
  const unified = ddg.id('UnifiedFavoritesToggle');
  await ddg.openSettings('Sync & Backup');
  await ddg.scrollTo(unified);
  await expect(ddg.text('Share Favorites Across Devices')).toBeVisible();
  if (!(await unified.isChecked())) await unified.tap();
  await expect(unified).toBeChecked();
  await ddg.leaveSettings();
  await ddg.openNewTab();
  for (const title of [NFL, GITHUB, STACK_OVERFLOW]) await expect(ddg.text(title)).toBeVisible();
  await ddg.dismissEditing();

  // sync_verify_logins.yaml
  await openAutofill(ddg, 'Passwords');
  await ddg.unlock(ddg.text('Dax Login'));
  for (const [name, user, site] of [
    ['Dax Login', 'daxthetest', 'duckduckgo.com'],
    ['Github', 'githubusername', 'github.com'],
    ['StackOverflow', 'stacker', 'stackoverflow.com'],
    [LOGIN, 'me@mypersonalwebsite.com', 'mypersonalwebsite.com'],
  ] as const) {
    await ddg.scrollTo(ddg.text(name));
    await ddg.text(name).tap();
    await expect(ddg.text(user)).toBeVisible();
    await expect(ddg.text(site)).toBeVisible();
    await ddg.button('Passwords').tap();
  }
  await leaveAutofill(ddg);

  // sync_verify_credit_cards.yaml
  await openAutofill(ddg, 'Credit Cards');
  await ddg.unlock(ddg.text('Credit card'));
  for (const [name, number] of [
    ['Credit card', '5101 6737 0209 1308'],
    ['Debit card', '4242 4242 4242 4242'],
  ] as const) {
    await ddg.scrollTo(ddg.text(name));
    await ddg.text(name).tap();
    await expect(ddg.text(number)).toBeVisible();
    await ddg.button('Credit Cards').tap();
  }
  await leaveAutofill(ddg);
});
