import { isWalkable } from './grid';
import type { Facing, Tile, WalkGrid } from './types';

export interface InteractionTarget {
  tile: Tile;
  facing: Facing;
}

export type RouteResult =
  | { ok: true; path: Tile[]; target: InteractionTarget }
  | { ok: false; reason: 'start-blocked' | 'no-valid-target' | 'unreachable' };

// Up, left, right, down: a stable order gives deterministic, natural-looking routes.
const STEPS: Tile[] = [
  { x: 0, y: -1 },
  { x: -1, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
];

/**
 * Breadth-first search over orthogonal moves from `start` to the nearest
 * walkable candidate interaction tile. The returned path starts with `start`
 * and ends on the chosen target tile. Never routes through blocked tiles.
 */
export function findRoute(grid: WalkGrid, start: Tile, candidates: InteractionTarget[]): RouteResult {
  if (!isWalkable(grid, start)) return { ok: false, reason: 'start-blocked' };
  const valid = candidates.filter((c) => isWalkable(grid, c.tile));
  if (valid.length === 0) return { ok: false, reason: 'no-valid-target' };

  const key = (t: Tile) => t.y * grid.width + t.x;
  const targetByKey = new Map(valid.map((c) => [key(c.tile), c] as const));
  const prev = new Map<number, number>();
  const seen = new Set<number>([key(start)]);
  const queue: Tile[] = [start];

  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    const hit = targetByKey.get(key(cur));
    if (hit) {
      const path: Tile[] = [];
      let k: number | undefined = key(cur);
      while (k !== undefined) {
        path.push({ x: k % grid.width, y: Math.floor(k / grid.width) });
        k = prev.get(k);
      }
      return { ok: true, path: path.reverse(), target: hit };
    }
    for (const s of STEPS) {
      const next = { x: cur.x + s.x, y: cur.y + s.y };
      const nk = key(next);
      if (seen.has(nk) || !isWalkable(grid, next)) continue;
      seen.add(nk);
      prev.set(nk, key(cur));
      queue.push(next);
    }
  }
  return { ok: false, reason: 'unreachable' };
}
