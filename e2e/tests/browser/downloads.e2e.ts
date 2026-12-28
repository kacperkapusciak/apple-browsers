// Ported from .maestro/browser_features/ics_calendar_links_* and vcf_contact_links_*, one test per flow
import { expect } from 'e2e';
import { test } from '../support/ddg.ts';
import { PRIVACY_TEST_PAGES } from '../support/pages.ts';

const DOWNLOADS = `${PRIVACY_TEST_PAGES}/features/download`;
const PREVIEW = 'QLOverlayDoneButtonAccessibilityIdentifier';
const CONTACT = 'contactPreviewCancelButton';
const ICS_ERROR = "This file can't be processed. Try opening the downloaded file instead.";
const VCF_ERROR = 'Unable to add contact. Try opening the contact file from Downloads instead.';

test('ics: a single event opens the event editor', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${DOWNLOADS}/calendar-single.ics`);
  await expect(ddg.text('New Event')).toBeVisible();
  await expect(ddg.text("Multiple events aren't supported. Try opening the downloaded file instead.")).toBeHidden();
  await expect(ddg.text(ICS_ERROR)).toBeHidden();
});

test('ics: several events fall back to a preview', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${DOWNLOADS}/calendar-multi.ics`);
  await expect(ddg.id(PREVIEW)).toBeVisible();
});

test('ics: a malformed file shows an error', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${DOWNLOADS}/calendar-malformed.ics`);
  await expect(ddg.text(ICS_ERROR)).toBeVisible();
  await expect(ddg.id(PREVIEW)).toBeHidden();
});

test('ics: an unrecognized timezone falls back to a preview', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${DOWNLOADS}/calendar-unrecognized-timezone.ics`);
  await expect(ddg.id(PREVIEW)).toBeVisible();
});

test('vcf: a contact opens the contact preview', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${DOWNLOADS}/contact-full.vcf`);
  await expect(ddg.id(CONTACT)).toBeVisible();
  await expect(ddg.text(VCF_ERROR)).toBeHidden();
});

test('vcf: several contacts open the contact preview', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${DOWNLOADS}/contact-multiple.vcf`);
  await expect(ddg.id(CONTACT)).toBeVisible();
  await expect(ddg.id(PREVIEW)).toBeHidden();
});

test('vcf: a malformed file shows an error', async ({ ddg }) => {
  await ddg.setup();
  await ddg.visit(`${DOWNLOADS}/contact-malformed.vcf`);
  await expect(ddg.text(VCF_ERROR)).toBeVisible();
  await expect(ddg.id(PREVIEW)).toBeHidden();
});
