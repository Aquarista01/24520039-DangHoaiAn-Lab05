import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
test('production entry refuses emulator tokens and incomplete configuration', () => {
  for (const [env, reason] of [
    [{ FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' }, 'Emulator forbidden'],
    [{}, 'Missing FIREBASE_PROJECT_ID'],
  ]) {
    const result = spawnSync(process.execPath, ['server/start.js'], {
      env: { SystemRoot: process.env.SystemRoot, ...env },
      encoding: 'utf8',
      timeout: 12000,
    });
    assert.notEqual(result.status, 0);
    assert.ok(result.stderr.includes(reason), result.stderr);
  }
});
test('server secrets stay outside client parameters and Docker context', () => {
  const template = readFileSync('.env.example', 'utf8');
  const docker = readFileSync('Dockerfile', 'utf8');
  for (const key of [
    'PUSHER_SECRET',
    'MONGODB_URI',
    'GOOGLE_APPLICATION_CREDENTIALS',
  ]) {
    assert.ok(template.split(/\r?\n/).includes(key + '='));
    assert.equal(template.includes('VITE_' + key), false);
    assert.equal(docker.includes(key), false);
  }
  assert.ok(docker.includes('/api/health'));
  assert.ok(readFileSync('.dockerignore', 'utf8').startsWith('**'));
});
