// One tiny looping "attract mode" per game, 64 x 48 pixels, drawn from scratch.
// Each function gets a canvas and the time in seconds. Add yours under the game's id.
import { box, centered, disc, hash, mod, stroke, type G } from './draw';

export const SW = 64, SH = 48;
type Demake = (g: G, t: number) => void;

/* ---------- shared pieces ---------- */

interface Road {
  horizon: number; ground: [string, string]; tar: [string, string]; edge: [string, string]; line?: string;
  bend?: number; speed?: number; width?: number;
  prop?: (x: number, y: number, s: number, side: number, i: number) => void;
}
/** The old scanline trick: every row of road is one strip, squeezed toward the horizon. */
function road(g: G, t: number, o: Road) {
  const { horizon: h, bend = 1, speed = 1, width = 46 } = o;
  const curve = Math.sin(t * 0.55) * bend;
  const mid = (p: number) => 32 + curve * (1 - p) ** 2 * 26;
  for (let y = h; y < SH; y++) {
    const p = (y - h + 0.5) / (SH - h);
    const odd = Math.floor(1.6 / (p + 0.06) + t * 5 * speed) % 2;
    const w = 3 + p * width, x = mid(p) - w / 2, rim = 1 + p * 3;
    box(g, o.ground[odd]!, 0, y, SW, 1);
    box(g, o.edge[odd]!, x - rim, y, w + rim * 2, 1);
    box(g, o.tar[odd]!, x, y, w, 1);
    if (o.line && odd) box(g, o.line, mid(p) - p, y, 1 + p * 1.6, 1);
  }
  if (o.prop) for (let k = 0; k < 7; k++) {
    const i = Math.floor(t * speed * 0.9 + k);
    const d = 1 - mod(k / 7 - mod(t * speed * 0.9, 1) / 7, 1);
    const p = d ** 3;
    if (p < 0.02) continue;
    const w = 3 + p * width;
    for (const side of [-1, 1]) o.prop(mid(p) + side * (w / 2 + 3 + p * 11), h + p * (SH - h), p, side, 6 - i);
  }
  return curve;
}

function rear(g: G, x: number, y: number, paint: string, dark: string, roof = paint) {
  box(g, '#07070a', x - 8, y - 2, 4, 3); box(g, '#07070a', x + 5, y - 2, 4, 3);
  box(g, roof, x - 4, y - 9, 9, 1); box(g, '#182433', x - 5, y - 8, 11, 3); box(g, '#4b6b8c', x - 3, y - 8, 3, 1);
  box(g, paint, x - 8, y - 5, 17, 4); box(g, dark, x - 8, y - 2, 17, 1);
  box(g, '#ff3b30', x - 7, y - 4, 4, 1); box(g, '#ff3b30', x + 4, y - 4, 4, 1); box(g, '#f2ead0', x - 1, y - 3, 3, 1);
}
const bands = (g: G, colors: string[], to: number) => colors.forEach((c, i) => box(g, c, 0, (i * to) / colors.length, SW, to / colors.length + 1));
const hills = (g: G, color: string, base: number, amp: number, f: number, shift = 0) => {
  for (let x = 0; x < SW; x++) {
    const v = (Math.abs(mod((x + shift) * f, 2) - 1) + 0.5 * Math.abs(mod((x + shift) * f * 2.3, 2) - 1)) / 1.5;
    box(g, color, x, base - v * amp, 1, v * amp + 1);
  }
};
const falling = (g: G, t: number, color: string, count: number, speed: number, slant: number, len: number) => {
  for (let i = 0; i < count; i++) {
    const y = mod(hash(i) * 60 + t * speed * (0.7 + hash(i + 50) * 0.6), 58) - 6;
    const x = mod(hash(i + 99) * 80 - y * slant, 70) - 3;
    for (let k = 0; k < len; k++) box(g, color, x - k * slant, y + k, 1, 1);
  }
};

/* ---------- the games ---------- */

export const demakes: Record<string, Demake> = {
  'ash-in-shibuya'(g, t) {
    bands(g, ['#0d0b2b', '#1c1250', '#3b1a6b', '#7a2b80'], 24);
    for (let i = 0; i < 8; i++) {
      const h = 10 + hash(i + 3) * 13;
      box(g, i % 2 ? '#110d2e' : '#1a1442', i * 8, 24 - h, 8, h);
      const on = hash(i + Math.floor(t * 2 + i)) > 0.2;
      box(g, on ? ['#ff2d78', '#18d1e0', '#ffb300', '#2fe38b'][i % 4]! : '#38265e', i * 8 + 2, 26 - h, 3, h - 6);
    }
    const tx = mod(t * 22, 120) - 40;
    box(g, '#5a4d86', 0, 20, SW, 1); box(g, '#dfe8ee', tx, 16, 38, 4); box(g, '#7ac143', tx, 19, 38, 1);
    for (let i = 0; i < 9; i++) box(g, '#ffe9a8', tx + 2 + i * 4, 17, 2, 1);
    road(g, t, { horizon: 24, ground: ['#1b1838', '#211d44'], tar: ['#2b2850', '#322e5c'], edge: ['#ff2d78', '#f5f0ff'], line: '#f5f0ff', speed: 1.2 });
    rear(g, 32 + Math.sin(t) * 5, 44, '#3d5bff', '#1d2e9c');
    falling(g, t, '#ffffff', 16, 12, 0.3, 1);
  },
  speedflipple(g, t) {
    bands(g, ['#0f3fa8', '#1a5bd1', '#2f80ee', '#69aeff'], 38);
    for (let i = 0; i < 5; i++) { box(g, '#ffffff22', i * 14 + 3, 0, 2, 38); }
    box(g, '#e8f1ff', 0, 30, SW, 1); box(g, '#1aa35a', 0, 38, SW, 10); for (let i = 0; i < 5; i++) box(g, '#158a4b', mod(i * 16 - t * 26, 80) - 8, 38, 8, 10);
    const c = mod(t, 2.4) / 2.4, up = Math.sin(c * Math.PI);
    const x = 8 + c * 34, y = 35 - up * 22, a = c < 0.25 ? -c * 3 : -0.75 + (c - 0.25) * 9.2;
    const hit = c > 0.82, bx = hit ? 48 + (c - 0.82) * 110 : 48, by = hit ? 17 - (c - 0.82) * 70 : 17 + Math.sin(t * 4) * 1.5;
    disc(g, '#f4f1e8', bx, by, 6); box(g, '#9aa6bd', bx - 2, by - 2, 4, 4); box(g, '#9aa6bd', bx - 5, by + 1, 2, 2); box(g, '#9aa6bd', bx + 3, by + 3, 2, 2);
    if (c > 0.8 && c < 0.9) for (let i = 0; i < 8; i++) box(g, '#ffe14d', 45 + Math.cos(i * 0.78) * 9, 18 + Math.sin(i * 0.78) * 9, 2, 2);
    for (let i = 1; i < 6; i++) { const q = Math.max(0, c - i * 0.025); box(g, i < 3 ? '#fff3b0' : '#ff8a1f', 8 + q * 34 - 5, 35 - Math.sin(q * Math.PI) * 22 - 2, 4 - i * 0.5, 4 - i * 0.5); }
    g.save(); g.translate(Math.round(x), Math.round(y) - 3); g.rotate(Math.round(a / 0.39) * 0.39);
    box(g, '#ff6a13', -8, -2, 16, 5); box(g, '#ff8f45', -4, -5, 8, 3); box(g, '#12263f', -3, -4, 6, 2); box(g, '#0f2038', -9, -5, 3, 2);
    box(g, '#0a0a0c', -7, 2, 4, 4); box(g, '#0a0a0c', 3, 2, 4, 4); box(g, '#ffd23f', -6, 3, 2, 2); box(g, '#ffd23f', 4, 3, 2, 2); g.restore();
  },
  overdeep(g, t) {
    bands(g, ['#f7a184', '#f9b790', '#fccfa2'], 38);
    for (let x = 0; x < SW; x++) { const d = 15 + Math.sin(x * 0.22 + t * 2) * 1.6 + Math.sin(x * 0.09 - t) * 2; box(g, '#0a5168', x, 0, 1, d); box(g, '#c9f5ea', x, d, 1, 1); box(g, '#073a50', x, 0, 1, d * 0.5); }
    const fx = mod(-t * 9, 84) - 10; box(g, '#2fa3b0', fx, 5, 8, 3); box(g, '#2fa3b0', fx + 8, 4, 2, 5); box(g, '#fff', fx + 1, 6, 1, 1);
    for (let i = 0; i < 18; i++) { const y = 38 - mod(hash(i) * 26 + t * 22, 25); box(g, i % 3 ? '#1c8ba0' : '#c9f5ea', 10 + hash(i + 7) * 6, y, 2, 3); }
    hills(g, '#b8604f', 40, 7, 0.07); box(g, '#7d3540', 0, 39, SW, 9); box(g, '#5f2434', 0, 44, SW, 4);
    box(g, '#33182a', 48, 22, 3, 18); box(g, '#33182a', 57, 22, 3, 18); box(g, '#33182a', 45, 21, 18, 3); disc(g, '#ffd34d', 54, 29, 4); disc(g, Math.sin(t * 6) > 0 ? '#fff6c9' : '#d9762b', 54, 29, 2);
    const shot = mod(t, 0.7) / 0.7;
    box(g, '#1b0f1c', 27, 37, 2, 6); box(g, '#1b0f1c', 31, 37, 2, 6); box(g, '#efe7d6', 26, 30, 8, 7); box(g, '#e2542c', 27, 31, 4, 5); box(g, '#efe7d6', 27, 25, 6, 5); box(g, '#1b0f1c', 29, 26, 4, 2); box(g, '#1b0f1c', 33, 31, 8, 2);
    if (shot < 0.18) box(g, '#fff6c9', 41, 30, 4, 4); box(g, '#ffe14d', 42 + shot * 26, 31, 4, 1);
  },
  'low-sun'(g, t) {
    bands(g, ['#e8603c', '#f58642', '#ffae4d', '#ffd27a'], 22); disc(g, '#fff3cf', 20, 17, 7);
    box(g, '#2d7590', 0, 20, SW, 6); for (let i = 0; i < 5; i++) box(g, '#ffe3a0', 13 + hash(i + Math.floor(t * 5)) * 8, 21 + i, 9 - i, 1);
    const c = road(g, t, { horizon: 25, ground: ['#a4553a', '#b0603f'], tar: ['#4c3f4c', '#554755'], edge: ['#f7ead2', '#a4553a'], line: '#ffd27a', bend: 1.4, speed: 1.4,
      prop: (x, y, s, side) => { if (side < 0) box(g, '#f7ead2', x, y - 7 * s, 1 + s * 2, 7 * s); else { box(g, '#7c3a30', x, y - 16 * s, 16 * s + 1, 16 * s); box(g, '#93493a', x, y - 16 * s, 16 * s + 1, 2 * s); } } });
    const x = 32 - c * 5, y = 43, l = Math.round(c * 4);
    box(g, '#ef4b2f', x - 9, y, 18, 2); box(g, '#fff3cf', x - 7, y + 2, 2, 2); box(g, '#fff3cf', x + 5, y + 2, 2, 2);
    stroke(g, '#1f2a44', x - 5, y - 2, x - 1 + l, y - 8, 3); stroke(g, '#1f2a44', x + 5, y - 2, x + 1 + l, y - 8, 3);
    stroke(g, '#f6efe0', x + l, y - 9, x + l * 1.6, y - 15, 5); stroke(g, '#f6efe0', x + l, y - 14, x + 11 + l, y - 17 + l, 2); stroke(g, '#f6efe0', x + l, y - 14, x - 9 + l, y - 12 - l, 2);
    disc(g, '#17171c', x + 2 + l * 1.7, y - 19, 3);
  },
  'muse-world'(g, t) {
    bands(g, ['#6f9fe0', '#93bdf0', '#f6b9c1', '#ffdcbc'], 40);
    for (let i = 0; i < 4; i++) { const x = mod(i * 23 - t * 4, 90) - 14; box(g, '#ffffffbb', x, 5 + i * 3, 12, 2); box(g, '#ffffffbb', x + 3, 4 + i * 3, 6, 1); }
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 9; i++) {
      const sp = 6 + layer * 9, n = i + Math.floor((t * sp) / 10), x = i * 10 - mod(t * sp, 10) - 6, h = 10 + hash(n + layer * 40) * (layer ? 14 : 22);
      box(g, layer ? '#5c4a78' : '#9a86b5', x, 41 - h, 9, h);
      if (!layer && n % 6 === 0) { box(g, '#9a86b5', x + 3, 34 - h, 3, 8); box(g, '#9a86b5', x + 4, 29 - h, 1, 6); }
      if (layer) for (let k = 0; k < h - 4; k += 4) { if (hash(n * 9 + k) > 0.4) box(g, '#ffe9b0', x + 2, 43 - h + k, 2, 2); if (hash(n * 7 + k) > 0.4) box(g, '#ffe9b0', x + 6, 43 - h + k, 1, 2); }
    }
    box(g, '#3f86a8', 0, 41, SW, 7); for (let i = 0; i < 6; i++) box(g, '#a9dbe2', mod(i * 17 - t * 24, 80) - 8, 42 + (i % 3) * 2, 6, 1);
    const y = 21 + Math.sin(t * 2.2) * 4, w = Math.sin(t * 9) * 5;
    stroke(g, '#fff6ee', 26, y - 1, 15, y - 3 - w, 3); stroke(g, '#fff6ee', 38, y - 1, 49, y - 3 - w, 3);
    disc(g, '#ff8fab', 32, y, 8); for (let i = 0; i < 18; i++) box(g, '#ff8fab', 31 + Math.cos(i * 0.349) * 9.5, y - 1 + Math.sin(i * 0.349) * 9.5, 3, 3); for (let i = 0; i < 9; i++) box(g, '#ff6f93', 27 + hash(i) * 11, y + 6 + (i % 3), 2, 1); box(g, '#ff7a9b', 28, y + 10, 2, 3); box(g, '#ff7a9b', 35, y + 10, 2, 3);
    disc(g, '#ffd3c4', 32, y, 5); const blink = mod(t, 3) < 0.12; box(g, '#2b1220', 29, y - 1, 2, blink ? 1 : 2); box(g, '#2b1220', 34, y - 1, 2, blink ? 1 : 2); box(g, '#2b1220', 31, y + 2, 3, 1);
  },
  tidebreak(g, t) {
    const other = mod(t, 8) > 4, flash = mod(t, 4) < 0.12;
    bands(g, other ? ['#1a0833', '#340f55', '#661f80'] : ['#ffdf9e', '#ffc07a', '#ff9d6b'], 24); disc(g, other ? '#ff4fa0' : '#ff6b45', 32, 15, 7);
    for (let x = 0; x < 24; x++) { const h = 26 - x * 0.75 + Math.sin(t * 3 + x * 0.5) * 2; for (const s of [x, 63 - x]) { box(g, other ? '#7a1fa2' : '#18a0a6', s, 30 - h, 1, h); box(g, other ? '#7dffea' : '#f4fffb', s, 30 - h, 1, 2); box(g, other ? '#4b1175' : '#0c6f80', s, 36 - h, 1, h * 0.7); } }
    road(g, t, { horizon: 26, ground: other ? ['#4b1175', '#5a1789'] : ['#0c6f80', '#0f7d8f'], tar: other ? ['#140822', '#1c0b30'] : ['#3b4450', '#434d5a'], edge: other ? ['#7dffea', '#ff4fa0'] : ['#ffffff', '#ff6b45'], line: other ? '#7dffea' : '#fff', speed: 1.6 });
    rear(g, 32 - Math.sin(t * 0.55) * 7, 44, '#f4f1ea', '#a5a094'); if (mod(t, 2) < 0.7) { box(g, '#7dffea', 28, 43, 2, 3); box(g, '#7dffea', 35, 43, 2, 3); }
    if (flash) box(g, '#ffffff', 0, 0, SW, SH);
  },
  'zombie-truck'(g, t) {
    bands(g, ['#7d1512', '#b32a16', '#e0531f', '#ff9130'], 30); disc(g, '#ffd66b', 44, 20, 9);
    for (let i = 0; i < 9; i++) { const n = i + Math.floor((t * 7) / 9), h = 9 + hash(n) * 15; box(g, '#4d0f12', i * 9 - mod(t * 7, 9) - 5, 32 - h, 8, h); }
    box(g, '#2a1413', 0, 32, SW, 16); for (let i = 0; i < 5; i++) box(g, '#5c3a2a', mod(i * 18 - t * 40, 90) - 10, 40, 9, 1);
    const b = Math.floor(t * 12) % 2;
    for (let i = 0; i < 9; i++) { const x = mod(i * 13 + hash(i) * 8 - t * 40, 112) - 10; const y = 33 + (i % 3) * 3; if (x < 38) { if (x > 20) { box(g, '#8fd14f', x + hash(i) * 6, y - 14 + hash(i + 2) * 8, 2, 2); box(g, '#c01f1f', x + 4, y - 10 + hash(i + 5) * 8, 2, 2); } continue; }
      box(g, '#6fae3d', x, y - 9, 4, 4); box(g, '#ff2b1c', x, y - 8, 1, 1); box(g, '#2d3a2b', x, y - 5, 4, 5); box(g, '#6fae3d', x - 4, y - 5 + ((i + b) % 2), 4, 1); box(g, '#1b241a', x + (b ? 0 : 2), y, 2, 3); }
    const y = 41 + b; box(g, '#e0b52c', 6, y - 12, 26, 9); box(g, '#b98a16', 6, y - 5, 26, 2); box(g, '#e0b52c', 20, y - 18, 9, 6); box(g, '#16222b', 23, y - 17, 5, 4); box(g, '#3a3d40', 10, y - 16, 2, 5); box(g, '#cfd3d6', 32, y - 9, 3, 7); box(g, '#cfd3d6', 35, y - 5, 2, 2); box(g, '#fffbe0', 30, y - 10, 2, 2);
    disc(g, '#0b0b0c', 12, y - 1, 4); disc(g, '#0b0b0c', 27, y - 1, 4); disc(g, '#7c7f82', 12, y - 1, 1); disc(g, '#7c7f82', 27, y - 1, 1);
    box(g, '#23262a', 9, y - 19, 11, 2); if (b) { box(g, '#fff3a8', 20, y - 20, 4, 4); box(g, '#ffe14d', 28, y - 19, 34, 1); }
  },
  changthang(g, t) {
    bands(g, ['#7fb4d9', '#a8cfe4', '#d9e6e2', '#f3dcc0'], 24); hills(g, '#e9eef0', 24, 15, 0.045, t * 0.4); hills(g, '#8a7f9c', 25, 10, 0.06, t * 0.8 + 20); box(g, '#2f93a3', 0, 23, SW, 3); box(g, '#9fdad8', 0, 23, SW, 1);
    const c = road(g, t, { horizon: 26, ground: ['#c08a4c', '#c99556'], tar: ['#a87038', '#b07940'], edge: ['#b98246', '#c99556'], bend: 0.8, speed: 0.6, prop: (x, y, s, _side, i) => { if (mod(i, 3) === 0) { box(g, '#e8e2d2', x, y - 6 * s, 6 * s + 1, 4 * s + 1); box(g, '#2b2320', x + 5 * s, y - 7 * s, 3 * s + 1, 3 * s); } else box(g, '#7d5a2b', x, y - 3 * s, 4 * s + 1, 3 * s); } });
    const x = 32 - c * 4, b = hash(Math.floor(t * 12)) > 0.6 ? 1 : 0;
    for (let i = 0; i < 10; i++) disc(g, i % 2 ? '#dcb27c' : '#e9c794', x - 9 + hash(i + Math.floor(t * 9)) * 19, 44 + hash(i * 3 + Math.floor(t * 9)) * 3, 1 + Math.floor(hash(i) * 2));
    const y = 42 - b; box(g, '#0b0b0c', x - 8, y, 4, 4); box(g, '#0b0b0c', x + 5, y, 4, 4); box(g, '#f5f0e4', x - 8, y - 7, 17, 8); box(g, '#f5f0e4', x - 7, y - 13, 15, 6); box(g, '#26404a', x - 5, y - 12, 11, 5); box(g, '#e0482f', x - 6, y - 15, 13, 2); disc(g, '#23262a', x, y - 3, 3); box(g, '#ff3b30', x - 8, y - 5, 2, 3); box(g, '#ff3b30', x + 7, y - 5, 2, 3);
  },
  'strada-passo-sera'(g, t) {
    bands(g, ['#c9445c', '#ea6f5e', '#f89a68', '#ffcf86'], 20); disc(g, '#fff1c4', 42, 17, 6); box(g, '#27668a', 0, 19, SW, 7); for (let i = 0; i < 6; i++) box(g, '#ffdf9e', 36 + hash(i + Math.floor(t * 4)) * 8, 20 + i, 9 - i, 1);
    hills(g, '#6d2f4e', 26, 13, 0.035, 8); for (let i = 0; i < 4; i++) { box(g, ['#f8e2c0', '#f2b27a', '#e9745a'][i % 3]!, 2 + i * 4, 17 + (i % 2) * 2, 4, 5); box(g, '#8a2f35', 2 + i * 4, 16 + (i % 2) * 2, 4, 1); }
    const c = road(g, t, { horizon: 26, ground: ['#5b7a3d', '#658645'], tar: ['#6f6470', '#786c79'], edge: ['#e8e0d4', '#c8303a'], line: '#f5efe2', bend: 1.5, speed: 1.3, prop: (x, y, s) => { box(g, '#1f3d2b', x - 1.5 * s, y - 20 * s, 4 * s + 1, 20 * s); box(g, '#2f5a3d', x - 1.5 * s, y - 18 * s, 1.5 * s + 1, 14 * s); } });
    rear(g, 32 - c * 6, 44, '#d3202a', '#8e0f1c');
  },
  breakline(g, t) {
    bands(g, ['#7cc8ee', '#a9ddf5'], 17); box(g, '#12324a', 0, 11, SW, 8); for (let i = 0; i < 13; i++) box(g, '#24557a', i * 5, 11, 1, 8);
    const sway = Math.sin(t * 0.8) * 5; for (let y = 19; y < SH; y++) box(g, Math.floor(16 / (y - 17) + t) % 2 ? '#4fb542' : '#5cc44d', 0, y, SW, 1);
    const cone = (x: number, y: number, h: number, a: string, b: string) => { for (let i = 0; i < h; i++) { const w = (i / h) * h * 0.9; box(g, a, x - w / 2, y - h + i, w + 1, 1); box(g, b, x + w * 0.1, y - h + i, w * 0.4 + 1, 1); } };
    const can = (x: number, y: number, w: number, h: number, a: string, b: string) => { box(g, a, x, y - h, w, h); box(g, b, x + w * 0.65, y - h, w * 0.35, h); box(g, '#fff', x, y - h * 0.6, w, h * 0.16); };
    cone(12 - sway, 26, 9, '#f03e2f', '#b32216'); can(28 - sway, 25, 5, 8, '#ffd21f', '#d89f00'); cone(50 - sway, 26, 9, '#f03e2f', '#b32216');
    const pop = Math.sin(t * 1.7) > 0 ? 1 : 0; box(g, '#1a1d25', 34 - sway + pop * 3, 18, 3, 7); box(g, '#ff7a1a', 34 - sway + pop * 3, 17, 3, 3);
    can(-2 - sway * 1.6, 44, 13, 21, '#2d6df6', '#1746b8'); cone(57 - sway * 1.6, 44, 20, '#2d6df6', '#1746b8');
    const s = mod(t, 0.4) / 0.4; for (const o of [0, 0.5]) { const q = mod(s + o, 1); box(g, '#ffe600', 40 - q * 5, 36 - q * 16, 3 - q * 2, 3 - q * 2); }
    box(g, '#23262e', 38, 38, 6, 10); box(g, '#3b404c', 39, 35, 3, 4); box(g, '#ff3fa4', 43, 35, 7, 6); box(g, '#ff7cc2', 44, 36, 3, 2); box(g, '#d99a72', 41, 43, 6, 5);
    const k = Math.floor(t / 1.3); disc(g, ['#ff3fa4', '#ffe600', '#ff7a1a'][k % 3]!, 8 + hash(k) * 46, 8 + hash(k + 9) * 24, 3); box(g, ['#ff3fa4', '#ffe600', '#ff7a1a'][k % 3]!, 10 + hash(k) * 46, 10 + hash(k + 9) * 24, 1, 2 + mod(t, 1.3) * 5);
  },
  'ihen-kairo'(g, t) {
    const k = Math.floor(t / 0.13), dim = hash(k) > 0.93; box(g, '#060507', 0, 0, SW, SH);
    const step = mod(t * 0.35, 1);
    for (let y = 30; y < SH; y++) box(g, Math.floor(18 / (y - 27) + step * 3) % 2 ? '#3b2418' : '#442b1d', 32 - (y - 20) * 1.35, y, (y - 20) * 2.7, 1);
    for (let i = 4; i >= 0; i--) { const d = (i + 1 - step) / 5, p = 1 - d, o = 9 + p * p * 30, h = 10 + p * p * 34, w = 1 + p * p * 8, y = 25 - h / 2; for (const s of [-1, 1]) { const x = s < 0 ? 32 - o - w : 32 + o; box(g, dim ? '#4b4333' : p > 0.35 ? '#d2c197' : '#7d7155', x, y, w, h); box(g, '#17110f', x, y + h * 0.3, w, 1); box(g, '#17110f', x, y + h * 0.6, w, 1); box(g, '#17110f', x + w / 2, y, 1, h); } }
    box(g, dim ? '#3a3326' : '#cbb98d', 23, 17, 18, 14); box(g, '#17110f', 23, 17, 18, 1); box(g, '#17110f', 31, 17, 2, 14);
    const cyc = mod(t, 7); if (cyc > 3) { const open = Math.min(5, (cyc - 3) * 3); box(g, '#030203', 33, 18, open, 13); if (cyc > 4.2) { box(g, '#fff', 34, 22, 1, 1); box(g, '#fff', 36, 22, 1, 1); } if (cyc > 5.6 && cyc < 5.9) { disc(g, '#e8e0d4', 32, 24, 14); disc(g, '#050305', 27, 21, 3); disc(g, '#050305', 37, 21, 3); disc(g, '#050305', 32, 32, 4); box(g, '#070507', 14, 6, 8, 34); box(g, '#070507', 42, 6, 8, 34); } }
    box(g, '#a3262b', 30, 4, 5, 6); box(g, '#ff7a4d', 31, 5, 3, 4); box(g, '#17110f', 32, 0, 1, 4);
  },
  'pluie-noire'(g, t) {
    box(g, '#1d2532', 0, 0, SW, SH); const s = t * 46;
    for (let i = 0; i < 4; i++) { const y = mod(i * 30 + s, 120) - 32; for (const x of [0, 50]) { box(g, '#0f1520', x, y, 14, 26); box(g, '#2a3546', x + 2, y + 2, 10, 22); box(g, hash(i + x) > 0.5 ? '#ffb648' : '#3a4a60', x + 4, y + 5, 3, 3); box(g, '#141b27', x + 8, y + 14, 3, 4); } }
    for (let i = 0; i < 6; i++) box(g, '#e9d58a', 31, mod(i * 12 + s, 72) - 10, 2, 6);
    const top = (x: number, y: number, body: string, roof: string, cop = false) => { box(g, body, x - 4, y - 7, 8, 14); box(g, '#0b0f16', x - 3, y - 3, 6, 7); box(g, roof, x - 2, y - 1, 5, 3); box(g, '#fff6cf', x - 4, y - 7, 2, 1); box(g, '#fff6cf', x + 2, y - 7, 2, 1); box(g, '#ff2b3a', x - 4, y + 6, 2, 1); box(g, '#ff2b3a', x + 2, y + 6, 2, 1); if (cop) { const f = Math.floor(t * 8) % 2; box(g, f ? '#ff2b3a' : '#4a1018', x - 2, y, 2, 2); box(g, f ? '#152a5c' : '#4f93ff', x + 1, y, 2, 2); } };
    for (let i = 0; i < 2; i++) top(i ? 41 : 23, mod(i * 40 + t * 21, 90) - 20, ['#7a8496', '#8c3f35'][i]!, '#59616f');
    const x = 32 + Math.sin(t * 1.4) * 9, f = Math.floor(t * 8) % 2; g.globalAlpha = 0.35; for (let i = 0; i < 12; i++) box(g, '#fff6cf', x - 4 - i * 0.5, 12 - i, 8 + i, 1); disc(g, f ? '#ff2b3a' : '#2f7bff', 26 + Math.sin(t * 1.4 - 0.5) * 9, 40, 9); g.globalAlpha = 1;
    top(x, 20, '#39424f', '#e5a823'); top(26 + Math.sin(t * 1.4 - 0.5) * 9, 39, '#eef1f5', '#d5dbe4', true); top(39 + Math.sin(t * 1.4 - 0.8) * 7, 43, '#eef1f5', '#d5dbe4', true); falling(g, t, '#9fb6d477', 34, 90, 0.4, 3);
    for (let i = 0; i < 5; i++) box(g, i < 1 + Math.floor(mod(t, 10) / 2) ? '#ffe14d' : '#3a4a60', 2 + i * 4, 2, 3, 3);
  },
  'downhill-mtb'(g, t) {
    bands(g, ['#f4c93c', '#f8dc66', '#fcedA0'], 30); disc(g, '#fff8d8', 14, 12, 6); hills(g, '#86c7aa', 32, 14, 0.05, t * 3); hills(g, '#3f9280', 38, 13, 0.08, t * 8);
    const hill = (x: number) => 35 + Math.sin(x * 0.045) * 4 + Math.sin(x * 0.11) * 2.2, s = t * 34;
    for (let i = 0; i < 7; i++) { const x = mod(i * 14 - t * 18, 98) - 14; for (let k = 0; k < 14; k++) box(g, '#1d5c55', x - k * 0.35, 25 + k + (i % 3) * 2, k * 0.7 + 1, 1); }
    for (let x = 0; x < SW; x++) { const y = hill(x + s); box(g, '#e08a4a', x, y, 1, 2); box(g, '#7a3b22', x, y + 2, 1, 20); if (hash(Math.floor(x + s)) > 0.86) box(g, '#5c2a18', x, y + 5 + hash(Math.floor(x + s) + 1) * 6, 1, 2); }
    const jump = mod(t, 3) < 1.1 ? Math.sin((mod(t, 3) / 1.1) * Math.PI) * 13 : 0, y1 = hill(24 + s) - 4 - jump, y2 = hill(38 + s) - 4 - jump * 0.85;
    const wheel = (x: number, y: number) => { disc(g, '#14161b', x, y, 4); disc(g, '#fcedA0', x, y, 2); box(g, '#14161b', x, y, 1, 1); }; wheel(24, y1); wheel(38, y2);
    stroke(g, '#e1262d', 24, y1, 30, y1 - 5); stroke(g, '#e1262d', 30, y1 - 5, 36, y2 - 7); stroke(g, '#e1262d', 36, y2 - 8, 38, y2); stroke(g, '#e1262d', 31, y1 - 1, 36, y2 - 6); stroke(g, '#e1262d', 24, y1, 31, y1 - 1);
    stroke(g, '#16324f', 31, y1 - 2, 27, y1 - 8, 2); stroke(g, '#f4f4f0', 27, y1 - 9, 32, y1 - 15, 3); stroke(g, '#f4f4f0', 33, y1 - 13, 36, y2 - 9, 1); disc(g, '#e1262d', 35, y1 - 18, 3); box(g, '#14161b', 36, y1 - 18, 3, 2);
  },
  'fossil-fuel'(g, t) {
    const bolt = mod(t, 3.4) < 0.16; bands(g, bolt ? ['#8c86a8', '#a49fba'] : ['#1a1724', '#2b2638', '#3d364c'], 24); for (let i = 0; i < 6; i++) disc(g, bolt ? '#c4c0d4' : '#4a4258', mod(i * 14 - t * 3, 84) - 8, 3 + (i % 2) * 2, 6);
    if (bolt) { stroke(g, '#fff9c4', 44, 6, 39, 13, 2); stroke(g, '#fff9c4', 39, 13, 45, 14, 1); stroke(g, '#fff9c4', 45, 14, 40, 23, 1); }
    hills(g, '#26212f', 26, 14, 0.05, 6);
    const c = road(g, t, { horizon: 26, ground: ['#2d2a2a', '#353130'], tar: ['#4a4552', '#524c5b'], edge: ['#d8d3c6', '#c21f1f'], line: '#f0b429', bend: 1.8, speed: 1.4, prop: (x, y, s) => { box(g, '#15131a', x, y - 15 * s, 7 * s + 1, 15 * s); box(g, '#221e29', x + 2 * s, y - 20 * s, 3 * s + 1, 8 * s); } });
    g.globalAlpha = 0.35; rear(g, 32 + c * 9, 38, '#9fd8ff', '#9fd8ff'); g.globalAlpha = 1; rear(g, 32 - c * 7, 45, '#c21f1f', '#7d0f12'); if (mod(t, 2.6) < 0.8) { box(g, '#59b8ff', 27 - c * 7, 44, 2, 3); box(g, '#59b8ff', 35 - c * 7, 44, 2, 3); } falling(g, t, '#aebbd488', 40, 80, 0.45, 3);
  },
  'indiranagar-drive'(g, t) {
    bands(g, ['#ff9d4d', '#ffb768', '#ffd596'], 26); for (let i = 0; i < 9; i++) { const h = 8 + hash(i + 2) * 11; box(g, ['#d9603f', '#f3d9b1', '#e4774f', '#7fa8a0'][i % 4]!, i * 8 - 4, 26 - h, 8, h); for (let k = 0; k < h - 3; k += 4) box(g, '#5a3a38', i * 8 - 1, 28 - h + k, 2, 2); }
    box(g, '#8d7f8a', 0, 9, SW, 3); box(g, '#75666f', 10, 12, 2, 14); box(g, '#75666f', 52, 12, 2, 14); const tx = mod(-t * 20, 130) - 45; box(g, '#f2ecf0', tx, 4, 40, 5); box(g, '#8a2a8f', tx, 7, 40, 1); for (let i = 0; i < 9; i++) box(g, '#29324a', tx + 2 + i * 4, 5, 3, 1);
    road(g, t, { horizon: 26, ground: ['#b9a68c', '#c2b096'], tar: ['#4a4450', '#524b58'], edge: ['#f5e9d0', '#1d1d1d'], line: '#f6ead2', bend: 0.5, speed: 0.8, prop: (x, y, s, _side, i) => { if (mod(i, 2)) return; box(g, '#4a3022', x, y - 14 * s, 2 * s + 1, 14 * s); disc(g, '#27804f', x + s, y - 17 * s, Math.round(7 * s)); disc(g, '#3fa868', x, y - 19 * s, Math.round(4 * s)); } });
    const x = 26 + Math.sin(t * 0.7) * 6, y = 44 + (Math.floor(t * 10) % 2 ? 0 : -1); box(g, '#0b0b0c', x - 8, y, 4, 3); box(g, '#0b0b0c', x + 5, y, 4, 3); box(g, '#f7c61b', x - 6, y - 16, 13, 8); box(g, '#26343a', x - 4, y - 14, 9, 4); box(g, '#1d7a43', x - 8, y - 8, 17, 8); box(g, '#f7c61b', x - 8, y - 8, 17, 1); box(g, '#ff3b30', x - 7, y - 6, 2, 2); box(g, '#ff3b30', x + 6, y - 6, 2, 2); box(g, '#f7c61b', x - 3, y - 5, 7, 2);
    box(g, '#e8e2d6', 48, 33, 7, 5); box(g, '#26343a', 49, 31, 5, 2); box(g, '#ff3b30', 48, 35, 1, 1); box(g, '#ff3b30', 54, 35, 1, 1);
  },
  'temple-run-ai-founders'(g, t) {
    box(g, '#ffcf5a', 0, 0, SW, SH); disc(g, '#fff4c9', 32, 18, 6); const s = mod(t * 1.5, 1);
    for (let y = 24; y < SH; y++) { const p = (y - 24) / 24, o = Math.floor(1.8 / (p + 0.08) + t * 6) % 2; box(g, '#3d2417', 0, y, SW, 1); box(g, o ? '#9c7048' : '#8a6040', 32 - 4 - p * 20, y, 8 + p * 40, 1); }
    for (let i = 4; i >= 0; i--) { const p = 1 - (i + 1 - s) / 5, q = p * p, o = 7 + q * 34, h = 24 + q * 24, w = 2 + q * 10; const c = ['#d99846', '#b8772f', '#8f5526', '#6b3d20', '#4a2a19'][Math.min(4, Math.floor(p * 5))]!; for (const d of [-1, 1]) box(g, c, d < 0 ? 32 - o - w : 32 + o, h - 24 - q * 10, w, 24 + q * 34); box(g, c, 32 - o - w, 6 - q * 14, (o + w) * 2, 3 + q * 7); }
    const lane = Math.round(Math.sin(t * 0.9)) * 8; for (let i = 0; i < 3; i++) { const p = mod(i / 3 + t * 0.7, 1), q = p * p; box(g, Math.floor(t * 8 + i) % 2 ? '#ffe14d' : '#fff6b8', 32 + lane * q - q * 2, 24 + q * 20, 1 + q * 4, 1 + q * 4); }
    const x = Math.round(32 + Math.sin(t * 0.9) * 8), y = Math.round(42 - (mod(t, 2.5) < 0.6 ? Math.sin((mod(t, 2.5) / 0.6) * Math.PI) * 8 : 0)), f = Math.floor(t * 9) % 2;
    box(g, '#1c2438', x - 3, y - 4, 3, f ? 6 : 3); box(g, '#1c2438', x + 1, y - 4, 3, f ? 3 : 6); box(g, '#fff', x - 3, y + (f ? 1 : -2), 3, 1); box(g, '#fff', x + 1, y + (f ? -2 : 1), 3, 1);
    box(g, '#e8452c', x - 3, y - 12, 7, 8); box(g, '#b32f1c', x - 5, y - (f ? 12 : 9), 2, 5); box(g, '#b32f1c', x + 4, y - (f ? 9 : 12), 2, 5); box(g, '#e0a57c', x - 1, y - 13, 3, 1); box(g, '#2a1710', x - 2, y - 18, 5, 5);
    const m = Math.sin(t * 5) * 1.5; disc(g, '#140c0a', 12, 46 + m, 9); box(g, '#ff3b1f', 7, 42 + m, 3, 2); box(g, '#ff3b1f', 14, 42 + m, 3, 2); for (let i = 0; i < 4; i++) box(g, '#f3ead6', 7 + i * 3, 46 + m, 1, 2);
  },
  rain(g, t) {
    bands(g, ['#2c4450', '#3a5663', '#4b6b78'], 36); for (let i = 0; i < 7; i++) { const h = 14 + hash(i) * 14; box(g, i % 2 ? '#243a45' : '#2b444f', i * 10 - 2, 36 - h, 9, h); for (let k = 0; k < h - 4; k += 5) if (hash(i * 5 + k) > 0.45) box(g, '#f3c96b', i * 10 + 1 + (k % 2) * 3, 39 - h + k, 2, 2); }
    box(g, '#1b2e37', 0, 36, SW, 12); box(g, '#3f6675', 12, 41, 40, 4); for (let i = 0; i < 4; i++) { const r = mod(t * 1.3 + i * 0.27, 1) * 6; box(g, '#c9e0e4', 16 + i * 10 - r, 41 + i % 3, r * 2, 1); }
    const f = Math.floor(t * 4) % 2; box(g, '#141b20', 30, 36, 2, 6 - f); box(g, '#141b20', 33, 36, 2, 5 + f); box(g, '#e8b33a', 28, 26, 9, 11); box(g, '#2b1d18', 30, 21, 5, 5); box(g, '#141b20', 37, 14, 1, 16); for (let i = 0; i < 6; i++) box(g, '#d6462f', 37 - 5 - i * 1.6, 10 + i, 11 + i * 3.2, 1); box(g, '#f06a4d', 34, 11, 6, 5);
    falling(g, t, '#dcebec99', 44, 70, 0.2, 4);
  },
  elory(g, t) {
    ['#c9c9c9', '#c9c41d', '#1fc3c6', '#26bf2b', '#c23ac4', '#c42a22', '#2432c0'].forEach((c, i) => box(g, c, Math.round((i * SW) / 7), 0, 10, 34)); for (let i = 0; i < 8; i++) box(g, `rgb(${i * 32},${i * 32},${i * 32})`, i * 8, 34, 8, 14);
    box(g, '#0b0b0e', 8, 15, 48, 18); centered(g, 'opening', 32, 18, '#fff'); if (mod(t, 1.2) < 0.8) centered(g, 'soon', 32, 26, '#ffe14d');
  },
};

/** Shown for a game that has no drawing yet, so adding a link never leaves a black screen. */
export const fallback = (name: string): Demake => (g, t) => {
  const k = Math.floor(t * 3); for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) box(g, ['#12203a', '#1b3a5c', '#e0482f', '#ffb300'][Math.floor(hash(x * 3 + y * 17 + Math.floor((k + x + y) / 6)) * 4)]!, x * 4, y * 4, 4, 4);
  box(g, '#0b0b0e', 4, 18, 56, 12); centered(g, name.slice(0, 13), 32, 22, '#fff');
};
