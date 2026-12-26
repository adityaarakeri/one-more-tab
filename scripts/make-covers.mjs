// Draws the box art in public/covers. Run `npm run covers` after changing a drawing.
// Each cover is a function that returns SVG markup on a 960 x 640 canvas.
import { mkdirSync, writeFileSync } from 'node:fs';

const W = 960, H = 640;
const out = new URL('../public/covers/', import.meta.url);
mkdirSync(out, { recursive: true });

// Seeded random, so a redraw gives the same picture every time.
let seed = 1;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((seed - 1) / 2147483646) * (b - a);
};
const n = (v) => Math.round(v * 10) / 10;
const many = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
const rect = (x, y, w, h, f, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${extra}/>`;
const circle = (x, y, r, f, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${extra}/>`;
const path = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const line = (d, s, w, extra = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const at = (x, y, s, body, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${body}</g>`;
const bg = (f) => rect(0, 0, W, H, f);

// A jagged mountain range from left to right, closed at the bottom of the canvas.
const range = (base, amp, steps, f) => {
  let d = `M0 ${H}V${n(base)}`;
  for (let i = 1; i <= steps; i++) d += `L${n((W / steps) * i)} ${n(base - (i % 2 ? rnd(0.5, 1) : rnd(0, 0.35)) * amp)}`;
  return path(`${d}V${H}Z`, f);
};

// Sports car from behind, about 300 wide, wheels resting on y = 0.
const rearCar = (body, shade, glass = '#1b2330', light = '#ff3b30') =>
  `<ellipse cx="0" cy="2" rx="170" ry="14" fill="#000" opacity=".35"/>` +
  rect(-138, -52, 50, 54, '#0c0c0e', 'rx="10"') + rect(88, -52, 50, 54, '#0c0c0e', 'rx="10"') +
  path('M-92 -112L-62 -160Q0 -172 62 -160L92 -112Z', body) +
  path('M-76 -114L-52 -152Q0 -161 52 -152L76 -114Z', glass) +
  path('M-150 -92Q-146 -114 -104 -116H104Q146 -114 150 -92L146 -34Q0 -20 -146 -34Z', body) +
  path('M-147 -52L-146 -34Q0 -20 146 -34L147 -52Q0 -38 -147 -52Z', shade) +
  rect(-136, -92, 272, 13, '#101014', 'rx="6"') + rect(-132, -90, 74, 9, light, 'rx="4"') + rect(58, -90, 74, 9, light, 'rx="4"') +
  rect(-30, -70, 60, 18, '#e9e6dc', 'rx="2"') + circle(-84, -36, 8, '#0c0c0e') + circle(84, -36, 8, '#0c0c0e');

// Low coupe from the side, nose to the right, about 340 wide, wheels resting on y = 0.
const wheel = (x, rim) => circle(x, -30, 32, '#0d0d10') + circle(x, -30, 19, rim) + circle(x, -30, 6, '#0d0d10');
const sideCar = (body, shade, glass, rim = '#d8d5cc') =>
  path('M-168 -40Q-172 -84 -130 -88L-92 -92Q-50 -130 12 -130Q56 -128 88 -90Q150 -84 166 -58L168 -30H-164Z', body) +
  path('M-78 -92Q-44 -120 0 -121V-90Z', glass) + path('M10 -121Q48 -118 72 -90H10Z', glass) +
  path('M-168 -46L167 -46L168 -28H-164Z', shade) + rect(-168, -78, 26, 9, '#ff4a36', 'rx="3"') + rect(140, -72, 22, 9, '#fff3b8', 'rx="3"') +
  wheel(-104, rim) + wheel(106, rim);

const covers = {
  speedflipple() {
    const car = sideCar('#ff6a13', '#b93c00', '#10243f', '#ffd23f') + path('M-176 -74L-196 -118H-120L-112 -90Z', '#0f2038');
    return bg('#1257c9') + circle(480, 760, 620, '#2f7cf0') + circle(480, 760, 480, '#5aa2ff') +
      many(9, (i) => line(`M${i * 120} 0L${480 + (i - 4) * 46} 440`, '#fff', 2, 'opacity=".22"')) +
      path('M0 520Q480 440 960 520V640H0Z', '#17a55a') + path('M0 566Q480 486 960 566V640H0Z', '#0f8547') +
      line('M480 482V640', '#fff', 6, 'opacity=".6"') + `<ellipse cx="480" cy="585" rx="170" ry="42" fill="none" stroke="#fff" stroke-width="6" opacity=".6"/>` +
      circle(735, 190, 104, '#f4f1e8') + many(6, (i) => { const a = i * 60 * Math.PI / 180; return line(`M${n(735 + 36 * Math.cos(a))} ${n(190 + 36 * Math.sin(a))}L${n(735 + 102 * Math.cos(a))} ${n(190 + 102 * Math.sin(a))}`, '#9aa3b5', 7); }) +
      path('M771 190L753 221H717L699 190L717 159H753Z', '#c3c9d6', 'stroke="#9aa3b5" stroke-width="7"') +
      at(170, 470, 0.8, `<g opacity=".25">${car}</g>`, 18) + at(250, 330, 0.9, `<g opacity=".45">${car}</g>`, -24) +
      at(400, 330, 1.15, path('M-190 -66L-330 -92L-262 -62L-350 -40L-190 -34Z', '#ffd23f') + path('M-190 -60L-270 -70L-232 -54L-280 -44L-190 -40Z', '#fff') + car, -28);
  },

  'indiranagar-drive'() {
    const tree = (x, s) => at(x, 420, s, rect(-10, -170, 20, 170, '#3f2a1d') + circle(-60, -190, 70, '#1f6b45') + circle(50, -205, 84, '#27804f') + circle(-5, -250, 70, '#349a5e'));
    const auto = `<ellipse cx="0" cy="4" rx="150" ry="14" fill="#000" opacity=".3"/>` + rect(-112, -46, 34, 48, '#141414', 'rx="8"') + rect(78, -46, 34, 48, '#141414', 'rx="8"') +
      path('M-120 -34V-150L-96 -262Q0 -290 96 -262L120 -150V-34Z', '#1d7a43') + path('M-108 -160L-90 -254Q0 -278 90 -254L108 -160Z', '#f7c61b') +
      rect(-62, -240, 124, 62, '#26343a', 'rx="10"') + rect(-120, -152, 240, 12, '#f7c61b') + rect(-40, -100, 80, 28, '#f7c61b', 'rx="3"') + rect(-32, -94, 64, 16, '#1b1b1b') +
      rect(-108, -120, 24, 26, '#ff4b2e', 'rx="4"') + rect(84, -120, 24, 26, '#ff4b2e', 'rx="4"') + rect(-120, -52, 240, 12, '#125430');
    const flat = (x, w, h, f) => rect(x, 420 - h, w, h, f) + many(Math.floor(h / 52), (r) => many(Math.floor(w / 44), (c) => rect(x + 14 + c * 44, 440 - h + r * 52, 22, 28, r % 2 ? '#fbe3a6' : '#7c4a3a')));
    return bg('#ffb35c') + circle(700, 200, 96, '#fff0c2') + flat(0, 170, 250, '#e4774f') + flat(190, 130, 180, '#f3d9b1') + flat(650, 150, 210, '#d9603f') + flat(820, 150, 290, '#f3d9b1') +
      rect(0, 196, W, 34, '#7d6a72') + rect(0, 188, W, 10, '#a08a90') + many(4, (i) => rect(110 + i * 250, 230, 34, 190, '#8d7981')) +
      rect(330, 132, 420, 56, '#efe9ec', 'rx="10"') + rect(330, 160, 420, 12, '#8a2a8f') + many(9, (i) => rect(350 + i * 44, 140, 28, 17, '#2a2f3f', 'rx="3"')) +
      tree(60, 1) + tree(890, 1.1) + tree(600, 0.7) + rect(0, 416, W, 224, '#4a4450') + path('M0 416H960V432H0Z', '#c9b9a5') +
      many(5, (i) => path(`M${470 - i * 3} ${450 + i * 40}h${20 + i * 6}l4 22h-${28 + i * 6}Z`, '#f6ead2')) +
      at(280, 596, 1.02, auto) + at(720, 560, 0.86, rearCar('#f4f1ea', '#b8b2a6'));
  },

  changthang() {
    seed = 77;
    return bg('#f2c9a0') + circle(690, 170, 62, '#fff6e2') + range(330, 210, 13, '#c98f86') + range(360, 170, 9, '#8c6b83') +
      path('M160 214L196 268L172 258L152 284L136 252L118 266Z M548 230L590 290L560 276L540 300L522 270L506 282Z', '#fff6e2', 'opacity=".0"') +
      path('M0 372H960V420H0Z', '#3f8f9b') + path('M0 372H960V382H0Z', '#8fd0cf') + many(12, () => rect(rnd(0, 900), rnd(386, 412), rnd(30, 90), 3, '#a8dedb')) +
      path('M0 414Q300 396 960 420V640H0Z', '#c98a4b') + path('M0 480Q420 440 960 500V640H0Z', '#b06f38') + path('M0 566Q500 510 960 580V640H0Z', '#8c5329') +
      many(26, () => { const x = rnd(0, 960), y = rnd(450, 620); return path(`M${n(x)} ${n(y)}l5 -14l4 14l6 -11l2 11Z`, '#6d3f1f'); }) +
      many(9, (i) => circle(380 - i * 40, 520 - i * 5, 20 + i * 7, '#ecc392', `opacity="${n(0.75 - i * 0.07)}"`)) +
      at(520, 540, 0.95, path('M-140 -40V-92L-112 -98L-88 -150H72L104 -98L144 -88V-40Z', '#f5f0e4') + path('M-78 -138H-14V-98H-94Z M-4 -138H64L86 -98H-4Z', '#22343c') + rect(-140, -58, 284, 20, '#38444a') + rect(-92, -170, 150, 16, '#e0482f', 'rx="3"') + rect(-80, -154, 8, 8, '#222') + rect(44, -154, 8, 8, '#222') + wheel(-88, '#b9b2a2') + wheel(94, '#b9b2a2'), -2) +
      line('M0 96Q240 170 470 84', '#6d4c55', 3) + many(11, (i) => { const t = (i + 0.5) / 11, x = 470 * t, y = 96 * (1 - t) ** 2 + 340 * t * (1 - t) + 84 * t * t; return path(`M${n(x - 13)} ${n(y)}h26v34l-13 -8l-13 8Z`, ['#2f6fb5', '#f7f3ea', '#d43c2c', '#2f8f56', '#f2c230'][i % 5]); });
  },

  breakline() {
    seed = 5;
    const splat = (x, y, r, f) => circle(x, y, r, f) + many(10, (i) => { const a = i * 0.63 + rnd(0, 0.4), d = r * rnd(1.1, 1.9); return circle(x + d * Math.cos(a), y + d * Math.sin(a), r * rnd(0.1, 0.32), f); });
    const can = (x, y, s, a, b) => at(x, y, s, `<ellipse cx="0" cy="4" rx="70" ry="14" fill="#000" opacity=".25"/>` + path('M-58 0V-170Q-58 -196 0 -196Q58 -196 58 -170V0Q0 18 -58 0Z', a) + path('M14 -195Q58 -192 58 -170V0Q40 6 14 8Z', b) + rect(-58, -112, 116, 26, '#fff', 'opacity=".9"'));
    const dorito = (x, y, s, a, b) => at(x, y, s, `<ellipse cx="0" cy="4" rx="100" ry="14" fill="#000" opacity=".25"/>` + path('M-92 0L0 -180L92 0Q0 18 -92 0Z', a) + path('M0 -180L92 0Q60 8 24 10Z', b));
    return bg('#bfe6f5') + rect(0, 180, W, 120, '#12324a') + many(16, (i) => line(`M${i * 64} 180V300`, '#1f4b69', 3)) + many(6, (i) => line(`M0 ${190 + i * 20}H960`, '#1f4b69', 2)) +
      rect(0, 292, W, 348, '#58b947') + many(5, (i) => path(`M${-300 + i * 420} 640L${280 + i * 110} 292H${335 + i * 110}L${-90 + i * 420} 640Z`, '#6ccb58')) +
      line('M0 420H960', '#fff', 7, 'opacity=".8"') +
      dorito(200, 372, 0.6, '#f03e2f', '#b32216') + can(420, 368, 0.55, '#ffd21f', '#d89f00') + can(690, 372, 0.6, '#f03e2f', '#b32216') + dorito(840, 368, 0.55, '#ffd21f', '#d89f00') +
      `<g>${path('M330 520V466Q330 450 346 450H610Q626 450 626 466V520Q480 542 330 520Z', '#ff7a1a')}${path('M330 496H626V520Q480 542 330 520Z', '#c95300')}${rect(400, 450, 24, 80, '#fff')}${rect(530, 450, 24, 80, '#fff')}</g>` +
      can(120, 610, 1.15, '#2d6df6', '#1746b8') + dorito(850, 625, 1.25, '#2d6df6', '#1746b8') +
      splat(300, 200, 46, '#ff3fa4') + splat(720, 510, 38, '#ffe600') + splat(500, 96, 30, '#ff7a1a') + splat(92, 470, 26, '#ff3fa4');
  },

  'fossil-fuel'() {
    seed = 41;
    return bg('#23202e') + path('M0 0H960V120Q800 190 640 130T330 160T0 130Z', '#3a3446') + path('M0 0H960V66Q760 120 560 76T200 100T0 72Z', '#544a5e') +
      path('M640 92L586 236H628L560 372L704 204H654L706 92Z', '#fff2a8') + range(380, 230, 9, '#3b3548') + range(440, 190, 7, '#2d2838') +
      path('M0 640V470L220 430L960 520V640Z', '#17141f') +
      path('M200 640Q420 560 560 520T690 440Q700 408 560 396T470 350Q480 332 590 322L598 330Q506 342 506 352Q520 374 640 386T772 446Q770 510 700 560T740 640Z', '#6b6275') +
      line('M470 640Q560 574 640 530T732 446Q726 402 600 391T488 351', '#f0b429', 5, 'stroke-dasharray="26 18"') +
      many(110, () => { const x = rnd(-40, 960), y = rnd(0, 620), l = rnd(20, 60); return line(`M${n(x)} ${n(y)}l${n(-l * 0.35)} ${n(l)}`, '#b9c3d8', 2, 'opacity=".45"'); }) +
      path('M352 560L300 640H420L392 560Z M560 560L590 640H700L604 560Z', '#ff3b30', 'opacity=".35"') +
      at(480, 610, 1.15, rearCar('#c21f1f', '#7d0f12')) + path('M352 604Q250 560 190 610Q260 640 352 624Z M608 604Q710 560 770 610Q700 640 608 624Z', '#cdd5e6', 'opacity=".4"');
  },

  'ash-in-shibuya'() {
    seed = 23;
    const tower = (x, w, top, f) => rect(x, top, w, 420 - top, f);
    const sign = (x, y, w, h, f) => rect(x, y, w, h, f, 'rx="4"') + many(Math.max(2, Math.floor(h / 34)), (i) => rect(x + w * 0.24, y + 12 + i * 32, w * 0.52, 16, '#fff', 'opacity=".9"'));
    return bg('#141238') + circle(480, 420, 340, '#3b1f6b') + circle(480, 420, 220, '#6b2a86') +
      tower(0, 170, 40, '#0e0c26') + tower(150, 130, 130, '#1c1848') + tower(690, 120, 110, '#1c1848') + tower(800, 160, 20, '#0e0c26') + tower(290, 90, 230, '#251d59') + tower(590, 100, 210, '#251d59') +
      sign(110, 90, 44, 200, '#ff2d78') + sign(30, 150, 52, 160, '#12b5cb') + sign(226, 190, 38, 140, '#ffb300') + sign(816, 80, 50, 230, '#ff5a1f') + sign(716, 170, 40, 130, '#19c37d') + sign(890, 190, 44, 130, '#e63bd0') +
      rect(300, 260, 72, 60, '#59d6ff') + rect(604, 246, 72, 70, '#ffe45c') + rect(0, 356, W, 14, '#4c4690') + rect(180, 326, 600, 32, '#d9e2ea', 'rx="6"') + rect(180, 344, 600, 7, '#7ac143') + many(16, (i) => rect(192 + i * 37, 331, 24, 11, '#20264d')) +
      rect(0, 420, W, 220, '#24213f') + many(9, (i) => path(`M${360 + i * 28} 440h15L${-100 + i * 148 + 80} 640H${-100 + i * 148}Z`, '#ece9f7')) +
      path('M0 470L300 432L330 440L0 520Z M960 470L660 432L630 440L960 520Z', '#ece9f7', 'opacity=".7"') +
      at(480, 604, 1.05, rearCar('#2b3fd6', '#18258a', '#0d1026')) + many(70, () => circle(rnd(0, 960), rnd(0, 640), rnd(1.5, 5), '#fff', 'opacity=".85"'));
  },

  'zombie-truck'() {
    seed = 19;
    const zed = (x, y, s, f) => at(x, y, s, circle(0, -118, 19, f) + path('M-24 -96H24L20 -40L26 0H8L0 -36L-8 0H-26L-20 -40Z', f) + line('M-20 -88L-52 -128M20 -88L48 -134', f, 12, 'stroke-linecap="round"'), rnd(-10, 10));
    return bg('#d8421f') + circle(480, 300, 230, '#ff8a2b') + circle(480, 300, 150, '#ffc64a') +
      path('M0 420V240H50V200H100V280H140V150H150V100H156V150H170V290H220V220H262V320H320V250H350V420Z M960 420V220H910V170H860V270H820V120H800V90H794V120H772V280H720V230H680V310H640V420Z', '#8a1f16') +
      many(26, (i) => zed(i * 40 - 10, 440 + rnd(-8, 8), rnd(0.6, 0.8), '#5a1410')) + rect(0, 430, W, 210, '#2a1413') +
      path('M400 430H560L900 640H60Z', '#3d2020') + path('M396 470L260 640H-60L0 520Z M564 470L700 640H1020L960 520Z', '#ffd978', 'opacity=".16"') +
      many(15, (i) => (i > 4 && i < 10 ? '' : zed(i * 70 - 10, 600 + rnd(-30, 30), rnd(1.15, 1.45), '#130807'))) +
      at(480, 616, 1.18, `<ellipse cx="0" cy="4" rx="190" ry="18" fill="#000" opacity=".5"/>` + rect(-158, -72, 54, 76, '#080808', 'rx="10"') + rect(104, -72, 54, 76, '#080808', 'rx="10"') +
        path('M-106 -210L-88 -300H88L106 -210Z', '#c9a227') + path('M-90 -216L-76 -288H76L90 -216Z', '#1b2226') + rect(-96, -330, 192, 16, '#4c4f52') + rect(-10, -376, 20, 50, '#2b2d2f') + rect(-42, -394, 84, 26, '#3a3d40', 'rx="5"') + circle(-26, -381, 9, '#0b0b0b') + circle(26, -381, 9, '#0b0b0b') +
        path('M-150 -60V-196Q-150 -214 -130 -214H130Q150 -214 150 -196V-60Z', '#e0b52c') + rect(-84, -190, 168, 74, '#2a2a28', 'rx="6"') + many(7, (i) => rect(-74 + i * 22, -184, 10, 62, '#777')) +
        circle(-116, -154, 24, '#fffbe0') + circle(116, -154, 24, '#fffbe0') + rect(-172, -100, 344, 48, '#50545a', 'rx="6"') + many(9, (i) => path(`M${-166 + i * 37} -100l18 -30l18 30Z`, '#b8bdc4')));
  },

  'downhill-mtb'() {
    seed = 61;
    const pine = (x, y, s, f) => at(x, y, s, path('M0 -150L40 -70H22L56 0H-56L-22 -70H-40Z', f) + rect(-6, 0, 12, 26, f));
    return bg('#f6d84c') + circle(250, 190, 110, '#fff3bd') + range(360, 190, 8, '#7fc2a5') + range(430, 160, 11, '#3f9280') +
      many(16, (i) => pine(i * 66 + rnd(-10, 10), 520 + (i < 7 ? -70 + i * 8 : rnd(0, 30)), rnd(0.6, 1), '#1d5c55')) +
      path('M0 420Q200 430 330 520L400 506L412 640H0Z', '#7a3b22') + path('M0 420Q200 430 330 520L400 506L402 524L326 540Q190 452 0 440Z', '#e08a4a') +
      path('M560 640Q700 580 960 596V640Z', '#7a3b22') + path('M560 640Q700 580 960 596V612Q720 596 596 640Z', '#e08a4a') + pine(60, 610, 1.6, '#0f3835') + pine(910, 640, 1.8, '#0f3835') +
      at(600, 330, 1.25, line('M-100 0L-30 0L20 -62L-50 -62L-100 0M-50 -62L-30 0M20 -62L82 0M10 -78L34 -84', '#e1262d', 11, 'stroke-linejoin="round" stroke-linecap="round"') + many(2, (i) => circle(i ? 82 : -100, 0, 40, 'none', 'stroke="#16181d" stroke-width="12"') + circle(i ? 82 : -100, 0, 7, '#16181d')) +
        line('M-30 0L-8 -46L-54 -96L-14 -146', '#16324f', 24, 'stroke-linejoin="round" stroke-linecap="round"') + line('M-14 -146L22 -112L30 -86', '#f4f4f0', 16, 'stroke-linejoin="round" stroke-linecap="round"') + line('M-50 -100L-12 -148', '#f4f4f0', 32, 'stroke-linecap="round"') +
        circle(14, -178, 25, '#e1262d') + path('M14 -186H44V-170H18Z', '#16181d') + rect(-42, -4, 24, 9, '#16181d'), 14);
  },

  'temple-run-ai-founders'() {
    seed = 9;
    const arch = (s, a, b) => at(480, 360, s, path('M-470 340V-330H470V340H270V-60Q270 -210 0 -210T-270 -60V340Z', a) + path('M-300 340V-60Q-300 -240 0 -240T300 -60V340H270V-60Q270 -210 0 -210T-270 -60V340Z', b));
    return bg('#ffcf5a') + circle(480, 300, 80, '#fff4c9') + arch(0.42, '#c97b2d', '#e59a40') + arch(0.66, '#8f5526', '#b8712f') + path('M400 400H560L830 640H130Z', '#6b4a35') +
      many(6, (i) => { const y = 410 + i * i * 9; const w = 170 + i * i * 21; return rect(480 - w / 2, y, w, 4 + i, '#4a3225'); }) + arch(1.06, '#4a2d1f', '#6b4127') +
      path('M0 0H150Q120 70 168 150Q92 130 80 60Q50 120 0 130Z M960 0H790Q830 60 786 140Q870 126 884 60Q910 120 960 130Z', '#2c7a4b') +
      [[330, 480], [404, 440], [450, 418]].map(([x, y], i) => circle(x, y, 17 - i * 4, '#ffe14d', 'stroke="#c98200" stroke-width="4"')).join('') +
      at(505, 590, 1.05, `<ellipse cx="0" cy="8" rx="70" ry="12" fill="#000" opacity=".35"/>` + line('M-10 -100L-34 -46L-22 0', '#24304a', 27, 'stroke-linecap="round" stroke-linejoin="round"') + line('M14 -100L40 -62L18 -34', '#1a2338', 27, 'stroke-linecap="round" stroke-linejoin="round"') + rect(6, -42, 32, 14, '#fff', 'rx="6"') + rect(-40, -6, 34, 14, '#fff', 'rx="6"') +
        path('M-38 -196Q0 -212 38 -196L30 -94H-28Z', '#5b6b85') + line('M-32 -184L-62 -140L-34 -116', '#5b6b85', 21, 'stroke-linecap="round" stroke-linejoin="round"') + line('M32 -184L66 -160L62 -204', '#5b6b85', 21, 'stroke-linecap="round" stroke-linejoin="round"') + rect(-9, -216, 18, 20, '#c98d66') + circle(0, -234, 26, '#3a2418') + circle(62, -214, 11, '#c98d66')) +
      at(196, 640, 1, path('M-150 0Q-140 -190 0 -200Q140 -190 150 0Z', '#17100d') + circle(-84, -150, 34, '#17100d') + circle(84, -150, 34, '#17100d') + path('M-56 -120L-14 -98L-52 -84Z M56 -120L14 -98L52 -84Z', '#ff3b1f') + path('M-52 -50Q0 -22 52 -50L40 -20L26 -36L12 -14L0 -32L-12 -14L-26 -36L-40 -20Z', '#f3ead6'));
  },

  overdeep() {
    seed = 33;
    return bg('#f0a48a') + rect(0, 300, W, 150, '#f8c9a4') + path('M0 0H960V210Q880 262 800 214T640 220T480 212T320 226T160 212T0 222Z', '#0a4f63') + path('M0 0H960V150Q860 204 760 152T560 160T360 150T160 164T0 152Z', '#07394c') + path('M0 0H960V80Q840 130 700 84T420 92T160 84T0 92Z', '#052838') +
      line('M0 222Q80 202 160 212T320 226T480 212T640 220T800 214T960 210', '#c9f2ea', 7) + path('M600 60Q680 24 760 62L800 38V92L760 74Q680 108 600 60Z', '#1f7f8e') + circle(632, 60, 5, '#f0a48a') +
      path('M130 470Q160 340 120 222H226Q196 340 226 470Z', '#1c8896') + path('M160 470Q180 340 156 222H186Q176 340 196 470Z', '#c9f2ea') + many(34, () => circle(rnd(96, 260), rnd(236, 450), rnd(2, 8), '#c9f2ea')) +
      range(470, 90, 12, '#b8604f') + path('M0 490Q400 450 960 500V640H0Z', '#7d3540') + path('M0 580Q480 530 960 590V640H0Z', '#531f2f') +
      rect(690, 270, 22, 230, '#2a1622') + rect(800, 270, 22, 230, '#2a1622') + rect(660, 250, 192, 34, '#3b2030') + circle(756, 330, 68, '#3b2030') + circle(756, 330, 46, '#ffd34d') + circle(756, 330, 22, '#3b2030') + many(8, (i) => at(756, 330, 1, rect(-9, -84, 18, 22, '#3b2030'), i * 45)) + path('M734 250L744 212H768L778 250Z', '#ffd34d') +
      at(420, 590, 1.05, path('M-34 0L-26 -84H26L34 0H10L0 -52L-10 0Z', '#1b0f1c') + path('M-34 -170Q0 -184 34 -170L30 -78H-30Z', '#e8e2d4') + rect(-26, -166, 52, 66, '#e2542c', 'rx="8"') + circle(0, -200, 27, '#e8e2d4') + rect(-19, -207, 45, 17, '#1b0f1c', 'rx="7"') + line('M28 -160L74 -168', '#e8e2d4', 17, 'stroke-linecap="round"') + path('M52 -190H146V-172H96L88 -146H72L74 -172H52Z', '#1b0f1c'));
  },

  'strada-passo-sera'() {
    seed = 13;
    const cypress = (x, y, s) => at(x, y, s, path('M0 -140Q26 -60 12 0H-12Q-26 -60 0 -140Z', '#223a2b'));
    return bg('#f58c6b') + rect(0, 0, W, 130, '#e8676a') + rect(0, 220, W, 90, '#fdc37d') + circle(610, 290, 78, '#fff1c4') + rect(0, 300, W, 340, '#2f6f8f') + many(12, (i) => rect(610 - 70 + i * 3 + rnd(-20, 20), 310 + i * 9, 120 - i * 5, 4, '#fff1c4')) +
      path('M960 210Q820 250 760 340L720 430H960Z', '#a4485a') + path('M0 230Q190 260 330 400L450 640H0Z', '#7f3a52') +
      many(7, (i) => rect(800 + (i % 4) * 34, 306 + Math.floor(i / 4) * 34, 28, 40, ['#f8e2c0', '#f2b27a', '#e9745a'][i % 3]) + path(`M${797 + (i % 4) * 34} ${306 + Math.floor(i / 4) * 34}l17 -13l17 13Z`, '#6b2c3f')) + rect(872, 262, 18, 46, '#f8e2c0') + path('M868 262l13 -22l13 22Z', '#6b2c3f') +
      path('M0 640V560Q280 500 520 440T900 400L960 404V640Z', '#4a2639') + path('M60 640Q330 530 560 520Q760 508 760 462Q756 428 620 428L622 420Q800 418 812 464Q816 540 640 572Q520 596 470 640Z', '#ddd0c8') + line('M270 640Q440 560 600 545Q784 522 786 463Q780 424 622 424', '#fff', 5, 'stroke-dasharray="24 18"') +
      cypress(70, 520, 1.3) + cypress(130, 500, 1) + cypress(196, 520, 1.15) + cypress(884, 560, 1.4) + cypress(930, 600, 1.6) + at(400, 612, 0.92, sideCar('#d3202a', '#8e0f1c', '#2b1a2b', '#f1d17a'), -11);
  },

  tidebreak() {
    seed = 88;
    const half = (id, sky, sun, w1, w2, foam, road, edge) => `<g clip-path="url(#${id})">` + bg(sky) + circle(480, 250, 96, sun) +
      path('M0 640V120Q110 40 210 110Q300 180 236 250Q330 260 400 400L300 640Z M960 640V120Q850 40 750 110Q660 180 724 250Q630 260 560 400L660 640Z', w1) + path('M0 640V260Q90 190 170 260Q300 330 380 430L260 640Z M960 640V260Q870 190 790 260Q660 330 580 430L700 640Z', w2) +
      line('M0 120Q110 40 210 110Q300 180 236 250Q330 260 400 400M960 120Q850 40 750 110Q660 180 724 250Q630 260 560 400', foam, 12, 'stroke-linecap="round"') + path('M450 400H510L820 640H140Z', road) + line('M450 400L140 640M510 400L820 640', edge, 9) + many(4, (i) => rect(476 - i * 2, 420 + i * i * 14, 8 + i * 4, 14 + i * 9, edge)) + '</g>';
    return '<clipPath id="a"><path d="M0 0H560L400 640H0Z"/></clipPath><clipPath id="b"><path d="M560 0H960V640H400Z"/></clipPath>' +
      half('a', '#ffe2a8', '#ff7d4d', '#1aa3a8', '#0c6f80', '#f4fffb', '#3b4450', '#fff') + half('b', '#2a0f3f', '#ff4fa0', '#7a1fa2', '#4b1175', '#7dffea', '#120720', '#7dffea') +
      line('M560 0L400 640', '#fff', 8) + many(30, () => circle(rnd(590, 950), rnd(10, 200), rnd(1, 3.5), '#fff')) + at(480, 600, 0.95, rearCar('#f4f1ea', '#b9b4a8', '#15202b', '#ff3b5c'));
  },

  elory() {
    const post = (x) => rect(x - 44, 560, 88, 16, '#b98a1c', 'rx="8"') + rect(x - 8, 330, 16, 236, '#e6b93a') + circle(x, 320, 25, '#f6d56a') + circle(x - 7, 312, 7, '#fff6d6');
    const rope = (a, b) => line(`M${a} 366Q${(a + b) / 2} 520 ${b} 366`, '#a3152b', 26, 'stroke-linecap="round"') + line(`M${a} 360Q${(a + b) / 2} 512 ${b} 360`, '#d8324a', 8, 'stroke-linecap="round"');
    return bg('#3d0d1f') + many(16, (i) => path(`M${i * 60} 0h60v500q-30 26 -60 0Z`, i % 2 ? '#7c1733' : '#961f40')) + many(16, (i) => rect(i * 60 + 42, 0, 9, 506, '#560f26')) +
      many(9, (i) => path(`M${i * 120 - 60} 0h120v84q-60 74 -120 0Z`, i % 2 ? '#b52a4d' : '#c93a5b')) + rect(0, 520, W, 120, '#241019') + `<ellipse cx="480" cy="575" rx="420" ry="50" fill="#ffdf9a" opacity=".16"/>` + path('M480 0L130 575H830Z', '#ffdf9a', 'opacity=".12"') + rope(170, 480) + rope(480, 790) + post(170) + post(480) + post(790);
  },

  rain() {
    seed = 101;
    return bg('#4b6b78') + many(8, (i) => rect(i * 130 - 20, rnd(120, 280), 104, 400, i % 2 ? '#3d5965' : '#35505c')) + many(26, () => rect(rnd(10, 930), rnd(260, 430), 12, 18, '#f3c96b', 'opacity=".75"')) + rect(0, 460, W, 180, '#263d47') +
      `<ellipse cx="480" cy="576" rx="300" ry="42" fill="#5f8795"/>` + many(3, (i) => `<ellipse cx="${330 + i * 150}" cy="${566 + (i % 2) * 18}" rx="${54 + i * 6}" ry="10" fill="none" stroke="#c9e0e4" stroke-width="3"/>`) +
      many(150, () => { const x = rnd(-20, 980), y = rnd(-20, 600), l = rnd(24, 70); return line(`M${n(x)} ${n(y)}l${n(-l * 0.18)} ${n(l)}`, '#dcebec', 2.5, 'opacity=".5" stroke-linecap="round"'); }) +
      at(480, 560, 1.15, rect(-24, -110, 20, 106, '#1a2329') + rect(4, -110, 20, 106, '#1a2329') + path('M-46 -230Q0 -250 46 -230L54 -92H-54Z', '#e8b33a') + circle(0, -262, 27, '#2b1d18') + rect(-28, -14, 28, 18, '#d6462f', 'rx="6"') + rect(2, -14, 28, 18, '#d6462f', 'rx="6"') + rect(34, -330, 7, 130, '#1a2329') + path('M-130 -300Q-116 -420 38 -426Q192 -420 206 -300Q178 -326 150 -300Q122 -326 94 -300Q66 -326 38 -300Q10 -326 -18 -300Q-46 -326 -74 -300Q-102 -326 -130 -300Z', '#d6462f') + path('M38 -426Q-10 -390 -18 -300Q10 -326 38 -300Q66 -326 94 -300Q86 -390 38 -426Z', '#f06a4d'));
  },
  'low-sun'() {
    seed = 52;
    return bg('#ffb347') + rect(0, 0, W, 120, '#ff8f4a') + circle(330, 300, 150, '#ffd27a') + circle(330, 300, 100, '#fff3cf') + rect(0, 310, W, 330, '#2c6e86') + many(13, (i) => rect(330 - 90 + i * 5 + rnd(-24, 24), 322 + i * 12, 170 - i * 9, 5, '#ffe3a0')) +
      path('M960 90Q800 130 740 230Q690 300 640 316L560 640H960Z', '#8c3f35') + path('M960 200Q850 250 800 330L700 640H960Z', '#6c2b2c') +
      path('M640 316Q560 340 600 390Q640 440 480 500T150 640H860Q760 540 770 460T668 316Z', '#4a3b46') + line('M656 318Q600 345 660 396Q716 456 600 530T470 640', '#ffd27a', 6, 'stroke-dasharray="30 20"') +
      many(7, (i) => rect(556 - i * 62 + (i < 2 ? 20 : 0), 424 + i * 28, 9 + i, 26 + i * 5, '#f7ead2')) +
      at(590, 556, 1.12, `<ellipse cx="0" cy="8" rx="110" ry="11" fill="#000" opacity=".35"/>` + path('M-108 -26Q-92 -16 -70 -16H74Q96 -16 110 -28L114 -18Q98 -4 74 -4H-70Q-96 -4 -112 -16Z', '#f04e2f') + circle(-62, 4, 11, '#fff3cf') + circle(64, 4, 11, '#fff3cf') +
        line('M44 -18L56 -66L10 -92M-46 -18L-34 -70L4 -92', '#1f2a44', 25, 'stroke-linecap="round" stroke-linejoin="round"') + line('M4 -98L-34 -158', '#f6efe0', 40, 'stroke-linecap="round"') + line('M-40 -160L-104 -104L-118 -36', '#f6efe0', 16, 'stroke-linecap="round" stroke-linejoin="round"') + line('M-30 -162L34 -178L76 -206', '#f6efe0', 16, 'stroke-linecap="round" stroke-linejoin="round"') + circle(-118, -30, 12, '#1a1a1a') + circle(80, -209, 10, '#c98d66') + circle(-54, -198, 26, '#1a1a1a') + path('M-54 -198H-26Q-28 -178 -46 -174Z', '#c98d66'), -7);
  },

  'pluie-noire'() {
    seed = 64;
    const topCar = (x, y, r, f, roof, cop) => at(x, y, 1, rect(-39, -78, 78, 156, f, 'rx="20"') + rect(-31, -34, 62, 74, '#0b0f16', 'rx="10"') + rect(-27, -16, 54, 40, roof, 'rx="6"') + rect(-33, -76, 18, 9, '#fff6cf', 'rx="3"') + rect(15, -76, 18, 9, '#fff6cf', 'rx="3"') + rect(-33, 68, 18, 8, '#ff2b3a', 'rx="3"') + rect(15, 68, 18, 8, '#ff2b3a', 'rx="3"') + (cop ? rect(-27, -4, 27, 14, '#ff2b3a') + rect(0, -4, 27, 14, '#2f7bff') : rect(-9, -76, 7, 42, roof) + rect(3, -76, 7, 42, roof)), r);
    const roof = (x, y, w, h, f) => rect(x + 14, y + 14, w, h, '#05070b') + rect(x, y, w, h, f) + rect(x + 14, y + 14, w - 28, h - 28, 'none', 'stroke="#2f3b4e" stroke-width="4"') + rect(x + w * 0.55, y + h * 0.3, 38, 38, '#2f3b4e');
    return bg('#151c27') + rect(330, 0, 290, H, '#212b39') + rect(0, 300, W, 200, '#212b39') + many(8, (i) => (i > 2 && i < 6 ? '' : rect(470, i * 84 - 10, 10, 46, '#e9d58a'))) + many(12, (i) => (i > 3 && i < 8 ? '' : rect(i * 84, 396, 46, 10, '#e9d58a'))) +
      many(8, (i) => rect(346 + i * 34, 268, 20, 28, '#c8d2df')) + many(8, (i) => rect(346 + i * 34, 506, 20, 28, '#c8d2df')) +
      roof(30, 30, 270, 236, '#1a2330') + roof(650, 30, 280, 236, '#1a2330') + roof(30, 530, 270, 180, '#1a2330') + roof(650, 530, 280, 180, '#1a2330') +
      circle(330, 300, 90, '#ffb648', 'opacity=".22"') + circle(620, 500, 90, '#ffb648', 'opacity=".22"') + circle(236, 420, 130, '#ff2b3a', 'opacity=".25"') + circle(440, 560, 130, '#2f7bff', 'opacity=".28"') +
      line('M250 372Q440 360 560 330M262 440Q450 440 590 382', '#080b11', 12, 'opacity=".8"') + path('M650 268L790 60L900 190L692 330Z', '#fff6cf', 'opacity=".2"') +
      topCar(624, 340, 50, '#39424f', '#e5a823') + topCar(220, 414, 82, '#eef1f5', '#d5dbe4', true) + topCar(436, 556, 24, '#eef1f5', '#d5dbe4', true) +
      many(120, () => { const x = rnd(0, 960), y = rnd(0, 640), l = rnd(12, 34); return line(`M${n(x)} ${n(y)}l${n(-l * 0.4)} ${n(l)}`, '#9fb6d4', 2, 'opacity=".45"'); });
  },

  'muse-world'() {
    seed = 27;
    const block = (x, w, top, f) => rect(x, top, w, 470 - top, f) + many(Math.floor((450 - top) / 30), (r) => many(Math.floor((w - 12) / 22), (c) => rnd() > 0.45 ? rect(x + 10 + c * 22, top + 14 + r * 30, 10, 15, '#ffe9b0', 'opacity=".85"') : ''));
    const wing = path('M40 -70Q130 -190 250 -168Q226 -136 236 -118Q200 -108 200 -84Q160 -84 148 -58Q100 -44 46 -46Z', '#fff6ee') + line('M70 -70Q140 -140 214 -146M74 -60Q130 -100 186 -102', '#f3cfd3', 6, 'stroke-linecap="round"');
    const fluff = many(22, (i) => { const a = i * Math.PI / 11; return circle(92 * Math.cos(a), -40 + 104 * Math.sin(a), 24, '#ff8fab'); });
    return bg('#8fb4e0') + rect(0, 200, W, 140, '#f3b8b4') + rect(0, 300, W, 180, '#fbd6b8') + many(7, () => { const x = rnd(30, 900), y = rnd(40, 200); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="70" ry="15" fill="#fff" opacity=".6"/>`; }) +
      block(0, 84, 300, '#6d5a86') + block(90, 60, 220, '#5c4a78') + block(640, 74, 250, '#6d5a86') + block(730, 96, 180, '#5c4a78') + block(846, 114, 290, '#6d5a86') +
      block(180, 110, 170, '#77628f') + rect(200, 130, 70, 44, '#77628f') + rect(216, 96, 38, 40, '#77628f') + path('M228 100L235 20L242 100Z', '#77628f') + block(310, 60, 320, '#5c4a78') + block(566, 66, 330, '#77628f') +
      rect(0, 466, W, 174, '#3f86a8') + many(18, () => rect(rnd(0, 880), rnd(484, 626), rnd(30, 100), 4, '#a9dbe2', 'opacity=".7"')) +
      at(140, 560, 0.6, path('M-150 -30H170L130 24H-110Z', '#ffc94a') + path('M-70 -30L-40 -78H50L86 -30Z', '#fff6ee') + path('M-190 26Q-100 6 0 26T200 26V44H-190Z', '#d8f1f2')) +
      at(480, 350, 1.12, wing + `<g transform="scale(-1 1)">${wing}</g>` + line('M-34 60V104M34 60V104', '#ff7f9f', 26, 'stroke-linecap="round"') + fluff + `<ellipse cx="0" cy="-40" rx="98" ry="108" fill="#ff8fab"/><ellipse cx="0" cy="-52" rx="66" ry="54" fill="#f8c9bb"/>` +
        circle(-26, -58, 10, '#2b1220') + circle(26, -58, 10, '#2b1220') + circle(-23, -62, 3.5, '#fff') + circle(29, -62, 3.5, '#fff') + line('M-13 -36Q0 -24 13 -36', '#2b1220', 5, 'stroke-linecap="round"') + circle(-46, -38, 10, '#ff9fb0') + circle(46, -38, 10, '#ff9fb0'), -8);
  },

  'ihen-kairo'() {
    const lattice = (pts) => path(pts, '#c9b88f');
    return bg('#0c0b0e') + path('M0 0H960L620 210H340Z', '#17131a') + path('M0 640H960L620 440H340Z', '#4a3122') + many(7, (i) => line(`M${i * 160} 640L${340 + i * 46.7} 440`, '#2c1b13', 4)) +
      path('M0 0L340 210V440L0 640Z', '#221b1f') + path('M960 0L620 210V440L960 640Z', '#221b1f') +
      lattice('M40 104L150 160V500L40 566Z') + lattice('M190 180L290 230V424L190 480Z') + lattice('M920 104L810 160V500L920 566Z') + lattice('M770 180L670 230V424L770 480Z') +
      line('M76 122V544M113 141V522M40 220L150 256M40 336L150 346M40 450L150 424M223 197V462M256 213V443M190 280L290 300M190 380L290 366', '#1a1412', 6) + line('M884 122V544M847 141V522M920 220L810 256M920 336L810 346M920 450L810 424M737 197V462M704 213V443M770 280L670 300M770 380L670 366', '#1a1412', 6) +
      path('M810 260Q846 250 860 300Q880 330 870 420L880 500L810 500Z', '#0c0b0e', 'opacity=".82"') + circle(838, 262, 27, '#0c0b0e', 'opacity=".82"') +
      rect(340, 210, 280, 230, '#d9c89c') + rect(476, 210, 8, 230, '#1a1412') + rect(340, 210, 280, 10, '#1a1412') + rect(340, 430, 280, 10, '#1a1412') + circle(458, 330, 9, '#1a1412') + circle(502, 330, 9, '#1a1412') +
      path('M484 220H530V430H484Z', '#050406') + circle(507, 296, 5, '#fff') + circle(519, 296, 5, '#fff') + path('M530 330q-22 2 -26 12q16 2 26 0q-22 8 -20 16q14 0 20 -8Z', '#cfc6b8') +
      path('M480 640L300 360Q480 250 660 360Z', '#fff2c4', 'opacity=".13"') + `<ellipse cx="480" cy="360" rx="180" ry="120" fill="#fff2c4" opacity=".16"/>` +
      rect(455, 60, 50, 74, '#a3262b', 'rx="16"') + rect(462, 52, 36, 10, '#1a1412') + rect(462, 132, 36, 10, '#1a1412') + line('M480 0V52M457 84H503M457 104H503', '#1a1412', 4);
  },
};

for (const [name, draw] of Object.entries(covers)) {
  seed = 1;
  writeFileSync(new URL(`${name}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${draw()}</svg>\n`);
}
console.log(`Drew ${Object.keys(covers).length} covers.`);
