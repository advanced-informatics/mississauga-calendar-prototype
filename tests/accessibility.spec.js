// Accessibility: one test per finding in the City's WCAG 2.2 AA review (Carol Taylor, 9 December 2026),
// plus an axe scan of every state of the calendar. These check what the page tells a screen reader
// (roles, names, states, announcements) and that everything works from the keyboard alone. They don't
// replace listening with a real screen reader: see the release checklist in the README.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { openCalendar, selectAddress } = require('./helpers');

const wcag = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const announcer = (page) => page.locator('#announcer');
const activeOption = (page, owner) =>
  page.evaluate((id) => {
    const ref = document.getElementById(id).getAttribute('aria-activedescendant');
    const opt = ref && document.getElementById(ref);
    return opt ? opt.textContent.trim() : null;
  }, owner);

test.beforeEach(async ({ page }) => { await openCalendar(page); });

test.describe('address search (autocomplete)', () => {
  // Critical: address suggestions not announced (WCAG 1.3.1, 4.1.2, 4.1.3)
  test('how many suggestions appear is announced', async ({ page }) => {
    await page.getByRole('combobox').fill('lakeshore');
    await expect(announcer(page)).toHaveText(/2 addresses found/);
    await expect(page.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('combobox').fill('lakeshorex');
    await expect(announcer(page)).toHaveText(/No addresses found/);
  });

  // High: poor autocomplete keyboard interaction (2.1.1, 2.4.3) and missing combobox semantics (4.1.2)
  test('arrow keys move through the suggestions and Enter chooses one, without leaving the field', async ({ page }) => {
    const box = page.getByRole('combobox');
    await box.fill('lakeshore');
    await box.press('ArrowDown');
    await expect(box).toBeFocused();
    expect(await activeOption(page, 'address')).toBe('85 Lakeshore Road East, Mississauga');
    await expect(page.getByRole('option', { name: '85 Lakeshore Road East, Mississauga' })).toHaveAttribute('aria-selected', 'true');
    await box.press('ArrowDown');
    expect(await activeOption(page, 'address')).toBe('95 Lakeshore Road East, Mississauga');
    await box.press('ArrowUp');
    expect(await activeOption(page, 'address')).toBe('85 Lakeshore Road East, Mississauga');
    await box.press('Enter');
    await expect(page.locator('#selected-address')).toHaveText('85 Lakeshore Road East, Mississauga');
  });

  test('Escape closes the suggestions', async ({ page }) => {
    const box = page.getByRole('combobox');
    await box.fill('lakeshore');
    await box.press('Escape');
    await expect(box).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('listbox')).toBeHidden();
  });

  test('suggestions are options in a listbox, each with the address as its name', async ({ page }) => {
    await page.getByRole('combobox').fill('lakeshore');
    const options = page.getByRole('listbox').getByRole('option');
    await expect(options).toHaveCount(2);
    await expect(options.first()).toHaveAccessibleName('85 Lakeshore Road East, Mississauga');
  });

  // Medium: missing autocomplete instructions (3.3.2)
  test('the field explains that suggestions appear as you type and how to choose one', async ({ page }) => {
    await expect(page.getByRole('combobox')).toHaveAccessibleDescription(/suggestions appear as you type.*up and down arrow/i);
  });
});

test.describe('schedule', () => {
  // Critical: business address message not announced (1.3.1, 4.1.3)
  test('the reason an address has no collections is announced', async ({ page }) => {
    await selectAddress(page, '3115', '3115 Argentia Road, Mississauga');
    await expect(announcer(page)).toHaveText(/No upcoming collections for the selected address\. This is a business address/);
  });

  test('choosing an address announces the next collection', async ({ page }) => {
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    await expect(announcer(page)).toHaveText(/Next collection: Friday, October 30: Garbage and Organics/);
  });

  // High: Garbage and Organics can't be used by keyboard when the card is collapsed (2.1.1);
  // the screen reader read the card as "Friday, January 8GarbageOrganics; collapsed".
  test('a collapsed card has a clear name and opens from the keyboard', async ({ page }) => {
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    const toggle = page.locator('#upcoming .card__toggle');
    await expect(toggle).toHaveAccessibleName('Friday, October 30: Garbage and Organics');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /Find out more about garbage/ })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /Find out more about organics/ })).toBeFocused();
  });

  test('a moved collection says so in the card name', async ({ page }) => {
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    await page.locator('#month-btn').click();
    await page.getByRole('option', { name: 'January 2027' }).click();
    await expect(page.locator('#month-collections .card__toggle').first())
      .toHaveAccessibleName(/^Saturday, January 2: .+\. Collection moved from Friday, January 1 \(New Year's Day\)$/);
  });

  // Medium: generic Garbage and Organics links (2.4.4, 3.2.4)
  test('each "Find out more" link names its waste type and collection date', async ({ page }) => {
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    await page.locator('#upcoming .card__toggle').click();
    await expect(page.getByRole('link', { name: 'Find out more about garbage, collected Friday, October 30' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Find out more about organics, collected Friday, October 30' })).toBeVisible();
  });

  // High: month selector doesn't announce month names, focus or selected state (1.3.1, 4.1.2)
  test('the month picker announces each month, which has focus and which is selected', async ({ page }) => {
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    const btn = page.locator('#month-btn');
    await btn.focus();
    await page.keyboard.press('Enter');
    const list = page.getByRole('listbox', { name: 'Choose a month' });
    await expect(list).toBeFocused();
    expect(await activeOption(page, 'month-list')).toBe('October 2026');
    await expect(list.getByRole('option', { name: 'October 2026' })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowDown');
    expect(await activeOption(page, 'month-list')).toBe('November 2026');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(btn).toBeFocused();
    await expect(btn).toHaveText(/December 2026/);
  });

  // High: dynamic updates not announced (4.1.3)
  test('changing month announces the month and how many collections it has', async ({ page }) => {
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    await page.getByRole('button', { name: 'Next month' }).click();
    await expect(announcer(page)).toHaveText(/^November 2026: 4 collections/);
  });
});

test.describe('axe scan, WCAG 2.2 AA', () => {
  const scan = async (page) => {
    const r = await new AxeBuilder({ page }).include('#cal').withTags(wcag).analyze();
    return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ; ')}`);
  };
  test('search, with and without suggestions', async ({ page }) => {
    expect(await scan(page)).toEqual([]);
    await page.getByRole('combobox').fill('lakeshore');
    await page.getByRole('combobox').press('ArrowDown');
    expect(await scan(page)).toEqual([]);
  });
  test('schedule, card open, month picker open', async ({ page }) => {
    await selectAddress(page, '300 city', '300 City Centre Drive, Mississauga');
    expect(await scan(page)).toEqual([]);
    await page.locator('#upcoming .card__toggle').click();
    expect(await scan(page)).toEqual([]);
    await page.locator('#month-btn').click();
    expect(await scan(page)).toEqual([]);
  });
  test('business address', async ({ page }) => {
    await selectAddress(page, '3115', '3115 Argentia Road, Mississauga');
    expect(await scan(page)).toEqual([]);
  });
});
