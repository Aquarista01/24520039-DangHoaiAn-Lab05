import assert from 'node:assert/strict';
import test from 'node:test';
import { appReducer } from '../src/context/appReducer.js';
import { initialState } from '../src/context/initialState.js';

const act = (state, type, payload) => appReducer(state, { type, payload });
test('defaults and all navigation transitions', () => {
  assert.equal(initialState.theme, 'dark');
  assert.equal(initialState.activeTab, 'reels');
  assert.ok(Array.isArray(initialState.evidenceList));
  assert.equal(act(initialState, 'TOGGLE_THEME').theme, 'light');
  assert.equal(act({...initialState, theme:'light'}, 'TOGGLE_THEME').theme, 'dark');
  assert.equal(act(initialState, 'SET_THEME', 'light').theme, 'light');
  assert.equal(act(initialState, 'SET_ACTIVE_TAB', 'archive').activeTab, 'archive');
  const page = act(initialState, 'SET_PAGE', 3);
  assert.equal(page.currentPage, 3);
  for (const [type, key, value] of [['SET_FILTER_TAG','filterTag','Recovery'],['SET_PLAYER_FILTER','playerFilter','Kite'],['SET_PAGE_SIZE','pageSize',3]]) {
    const next = act(page, type, value);
    assert.equal(next[key], value);
    assert.equal(next.currentPage, 1);
  }
  assert.equal(act(page, 'SET_PAGE', -1), page);
  assert.equal(act(page, 'UNKNOWN'), page);
});
test('replaying an endorsement preserves frozen inputs and unrelated identities', () => {
  const rows = Object.freeze([Object.freeze({_id:'a', endorsements:0}), Object.freeze({_id:'b', endorsements:4})]);
  const state = Object.freeze(act(initialState, 'SET_EVIDENCE_LIST', rows));
  const action = Object.freeze({type:'UPDATE_ENDORSEMENT',payload:Object.freeze({_id:'a', endorsements:7})});
  const next = appReducer(state, action);
  assert.deepEqual(appReducer(state, action), next);
  assert.equal(next.evidenceList[0].endorsements, 7);
  assert.equal(rows[0].endorsements, 0);
  assert.equal(next.evidenceList[1], rows[1]);
});
