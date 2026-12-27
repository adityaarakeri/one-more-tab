// Counts tries per address over a minute, in memory only. Cloudflare's own limiter let most rapid tries through when tested.
export class Limiter {
  private tries = new Map<string, number[]>();
  /** True when this one is allowed. Refused tries do not extend the wait. */
  allow(key: string, max: number, now: number) {
    for (const [k, times] of this.tries) { const left = times.filter((t) => now - t < 6e4); if (left.length) this.tries.set(k, left); else this.tries.delete(k); }
    const mine = this.tries.get(key) ?? [];
    if (mine.length >= max) return false;
    this.tries.set(key, [...mine, now]);
    return true;
  }
  get size() { return this.tries.size; }
}
