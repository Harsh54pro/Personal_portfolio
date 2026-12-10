import { NATIVE_H, NATIVE_W } from '../art/manifest';

/** Fill portrait phones; prefer whole device pixels on larger displays. */
export function screenWidthFor(width: number, height: number, devicePixelRatio: number): number {
  const dpr = Math.max(1, devicePixelRatio || 1);
  const portrait = height > width && width < 700;
  const availableWidth = width * (portrait ? 1 : 0.96);
  const availableHeight = height * (portrait ? 0.6 : 0.96);
  const scale = Math.min(availableWidth / NATIVE_W, availableHeight / NATIVE_H);
  const deviceScale = Math.floor(scale * dpr);
  return NATIVE_W * (!portrait && deviceScale >= 1 ? deviceScale / dpr : scale);
}
