import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Railway probes the chat server and only passes web settings into the image build', () => {
  const { build, deploy } = JSON.parse(readFileSync('railway.json', 'utf8'));
  assert.equal(build.builder, 'DOCKERFILE');
  assert.equal(deploy.healthcheckPath, '/api/health');
  assert.equal(deploy.restartPolicyType, 'ON_FAILURE');
  assert.ok(deploy.restartPolicyMaxRetries <= 3);
  assert.equal(deploy.startCommand, undefined);
  const docker = readFileSync(build.dockerfilePath, 'utf8');
  const args = [...docker.matchAll(/^ARG\s+(\w+)/gm)].map((m) => m[1]);
  assert.deepEqual(args.sort(), [
    'VITE_API_BASE_URL',
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_APP_ID',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_PUSHER_CLUSTER',
    'VITE_PUSHER_KEY',
  ]);
  assert.match(docker, /^CMD \["node","server\/start.js"\]$/m);
  assert.ok(
    !docker.includes('PUSHER_SECRET') && !docker.includes('MONGODB_URI'),
  );
});
