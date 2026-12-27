// Serves the site, keeps one shared anonymous count of visits and game opens, and takes in submitted games.
import { DurableObject } from 'cloudflare:workers';
import games from '../src/data/games.json';
import { vault } from '../src/data/tokens';
import { Limiter } from './limit';
import { linkKey, submit } from './submit';
import { Tally } from './tally';

interface Env { ASSETS: Fetcher; COUNTER: DurableObjectNamespace<Counter>; SUBMISSIONS: D1Database }

const kinds = new Set(['visit', ...games.filter((g) => !('waitlist' in g && g.waitlist)).map((g) => g.id)]);
const listed = new Set(games.map((g) => linkKey(g.url)));

export class Counter extends DurableObject<Env> {
  private tally = new Tally((sql, ...args) => this.ctx.storage.sql.exec(sql, ...args).toArray());
  totals() { return this.tally.totals(Date.now()); }
  async add(kind: string) {
    this.tally.add(kind, Date.now());
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + 36e5);
    return this.totals();
  }
  private limiter = new Limiter();
  /** The address is held in memory for up to a minute after its last try. It is never stored. */
  allow(what: string, from: string, max: number) { return this.limiter.allow(`${what} ${from}`, max, Date.now()); }
  /** Hourly while there is anything stored, so old counts go away even if nobody visits. */
  async alarm() { if (this.tally.prune(Date.now())) await this.ctx.storage.setAlarm(Date.now() + 36e5); }
}

const no = (status: number) => new Response(null, { status });

/** Only a key for the spam limits, never stored or logged here. */
const address = (req: Request) => req.headers.get('cf-connecting-ip') ?? 'local';

/** Turns away other sites, spam and oversized bodies. */
async function refuse(req: Request, max: number, allow: (from: string) => Promise<boolean>) {
  if (req.method !== 'POST') return no(405);
  if (req.headers.get('origin') !== new URL(req.url).origin) return no(403);
  if (!(await allow(address(req)))) return no(429);
  if (Number(req.headers.get('content-length') ?? 1e9) > max) return no(413);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const counter = env.COUNTER.get(env.COUNTER.idFromName('arcade'));
    if (url.pathname === '/api/submit') {
      const refused = await refuse(req, 4096, (from) => counter.allow('submit', from, 5));
      if (refused) return refused;
      const { status, body } = await submit(env.SUBMISSIONS, listed, await req.json().catch(() => null));
      return Response.json(body, { status });
    }
    if (url.pathname.startsWith('/robots/vault/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') return no(405);
      const right = url.pathname.replace(/\/$/, '') === vault;
      // Someone opening the page counts. An image or frame on another site pointing here does not, and neither does a reload.
      if (right && req.method === 'GET' && (req.headers.get('sec-fetch-dest') ?? 'document') === 'document' && (await counter.allow('robot', address(req), 1))) await counter.add('robot');
      const page = await env.ASSETS.fetch(new URL(right ? '/robots/won/' : '/robots/nope/', url));
      return new Response(req.method === 'HEAD' ? null : page.body, { status: right ? 200 : 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
    }
    if (url.pathname !== '/api/crowd') return env.ASSETS.fetch(req);
    const headers = { 'cache-control': 'no-store' };
    if (req.method === 'GET') return Response.json(await counter.totals(), { headers });
    const refused = await refuse(req, 64, (from) => counter.allow('count', from, 30));
    if (refused) return refused;
    const kind = await req.text();
    if (!kinds.has(kind)) return no(400);
    return Response.json(await counter.add(kind), { headers });
  },
} satisfies ExportedHandler<Env>;
