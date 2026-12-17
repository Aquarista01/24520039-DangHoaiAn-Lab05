import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serviceOrigin } from '../scripts/release.js';

test('live checks target a single Render HTTPS origin without credentials or redirects', () => {
  const host = 'https://lab-chat-example.onrender.com';
  assert.equal(serviceOrigin(host + '/'), host);
  for (const bad of [
    'http://lab-chat-example.onrender.com',
    host + '.invalid',
    host + '/anything',
    host + '?token=test',
    host + ':9099',
    'https://user@lab-chat-example.onrender.com',
    'https://localhost',
    'https://onrender.com',
  ])
    assert.throws(() => serviceOrigin(bad));
});

test('live checks allow Railway service origins only on the exact public suffix', () => {
  const host = 'https://lab-chat-production-a132.up.railway.app';
  assert.equal(serviceOrigin(host + '/'), host);
  for (const bad of [
    'http://lab.up.railway.app',
    'https://up.railway.app',
    'https://a.b.up.railway.app',
    'https://lab.railway.app',
    'https://user@lab.up.railway.app',
    host + '.invalid',
    host + ':443',
    host + '/api',
    host + '#fragment',
    host + '?secret=example',
  ])
    assert.throws(() => serviceOrigin(bad));
});
