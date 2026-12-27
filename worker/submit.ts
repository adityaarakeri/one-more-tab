// Games people send in. They wait in a pile until the owner looks at them, and nothing here is ever shown on the site.
export interface Submission { url: string; title: string; blurb: string; controls: string; handle: string }
export interface Problem { field: string; error: string }

export const MAX_WAITING = 200;
export const TABLE = 'CREATE TABLE IF NOT EXISTS submissions (id INTEGER PRIMARY KEY, link TEXT UNIQUE, url TEXT, title TEXT, blurb TEXT, controls TEXT, handle TEXT, sent TEXT)';
/** Does nothing when the link is already waiting or the pile is full. */
export const INSERT = `INSERT INTO submissions (link, url, title, blurb, controls, handle, sent) SELECT ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM submissions) < ${MAX_WAITING} ON CONFLICT (link) DO NOTHING`;

/** Two addresses with the same key are the same page. */
export function linkKey(url: string) {
  const u = new URL(url);
  return u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search;
}

const line = (v: unknown) => (typeof v === 'string' ? v.replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim() : '');

function link(v: unknown) {
  const raw = line(v);
  if (!raw || raw.length > 300 || !URL.canParse(raw)) return;
  const u = new URL(raw);
  if (u.protocol !== 'https:' || u.username || u.password || !/\.[a-z][a-z0-9-]*$/i.test(u.hostname)) return;
  return u.href;
}

export function clean(input: unknown): Submission | Problem {
  const v = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const url = link(v.url);
  if (!url) return { field: 'url', error: 'That needs to be a full link starting with https://' };
  const out = { url, title: line(v.title), blurb: line(v.blurb), controls: line(v.controls), handle: line(v.handle).replace(/^@/, '') };
  for (const [field, max, name] of [['title', 60, 'The name'], ['blurb', 200, 'The description'], ['controls', 60, 'Controls']] as const) {
    if (!out[field]) return { field, error: `${name} can't be empty` };
    if (out[field].length > max) return { field, error: `${name} can be ${max} characters at most` };
  }
  if (out.handle && !/^\w{1,15}$/.test(out.handle)) return { field: 'handle', error: "That doesn't look like an X handle. You can leave it empty" };
  return out;
}

export async function submit(db: D1Database, listed: Set<string>, input: unknown): Promise<{ status: number; body: object }> {
  const s = clean(input);
  if ('field' in s) return { status: 400, body: s };
  const key = linkKey(s.url);
  if (listed.has(key)) return { status: 409, body: { field: 'url', error: 'That game is already in the arcade' } };
  const [, added] = await db.batch([db.prepare(TABLE), db.prepare(INSERT).bind(key, s.url, s.title, s.blurb, s.controls, s.handle, new Date().toISOString().slice(0, 10))]);
  if (added!.meta.changes) return { status: 201, body: { ok: true } };
  const waiting = await db.prepare('SELECT 1 FROM submissions WHERE link = ?').bind(key).first();
  return waiting ? { status: 409, body: { field: 'url', error: 'Someone already sent that one in. It is waiting for a look' } } : { status: 503, body: { error: 'The pile is full right now. Try again in a few days' } };
}
