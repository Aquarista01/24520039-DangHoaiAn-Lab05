import { chromium, expect } from '@playwright/test';
import { serviceOrigin, publicChecks, exerciseRooms } from './release.js';
const origin = serviceOrigin(process.argv[2]);
const write = process.argv[3] === '--write-samples';
await publicChecks(origin);
const browser = await chromium.launch({
  channel: process.platform === 'win32' ? 'msedge' : undefined,
  headless: !write,
});
try {
  const open = async () => {
    const page = await browser.newPage({
      viewport: { width: 1152, height: 800 },
    });
    await page.goto(origin);
    if (new URL(page.url()).origin !== origin) throw Error('Unexpected origin');
    await expect(
      page.getByRole('button', { name: 'Continue with Google' }),
    ).toBeEnabled({ timeout: 15000 });
    return page;
  };
  const a = await open();
  console.log(
    'Public checks passed. Health ready, rooms protected, Google button enabled.',
  );
  if (write) {
    const b = await open();
    for (const page of [a, b]) {
      await page.bringToFront();
      console.log(
        'Sign in manually with a dedicated Google test account in this window.',
      );
      await page
        .getByText('Connected', { exact: true })
        .waitFor({ timeout: 300000 });
    }
    await exerciseRooms(a, b);
    console.log(
      'Two-session delivery, room switch, persistence and logout passed.',
    );
  }
} finally {
  await browser.close();
}
