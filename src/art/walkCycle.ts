export type Legs = 'stand' | 'stepA' | 'stepB';

/**
 * Walk cycle as in the GBA games: per 16 px square, a step frame for the first
 * half and the standing frame for the second; feet alternate each square.
 */
export function legsAt(distanceInTiles: number, moving: boolean): Legs {
  if (!moving) return 'stand';
  const phase = Math.floor(distanceInTiles * 2) % 4;
  return phase === 0 ? 'stepA' : phase === 2 ? 'stepB' : 'stand';
}
