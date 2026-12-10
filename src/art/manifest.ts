/**
 * Everything the renderer needs to know about the art files in src/assets/.
 * Replace a PNG with a new drawing of the same size and the game uses it;
 * room furniture positions live in each room's layout.json.
 * See "Replacing the art" in README.md.
 */
import exteriorLayout from '../assets/rooms/exterior/layout.json';
import labLayout from '../assets/rooms/laboratory/layout.json';

/** Native GBA-style resolution of every room: 15 × 12 tiles of 16 px. */
export const NATIVE_W = 208;
export const NATIVE_H = 160;
export const T = 16;

/**
 * Character sprite sheets (src/assets/characters/<id>.png), 60 × 96 px:
 * 3 columns (stand, stepA, stepB) × 3 rows (facing down, up, left), each frame 20 × 32.
 * Facing right is the left row mirrored. The figure's feet touch the frame's
 * second-to-last row; the frame is centred on its 16 px square (2 px overhang each side).
 */
export const SHEET = {
  frameW: 20,
  frameH: 32,
  offsetX: 2,
  rows: ['down', 'up', 'left'] as const,
  cols: ['stand', 'stepA', 'stepB'] as const,
};

export const CHARACTER_IDS = ['trainer', 'professor', 'aideMan', 'aideWoman', 'neighbour'] as const;
export type LookId = (typeof CHARACTER_IDS)[number];

export type RoomId = 'exterior' | 'laboratory';

export interface PropPlacement {
  file: string;
  x: number;
  y: number;
  /** Pixel row where the object touches the floor; decides what is drawn in front. */
  baseY: number;
}

export interface RoomLayout {
  background: string;
  props: PropPlacement[];
}

export const ROOMS: Record<RoomId, RoomLayout> = {
  exterior: exteriorLayout,
  laboratory: labLayout,
};
