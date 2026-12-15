import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateOfflineTurn } from './offlineResponder';

test('evaluateOfflineTurn unlocks weakness and awards high delta on matching keywords', () => {
  const res = evaluateOfflineTurn({
    scenarioId: 'alien_commander',
    playerMessage: 'レーザーのエネルギーコストより地球の税収と観光利益の方が黒字になります！',
    stance: 'logic',
    turn: 1,
    currentPersuasion: 20,
    discoveredWeaknesses: [],
  });

  assert.ok(res.delta >= 20, `expected delta >= 20, got ${res.delta}`);
  assert.equal(res.discoveredWeaknessTag, '銀河経済への実利');
  assert.equal(res.emotion, 'shaken');
});

test('evaluateOfflineTurn penalizes NG triggers', () => {
  const res = evaluateOfflineTurn({
    scenarioId: 'stingy_demon',
    playerMessage: '魔王様はケチだからとにかくお金をください！',
    stance: 'empathy',
    turn: 2,
    currentPersuasion: 30,
    discoveredWeaknesses: [],
  });

  assert.ok(res.delta < 0);
  assert.equal(res.emotion, 'furious');
  assert.equal(res.discoveredWeaknessTag, null);
});

test('evaluateOfflineTurn penalizes repeated identical arguments', () => {
  const res = evaluateOfflineTurn({
    scenarioId: 'ai_judge',
    playerMessage: 'キャッシュクリアと同じ最適化です',
    stance: 'logic',
    turn: 2,
    currentPersuasion: 40,
    discoveredWeaknesses: [],
    previousPlayerMessages: ['キャッシュクリアと同じ最適化です'],
  });

  assert.equal(res.delta, -8);
  assert.equal(res.emotion, 'annoyed');
});
