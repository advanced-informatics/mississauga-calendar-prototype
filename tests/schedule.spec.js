// The schedule: upcoming collection, cards, months, the calendar grid and addresses with no City collection.
const { test, expect } = require('@playwright/test');
const { openCalendar, selectAddress } = require('./helpers');

test.beforeEach(async ({ page }) => { await openCalendar(page); });

test('"Upcoming collection" is a heading above the next collection', async ({ page }) => {
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await expect(page.getByRole('heading', { name: 'Upcoming collection' })).toBeVisible();
  const next = page.locator('#upcoming .card');
  await expect(next).toContainText('Friday, October 30');
  await expect(next).toContainText('Garbage');
  await expect(next).toContainText('Organics');
});

test('a card expands to show each waste type with "Find out more"', async ({ page }) => {
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  const toggle = page.locator('#upcoming .card__toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'Find out more about organics' })).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('months: next and previous, and the month picker', async ({ page }) => {
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await expect(page.getByRole('button', { name: 'Previous month' })).toBeDisabled();
  await page.getByRole('button', { name: 'Next month' }).click();
  await expect(page.locator('#month-btn')).toHaveText(/November 2026/);
  await expect(page.locator('#month-collections .card')).toHaveCount(4);

  await page.locator('#month-btn').click();
  await page.getByRole('option', { name: 'January 2027' }).click();
  await expect(page.locator('#month-btn')).toHaveText(/January 2027/);
  await expect(page.locator('#month-collections .card').first()).toContainText('Saturday, January 2');
});

test('holidays (mock): a collection moves a day later, with a note, and the grid marks the holiday', async ({ page }) => {
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await page.locator('#month-btn').click();
  await page.getByRole('option', { name: 'December 2026' }).click();
  const moved = page.locator('#month-collections .card').filter({ hasText: 'Saturday, December 26' });
  await expect(moved).toContainText('Collection moved from Friday, December 25 (Christmas Day)');

  await page.getByRole('button', { name: 'Calendar view' }).click();
  await expect(page.locator('.grid__cell.is-holiday')).toHaveCount(3); // 25 and 28 Dec, and 1 Jan in the last row
  await expect(page.locator('.grid__cell.is-holiday').first()).toContainText('Christmas Day');
  await expect(page.locator('.grid__cell.is-holiday').first()).toHaveCSS('background-color', 'rgb(223, 241, 245)');
  await expect(page.getByRole('button', { name: 'Organics, Saturday, December 26, moved for Christmas Day' })).toBeVisible();
});

test('holidays (mock): a Monday holiday moves a Monday collection to Tuesday', async ({ page }) => {
  await selectAddress(page, 'mississauga road', '3420 Mississauga Road, Mississauga');
  await page.locator('#month-btn').click();
  await page.getByRole('option', { name: 'May 2027' }).click();
  await expect(page.locator('#month-collections .card').filter({ hasText: 'Tuesday, May 25' }))
    .toContainText('Collection moved from Monday, May 24 (Victoria Day)');
});

test('calendar view: month grid, and a waste type opens a popover that Escape closes', async ({ page }) => {
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await page.getByRole('button', { name: 'Next month' }).click();
  await page.getByRole('button', { name: 'Calendar view' }).click();
  await expect(page.getByRole('button', { name: 'Calendar view' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('grid', { name: 'November 2026' })).toBeVisible();

  const type = page.getByRole('button', { name: 'Recycling, Friday, November 6' });
  await type.click();
  await expect(page.getByRole('dialog', { name: 'Recycling' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(type).toBeFocused();
});

const noService = [
  ['argentia', '3115 Argentia Road, Mississauga', 'business address'],
  ['confederation', '4090 Confederation Parkway, Mississauga', 'private contractor arranged by the building'],
  ['airport', '6900 Airport Road, Mississauga', 'new development']
];
for (const [typed, label, reason] of noService) {
  test(`no City collection: ${label} shows why`, async ({ page }) => {
    await selectAddress(page, typed, label);
    await expect(page.getByText('No upcoming collections for the selected address', { exact: true })).toBeVisible();
    await expect(page.locator('.no-service__text')).toContainText(reason);
    await expect(page.getByRole('link', { name: 'Find out more' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Get reminder' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Get calendar' })).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Future collections' })).toBeHidden();
  });
}

test('calendar view: only the next collection date is highlighted, and it matches the upcoming card', async ({ page }) => {
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  const date = await page.locator('.card--next .card__date').textContent();
  await page.getByRole('button', { name: /calendar view/i }).click();
  const next = page.locator('.grid__cell.is-next');
  await expect(next).toHaveCount(1);
  await expect(next.locator('.grid__num')).toHaveText(date.match(/\d+$/)[0]);
  await expect(next.locator('.grid__num')).toHaveCSS('color', 'rgb(24, 153, 179)');
  await expect(next.getByRole('button').first()).toHaveAccessibleName(/next collection$/);
});

test('calendar view: a moved day has an icon and its pop-up says why; holidays are named in the day or below the month', async ({ page }) => {
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await page.getByRole('button', { name: 'Calendar view' }).click();
  await page.locator('#month-btn').click();
  await page.getByRole('option', { name: 'December 2026' }).click();
  const organics = page.getByRole('button', { name: /^Organics, Saturday, December 26/ });
  await expect(page.locator('.grid__cell').filter({ has: organics }).locator('.grid__moved')).toBeVisible();
  const icon = page.getByRole('button', { name: 'Collection moved, Saturday, December 26' });
  await icon.click();
  await expect(page.getByRole('dialog', { name: 'Saturday, December 26' })).toContainText('Collection moved from Friday, December 25 (Christmas Day)');
  await page.keyboard.press('Escape');
  await expect(icon).toBeFocused();
  await organics.click();
  await expect(page.getByRole('dialog')).toContainText('Collection moved from Friday, December 25 (Christmas Day)');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Organics, Friday, December 18/ }).click();
  await expect(page.getByRole('dialog')).not.toContainText('Collection moved');
  await page.keyboard.press('Escape');
  const key = page.getByRole('list', { name: 'Holidays' });
  if (page.viewportSize().width < 720) await expect(key).toContainText('Friday, December 25: Christmas Day');
  else await expect(key).toBeHidden();
});

test('calendar view: every holiday name fits in its day', async ({ page }) => {
  test.skip(page.viewportSize().width < 720, 'names are listed below the month');
  await page.setViewportSize({ width: page.viewportSize().width < 993 ? 720 : 993, height: 900 });
  await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
  await page.getByRole('button', { name: 'Calendar view' }).click();
  for (;;) {
    expect(await page.locator('.grid__holiday').evaluateAll((all) => all.filter((n) => n.scrollWidth > n.parentElement.clientWidth - 8).map((n) => n.textContent))).toEqual([]);
    if (await page.locator('#next-month').isDisabled()) break;
    await page.locator('#next-month').click();
  }
});
