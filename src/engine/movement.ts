import { facingBetween, type Facing, type Tile } from './types';

/** One 16-pixel tile in 16 frames, matching the reference's walking cadence. */
export const WALK_TILES_PER_SECOND = 60 / 16;

export interface WalkerPose {
  x: number;
  y: number;
  facing: Facing;
  distance: number;
}

/** Sample an orthogonal path without overshooting its final tile. */
export function routePose(path: Tile[], distance: number, finalFacing: Facing): WalkerPose {
  if (path.length === 0) throw new Error('A walking route must contain a start tile.');
  const end = path.length - 1;
  const d = Math.min(end, Math.max(0, Number.isFinite(distance) ? distance : 0));
  if (d === end) return { ...path[end], facing: finalFacing, distance: d };
  const i = Math.floor(d);
  const a = path[i];
  const b = path[i + 1];
  const fraction = d - i;
  return {
    x: a.x + (b.x - a.x) * fraction,
    y: a.y + (b.y - a.y) * fraction,
    facing: facingBetween(a, b),
    distance: d,
  };
}

/** A suspended tab must not skip the rest of a walk when it becomes visible. */
export function walkDelta(previous: number | null, now: number, hidden: boolean): number {
  if (previous === null || hidden) return 0;
  return Math.min(50, Math.max(0, now - previous)) / 1000;
}
