import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Crowd, route, seats, signText, type Room } from '../src/arcade/crowd.ts';

const none = { visits: 0, opens: {} };
const tallyUp = (list: string[]) => list.reduce<Record<string, number>>((all, s) => ({ ...all, [s]: (all[s] ?? 0) + 1 }), {});

test('nobody in, nobody drawn', () => assert.deepEqual(seats(none, none), []));
test('you are not drawn twice', () => assert.deepEqual(seats({ visits: 1, opens: { a: 1 } }, { visits: 1, opens: { a: 1 } }), []));
test('three to a machine, the rest wander', () => assert.deepEqual(tallyUp(seats({ visits: 10, opens: { a: 9, b: 1 } }, none)), { a: 3, b: 1, '': 6 }));
test('never more people than visits, and every machine gets one first', () => assert.deepEqual(tallyUp(seats({ visits: 2, opens: { a: 9, b: 1 } }, none)), { a: 1, b: 1 }));
test('stops drawing at 40', () => assert.equal(seats({ visits: 5000, opens: { a: 900 } }, none).length, 40));

test('the sign', () => {
  assert.equal(signText(none, none), "You're first in");
  assert.equal(signText({ visits: 1, opens: {} }, { visits: 1, opens: {} }), "You're first in");
  assert.equal(signText({ visits: 1, opens: {} }, none), '1 in the last 24 hours');
  assert.equal(signText({ visits: 5000, opens: {} }, none), '5,000 in the last 24 hours');
});

const room: Room = { rows: [300, 478], aisles: [100, 200], left: 12, right: 288, door: { x: 150, y: 130 }, spot: (id, n) => ({ x: id === 'a' ? 50 : 250, y: (id === 'a' ? 300 : 478) + 13 + n }) };

test('changing rows always goes down an aisle', () => {
  const from = room.door, way = route(room, from, room.spot('b', 0), 0);
  let at = from;
  for (const p of way) { if (Math.abs(p.y - at.y) > 60) { assert.equal(p.x, at.x); assert.ok(room.aisles.includes(p.x)); } at = p; }
  assert.deepEqual(at, room.spot('b', 0));
});

test('first load puts people in place, later ones walk in from the door', () => {
  const c = new Crowd(); c.room = room;
  c.sync(['a'], false);
  assert.deepEqual([c.people[0]!.x, c.people[0]!.y], [50, 313]);
  c.sync(['a', 'b'], false);
  assert.deepEqual([c.people[1]!.x, c.people[1]!.y], [150, 130]);
  for (let i = 0; i < 900; i++) c.update(1 / 30, { x: 0, y: 0 }, false);
  assert.deepEqual([c.people[1]!.x, c.people[1]!.y], [250, 491]);
});

test('an open sends someone already here to the machine', () => {
  const c = new Crowd(); c.room = room;
  c.sync(['', ''], false); c.sync(['a', ''], false);
  assert.equal(c.people.length, 2);
  assert.deepEqual(c.people.map((p) => p.seat).sort(), ['', 'a']);
});

test('people leave when the count drops', () => {
  const c = new Crowd(); c.room = room;
  c.sync(['a', '', ''], false); c.sync([''], false);
  for (let i = 0; i < 1800; i++) c.update(1 / 30, { x: 0, y: 0 }, false);
  assert.equal(c.people.length, 1);
});

test('reduced motion: everyone in place, nobody walks or waves', () => {
  const c = new Crowd(); c.room = room;
  c.sync([''], true); c.sync(['b', ''], true);
  const before = c.people.map((p) => [p.x, p.y]);
  for (let i = 0; i < 600; i++) c.update(1 / 30, { x: c.people[0]!.x, y: c.people[0]!.y }, true);
  assert.deepEqual(c.people.map((p) => [p.x, p.y]), before);
  assert.ok(c.people.every((p) => p.wave === 0));
});

test('waves once when you come close', () => {
  const c = new Crowd(); c.room = room; c.sync(['a'], false);
  c.update(0.03, { x: 60, y: 320 }, false); assert.ok(c.people[0]!.wave > 0);
  for (let i = 0; i < 90; i++) c.update(0.03, { x: 60, y: 320 }, false);
  assert.equal(c.people[0]!.wave, 0);
});
