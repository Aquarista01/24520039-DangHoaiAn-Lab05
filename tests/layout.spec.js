import { test, expect } from '@playwright/test';

for (const width of [375, 768, 1440]) {
  test('layout and control sizes at ' + width, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 820 });
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    const geometry = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      undersized: Array.from(document.querySelectorAll('button,select,input')).filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width < 44 || rect.height < 44;
      }).map(el => el.textContent)
    }));
    expect(geometry.width).toBeLessThanOrEqual(width);
    expect(geometry.undersized).toEqual([]);
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus-visible')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}
