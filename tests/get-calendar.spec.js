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

test('print gives a wall calendar: 12 months on one landscape page, with holidays and moved collections', async ({ page }) => {
  await page.evaluate(() => { window.print = () => { window.printed = true; }; });
  await page.getByRole('button', { name: 'Print calendar' }).click();
  expect(await page.evaluate(() => window.printed)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  const months = page.locator('.wall__month');
  await expect(months).toHaveCount(12);
  await expect(page.locator('.wall__head h1')).toHaveText('October 2026 to September 2027');
  await expect(months.first().locator('h2')).toHaveText('October 2026');
  await expect(months.last().locator('h2')).toHaveText('September 2027');
  await expect(page.locator('.wall__head')).toContainText('Waste collection calendar');
  await expect(page.locator('.wall__address')).toHaveText('Collection days for 300 City Centre Drive, Mississauga');
  await expect(page.locator('.wall__key li')).toHaveText(['GGarbage', 'RRecycling', 'OOrganics', 'Holiday', '*Moved collection']);
  const day = (month, n) => months.nth(month).locator('td:not(.is-other)').nth(n - 1);
  await expect(day(1, 6).locator('.wall__type')).toHaveText(['R', 'O']); // Friday, November 6
  await expect(day(2, 25)).toHaveCSS('background-color', 'rgb(191, 227, 234)');
  await expect(day(2, 25).locator('.wall__type')).toHaveCount(0);
  await expect(day(2, 26).locator('.wall__num')).toHaveText('26*');
  await expect(day(2, 26).locator('.wall__type')).toHaveCount(2);
  const christmas = page.locator('.wall__holidays li').filter({ hasText: 'Christmas Day' });
  await expect(christmas).toContainText(/Dec\.? 25 moves to .*Dec\.? 26/);
});

test('the wall calendar stays on one Letter page whichever month it is printed', async ({ page }) => {
  for (let m = 0; m < 12; m++) {
    await page.clock.setFixedTime(new Date(2026, 9 + m, 15, 10));
    await page.reload();
    await page.evaluate(() => { window.print = () => {}; });
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    await page.getByRole('button', { name: 'Get calendar' }).click();
    await page.getByRole('button', { name: 'Print calendar' }).click();
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
    expect(pdf).toMatch(/\/MediaBox\s*\[0 0 792 612\]/);
  }
});

test('back returns to the schedule', async ({ page }) => {
  await page.getByRole('button', { name: 'Back to schedule' }).first().click();
  await expect(page.getByRole('button', { name: 'Get calendar' })).toBeFocused();
});
