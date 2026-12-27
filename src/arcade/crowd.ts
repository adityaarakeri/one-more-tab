// The other people in the room. One per visit in the last 24 hours, standing at the games that got opened.
import type { Look } from './sprites';

export interface Totals { visits: number; robots?: number; opens: Record<string, number> }
export interface Point { x: number; y: number }
/** What the crowd needs to know about the floor. rows are the fronts of the machines, aisles the gaps between them. */
export interface Room { rows: number[]; aisles: number[]; left: number; right: number; door: Point; spot(id: string, n: number): Point }
export interface Person extends Point { seat: string; n: number; dir: number; step: number; way: Point[]; look: Look; lane: number; rest: number; wave: number; met: boolean; leaving: boolean }

const MAX = 40, PER_MACHINE = 3, SPEED = 48;

/** One entry per person to draw: the machine they stand at, or '' to wander. You are left out, you have your own character. */
export function seats(all: Totals, mine: Totals): string[] {
  const people = Math.min(MAX, Math.max(0, all.visits - mine.visits)), out: string[] = [];
  const opens = Object.entries(all.opens).map(([id, n]) => [id, n - (mine.opens[id] ?? 0)] as const).sort((a, b) => b[1] - a[1]);
  for (let round = 1; round <= PER_MACHINE; round++) for (const [id, n] of opens) if (n >= round && out.length < people) out.push(id);
  while (out.length < people) out.push('');
  return out;
}

export const signText = (all: Totals, mine: Totals) => (all.visits - mine.visits <= 0 ? "You're first in" : `${all.visits.toLocaleString('en-US')} in the last 24 hours`);

/** Along the row, down an aisle, along the next row. Keeps people from walking through machines. */
export function route(room: Room, from: Point, to: Point, lane: number): Point[] {
  const row = (y: number) => room.rows.filter((r) => r <= y).length - 1;
  const walkway = (r: number) => (r < 0 ? room.door.y : room.rows[r]! + 24 + lane);
  const a = row(from.y), b = row(to.y), ya = walkway(a), yb = walkway(b);
  if (a === b) return [{ x: from.x, y: ya }, { x: to.x, y: ya }, to];
  const aisle = room.aisles.reduce((best, x) => (Math.abs(x - to.x) < Math.abs(best - to.x) ? x : best));
  return [{ x: from.x, y: ya }, { x: aisle, y: ya }, { x: aisle, y: yb }, { x: to.x, y: yb }, to];
}

const any = <T>(from: T[]) => from[Math.floor(Math.random() * from.length)]!;
const dress = (): Look => ({
  skin: any(['#8d5a3c', '#f0c39a', '#c98d66', '#5f3a26', '#e2ab80']), hair: any(['#17110f', '#b5481f', '#1c1a24', '#6b4a2a', '#d9b25f', '#8f8a94']),
  top: any(['#2fb5a4', '#7b5cd6', '#e8e2d4', '#ff7a2e', '#d94f7a', '#4d8fe0', '#6aa84f']), legs: any(['#26262e', '#3a4a6b', '#5a2f3c', '#26344f']), shoes: any(['#f4f1e8', '#d6302a', '#17151a']),
});

export class Crowd {
  people: Person[] = [];
  room?: Room;
  private open = false;

  private goal(p: Person): Point {
    const r = this.room!;
    return p.seat ? r.spot(p.seat, p.n) : { x: r.left + Math.random() * (r.right - r.left), y: any(r.rows) + 24 + Math.random() * 20 };
  }
  private send(p: Person, still: boolean) {
    const to = p.leaving ? this.room!.door : this.goal(p);
    if (still) Object.assign(p, to, { way: [], dir: p.seat ? 1 : 0, step: 0 }); else p.way = route(this.room!, p, to, p.lane);
  }
  /** After the room changes shape, stand everyone where they belong. */
  settle() { if (!this.room) return; this.people = this.people.filter((p) => !p.leaving); for (const p of this.people) this.send(p, true); }

  /** Make the room match the list. The first time people are simply there. After that they walk. */
  sync(want: string[], still: boolean) {
    if (!this.room) return;
    const jump = still || !this.open, left = [...want]; this.open = true;
    const take = (seat: string) => { const i = left.indexOf(seat); if (i >= 0) left.splice(i, 1); return i >= 0; };
    const staying = this.people.filter((p) => !p.leaving), spare: Person[] = [];
    for (const p of staying) if (p.seat && !take(p.seat)) spare.push(p);
    for (const p of staying) if (!p.seat) spare.push(p);
    for (const seat of left) {
      let p = seat ? spare.shift() : spare.find((s) => !s.seat) ?? spare[0];
      if (p && !seat) spare.splice(spare.indexOf(p), 1);
      if (p && !seat && !p.seat) continue; // already wandering
      if (!p) { p = { ...this.room.door, seat: '', n: 0, dir: 0, step: 0, way: [], look: dress(), lane: Math.random() * 14, rest: 0, wave: 0, met: false, leaving: false }; this.people.push(p); }
      p.seat = '';
      if (seat) { const used = this.people.filter((o) => o.seat === seat && !o.leaving).map((o) => o.n); p.n = [0, 1, 2].find((n) => !used.includes(n)) ?? 0; p.seat = seat; }
      this.send(p, jump);
      p.rest = jump ? 2 + Math.random() * 10 : 0;
    }
    for (const p of spare) { p.leaving = true; p.seat = ''; if (!jump) this.send(p, false); }
    if (jump) this.people = this.people.filter((p) => !p.leaving);
  }

  /** Moves everyone along. True if anybody moved. */
  update(dt: number, me: Point, still: boolean) {
    if (still || !this.room) return false;
    let moved = false;
    for (const p of this.people) {
      const d = Math.hypot(p.x - me.x, p.y - me.y);
      if (d < 30 && !p.met) { p.met = true; p.wave = 1.5; } else if (d > 46) p.met = false;
      if (p.wave) { p.wave = Math.max(0, p.wave - dt); p.dir = 0; p.step = 0; moved = true; continue; }
      let go = SPEED * dt;
      while (go > 0 && p.way.length) {
        const to = p.way[0]!, dx = to.x - p.x, dy = to.y - p.y, far = Math.hypot(dx, dy);
        if (far > 0.01) p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0;
        if (far <= go) { p.x = to.x; p.y = to.y; p.way.shift(); go -= far; } else { p.x += (dx / far) * go; p.y += (dy / far) * go; go = 0; }
      }
      if (p.way.length) { p.step += dt * 7; moved = true; continue; }
      p.step = 0;
      if (p.seat) p.dir = 1;
      else if (!p.leaving && (p.rest -= dt) <= 0) { p.rest = 4 + Math.random() * 12; this.send(p, false); }
    }
    this.people = this.people.filter((p) => !p.leaving || p.way.length);
    return moved;
  }
}
