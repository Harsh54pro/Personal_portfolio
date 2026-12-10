import { describe, expect, it } from 'vitest';
import { labCameraY } from '../engine/camera';
import { rectStyle } from '../components/Hotspots';
import { introFrame } from '../engine/introTimeline';
import { isWalkable } from '../engine/grid';
import { labGrid } from '../data/labMap';
import map from '../assets/rooms/laboratory/map.json';

describe('original laboratory camera and map', () => {
  it('shows the entrance at the start and the top-wall composition at the professor', () => {
    expect(labCameraY(12)).toBe(64);
    expect(labCameraY(4)).toBe(0);
    expect(labCameraY(100)).toBe(64);
    expect(labCameraY(-1)).toBe(0);
  });

  it('transforms interactive hitboxes with the same camera offset as the sprites', () => {
    const rect = { x: 2, y: 10, width: 1, height: 1 };
    expect(rectStyle(rect, labCameraY(12)).top).toBe('60%');
    expect(rectStyle(rect, 0).top).toBe('100%');
    expect(rectStyle(rect, 0).left).toBe(rectStyle(rect, 64).left);
  });

  it('keeps the entire scroll-driven aisle on the original walkable map', () => {
    for (let p = 0.36; p <= 0.7; p += 0.001) {
      const { trainer } = introFrame(p);
      expect(isWalkable(labGrid, { x: trainer.x, y: Math.round(trainer.y) })).toBe(true);
    }
    expect(map.pixelExact).toBe(true);
    expect(map.collision).toHaveLength(14);
    expect(map.collision.every((row) => row.length === 13)).toBe(true);
  });
});
