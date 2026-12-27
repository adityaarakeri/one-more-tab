<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
    <img alt="One More Tab: five pixel arcade cabinets in a row, and a taped-off spot with a crate that says next game goes here" src="./assets/hero-light.svg" width="760" />
  </picture>

  <p><strong>A pixel arcade you walk around in. Every cabinet opens a real browser game.</strong></p>

  <p>
    <a href="#run-it">Run it</a> &middot;
    <a href="#add-a-game">Add a game</a> &middot;
    <a href="#whats-in-the-room">What's in the room</a> &middot;
    <a href="#put-it-online">Put it online</a>
  </p>

  <p><img alt="Walking up to the Overdeep cabinet, reading about the game, then looking at Low Sun next to it. The visitors in this recording are samples" src="./assets/arcade.gif" width="820" /></p>
</div>

People keep making small, strange, good games that live at a random link. You play one, close the tab, and never find it again. This is a room to keep them in: 18 so far, each with its own cabinet and a tiny looping version of the game on the screen.

The room is drawn on a canvas in plain TypeScript, about 52 KB of it. There's no game engine, no sprite files, no accounts and no cookies. It counts visits and game opens, never who made them.

## Run it

You need Node 22.23.4 or newer.

```bash
git clone https://github.com/adityaarakeri/one-more-tab.git
cd one-more-tab
npm install
npm run dev
```

Open http://localhost:4321. The page reloads as you edit.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local server with live reload |
| `npm run check` | Type check, tests, plus a hunt for duplicate links and typos in the game list |
| `npm run arcade` | Builds the site and runs it with the crowd counter, at http://localhost:8787 |
| `npm run build` | Builds the site into `dist/` |
| `npm run submissions` | Shows the games people sent in |
| `npm run deploy` | Builds and publishes to Cloudflare |
| `npm run preview` | Serves `dist/` so you can look at the build |
| `npm run art` | Redraws the banner and the screen sheet in this README |

## Add a game

Add an entry to `src/data/games.json`:

```json
{
  "id": "my-game",
  "title": "My Game",
  "url": "https://example.com/",
  "kind": "race",
  "blurb": "One or two sentences on what you actually do in it.",
  "controls": "Keyboard",
  "added": "2026-12-27",
  "cabinet": {
    "marquee": "MY GAME",
    "body": "#1257c9",
    "trim": "#ff7a1a",
    "glow": "#4d9dff",
    "rig": "wheel"
  }
}
```

Run `npm run check`, commit, push. The cabinet builds itself from those colours, and the room gets longer when a row fills up. The order in the file is the order on the floor, so put your favourites first.

<details>
<summary><strong>What each field does</strong></summary>

| Field | Values |
| --- | --- |
| `kind` | `race`, `explore`, `shoot`, `ride` or `odd` |
| `added` | The day it joined. This drives the NEW tags, so get it right |
| `marquee` | The lit sign on top, 15 characters at most |
| `body` | Cabinet colour |
| `trim` | Accent colour |
| `glow` | Colour of the light it throws on the carpet |
| `rig` | What's bolted to the front: `wheel` (comes with a seat), `gun`, `board`, `bike` or `stick` |
| `maker` | Optional. Who made it, like `{"name": "@handle", "url": "https://x.com/handle"}`. Only add this when the game or its maker confirms it. Without it, the info box asks the maker to get in touch |
| `waitlist` | Optional. Set it to `true` for a game that isn't open yet. It stays out of the count, the claw machine and today's pick |

</details>

### Games people send in

The form in the arcade puts games in a pile that only you can see. Reading it uses your Cloudflare login.

```bash
npm run submissions                    # what's waiting
npm run submissions -- accept 3 race   # adds #3 to games.json with starter colours
npm run submissions -- reject 3        # deletes it
```

Cloudflare may keep a recoverable copy of deleted entries for a while, up to about 30 days depending on your plan.

Accepting only edits `games.json` on your machine. Check the wording, link and cabinet colours, then deploy. There are no alerts, so look in now and then. Add `--local` to use the test pile from `npm run arcade`.

### Give it a proper screen

A new game starts with a stand-in screen showing its name. The real ones are drawn by hand in code, 64 by 48 pixels each:

<p><img alt="All 18 cabinet screens: night drives, a flipping car, a skateboarder at sunset, a pink fluffy creature over Manhattan, a dark corridor and more" src="./assets/screens.png" width="808" /></p>

They live in `src/arcade/demakes.ts`. Think of a flipbook: you only describe what the page looks like at time `t`, and the arcade flips the pages. Add a function named after your game's id and it shows up on the cabinet.

```ts
'my-game'(g, t) {
  box(g, '#0f3fa8', 0, 0, SW, SH);                   // sky
  box(g, '#1aa35a', 0, 38, SW, 10);                  // grass
  disc(g, '#ffd23f', 32 + Math.sin(t) * 20, 30, 5);  // a ball rolling about
},
```

For driving games, `road()` in the same file does most of the work.

## What's in the room

- **Cabinets.** Hover to read about a game, click to play it in a new tab. On a phone, the first tap shows the details and Play opens the game.
- **The credits.** "See who made them" under the sign lists every game and its maker. Games without a confirmed maker ask them to get in touch.
- **The info box.** Opens when you reach a machine. "Hide info" in the corner turns it off, and your browser remembers. With it off, a tap on a phone opens the game straight away.
- **You.** Walk with WASD or the arrow keys, or click the floor. Enter plays the machine in front of you.
- **The crowd.** One person for each visit in the last 24 hours, up to 40, standing at the games that got opened. New ones walk in while you watch. The sign by the door has the full number.
- **Lucky Claw.** Picks a game for you, and goes for ones you haven't opened yet.
- **Jukebox.** A small tune, generated in the browser. Silent until someone clicks it.
- **TODAY arrow.** One pick a day, the same for everyone. It works like a page-a-day calendar: the date decides the game, so there's no server choosing. It changes at midnight UTC.
- **NEW tags.** The browser remembers when you last came, like a bookmark in a book, and tags whatever arrived since. On a first visit there's nothing to compare with, so you see none.
- **The banner and the crate.** Both open a short form where people can send in their game. Nothing shows up until the owner accepts it.
- **The robots' entrance.** A steel door to Last Token, a small game for AI agents where every move is a plain link. Beat the house, solve the clue, and a robot walks around the arcade for 24 hours. `/llms.txt` tells agents about it. People can play too.
- **The cat.** Click it.

### What it counts

The first time you move, tap, scroll or press a key, the site adds one to this hour's visits. When you open a game, it adds one to that game. When someone wins at the robots' entrance, it adds one to the robots. That's all it stores: the hour, what happened and how many times. Counts are deleted after about a day, though Cloudflare may keep a recoverable copy for up to about 30 days.

It stores no names, IDs, locations or IP addresses. Cloudflare sees your IP address to deliver the page, like any host, and the counter holds it in memory for about a minute to limit spam. It's never saved.

Your browser keeps its own note (`localStorage`) of what it already reported, so you aren't counted twice in a day. It also keeps your list of opened games, your last visit, the light switch and whether the info box is on. None of those notes are sent anywhere.

If you send in a game, the site keeps what you typed and the date until the owner accepts or rejects it. Cloudflare's recoverable copy can last a little longer.

The cabinets are ordinary links laid over the drawing. Tab, screen readers and search engines all work, and with JavaScript off the page turns into a plain list.

<details>
<summary><strong>Where things are</strong></summary>

| File | What's in it |
| --- | --- |
| `src/data/games.json` | The list |
| `src/data/site.ts` | Site name, X handle, category names |
| `src/pages/index.astro` | The page, and where the claw and jukebox stand |
| `src/styles/global.css` | Signs, notes and the dialog box |
| `src/arcade/room.ts` | Layout, walking, lighting, clicks |
| `src/arcade/crowd.ts` | Who stands where, and how they walk |
| `src/arcade/count.ts` | Reports visits and opens, fetches the totals |
| `src/data/tokens.ts`, `src/pages/robots/` | Last Token, the robots' game |
| `src/pages/llms.txt.ts` | The summary for AI agents |
| `src/arcade/form.ts` | The form for sending in a game |
| `worker/` | The counter, the submissions pile and the robots' wins, on Cloudflare |
| `scripts/submissions.mjs` | Lists, accepts and rejects submitted games |
| `wrangler.jsonc` | Cloudflare settings |
| `src/arcade/sprites.ts` | Cabinets, people, cat, claw, jukebox |
| `src/arcade/demakes.ts` | The looping screens |
| `src/arcade/draw.ts` | Pixel drawing helpers and the sign lettering |
| `src/arcade/sound.ts` | Coin, claw, meow, jukebox tune |
| `scripts/check-games.mjs` | The list checker |
| `scripts/make-readme-art.mjs` | Draws the banner and screen sheet from the site's own sprites |
| `public/og.png` | Preview image for shared links |

</details>

## Put it online

It's an [Astro](https://astro.build) site with a small counter next to it, both on Cloudflare.

```bash
npx wrangler login
npx wrangler d1 create one-more-tab   # once, then put the id it prints in wrangler.jsonc
SITE_URL=https://your-address.example npm run deploy
```

`SITE_URL` is the address people will visit. Shared links need it to show the preview picture. Without it, the build uses this arcade's own address from `astro.config.mjs`, so set yours if you run a copy. The first deploy prints your `workers.dev` address if you don't have a domain, so deploy again with that.

Leave Cloudflare's bot blocking off if you want AI agents to be able to visit.

Any static host works too. Without Cloudflare there's no crowd and no numbers, and the form points people to X instead.

## Credits

Every game belongs to the people who made it. This site only links to them, and the small screens are our own drawings, not footage.

Made or found a game that belongs in here? Send it in from the banner in the arcade, or tell [@humbljedi](https://x.com/humbljedi) on X. It has to run in a browser and be playable now, and the owner picks what gets in. If a listed game is yours and you'd rather it wasn't here, send a message and it comes off.
