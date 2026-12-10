import type { Rect, Tile, WalkGrid } from './types';

/** Build a walk grid from a list of blocked rectangles (in whole tiles). */
export function createGrid(width: number, height: number, blockedRects: Rect[], blockedTiles: Tile[] = []): WalkGrid {
  const blocked = Array.from({ length: height }, () => Array<boolean>(width).fill(false));
  for (const r of blockedRects) {
    for (let y = r.y; y < r.y + r.height; y++) {
      for (let x = r.x; x < r.x + r.width; x++) {
        if (y >= 0 && y < height && x >= 0 && x < width) blocked[y][x] = true;
      }
    }
  }
  for (const t of blockedTiles) {
    if (inBounds({ width, height, blocked }, t)) blocked[t.y][t.x] = true;
  }
  return { width, height, blocked };
}

export function inBounds(grid: WalkGrid, t: Tile): boolean {
  return t.x >= 0 && t.y >= 0 && t.x < grid.width && t.y < grid.height;
}

export function isWalkable(grid: WalkGrid, t: Tile): boolean {
  return inBounds(grid, t) && !grid.blocked[t.y][t.x];
}
