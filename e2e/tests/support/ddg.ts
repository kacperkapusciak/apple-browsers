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

  id(id: Text): Locator {
    return this.#screen.getByTestId(id, { visible: true }).first();
  }

  get addressBar(): Locator {
    return this.id('searchEntry');
  }

  /**
   * setup.yaml. `clearState` in Maestro reinstalls the app; `app.clearState()` keeps the app group
   * container, where the app stores its bookmarks.
   */
  async setup(extraArguments: Record<string, string | true> = { 'ff.slideToDelete': 'false' }): Promise<void> {
    await this.#device.installApp(undefined, { reinstall: true });
    await this.#device.clearKeychain();
    await this.launch(extraArguments);
    await this.dismissLaunchKeyboard();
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
    await this.addressBar.fill(text);
  }

  async visit(url: string): Promise<void> {
    await this.type(url);
    await this.submit();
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
    await this.button('Browsing Menu').tap();
  }

  /** open_browsing_menu_item.yaml */
  async openMenuItem(item: string): Promise<void> {
    await this.openMenu();
    await this.#screen.scrollUntilVisible(this.text(item));
    // Maestro's `centerElement`: a row at the very bottom edge does not take a tap.
    const { height } = await this.#device.viewport();
    const box = await this.text(item).boundingBox();
    if (box && box.y + box.height > height * 0.9) {
      await this.#screen.swipe({ from: { x: '50%', y: '70%' }, to: { x: '50%', y: '50%' } });
    }
    await this.text(item).tap();
  }

  async openSettings(section?: string): Promise<void> {
    await this.openMenu();
    await this.text('Settings').tap();
    await expect(this.id('Settings.Button.Done')).toBeVisible();
    if (section) {
      await this.#screen.scrollUntilVisible(this.text(section));
      await this.text(section).tap();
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

  get folderTitle(): Locator {
    return this.#screen.getByRole('textbox', { visible: true }).first();
  }

  /** From the bookmark editor, into a new folder and back. */
  async addFolder(name: string): Promise<void> {
    await this.text('Add Folder').tap();
    await expect(this.text('Bookmarks')).toBeVisible();
    await this.folderTitle.fill(name);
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
