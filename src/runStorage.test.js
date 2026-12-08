import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRunSave } from './runStorage.js';

test('run save parsing retains run progress, art, and placed stamps', () => {
  const saved = {
    version: 1,
    game: { day: 8, warden: {}, resources: {}, companions: [], nodes: [] },
    placedStamps: [{ id: 'stamp-1', slotKey: 'stamp_cabin', gx: 4, gy: 5, gw: 3, gh: 3 }],
    customUnitArt: { stamp_cabin: 'data:image/png;base64,abc' },
  };

  assert.deepEqual(parseRunSave(JSON.stringify(saved)), saved);
});

test('run save parsing rejects unsupported or incomplete saves', () => {
  assert.throws(() => parseRunSave('{"version":2}'), /unsupported version/i);
});
