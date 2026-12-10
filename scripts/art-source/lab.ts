import { NATIVE_H, NATIVE_W, Painter, makeCanvas, prop, type Prop } from './pixel';

/**
 * The laboratory (15 × 12 tiles), original pixel art in the style of the owner's
 * Unbound reference: teal panelled wall, diagonal light-wood floor, chunky
 * dark-outlined furniture and hard drop shadows toward the bottom-right.
 */
const K = '#303038'; // outline
const FLOOR = { base: '#f8d898', hi: '#fce8b8', seam: '#e0b468' };
const SHADE = { base: '#d8ac70', hi: '#e0b880', seam: '#b88c50' };

type R = [number, number, number, number];

/** Floor shadows: each footprint shifted toward the bottom-right, plus wall shadows. */
const SHADOWS: R[] = [
  [0, 24, 240, 6], // under the back wall
  [0, 24, 12, 88], // left wall
  [10, 18, 32, 32], // bookshelf
  [43, 24, 32, 26], // computer desk
  [77, 30, 34, 27], // yellow table
  [111, 16, 64, 34], // machines
  [176, 14, 16, 34], // cabinet
  [192, 14, 48, 56], // capsule
  [26, 66, 72, 36], // glass table
  [10, 114, 62, 52], // left cabinets
  [180, 114, 62, 52], // right cabinets
];

const inRect = (x: number, y: number, [rx, ry, rw, rh]: R) => x >= rx && x < rx + rw && y >= ry && y < ry + rh;

function floorColor(x: number, y: number): string {
  const shaded = SHADOWS.some((r) => inRect(x, y, r));
  const pal = shaded ? SHADE : FLOOR;
  const d = x - 2 * y + 4000; // planks run at a 1:2 diagonal, like the reference
  const m = d % 12;
  const stripe = Math.floor(d / 12);
  const along = (2 * x + y + stripe * 29) % 52;
  if (m === 0 || along === 0 || along === 1) return pal.seam;
  if ((m === 1 || m === 2) && along > 2) return pal.hi;
  return pal.base;
}

function wall(p: Painter) {
  p.rect(0, 0, 240, 24, '#1890b0');
  p.rect(0, 0, 240, 3, '#0c4c68');
  for (let x = 4; x < 240; x += 34) {
    // arched panels
    p.rect(x, 5, 28, 15, '#1078a0');
    p.rect(x + 2, 3, 24, 2, '#1078a0');
    p.rect(x + 2, 7, 24, 4, '#30a8c8');
    p.rect(x + 4, 5, 20, 2, '#30a8c8');
    p.hl(x + 1, 19, 26, '#0c6888');
  }
  p.rect(0, 21, 240, 3, '#0c3448');
}

function bookshelf(p: Painter) {
  const x = 2;
  const y = 10;
  p.box(x, y, 32, 32, '#d8d8e0', K);
  p.rect(x + 1, y + 1, 3, 30, '#f8f8f8'); // left post highlight
  p.rect(x + 28, y + 1, 3, 30, '#a8a8b8');
  p.rect(x + 4, y + 1, 24, 11, '#98d898'); // green top panel
  p.hl(x + 4, y + 1, 24, '#c0f0c0');
  p.hl(x + 4, y + 11, 24, '#68b068');
  const colors = ['#f08040', '#5888d8', '#f0c848', '#5888d8', '#e85858', '#f0a040', '#88c8f0', '#f0c848'];
  for (const [row, off] of [
    [y + 13, 0],
    [y + 22, 3],
  ] as const) {
    p.rect(x + 4, row, 24, 7, '#484858');
    for (let i = 0; i < 6; i++) {
      const bx = x + 5 + i * 4;
      const h = 5 - ((i + off) % 2);
      p.rect(bx, row + 7 - h, 3, h, colors[(i + off) % colors.length]);
      p.px(bx, row + 7 - h, '#f8f8f8');
    }
    p.rect(x + 4, row + 7, 24, 2, '#58b058'); // green ledge
  }
  p.hl(x + 1, y + 31, 30, K);
}

function computerDesk(p: Painter) {
  // desk
  p.box(35, 22, 32, 10, '#e0c878', K);
  p.hl(36, 23, 30, '#f0dc98');
  p.rect(36, 30, 30, 1, '#b89848');
  p.rect(37, 32, 3, 10, '#284070');
  p.rect(62, 32, 3, 10, '#284070');
  // stool under the desk
  p.box(49, 33, 13, 8, '#e87838', K);
  p.hl(50, 34, 11, '#f8a060');
  p.rect(50, 38, 11, 2, '#3868a8');
  // computer unit
  p.box(36, 7, 16, 26, '#3868a8', K);
  p.vl(37, 8, 24, '#5888c8');
  p.box(38, 10, 12, 8, '#303848', K);
  p.rect(39, 11, 3, 2, '#e8e8f0');
  p.px(42, 11, '#a8b8d0');
  p.rect(39, 21, 10, 8, '#284878');
  p.rect(40, 22, 2, 2, '#f8f8f8');
  p.rect(43, 23, 2, 4, '#f8f8f8');
  p.rect(46, 22, 2, 5, '#f8f8f8');
  p.px(48, 28, '#e85848');
}

function milestoneTable(p: Painter) {
  p.box(69, 20, 34, 26, '#e8d870', K);
  p.rect(70, 21, 32, 2, '#f8ec98');
  p.rect(72, 24, 28, 16, '#f0e488');
  p.rect(70, 41, 32, 4, '#b8a048');
  // legs
  p.box(70, 44, 6, 6, '#a88840', K);
  p.box(96, 44, 6, 6, '#a88840', K);
  // the orange device (original design, not a copy of any game item)
  p.box(78, 23, 16, 13, '#f07830', K, 2);
  p.rect(79, 24, 3, 11, '#7050b0');
  p.rect(83, 24, 10, 2, '#f8a868');
  p.box(84, 27, 8, 6, '#383848', K);
  p.rect(85, 28, 3, 2, '#88d8f8');
  p.px(91, 34, '#f8e058');
}

function grayMachine(p: Painter, x: number) {
  p.box(x, 8, 16, 34, '#c8c8d0', K);
  p.vl(x + 1, 9, 32, '#f0f0f8');
  p.vl(x + 14, 9, 32, '#9898a8');
  p.box(x + 4, 11, 8, 26, '#282830', K);
  for (const ly of [17, 23, 29]) p.rect(x + 7, ly, 2, 2, '#3880f0');
  p.rect(x + 1, 38, 14, 3, '#9898a8');
}

function orangeMachine(p: Painter, x: number) {
  p.box(x, 8, 16, 34, '#585860', K);
  p.box(x, 8, 16, 14, '#f0a020', K);
  p.hl(x + 1, 9, 14, '#f8c858');
  p.rect(x + 2, 11, 12, 8, '#e88818');
  p.hl(x + 2, 23, 12, '#40c850');
  for (const ly of [27, 31, 35]) p.hl(x + 4, ly, 8, '#383840');
  p.rect(x + 1, 38, 14, 3, '#404048');
}

function readingCabinet(p: Painter) {
  p.box(168, 6, 16, 36, '#4868b0', K);
  p.vl(169, 7, 34, '#6888d0');
  p.box(170, 10, 12, 12, '#e8d888', K);
  p.box(170, 25, 12, 12, '#e8d888', K);
  for (const dy of [10, 25]) {
    p.rect(173, dy + 4, 6, 3, '#f8f8f8'); // paper / book on the drawer
    p.hl(173, dy + 7, 6, '#a89048');
    p.rect(175, dy + 2, 2, 2, '#584838');
  }
}

function capsuleImage(p: Painter) {
  // drawn in its own 56 × 58 canvas at (184, 2)
  // legs/claws
  for (const [lx, dir] of [
    [4, -1],
    [44, 1],
  ] as const) {
    p.box(lx, 34, 9, 12, '#585860', K);
    p.box(lx + dir * 3, 42, 9, 6, '#484850', K);
  }
  // base ring
  p.oval(28, 46, 22, 9, '#e8e8f0', K);
  p.ellipse(28, 47, 18, 6, '#b8b8c8');
  // glass tube with green liquid
  p.box(15, 18, 26, 28, '#38a8c8', K);
  p.rect(16, 24, 24, 20, '#48c858');
  p.rect(16, 22, 24, 2, '#88e888');
  p.rect(18, 26, 2, 6, '#f8f8f8');
  p.rect(33, 37, 2, 2, '#f8f8f8');
  p.rect(16, 44, 24, 1, '#287838');
  // top ring and red lid
  p.oval(28, 14, 20, 10, '#f0f0f8', K);
  p.ellipse(28, 16, 16, 6, '#c0c0d0');
  p.oval(28, 10, 10, 7, '#c84830', K);
  p.ellipse(26, 8, 5, 3, '#e87050');
  p.hl(20, 14, 16, '#a03020');
}

function glassTableImage(p: Painter) {
  // 72 × 36 at (18, 58); balls drawn by `ballsImage`
  p.box(0, 0, 72, 36, '#e8e8f0', K, 2);
  p.rect(2, 2, 68, 2, '#f8f8f8');
  p.box(4, 4, 64, 18, '#a0e0f8', '#8890a0');
  p.rect(5, 5, 62, 2, '#c8f0ff');
  // diagonal reflections across the glass
  for (const [rx, len] of [
    [14, 14],
    [20, 14],
    [44, 10],
    [52, 14],
  ] as const) {
    for (let i = 0; i < len; i++) {
      p.px(rx + i, 20 - i, '#d8f8ff');
      p.px(rx + i + 1, 20 - i, '#d8f8ff');
    }
  }
  p.rect(4, 24, 64, 5, '#f8f8f8');
  p.hl(4, 28, 64, '#c8c8d8');
  p.rect(4, 30, 64, 2, '#3898d8');
  p.box(0, 32, 6, 4, '#c8c8d0', K);
  p.box(66, 32, 6, 4, '#c8c8d0', K);
}

/** One ball, 12 × 12, original red/white capsule design. */
function ball(p: Painter, cx: number, cy: number) {
  p.oval(cx, cy, 6, 6, '#f8f8f8', K);
  for (let y = cy - 5; y < cy; y++) {
    const dy = (y + 0.5 - cy) / 5;
    const half = 5 * Math.sqrt(Math.max(0, 1 - dy * dy));
    p.rect(Math.round(cx - half), y, Math.round(cx + half) - Math.round(cx - half), 1, '#e04838');
  }
  p.rect(cx - 2, cy - 4, 2, 1, '#f8a090');
  p.hl(cx - 5, cy, 10, K);
  p.box(cx - 2, cy - 2, 4, 4, '#f8f8f8', K);
  p.hl(cx - 4, cy + 3, 8, '#c8c8d8');
}

function glassCabinetImage(p: Painter) {
  // 30 × 52 cabinet
  p.box(0, 0, 30, 52, '#e8e8f0', '#58585f', 2);
  p.rect(2, 2, 26, 12, '#f8f8f8');
  p.vl(5, 2, 24, '#c0d8e0');
  p.vl(24, 2, 24, '#c0d8e0');
  p.hl(2, 14, 26, '#a8a8b8');
  p.rect(2, 15, 26, 11, '#f8f8f8');
  p.rect(2, 26, 26, 3, '#b8b8c0');
  p.rect(3, 29, 24, 15, '#4898d0');
  for (const cx of [6, 12, 18]) p.rect(cx, 32, 4, 10, '#3880b8');
  p.line(5, 38, 10, 31, '#c8e8f8');
  p.line(8, 38, 13, 31, '#c8e8f8');
  p.rect(3, 44, 24, 5, '#38985a');
  p.hl(3, 44, 24, '#58b878');
}

function matDraw(p: Painter) {
  p.box(104, 182, 32, 10, '#c85030', '#602020');
  p.rect(108, 184, 24, 6, '#e07040');
  p.rect(110, 185, 20, 4, '#e88858');
}

let background: HTMLCanvasElement | null = null;
let props: Prop[] | null = null;

export function labBackground(): HTMLCanvasElement {
  if (background) return background;
  const c = makeCanvas(NATIVE_W, NATIVE_H);
  const p = new Painter(c);
  p.field(0, 24, NATIVE_W, NATIVE_H - 24, floorColor);
  wall(p);
  bookshelf(p);
  computerDesk(p);
  milestoneTable(p);
  grayMachine(p, 103);
  orangeMachine(p, 119);
  grayMachine(p, 135);
  orangeMachine(p, 151);
  readingCabinet(p);
  matDraw(p);
  background = c;
  return c;
}

/** Furniture drawn in depth order with the characters. */
export function labProps(): Prop[] {
  if (props) return props;
  props = [
    prop(56, 58, 184, 2, 58, capsuleImage),
    prop(72, 36, 18, 58, 94, (p) => {
      glassTableImage(p);
      for (const cx of [20, 36, 52]) {
        p.ellipse(cx + 1, 19, 5, 1.5, '#78b0c8'); // shadow on the glass
        ball(p, cx, 13);
      }
    }),
    prop(30, 52, 2, 106, 158, glassCabinetImage),
    prop(30, 52, 33, 106, 158, glassCabinetImage),
    prop(30, 52, 177, 106, 158, glassCabinetImage),
    prop(30, 52, 208, 106, 158, glassCabinetImage),
  ];
  return props;
}

/** Small original helper robot (the Easter egg), 16 × 16. */
export function robotImage(): HTMLCanvasElement {
  const c = makeCanvas(16, 18);
  const p = new Painter(c);
  p.ellipse(8, 16.5, 6, 1.5, '#c8a060');
  p.box(3, 11, 10, 5, '#38b8c0', K);
  p.oval(8, 7, 7, 6, '#f8f8f8', K);
  p.ellipse(7, 5, 3, 2, '#ffffff');
  p.box(3, 5, 10, 6, '#283848', K);
  p.rect(5, 7, 2, 2, '#58f0f8');
  p.rect(9, 7, 2, 2, '#58f0f8');
  p.vl(8, 0, 2, K);
  p.px(8, 0, '#f05858');
  p.hl(4, 13, 8, '#78e0e8');
  return c;
}
