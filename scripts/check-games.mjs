// Catches the easy mistakes in games.json: duplicates, bad links, broken cabinet settings.
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const games = JSON.parse(readFileSync(new URL('src/data/games.json', root), 'utf8'));
const kinds = ['race', 'explore', 'shoot', 'ride', 'odd'];
const rigs = ['wheel', 'gun', 'board', 'bike', 'stick'];
const drawn = readFileSync(new URL('src/arcade/demakes.ts', root), 'utf8');
const problems = [], notes = [];
const ids = new Set(), urls = new Set();

for (const g of games) {
  const say = (what) => problems.push(`${g.id ?? g.title ?? '(no id)'}: ${what}`);
  for (const key of ['id', 'title', 'url', 'blurb', 'controls']) if (!g[key]) say(`"${key}" is missing`);
  if (!/^[a-z0-9-]+$/.test(g.id ?? '')) say('id should be lowercase letters, numbers and dashes');
  if (['claw', 'jukebox', 'crate', 'robots', 'visit', 'robot'].includes(g.id)) say('id is already used by the room or the counter');
  if (g.id in {}) say('id is a word JavaScript already uses, pick another');
  if (ids.has(g.id)) say('id is used twice');
  if (!URL.canParse(g.url) || new URL(g.url).protocol !== 'https:') say('url should start with https://');
  const url = String(g.url).replace(/\/$/, '');
  if (urls.has(url)) say('this link is already on the list');
  if (!kinds.includes(g.kind)) say(`kind should be one of ${kinds.join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g.added ?? '')) say('added should look like 2026-12-26');
  if (g.maker && (!g.maker.name || g.maker.name.length > 40 || !URL.canParse(g.maker.url) || new URL(g.maker.url).protocol !== 'https:')) say('maker needs a name of 40 characters at most and an https:// url');
  const c = g.cabinet ?? {};
  for (const key of ['body', 'trim', 'glow']) if (!/^#[0-9a-f]{6}$/i.test(c[key] ?? '')) say(`cabinet.${key} should be a colour like #1257c9`);
  if (!rigs.includes(c.rig)) say(`cabinet.rig should be one of ${rigs.join(', ')}`);
  if (!c.marquee || c.marquee.length > 15) say('cabinet.marquee needs 1 to 15 characters');
  if (!drawn.includes(`'${g.id}'(`) && !new RegExp(`^  ${g.id}\\(`, 'm').test(drawn)) notes.push(`${g.id}: no drawing in demakes.ts yet, it will use the stand-in screen`);
  ids.add(g.id); urls.add(url);
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
if (notes.length) console.log(notes.join('\n'));
console.log(`${games.length} games, all good.`);
