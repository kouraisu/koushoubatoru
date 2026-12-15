import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyTurnOutcome,
  calculateRank,
  clampDelta,
  clampPersuasion,
  getPersuasionStage,
  mergeBestRecord,
  validateArgumentInput,
} from './engine';

test('clampPersuasion and clampDelta stay within bounds', () => {
  assert.equal(clampPersuasion(-10), 0);
  assert.equal(clampPersuasion(132), 100);
  assert.equal(clampPersuasion(64.6), 65);
  assert.equal(clampDelta(-99), -25);
  assert.equal(clampDelta(88), 35);
  assert.equal(clampDelta(14), 14);
});

test('applyTurnOutcome handles victory on exact 100 and final turn', () => {
  const win = applyTurnOutcome({
    currentPersuasion: 78,
    currentTurn: 6,
    maxTurns: 6,
    delta: 25,
    discoveredWeaknesses: ['銀河経済への実利'],
    newlyDiscovered: '地球独自の文化資産',
  });

  assert.equal(win.status, 'victory');
  assert.equal(win.nextPersuasion, 100);
  assert.equal(win.hitType, 'critical');
  assert.deepEqual(win.nextWeaknesses, ['銀河経済への実利', '地球独自の文化資産']);
});

test('applyTurnOutcome handles defeat when final turn ends below 100', () => {
  const lose = applyTurnOutcome({
    currentPersuasion: 82,
    currentTurn: 6,
    maxTurns: 6,
    delta: 10,
    discoveredWeaknesses: [],
    newlyDiscovered: null,
  });

  assert.equal(lose.status, 'defeat');
  assert.equal(lose.nextPersuasion, 92);
  assert.equal(lose.nextTurn, 6);
  assert.equal(lose.hitType, 'positive');
});

test('applyTurnOutcome deduplicates weaknesses and advances turn while playing', () => {
  const next = applyTurnOutcome({
    currentPersuasion: 20,
    currentTurn: 1,
    maxTurns: 6,
    delta: -15,
    discoveredWeaknesses: ['ROIと損失回避'],
    newlyDiscovered: 'ROIと損失回避',
  });

  assert.equal(next.status, 'playing');
  assert.equal(next.nextPersuasion, 5);
  assert.equal(next.nextTurn, 2);
  assert.equal(next.hitType, 'penalty');
  assert.deepEqual(next.nextWeaknesses, ['ROIと損失回避']);
});

test('calculateRank grades S, A, B, C, and F accurately', () => {
  assert.equal(
    calculateRank({ victory: true, finalPersuasion: 100, turnsUsed: 3, maxTurns: 6 }),
    'S'
  );
  assert.equal(
    calculateRank({ victory: true, finalPersuasion: 100, turnsUsed: 4, maxTurns: 6 }),
    'A'
  );
  assert.equal(
    calculateRank({ victory: true, finalPersuasion: 100, turnsUsed: 5, maxTurns: 6 }),
    'B'
  );
  assert.equal(
    calculateRank({ victory: true, finalPersuasion: 100, turnsUsed: 6, maxTurns: 6 }),
    'C'
  );
  assert.equal(
    calculateRank({ victory: false, finalPersuasion: 95, turnsUsed: 6, maxTurns: 6 }),
    'F'
  );
});

test('validateArgumentInput rejects blank and overly long arguments', () => {
  assert.equal(validateArgumentInput('   ').valid, false);
  assert.equal(validateArgumentInput('あ').valid, false);
  assert.equal(validateArgumentInput('あ'.repeat(401)).valid, false);
  const ok = validateArgumentInput('  地球のラーメンは最高です  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.cleaned, '地球のラーメンは最高です');
});

test('getPersuasionStage maps thresholds properly', () => {
  assert.equal(getPersuasionStage(0).tone, 'cold');
  assert.equal(getPersuasionStage(35).tone, 'skeptical');
  assert.equal(getPersuasionStage(55).tone, 'wavering');
  assert.equal(getPersuasionStage(88).tone, 'leaning');
  assert.equal(getPersuasionStage(100).tone, 'convinced');
});

test('mergeBestRecord preserves higher rank and fewest winning turns', () => {
  let records = mergeBestRecord({}, 'alien_commander', 'B', 100, 5, 24);
  records = mergeBestRecord(records, 'alien_commander', 'F', 80, 6, 18);
  assert.equal(records['alien_commander'].rank, 'B');
  assert.equal(records['alien_commander'].fewestTurns, 5);
  assert.equal(records['alien_commander'].bestDelta, 24);

  records = mergeBestRecord(records, 'alien_commander', 'S', 100, 3, 35);
  assert.equal(records['alien_commander'].rank, 'S');
  assert.equal(records['alien_commander'].fewestTurns, 3);
  assert.equal(records['alien_commander'].bestDelta, 35);
});
