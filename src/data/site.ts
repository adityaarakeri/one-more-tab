import list from './games.json';

export type Kind = 'race' | 'explore' | 'shoot' | 'ride' | 'odd';
/** What's bolted to the front of the cabinet. */
export type Rig = 'wheel' | 'gun' | 'board' | 'bike' | 'stick';

export interface Game {
  id: string;
  title: string;
  url: string;
  kind: Kind;
  blurb: string;
  controls: string;
  /** Day it joined the list, YYYY-MM-DD. Drives the NEW tags. */
  added: string;
  /** Who made it, once we know for sure. Without this the arcade asks the maker to get in touch. */
  maker?: { name: string; url: string };
  /** Not playable yet, only a sign-up page. */
  waitlist?: boolean;
  cabinet: { marquee: string; body: string; trim: string; glow: string; rig: Rig };
}

export const games = list as Game[];

export const kinds: Record<Kind, string> = {
  race: 'Racing',
  explore: 'Explore',
  shoot: 'Shooter',
  ride: 'Run and ride',
  odd: 'Odd one',
};

export const site = {
  name: 'One More Tab',
  description: 'A pixel arcade full of games you can play in your browser. Walk up to a machine and press play. New machines get wheeled in as we find better games.',
  xHandle: 'humbljedi',
};

/** For makers who find their game here without a credit. */
export const claimUrl = (title: string) => `https://x.com/intent/post?text=${encodeURIComponent(`@${site.xHandle} I made ${title}, it's in ${site.name}. `)}`;

/** Opens a post on X that is already addressed and started, so makers only add their link. */
export const submitUrl = `https://x.com/intent/post?text=${encodeURIComponent(`@${site.xHandle} I made a browser game: `)}`;
