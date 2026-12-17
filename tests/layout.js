import { test, expect } from '@playwright/test';
export async function layout(page, ready) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/');
  await expect(ready).toBeVisible();
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(
      await page
        .locator('button:visible,select:visible,input:visible,textarea:visible')
        .evaluateAll((els) =>
          els
            .filter((e) => e.offsetHeight < 44 || e.offsetWidth < 44)
            .map((e) => e.outerHTML),
        ),
    ).toEqual([]);
  }
  expect(errors).toEqual([]);
}
