import assert from 'node:assert/strict';
import test from 'node:test';
import { deriveArchive } from '../src/archive.js';
import { evidence } from '../src/data/evidence.js';

const page = (props = {}) => deriveArchive({evidenceList:evidence, currentPage:1, pageSize:6, ...props});
test('boundaries, invalid and out-of-range pages', () => {
  assert.deepEqual(page().visibleItems, evidence.slice(0,6));
  assert.deepEqual(page({currentPage:2}).visibleItems, evidence.slice(6,12));
  assert.deepEqual(page({currentPage:999}).visibleItems, evidence.slice(12));
  for (const value of [0,-1,NaN,Infinity,1.5,'bad']) assert.equal(page({currentPage:value}).currentPage,1);
  assert.equal(page({pageSize:0}).pageSize,6);
  assert.equal(page({pageSize:3}).totalPages,5);
});
test('intersect filters and handle empty or short datasets', () => {
  const original = structuredClone(evidence);
  const view = page({playerFilter:'Kite',filterTag:'Tracking',currentPage:5});
  assert.ok(view.visibleItems.length > 0);
  assert.ok(view.visibleItems.every(i => i.tag === 'Tracking' && i.player === 'Kite'));
  assert.equal(view.currentPage,1);
  assert.deepEqual(page({evidenceList:[]}).visibleItems,[]);
  assert.equal(page({filterTag:'unmatched'}).totalPages,1);
  assert.equal(page({evidenceList:evidence.slice(0,1)}).visibleItems.length,1);
  assert.deepEqual(evidence, original);
});
