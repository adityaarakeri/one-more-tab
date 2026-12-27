import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Limiter } from '../worker/limit.ts';

test('allows so many a minute, each key on its own', () => {
  const l = new Limiter();
  assert.deepEqual([0, 1, 2, 3].map((t) => l.allow('a', 3, t)), [true, true, true, false]);
  assert.equal(l.allow('b', 3, 4), true);
  assert.equal(l.allow('a', 3, 59_999), false);
  assert.equal(l.allow('a', 3, 60_000), true);
});
test('forgets addresses after a minute', () => {
  const l = new Limiter(); l.allow('a', 1, 0); l.allow('b', 1, 0); l.allow('c', 1, 60_000);
  assert.equal(l.size, 1);
});
