// The room itself: layout, movement, lighting, and wiring the canvas to the real links on the page.
import { claimUrl, games, kinds, submitUrl, type Game } from '../data/site';
import { mine as counted, record, watch } from './count';
import { Crowd, seats, signText, type Totals } from './crowd';
import { demakes, fallback, SH, SW } from './demakes';
import { box, centered, disc, hash, mod, sheet, stroke, textWidth, type G } from './draw';
import { setupForm } from './form';
import { coin, meow, music, whirr } from './sound';
import { cabinet, CAB_H, CAB_W, cat, claw, crate, hatch, jukebox, person, robot, SCREEN, type Look } from './sprites';

const $ = <T extends Element>(sel: string) => document.querySelector<T>(sel)!;
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage is blocked, carry on */ } };
const list = (k: string): string[] => { try { const v: unknown = JSON.parse(read(k) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } };

const still = matchMedia('(prefers-reduced-motion: reduce)');
let dirty = true;

/* ---------- what stands where ---------- */

let WALL = 118;
let FOOT = 170; // wall to the front of the first row, measured in layout() so the banner fits
const PITCH = 178;
type Slot = { el: HTMLElement; x: number; y: number; game?: Game; prop?: string; art?: HTMLCanvasElement; screen?: HTMLCanvasElement; sg?: G; lamp?: HTMLCanvasElement };

const slots: Slot[] = [...document.querySelectorAll<HTMLElement>('#floor [data-slot]')].map((el) => {
  const game = games.find((g) => g.id === el.dataset.slot);
  if (!game) return { el, x: 0, y: 0, prop: el.dataset.slot! };
  const [screen, sg] = sheet(SW, SH);
  return { el, x: 0, y: 0, game, art: cabinet(game, games.indexOf(game)), screen, sg, lamp: glow(game.cabinet.glow, 78) };
});
const playable = games.filter((g) => !g.waitlist);
const pick = playable[Math.floor(Date.now() / 864e5) % playable.length]!;

/** A pool of light in hard steps, like an old game would do it. */
function glow(color: string, r: number) {
  const [c, g] = sheet(r * 2, r * 2);
  for (let i = 0; i < 6; i++) { g.globalAlpha = 0.13 + i * 0.035; disc(g, color, r, r, Math.round(r * (1 - i / 6.5)) - 1); }
  return c;
}
const warm = glow('#ffcf8a', 120), soft = glow('#ffe9c9', 54), sun = glow('#fff1b8', 80);

/* ---------- carpet and wall ---------- */

const [carpet, cg] = sheet(192, 192);
box(cg, '#232a4a', 0, 0, 192, 192);
{
  // That carpet. You know the one.
  // Worn down on purpose, so the screens are the brightest thing in the room.
  const inks = ['#723b61', '#276876', '#726040', '#4a478b', '#724740'];
  const put = (c: string, x: number, y: number) => box(cg, c, mod(Math.round(x), 192), mod(Math.round(y), 192), 1, 1);
  for (let i = 0; i < 900; i++) put(hash(i) > 0.5 ? '#38426e' : '#1a2039', hash(i + 5) * 192, hash(i + 3000) * 192);
  for (let i = 0; i < 49; i++) {
    const c = inks[Math.floor(hash(i + 77) * 5)]!, kind = Math.floor(hash(i + 41) * 3), x = (i % 7) * 27 + hash(i + 20) * 16, y = Math.floor(i / 7) * 27 + hash(i + 60) * 16, a = hash(i + 9) * 6.3;
    for (let k = 0; k < 22; k++) {
      let px = 0, py = 0;
      if (kind === 0) { px = k * 0.8; py = Math.sin(k * 0.8) * 3; } // squiggle
      else if (kind === 1) { const e = Math.floor(k / 7.4), f = (k % 7.4) / 7.4, p = [[0, 0], [9, 3], [2, 10], [0, 0]]; px = p[e]![0]! + (p[e + 1]![0]! - p[e]![0]!) * f; py = p[e]![1]! + (p[e + 1]![1]! - p[e]![1]!) * f; } // triangle
      else { px = Math.cos(k * 0.29) * 4; py = Math.sin(k * 0.29) * 4; } // ring
      const rx = px * Math.cos(a) - py * Math.sin(a), ry = px * Math.sin(a) + py * Math.cos(a);
      put(c, x + rx, y + ry); put(c, x + rx + 1, y + ry);
    }
  }
}

const canvas = $<HTMLCanvasElement>('#screen');
const ctx = canvas.getContext('2d')!;
let W = 0, H = 0, S = 2, worldH = 0, cols = 2, view = sheet(1, 1), light = sheet(1, 1), wall = sheet(1, 1);

function paintWall() {
  wall = sheet(W, WALL);
  const g = wall[1];
  box(g, '#6d3f22', 0, 0, W, WALL);
  for (let x = 0; x < W; x += 22) { const k = hash(x); box(g, k > 0.5 ? '#7a4827' : '#63381d', x, 0, 21, WALL); box(g, '#3d210f', x + 21, 0, 1, WALL); for (let i = 0; i < 9; i++) box(g, '#4f2c15', x + 3 + hash(x + i) * 14, hash(x * 3 + i) * WALL, 1, 6 + hash(i) * 14); }
  box(g, '#2c170a', 0, 0, W, 5); box(g, '#8f5a33', 0, 5, W, 1); box(g, '#2c170a', 0, WALL - 12, W, 12); box(g, '#8f5a33', 0, WALL - 12, W, 2);
  // Posters, only where there is room beside the sign
  if (W > 460) {
    const poster = (x: number, id: string, tilt: number) => { box(g, '#0000004d', x + 2, 24 + tilt, 40, 54); box(g, '#f1e8d2', x, 22 + tilt, 40, 54); const [c, s] = sheet(SW, SH); demakes[id]?.(s, 1.6); g.drawImage(c, 10, 0, 44, 48, x + 2, 24 + tilt, 36, 40); box(g, '#d6302a', x + 2, 67 + tilt, 36, 2); box(g, '#3b3440', x + 2, 71 + tilt, 24, 2); box(g, '#c9ced4', x + 19, 20 + tilt, 3, 3); };
    poster(20, 'low-sun', 2); poster(W - 118, 'zombie-truck', 0); if (W > 620) { poster(72, 'muse-world', -3); poster(W - 170, 'tidebreak', 3); }
  }
}

function layout() {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  S = vw >= 1720 ? 3 : 2;
  W = Math.ceil(vw / S); H = Math.ceil(vh / S) + 1;
  WALL = W < 420 ? 146 : 118; // phones need room for a two-line sign
  const strip = W > 420 ? 44 : 0; // room for the side sign
  cols = Math.max(2, Math.min(7, Math.floor((W - strip - 8) / 90)));
  const pitch = Math.min(112, Math.floor((W - strip) / cols)), left = Math.floor((W - strip - pitch * cols) / 2);
  document.documentElement.style.setProperty('--s', String(S));
  document.documentElement.style.setProperty('--wall', `${WALL * S}px`);
  // The banner hangs below the wall, or below the note when that runs long. The machines start under it.
  const note = $<HTMLElement>('.hello'), banner = $<HTMLElement>('.banner');
  const hang = Math.max(WALL + 5, Math.ceil((note.offsetTop + note.offsetHeight) / S) + 6);
  banner.style.top = `${hang * S}px`;
  FOOT = hang + Math.ceil(banner.offsetHeight / S) - WALL + 150; // 150 clears a cabinet and its TODAY arrow
  slots.forEach((s, i) => {
    s.x = left + Math.floor(pitch * ((i % cols) + 0.5));
    s.y = WALL + FOOT + Math.floor(i / cols) * PITCH;
    Object.assign(s.el.style, { left: `${(s.x - CAB_W / 2) * S}px`, top: `${(s.y - CAB_H) * S}px`, width: `${CAB_W * S}px`, height: `${(CAB_H + 10) * S}px` });
  });
  worldH = Math.max(H, WALL + FOOT + (Math.ceil(slots.length / cols) - 1) * PITCH + 120);
  $<HTMLElement>('#floor').style.height = `${worldH * S}px`;
  canvas.width = W; canvas.height = H;
  Object.assign(canvas.style, { width: `${W * S}px`, height: `${H * S}px` });
  view = sheet(W, H); light = sheet(W, H);
  paintWall();
  me.x = Math.min(Math.max(me.x || slots[0]!.x + pitch / 2, 10), W - 10);
  me.y = Math.min(Math.max(me.y || WALL + FOOT + 28, WALL + 8), worldH - 6);
  Object.assign(kitty, { x: slots[Math.min(cols - 1, slots.length - 1)]!.x - pitch / 2 - 2, y: WALL + FOOT + 26 });
  crowd.room = {
    rows: Array.from({ length: Math.ceil(slots.length / cols) }, (_, i) => WALL + FOOT + i * PITCH),
    aisles: Array.from({ length: cols - 1 }, (_, i) => left + pitch * (i + 1)),
    left: 12, right: W - strip - 12, door: { x: Math.round((W - strip) / 2), y: WALL + 12 },
    spot: (id, n) => {
      const s = slots.find((o) => o.game?.id === id)!, rig = s.game!.cabinet.rig;
      // Wheels come with a seat, so people stand beside or behind it
      const [dx, dy] = (rig === 'wheel' ? [[-26, 15], [26, 15], [0, 27]] : rig === 'gun' ? [[-20, 13], [20, 13], [0, 18]] : [[0, 13], [-24, 16], [24, 16]])[n]!;
      return { x: s.x + dx!, y: s.y + dy! };
    },
  };
  const gate = slots.find((s) => s.prop === 'robots')!;
  bots.room = { ...crowd.room, door: { x: gate.x, y: gate.y + 26 } };
  crowd.settle(); bots.settle();
}

/* ---------- people ---------- */

const me = { x: 0, y: 0, dir: 0, step: 0, path: null as null | { x: number; y: number }, stuck: 0, moved: false };
const mine: Look = { skin: '#d99a6c', hair: '#2a1a14', top: '#ffd21f', legs: '#2f4a8a', shoes: '#f4f1e8', cap: '#d6302a' };
const crowd = new Crowd(); // everyone else, see crowd.ts
const bots = new Crowd(); // agents that won Last Token
let totals: Totals | undefined; // stays undefined when there is no counter to ask
const kitty = { x: 0, y: 0, happy: 0 };

const blocked = (x: number, y: number) => x < 8 || x > W - 8 || y < WALL + 8 || y > worldH - 4 || slots.some((s) => Math.abs(x - s.x) < CAB_W / 2 + 5 && y > s.y - 30 && y < s.y + (s.game && s.game.cabinet.rig === 'gun' ? 6 : 13));

const keys = new Set<string>();
const steer: Record<string, [number, number]> = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };

function walk(dt: number) {
  let dx = 0, dy = 0;
  for (const k of keys) { dx += steer[k]![0]; dy += steer[k]![1]; }
  if (dx || dy) me.path = null;
  else if (me.path) { const ax = me.path.x - me.x, ay = me.path.y - me.y; if (Math.hypot(ax, ay) < 3) me.path = null; else { dx = Math.abs(ax) > 1.5 ? Math.sign(ax) : 0; dy = Math.abs(ay) > 1.5 ? Math.sign(ay) : 0; } }
  if (!dx && !dy) { me.step = 0; return false; }
  const v = (92 * dt) / Math.hypot(dx, dy), ox = me.x, oy = me.y;
  if (!blocked(me.x + dx * v, me.y)) me.x += dx * v;
  if (!blocked(me.x, me.y + dy * v)) me.y += dy * v;
  me.stuck = Math.abs(me.x - ox) + Math.abs(me.y - oy) < 0.01 ? me.stuck + dt : 0;
  if (me.stuck > 0.25) me.path = null;
  me.dir = dx ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0;
  me.step += dt * 9; me.moved = true;
  if (keys.size) { // keep the player in view
    const top = me.y * S - scrollY, h = window.innerHeight;
    if (top < h * 0.3) scrollTo(0, me.y * S - h * 0.3); else if (top > h * 0.58) scrollTo(0, me.y * S - h * 0.58);
  }
  return true;
}
/** The machine right in front of the player, if there is one. */
const facing = () => slots.find((s) => Math.abs(me.x - s.x) < CAB_W / 2 + 2 && me.y >= s.y + 4 && me.y < s.y + 34);

/* ---------- the dialog box ---------- */

const dialog = $<HTMLElement>('#dialog'), shot = $<HTMLCanvasElement>('#shot'), go = $<HTMLAnchorElement>('#go');
const shotG = shot.getContext('2d')!;
let quiet = read('info') === 'off';
let active: Slot | undefined, shown: Slot | undefined, hideAt = 0, clawRun = 0, prize: Slot | undefined;
const played = new Set(list('played').filter((id) => games.some((g) => g.id === id)));
const tally = () => { $('#tally').textContent = `${played.size}/${playable.length}`; };

function say(title: string, tag: string, body: string, link?: { href: string; label: string }) {
  $('#d-title').textContent = title; $('#d-tag').textContent = tag; $('#d-body').textContent = body;
  go.hidden = !link; if (link) { go.href = link.href; go.textContent = link.label; }
  dialog.hidden = false; busy(); credit();
}
/** Who made the game in the dialog, or a way for them to say so. */
function credit() {
  const g = shown?.game, p = $<HTMLElement>('#d-maker'), a = p.querySelector('a')!;
  p.hidden = !g; if (!g) return;
  p.querySelector('span')!.textContent = g.maker ? 'Made by' : 'Made this?';
  a.textContent = g.maker?.name ?? 'Tell me'; a.href = g.maker?.url ?? claimUrl(g.title);
}
/** How many opened the game in the dialog. Also runs when new totals come in. */
function busy() {
  const gate = shown?.prop === 'robots', n = (gate ? totals?.robots : shown?.game && totals?.opens[shown.game.id]) || 0, el = $<HTMLElement>('#d-busy');
  const who = n === 1 ? (gate ? '1 robot' : '1 person') : `${n.toLocaleString('en-US')} ${gate ? 'robots' : 'people'}`;
  el.hidden = !n; el.textContent = `${who} ${gate ? 'beat the house' : 'opened this'} in the last 24 hours`;
}
/** asked: the visitor wants this one, so it shows even with the info box turned off. */
function open(s: Slot | undefined, hold = false, asked = false) {
  if (s === active && !dialog.hidden) return;
  active = s; if (!s) { dialog.hidden = true; shown = undefined; return; }
  hideAt = hold ? Infinity : 0;
  if (quiet && !asked) { dialog.hidden = true; shown = undefined; return; } // only the corners light up
  shown = s; dialog.classList.toggle('no-shot', !s.game);
  if (s.game) say(s.game.title, `${s.game.id === pick.id ? "Today's pick, " : ''}${kinds[s.game.kind]}. ${s.game.controls}`, s.game.blurb, { href: s.game.url, label: s.game.waitlist ? 'Join waitlist' : 'Play' });
  else if (s.prop === 'claw') say('Lucky Claw', "Can't decide?", 'Click it, or press Enter, and the claw picks a game for you.');
  else if (s.prop === 'jukebox') say('Jukebox', music.on ? 'Playing' : 'Quiet', music.on ? 'Click it again to turn the music off.' : 'Click it, or press Enter, for some music.');
  else if (s.prop === 'robots') say('Robots welcome', 'Last Token. For AI agents, but you can try it', 'Take turns taking tokens. Whoever gets the last one wins, and winners send a robot into the arcade.', { href: '/robots/', label: 'Play' });
  else say('Made a game?', 'Get it listed here', 'This spot is kept free for the next one. If your game runs in a browser and people can play it now, send it in.', { href: submitUrl, label: 'Send it in' });
}
const visit = (g: Game) => { coin(); if (!g.waitlist) { void record(g.id); played.add(g.id); write('played', JSON.stringify([...played])); tally(); } };
function use(s: Slot) {
  if (s.prop === 'claw') { if (clawRun) return; whirr(); clawRun = 0.001; prize = undefined; active = s; shown = s; hideAt = Infinity; dialog.classList.add('no-shot'); say('Lucky Claw', 'Hold on', 'Going in...'); }
  else if (s.prop === 'jukebox') { music.toggle(); active = undefined; open(s, true); }
  else if (s.prop === 'robots') window.open('/robots/', '_blank', 'noopener');
  else if (s.prop === 'crate') askForGame();
}
function grab() {
  const pool = slots.filter((s) => s.game && !s.game.waitlist && s !== prize), fresh = pool.filter((s) => !played.has(s.game!.id)), from = fresh.length ? fresh : pool;
  prize = from[Math.floor(Math.random() * from.length)]!; coin(); active = undefined; open(prize, true, true); $('#d-tag').textContent = `The claw got you this one. ${$('#d-tag').textContent}`;
}

for (const s of slots) {
  let touch = false;
  s.el.addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; });
  s.el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') open(s); });
  s.el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hideAt = performance.now() + 700; });
  s.el.addEventListener('focus', () => { if (s.el.matches(':focus-visible')) open(s, true); });
  s.el.addEventListener('click', (e) => {
    me.path = { x: s.x, y: s.y + 20 };
    if (s.game || s.prop === 'robots') {
      // First tap shows what it is, second tap (or Play) opens it. A mouse has hover for that.
      if (touch && shown !== s && !quiet) { e.preventDefault(); open(s, true); return; }
      if (s.game) visit(s.game);
    } else use(s);
  });
}
const showForm = setupForm();
const askForGame = () => { keys.clear(); showForm(); };
// Both are real links to X. A plain click gets the form instead.
const instead = (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); askForGame(); };
$<HTMLElement>('.banner').addEventListener('click', instead);
go.addEventListener('click', (e) => { if (shown?.game) visit(shown.game); else if (shown?.prop === 'crate') instead(e); });
// A middle click opens a tab too, but browsers report it separately
addEventListener('auxclick', (e) => { if (e.button !== 1) return; const el = e.target as Element, g = el.closest('#go') ? shown?.game : slots.find((s) => s.el.contains(el))?.game; if (g) visit(g); });
dialog.addEventListener('pointerenter', () => { hideAt = Infinity; });
dialog.addEventListener('pointerleave', () => { hideAt = performance.now() + 700; });
$('#close').addEventListener('click', () => { open(undefined); dismissed = facing(); });
let dismissed: Slot | undefined;

const makers = $<HTMLDialogElement>('#credits');
$('#who').addEventListener('click', () => { keys.clear(); makers.showModal(); });
$('#c-close').addEventListener('click', () => makers.close());
makers.addEventListener('click', (e) => { if (e.target === makers) makers.close(); });

const info = $<HTMLButtonElement>('#info');
const infoLabel = () => { const l = quiet ? 'Show info' : 'Hide info'; info.querySelector('span')!.textContent = l; info.setAttribute('aria-label', l); info.title = `${l} when you walk up to a machine`; info.classList.toggle('off', quiet); };
const setQuiet = (v: boolean) => { quiet = v; write('info', v ? 'off' : 'on'); infoLabel(); open(undefined); };
infoLabel();
info.addEventListener('click', () => setQuiet(!quiet));
$('#mute').addEventListener('click', () => { setQuiet(true); info.focus(); }); // shows where to turn it back on

$<HTMLElement>('#floor').addEventListener('click', (e) => {
  if ((e.target as Element).closest('a, button')) return;
  const x = e.pageX / S, y = e.pageY / S;
  if (Math.hypot(x - kitty.x, y - kitty.y + 6) < 16) { pet(); return; }
  me.path = { x, y }; if (matchMedia('(pointer: coarse)').matches) open(undefined);
});
const pet = () => { kitty.happy = performance.now() + 2600; meow(); };

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return; // a form or list is open on top
  const k = e.key.toLowerCase();
  if (steer[k]) { keys.add(k); e.preventDefault(); return; }
  if (k === 'escape') { open(undefined); dismissed = facing(); return; }
  if ((k === 'enter' || k === 'e' || k === ' ') && !e.repeat && !document.activeElement?.closest('a, button')) {
    e.preventDefault();
    if (Math.hypot(me.x - kitty.x, me.y - kitty.y) < 20) { pet(); return; }
    const s = facing() ?? (shown?.game === prize?.game ? prize : undefined);
    if (s?.game) { visit(s.game); window.open(s.game.url, '_blank', 'noopener'); } else if (s) use(s);
  }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

/* ---------- what's new, lights ---------- */

const today = new Date().toISOString().slice(0, 10);
const since = (() => { const last = read('lastVisit'); if (last === today) return read('prevVisit'); if (last) write('prevVisit', last); write('lastVisit', today); return last; })();
const isNew = (g: Game) => !!since && g.added > since;
const fresh = games.filter(isNew).length;
if (fresh) { const n = $<HTMLElement>('#since'); n.textContent = `${fresh} new since your last visit!`; n.hidden = false; }
tally();

let lit = read('lights') === 'on';
const lamp = $<HTMLButtonElement>('#lights');
const label = () => { lamp.textContent = lit ? 'Lights off' : 'Lights on'; };
label();
lamp.addEventListener('click', () => { lit = !lit; write('lights', lit ? 'on' : 'off'); label(); dirty = true; });

/* ---------- who's in ---------- */

const door = $<HTMLElement>('#count');
watch((all) => {
  totals = all; door.hidden = !all; dirty = true; busy();
  if (!all) { crowd.people = []; bots.people = []; return; }
  const own = counted();
  door.textContent = signText(all, own);
  crowd.sync(seats(all, own).filter((id) => !id || slots.some((s) => s.game?.id === id)), still.matches);
  bots.sync(Array<string>(Math.min(12, all.robots ?? 0)).fill(''), still.matches);
});

/* ---------- drawing ---------- */

/** The big lightbox over the door, with chasing bulbs. */
function sign(g: G, y0: number, t: number) {
  const small = W < 420, s = small ? 3 : 5, lines = small ? ['ONE MORE', 'TAB'] : ['ONE MORE TAB'];
  const w = Math.max(...lines.map((l) => textWidth(l, s))) + 30, h = lines.length * (5 * s + 6) + 22, x = Math.round((small ? W : W - 44) / 2 - w / 2), y = y0 + (small ? 30 : 16);
  box(g, '#1a0d06', x + 20, y0, 2, y - y0); box(g, '#1a0d06', x + w - 22, y0, 2, y - y0);
  box(g, '#00000066', x + 3, y + 4, w, h); box(g, '#b3211c', x, y, w, h); box(g, '#7d1411', x, y + h - 3, w, 3); box(g, '#fff1cd', x + 9, y + 9, w - 18, h - 18); box(g, '#ffe09a', x + 9, y + h - 13, w - 18, 4);
  lines.forEach((l, i) => { const ly = y + 14 + i * (5 * s + 6); centered(g, l, x + w / 2 + 1, ly + 1, '#e8b45a', s); centered(g, l, x + w / 2, ly, '#1c1622', s); });
  const per = Math.round((w * 2 + h * 2) / 8);
  for (let i = 0; i < per; i++) { let d = (i / per) * (w + h) * 2, bx = 0, by = 0; if (d < w) { bx = d; } else if ((d -= w) < h) { bx = w; by = d; } else if ((d -= h) < w) { bx = w - d; by = h; } else { by = h - (d - w); }
    const on = (i + Math.floor(t * 7)) % 3 !== 0; box(g, on ? '#fff6c9' : '#8a5a1c', x + 3 + (bx / w) * (w - 9), y + 3 + (by / h) * (h - 9), 3, 3); }
}

function drawSlot(g: G, s: Slot, oy: number, t: number) {
  const x = s.x, y = s.y - oy;
  if (s.art) g.drawImage(s.art, x - (CAB_W + 12) / 2, y - CAB_H);
  else if (s.prop === 'claw') claw(g, x, y, t, clawRun);
  else if (s.prop === 'jukebox') jukebox(g, x, y, t, music.on);
  else if (s.prop === 'robots') hatch(g, x, y, still.matches ? 1 : t, totals?.robots ?? 0);
  else crate(g, x, y);
}
/** Lit parts go on after the lighting pass, so they stay bright in the dark. */
function drawLit(g: G, s: Slot, oy: number, t: number) {
  if (!s.game) return;
  const x = s.x, y = s.y - oy;
  g.drawImage(s.art!, 9, 6, CAB_W - 6, 16, x - CAB_W / 2 + 3, y - 116, CAB_W - 6, 16); // marquee, straight from the cabinet drawing
  g.drawImage(s.screen!, x + SCREEN.x, y + SCREEN.y);
  // Scanlines and a bit of glare
 
  g.globalAlpha = 0.13; for (let i = 1; i < SH; i += 2) box(g, '#000', x + SCREEN.x, y + SCREEN.y + i, SW, 1); g.globalAlpha = 0.12; for (let i = 0; i < 14; i++) box(g, '#fff', x + 8 + i, y + SCREEN.y + i, 14, 1); g.globalAlpha = 1;
  for (const [cx, cy] of [[0, 0], [SW - 1, 0], [0, SH - 1], [SW - 1, SH - 1]]) box(g, '#0a090b', x + SCREEN.x + cx!, y + SCREEN.y + cy!, 1, 1);
  if (isNew(s.game)) { const b = Math.floor(t * 3) % 2; box(g, '#17151a', x + 14, y - 130, 25, 11); box(g, b ? '#ffe14d' : '#ff5a36', x + 15, y - 129, 23, 9); centered(g, 'NEW', x + 26, y - 127, '#17151a'); }
  if (played.has(s.game.id)) { box(g, '#17151a', x - 38, y - 129, 11, 11); box(g, '#ffd21f', x - 37, y - 128, 9, 9); stroke(g, '#17151a', x - 35, y - 124, x - 34, y - 122); stroke(g, '#17151a', x - 34, y - 122, x - 31, y - 126); }
}

let t = 0, last = 0, tick = 0;

function draw(all: boolean) {
  const g = view[1], l = light[1], oy = Math.round(scrollY / S), vis = slots.filter((s) => s.y > oy - 12 && s.y - CAB_H - 14 < oy + H);
  if (all) for (const s of vis) if (s.game) (demakes[s.game.id] ?? fallback(s.game.cabinet.marquee))(s.sg!, still.matches ? 1.6 : t + games.indexOf(s.game) * 1.7);

  for (let y = -mod(oy, 192); y < H; y += 192) for (let x = 0; x < W; x += 192) g.drawImage(carpet, x, y);
  if (oy < WALL) { g.drawImage(wall[0], 0, -oy); box(g, '#00000055', 0, WALL - oy, W, 5); }

  const things: [number, () => void][] = vis.map((s) => [s.y, () => drawSlot(g, s, oy, t)]);
  for (const c of crowd.people) if (c.y - oy > -5 && c.y - oy < H + 32) things.push([c.y, () => person(g, c.x, c.y - oy, c.dir, c.seat && !c.way.length && !c.wave && !still.matches ? (Math.sin(t * 2 + c.lane) > 0.3 ? t * 5 : 0) : c.step, c.look, c.wave)]);
  for (const b of bots.people) if (b.y - oy > -5 && b.y - oy < H + 32) things.push([b.y, () => robot(g, b.x, b.y - oy, b.dir, b.step, still.matches ? 1 : t, b.wave)]);
  things.push([kitty.y, () => cat(g, kitty.x, kitty.y - oy, performance.now() < kitty.happy ? 1 : 0, t)], [me.y, () => person(g, me.x, me.y - oy, me.dir, me.step, mine)]);
  things.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());

  // Lighting: dark room, plus whatever the machines give off
  l.globalCompositeOperation = 'source-over'; box(l, lit ? '#e9e4ea' : '#5c5878', 0, 0, W, H); l.globalCompositeOperation = 'lighter';
  const pool = (c: HTMLCanvasElement, x: number, y: number) => l.drawImage(c, Math.round(x - c.width / 2), Math.round(y - oy - c.height / 2));
  if (!lit) for (const s of vis) { if (s.lamp) { pool(s.lamp, s.x, s.y - 60); pool(s.lamp, s.x, s.y + 16); } else pool(warm, s.x, s.y - 40); if (s.game?.id === pick.id) pool(sun, s.x, s.y); }
  pool(warm, (W < 420 ? W : W - 44) / 2, 70); pool(soft, me.x, me.y - 8);
  g.globalCompositeOperation = 'multiply'; g.drawImage(light[0], 0, 0); g.globalCompositeOperation = 'source-over';

  if (oy < WALL) sign(g, -oy, still.matches ? 0 : t);
  for (const s of vis) drawLit(g, s, oy, t);
  const near = vis.find((s) => me.y < s.y && me.y > s.y - 60 && Math.abs(me.x - s.x) < CAB_W / 2);
  if (near) { g.globalAlpha = 0.45; person(g, me.x, me.y - oy, me.dir, me.step, mine); g.globalAlpha = 1; } // so you never lose yourself behind a cabinet

  // Today's pick gets a bouncing arrow
  const p = slots.find((s) => s.game === pick)!, py = p.y - oy - 139 + (still.matches ? 0 : Math.round(Math.sin(t * 4) * 2)); if (py > -12 && py < H) { box(g, '#17151a', p.x - 22, py - 6, 45, 11); box(g, '#ff3b30', p.x - 21, py - 5, 43, 9); centered(g, 'TODAY', p.x + 1, py - 3, '#fff'); for (let i = 0; i < 4; i++) box(g, '#ff3b30', p.x - 3 + i, py + 4 + i, 7 - i * 2, 1); }
  if (active) { const s = active, c = Math.floor(t * 6) % 2 ? '#ffffff' : '#ffe14d', x0 = s.x - 40, x1 = s.x + 40, y0 = s.y - oy - 125, y1 = s.y - oy + 12; for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]] as const) { stroke(g, c, x, y, x + dx * 8, y, 2); stroke(g, c, x, y, x, y + dy * 8, 2); } }
  if (performance.now() < kitty.happy) { const h = (kitty.happy - performance.now()) / 2600, hy = kitty.y - oy - 26 - (1 - h) * 12; box(g, '#ff5a8a', kitty.x - 3, hy, 3, 3); box(g, '#ff5a8a', kitty.x + 1, hy, 3, 3); box(g, '#ff5a8a', kitty.x - 2, hy + 2, 5, 3); box(g, '#ff5a8a', kitty.x, hy + 5, 1, 1); }
  if (!me.moved && !matchMedia('(pointer: coarse)').matches) { const x = Math.round(me.x), y = Math.round(me.y - oy) - 46; box(g, '#17151a', x - 27, y - 1, 55, 13); box(g, '#fff8ea', x - 26, y, 53, 11); centered(g, 'WASD TO WALK', x + 1, y + 3, '#17151a'); box(g, '#fff8ea', x - 1, y + 11, 3, 3); }
  ctx.drawImage(view[0], 0, 0);
  if (shown?.game && !dialog.hidden) shotG.drawImage(shown.screen!, 0, 0);
}

let lastScroll = -1;
function frame(now: number) {
  requestAnimationFrame(frame);
  if (now - last < 15) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
  const moving = walk(dt), bustle = [crowd, bots].map((c) => c.update(dt, me, still.matches)).includes(true);
  if (clawRun) { clawRun += dt / 1.5; if (clawRun >= 1) { clawRun = 0; grab(); } }
  if (moving && keys.size && !clawRun) { const f = facing(); if (f !== dismissed) dismissed = undefined; if (f && f !== dismissed) open(f, true); else if (!f && active && hideAt === Infinity) open(undefined); }
  if (hideAt && now > hideAt) { hideAt = 0; open(undefined); }
  const scrolled = lastScroll !== scrollY; lastScroll = scrollY;
  // Screens run at 15 frames a second like the real thing. Redraw in between only when something moved.
  const beat = Math.floor(t * 15) !== tick; tick = Math.floor(t * 15);
  if (still.matches && !moving && !scrolled && !dirty && !clawRun && !beat) return;
  if (beat || moving || bustle || scrolled || dirty) draw(beat || dirty);
  dirty = false;
}

layout();
let width = document.documentElement.clientWidth, height = window.innerHeight;
addEventListener('resize', () => {
  // Phone browsers resize when their address bar hides. Only rebuild when it matters.
  const w = document.documentElement.clientWidth, h = window.innerHeight; if (w === width && Math.abs(h - height) < 1) return;
  const turned = w !== width; width = w; height = h; if (turned) { me.x = 0; me.y = 0; me.path = null; } layout(); dirty = true;
});
// The pixel font changes how tall the note and banner are, so measure again once it is in.
document.fonts.ready.then(() => { if (!me.moved) me.y = 0; layout(); dirty = true; });
document.documentElement.classList.add('ready');
requestAnimationFrame(frame);
