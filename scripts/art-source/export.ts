/**
 * Exports the code-drawn placeholder art to PNG files in src/assets/, which is
 * what the game loads. Run with `npm run art:placeholders`.
 *
 * WARNING: this overwrites src/assets/characters, src/assets/rooms and their
 * layout.json files. Once real artwork is in place, don't run it again (or
 * move the real files somewhere safe first).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

/* ── A minimal canvas stand-in, enough for the painter code ───────────── */
class ShimImageData {
  data: Uint8ClampedArray;
  constructor(
    public width: number,
    public height: number,
  ) {
    this.data = new Uint8ClampedArray(width * height * 4);
  }
}

class ShimContext {
  fillStyle = '#000000';
  imageSmoothingEnabled = false;
  constructor(private c: ShimCanvas) {}
  private color(): [number, number, number] {
    const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(this.fillStyle);
    if (!m) throw new Error(`Unsupported fillStyle ${this.fillStyle}`);
    return [Number(m[1]), Number(m[2]), Number(m[3])];
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const [r, g, b] = this.color();
    for (let j = Math.max(0, y); j < Math.min(this.c.height, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.c.width, x + w); i++) this.c.set(i, j, r, g, b, 255);
  }
  createImageData(w: number, h: number) {
    return new ShimImageData(w, h);
  }
  getImageData(x: number, y: number, w: number, h: number) {
    const img = new ShimImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = this.c.index(x + i, y + j);
        if (k < 0) continue;
        img.data.set(this.c.data.subarray(k, k + 4), (j * w + i) * 4);
      }
    return img;
  }
  putImageData(img: ShimImageData, x: number, y: number) {
    for (let j = 0; j < img.height; j++)
      for (let i = 0; i < img.width; i++) {
        const k = this.c.index(x + i, y + j);
        if (k >= 0) this.c.data.set(img.data.subarray((j * img.width + i) * 4, (j * img.width + i) * 4 + 4), k);
      }
  }
  drawImage(src: ShimCanvas, dx: number, dy: number) {
    for (let j = 0; j < src.height; j++)
      for (let i = 0; i < src.width; i++) {
        const s = (j * src.width + i) * 4;
        if (src.data[s + 3] === 0) continue;
        this.c.set(dx + i, dy + j, src.data[s], src.data[s + 1], src.data[s + 2], 255);
      }
  }
}

class ShimCanvas {
  private w = 0;
  private h = 0;
  data = new Uint8ClampedArray(0);
  private ctx = new ShimContext(this);
  get width() {
    return this.w;
  }
  set width(v: number) {
    this.w = v;
    this.data = new Uint8ClampedArray(this.w * this.h * 4);
  }
  get height() {
    return this.h;
  }
  set height(v: number) {
    this.h = v;
    this.data = new Uint8ClampedArray(this.w * this.h * 4);
  }
  getContext() {
    return this.ctx;
  }
  index(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : (y * this.w + x) * 4;
  }
  set(x: number, y: number, r: number, g: number, b: number, a: number) {
    const k = this.index(x, y);
    if (k < 0) return;
    this.data[k] = r;
    this.data[k + 1] = g;
    this.data[k + 2] = b;
    this.data[k + 3] = a;
  }
}

(globalThis as unknown as { document: unknown }).document = { createElement: () => new ShimCanvas() };

/* ── PNG encoder (RGBA, 8 bits per channel) ───────────────────────────── */
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(c: ShimCanvas): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(c.width, 0);
  ihdr.writeUInt32BE(c.height, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const raw = Buffer.alloc((c.width * 4 + 1) * c.height);
  for (let y = 0; y < c.height; y++) {
    raw[y * (c.width * 4 + 1)] = 0;
    Buffer.from(c.data.buffer, y * c.width * 4, c.width * 4).copy(raw, y * (c.width * 4 + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ── Export ───────────────────────────────────────────────────────────── */
const { FRAME_W, FRAME_H, LOOKS, frameRows } = await import('./characterTemplates');
const { gbaRgb } = await import('./pixel');
const lab = await import('./lab');
const ext = await import('./exterior');
type Prop = import('./pixel').Prop;

const ASSETS = resolve(dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../../src/assets');
function save(rel: string, c: unknown) {
  const file = join(ASSETS, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, encodePng(c as ShimCanvas));
  console.log('wrote', rel);
}
function saveJson(rel: string, value: unknown) {
  const file = join(ASSETS, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
  console.log('wrote', rel);
}

// Character sheets: 3 columns (stand, stepA, stepB) × 3 rows (down, up, left).
const VIEWS = ['down', 'up', 'left'] as const;
const POSES = ['stand', 'stepA', 'stepB'] as const;
// A targeted export preserves room art and any other hand-edited characters.
const characterId = process.argv.find((arg) => arg.startsWith('--character='))?.slice('--character='.length);
if (characterId !== undefined && !Object.hasOwn(LOOKS, characterId)) {
  throw new Error(`Unknown character: ${characterId}`);
}
for (const [id, look] of Object.entries(LOOKS)) {
  if (characterId !== undefined && id !== characterId) continue;
  const sheet = new ShimCanvas();
  sheet.width = FRAME_W * 3;
  sheet.height = FRAME_H * 3;
  VIEWS.forEach((view, row) =>
    POSES.forEach((pose, col) => {
      frameRows(look, view, pose).forEach((line, y) => {
        for (let x = 0; x < FRAME_W; x++) {
          const col0 = (look.palette as Record<string, string>)[line[x]];
          if (line[x] === '.' || !col0) continue;
          const [r, g, b] = gbaRgb(col0);
          sheet.set(col * FRAME_W + x, row * FRAME_H + y, r, g, b, 255);
        }
      });
    }),
  );
  save(`characters/${id}.png`, sheet);
}
if (characterId === undefined) save('characters/robot.png', lab.robotImage());

type Named = Prop & { name: string };
function writeRoom(room: string, background: unknown, props: Named[], bake: Prop[]) {
  const bg = background as ShimCanvas;
  for (const pr of [...bake].sort((a, b) => a.baseY - b.baseY)) bg.getContext().drawImage(pr.image as unknown as ShimCanvas, pr.x, pr.y);
  save(`rooms/${room}/background.png`, bg);
  const groups = new Map<string, Named[]>();
  for (const pr of props) groups.set(pr.name, [...(groups.get(pr.name) ?? []), pr]);
  const layout: Array<{ file: string; x: number; y: number; baseY: number }> = [];
  for (const [name, members] of groups) {
    const x0 = Math.min(...members.map((m) => m.x));
    const y0 = Math.min(...members.map((m) => m.y));
    const x1 = Math.max(...members.map((m) => m.x + m.image.width));
    const y1 = Math.max(...members.map((m) => m.y + m.image.height));
    const c = new ShimCanvas();
    c.width = x1 - x0;
    c.height = y1 - y0;
    for (const m of [...members].sort((a, b) => a.baseY - b.baseY)) c.getContext().drawImage(m.image as unknown as ShimCanvas, m.x - x0, m.y - y0);
    save(`rooms/${room}/${name}.png`, c);
    layout.push({ file: `${name}.png`, x: x0, y: y0, baseY: Math.max(...members.map((m) => m.baseY)) });
  }
  saveJson(`rooms/${room}/layout.json`, { background: 'background.png', props: layout });
}

const labNames = ['capsule-machine', 'glass-table', 'cabinet-1', 'cabinet-2', 'cabinet-3', 'cabinet-4'];
if (characterId === undefined) {
writeRoom(
  'laboratory',
  lab.labBackground(),
  lab.labProps().map((p, i) => ({ ...p, name: labNames[i] })),
  [],
);

// Outside: fences the trainer never walks near are baked into the background.
const named: Named[] = [];
const baked: Prop[] = [];
let tree = 0;
for (const p of ext.exteriorProps()) {
  if (p.image.width !== 9) named.push({ ...p, name: `pine-${++tree}` });
  else if (p.y === 124) named.push({ ...p, name: p.x < 100 ? 'fence-bottom-left' : 'fence-bottom-right' });
  else baked.push(p);
}
writeRoom('exterior', ext.exteriorBackground(), named, baked);
}
