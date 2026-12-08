import { test, expect } from '@playwright/test';
for (const width of [390, 768, 1440]) {
  test(`site works at ${width}px`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:3000');
    await expect(page.locator('h1')).toContainText('seaside');
    await expect(page.locator('a.button')).toHaveCount(2);
    for (const link of await page.locator('a.button').all()) await expect(link).toHaveAttribute('href','https://www.airbnb.co.za/rooms/1835762219959618978?unique_share_id=00f0029e-8910-42f8-b626-20d0e5d6ea14&viralityEntryPoint=1&s=76');
    await expect(page.locator('.villa-stats')).toContainText('10GUESTS MAXIMUM');
    await expect(page.locator('.villa-stats')).toContainText('5½BATHROOMS');
    await expect(page.locator('.villa-stats')).toContainText('5BEDROOMS');
    await expect(page.locator('.amenities')).toContainText('Weekend cleaning is charged separately');
    await page.getByText('How can I book a stay?').click();
    await expect(page.locator('details[open]')).toContainText('Airbnb');
    if (width === 390) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('navigation').getByRole('link', { name: 'The villa', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded','false');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const image of await page.locator('main img').all()) { await image.scrollIntoViewIfNeeded(); await expect.poll(() => image.evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true); }
    await expect(page.locator('.gallery-preview-grid img')).toHaveCount(3);
    await expect(page.locator('#gallery-space')).toHaveCount(0);
    await page.getByRole('link', { name: 'View the full gallery' }).click();
    await expect(page).toHaveURL(/gallery\.html$/);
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

test('photo viewer browses the selected space and restores focus', async ({ page }) => {
  await page.goto('http://127.0.0.1:3000/gallery.html');
  await page.getByLabel('Browse by space').selectOption('bedrooms');
  const firstTile = page.locator('.gallery-photo').first();
  await firstTile.click();
  await expect(page.locator('#photo-position')).toHaveText(/^1 \/ /);
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(page.locator('#photo-position')).toHaveText(/^2 \/ /);
  await expect(page.locator('#photo-viewer img')).toHaveAttribute('src', /bedroom-02/);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#photo-position')).toHaveText(/^1 \/ /);
  await page.keyboard.press('Escape');
  await expect(firstTile).toBeFocused();
});

test('gallery filters by room and loads more photos', async ({ page }) => {
 await page.goto('http://127.0.0.1:3000/gallery.html');
 await expect(page.locator('.gallery-photo')).toHaveCount(12);
 await page.getByRole('button',{name:'Show more photos'}).click();
 await expect(page.locator('.gallery-photo')).toHaveCount(24);
 await page.getByLabel('Browse by space').selectOption('bedrooms');
 await page.getByLabel('Room', { exact:true }).selectOption({ label:'Bedroom 4' });
 await expect(page.locator('.gallery-photo')).toHaveCount(1);
 await expect(page.locator('.gallery-grid')).toContainText('Bedroom 4 · Twin beds and balcony');
 await page.locator('.gallery-photo').click();
 await expect(page.locator('#photo-viewer img')).toHaveAttribute('src',/bedrooms\/04/);
 await page.getByRole('button',{name:'Close photo',exact:true}).click();
 await expect(page.locator('#photo-viewer')).not.toBeVisible();
});
for (const route of ['guests.html','things-to-do.html','restaurants.html','explore.html']) {
 test(`guest page ${route} works on mobile`,async({browser})=>{
  const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('http://127.0.0.1:3000/'+route);expect(response.status()).toBe(200);
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  for(const href of await page.locator('a[href^="/"]').evaluateAll(a=>a.map(x=>x.getAttribute('href')))) {const r=await page.request.get('http://127.0.0.1:3000'+href.split('#')[0]);expect(r.ok()).toBe(true);}
  expect(errors).toEqual([]);await page.screenshot({path:'/tmp/'+route+'.png',fullPage:true});await page.close();
 });
}
test('map, house rules and unavailable forecast are honest', async ({page})=>{
 await page.goto('http://127.0.0.1:3000/guests.html');
 await expect(page.locator('.house-rules')).toContainText('No exceptions.');
 await expect(page.locator('.house-rules')).toContainText('No animals or pets');
 await page.route('**/api/marine-forecast',r=>r.fulfill({status:503,body:'{}'}));
 await page.goto('http://127.0.0.1:3000/explore.html');
 await expect(page.locator('#interactive-map')).toBeVisible();
 await page.locator('.place-buttons').getByRole('button',{name:'Zimbali estate area',exact:true}).click();
 await expect(page.locator('#map-status')).toContainText('approximate area');
 await expect(page.locator('#tide-status')).toContainText('unavailable');
 await expect(page.locator('#tide-table')).toBeEmpty();
});
test('forecast day selection and stale refresh state',async({page})=>{
 let count=0;
 await page.clock.setFixedTime(new Date('2026-12-08T07:00:00Z'));
 await page.route('**/api/marine-forecast',r=>{
  count++;
  if(count>1)return r.fulfill({status:502,body:'{}'});
  return r.fulfill({json:{hourly_units:{sea_level_height_msl:'m'},hourly:{time:['2026-12-08T00:00','2026-12-08T01:00','2026-12-08T02:00','2026-12-09T00:00'],sea_level_height_msl:[0.3,0.6,0.4,0.8]}}});
 });
 await page.goto('http://127.0.0.1:3000/explore.html');
 await expect(page.locator('#tide-status')).toContainText('Live forecast fetched');
 await expect(page.locator('#tide-today')).toContainText('High around 01:00');
 await page.getByText('See the tide forecast by day').click();
 await page.locator('#forecast-day').selectOption('2026-12-09');
 await page.locator('#tide-table summary').click();
 await expect(page.locator('#tide-table')).toContainText('0.80 m');
 await page.locator('#refresh-tides').click();
 await expect(page.locator('#tide-status')).toContainText('may be out of date');
});

test('weather handles a seven-day forecast and a failed refresh', async ({ page }) => {
  let fail = false;
  await page.clock.setFixedTime(new Date('2026-12-08T07:00:00Z'));
  await page.route('**/api/weather-forecast', route => fail
    ? route.fulfill({ status: 502 })
    : route.fulfill({ json: {
        periods: Array.from({ length: 7 }, (_, index) => ({
          time: new Date(Date.UTC(2026, 11, 8 + index, 12)).toISOString(),
          temperature: 25, wind: 5, rain: 1,
        })),
      } }));
  await page.goto('http://127.0.0.1:3000/explore.html');
  await expect(page.locator('.weather-days article')).toHaveCount(7);
  await expect(page.locator('.weather-days article').first()).toContainText('Wind up to 18 km/h');
  await expect(page.locator('.weather-days article').first()).toContainText('Rain forecast');
 await expect(page.locator('#weather-headline')).toContainText('Rain expected');
 await expect(page.locator('#weather-recommendation').getByRole('link')).toHaveAttribute('href', '/restaurants.html#the-market');
  fail = true;
  await page.getByRole('button', { name: 'Refresh weather' }).click();
  await expect(page.locator('#weather-status')).toContainText('Weather refresh failed');
  await expect(page.locator('.weather-days article')).toHaveCount(7);
});

test('house directions use the supplied address', async ({ page }) => {
  await page.goto('http://127.0.0.1:3000/explore.html');
  const directions = await page.getByRole('link', { name: 'Directions to Saltstone' }).getAttribute('href');
  expect(new URL(directions).searchParams.get('destination')).toContain('12 Weavers Pond, Zimbali Beach Estate');
  await page.route('https://maps.google.com/**', route => route.fulfill({ body: 'Google Maps' }));
  await page.getByText('Show the house on Google Maps').click();
  await expect(page.locator('.house-map iframe')).toHaveAttribute('src', /12%20Weavers%20Pond/);
});

test('mobile navigation opens by keyboard and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 650 });
  await page.goto('http://127.0.0.1:3000');
  const menu = page.getByRole('button', { name: 'Open menu' });
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(menu).toBeVisible();
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(nav.getByRole('link')).toHaveCount(6);
  await expect(nav.getByRole('link', { name: 'The villa' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(nav).toBeHidden();
  await menu.click();
  await nav.getByRole('link', { name: 'Where to eat' }).click();
  await expect(page).toHaveURL(/restaurants\.html$/);
  await menu.click();
  await expect(nav.getByRole('link', { name: 'Where to eat' })).toHaveAttribute('aria-current', 'page');
});

test('booking and gallery arrows render with web fonts blocked', async ({ page }) => {
  await page.route(/\.(?:woff2?|ttf)(?:\?|$)/, route => route.abort());
  await page.goto('http://127.0.0.1:3000/gallery.html');

  const booking = page.getByRole('link', { name: 'Book on Airbnb', exact: true });
  const bookingArrow = booking.locator('.site-arrow');
  const galleryArrow = page.locator('.gallery-photo').first().locator('.site-arrow');
  for (const arrow of [bookingArrow, galleryArrow]) {
    await expect(arrow).toBeVisible();
    await expect(arrow).toHaveText('');
    expect(await arrow.evaluate(icon => getComputedStyle(icon, '::before').borderTopStyle)).toBe('solid');
  }
  const before = await bookingArrow.boundingBox();
  await page.reload();
  expect(await bookingArrow.boundingBox()).toEqual(before);
});
