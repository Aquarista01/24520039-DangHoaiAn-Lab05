import { test, expect } from '@playwright/test';

test('honors a manual pause on the same visible reel after tab focus returns', async ({
  page,
}) => {
  await page.goto('/tests/lifecycle.html');
  const card = page.getByRole('article').first();
  await card.getByRole('button', { name: 'Pause video' }).click();
  await expect(card.locator('video')).toHaveJSProperty('paused', true);
  await page.evaluate(() => {
    let hidden = true;
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => hidden,
    });
    document.dispatchEvent(new Event('visibilitychange'));
    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(card.locator('video')).toHaveJSProperty('paused', true);
});

test('threshold, policy rejection, manual retry and unmount cleanup', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.probes = [];
    window.IntersectionObserver = class {
      constructor(callback, options) {
        this.callback = callback;
        this.threshold = options.threshold;
        window.probes.push(this);
      }
      observe(target) {
        this.target = target;
      }
      disconnect() {
        this.closed = true;
      }
    };
    window.attempts = 0;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (++window.attempts === 1)
        return Promise.reject(new DOMException('Policy', 'NotAllowedError'));
      return play.call(this);
    };
  });
  await page.goto('/tests/lifecycle.html');
  const card = page.getByRole('article');
  const sample = (ratio, intersects) =>
    page.evaluate(
      ([ratio, intersects]) => {
        const observer = window.probes.find((p) => !p.closed);
        observer.callback([
          {
            target: observer.target,
            isIntersecting: intersects,
            intersectionRatio: ratio,
          },
        ]);
      },
      [ratio, intersects],
    );
  await expect(card).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() =>
        window.probes.some((p) => !p.closed && p.threshold === 0.75),
      ),
    )
    .toBe(true);
  await sample(0.74, true);
  await sample(0.99, false);
  expect(await page.evaluate(() => window.attempts)).toBe(0);
  await sample(0.75, true);
  await expect(
    card.getByRole('status').filter({ hasText: 'Playback paused' }),
  ).toBeVisible();
  await card.getByRole('button', { name: 'Play video' }).click();
  await expect(card.locator('video')).toHaveJSProperty('paused', false);
  await sample(0.74, true);
  await expect(card.locator('video')).toHaveJSProperty('paused', true);
  await sample(0.8, true);
  await expect(card.locator('video')).toHaveJSProperty('paused', false);
  await page.evaluate(() => {
    window.lastVideo = document.querySelector('video');
  });
  await page.getByRole('button', { name: 'Close feed' }).click();
  await expect(card).toHaveCount(0);
  expect(
    await page.evaluate(
      () => window.probes.every((p) => p.closed) && window.lastVideo.paused,
    ),
  ).toBe(true);
});
