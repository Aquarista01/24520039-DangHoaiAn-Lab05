import { chromium } from '@playwright/test';

const browser = await chromium.launch({
  channel: process.platform === 'win32' ? 'msedge' : undefined,
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(process.argv[2] || 'http://127.0.0.1:5173');
  const video = page.locator('video').first();
  await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0.5);
  const samples = await video.evaluate(async media => {
    const sample = () => new Promise((resolve, reject) => {
      let first;
      let callbacks = 0;
      let callbackId;
      const timeout = setTimeout(() => {
        media.cancelVideoFrameCallback(callbackId);
        reject(new Error('Timed out waiting for visible video frames.'));
      }, 12000);
      function frame(now, metadata) {
        first ??= { time: now, count: metadata.presentedFrames };
        const seconds = (now - first.time) / 1000;
        if (seconds >= 5) {
          clearTimeout(timeout);
          const submitted = metadata.presentedFrames - first.count;
          resolve({ seconds, submitted, callbacks, rate: submitted / seconds });
          return;
        }
        callbacks++;
        callbackId = media.requestVideoFrameCallback(frame);
      }
      callbackId = media.requestVideoFrameCallback(frame);
    });
    const result = [];
    for (let i = 0; i < 3; i++) result.push(await sample());
    return result;
  });
  console.log('Headless Chromium ' + browser.version() + ' · 390 × 844 CSS pixels · one visible reel');
  for (const [i,s] of samples.entries()) {
    console.log('Window ' + (i+1) + ': ' + s.submitted + ' submitted frames / ' +
      s.seconds.toFixed(4) + ' s = ' + s.rate.toFixed(2) + ' frames/s; ' + s.callbacks + ' callback intervals');
  }
} finally {
  await browser.close();
}
