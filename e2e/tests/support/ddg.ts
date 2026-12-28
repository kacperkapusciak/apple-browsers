import { setTimeout } from 'node:timers/promises';
import { test as base, type Device } from '@e2e-dev/mobile';
import { expect, type Locator, type Screen } from 'e2e';
import { BUNDLE_ID, launchArguments } from './launch.ts';

type Text = string | RegExp;

/** The steps the flows share, ported from .maestro/shared. */
export class DuckDuckGo {
  readonly #device: Device;
  readonly #screen: Screen;

  constructor({ device, screen }: { device: Device; screen: Screen }) {
    this.#device = device;
    this.#screen = screen;
  }

  /** Maestro acts on the first visible match; so does every locator built here. */
  text(text: Text): Locator {
    return this.#screen.getByText(text, { visible: true }).first();
  }

  button(name: Text): Locator {
    return this.#screen.getByRole('button', name, { visible: true }).first();
  }

  /** The button in an alert that has the same name as the one that opened it. */
  confirmButton(name: Text): Locator {
    return this.#screen.getByRole('button', name, { visible: true }).last();
  }

  /** Closes a tip the app opened over the page. By position: `tap` takes the page below for a cover. */
  async closeTip(): Promise<void> {
    const tip = this.#screen.getByTestId('TipView');
    const shown = await tip.waitFor({ timeout: 5_000 }).then(() => true, () => false);
    if (!shown) return;
    await expect(async () => {
      const box = (await tip.isVisible()) && (await tip.getByRole('button').first().boundingBox());
      if (box) await this.#screen.tapAt({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
      await expect(tip).toBeHidden({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
  }

  id(id: Text): Locator {
    return this.#screen.getByTestId(id, { visible: true }).first();
  }

  get firstSwitch(): Locator {
    return this.#screen.getByRole('switch', { visible: true }).first();
  }

  get textField(): Locator {
    return this.#screen.getByRole('textbox', { visible: true }).first();
  }

  /** The field of an alert: the browser's own fields come before it. */
  get alertField(): Locator {
    return this.#screen.getByRole('textbox', { visible: true }).last();
  }

  get addressBar(): Locator {
    return this.id('searchEntry');
  }

  /**
   * setup.yaml. `clearState` in Maestro reinstalls the app; `app.clearState()` keeps the app group
   * container, where the app stores its bookmarks.
   */
  async setup(extraArguments: Record<string, string | true> = { 'ff.slideToDelete': 'false' }): Promise<void> {
    await this.install(extraArguments);
    await this.dismissLaunchKeyboard();
  }

  /** `setup`, for a launch that does not open the keyboard. */
  async install(extraArguments: Record<string, string | true>): Promise<void> {
    await this.#device.installApp(undefined, { reinstall: true });
    await this.#device.clearKeychain();
    await this.launch(extraArguments);
  }

  /** `launchApp`: stops the app and starts it again with these arguments. */
  async launch(extraArguments?: Record<string, string | true>): Promise<void> {
    await this.#device.openApp(BUNDLE_ID, { relaunch: true, launchArguments: launchArguments(extraArguments) });
  }

  /** dismiss_launch_keyboard.yaml */
  async dismissLaunchKeyboard(): Promise<void> {
    const dismiss = this.button(/^(Cancel|Back)$/);
    await dismiss.tap();
    await expect(dismiss).toBeHidden();
  }

  /** dismiss_address_bar_editing.yaml */
  async dismissEditing(): Promise<void> {
    const dismiss = this.button(/^(Cancel|Back)$/);
    if (await dismiss.isVisible()) {
      await dismiss.tap();
      await expect(dismiss).toBeHidden();
    }
  }

  /**
   * The app drops a tap that lands while a screen, sheet or alert is still moving (see
   * .maestro/AGENTS.md). Only for a tap that is safe to repeat: it is sent again until `outcome` shows.
   */
  async tapUntil(target: Locator, outcome: Locator): Promise<void> {
    await expect(async () => {
      if (!(await outcome.isVisible())) await target.tap({ timeout: 3_000 });
      await expect(outcome).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
  }

  /** `tapUntil` for a place without an element of its own. */
  async tapPointUntil(point: { x: `${number}%`; y: `${number}%` }, outcome: Locator): Promise<void> {
    await expect(async () => {
      if (!(await outcome.isVisible())) await this.#screen.tapAt(point);
      await expect(outcome).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
  }

  /** `tapUntil` for a button that closes the alert it is in. */
  async tapAway(target: Locator): Promise<void> {
    await expect(target).toBeVisible();
    await expect(async () => {
      if (await target.isVisible()) await target.tap({ timeout: 3_000 });
      await expect(target).toBeHidden({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
  }

  async type(text: string): Promise<void> {
    await this.addressBar.tap();
    await expect(this.addressBar).toBeFocused();
    await expect(() => this.addressBar.fill(text)).toPass({ timeout: 30_000 });
  }

  async visit(url: string): Promise<void> {
    await this.type(url);
    await this.submit();
  }

  /** `visit`, for a page the test goes on to use: the app drops taps on a page that is still loading. */
  async open(url: string): Promise<void> {
    await this.visit(url);
    await this.loaded();
  }

  async loaded(): Promise<void> {
    await expect(this.button(/^Refresh page$/i)).toBeVisible();
  }

  /**
   * `pressKey: Enter`. `press('Enter')` waits for the app to go idle, which it sometimes never does
   * while a page loads; a tap on the keyboard's Go key does not wait.
   */
  async submit(): Promise<void> {
    await this.id('Go').tap();
  }

  async openTabSwitcher(): Promise<void> {
    await this.tapUntil(this.button('Tab Switcher'), this.button('New Tab'));
  }

  async openNewTab(): Promise<void> {
    await this.openTabSwitcher();
    await this.button('New Tab').tap();
  }

  async openMenu(): Promise<void> {
    // On iPad the button has another label.
    await this.button('Browsing Menu').or(this.id('Browser.OmniBar.Button.BrowsingMenu')).first().tap();
  }

  /** open_browsing_menu_item.yaml */
  async openMenuItem(item: string): Promise<void> {
    await this.openMenu();
    await this.scrollTo(this.text(item));
    await this.text(item).tap();
  }

  async scrollTo(target: Locator): Promise<void> {
    const { height, width } = await this.#device.viewport();
    if (width > 700) {
      // On iPad these lists are in a sheet in the middle, which a scroll of the whole screen misses.
      await expect(async () => {
        const box = (await target.isVisible()) && (await target.boundingBox());
        const above = box && box.y < height * 0.3;
        if (box && !above && box.y + box.height < height * 0.72) return;
        const [from, to] = above ? (['45%', '52%'] as const) : (['60%', '50%'] as const);
        await this.#screen.swipe({ from: { x: '50%', y: from }, to: { x: '50%', y: to } });
        // At the end of the list the row cannot come any closer.
        const moved = box && (await target.boundingBox().catch(() => null));
        expect(moved && Math.abs(moved.y - box.y) < 2).toBe(true);
      }).toPass({ timeout: 30_000 });
      return;
    }
    await this.#screen.scrollUntilVisible(target);
    // Maestro's `centerElement`: a row at the very bottom edge does not take a tap.
    const box = await target.boundingBox();
    if (box && box.y + box.height > height * 0.85) {
      await this.#screen.swipe({ from: { x: '50%', y: '70%' }, to: { x: '50%', y: '50%' } });
    }
  }

  async openSettings(section?: string): Promise<void> {
    await this.openMenu();
    await this.text('Settings').tap();
    await expect(this.id('Settings.Button.Done')).toBeVisible();
    if (section) {
      const back = this.button('Settings');
      await expect(async () => {
        if (await back.isVisible()) return;
        await this.scrollTo(this.text(section));
        await this.text(section).tap({ timeout: 3_000 });
        await expect(back).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 60_000 });
    }
  }

  async closeSettings(): Promise<void> {
    await this.id('Settings.Button.Done').tap();
  }

  /** From a settings section back to the page. */
  async leaveSettings(): Promise<void> {
    await this.tapUntil(this.button('Settings'), this.id('Settings.Button.Done'));
    await this.closeSettings();
  }

  /** pull_to_refresh.yaml */
  async pullToRefresh(): Promise<void> {
    await this.#screen.swipe({ from: { x: '50%', y: '50%' }, to: { x: '50%', y: '90%' } });
  }

  /** From the bookmark editor, into a new folder and back. */
  async addFolder(name: string): Promise<void> {
    await this.text('Add Folder').tap();
    await expect(this.text('Bookmarks')).toBeVisible();
    await this.textField.fill(name);
    await this.button('Save').tap();
    await expect(this.text('Edit Bookmark')).toBeVisible();
    await expect(this.text(name)).toBeVisible();
  }

  /** use_firebutton.yaml */
  async burn(): Promise<void> {
    // The tab switcher's fire button loses its id on iOS 26.
    await this.id('Browser.Toolbar.Button.Fire').or(this.button('Close all tabs and clear data')).first().tap();
    const confirm = this.id('alert.forget-data.confirm');
    await this.tapAway(confirm);
  }

  /** What `copyTextFrom` reads from the address bar. */
  async address(): Promise<string> {
    return (await this.addressBar.inputValue()).trim();
  }

  /** Taps `target` if it shows up in time: Maestro's `optional: true` and `when: visible`. */
  async tapIfShown(target: Locator, timeout = 3_000): Promise<void> {
    const shown = await target.waitFor({ timeout }).then(() => true, () => false);
    if (shown) await this.tapAway(target);
  }

  /**
   * The flows type a passcode into the system sheet, which is not in the accessibility tree on
   * iOS 26 and later (e2e-inc/e2e#4375). With Face ID enrolled, iOS asks for that instead.
   */
  async enrollFaceId(): Promise<void> {
    await this.#device.enrollBiometrics('faceid', true);
  }

  /** Answers the Face ID prompt until `outcome` shows; a match sent before the prompt is up is lost. */
  async unlock(outcome: Locator, timeout = 20_000): Promise<void> {
    await expect(async () => {
      if (!(await outcome.isVisible())) await this.#device.setBiometrics('faceid', 'match');
      await expect(outcome).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout });
  }

  /** `pressKey: Home`, then a tap on the app icon. */
  async leaveAndReturn({ awayFor = 0 }: { awayFor?: number } = {}): Promise<void> {
    await this.#device.home();
    await setTimeout(awayFor);
    await this.#device.openApp(BUNDLE_ID);
  }
}

export const test = base.extend<{ ddg: DuckDuckGo }>({
  ddg: async ({ device, screen }, use) => {
    await use(new DuckDuckGo({ device, screen }));
  },
});
