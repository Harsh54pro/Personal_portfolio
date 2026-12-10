import { NATIVE_H, T } from '../art/manifest';
import { WORLD } from '../data/labMap';

/** Follow the trainer up the original room; all render layers share this. */
export function labCameraY(trainerY: number): number {
  return Math.round(Math.max(0, Math.min(WORLD.height * T - NATIVE_H, (trainerY - 6) * T)));
}
