// Everything standing in the room: cabinets, people, the cat, the claw machine, the jukebox.
// Sprites are drawn with their feet at (0, 0), so x is the middle and y is where they touch the floor.
import type { Game } from '../data/site';
import { box, centered, disc, hash, mod, sheet, stroke, textWidth, type G } from './draw';
import { SW } from './demakes';

export const CAB_W = 74, CAB_H = 122;
/** Where the screen sits, relative to the cabinet's foot. */
export const SCREEN = { x: -SW / 2, y: -96 };

const shade = (hex: string, k: number) => {
  const v = parseInt(hex.slice(1), 16);
  const c = [v >> 16, (v >> 8) & 255, v & 255].map((n) => Math.max(0, Math.min(255, Math.round(k < 1 ? n * k : n + (255 - n) * (k - 1)))));
  return `rgb(${c.join()})`;
};

/** The parts of a cabinet that never move, drawn once per game. */
export function cabinet(game: Game, index: number): HTMLCanvasElement {
  const [canvas, g] = sheet(CAB_W + 12, CAB_H + 14);
  g.translate((CAB_W + 12) / 2, CAB_H);
  const { body, trim, marquee, rig } = game.cabinet;
  const dark = shade(body, 0.62), deep = shade(body, 0.38), lite = shade(body, 1.28), L = -CAB_W / 2;

  box(g, '#00000088', L - 3, -4, CAB_W + 8, 8);
  // Top, sides
  box(g, lite, L, -122, CAB_W, 5); box(g, shade(body, 1.5), L, -122, CAB_W, 1);
  box(g, body, L, -117, CAB_W, 117); box(g, dark, L + CAB_W - 3, -117, 3, 117); box(g, lite, L, -117, 1, 117);
  // Marquee: a lit sign with its own lettering
  box(g, '#0b0a0d', L + 3, -116, CAB_W - 6, 16); box(g, trim, L + 4, -115, CAB_W - 8, 14); box(g, shade(trim, 1.45), L + 4, -115, CAB_W - 8, 3);
  const wide = textWidth(marquee), ink = parseInt(trim.slice(1, 3), 16) * 0.3 + parseInt(trim.slice(3, 5), 16) * 0.59 + parseInt(trim.slice(5, 7), 16) * 0.11 > 125 ? '#141116' : '#fff8ea';
  if (wide <= 31) centered(g, marquee, 0, -113, ink, 2); else centered(g, marquee, 0, -110, ink);
  // Bezel
  box(g, '#141217', L + 2, -99, CAB_W - 4, 54); box(g, '#26222b', L + 2, -99, CAB_W - 4, 1); box(g, '#0a090b', L + 4, -97, CAB_W - 8, 50);
  // Control panel, tilted toward you
  box(g, deep, L - 1, -45, CAB_W + 2, 2); box(g, '#2c2932', L - 1, -43, CAB_W + 2, 9); box(g, '#403b48', L - 1, -43, CAB_W + 2, 2); box(g, trim, L - 1, -34, CAB_W + 2, 2);
  // Side art on the lower half, a different pattern per machine
  box(g, dark, L + 3, -32, CAB_W - 6, 30);
  for (let y = 0; y < 28; y++) for (let x = 0; x < CAB_W - 8; x++) {
    const on = [
      (x + y) % 14 < 5, Math.abs(((x + 4) % 16) - 8) + (y % 14) < 9, y > 27 - (8 + Math.sin(x * 0.45) * 6 + Math.sin(x * 0.17) * 6), (Math.floor(x / 5) + Math.floor(y / 5)) % 2 === 0,
      Math.abs(mod(x, 22) - 11) > y * 0.7 - 4 && Math.abs(mod(x, 22) - 11) < y * 0.7 + 1, hash(Math.floor(x / 3) * 7 + Math.floor(y / 3) * 31 + index) > 0.72,
    ][index % 6];
    if (on) box(g, (x + y * 2) % 5 ? body : trim, L + 4 + x, -31 + y, 1, 1);
  }
  // Coin door
  box(g, '#1a181d', -11, -29, 22, 24); box(g, '#322e38', -10, -28, 20, 22); box(g, '#141217', -6, -25, 4, 8); box(g, '#141217', 2, -25, 4, 8); box(g, '#ff5a36', -5, -24, 2, 3); box(g, '#ff5a36', 3, -24, 2, 3); box(g, '#141217', -5, -14, 10, 5);
  box(g, '#0a090b', L + 1, -3, CAB_W - 2, 3);

  // Rig
  if (rig === 'wheel') {
    for (let a = 0; a < 40; a++) box(g, '#0d0c10', Math.cos(a * 0.157) * 10 - 1, -39 + Math.sin(a * 0.157) * 7 - 1, 3, 3);
    box(g, '#5b5664', -8, -40, 17, 2); box(g, '#5b5664', -1, -39, 2, 6); disc(g, trim, 0, -39, 2); box(g, '#5b5664', 22, -46, 2, 8); box(g, '#ff3b30', 21, -49, 4, 4);
    // Bucket seat, seen from behind
    box(g, '#00000077', -15, 7, 31, 4); box(g, '#131216', -13, -4, 27, 13); box(g, shade(body, 0.8), -12, -18, 25, 20); box(g, shade(body, 1.15), -12, -18, 25, 2); box(g, '#17151a', -8, -14, 17, 13); box(g, trim, -1, -14, 3, 13); box(g, shade(body, 0.8), -7, -23, 15, 6); box(g, shade(body, 1.15), -7, -23, 15, 1);
  } else if (rig === 'gun') {
    for (const [s, c] of [[-1, trim], [1, '#4f93ff']] as const) { box(g, '#0d0c10', s * 22 - 4, -46, 9, 11); box(g, c, s * 22 - 3, -52, 6, 11); box(g, c, s * 22 - 3 + (s < 0 ? 4 : -2), -52, 4, 4); box(g, '#ffffff77', s * 22 - 3, -52, 6, 1); stroke(g, '#0d0c10', s * 22, -36, s * 26, -14, 2); }
    box(g, '#ff3b30', -5, -40, 4, 3); box(g, '#ffe14d', 2, -40, 4, 3);
  } else if (rig === 'board') {
    box(g, '#5b5664', -30, -41, 60, 2); box(g, '#5b5664', -30, -41, 2, 9); box(g, '#5b5664', 28, -41, 2, 9);
    box(g, '#00000077', -28, 8, 58, 4); box(g, trim, -26, 1, 53, 5); box(g, trim, -29, -1, 5, 4); box(g, trim, 25, -1, 5, 4); box(g, '#1c1a20', -24, 1, 49, 2); box(g, '#f4f1e8', -19, 6, 5, 4); box(g, '#f4f1e8', 15, 6, 5, 4);
  } else if (rig === 'bike') {
    stroke(g, '#c9ced4', -20, -46, 20, -46, 2); box(g, '#111', -25, -47, 8, 4); box(g, '#111', 18, -47, 8, 4); stroke(g, '#c9ced4', 0, -46, 0, -34, 3);
    box(g, '#00000077', -8, 8, 18, 4); stroke(g, trim, 0, -34, 0, 4, 3); box(g, '#131216', -5, -15, 12, 4); box(g, '#0d0c10', -3, -4, 8, 14); box(g, '#3b3842', -1, -2, 4, 10); box(g, '#9aa0a8', -9, 0, 5, 2); box(g, '#9aa0a8', 6, 0, 5, 2);
  } else {
    for (const [s, c] of [[-1, '#ff3b30'], [1, '#ffe14d']] as const) { box(g, '#0d0c10', s * 20 - 5 - 6, -41, 7, 5); box(g, '#9aa0a8', s * 20 - 8, -46, 2, 7); disc(g, c, s * 20 - 7, -48, 2); box(g, c, s * 20 + 1, -41, 3, 3); box(g, '#4f93ff', s * 20 + 6, -41, 3, 3); box(g, '#2fe38b', s * 20 + 1, -37, 3, 2); box(g, '#f4f1e8', s * 20 + 6, -37, 3, 2); }
    box(g, '#00000077', -9, 8, 20, 4); box(g, '#9aa0a8', -1, -5, 3, 13); box(g, '#2a262f', -7, 7, 15, 3); box(g, shade(body, 0.8), -9, -9, 19, 5); box(g, trim, -9, -9, 19, 1);
  }
  return canvas;
}

export interface Look { skin: string; hair: string; top: string; legs: string; shoes: string; cap?: string }

/** A person, about 14 x 26. dir: 0 down, 1 up, 2 left, 3 right. wave: above 0 lifts an arm, facing down only. */
export function person(g: G, x: number, y: number, dir: number, step: number, look: Look, wave = 0) {
  x = Math.round(x); y = Math.round(y);
  const f = Math.floor(step) % 4, bob = f % 2, a = f === 1 ? 1 : f === 3 ? -1 : 0, side = dir > 1, s = dir === 2 ? -1 : 1, Y = y - bob;
  const b = (c: string, bx: number, by: number, w: number, h: number) => box(g, c, side && s < 0 ? x - bx - w + 1 : x + bx, Y + by, w, h);
  box(g, '#00000066', x - 6, y - 1, 13, 3);
  if (side) { b(look.legs, -2 + a * 2, -8, 3, 6); b(look.legs, 0 - a * 2, -8, 3, 6); b(look.shoes, -2 + a * 2, -2, 5, 2); b(look.shoes, 0 - a * 2, -2, 5, 2); }
  else { b(look.legs, -4, -8, 4, 6 - (a > 0 ? 1 : 0)); b(look.legs, 1, -8, 4, 6 - (a < 0 ? 1 : 0)); b(look.shoes, -4, -2 - (a > 0 ? 1 : 0), 4, 2); b(look.shoes, 1, -2 - (a < 0 ? 1 : 0), 4, 2); }
  b(look.top, side ? -4 : -5, -17, side ? 8 : 11, 10); b('#00000033', side ? -4 : -5, -9, side ? 8 : 11, 2);
  if (side) { b('#00000033', -1 + a, -15, 3, 7); b(look.skin, -1 + a * 2, -9, 3, 2); }
  else { b(look.top, -7, -16 + a, 2, 7); b(look.skin, -7, -9 + a, 2, 2);
    if (wave > 0 && !dir) { b(look.top, 6, -20, 2, 6); b(look.skin, 6 + (Math.floor(wave * 6) % 2) * 2, -23, 2, 3); } else { b(look.top, 6, -16 - a, 2, 7); b(look.skin, 6, -9 - a, 2, 2); } }
  b(look.skin, -4, -26, 9, 9); b(look.hair, -5, -28, 11, 4);
  if (dir === 1) b(look.hair, -5, -28, 11, 9);
  else if (side) { b(look.hair, -5, -28, 5, 8); b('#1a1216', 2, -22, 1, 2); }
  else { b(look.hair, -5, -26, 1, 4); b(look.hair, 5, -26, 1, 4); b('#1a1216', -2, -22, 1, 2); b('#1a1216', 2, -22, 1, 2); }
  if (look.cap) { b(look.cap, -5, -29, 11, 4); if (side) b(look.cap, 4, -26, 5, 1); else if (!dir) b(look.cap, -4, -25, 9, 1); }
}

/** Someone's AI agent, about 14 x 27. Takes the same directions as a person. */
export function robot(g: G, x: number, y: number, dir: number, step: number, t: number, wave = 0) {
  x = Math.round(x); y = Math.round(y);
  const f = Math.floor(step) % 2, eyes = dir === 1 ? null : dir === 2 ? [-3, 0] : dir === 3 ? [1, 4] : [-2, 2];
  box(g, '#00000066', x - 6, y - 1, 13, 3);
  box(g, '#59616e', x - 4, y - 5, 3, 4 - f); box(g, '#59616e', x + 2, y - 5, 3, 3 + f); box(g, '#2a2f38', x - 5, y - 1 - f, 4, 2); box(g, '#2a2f38', x + 2, y - 2 + f, 4, 2);
  box(g, '#aeb8c4', x - 5, y - 15, 11, 10); box(g, '#7d8794', x - 5, y - 7, 11, 2); if (dir !== 1) box(g, '#ffd21f', x - 1, y - 12, 3, 3); // it won that token
  box(g, '#7d8794', x - 7, y - 14, 2, 7);
  if (wave > 0) { box(g, '#7d8794', x + 6, y - 19, 2, 7); box(g, '#d6302a', x + 6 + (Math.floor(wave * 6) % 2) * 2, y - 21, 2, 2); } else box(g, '#7d8794', x + 6, y - 14, 2, 7);
  box(g, '#cfd7e0', x - 6, y - 25, 13, 9); box(g, '#1c2430', x - 5, y - 23, 11, 5); if (dir === 1) box(g, '#7d8794', x - 5, y - 23, 11, 5);
  if (eyes) for (const e of eyes) box(g, '#5cf0e0', x + e, y - 22, 1, Math.floor(t * 1.3 + x) % 5 ? 3 : 1);
  box(g, '#7d8794', x, y - 28, 1, 3); box(g, Math.floor(t * 2) % 2 ? '#ff5a36' : '#8f1713', x - 1, y - 30, 3, 2);
}

/** The robots' entrance: a steel hatch with a scoreboard. */
export function hatch(g: G, x: number, y: number, t: number, wins: number) {
  box(g, '#00000066', x - 36, y - 2, 73, 6);
  box(g, '#3b434f', x - 34, y - 112, 69, 112); box(g, '#566070', x - 34, y - 112, 69, 3); box(g, '#252b34', x + 31, y - 109, 4, 109);
  box(g, '#17151a', x - 29, y - 106, 58, 13); centered(g, 'ROBOTS', x, y - 102, '#5cf0e0');
  for (let i = 0; i < 9; i++) box(g, i % 2 ? '#17151a' : '#ffd21f', x - 27 + i * 6, y - 88, 6, 4);
  box(g, '#1a1f27', x - 22, y - 80, 44, 80); box(g, '#707b8b', x - 20, y - 78, 40, 78); box(g, '#5d6777', x - 1, y - 78, 2, 78);
  for (const by of [-74, -42, -8]) for (const bx of [-17, 15]) box(g, '#3b434f', x + bx, y + by, 2, 2);
  box(g, '#17151a', x - 15, y - 66, 30, 17); for (const e of [-8, 5]) box(g, '#5cf0e0', x + e, y - 61, 4, Math.floor(t * 1.1) % 6 ? 6 : 2);
  box(g, '#17151a', x - 13, y - 34, 26, 11); centered(g, wins > 999 ? '999' : String(wins), x, y - 31, '#ffd21f');
}

/** The house cat. pose: 0 asleep, 1 sitting up and pleased. */
export function cat(g: G, x: number, y: number, pose: number, t: number) {
  const c = '#e08a3c', d = '#b5642a';
  box(g, '#00000066', x - 10, y - 1, 21, 3);
  if (!pose) { const br = Math.sin(t * 2) > 0 ? 1 : 0; box(g, c, x - 8, y - 6 - br, 16, 6 + br); box(g, d, x - 4, y - 6 - br, 2, 3); box(g, d, x, y - 6 - br, 2, 3); box(g, c, x + 5, y - 8, 7, 6); box(g, c, x + 5, y - 10, 2, 2); box(g, c, x + 10, y - 10, 2, 2); box(g, '#2a1710', x + 7, y - 5, 1, 1); box(g, '#2a1710', x + 10, y - 5, 1, 1); box(g, d, x - 10, y - 3, 8, 2); }
  else { box(g, c, x - 5, y - 10, 10, 10); box(g, '#f6e3c8', x - 2, y - 8, 4, 8); box(g, c, x - 5, y - 17, 11, 8); box(g, c, x - 5, y - 20, 3, 3); box(g, c, x + 3, y - 20, 3, 3); box(g, '#2a1710', x - 3, y - 14, 2, 1); box(g, '#2a1710', x + 2, y - 14, 2, 1); box(g, '#ff8fab', x, y - 12, 1, 1); stroke(g, d, x - 6, y - 2, x - 10, y - 9 + Math.sin(t * 8) * 2, 2); }
}

/** Claw machine. run goes 0 to 1 while it is grabbing. */
export function claw(g: G, x: number, y: number, t: number, run: number) {
  const L = x - 37; box(g, '#00000088', L - 3, y - 4, 82, 8); box(g, '#ff9fc0', L, y - 122, 74, 4); box(g, '#e0427a', L, y - 118, 74, 118); box(g, '#a32556', L + 71, y - 118, 3, 118);
  box(g, '#fff3d6', L + 4, y - 116, 66, 15); centered(g, 'LUCKY CLAW', x, y - 111, Math.floor(t * 3) % 2 ? '#e0427a' : '#2432c0');
  box(g, '#10131f', L + 5, y - 98, 64, 54); box(g, '#1c2742', L + 7, y - 96, 60, 50);
  const colors = ['#ff8fab', '#ffe14d', '#59d6ff', '#8fe36b', '#ff7a1a', '#c58cff'];
  for (let i = 0; i < 22; i++) { const px = L + 11 + (i % 11) * 5.2, py = y - 50 - Math.floor(i / 11) * 5 + (i % 3); disc(g, colors[i % 6]!, px, py, 3); box(g, '#14111a', px - 1, py - 1, 1, 1); box(g, '#14111a', px + 1, py - 1, 1, 1); }
  const cx = x + (run ? Math.sin(run * 3) * 16 : Math.sin(t * 0.8) * 22), drop = run ? Math.sin(Math.min(1, run) * Math.PI) * 24 : 0, open = run > 0.5 ? 2 : 5;
  box(g, '#8d94a3', L + 7, y - 95, 60, 1); box(g, '#c9ced4', cx - 3, y - 95, 7, 3); box(g, '#c9ced4', cx, y - 92, 1, 6 + drop); box(g, '#f4f1e8', cx - 3, y - 87 + drop, 7, 3); stroke(g, '#f4f1e8', cx - 2, y - 84 + drop, cx - open, y - 79 + drop); stroke(g, '#f4f1e8', cx + 2, y - 84 + drop, cx + open, y - 79 + drop); if (run > 0.5) disc(g, '#59d6ff', cx, y - 77 + drop, 3);
  box(g, '#ffffff22', L + 12, y - 96, 5, 50); box(g, '#ffffff22', L + 20, y - 96, 2, 50);
  box(g, '#2c2932', L - 1, y - 44, 76, 10); box(g, '#ffe14d', L - 1, y - 35, 76, 2); box(g, '#9aa0a8', x - 14, y - 49, 2, 8); disc(g, '#ff3b30', x - 13, y - 50, 3); box(g, '#2fe38b', x + 8, y - 42, 8, 4);
  box(g, '#c93368', L + 3, y - 31, 68, 27); for (let i = 0; i < 5; i++) { box(g, '#fff3d6', L + 8 + i * 13, y - 26, 3, 9); box(g, '#fff3d6', L + 5 + i * 13, y - 23, 9, 3); } box(g, '#14111a', x + 6, y - 18, 24, 14); box(g, '#322e38', x + 8, y - 16, 20, 4);
}

/** Jukebox. */
export function jukebox(g: G, x: number, y: number, t: number, on: boolean) {
  box(g, '#00000088', x - 30, y - 4, 64, 8); const arc = ['#ffb300', '#ff5a36', '#ffe14d', '#2fe38b', '#59d6ff'];
  for (let r = 28; r >= 16; r -= 2) { const c = r === 28 ? '#5c3218' : on ? arc[(r / 2 + Math.floor(t * 6)) % 5]! : arc[(r / 2) % 5]!; for (let py = 0; py <= r; py++) { const h = Math.floor(Math.sqrt(r * r - py * py)); box(g, c, x - h, y - 66 - py, h * 2 + 1, 1); } box(g, c, x - r, y - 66, r * 2 + 1, 62); }
  box(g, '#241109', x - 15, y - 78, 31, 26); disc(g, '#111014', x, y - 65, 10); disc(g, '#d6462f', x, y - 65, 3); if (on) { const a = t * 5; box(g, '#6d6a78', x + Math.cos(a) * 7, y - 65 + Math.sin(a) * 7, 2, 1); }
  box(g, '#fff3d6', x - 14, y - 49, 29, 9); for (let i = 0; i < 3; i++) { box(g, '#d6462f', x - 12, y - 47 + i * 2, 11, 1); box(g, '#2432c0', x + 2, y - 47 + i * 2, 11, 1); }
  box(g, '#3a1d0e', x - 14, y - 37, 29, 30); for (let i = 0; i < 7; i++) box(g, on && Math.sin(t * 9 + i * 1.7) > 0 ? '#ffb300' : '#7a4a24', x - 12 + i * 4, y - 35, 2, 26); box(g, '#241109', x - 28, y - 5, 57, 5);
  if (on) for (let i = 0; i < 3; i++) { const q = mod(t * 0.5 + i / 3, 1), nx = x + 18 + Math.sin(q * 6 + i) * 6, ny = y - 90 - q * 26; g.globalAlpha = 1 - q; box(g, arc[i]!, nx, ny, 3, 2); box(g, arc[i]!, nx + 2, ny - 6, 1, 7); g.globalAlpha = 1; }
}

/** The gap we keep for the next machine: tape on the floor, a crate, a hand-written sign. */
export function crate(g: G, x: number, y: number) {
  for (let i = 0; i < 12; i++) { const c = i % 2 ? '#ffd21f' : '#17151a'; box(g, c, x - 36 + i * 6, y + 8, 6, 3); box(g, c, x - 36 + i * 6, y - 46, 6, 3); if (i < 9) { box(g, c, x - 39, y - 46 + i * 6, 3, 6); box(g, c, x + 36, y - 46 + i * 6, 3, 6); } }
  box(g, '#00000077', x - 28, y - 3, 60, 7); box(g, '#c08a4e', x - 28, y - 62, 56, 6); box(g, '#9a6a38', x - 28, y - 56, 56, 56); for (let i = 0; i < 5; i++) box(g, '#7c5228', x - 28, y - 46 + i * 11, 56, 1);
  box(g, '#b27d43', x - 28, y - 56, 5, 56); box(g, '#b27d43', x + 23, y - 56, 5, 56); box(g, '#b27d43', x - 28, y - 56, 56, 5); box(g, '#b27d43', x - 28, y - 5, 56, 5); stroke(g, '#b27d43', x - 24, y - 8, x + 21, y - 52, 4);
  box(g, '#f4eeda', x - 21, y - 43, 43, 25); box(g, '#cfc6aa', x - 21, y - 19, 43, 1); centered(g, 'next game', x, y - 40, '#1b1b22'); centered(g, 'goes', x, y - 33, '#1b1b22'); centered(g, 'here', x, y - 26, '#d6302a');
}
