import { expect } from 'e2e';
import type { DuckDuckGo } from './ddg.ts';

const SECTION = 'Passwords & Autofill';

/** Settings, Passwords & Autofill, Passwords. Locked unless it is the first visit. */
export async function openPasswords(ddg: DuckDuckGo): Promise<void> {
  await ddg.openSettings(SECTION);
  await ddg.text('Passwords').tap();
}

/** From the password list back to the page. */
export async function leavePasswords(ddg: DuckDuckGo): Promise<void> {
  await ddg.button(SECTION).tap();
  await ddg.leaveSettings();
}

/** The locked list shows none of its items until Face ID matches. */
export async function unlockPasswords(ddg: DuckDuckGo, item: string): Promise<void> {
  await expect(ddg.text(item)).toBeHidden();
  await ddg.unlock(ddg.text(item));
}

export async function fillField(ddg: DuckDuckGo, id: string, value: string): Promise<void> {
  await ddg.scrollTo(ddg.id(id));
  await ddg.id(id).tap();
  await ddg.id(id).fill(value);
}
