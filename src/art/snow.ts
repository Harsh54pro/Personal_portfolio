import { NATIVE_H, NATIVE_W } from './manifest';

/** Deterministic hash noise in [0, 1). */
function noise(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// A 5 × 5 outlined snowflake, like the big flakes in the reference.
const FLAKE = ['.ooo.', 'owwwo', 'owwwo', 'owwwo', '.ooo.'];
const COLORS: Record<string, string> = { o: '#b5bdce', w: '#ffffff' };

/** Falling snow drawn over the outdoor scene; positions depend only on time. */
export function drawSnow(ctx: CanvasRenderingContext2D, timeMs: number) {
  for (let i = 0; i < 16; i++) {
    const speed = 9 + noise(i, 0, 11) * 10;
    const x0 = noise(i, 1, 11) * NATIVE_W;
    const y = Math.round(((noise(i, 2, 11) * NATIVE_H + (timeMs / 1000) * speed) % (NATIVE_H + 8)) - 4);
    const x = Math.round((x0 + Math.sin(timeMs / 1400 + i) * 6 + NATIVE_W) % NATIVE_W);
    if (i % 2 === 0) {
      FLAKE.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === '.') continue;
          ctx.fillStyle = COLORS[row[k]];
          ctx.fillRect(x - 2 + k, y - 2 + j, 1, 1);
        }
      });
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, 1, 1);
      ctx.fillStyle = '#c5cede';
      ctx.fillRect(x + 1, y + 1, 1, 1);
    }
  }
}
