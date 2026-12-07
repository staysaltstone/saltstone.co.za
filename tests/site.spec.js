import { test, expect } from '@playwright/test';
for (const width of [390, 768, 1440]) {
  test(`site works at ${width}px`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:3000');
    await expect(page.locator('h1')).toContainText('seaside');
    await expect(page.locator('a.button')).toHaveCount(2);
    for (const link of await page.locator('a.button').all()) await expect(link).toHaveAttribute('href','https://stay.saltstone.co.za');
    await expect(page.locator('.villa-stats')).toContainText('12');
    await expect(page.locator('.villa-stats')).toContainText('6½');
    await expect(page.locator('.amenities')).toContainText('Weekend cleaning is charged separately');
    await page.getByText('How can I book a stay?').click();
    await expect(page.locator('details[open]')).toContainText('stay.saltstone.co.za');
    if (width === 390) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('navigation').getByRole('link', { name: 'The villa', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded','false');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const image of await page.locator('main img').all()) { await image.scrollIntoViewIfNeeded(); await expect.poll(() => image.evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true); }
    await page.locator('.gallery-photo').first().click();
    await expect(page.locator('#photo-viewer')).toBeVisible();
    await expect(page.locator('#photo-caption')).toHaveText('The pool courtyard');
    await page.keyboard.press('Escape');
    await expect(page.locator('#photo-viewer')).not.toBeVisible();
    expect(errors).toEqual([]);
    await page.goto('http://127.0.0.1:3000');
    await page.locator('main img').evaluateAll(imgs => Promise.all(imgs.map(i => { i.loading = 'eager'; return i.decode(); })));
    await page.screenshot({ path: `/tmp/saltstone-${width}.png`, fullPage: true });
    await page.close();
  });
}
