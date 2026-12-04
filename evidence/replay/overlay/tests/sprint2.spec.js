import { test, expect } from '@playwright/test';
import mongoose from '../server/node_modules/mongoose/index.js';

const api = 'http://127.0.0.1:4280/api/v2/reels';
test('Endorse persists once and refresh reconciles an ambiguous network result', async ({ page, request }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const list = await (await request.get(api)).json();
  const row = list[0];
  const db = await mongoose.createConnection('mongodb://127.0.0.1:28256/lab05_sprint').asPromise();
  const stored = async () => (await db.collection('evidencereels').findOne({ _id: new mongoose.Types.ObjectId(row._id) })).endorsements;
  try {
    await page.goto('/');
    const card = page.getByRole('article', { name: row.title, exact: true });
    const count = card.getByLabel('Endorsements');
    await expect(count).toHaveText(String(row.endorsements));
    const button = card.getByRole('button', { name: 'Endorse', exact: true });
    const direct = page.waitForResponse(r => r.url() === api + '/' + row._id + '/endorse' && r.request().method() === 'PATCH');
    await button.click();
    const confirmed = await direct;
    expect(confirmed.status()).toBe(200);
    expect((await confirmed.json()).endorsements).toBe(row.endorsements + 1);
    await expect(count).toHaveText(String(row.endorsements + 1));
    expect(await stored()).toBe(row.endorsements + 1);
    let release;
    const delivery = new Promise(resolve => { release = resolve; });
    let calls = 0;
    await page.route('**/endorse', async route => {
      calls++;
      await delivery;
      await route.fulfill({ response: await route.fetch() });
    });
    await button.click();
    await expect(card.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Refresh counts' })).toBeDisabled();
    await card.getByRole('button', { name: 'Saving…' }).evaluate(el => el.click());
    release();
    await expect(count).toHaveText(String(row.endorsements + 2));
    expect(calls).toBe(1);
    expect(await stored()).toBe(row.endorsements + 2);
    await page.unroute('**/endorse');
    await page.route('**/endorse', async route => {
      calls++;
      expect((await route.fetch()).status()).toBe(200);
      await route.abort('failed');
    });
    await button.click();
    await expect(card.getByRole('alert')).toContainText('Could not confirm');
    expect(calls).toBe(2);
    expect(await stored()).toBe(row.endorsements + 3);
    await page.getByRole('button', { name: 'Refresh counts' }).click();
    await expect(count).toHaveText(String(row.endorsements + 3));
    const second = page.getByRole('article').nth(1);
    await second.evaluate(el => el.scrollIntoView());
    await expect.poll(() => second.locator('video').evaluate(v => v.currentTime)).toBeGreaterThan(0);
    await expect(card.locator('video')).toHaveJSProperty('paused', true);
    await page.unroute('**/endorse');
    await page.route('**/endorse', route => route.fulfill({ status: 500, body: '{}' }));
    await second.getByRole('button', { name: 'Endorse', exact: true }).click();
    await expect(second.getByRole('alert')).toContainText('Could not confirm');
    expect(errors).toEqual([]);
  } finally { await db.close(); }
});

test('list failure, empty state and recovery', async ({ page }) => {
  await page.route('**/api/v2/reels', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Unable to load');
  await page.unroute('**/api/v2/reels');
  await page.route('**/api/v2/reels', route => route.fulfill({ json: [] }));
  await page.getByRole('button', { name: 'Refresh counts' }).click();
  await expect(page.getByRole('status')).toHaveText('No reels available.');
  await page.unroute('**/api/v2/reels');
  await page.getByRole('button', { name: 'Refresh counts' }).click();
  await expect(page.getByRole('article')).toHaveCount(15);
});
