import base from './playwright.config.js';

export default {
  ...base,
  testMatch: '**/sprint2.spec.js',
  webServer: [
    { command: 'node scripts/sprintDb.js', cwd: './server', url: 'http://127.0.0.1:4280/api/v2/reels', timeout: 180000 },
    base.webServer
  ]
};
