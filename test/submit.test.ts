import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { clean, INSERT, linkKey, MAX_WAITING, TABLE } from '../worker/submit.ts';
import { readFileSync } from 'node:fs';
import { entry, format } from '../scripts/entry.mjs';

const good = { url: 'https://Example.com/play/', title: ' My   Game ', blurb: 'Drive a boat.', controls: 'Keyboard', handle: '@some_dev' };
const fail = (over: object) => { const r = clean({ ...good, ...over }); assert.ok('field' in r); return r.field; };

test('tidies a good submission', () => assert.deepEqual(clean(good), { url: 'https://example.com/play/', title: 'My Game', blurb: 'Drive a boat.', controls: 'Keyboard', handle: 'some_dev' }));
test('the handle is optional', () => { const r = clean({ ...good, handle: '' }); assert.ok('handle' in r); assert.equal(r.handle, ''); });
test('only real https links', () => {
  for (const url of ['http://a.com', 'javascript:alert(1)', 'https://localhost/x', 'https://127.0.0.1/', 'https://[::1]/', 'https://me:pw@a.com', 'nope', '', 5, 'https://a.com/' + 'x'.repeat(400)]) assert.equal(fail({ url }), 'url');
});
test('names the field that is wrong', () => {
  assert.equal(fail({ title: '' }), 'title'); assert.equal(fail({ title: 'x'.repeat(61) }), 'title');
  assert.equal(fail({ blurb: 'x'.repeat(201) }), 'blurb'); assert.equal(fail({ controls: undefined }), 'controls'); assert.equal(fail({ handle: 'not a handle' }), 'handle');
  assert.ok('field' in clean(null)); assert.ok('field' in clean('text'));
});
test('strips control characters, which could mess with a terminal', () => { const r = clean({ ...good, title: 'A\u001b[31mB\u202e' }); assert.ok('title' in r); assert.equal(r.title, 'A [31mB'); });
test('the same page counts as the same link', () => {
  assert.equal(linkKey('https://www.example.com/play/#top'), linkKey('https://example.com/play'));
  assert.notEqual(linkKey('https://example.com/a'), linkKey('https://example.com/A'));
  assert.notEqual(linkKey('https://example.com/?g=1'), linkKey('https://example.com/?g=2'));
});
test('no duplicates, and the pile has a limit', () => {
  const db = new DatabaseSync(':memory:'); db.exec(TABLE);
  const put = (n: number) => Number(db.prepare(INSERT).run(`k${n}`, 'u', 't', 'b', 'c', '', '2026-12-27').changes);
  assert.equal(put(0), 1); assert.equal(put(0), 0);
  for (let i = 1; i < MAX_WAITING; i++) assert.equal(put(i), 1);
  assert.equal(put(MAX_WAITING), 0);
});

test('accepting builds a list entry that fits a cabinet', () => {
  const row = { url: 'https://a.com/', title: 'Crate: The Extremely Long Game!', blurb: 'b', controls: 'c' };
  const e = entry(row, [], 'race', '2026-12-27');
  assert.equal(e.id, 'crate-the-extremely-long-game'); assert.equal(e.kind, 'race'); assert.equal(e.added, '2026-12-27');
  assert.ok(e.cabinet.marquee.length >= 1 && e.cabinet.marquee.length <= 15);
  assert.equal('handle' in e, false);
});
test('ids never clash with other games or the fixtures', () => {
  const row = { url: 'https://a.com/', title: 'Claw', blurb: 'b', controls: 'c' };
  assert.equal(entry(row, []).id, 'claw-2'); assert.equal(entry({ ...row, title: 'Rain' }, [{ id: 'rain' }]).id, 'rain-2');
  assert.equal(entry({ ...row, title: 'ゲーム' }, []).id, 'game'); assert.equal(entry({ ...row, title: 'ゲーム' }, []).cabinet.marquee, 'NEW GAME');
});
test('a game called Constructor gets a safe id', () => assert.equal(entry({ url: 'https://a.com/', title: 'Constructor', blurb: 'b', controls: 'c' }, []).id, 'constructor-2'));
test('adding a game leaves the rest of the file alone', () => {
  const text = readFileSync(new URL('../src/data/games.json', import.meta.url), 'utf8');
  assert.equal(format(JSON.parse(text)), text);
  const odd = [{ id: 'a', blurb: 'Press [ or { to "jump" ]' }];
  assert.deepEqual(JSON.parse(format(odd)), odd);
});

test('SQL in a submission is stored as plain text and never runs', () => {
  const attacks = ["'); DROP TABLE submissions; --", "' OR '1'='1", '" OR 1=1 --', "x', 'y', 'z', '', '2020-01-01'); DELETE FROM submissions; --", "' UNION SELECT name,sql,1,1,1,1,1,1 FROM sqlite_master --", '?1 ?2 :a @b $c', "Robert'); ATTACH DATABASE 'x' AS y; --", '/* */ ; PRAGMA writable_schema=1;'];
  const db = new DatabaseSync(':memory:'); db.exec(TABLE);
  attacks.forEach((bad, i) => {
    const r = clean({ url: `https://example.com/${i}?q=${bad}`, title: bad, blurb: bad, controls: bad, handle: '' });
    assert.ok('title' in r, bad);
    assert.equal(Number(db.prepare(INSERT).run(linkKey(r.url), r.url, r.title, r.blurb, r.controls, r.handle, '2026-12-27').changes), 1);
    assert.ok('field' in clean({ ...good, handle: bad }), 'a handle cannot carry SQL');
  });
  const rows = db.prepare('SELECT * FROM submissions ORDER BY id').all();
  assert.deepEqual(rows.map((r) => r.title), attacks);
  assert.deepEqual(rows.map((r) => r.blurb), attacks);
  assert.deepEqual(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => t.name), ['submissions']);
});
