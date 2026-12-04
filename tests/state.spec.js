import { test, expect } from '@playwright/test';

test('pagination isolates theme and dispatch commits while theme propagates', async ({ page }) => {
  await page.route('**/src/components/ThemeToggle.jsx*', async route => {
    const response = await route.fetch();
    const source = await response.text();
    const signature = 'function ThemeToggle() {';
    expect(source).toContain(signature);
    await route.fulfill({response,body:source.replace(signature, signature + ' window.commits.theme += 1;')});
  });
  await page.goto('/tests/isolation.html');
  const theme = page.getByRole('button', { name: 'Light mode' });
  await expect(theme).toHaveAttribute('aria-pressed','false');
  const counts = () => page.evaluate(() => ({ ...window.commits }));
  const before = await counts();
  await page.getByRole('button', {name:'Next page'}).click();
  await expect(page.getByRole('status')).toHaveText('2');
  expect(await counts()).toEqual(before);
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  expect((await counts()).theme).toBeGreaterThan(before.theme);
  expect((await counts()).dispatch).toBe(before.dispatch);
});
