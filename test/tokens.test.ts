import { test } from 'node:test';
import assert from 'node:assert/strict';
import { address, choices, clue, START, turn, turns, vault } from '../src/data/tokens.ts';

const all = turns(), byAddress = new Map(all.map((t) => [address(t.before, t.took), t]));

test('every link leads to a legal position that has a page', () => {
  for (const took of choices(START)) assert.ok(byAddress.has(address(START, took)));
  for (const t of all) {
    assert.ok(t.took >= 1 && t.took <= 3 && t.left === t.before - t.took && t.left >= 0);
    if (t.left) assert.ok(t.reply >= 1 && t.reply <= 3 && t.after === t.left - t.reply && t.after >= 0);
    if (!t.end) for (const took of choices(t.after)) assert.ok(byAddress.has(address(t.after, took)));
  }
});
test('leaving a multiple of 4 always wins', () => {
  let left = START, last;
  while (left) { last = turn(left, left % 4); left = last.after; }
  assert.equal(last!.end, 'won');
});
test('a careless player loses', () => {
  let left = START, last;
  while (left) { last = turn(left, 1 + (left === START ? 1 : 0)); left = last.after; }
  assert.equal(last!.end, 'lost');
});
test('the clue does not give the address away', () => {
  assert.equal(vault, '/robots/vault/63');
  assert.ok(!clue.includes('63'));
});
