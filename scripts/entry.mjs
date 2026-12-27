// Turns a submission into an entry for games.json, with starter cabinet settings to adjust by hand.
const paints = [
  ['#1257c9', '#ff7a1a', '#4d9dff'], ['#8a2f6b', '#ffd34d', '#ff8fd0'], ['#1f7a5c', '#ffe3a0', '#6ff0c0'],
  ['#5a3fa8', '#5cf0e0', '#a88bff'], ['#b5402a', '#fff3ea', '#ff9d6b'], ['#2f4858', '#ffb000', '#8fd0ff'],
];
const taken = new Set(['claw', 'jukebox', 'crate', 'robots', 'visit', 'robot']); // used by the room and the counter

export function entry(row, games, kind = 'odd', added = new Date().toISOString().slice(0, 10)) {
  const plain = row.title.normalize('NFKD').replace(/\p{M}/gu, '');
  const base = plain.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '') || 'game';
  let id = base;
  for (let n = 2; taken.has(id) || id in {} || games.some((g) => g.id === id); n++) id = `${base}-${n}`;
  // The sign has 15 letters and only these characters. Drop whole words until it fits.
  const words = plain.toUpperCase().replace(/[^A-Z0-9!?.: -]/g, '').trim().split(/\s+/);
  while (words.length > 1 && words.join(' ').length > 15) words.pop();
  const marquee = words.join(' ').slice(0, 15).replace(/[:. -]+$/, '') || 'NEW GAME';
  const [body, trim, glow] = paints[games.length % paints.length];
  return { id, title: row.title, url: row.url, kind, blurb: row.blurb, controls: row.controls, added, cabinet: { marquee, body, trim, glow, rig: kind === 'race' ? 'wheel' : 'stick' } };
}

const line = (v) => (v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${line(x)}`).join(', ')}}` : JSON.stringify(v));
/** games.json keeps one game per line. */
export const format = (games) => `[\n${games.map((g) => `  ${line(g)}`).join(',\n')}\n]\n`;
