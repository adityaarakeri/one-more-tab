# One More Tab

A list of games you can play in the browser. You land on the page, click a cover, and the game opens in a new tab. That's the whole idea.

It's a static site built with [Astro](https://astro.build). There's no database, no login and no tracking.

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
| `npm run check` | Type check, plus a check for duplicate links, bad links and missing covers |
| `npm run build` | Builds the real site into `dist/` |
| `npm run preview` | Serves `dist/` so you can look at the build |
| `npm run covers` | Redraws the covers in `public/covers/` |

## Add a game

1. Open `src/data/games.json` and add an entry:

   ```json
   {
     "id": "my-game",
     "title": "My Game",
     "url": "https://example.com/",
     "kind": "race",
     "blurb": "One or two sentences on what you actually do in it.",
     "controls": "Keyboard",
     "added": "2026-12-26",
     "cover": "my-game.jpg"
   }
   ```

2. Put a picture in `public/covers/`. Any image format works, and 960 x 640 is the size to aim for. If the file is an SVG named after the id, you can leave `cover` out.
3. Run `npm run check`, then commit and push.

The order in the file is the order on the page, so put your favourites at the top.

`kind` is the shelf a game sits on:

| Kind | Shown as |
| --- | --- |
| `race` | Racing |
| `explore` | Explore |
| `shoot` | Shooters |
| `ride` | Run and ride |
| `odd` | Everything else |

A few optional switches:

- `"wide": true` gives the game a double-width cover on bigger screens.
- `"waitlist": true` is for games that aren't open yet. They get a Waitlist sticker and don't count towards the number at the top.
- `"noPick": true` keeps a game out of today's pick and the random button.

## How the moving parts work

**Today's pick** changes at midnight UTC and is the same for everyone. Think of a page-a-day calendar: the day number decides which page you're on, so no server has to choose.

**New stickers** work like a bookmark in a book. The browser remembers the last day you came, and anything with a later `added` date gets a sticker. First-time visitors don't see any. This is why a correct `added` date matters.

**Saved games** and the light or dark choice live in the visitor's own browser (`localStorage`). They never leave it, and they won't follow someone to another device.

## Where things are

```
src/data/games.json         the list
src/data/site.ts            site name, X handle, category names
src/pages/index.astro       the page
src/components/GameCard.astro
src/scripts/page.ts         filters, saving, New stickers, random button
src/styles/global.css       colours and layout
scripts/make-covers.mjs     code that draws the covers
scripts/check-games.mjs     the list checker
public/og.png               preview image for shared links
```

## Put it on Vercel

1. Go to https://vercel.com/new and import this repo.
2. Vercel spots Astro by itself, so leave the settings alone and press Deploy.

After that, every push to `main` goes live. If you add your own domain, set `SITE_URL` (for example `https://example.com`) in the Vercel project settings and redeploy, so shared links show the right address.

## Credits

Every game belongs to the people who made it. This site only links to them.
