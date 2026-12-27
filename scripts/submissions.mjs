// The pile of submitted games. Uses your Cloudflare login, so there is no admin page to protect.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { entry, format } from './entry.mjs';

const args = process.argv.slice(2), local = args.includes('--local');
const [action = 'list', num, kind = 'odd'] = args.filter((a) => a !== '--local');
const kinds = ['race', 'explore', 'shoot', 'ride', 'odd'];
const quit = (msg) => { console.error(msg); process.exit(1); };

function sql(command) {
  const run = spawnSync('npx', ['wrangler', 'd1', 'execute', 'SUBMISSIONS', local ? '--local' : '--remote', '--json', '--command', command], { encoding: 'utf8' });
  // Only look for this in a failed run. In a good one it could be the name of a game.
  if (run.status !== 0 && /no such table/.test(run.stdout + run.stderr)) return []; // nobody has sent anything yet
  if (run.status !== 0) quit(`${run.stdout}${run.stderr}\nCould not reach the pile. Are you logged in (npx wrangler login), and is database_id set in wrangler.jsonc?`);
  return JSON.parse(run.stdout).at(-1).results;
}

if (action === 'list') {
  const rows = sql('SELECT * FROM submissions ORDER BY id');
  for (const r of rows) console.log(`#${r.id}  ${r.title}  (sent ${r.sent}${r.handle ? `, @${r.handle} on X` : ''})\n    ${r.url}\n    ${r.blurb}\n    Controls: ${r.controls}\n`);
  console.log(rows.length ? `${rows.length} waiting. These links come from strangers, so open them with care.\nnpm run submissions -- accept <number> <${kinds.join('|')}>\nnpm run submissions -- reject <number>` : 'Nothing waiting.');
} else if (action === 'accept' || action === 'reject') {
  if (!/^\d+$/.test(num ?? '')) quit(`Which one? For example: npm run submissions -- ${action} 3`);
  if (!kinds.includes(kind)) quit(`The kind should be one of ${kinds.join(', ')}`);
  const [row] = sql(`SELECT * FROM submissions WHERE id = ${num}`);
  if (!row) quit(`There is no #${num} in the pile.`);
  if (action === 'accept') {
    const file = new URL('../src/data/games.json', import.meta.url), games = JSON.parse(readFileSync(file, 'utf8')), added = entry(row, games, kind);
    writeFileSync(file, format([...games, added]));
    console.log(`Added ${row.title} to src/data/games.json as "${added.id}". Adjust the cabinet there, then run npm run check and deploy.`);
    if (row.handle) console.log(`They left @${row.handle} to get in touch. Ask before crediting them by name.`);
  }
  sql(`DELETE FROM submissions WHERE id = ${num}`);
  console.log(`#${num} is out of the pile.`);
} else quit('Use list, accept or reject.');
