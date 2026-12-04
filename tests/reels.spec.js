import { test, expect } from '@playwright/test';

test('starts and stops real media across rapid snap navigation', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const cards = page.getByRole('article');
  const first = cards.nth(0);
  const last = cards.nth(2);
  await expect.poll(() => first.locator('video').evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await first.getByRole('button', { name: 'Pause video' }).click();
  await expect.poll(() => first.locator('video').evaluate(v => v.paused)).toBe(true);
  await first.getByRole('button', { name: 'Play video' }).click();
  await first.getByRole('button', { name: 'Unmute video' }).click();
  await expect(first.locator('video')).toHaveJSProperty('muted', false);
  await cards.nth(1).evaluate(el => el.scrollIntoView());
  await last.evaluate(el => el.scrollIntoView());
  await expect.poll(() => last.locator('video').evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await expect.poll(() => page.locator('video').evaluateAll(videos => videos.filter(v => !v.paused).length)).toBe(1);
  await expect(first.locator('video')).toHaveJSProperty('paused', true);
  await expect(last.getByRole('button', { name: 'Endorse' })).toBeEnabled();
  await last.getByRole('button', { name: 'Endorse' }).click();
  await expect(last.getByLabel('Endorsements')).toHaveText('3');
  expect(errors).toEqual([]);
});

test('reduced-motion preference disables ticker motion and autoplay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const ticker = page.locator('.ticker-track').first();
  await expect(ticker).toHaveCSS('animation-name', 'none');
  await expect(page.locator('video').first()).toHaveJSProperty('paused', true);
  await page.getByRole('button', { name: 'Play video' }).first().click();
  await expect.poll(() => page.locator('video').first().evaluate(v => v.currentTime)).toBeGreaterThan(0);
});

test('ticker repeats a complete telemetry line and exposes it once to assistive technology', async ({ page }) => {
  await page.goto('/');
  const track = page.locator('.ticker-track').first();
  const copies = track.locator('span');
  await expect(copies).toHaveCount(2);
  await expect(copies.nth(1)).toHaveAttribute('aria-hidden', 'true');
  expect(await copies.nth(1).innerText()).toEqual(await copies.nth(0).innerText());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(copies.nth(1)).toBeHidden();
  await expect(copies.nth(0)).toBeVisible();
});
