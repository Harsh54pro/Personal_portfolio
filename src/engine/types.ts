/** Logical world coordinates are measured in tiles, independent of screen size. */
export type Tile = { x: number; y: number };
export type Facing = 'up' | 'down' | 'left' | 'right';
export type Rect = { x: number; y: number; width: number; height: number };

/** Size of one tile in SVG world units. Sprites are authored on this grid. */
export const TILE = 16;

export interface WalkGrid {
  width: number;
  height: number;
  /** blocked[y][x] === true means the tile cannot be entered. */
  blocked: boolean[][];
}

export const sameTile = (a: Tile, b: Tile) => a.x === b.x && a.y === b.y;

export function facingBetween(from: Tile, to: Tile): Facing {
  if (to.x > from.x) return 'right';
  if (to.x < from.x) return 'left';
  if (to.y < from.y) return 'up';
  return 'down';
}
