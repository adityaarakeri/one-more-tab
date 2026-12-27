// Last Token, the game at the robots' entrance. Take 1 to 3 in turn, whoever takes the last one wins.
export const START = 21, MOST = 3;

/** The house plays well: it leaves a multiple of 4 whenever it can. */
export const house = (left: number) => left % (MOST + 1) || 1;

export const choices = (left: number) => Array.from({ length: Math.min(MOST, left) }, (_, i) => i + 1);
export const address = (before: number, took: number) => `/robots/${before}-${took}/`;

export interface Turn { before: number; took: number; left: number; reply: number; after: number; end?: 'won' | 'lost' }
export function turn(before: number, took: number): Turn {
  const left = before - took;
  if (!left) return { before, took, left, reply: 0, after: 0, end: 'won' };
  const reply = house(left), after = left - reply;
  return { before, took, left, reply, after, ...(after ? {} : { end: 'lost' as const }) };
}

/** Every turn a visitor can actually get to. Each one is a page. */
export function turns(): Turn[] {
  const seen = new Map<string, Turn>(), queue = [START];
  while (queue.length) {
    const before = queue.pop()!;
    for (const took of choices(before)) {
      const key = address(before, took); if (seen.has(key)) continue;
      const t = turn(before, took); seen.set(key, t); if (t.after) queue.push(t.after);
    }
  }
  return [...seen.values()];
}

/** Where a win gets written down. No page links to it, so a crawler that follows every link does not end up in the count. */
export const vault = `/robots/vault/${START * MOST}`;
export const clue = 'Multiply the number of tokens the game starts with by the most anyone can take in one turn. Then open /robots/vault/ with that number on the end.';
