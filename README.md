# One More Tab

A pixel-art arcade you can walk around in. Every cabinet is a real browser game: click one and it opens in a new tab.

It's a static site built with [Astro](https://astro.build). The room is drawn on a canvas with plain TypeScript, no game engine and no image files. There's no database, no login and no tracking.

## Run it on your machine

You need Node 22 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:4321. The page reloads as you edit.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local server with live reload |
| `npm run check` | Type check, plus a check of the game list for duplicates, bad links and typos |
| `npm run build` | Builds the real site into `dist/` |
| `npm run preview` | Serves `dist/` so you can look at the build |

## Add a game

1. Add an entry to `src/data/games.json`:

   ```json
   {
     "id": "my-game",
     "title": "My Game",
     "url": "https://example.com/",
     "kind": "race",
     "blurb": "One or two sentences on what you actually do in it.",
     "controls": "Keyboard",
     "added": "2026-12-27",
     "cabinet": { "marquee": "MY GAME", "body": "#1257c9", "trim": "#ff7a1a", "glow": "#4d9dff", "rig": "wheel" }
   }
   ```

2. Run `npm run check`, then commit and push.

That's enough. The cabinet builds itself from those colours and gets a stand-in screen with the game's name on it. The room grows by itself when a row fills up.

What the less obvious fields mean:

- `kind`: `race`, `explore`, `shoot`, `ride` or `odd`.
- `marquee`: the lit sign on top, 15 characters at most.
- `body`, `trim`, `glow`: cabinet colour, accent colour, and the colour of the light it throws on the carpet.
- `rig`: what's bolted to the front. `wheel` (with a seat), `gun`, `board`, `bike` or `stick`.
- `"waitlist": true`: for games that aren't open yet. They're left out of the count, the claw machine and today's pick.

The order in the file is the order in the room, so put your favourites first.

### Give it a proper screen

The little looping screens live in `src/arcade/demakes.ts`. Each one is a function that gets a 64 x 48 canvas and the time in seconds, and draws one frame. Think of a flipbook: you only describe what the page looks like at time `t`, and the arcade flips the pages. Add a function named after your game's id and it shows up on the cabinet. `road()` in the same file does most of the work for driving games.

## What's in the room

- **Cabinets.** Hover to read about a game, click to play. On a phone, the first tap shows the details and Play opens the game.
- **You.** Walk with WASD or the arrow keys, or click the floor. Enter plays the machine you're standing at.
- **Lucky Claw.** Picks a game for you, favouring ones you haven't opened yet.
- **Jukebox.** Plays a small tune made on the spot in the browser. Silent until someone clicks it.
- **TODAY arrow.** One pick a day, same for everyone, changing at midnight UTC. It works like a page-a-day calendar: the day number decides the game, so no server is needed.
- **NEW tags.** The browser remembers when you last came, like a bookmark in a book. Anything with a later `added` date gets a tag. First-time visitors see none, so set that date correctly.
- **The crate.** The spot kept free for the next game.
- **The cat.** Click it.

Played games, the last visit and the light switch are saved in the visitor's own browser (`localStorage`). They never leave it.

The cabinets are real links sitting on top of the drawing, so Tab, screen readers and search engines all work, and without JavaScript the page is a readable list.

## Where things are

```
src/data/games.json       the list
src/data/site.ts          site name, X handle, category names
src/pages/index.astro     the page, and where the claw and jukebox stand
src/styles/global.css     signs, notes and the dialog box
src/arcade/room.ts        layout, walking, lighting, clicks
src/arcade/sprites.ts     cabinets, people, cat, claw, jukebox
src/arcade/demakes.ts     the looping screens
src/arcade/draw.ts        pixel drawing helpers and the sign lettering
src/arcade/sound.ts       coin, claw, meow, jukebox tune
scripts/check-games.mjs   the list checker
public/og.png             preview image for shared links
```

## Put it on Vercel

1. Go to https://vercel.com/new and import this repo.
2. Vercel spots Astro by itself, so leave the settings alone and press Deploy.

After that, every push to `main` goes live. If you add your own domain, set `SITE_URL` (for example `https://example.com`) in the Vercel project settings and redeploy, so shared links show the right address.

## Credits

Every game belongs to the people who made it. This site only links to them, and the small screens are our own drawings, not footage.
