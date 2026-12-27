// Serves the site, and keeps one shared anonymous count of visits and game opens.
import { DurableObject } from 'cloudflare:workers';
import games from '../src/data/games.json';
import { Tally } from './tally';

interface Env { ASSETS: Fetcher; COUNTER: DurableObjectNamespace<Counter>; LIMIT: RateLimit }

const kinds = new Set(['visit', ...games.filter((g) => !('waitlist' in g && g.waitlist)).map((g) => g.id)]);

export class Counter extends DurableObject<Env> {
  private tally = new Tally((sql, ...args) => this.ctx.storage.sql.exec(sql, ...args).toArray());
  totals() { return this.tally.totals(Date.now()); }
  async add(kind: string) {
    this.tally.add(kind, Date.now());
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + 36e5);
    return this.totals();
  }
  /** Hourly while there is anything stored, so old counts go away even if nobody visits. */
  async alarm() { if (this.tally.prune(Date.now())) await this.ctx.storage.setAlarm(Date.now() + 36e5); }
}

const no = (status: number) => new Response(null, { status });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/crowd') return env.ASSETS.fetch(req);
    const counter = env.COUNTER.get(env.COUNTER.idFromName('arcade'));
    const headers = { 'cache-control': 'no-store' };
    if (req.method === 'GET') return Response.json(await counter.totals(), { headers });
    if (req.method !== 'POST') return no(405);
    if (req.headers.get('origin') !== url.origin) return no(403);
    // The address is only a key for the spam limit. It is never stored or logged here.
    if (!(await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') ?? 'local' })).success) return no(429);
    if (Number(req.headers.get('content-length') ?? 1e9) > 64) return no(413);
    const kind = await req.text();
    if (!kinds.has(kind)) return no(400);
    return Response.json(await counter.add(kind), { headers });
  },
} satisfies ExportedHandler<Env>;
