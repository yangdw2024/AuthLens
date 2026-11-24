import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { readState, clearHistory, record, setRecording, setLanguage } from '../dist/logging/store.js';

test('fresh install, opt-in, concurrent writes, bounds, privacy and deletion', async () => {
  assert.deepEqual(await readState(), { language:'auto', enabled:false, entries:[] });
  assert.equal((await record('accounts')).entries.length, 0);
  await setRecording(true);
  await Promise.all([record('accounts'), record('offline', 'helped'), setLanguage('zh')]);
  const saved = await readState();
  assert.equal(saved.language, 'zh');
  assert.equal(saved.entries.length, 2);
  assert.equal(saved.entries[1].outcome, 'helped');
  await record('a raw unknown value');
  await record('cookies', 'private text');
  const filtered = await readState();
  assert.equal(filtered.entries.length, 3);
  assert.deepEqual(Object.keys(filtered.entries[2]).sort(), ['at', 'issue']);
  await Promise.all(Array.from({length:60}, () => record('challenge', 'unresolved')));
  assert.equal((await readState()).entries.length, 50);
  assert.equal((await clearHistory()).enabled, true);
  assert.equal((await readState()).entries.length, 0);
  await record('mismatch');
  await Promise.all([setRecording(false), record('offline')]);
  assert.deepEqual(await readState(), { language:'zh', enabled:false, entries:[] });
});
