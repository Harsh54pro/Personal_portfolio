import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { characterFrame, loadArt, type LoadedArt } from '../art/assets';
import { NATIVE_H, NATIVE_W, SHEET, T, type LookId, type RoomId } from '../art/manifest';
import type { Legs } from '../art/walkCycle';
import type { Facing } from '../engine/types';
import { screenWidthFor } from '../engine/screenSize';

export interface SpriteSpec {
  id: string;
  look: LookId;
  /** World position in tiles (may be fractional while walking). */
  x: number;
  y: number;
  facing: Facing;
  legs: Legs;
}

interface Props {
  scene: RoomId;
  sprites: SpriteSpec[];
  label: string;
  cameraY?: number;
}

/** The loaded art files, or null while they are still downloading (or failed). */
function useArt(): { art: LoadedArt | null; error: string | null } {
  const [state, setState] = useState<{ art: LoadedArt | null; error: string | null }>({ art: null, error: null });
  useEffect(() => {
    let live = true;
    loadArt().then(
      (art) => live && setState({ art, error: null }),
      (e: unknown) => live && setState({ art: null, error: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      live = false;
    };
  }, []);
  return state;
}

/**
 * Draws the world at native 240 × 192 on a canvas from the PNG files in
 * src/assets. Props and characters are depth-sorted by the row where they touch
 * the floor; positions are whole pixels.
 */
export function GameCanvas({ scene, sprites, label, cameraY = 0 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { art, error } = useArt();
  const latest = useRef({ scene, sprites, art, cameraY });
  latest.current = { scene, sprites, art, cameraY };

  const draw = useCallback(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const { scene: s, sprites: list, art: a, cameraY: cy } = latest.current;
    if (!a) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, NATIVE_W, NATIVE_H);
      return;
    }
    const room = a.rooms[s];
    ctx.save();
    ctx.translate(0, -cy);
    ctx.drawImage(room.background, 0, 0);
    const items: Array<{ baseY: number; order: number; paint: () => void }> = [];
    for (const pr of room.props) {
      items.push({ baseY: pr.baseY, order: 0, paint: () => ctx.drawImage(pr.image, pr.x, pr.y) });
    }
    for (const sp of list) {
      const px = Math.round(sp.x * T);
      const py = Math.round(sp.y * T);
      const img = characterFrame(a, sp.look, sp.facing, sp.legs);
      items.push({ baseY: py + T, order: 1, paint: () => ctx.drawImage(img, px - SHEET.offsetX, py + T - SHEET.frameH) });
    }
    items.sort((x, y) => x.baseY - y.baseY || x.order - y.order).forEach((i) => i.paint());
    ctx.restore();
  }, []);

  useLayoutEffect(() => draw());

  return (
    <>
      <canvas ref={ref} className="world" width={NATIVE_W} height={NATIVE_H} role="img" aria-label={label} />
      {error && (
        <p className="art-error" role="alert">
          The game art could not be loaded. {error}
        </p>
      )}
    </>
  );
}

/**
 * Fills the page around the game screen with a blurred, darkened copy of the
 * current room, so the margins feel like part of the world rather than empty.
 */
export function AmbientBackdrop({ scene }: { scene: RoomId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { art } = useArt();
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !art) return;
    const room = art.rooms[scene];
    ctx.drawImage(room.background, 0, 0);
    for (const pr of room.props) ctx.drawImage(pr.image, pr.x, pr.y);
  }, [scene, art]);
  return <canvas ref={ref} className="ambient" width={NATIVE_W} height={NATIVE_H} aria-hidden="true" />;
}

/**
 * CSS width of the game screen such that one native pixel is a whole number of
 * device pixels (×2, ×3, …), keeping every pixel square and evenly sized.
 */
export function useScreenSize(): { screenWidth: number; viewportWidth: number } {
  const compute = () => {
    return {
      screenWidth: screenWidthFor(window.innerWidth, window.innerHeight, window.devicePixelRatio),
      viewportWidth: window.innerWidth,
    };
  };
  const [w, setW] = useState(compute);
  useEffect(() => {
    const on = () => setW(compute());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return w;
}
