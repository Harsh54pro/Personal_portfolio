import { NATIVE_H, NATIVE_W, Painter, makeCanvas, noise, prop, type Prop } from './pixel';

/** Exterior (15 × 12 tiles): a snowy town lab, original art after the owner's reference. */
const K = '#2c2c38';
const SNOW = '#f0f0f8';
const SNOW_SHADE = '#c8d4e8';
const SNOW_LINE = '#8898b8';
const WOOD = { hi: '#c87848', base: '#985030', dark: '#603020' };

/** Trodden-snow patches (wavy lavender outlines, as in the reference). */
const PATCHES: Array<[number, number, number, number]> = [
  [52, 84, 84, 30], // in front of the door
  [100, 100, 40, 92], // lane down through the fence gap
  [150, 84, 62, 30], // right-hand yard
];

function inPatch(x: number, y: number): boolean {
  // low-frequency wobble so the edges meander like footprints in snow
  const wx = Math.round(Math.sin(y * 0.45) * 1.4 + Math.sin(y * 0.13) * 1.2);
  const wy = Math.round(Math.sin(x * 0.4) * 1.4 + Math.sin(x * 0.11) * 1.2);
  return PATCHES.some(([px, py, pw, ph]) => x + wx >= px && x + wx < px + pw && y + wy >= py && y + wy < py + ph);
}

function ground(x: number, y: number): string {
  const inside = inPatch(x, y);
  if (inside && (!inPatch(x - 1, y) || !inPatch(x + 1, y) || !inPatch(x, y - 1) || !inPatch(x, y + 1))) return '#c0c0d8';
  // scattered diagonal flecks of shadowed snow
  const cx = Math.floor(x / 9);
  const cy = Math.floor(y / 9);
  const fx = cx * 9 + Math.floor(noise(cx, cy, 2) * 6);
  const fy = cy * 9 + Math.floor(noise(cx, cy, 4) * 6);
  if (noise(cx, cy, 6) < 0.55 && (x - fx === y - fy || x - fx === y - fy + 1) && x - fx >= 0 && x - fx < 3) return '#d4dcec';
  return SNOW;
}

function watchtower(p: Painter) {
  // legs with cross bracing
  p.rect(30, 28, 3, 32, WOOD.dark);
  p.rect(59, 28, 3, 32, WOOD.dark);
  p.vl(31, 28, 32, WOOD.hi);
  p.vl(60, 28, 32, WOOD.hi);
  p.line(33, 32, 58, 56, '#b08048');
  p.line(58, 32, 33, 56, '#b08048');
  p.hl(32, 44, 28, '#b08048');
  // pointed roof
  for (let i = 0; i < 26; i++) {
    const w = Math.round((i / 25) * 34);
    p.rect(46 - w / 2, 3 + i, w, 1, i % 4 === 0 ? '#c8a860' : '#e8d098');
  }
  p.line(46, 2, 28, 29, '#8a5028');
  p.line(46, 2, 63, 29, '#8a5028');
  p.hl(28, 29, 36, '#8a5028');
  p.rect(43, 1, 6, 3, SNOW);
}

function building(p: Painter) {
  // snowy roof mass
  p.rect(66, 2, 108, 50, SNOW);
  p.rect(66, 2, 108, 1, SNOW_LINE);
  p.vl(65, 3, 49, SNOW_LINE);
  p.vl(174, 3, 49, SNOW_LINE);
  for (let i = 0; i < 9; i++) {
    const sx = 72 + ((i * 37) % 96);
    const sy = 6 + ((i * 13) % 14);
    p.hl(sx, sy, 6 + (i % 3) * 3, SNOW_SHADE);
  }
  p.rect(150, 4, 24, 46, '#e0e6f2');
  // icy-blue shading with drips, like the reference roof
  for (const [ix, iy, iw] of [
    [70, 14, 30],
    [104, 12, 26],
    [130, 18, 18],
    [152, 10, 20],
    [74, 40, 96],
  ] as const) {
    for (let x = ix; x < ix + iw; x++) {
      const len = 2 + Math.floor(noise(x, iy, 8) * 3) + (noise(x, iy, 12) < 0.18 ? 4 : 0);
      p.rect(x, iy, 1, len, '#c8dcf0');
      p.px(x, iy + len, '#98b8d8');
    }
  }
  // eave with icicles
  p.rect(66, 50, 108, 3, WOOD.base);
  p.hl(66, 50, 108, WOOD.hi);
  for (let x = 66; x < 174; x++) {
    const drip = Math.floor(noise(x, 0, 5) * 4);
    p.rect(x, 46, 1, 4 + (drip > 2 ? 2 : 0), noise(x, 1, 5) < 0.3 ? SNOW_SHADE : SNOW);
    if (drip === 3) p.rect(x, 53, 1, 2, '#b8d8f0');
  }
  // arched dormer windows
  for (const dx of [80, 134]) {
    p.ellipse(dx + 13, 36, 15, 14, '#a85020');
    p.ellipse(dx + 13, 37, 12, 11, '#e8d8a0');
    p.rect(dx - 2, 37, 30, 11, SNOW);
    p.hl(dx - 2, 37, 30, '#a85020');
    p.hl(dx + 2, 30, 22, '#d0b878');
    p.hl(dx + 4, 34, 18, '#d0b878');
    p.box(dx + 9, 28, 9, 9, '#4890d0', '#386898');
    p.rect(dx + 10, 29, 2, 2, '#b8e0f8');
  }
  // wall
  p.rect(66, 53, 108, 21, '#e8d8a8');
  for (let y = 57; y < 74; y += 4) p.hl(66, y, 108, '#d8c890');
  for (const px of [66, 92, 140, 168]) {
    p.rect(px, 53, 7, 21, '#6a4838');
    for (let y = 55; y < 74; y += 5) p.hl(px, y, 7, '#4a3028');
    p.vl(px, 53, 21, '#8a6050');
  }
  for (const wx of [74, 148]) {
    p.box(wx, 57, 16, 12, '#4890d0', K);
    p.line(wx + 3, 66, wx + 8, 59, '#b8e0f8');
    p.vl(wx + 8, 58, 10, '#386898');
  }
  // door
  p.box(111, 55, 18, 19, '#704828', K);
  p.vl(120, 56, 17, '#583818');
  p.box(115, 58, 10, 5, '#4890d0', K);
  p.px(126, 66, '#e8c860');
  // snow banked against the wall
  for (let x = 66; x < 174; x++) if (x < 111 || x > 128) p.rect(x, 72 + Math.floor(noise(x, 2, 7) * 2), 1, 3, SNOW);
  p.hl(66, 76, 45, SNOW_SHADE);
  p.hl(129, 76, 45, SNOW_SHADE);
  // glass annex on the right
  p.rect(174, 30, 20, 44, '#78b0e0');
  for (let y = 32; y < 74; y += 7) p.hl(175, y, 18, '#386898');
  p.vl(183, 30, 44, '#386898');
  p.line(176, 72, 182, 60, '#c8e8f8');
  p.line(174, 30, 194, 44, SNOW_LINE);
  for (let i = 0; i < 20; i++) p.rect(174 + i, 22 + Math.round(i * 0.7), 1, 9 - Math.round(i * 0.2), SNOW);
  p.vl(194, 44, 30, K);
}

function logPost(p: Painter, x: number, y: number) {
  p.box(x, y + 3, 9, 13, WOOD.base, K);
  p.vl(x + 1, y + 4, 11, WOOD.hi);
  p.vl(x + 7, y + 4, 11, WOOD.dark);
  p.oval(x + 4.5, y + 3, 5, 3, SNOW, '#78a0d0');
  p.hl(x + 1, y + 15, 7, '#d0d0e0');
}

function sign(p: Painter) {
  p.rect(30, 86, 2, 6, WOOD.dark);
  p.rect(41, 86, 2, 6, WOOD.dark);
  p.box(26, 76, 21, 12, '#c8dce8', K);
  p.hl(27, 77, 19, '#e8f4f8');
  for (const ly of [80, 83]) p.hl(30, ly, 13, '#8898a8');
  p.rect(26, 74, 21, 3, SNOW);
}

function pine(p: Painter, w: number, h: number) {
  // teardrop-shaped snowy conifer drawn in its own canvas
  const cx = w / 2;
  p.ellipse(cx, h - 2, w / 2 - 1, 2, '#d8d8ec');
  p.rect(cx - 1, h - 7, 3, 5, '#704028');
  for (let y = 0; y < h - 6; y++) {
    const t = y / (h - 6);
    const half = Math.max(1, Math.round((w / 2 - 1) * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)));
    const snowLine = 0.55 + 0.08 * Math.sin(y * 1.7);
    const col = t < snowLine ? (t < 0.25 ? SNOW : SNOW_SHADE) : '#4c8858';
    p.rect(cx - half, y, half * 2, 1, col);
    p.px(cx - half - 1, y, '#2c4c38');
    p.px(cx + half, y, '#2c4c38');
    if (t >= snowLine) p.px(cx + half - 1, y, '#386840');
    if (t < snowLine && t > 0.15) p.px(cx - half, y, '#ffffff');
  }
  p.hl(cx - 1, 0, 2, '#2c4c38');
}

let background: HTMLCanvasElement | null = null;
let props: Prop[] | null = null;

export function exteriorBackground(): HTMLCanvasElement {
  if (background) return background;
  const c = makeCanvas(NATIVE_W, NATIVE_H);
  const p = new Painter(c);
  p.field(0, 0, NATIVE_W, NATIVE_H, ground);
  watchtower(p);
  building(p);
  sign(p);
  background = c;
  return c;
}

export function exteriorProps(): Prop[] {
  if (props) return props;
  const list: Prop[] = [];
  // right-hand fence column and the short top-right fence
  for (let y = -6; y < 192; y += 10) list.push(prop(9, 16, 216, y, y + 16, (p) => logPost(p, 0, 0)));
  for (let x = 160; x < 216; x += 10) list.push(prop(9, 16, x, -6, 10, (p) => logPost(p, 0, 0)));
  for (let x = 186; x < 216; x += 10) list.push(prop(9, 16, x, 60, 76, (p) => logPost(p, 0, 0)));
  // bottom fence with a gap for the lane
  for (let x = 34; x < 216; x += 8) if (x < 96 || x > 136) list.push(prop(9, 16, x, 124, 140, (p) => logPost(p, 0, 0)));
  // snowy pines
  const trees: Array<[number, number, number, number]> = [
    [196, 20, 16, 34],
    [26, 104, 16, 44],
    [4, 116, 16, 40],
    [46, 150, 40, 46],
    [148, 150, 16, 42],
    [184, 156, 16, 40],
    [2, 168, 16, 30],
  ];
  for (const [x, y, w, h] of trees) list.push(prop(w, h, x, y, y + h - 2, (p) => pine(p, w, h)));
  props = list;
  return props;
}
