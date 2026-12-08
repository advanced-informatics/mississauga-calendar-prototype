// Waste sorter journeys: find an item by search or category, find a recycling centre by address, and get back.
const path = require('path');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const root = path.resolve(__dirname, '..');
const sorterUrl = 'file://' + path.join(root, 'sorter', 'index.html');
const hostUrl = 'file://' + path.join(root, 'sorter.html');
const title = (page, name) => page.getByRole('heading', { level: 1, name, exact: true });

test.describe('items', () => {
  test.beforeEach(async ({ page }) => { await page.goto(sorterUrl); });

  test('home offers both ways in and the five categories', async ({ page }) => {
    await expect(page.getByRole('link', { name: /^Item types/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Recycling centres/ })).toBeVisible();
    await expect(page.locator('a[href^="#/category/"] .row__name')).toHaveText(['Organics', 'Yard waste', 'Garbage', 'Recycling centre', 'Special']);
    await page.getByRole('button', { name: 'Fact 2 of 3' }).click();
    await expect(page.locator('.fact p')).toHaveText(/Donating or reusing/);
  });

  test('browse: category, item, then back to the same row and home', async ({ page }) => {
    await page.getByRole('link', { name: /^Garbage/ }).click();
    await expect(title(page, 'Garbage')).toBeFocused();
    await expect(page.getByRole('status')).toHaveText('8 results');
    await page.getByRole('link', { name: 'Artificial Christmas tree' }).click();
    await expect(title(page, 'Artificial Christmas tree')).toBeFocused();
    for (const h of ['Collection rules', 'Locations', 'Tips']) await expect(page.getByRole('heading', { name: h })).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByRole('link', { name: 'Artificial Christmas tree' })).toBeFocused();
    await page.getByRole('link', { name: 'Waste sorter home' }).click();
    await expect(title(page, 'Waste sorter')).toBeFocused();
  });

  test('search: suggestions open the item, the search button lists every match', async ({ page }) => {
    await page.getByRole('link', { name: /^Item types/ }).click();
    const box = page.getByRole('combobox');
    await box.fill('pump');
    await expect(page.getByRole('option')).toHaveText(['Pumpkin', 'Pumpkin seeds', 'Pumpkin oil']);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('3 results');
    await page.getByRole('link', { name: 'Pumpkin', exact: true }).click();
    await expect(page.locator('.answer dt')).toHaveText(['Green bin', 'Yard waste', 'Backyard composter']);
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(box).toHaveValue('pump');
    await page.getByRole('button', { name: 'Clear search' }).click();
    await expect(box).toHaveValue('');
    await expect(box).toBeFocused();
    await box.fill('pump');
    await page.getByRole('option', { name: 'Pumpkin oil' }).click();
    await expect(title(page, 'Pumpkin oil')).toBeVisible();
  });

  for (const [typed, found] of [['shoe', 'Clothing and footwear'], ['shoes', 'Clothing and footwear'], ['battery', 'Batteries'], ['Duracell', 'Batteries'], ['candle', 'Candles']]) {
    test(`search finds "${found}" from "${typed}"`, async ({ page }) => {
      await page.goto(sorterUrl + '#/items');
      await page.getByRole('combobox').fill(typed);
      await page.getByRole('combobox').press('Enter');
      await expect(page.getByRole('link', { name: found })).toBeVisible();
    });
  }

  test('search with no match says so and offers the categories', async ({ page }) => {
    await page.goto(sorterUrl + '#/items');
    await page.getByRole('combobox').fill('27e7udjw2');
    await page.getByRole('combobox').press('Enter');
    await expect(page.getByRole('status')).toContainText("We couldn't find any results for that item.");
    await expect(page.getByRole('link', { name: /^Organics/ })).toBeVisible();
  });

  test('a blue box item says who runs recycling', async ({ page }) => {
    await page.goto(sorterUrl + '#/item/cardboard-box');
    await expect(page.getByRole('link', { name: /Circular Materials/ })).toHaveAttribute('target', '_blank');
  });
});

test.describe('recycling centres', () => {
  test.beforeEach(async ({ page }) => { await page.goto(sorterUrl + '#/centres'); });

  test('without an address, every centre is listed and opens its details', async ({ page }) => {
    await expect(page.locator('a.row')).toHaveCount(6);
    await page.getByRole('link', { name: /Heart Lake CRC/ }).click();
    await expect(title(page, 'Heart Lake CRC')).toBeFocused();
    for (const h of ['Hours of operation', 'Accepted items', 'Not accepted', 'Restrictions', 'Charges']) await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  });

  test('with an address, the nearest three come first to last', async ({ page }) => {
    await page.getByRole('combobox').fill('300 city');
    await page.getByRole('option', { name: '300 City Centre Drive, Mississauga' }).click();
    await expect(page.getByRole('heading', { name: 'Nearest locations' })).toBeVisible();
    await expect(page.locator('a.row')).toHaveCount(3);
    const km = (await page.locator('.row__km').allTextContents()).map((t) => Number(t.match(/about (\d+) km/)[1]));
    expect(km).toEqual([...km].sort((a, b) => a - b));
  });

  test('an unknown address says so and still lists the centres', async ({ page }) => {
    await page.getByRole('combobox').fill('1 Nowhere Lane');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('This address is not found.');
    await expect(page.locator('a.row')).toHaveCount(6);
  });

  test('an item leads to the locations', async ({ page }) => {
    await page.goto(sorterUrl + '#/item/batteries');
    await page.getByRole('link', { name: 'View locations' }).click();
    await expect(title(page, 'Recycling centres')).toBeFocused();
  });
});

test('keyboard only: arrows and Enter choose a suggestion, Escape closes the list', async ({ page }) => {
  await page.goto(sorterUrl + '#/items');
  const box = page.getByRole('combobox');
  await box.focus();
  await page.keyboard.type('pump');
  await page.keyboard.press('Escape');
  await expect(box).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.type('k');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('option', { name: 'Pumpkin oil' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('option', { name: 'Pumpkin seeds' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(title(page, 'Pumpkin seeds')).toBeFocused();
});

test('a link straight to an item works, and Back goes home; an unknown link goes home', async ({ page }) => {
  await page.goto(sorterUrl + '#/item/paint');
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(title(page, 'Waste sorter')).toBeVisible();
  await page.goto('about:blank');
  await page.goto(sorterUrl + '#/item/not-a-thing');
  await expect(title(page, 'Waste sorter')).toBeVisible();
});

const screens = ['#/', '#/items', '#/items?q=pumpkin', '#/items?q=zzzz', '#/category/garbage', '#/item/pumpkin', '#/item/artificial-christmas-tree',
  '#/item/cardboard-box', '#/centres', '#/centres?address=a0', '#/centres?q=zzzz', '#/centre/heart-lake'];
for (const hash of screens) {
  test(`accessibility (WCAG A and AA) and no sideways scroll: ${hash}`, async ({ page }) => {
    await page.goto(sorterUrl + hash);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ; ')}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
test('accessibility with the suggestions open', async ({ page }) => {
  await page.goto(sorterUrl + '#/items');
  await page.getByRole('combobox').fill('shoe');
  await expect(page.getByRole('option')).toHaveCount(1);
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
});

test.describe('inside the host page', () => {
  test.beforeEach(async ({ page }) => { await page.goto(hostUrl); });
  const inner = (page) => page.frameLocator('#sorter-frame');
  // The frame is as tall as its content: nothing cut off, no gap left behind.
  async function fits(page) {
    await expect.poll(async () => {
      const content = await inner(page).locator('#sorter').evaluate((n) => n.offsetTop + n.offsetHeight);
      return Math.abs((await page.locator('#sorter-frame').boundingBox()).height - Math.max(content, 200));
    }).toBeLessThanOrEqual(2);
  }

  test('the frame grows and shrinks with each view, at full width and 75%', async ({ page }) => {
    await fits(page);
    const home = (await page.locator('#sorter-frame').boundingBox()).height;
    await inner(page).getByRole('link', { name: /^Yard waste/ }).click();
    await fits(page);
    expect((await page.locator('#sorter-frame').boundingBox()).height).toBeLessThan(home);
    await page.getByLabel('75%').check();
    await fits(page);
  });

  test('opening an item from far down a list shows its top, and Back returns to the row', async ({ page }) => {
    await page.setViewportSize({ width: page.viewportSize().width, height: 500 });
    await inner(page).getByRole('link', { name: /^Garbage/ }).click();
    const last = inner(page).getByRole('link', { name: 'Photographs and pictures' });
    await last.scrollIntoViewIfNeeded();
    await last.click();
    await expect(inner(page).getByRole('heading', { level: 1, name: 'Photographs and pictures' })).toBeInViewport();
    await inner(page).getByRole('button', { name: 'Back' }).click();
    await expect(last).toBeInViewport();
  });

  test("the browser's back button moves back inside the sorter", async ({ page }) => {
    await inner(page).getByRole('link', { name: /^Special/ }).click();
    await inner(page).getByRole('link', { name: 'Paint' }).click();
    await expect(inner(page).getByRole('heading', { level: 1, name: 'Paint' })).toBeVisible();
    await page.evaluate(() => history.back());
    await expect(inner(page).getByRole('heading', { level: 1, name: 'Special' })).toBeVisible();
  });
});

// Two separate tools, each with its own version and release notes. Only the stand-in City side menu links them.
test('the City side menu links the sorter and the calendar', async ({ page }) => {
  test.skip(page.viewportSize().width < 769, 'no side menu below 769px');
  const menu = page.getByRole('navigation', { name: 'Waste and recycling' });
  await page.goto(hostUrl);
  await page.getByLabel('75%').check();
  await menu.getByRole('link', { name: 'Collection schedule' }).click();
  await expect(page.locator('#calendar-frame')).toBeVisible();
  await page.getByLabel('75%').check();
  await menu.getByRole('link', { name: 'Waste sorting' }).click();
  await expect(page.locator('#sorter-frame')).toBeVisible();
});

test('outside the side menu, neither tool links to the other', async ({ page }) => {
  const hrefs = async (file) => {
    await page.goto('file://' + path.join(root, file));
    return page.locator('a:not(.side-nav a)').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  };
  for (const file of ['sorter.html', 'sorter/releases.html']) {
    expect((await hrefs(file)).filter((h) => /calendar|^(\.\.\/)?index\.html|^(\.\.\/)?releases\.html/.test(h))).toEqual([]);
  }
  for (const file of ['index.html', 'releases.html']) expect((await hrefs(file)).filter((h) => /sorter/.test(h))).toEqual([]);
});
