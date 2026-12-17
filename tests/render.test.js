import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { databaseUri } from '../server/databaseUri.js';

const host = 'cluster0.example.mongodb.net';
const prefix = 'mongodb+srv://' + ['lab', 'sample'].join(':') + '@';
const uri =
  prefix + host + '/lab05?retryWrites=true&w=majority&appName=Cluster0';
test('accept a named Atlas database with TLS and reject unsafe options', () => {
  assert.equal(databaseUri(uri), uri);
  for (const bad of [
    uri.replace(host, host + '.invalid'),
    uri.replace('/lab05', '/'),
    uri + '&tls=false',
    uri + '&ssl=false',
    uri + '&tlsInsecure=true',
    uri + '&tlsAllowInvalidCertificates=true',
    uri + '&authMechanism=MONGODB-OIDC',
    uri + '&authMechanismProperties=ENVIRONMENT:test',
    uri + '&%74ls=false',
    uri.replace(host, 'unexpected.net'),
  ]) {
    assert.throws(() => databaseUri(bad));
  }
});
test('Render accepts exactly the public web settings and three server values', async () => {
  const { renderEnvironment } = await import('../scripts/renderEnvironment.js');
  const env = {
    MONGODB_URI: uri,
    PUSHER_SECRET: 'server-only',
    PUSHER_APP_ID: '1',
    PUSHER_KEY: 'client',
    PUSHER_CLUSTER: 'ap1',
    FIREBASE_PROJECT_ID: 'lab05-test',
    VITE_FIREBASE_API_KEY: 'public',
    VITE_FIREBASE_APP_ID: 'app',
    VITE_FIREBASE_AUTH_DOMAIN: 'lab05-test.firebaseapp.com',
  };
  const publicConfig = renderEnvironment(env);
  assert.equal(publicConfig.VITE_PUSHER_KEY, 'client');
  assert.equal(publicConfig.VITE_FIREBASE_PROJECT_ID, 'lab05-test');
  assert.equal(Object.keys(publicConfig).length, 6);
  assert.ok(Object.keys(publicConfig).every((k) => k.startsWith('VITE_')));
  assert.ok(!JSON.stringify(publicConfig).includes('server-only'));
  for (const key of Object.keys(env))
    assert.throws(() => renderEnvironment({ ...env, [key]: '' }));
  assert.throws(() =>
    renderEnvironment({ ...env, VITE_API_BASE_URL: 'https://other.invalid' }),
  );
  assert.throws(() =>
    renderEnvironment({
      ...env,
      FIREBASE_AUTH_EMULATOR_HOST: 'localhost:9099',
    }),
  );
  const blueprint = readFileSync('render.yaml', 'utf8').replaceAll('\r', '');
  assert.match(blueprint, /plan: free/);
  assert.match(blueprint, /branch: hw3-realtime-chat/);
  assert.match(blueprint, /healthCheckPath: \/api\/health/);
  for (const key of Object.keys(env))
    assert.ok(blueprint.includes('key: ' + key + '\n        sync: false'));
});
