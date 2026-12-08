// Usage events: off with no measurement ID; when on, each step sends one event without the address or contact details.
const path = require('path');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { openCalendar, selectAddress } = require('./helpers');

const events = (page) => page.evaluate(() => window.dataLayer.map((a) => Array.from(a)).filter((a) => a[0] === 'event').map((a) => [a[1], a[2]]));

test('on for our published page, off when another site embeds the calendar', async ({ page }) => {
  const fs = require('fs'), root = path.resolve(__dirname, '..'), ours = 'https://advanced-informatics.github.io/';
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  await page.route(/^https:/, (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === 'city.example') return route.fulfill({ contentType: 'text/html', body: '<iframe src="' + ours + 'calendar/index.html"></iframe>' });
    if (url.origin + '/' !== ours) return route.fulfill({ contentType: 'text/javascript', body: '' });
    const file = path.join(root, url.pathname);
    return fs.existsSync(file) ? route.fulfill({ contentType: types[path.extname(file)], body: fs.readFileSync(file) }) : route.fulfill({ status: 404 });
  });
  const note = page.frameLocator('iframe').locator('#analytics-note');
  await page.goto(ours + 'index.html');
  await expect(note).toBeVisible();
  await page.goto('https://city.example/');
  await expect(page.frameLocator('iframe').getByRole('combobox')).toBeVisible();
  await expect(note).toBeHidden();
});

test('with no measurement ID, nothing loads and the note is hidden', async ({ page }) => {
  const google = [];
  page.on('request', (r) => { if (/google/.test(r.url())) google.push(r.url()); });
  await page.addInitScript(() => { window.CALENDAR_ANALYTICS = { ga4: '' }; });
  await openCalendar(page);
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  expect(google).toEqual([]);
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  await expect(page.locator('#analytics-note')).toBeHidden();
});

test('with a measurement ID, each step sends its event and no personal details', async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.addInitScript(() => { window.CALENDAR_ANALYTICS = { ga4: 'G-TEST' }; window.print = () => {}; });
  await openCalendar(page);
  await expect(page.locator('#analytics-note')).toBeVisible();
  await page.getByRole('combobox').fill('12 nowhere street');
  await page.getByRole('combobox').press('Enter');
  await selectAddress(page, 'confederation', '4090 Confederation Parkway, Mississauga');
  await page.locator('#change-address').click();
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await page.locator('#open-reminder').click();
  await page.locator('#ch-email').check();
  await page.locator('#in-email').fill('someone@example.com');
  await page.locator('#sign-up').click();
  await page.locator('#reminder-finish').click();
  await page.locator('#open-calendar').click();
  await page.getByRole('link', { name: 'iCal' }).click();
  await page.getByRole('button', { name: 'Print calendar' }).click();
  const sent = await events(page);
  expect(sent).toEqual([
    ['address_not_found', {}],
    ['not_serviced', { area: 'City Centre' }],
    ['schedule_shown', { area: 'City Centre' }],
    ['reminder_sign_up', { channel: 'email' }],
    ['calendar_download', { app: 'iCal' }],
    ['calendar_print', {}]
  ]);
});

test('the example page says its figures are made up, fits the width and is accessible', async ({ page }) => {
  await page.goto('file://' + path.resolve(__dirname, '..', 'analytics.html'));
  await expect(page.getByText('Every figure is made up.')).toBeVisible();
  await page.getByText('The events behind it').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
