import map from '../assets/rooms/laboratory/map.json';
import { createGrid } from '../engine/grid';
import type { Facing, Rect, Tile } from '../engine/types';

/** Original FireRed Oak's lab: imported without rearranging. */
export const WORLD = { width: map.width, height: map.height };
export const LAB_START: { tile: Tile; facing: Facing } = { tile: { x: 6, y: 4 }, facing: 'up' };
export const LAB_NPCS = [
  { id: 'professor', look: 'professor', tile: { x: 6, y: 3 }, facing: 'down', objectId: 'professor' },
  { id: 'aide-woman', look: 'aideWoman', tile: { x: 2, y: 10 }, facing: 'down', objectId: 'lab-aide' },
  { id: 'aide-left', look: 'aideMan', tile: { x: 3, y: 11 }, facing: 'up', objectId: null },
  { id: 'aide-right', look: 'aideMan', tile: { x: 11, y: 10 }, facing: 'left', objectId: null },
] as const satisfies ReadonlyArray<{ id: string; look: string; tile: Tile; facing: Facing; objectId: string | null }>;
/** Collision bits come from the same map.bin as the visible room. */
export const LAB_BLOCKED: Rect[] = map.collision.flatMap((row, y) =>
  [...row].flatMap((cell, x) => cell === '#' ? [{ x, y, width: 1, height: 1 }] : []),
);
export const labGrid = createGrid(WORLD.width, WORLD.height, LAB_BLOCKED, LAB_NPCS.map((n) => n.tile));
export const EXTERIOR_NPCS = [{ id: 'neighbour', look: 'neighbour', x: 0.6, y: 5, facing: 'right' as Facing }] as const;
