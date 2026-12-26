// Catches the easy mistakes in games.json: duplicates, bad links, missing covers.
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const games = JSON.parse(readFileSync(new URL('src/data/games.json', root), 'utf8'));
const kinds = ['race', 'explore', 'shoot', 'ride', 'odd'];
const problems = [];
const ids = new Set(), urls = new Set();

for (const g of games) {
  const say = (what) => problems.push(`${g.id ?? g.title ?? '(no id)'}: ${what}`);
  for (const key of ['id', 'title', 'url', 'blurb', 'controls']) if (!g[key]) say(`"${key}" is missing`);
  if (!/^[a-z0-9-]+$/.test(g.id ?? '')) say('id should be lowercase letters, numbers and dashes');
  if (ids.has(g.id)) say('id is used twice');
  if (!URL.canParse(g.url) || new URL(g.url).protocol !== 'https:') say('url should start with https://');
  const url = String(g.url).replace(/\/$/, '');
  if (urls.has(url)) say('this link is already on the list');
  if (!kinds.includes(g.kind)) say(`kind should be one of ${kinds.join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g.added ?? '')) say('added should look like 2026-12-26');
  if (!existsSync(new URL(`public/covers/${g.cover ?? `${g.id}.svg`}`, root))) say('cover file not found in public/covers');
  ids.add(g.id); urls.add(url);
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`${games.length} games, all good.`);
