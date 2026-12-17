import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderOrigin } from '../scripts/release.js';

test('live checks target a single Render HTTPS origin without credentials or redirects', () => {
  const host = 'https://lab-chat-example.onrender.com';
  assert.equal(renderOrigin(host + '/'), host);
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
    assert.throws(() => renderOrigin(bad));
});
