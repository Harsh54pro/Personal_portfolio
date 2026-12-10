import type { Facing } from '../engine/types';
import { CHARACTER_IDS, ROOMS, SHEET, type LookId, type RoomId } from './manifest';
import type { Legs } from './walkCycle';

/** URLs of every PNG under src/assets (Vite fingerprints them and keeps paths base-relative). */
const URLS = import.meta.glob<string>([
  '../assets/characters/{trainer,professor,aideMan,aideWoman,neighbour}.png',
  '../assets/rooms/*/background.png',
  '../assets/rooms/laboratory/{capsule-machine,glass-table,entrance-shelves-*,pokedex-*,ball-*}.png',
  '../assets/rooms/exterior/tree-[1-4].png',
], { eager: true, query: '?url', import: 'default' });

function assetUrl(path: string): string {
  const url = URLS[`../assets/${path}`];
  if (!url) throw new Error(`Missing art file: src/assets/${path}`);
  return url;
}

function loadImage(path: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load src/assets/${path}`));
    img.src = assetUrl(path);
  });
}

export interface LoadedProp {
  image: HTMLImageElement;
  x: number;
  y: number;
  baseY: number;
}

export interface LoadedArt {
  rooms: Record<RoomId, { background: HTMLImageElement; props: LoadedProp[] }>;
  frames: Map<string, HTMLCanvasElement>;
}

/** Cuts a sheet into frames once, including mirrored right-facing frames. */
function cutFrames(look: LookId, sheet: HTMLImageElement, into: Map<string, HTMLCanvasElement>) {
  const { frameW, frameH, rows, cols } = SHEET;
  rows.forEach((row, r) =>
    cols.forEach((col, c) => {
      const facings: Facing[] = row === 'left' ? ['left', 'right'] : [row];
      for (const facing of facings) {
        const canvas = document.createElement('canvas');
        canvas.width = frameW;
        canvas.height = frameH;
        const ctx = canvas.getContext('2d')!;
        ctx.imageSmoothingEnabled = false;
        if (facing === 'right') {
          ctx.translate(frameW, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(sheet, c * frameW, r * frameH, frameW, frameH, 0, 0, frameW, frameH);
        into.set(`${look}:${facing}:${col}`, canvas);
      }
    }),
  );
}

let pending: Promise<LoadedArt> | null = null;

/** Loads every art file once; later calls share the same promise. */
export function loadArt(): Promise<LoadedArt> {
  pending ??= (async () => {
    const roomIds = Object.keys(ROOMS) as RoomId[];
    const [rooms, sheets] = await Promise.all([
      Promise.all(
        roomIds.map(async (id) => {
          const layout = ROOMS[id];
          const [background, ...props] = await Promise.all([
            loadImage(`rooms/${id}/${layout.background}`),
            ...layout.props.map((p) => loadImage(`rooms/${id}/${p.file}`)),
          ]);
          return [id, { background, props: layout.props.map((p, i) => ({ ...p, image: props[i] })) }] as const;
        }),
      ),
      Promise.all(CHARACTER_IDS.map((id) => loadImage(`characters/${id}.png`))),
    ]);
    const frames = new Map<string, HTMLCanvasElement>();
    CHARACTER_IDS.forEach((id, i) => cutFrames(id, sheets[i], frames));
    const byId = new Map(rooms);
    return { rooms: { exterior: byId.get('exterior')!, laboratory: byId.get('laboratory')! }, frames };
  })();
  return pending;
}

export function characterFrame(art: LoadedArt, look: LookId, facing: Facing, legs: Legs): HTMLCanvasElement {
  return art.frames.get(`${look}:${facing}:${legs}`)!;
}
