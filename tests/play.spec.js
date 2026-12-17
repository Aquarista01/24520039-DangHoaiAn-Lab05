import { test, expect } from '@playwright/test';
test('static mode keeps manual controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tests/lifecycle.html');
  await expect(page.locator('.ticker span').first()).toHaveCSS(
    'animation-name',
    'none',
  );
  await expect(page.locator('video')).toHaveJSProperty('paused', true);
  await page.getByText('Play video').click();
  await expect(page.locator('video')).toHaveJSProperty('paused', false);
});
