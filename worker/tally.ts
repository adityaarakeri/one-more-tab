// Anonymous hourly counts. A row is an hour, what happened, and how many times. Nothing about who.
export type Exec = (sql: string, ...args: (string | number)[]) => Record<string, unknown>[];
export interface Totals { visits: number; robots: number; opens: Record<string, number> }

const hourOf = (now: number) => Math.floor(now / 36e5);

export class Tally {
  private exec: Exec;
  constructor(exec: Exec) {
    this.exec = exec;
    exec('CREATE TABLE IF NOT EXISTS counts (hour INTEGER, kind TEXT, n INTEGER, PRIMARY KEY (hour, kind))');
  }
  add(kind: string, now: number) {
    this.exec('INSERT INTO counts VALUES (?, ?, 1) ON CONFLICT (hour, kind) DO UPDATE SET n = n + 1', hourOf(now), kind);
  }
  totals(now: number): Totals {
    const out: Totals = { visits: 0, robots: 0, opens: {} };
    for (const r of this.exec('SELECT kind, SUM(n) AS n FROM counts WHERE hour > ? GROUP BY kind', hourOf(now) - 24)) {
      if (r.kind === 'visit') out.visits = Number(r.n); else if (r.kind === 'robot') out.robots = Number(r.n); else out.opens[String(r.kind)] = Number(r.n);
    }
    return out;
  }
  /** Deletes hours that are a day old. True while there is still something left to delete later. */
  prune(now: number) {
    this.exec('DELETE FROM counts WHERE hour <= ?', hourOf(now) - 24);
    return this.exec('SELECT 1 FROM counts LIMIT 1').length > 0;
  }
}
