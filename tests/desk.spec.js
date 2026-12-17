import { test, expect, chromium } from '@playwright/test';
import { layout } from './layout.js';
test('manual workflow: inspect, cancel, reject and stage', async ({ page }) => {
  await layout(page, page.getByText('Evidence copilot'));
  await expect(page.getByText(/WebMCP · /)).toBeVisible();
  await page.getByText('t01 · TanVuu').click();
  await expect(page.getByText(/Missing evidence/).first()).toBeVisible();
  await page.getByText('draftCommunityAppeal', { exact: true }).click();
  const run = page.getByRole('button', { name: 'Review draft' });
  await run.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText('No draft staged.')).toBeVisible();
  await run.click();
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(page.getByText('No draft staged.')).toBeVisible();
  await run.click();
  await page.getByText('Approve draft').click();
  await expect(page.getByText(/Please review TanVuu/)).toBeVisible();
});
test('real experimental browser registers three, reads, blocks unattended writes and cleans up', async ({
  baseURL,
}) => {
  const browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    args: ['--enable-features=WebMCPTesting', '--enable-blink-features=WebMCP'],
  });
  try {
    const p = await browser.newPage();
    await p.goto(baseURL);
    test.skip(
      !(await p.evaluate(() => !!document.modelContext?.getTools)),
      'Native discovery unavailable',
    );
    await expect(p.getByText(/Registered · 3 tools/)).toBeVisible();
    const result = await p.evaluate(async () => {
      const api = document.modelContext;
      const tools = await api.getTools();
      const results = {};
      for (const t of tools) {
        const args = { reelId: 'h01' };
        if (t.name === 'draftCommunityAppeal')
          args.verifiedData = {
            fps: 60,
            verticalRecoilDeg: 14.2,
            syncOffsetMs: 0,
          };
        const value = await api.executeTool(t, args);
        results[t.name] = typeof value === 'string' ? JSON.parse(value) : value;
      }
      return results;
    });
    console.log('Native results', result);
    expect(Object.keys(result)).toHaveLength(3);
    expect(result.queryEvidenceTelemetry.data.fps).toBe(60);
    expect(result.compareBanTimeline.data.deltaMs).toBe(1500);
    expect(result.draftCommunityAppeal.ok).toBe(false);
    await p.getByText('Disable tools').click();
    await expect
      .poll(() =>
        p.evaluate(async () => (await document.modelContext.getTools()).length),
      )
      .toBe(0);
  } finally {
    await browser.close();
  }
});
