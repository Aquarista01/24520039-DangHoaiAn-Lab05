import { expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

export function serviceOrigin(value) {
  if (
    !/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:onrender\.com|up\.railway\.app)\/?$/.test(
      value,
    )
  )
    throw Error('Expected one HTTPS Render or Railway service origin.');
  return new URL(value).origin;
}
export async function publicChecks(origin) {
  const get = (path) =>
    fetch(origin + path, {
      redirect: 'error',
      signal: AbortSignal.timeout(90000),
    });
  for (let i = 0; i < 12; i++) {
    const r = await get('/api/health');
    if (r.ok && (await r.json().catch(() => null))?.ok === true) break;
    if (i === 11) throw Error('Service did not become ready');
    await sleep(5000);
  }
  if ((await get('/api/rooms')).status !== 401)
    throw Error('Unexpected room access status');
  if ((await get('/')).status !== 200) throw Error('Cannot load the frontend');
}
export async function exerciseRooms(a, b) {
  const tag = 'Lab05 E2E sample ' + randomUUID().slice(0, 8);
  const primary = tag + ' A',
    secondary = tag + ' B';
  const ready = async (p) =>
    expect(p.getByText('Connected', { exact: true })).toBeVisible({
      timeout: 20000,
    });
  const press = (p, name) => p.getByRole('button', { name }).click();
  const row = (p, text) => p.locator('li p').filter({ hasText: text });
  const send = async (p, text) => {
    await p.getByLabel('Message', { exact: true }).fill(text);
    await press(p, 'Send');
    await expect(row(p, text)).toHaveCount(1, { timeout: 15000 });
  };
  await Promise.all([ready(a), ready(b)]);
  await send(a, primary);
  await expect(row(b, primary)).toHaveCount(1, { timeout: 15000 });
  await press(b, 'Hen Ho Nhung Khong Yeu');
  await ready(b);
  await expect(row(b, primary)).toHaveCount(0);
  await send(b, secondary);
  await press(b, 'Community Appeal Hub');
  await ready(b);
  await expect(row(b, primary)).toHaveCount(1);
  await expect(row(a, secondary)).toHaveCount(0);
  await a.reload();
  await ready(a);
  await expect(row(a, primary)).toHaveCount(1);
  await Promise.all([press(a, 'Sign out'), press(b, 'Sign out')]);
  for (const page of [a, b])
    await expect(
      page.getByRole('heading', { name: 'Room chat' }),
    ).toBeVisible();
}
