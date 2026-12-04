import { expect, test } from '@playwright/test';

test('real archive paging and filters isolate the theme control', async ({ page }) => {
  await page.addInitScript(() => { window.themeRenders = 0; });
  await page.route('**/src/components/ThemeToggle.jsx*', async route => {
    const response = await route.fetch();
    const code = await response.text();
    const signature = 'function ThemeToggle() {';
    expect(code).toContain(signature);
    await route.fulfill({ response, body: code.replace(signature, signature + ' window.themeRenders++;') });
  });
  await page.goto('/');
  const theme = page.getByRole('button', { name: 'Light mode' });
  await expect(theme).toBeVisible();
  const before = await page.evaluate(() => window.themeRenders);
  expect(before).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Page 2 of 3')).toBeVisible();
  await page.getByLabel('Player', { exact: true }).selectOption('Kite');
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  expect(await page.evaluate(() => window.themeRenders)).toBe(before);
  await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => window.themeRenders)).toBeGreaterThan(before);
});
