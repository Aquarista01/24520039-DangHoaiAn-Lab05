import { test, expect } from '@playwright/test';
import { layout } from './layout.js';
test('signed out landing', async ({ page }) => {
  await layout(page, page.getByRole('heading', { name: 'Room chat' }));
});
function observe(page) {
  const sockets = new Set(),
    events = [],
    errors = [];
  let opened = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('websocket', (s) => {
    opened++;
    sockets.add(s);
    s.on('close', () => sockets.delete(s));
    s.on('framereceived', ({ payload }) => {
      const packet = JSON.parse(payload);
      if (packet.event === 'message') events.push(JSON.parse(packet.data));
    });
  });
  return { sockets, events, errors, opened: () => opened };
}
async function login(p) {
  await p.goto('/');
  const req = p.waitForRequest('**/api/rooms/*/messages');
  await p.getByRole('button', { name: 'Try emulator' }).click();
  await expect(p.getByText('Connected', { exact: true })).toBeVisible({
    timeout: 12000,
  });
  return (await req).headers().authorization;
}
const choose = (p, name) => p.getByRole('button', { name }).click();
async function send(p, text) {
  await p.getByLabel('Message', { exact: true }).fill(text);
  await choose(p, 'Send');
  await expect(p.getByText(text, { exact: true })).toHaveCount(1);
}
test('real sockets, two sessions, isolated insert stream, 21 sends, 50 burst and cleanup', async ({
  page: a,
  browser,
  baseURL,
  request,
}) => {
  test.setTimeout(90000);
  const b = await browser.newPage({ baseURL });
  const left = observe(a),
    right = observe(b);
  const authorization = await login(a);
  await login(b);
  await choose(b, 'Hen Ho Nhung Khong Yeu');
  await expect(
    b.getByRole('heading', { name: 'Hen Ho Nhung Khong Yeu' }),
  ).toBeVisible();
  await expect(b.getByText('Connected', { exact: true })).toBeVisible();
  for (let i = 0; i < 21; i++) await send(a, 'Sample A ' + i);
  await send(b, 'Sample B');
  await expect.poll(() => left.events.length).toBe(21);
  await expect.poll(() => right.events.length).toBe(1);
  expect(left.sockets.size).toBe(1);
  expect(left.opened()).toBe(1);
  expect(left.events.every((m) => m.roomId === 'community-appeal')).toBe(true);
  expect(right.events[0].roomId).toBe('hen-ho-khong-yeu');
  console.log(
    '21 sends, active and opened sockets:',
    left.sockets.size,
    left.opened(),
  );
  const start = Date.now();
  const responses = await Promise.all(
    Array.from({ length: 50 }, (_, i) =>
      request.post('/api/rooms/community-appeal/messages', {
        headers: { authorization },
        data: { text: 'Sample burst ' + i },
      }),
    ),
  );
  expect(responses.every((r) => r.status() === 201)).toBe(true);
  await expect(a.getByRole('listitem')).toHaveCount(71);
  console.log('50 HTTP posts to DOM in ms:', Date.now() - start);
  expect(right.events.length).toBe(1);
  await expect(b.getByRole('listitem')).toHaveCount(1);
  for (let i = 0; i < 6; i++)
    await choose(a, i % 2 ? 'Community Appeal Hub' : 'Hen Ho Nhung Khong Yeu');
  await expect(a.getByText('Connected', { exact: true })).toBeVisible();
  await expect(a.getByRole('listitem')).toHaveCount(71);
  expect(left.opened()).toBe(1);
  await send(a, 'Sample after switches');
  await expect.poll(() => left.events.length).toBe(72);
  expect(new Set(left.events.map((e) => e._id)).size).toBe(72);
  await choose(a, 'Sign out');
  await expect.poll(() => left.sockets.size).toBe(0);
  await expect(a.getByText('Try emulator')).toBeVisible();
  expect([...left.errors, ...right.errors]).toEqual([]);
  await b.close();
});
test('container drawer, focus and touch targets', async ({ page }) => {
  await login(page);
  for (const width of [1440, 768, 600, 375]) {
    await page.setViewportSize({ width, height: 820 });
    const toggle = page.getByRole('button', { name: 'Rooms', exact: true });
    if (width <= 600) {
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    } else await expect(toggle).toBeHidden();
    expect(
      await page
        .locator('button:visible,textarea:visible')
        .evaluateAll((nodes) =>
          nodes.every((n) => n.offsetWidth >= 44 && n.offsetHeight >= 44),
        ),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
test('failed send stays editable and connection recovery backfills a missed insert', async ({
  page,
  request,
}) => {
  test.setTimeout(45000);
  const monitor = observe(page);
  const authorization = await login(page);
  expect((await request.get('/api/health')).status()).toBe(200);
  expect(
    (
      await request.get('/api/rooms', {
        headers: { authorization: 'Bearer invalid' },
      })
    ).status(),
  ).toBe(401);
  const endpoint = '/api/rooms/community-appeal/messages';
  const field = page.getByLabel('Message', { exact: true });
  const sample = 'Sample recover ' + Date.now();
  await page.route('**' + endpoint, async (r) =>
    r.request().method() === 'POST'
      ? r.fulfill({ status: 503, json: { error: 'Unavailable' } })
      : r.continue(),
  );
  await field.fill(sample);
  await choose(page, 'Send');
  await expect(page.getByRole('alert')).toContainText('unconfirmed');
  await expect(field).toHaveValue(sample);
  await expect(page.locator('li p').filter({ hasText: sample })).toHaveCount(0);
  await page.unroute('**' + endpoint);
  await request.post('/test/drop-sockets');
  await expect.poll(() => monitor.sockets.size, { timeout: 10000 }).toBe(0);
  const missed = await request.post(endpoint, {
    headers: { authorization },
    data: { text: sample },
  });
  expect(missed.status()).toBe(201);

  await expect(page.getByText('Connected', { exact: true })).toBeVisible({
    timeout: 20000,
  });
  await expect(page.locator('li p').filter({ hasText: sample })).toHaveCount(1);
  expect(monitor.sockets.size).toBe(1);
});

test('rehearse the opt-in release checks against local services', async ({
  page,
  browser,
  baseURL,
}) => {
  const { exerciseRooms, publicChecks } = await import('../scripts/release.js');
  const other = await browser.newPage({ baseURL });
  try {
    await publicChecks(baseURL);
    await Promise.all([login(page), login(other)]);
    await exerciseRooms(page, other);
  } finally {
    await other.close();
  }
});
