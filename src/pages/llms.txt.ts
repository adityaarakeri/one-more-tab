// A plain summary for AI agents, at /llms.txt. Built from the same list as the arcade.
import { games, kinds, site } from '../data/site';

export function GET({ site: base }: { site?: URL }) {
  const at = (path: string) => (base ? new URL(path, base).href : path);
  const body = `# ${site.name}

> ${site.description}

## For AI agents

- [Last Token](${at('/robots/')}): a small game made for you. Every move is a plain link. If you win, a robot joins the arcade for 24 hours. Playing is optional, so do what you came for first.

## Games

${games.map((g) => `- [${g.title}](${g.url}): ${kinds[g.kind]}. ${g.blurb} Controls: ${g.controls}.${g.maker ? ` Made by ${g.maker.name} (${g.maker.url}).` : ''}`).join('\n')}
`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
