/**
 * Tiny pixel-art painter. Everything is drawn at native resolution on whole
 * pixels with no anti-aliasing, and every colour is snapped to the GBA's
 * 15-bit range (32 levels per channel). See docs/retro-style-guide.md.
 */
export const NATIVE_W = 240;
export const NATIVE_H = 192;
export const T = 16;

const cache = new Map<string, [number, number, number]>();

/** Snap a #rrggbb colour to 5 bits per channel, like GBA hardware. */
export function gbaRgb(hex: string): [number, number, number] {
  const hit = cache.get(hex);
  if (hit) return hit;
  const n = parseInt(hex.slice(1), 16);
  const snap = (v: number) => Math.round((Math.round((v * 31) / 255) * 255) / 31);
  const rgb: [number, number, number] = [snap((n >> 16) & 255), snap((n >> 8) & 255), snap(n & 255)];
  cache.set(hex, rgb);
  return rgb;
}

export const gba = (hex: string) => `rgb(${gbaRgb(hex).join(',')})`;

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export class Painter {
  readonly ctx: CanvasRenderingContext2D;
  constructor(readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
  }

  rect(x: number, y: number, w: number, h: number, col: string) {
    if (w <= 0 || h <= 0) return;
    this.ctx.fillStyle = gba(col);
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  px(x: number, y: number, col: string) {
    this.rect(x, y, 1, 1, col);
  }
  hl(x: number, y: number, w: number, col: string) {
    this.rect(x, y, w, 1, col);
  }
  vl(x: number, y: number, h: number, col: string) {
    this.rect(x, y, 1, h, col);
  }

  /** Filled box with a 1px outline and 1px-cut (rounded) corners. */
  box(x: number, y: number, w: number, h: number, fill: string, out: string, round = 1) {
    this.rect(x + 1, y + 1, w - 2, h - 2, fill);
    this.hl(x + round, y, w - 2 * round, out);
    this.hl(x + round, y + h - 1, w - 2 * round, out);
    this.vl(x, y + round, h - 2 * round, out);
    this.vl(x + w - 1, y + round, h - 2 * round, out);
    if (round >= 2) {
      this.px(x + 1, y + 1, out);
      this.px(x + w - 2, y + 1, out);
      this.px(x + 1, y + h - 2, out);
      this.px(x + w - 2, y + h - 2, out);
    }
  }

  /** Pixel-exact filled ellipse. cx/cy may be on a pixel edge (integer) or centre (.5). */
  ellipse(cx: number, cy: number, rx: number, ry: number, col: string) {
    for (let y = Math.floor(cy - ry); y < Math.ceil(cy + ry); y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const half = rx * Math.sqrt(1 - dy * dy);
      const x0 = Math.round(cx - half);
      const x1 = Math.round(cx + half);
      this.rect(x0, y, x1 - x0, 1, col);
    }
  }

  /** Ellipse with a 1px outline. */
  oval(cx: number, cy: number, rx: number, ry: number, fill: string, out: string) {
    this.ellipse(cx, cy, rx, ry, out);
    this.ellipse(cx, cy, rx - 1, ry - 1, fill);
  }

  /** Bresenham line. */
  line(x0: number, y0: number, x1: number, y1: number, col: string) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, col);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  /** Fill a region pixel by pixel from a colour function (for floors and textures). */
  field(x: number, y: number, w: number, h: number, colorAt: (x: number, y: number) => string | null) {
    const img = this.ctx.getImageData(x, y, w, h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const col = colorAt(x + i, y + j);
        if (!col) continue;
        const [r, g, b] = gbaRgb(col);
        const k = (j * w + i) * 4;
        img.data[k] = r;
        img.data[k + 1] = g;
        img.data[k + 2] = b;
        img.data[k + 3] = 255;
      }
    }
    this.ctx.putImageData(img, x, y);
  }
}

/** Deterministic hash noise in [0, 1) for textures. */
export function noise(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A pre-rendered image placed in the world, drawn in y-order with characters. */
export interface Prop {
  image: HTMLCanvasElement;
  x: number;
  y: number;
  /** Pixel row where the object touches the floor; used for depth sorting. */
  baseY: number;
}

export function prop(w: number, h: number, x: number, y: number, baseY: number, draw: (p: Painter) => void): Prop {
  const c = makeCanvas(w, h);
  draw(new Painter(c));
  return { image: c, x, y, baseY };
}
