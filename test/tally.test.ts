import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Tally } from '../worker/tally.ts';

const HOUR = 36e5, start = 500_000 * HOUR;
function fresh() {
  const db = new DatabaseSync(':memory:');
  const tally = new Tally((sql, ...args) => db.prepare(sql).all(...args) as Record<string, unknown>[]);
  return { db, tally };
}

test('an empty room', () => assert.deepEqual(fresh().tally.totals(start), { visits: 0, robots: 0, opens: {} }));

test('adds up visits and opens across hours', () => {
  const { tally } = fresh();
  tally.add('visit', start); tally.add('visit', start); tally.add('visit', start + 3 * HOUR); tally.add('tidebreak', start + HOUR); tally.add('robot', start);
  assert.deepEqual(tally.totals(start + 3 * HOUR), { visits: 3, robots: 1, opens: { tidebreak: 1 } });
});

test('forgets an hour once it is a day old, and deletes it', () => {
  const { db, tally } = fresh();
  tally.add('visit', start);
  assert.equal(tally.totals(start + 23 * HOUR).visits, 1);
  assert.equal(tally.totals(start + 24 * HOUR).visits, 0);
  assert.equal(tally.prune(start + 23 * HOUR), true);
  assert.equal(tally.prune(start + 24 * HOUR), false);
  assert.equal(db.prepare('SELECT * FROM counts').all().length, 0);
});

test('stores nothing but hour, kind and count', () => {
  const { db, tally } = fresh();
  tally.add('visit', start);
  assert.deepEqual({ ...db.prepare('SELECT * FROM counts').get() }, { hour: 500_000, kind: 'visit', n: 1 });
});
