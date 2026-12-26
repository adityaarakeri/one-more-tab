import list from './games.json';

export type Kind = 'race' | 'explore' | 'shoot' | 'ride' | 'odd';

export interface Game {
  id: string;
  title: string;
  url: string;
  kind: Kind;
  blurb: string;
  controls: string;
  /** Day it joined the list, YYYY-MM-DD. Drives the "New" stickers. */
  added: string;
  /** Takes two columns on wide screens. */
  wide?: boolean;
  /** Not playable yet, only a sign-up page. */
  waitlist?: boolean;
  /** Never shown as today's pick or by the random button. */
  noPick?: boolean;
  /** Cover file in public/covers. Defaults to `<id>.svg`. */
  cover?: string;
}

export const games = list as Game[];

export const kinds: Record<Kind, string> = {
  race: 'Racing',
  explore: 'Explore',
  shoot: 'Shooters',
  ride: 'Run and ride',
  odd: 'Everything else',
};

export const site = {
  name: 'One More Tab',
  description: 'A hand-picked list of games you can play right in your browser. Click one and play. New finds get added as they turn up.',
  xHandle: 'humbljedi',
};

export const coverOf = (game: Game) => `/covers/${game.cover ?? `${game.id}.svg`}`;
export const verb = (game: Game) => (game.waitlist ? 'Join waitlist' : 'Play');
