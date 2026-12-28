import { expect } from 'e2e';
import type { DuckDuckGo } from './ddg.ts';
import { openDebugMenu } from './duck-ai.ts';

const SECTION = 'Sync & Backup';

/** sync_setup.yaml, set_internal_user_from_settings.yaml and set_sync_dev_environment.yaml; ends on the Sync screen. */
export async function setupSync(ddg: DuckDuckGo, prepare?: () => Promise<void>): Promise<void> {
  await ddg.setup();
  await ddg.enrollFaceId();
  await prepare?.();
  await openDebugMenu(ddg);
  await ddg.scrollTo(ddg.id('Settings.Debug.InternalUser.identifier'));
  await ddg.id('Settings.Debug.InternalUser.identifier').tap();
  await ddg.leaveSettings();

  await openSyncDebug(ddg);
  await expect(ddg.text('Sync now')).toBeVisible();
  await ddg.scrollTo(ddg.text('Production'));
  await ddg.text('Production').tap();
  await ddg.button('Debug').tap();
  await ddg.leaveSettings();
  await ddg.openSettings(SECTION);
  await expect(ddg.id('SyncToggle')).toBeVisible();
}

async function openSyncDebug(ddg: DuckDuckGo): Promise<void> {
  await openDebugMenu(ddg);
  await ddg.scrollTo(ddg.text('Sync'));
  await ddg.tapUntil(ddg.text('Sync'), ddg.text('Paste and Copy Recovery Code'));
}

/** copy_recovery_code_from_settings.yaml: copying inside the app avoids the paste permission alert. */
export async function copyRecoveryCode(ddg: DuckDuckGo, code: string): Promise<void> {
  await openSyncDebug(ddg);
  await ddg.text('Paste and Copy Recovery Code').tap();
  await ddg.alertField.fill(code);
  await ddg.button('Copy').tap();
  await ddg.button('Debug').tap();
  await ddg.leaveSettings();
}

/** sync_create.yaml; leaves the recovery code on the clipboard. */
export async function createAccount(ddg: DuckDuckGo): Promise<void> {
  await ddg.id('SyncToggle').tap();
  await ddg.text('Sync This Device Only').tap();
  await ddg.unlock(ddg.id('SyncSuccessTitle'), 60_000);
  await ddg.id('SyncSuccessCopyRecoveryCodeButton').tap();
  await ddg.id('SyncSuccessDoneButton').tap();
  await expect(ddg.text(SECTION)).toBeVisible();
}

/** sync_login.yaml */
export async function login(ddg: DuckDuckGo): Promise<void> {
  await ddg.text('Sync With Another Device').tap();
  await pasteCode(ddg);
  await finish(ddg);
}

/** sync_recover_data.yaml */
export async function recoverAccount(ddg: DuckDuckGo): Promise<void> {
  await ddg.text('I Have a Recovery Code').tap();
  await expect(ddg.text('Recover your synced data')).toBeVisible();
  await ddg.text('Recover Synced Data').tap();
  await pasteCode(ddg);
  await finish(ddg);
}

export async function pasteCode(ddg: DuckDuckGo): Promise<void> {
  await ddg.unlock(ddg.text('Enter Code'), 30_000);
  await ddg.tapUntil(ddg.text('Enter Code'), ddg.text('Paste Sync Code'));
  await ddg.text('Paste Sync Code').tap();
}

async function finish(ddg: DuckDuckGo): Promise<void> {
  await expect(ddg.id('SyncSuccessTitle')).toBeVisible({ timeout: 60_000 });
  await ddg.id('SyncSuccessDoneButton').tap();
  await expect(ddg.text(SECTION)).toBeVisible();
}

/** sync_logout.yaml */
export async function logout(ddg: DuckDuckGo): Promise<void> {
  await ddg.text('This Device').tap();
  await ddg.unlock(ddg.id('SyncThisDeviceToggle'), 30_000);
  await ddg.id('SyncThisDeviceToggle').tap();
  await expect(ddg.text(/Remove .* from Sync & Backup\?/)).toBeVisible();
  await ddg.tapAway(ddg.button('Remove'));
  await expect(ddg.text('I Have a Recovery Code')).toBeVisible({ timeout: 30_000 });
}

/** sync_delete.yaml */
export async function deleteAccount(ddg: DuckDuckGo): Promise<void> {
  await ddg.scrollTo(ddg.text('Turn Off Sync & Backup'));
  await ddg.text('Turn Off Sync & Backup').tap();
  await ddg.unlock(ddg.id('TurnOffAndDeleteServerDataButton'), 30_000);
  await ddg.id('TurnOffAndDeleteServerDataButton').tap();
  await expect(ddg.text('You Can’t Undo This Action.')).toBeVisible();
  await ddg.tapAway(ddg.button('Permanently Delete'));
  await expect(ddg.text('I Have a Recovery Code')).toBeVisible({ timeout: 30_000 });
}
