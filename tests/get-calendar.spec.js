// Get calendar: the application choice downloads a calendar file, and print gives a wall calendar.
const { test, expect } = require('@playwright/test');
const { openCalendar, selectAddress } = require('./helpers');

test.beforeEach(async ({ page }) => {
  await openCalendar(page);
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await page.getByRole('button', { name: 'Get calendar' }).click();
});

test('offers Google Calendar, iCal and Microsoft Outlook, then print', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Get calendar' })).toBeVisible();
  for (const app of ['Google Calendar', 'iCal', 'Microsoft Outlook']) {
    await expect(page.getByRole('link', { name: app })).toHaveAttribute('href', /^blob:/);
  }
  await expect(page.getByRole('button', { name: 'Print calendar' })).toBeVisible();
});

test('the calendar file holds the collections for the address', async ({ page }) => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Microsoft Outlook' }).click()
  ]);
  expect(download.suggestedFilename()).toBe('collection-schedule.ics');
  const ics = require('fs').readFileSync(await download.path(), 'utf8');
  expect(ics).toContain('BEGIN:VCALENDAR');
  expect(ics).toContain('DTSTART;VALUE=DATE:20261030');
  expect(ics).toContain('SUMMARY:Collection: Garbage, Organics');
  expect(ics).toContain('LOCATION:300 City Centre Drive\\, Mississauga');
});

test('print gives a wall calendar: one month to a landscape page, with holidays and moved collections', async ({ page }) => {
  await page.evaluate(() => { window.print = () => { window.printed = true; }; });
  await page.getByRole('button', { name: 'Print calendar' }).click();
  expect(await page.evaluate(() => window.printed)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  const months = page.locator('.wall');
  await expect(months).toHaveCount(13);
  await expect(months.first().locator('h2')).toHaveText('October 2026');
  await expect(months.last().locator('h2')).toHaveText('October 2027');
  await expect(months.first().locator('.wall__head')).toContainText('Waste collection calendar');
  await expect(months.first().locator('.wall__address')).toHaveText('Collection days for 300 City Centre Drive, Mississauga');
  const day = (month, n) => months.nth(month).locator('td:not(.is-other)').nth(n - 1);
  await expect(day(1, 6).locator('li')).toHaveText(['Recycling', 'Organics']); // Friday, November 6
  await expect(day(2, 25)).toContainText('Christmas Day');
  await expect(day(2, 25)).toHaveCSS('background-color', 'rgb(223, 241, 245)');
  await expect(day(2, 25).locator('li')).toHaveCount(0);
  await expect(day(2, 26)).toContainText('Moved from Friday, December 25');

  // The table stays clear of the right edge of the printed area, so its border isn't cut off.
  const room = await months.evaluateAll((all) => Math.min(...all.map((m) => document.documentElement.clientWidth - m.querySelector('table').getBoundingClientRect().right)));
  expect(room).toBeGreaterThanOrEqual(page.viewportSize().width < 577 ? -Infinity : 8); // a phone screen is narrower than the paper

  // On paper: 13 landscape Letter pages, so no month spills onto a second page.
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(13);
  expect(new Set(pdf.match(/\/MediaBox\s*\[[^\]]*\]/g))).toEqual(new Set(['/MediaBox [0 0 792 612]']));
});

test('back returns to the schedule', async ({ page }) => {
  await page.getByRole('button', { name: 'Back to schedule' }).first().click();
  await expect(page.getByRole('button', { name: 'Get calendar' })).toBeFocused();
});
