# Live crowd and "get listed" banner

Status: approved 2026-12-27. Build order: banner, crowd,
submissions, robots. Submissions were added after the banner and replace its X link.

## Why
Show that people come in and play, by filling the arcade with one person per
visit. Give game makers an obvious way to ask for a spot. Be as light on
privacy as possible.

Anti-goals: fake people, profiles of visitors, a room too crowded to use.

## Part 1: banner (ships first)
- Cloth banner across the room, below the welcome note and above the first row:
  "Made a game? Get it listed here." / "Post it to me on X".
- Opens an X post starting "@humbljedi I made a browser game: ".
- A real link: works by keyboard, by screen reader and without JavaScript.
- The machines move down so it covers nothing. Two lines on phones.
- The crate uses the same wording and link.
- README: runs in a browser, playable now, the owner picks what gets in.
  Credits: makers can ask to be removed.

## Part 2: crowd
### What counts
- A visit: the first move, tap, scroll or key press. Loading the page is not enough.
- An open: any way of opening a playable game, including middle-click, Enter
  and the Play button. Waitlist links do not count.
- Each browser counts once per 24 hours per visit, and once per game.

### What people see
- Door sign: "47 in the last 24 hours". With none before you: "You're first in".
- One person per visit, at most 40 drawn. The sign keeps the real number.
- Up to 3 stand at a machine, placed by its opens. The rest wander the floor.
- These replace today's decorative people.
- The page checks for changes about once a minute while its tab is visible.
  New visitors walk in from the door; new opens send someone to that machine.
- People turn and wave when you walk close. They never block you.
- A game's dialog says "12 people opened this in the last 24 hours".
- Reduced motion: people appear in place and stand still.

A person at a machine stands for an anonymous open. We do not know which
visitor made it, or whether they went on to play.

### Privacy
- Stored: hour, kind (visit or game id), count. Deleted once past 24 hours.
- Never stored by us: IP address, location, browser details, any visitor ID.
- The "already counted" times stay in the visitor's browser.
- Cloudflare handles IP addresses to serve the page and limit spam.
- Page footer: "We count visits and game opens, not people."
- Reword the README's "no database and no tracking" and localStorage lines.

### How
- Astro stays static, served by a Cloudflare Worker with static assets.
- One SQLite-backed Durable Object keeps the hourly counts.
- One endpoint reads totals; one records a visit or a known game id.
- Reject unknown ids and other origins, and rate limit writes.
- If counting fails, hide the numbers and crowd. Everything else works.
- Set SITE_URL at build time so shared-link previews work.
- Leave Cloudflare's bot blocking off: it may shut out the agents Part 3 invites.
  The interaction rule and rate limits do the filtering instead.

## Limits
Tries per address are held in the counter's memory for a minute, never stored.
Cloudflare's built-in limiter was replaced: live, it let 24 of 25 rapid tries in.

## Submissions
- The banner and the crate open a form: link, name, what you do, controls and an
  optional X handle. Without JavaScript the banner still links to a post on X.
- Checked on the server: https links only, length limits, not already listed or
  waiting, at most 200 waiting, 5 tries a minute per address.
- Kept in a Cloudflare D1 database until accepted or rejected, then deleted.
- `npm run submissions` lists, accepts and rejects, using the owner's Cloudflare
  login. Accepting edits games.json locally; going live still takes a deploy.
- Nothing submitted is ever shown on the site by itself. No alerts.

## Part 3: robots' entrance
- An open invitation, never hidden instructions aimed at agents.
- A steel door standing among the machines (the wall has no room for one on
  phones), a real link labelled "Robots welcome". `llms.txt`
  points to the same place.
- Last Token: 21 tokens, take 1, 2 or 3 in turn, whoever takes the last wins.
  The visitor goes first and can always win with the right play.
- Static plain-text-style pages, one per position. Every move is a link, so
  agents that only read pages can play. People can too.
- The winning page gives a clue to an address it does not link to. Opening that
  address records the win, so crawlers that follow every link do not count.
  Some agents may not be able to open it; they still get to play.
- Each win adds a robot to the room for 24 hours, at most 12 drawn. The door
  shows the number, and its dialog says "3 robots beat the house". One win a
  minute per address, so a reload does not count twice. Counted apart from people, as anonymous hourly
  totals. No agent names or browser details are stored.
- An agent using the main arcade in a real browser looks like a person. A win
  only means someone finished the robot game.
- Check: the game is winnable, every link leads to a legal position, and
  following links alone never records a win.

## Approaches
1. Cloudflare Worker and Durable Object, checked once a minute. Chosen: one
   host, one place for counts, little to run.
2. Live connections: instant arrivals, but more moving parts for little gain.
3. Vercel and a separate database: works, but adds a second service.

## Checks
- Counting: 24-hour expiry, unknown ids, repeat visits, rate limit.
- Crowd: 0, 1, 40 and 5,000 visits; 3-per-machine limit; counter offline.
- Banner and crowd on desktop, phone, keyboard and reduced motion.

## Left to the builder
Banner art, wandering paths, looks, and exact rate limits.
