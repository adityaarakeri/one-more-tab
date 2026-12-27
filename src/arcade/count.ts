// Tells the counter "someone came in" and "someone opened this game". Never who.
// This browser remembers what it already reported, so nobody is counted twice in 24 hours.
import type { Totals } from './crowd';

const DAY = 864e5, KEY = 'counted', URL = '/api/crowd';

function load(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>;
    return Object.fromEntries(Object.entries(v ?? {}).filter((e): e is [string, number] => typeof e[1] === 'number' && e[1] > Date.now() - DAY));
  } catch { return {}; }
}
/** False when storage is blocked. Then we do not count at all, since we could not avoid counting twice. */
function save(v: Record<string, number>) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } }

/** The part of the totals that came from this browser. */
export function mine(): Totals {
  const { visit, ...games } = load();
  return { visits: visit ? 1 : 0, opens: Object.fromEntries(Object.keys(games).map((id) => [id, 1])) };
}

let tell: (all: Totals | undefined) => void = () => {}, misses = 0, asked = 0;

async function ask(init?: RequestInit) {
  const res = await fetch(URL, init);
  if (!res.ok) throw new Error(String(res.status));
  const all = (await res.json()) as Totals;
  if (typeof all?.visits !== 'number' || typeof all.opens !== 'object' || !all.opens) throw new Error('not a count');
  misses = 0; tell(all);
}

export async function record(kind: string) {
  const seen = load();
  if (seen[kind] || !save({ ...seen, [kind]: Date.now() })) return;
  try { await ask({ method: 'POST', body: kind, keepalive: true }); }
  catch { const now = load(); delete now[kind]; save(now); } // not counted, so let it try again next time
}

/** Keeps the room up to date while someone is looking at it. Reports undefined when the counter is out of reach. */
export function watch(onTotals: typeof tell) {
  tell = onTotals;
  const look = async () => {
    if (document.hidden || Date.now() - asked < 55e3) return;
    asked = Date.now();
    try { await ask(); } catch { if (++misses >= 3) tell(undefined); }
  };
  void look(); setInterval(look, 60e3); document.addEventListener('visibilitychange', look);
  // Loading the page is not a visit. Doing something is.
  const signs = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
  const arrive = () => { for (const s of signs) removeEventListener(s, arrive); void record('visit'); };
  for (const s of signs) addEventListener(s, arrive, { passive: true });
}
