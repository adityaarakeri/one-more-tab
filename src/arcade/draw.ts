// Tiny drawing kit. Everything in the arcade is whole pixels on a small canvas, scaled up by the browser.
export type G = CanvasRenderingContext2D;

export function sheet(w: number, h: number): [HTMLCanvasElement, G] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  return [canvas, g];
}

export const box = (g: G, color: string, x: number, y: number, w: number, h: number) => {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

/** Filled circle made of rows, so it stays crisp. */
export const disc = (g: G, color: string, cx: number, cy: number, r: number) => {
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r + r * 0.6 - y * y));
    if (half >= 0) box(g, color, cx - half, cy + y, half * 2 + 1, 1);
  }
};

/** Straight line, one pixel wide unless told otherwise. */
export const stroke = (g: G, color: string, x0: number, y0: number, x1: number, y1: number, w = 1) => {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= steps; i++) box(g, color, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, w, w);
};

/** The same "random" number every time for the same input. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

export const mod = (a: number, b: number) => ((a % b) + b) % b;

// Our own 5-row lettering for the marquees. Each row is a string, x marks a pixel.
const raw: Record<string, string> = {
  A: '.x. x.x xxx x.x x.x', B: 'xx. x.x xx. x.x xx.', C: '.xx x.. x.. x.. .xx', D: 'xx. x.x x.x x.x xx.', E: 'xxx x.. xx. x.. xxx',
  F: 'xxx x.. xx. x.. x..', G: '.xx x.. x.x x.x .xx', H: 'x.x x.x xxx x.x x.x', I: 'x x x x x', J: '..x ..x ..x x.x .x.', K: 'x.x x.x xx. x.x x.x',
  L: 'x.. x.. x.. x.. xxx', M: 'x...x xx.xx x.x.x x...x x...x', N: 'x..x xx.x x.xx x..x x..x', O: '.x. x.x x.x x.x .x.', P: 'xx. x.x xx. x.. x..',
  Q: '.x. x.x x.x xx. .xx', R: 'xx. x.x xx. x.x x.x', S: '.xx x.. .x. ..x xx.', T: 'xxx .x. .x. .x. .x.', U: 'x.x x.x x.x x.x .xx', V: 'x.x x.x x.x x.x .x.',
  W: 'x...x x...x x.x.x xx.xx x...x', X: 'x.x x.x .x. x.x x.x', Y: 'x.x x.x .x. .x. .x.', Z: 'xxx ..x .x. x.. xxx', '0': 'xxx x.x x.x x.x xxx', '1': '.x xx .x .x .x',
  '2': 'xx. ..x .x. x.. xxx', '3': 'xx. ..x .x. ..x xx.', '4': 'x.x x.x xxx ..x ..x', '5': 'xxx x.. xx. ..x xx.', '6': '.xx x.. xxx x.x xxx', '7': 'xxx ..x .x. .x. .x.',
  '8': 'xxx x.x xxx x.x xxx', '9': 'xxx x.x xxx ..x xx.', '!': 'x x x . x', '?': 'xx. ..x .x. ... .x.', ' ': '.. .. .. .. ..', '-': '... ... xxx ... ...', '.': '. . . . x', ':': '. x . x .',
};
const glyphs = new Map(Object.entries(raw).map(([k, v]) => [k, v.split(' ')]));

export const textWidth = (text: string, s = 1) =>
  [...text.toUpperCase()].reduce((w, c) => w + ((glyphs.get(c) ?? glyphs.get('?')!)[0]!.length + 1) * s, -s);

export const text = (g: G, str: string, x: number, y: number, color: string, s = 1) => {
  g.fillStyle = color;
  for (const c of str.toUpperCase()) {
    const rows = glyphs.get(c) ?? glyphs.get('?')!;
    rows.forEach((row, ry) => [...row].forEach((p, rx) => { if (p === 'x') g.fillRect(x + rx * s, y + ry * s, s, s); }));
    x += (rows[0]!.length + 1) * s;
  }
};
export const centered = (g: G, str: string, cx: number, y: number, color: string, s = 1) => text(g, str, Math.round(cx - textWidth(str, s) / 2), y, color, s);
