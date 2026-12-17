import { test, expect } from '@playwright/test';
import { layout } from './layout.js';
test('archive, rapid scrolling, media isolation and petition', async ({
  page,
}) => {
  await page.route('**/src/hooks/useReelPlayback.js*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /(function useReelPlayback\([^)]*\)\s*\{)/,
      '$1 window.playerRenders=(window.playerRenders||0)+1;',
    );
    await route.fulfill({ response, body });
  });
  const videos = page.locator('video');
  await layout(page, videos.first());
  await expect(videos).toHaveCount(3);
  await expect(videos.first()).toHaveJSProperty('paused', false);
  await page.evaluate(() => {
    for (const i of [2, 0, 1, 0, 2])
      document.querySelector('.feed').scrollTop = i * innerHeight;
  });
  await expect(videos.last()).toHaveJSProperty('paused', false);
  expect(
    await videos.evaluateAll((v) => v.filter((x) => !x.paused).length),
  ).toBe(1);
  await page.getByLabel('Player').selectOption('TanVuu');
  await page.getByLabel('Stage').selectOption('Semifinal');
  await expect(page.getByText('No matching reels.')).toBeVisible();
  await page.getByText('All evidence').click();
  await page.getByLabel('Voter code').fill('x'.repeat(64));
  await expect(videos.first()).toHaveJSProperty('paused', false);
  await page.evaluate(() => (window.node = document.querySelector('video')));
  const renders = await page.evaluate(() => window.playerRenders);
  expect(renders).toBeGreaterThan(0);
  await page
    .getByRole('button', { name: 'Endorse', exact: true })
    .first()
    .click();
  await expect(page.getByText('1 signature')).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        window.node === document.querySelector('video') && !window.node.paused,
    ),
  ).toBe(true);
  expect(await page.evaluate(() => window.playerRenders)).toBe(renders);
  await page.reload();
  await page.getByLabel('Voter code').fill('x'.repeat(64));
  await page
    .getByRole('button', { name: 'Endorse', exact: true })
    .first()
    .click();
  await expect(page.getByText('Already endorsed.')).toBeVisible();
});
test('failed fetch is recoverable', async ({ page }) => {
  await page.route('**/api/v2/reels', (route) =>
    route.fulfill({ status: 500, json: { error: 'Offline' } }),
  );
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Archive unavailable');
  await page.unroute('**/api/v2/reels');
  await page.getByText('Retry').click();
  await expect(page.locator('video')).toHaveCount(3);
});
