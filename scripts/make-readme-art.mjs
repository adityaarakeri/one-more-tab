// Draws the README pictures from the arcade's own sprites, so they never drift from the real thing.
// Run `npm run art` after changing a cabinet or a screen. Needs Node 22.18 or newer.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { deflateSync } from 'node:zlib';

const root = new URL('../', import.meta.url);

// The arcade imports './draw' without an extension. Vite is fine with that, plain Node needs a hint.
registerHooks({
  resolve: (spec, ctx, next) => next(/^\.\.?\/[^.]+$/.test(spec) && ctx.parentURL?.endsWith('.ts') ? `${spec}.ts` : spec, ctx),
});

/** Just enough of a canvas for the arcade to draw on: rectangles, transforms, transparency, copying. */
class Pixels {
  fillStyle = '#000'; globalAlpha = 1; m = [1, 0, 0, 1, 0, 0]; stack = [];
  constructor(canvas) { this.canvas = canvas; }
  get data() { return (this.buf ??= new Float64Array(this.canvas.width * this.canvas.height * 4)); }
  getContext() { return this; }
  save() { this.stack.push([...this.m]); }
  restore() { this.m = this.stack.pop(); }
  transform(a, b, c, d, e, f) { const [A, B, C, D, E, F] = this.m; this.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F]; }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  rotate(r) { this.transform(Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0); }
  color() {
    const s = this.fillStyle;
    if (s[0] !== '#') return [...s.match(/[\d.]+/g).map(Number), 1].slice(0, 4);
    const v = s.slice(1), hex = v.length < 6 ? [...v].map((c) => c + c).join('') : v;
    return [0, 2, 4, 6].map((i) => (i < 6 ? parseInt(hex.slice(i, i + 2), 16) : hex.length > 6 ? parseInt(hex.slice(6), 16) / 255 : 1));
  }
  blend(px, py, r, g, b, a) {
    const d = this.data, i = (py * this.canvas.width + px) * 4, under = d[i + 3], out = a + under * (1 - a);
    if (!out) return;
    [r, g, b].forEach((v, k) => { d[i + k] = (v * a + d[i + k] * under * (1 - a)) / out; });
    d[i + 3] = out;
  }
  fillRect(x, y, w, h) {
    const [a, b, c, d, e, f] = this.m, det = a * d - b * c, [r, g, bl, al] = this.color();
    const xs = [x, x + w].flatMap((p) => [y, y + h].map((q) => a * p + c * q + e)), ys = [x, x + w].flatMap((p) => [y, y + h].map((q) => b * p + d * q + f));
    for (let py = Math.max(0, Math.floor(Math.min(...ys))); py < Math.min(this.canvas.height, Math.ceil(Math.max(...ys))); py++)
      for (let px = Math.max(0, Math.floor(Math.min(...xs))); px < Math.min(this.canvas.width, Math.ceil(Math.max(...xs))); px++) {
        const X = px + 0.5 - e, Y = py + 0.5 - f, u = (d * X - c * Y) / det, v = (a * Y - b * X) / det;
        if (u >= x && u < x + w && v >= y && v < y + h) this.blend(px, py, r, g, bl, al * this.globalAlpha);
      }
  }
  drawImage(src, x, y) {
    const from = src.getContext('2d').data;
    for (let j = 0; j < src.height; j++) for (let i = 0; i < src.width; i++) {
      const k = (j * src.width + i) * 4, px = Math.round(x + i), py = Math.round(y + j);
      if (from[k + 3] && px >= 0 && py >= 0 && px < this.canvas.width && py < this.canvas.height) this.blend(px, py, from[k], from[k + 1], from[k + 2], from[k + 3]);
    }
  }
}
globalThis.document = { createElement: () => { const c = { width: 0, height: 0 }; const g = new Pixels(c); c.getContext = () => g; return c; } };

const { sheet, text, textWidth } = await import('../src/arcade/draw.ts');
const { demakes, fallback, SW, SH } = await import('../src/arcade/demakes.ts');
const { cabinet, crate, CAB_W, CAB_H, SCREEN } = await import('../src/arcade/sprites.ts');
const games = JSON.parse(readFileSync(new URL('src/data/games.json', root), 'utf8'));

/** Pixels to SVG: same-coloured pixels are merged into the biggest rectangles that fit, one path per colour.
    See-through pixels are floor shadows. There is no floor in a README, so they are left out. */
function toPaths(canvas, scale, dx, dy) {
  const { width: w, height: h } = canvas, d = canvas.getContext('2d').data, seen = new Uint8Array(w * h), byColor = new Map();
  const key = (i) => (d[i * 4 + 3] < 0.99 ? '' : `#${[0, 1, 2].map((k) => Math.round(d[i * 4 + k]).toString(16).padStart(2, '0')).join('')}`);
  const keys = Array.from({ length: w * h }, (_, i) => key(i));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = keys[y * w + x];
    if (!k || seen[y * w + x]) continue;
    let rw = 1, rh = 1;
    while (x + rw < w && keys[y * w + x + rw] === k && !seen[y * w + x + rw]) rw++;
    grow: while (y + rh < h) { for (let i = 0; i < rw; i++) if (keys[(y + rh) * w + x + i] !== k || seen[(y + rh) * w + x + i]) break grow; rh++; }
    for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) seen[(y + j) * w + x + i] = 1;
    byColor.set(k, `${byColor.get(k) ?? ''}M${x} ${y}h${rw}v${rh}h-${rw}`);
  }
  const paths = [...byColor].map(([color, d]) => `<path fill="${color}" d="${d}"/>`);
  return `<g transform="translate(${dx} ${dy}) scale(${scale})" shape-rendering="crispEdges">${paths.join('')}</g>`;
}

/* ---------- the banner: a row of machines, and the spot kept free for one more ---------- */

const row = ['low-sun', 'tidebreak', 'zombie-truck', 'muse-world', 'breakline'];
const moments = { 'low-sun': 1.3, tidebreak: 4.4, 'zombie-truck': 4.4, 'muse-world': 4.4, breakline: 4.4 };
const GAP = 86, [floor, g] = sheet(GAP * (row.length + 1) + 4, CAB_H + 12);
row.forEach((id, i) => {
  const x = GAP * i + 44, game = games.find((v) => v.id === id), [screen, sg] = sheet(SW, SH);
  demakes[id](sg, moments[id]);
  g.drawImage(cabinet(game, games.indexOf(game)), x - (CAB_W + 12) / 2, 0);
  g.drawImage(screen, x + SCREEN.x, CAB_H + SCREEN.y);
});
crate(g, GAP * row.length + 44, CAB_H);

const NAME = 'ONE MORE TAB', W = 840, S = 1.5, L = 14;
const [word, wg] = sheet(textWidth(NAME), 5);
const hero = (ink) => {
  wg.buf = undefined;
  text(wg, NAME, 0, 0, ink);
  const wx = Math.round((W - word.width * L) / 2), fx = (W - floor.width * S) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 280" role="img" aria-label="One More Tab">${toPaths(word, L, wx, 0)}${toPaths(floor, S, fx, 78)}</svg>\n`;
};
mkdirSync(new URL('assets/', root), { recursive: true });
writeFileSync(new URL('assets/hero-light.svg', root), hero('#1c1622'));
writeFileSync(new URL('assets/hero-dark.svg', root), hero('#fff1cd'));

/* ---------- every screen on one sheet ---------- */

const cols = 6, pad = 4, rows = Math.ceil(games.length / cols), zoom = 2;
const [all, ag] = sheet(cols * (SW + pad) - pad, rows * (SH + pad) - pad);
games.forEach((game, i) => {
  const [screen, sg] = sheet(SW, SH);
  (demakes[game.id] ?? fallback(game.cabinet.marquee))(sg, 4.3);
  ag.drawImage(screen, (i % cols) * (SW + pad), Math.floor(i / cols) * (SH + pad));
});
const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = ~0; for (const v of b) c = table[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (type, body) => { const t = Buffer.concat([Buffer.from(type), body]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(body.length); c.writeUInt32BE(crc(t)); return Buffer.concat([n, t, c]); };
const pw = all.width * zoom, ph = all.height * zoom, bytes = Buffer.alloc((pw * 4 + 1) * ph);
for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
  const i = (Math.floor(y / zoom) * all.width + Math.floor(x / zoom)) * 4, o = y * (pw * 4 + 1) + 1 + x * 4;
  for (let k = 0; k < 4; k++) bytes[o + k] = Math.round(ag.data[i + k] * (k === 3 ? 255 : 1));
}
const head = Buffer.alloc(13); head.writeUInt32BE(pw, 0); head.writeUInt32BE(ph, 4); head[8] = 8; head[9] = 6;
writeFileSync(new URL('assets/screens.png', root), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(bytes, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
console.log('Drew assets/hero-light.svg, assets/hero-dark.svg and assets/screens.png.');
