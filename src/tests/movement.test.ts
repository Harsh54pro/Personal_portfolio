import { describe, expect, it } from 'vitest';
import { routePose, walkDelta, WALK_TILES_PER_SECOND } from '../engine/movement';
import { screenWidthFor } from '../engine/screenSize';
import { introFrame, nextIntroProgress } from '../engine/introTimeline';
import provenance from '../assets/firered-provenance.json';

describe('trainer movement', () => {
  const path = [{ x: 3, y: 5 }, { x: 3, y: 4 }, { x: 4, y: 4 }];

  it('faces each segment, turns at corners and uses the object facing on arrival', () => {
    expect(routePose(path, 0.5, 'down')).toEqual({ x: 3, y: 4.5, facing: 'up', distance: 0.5 });
    expect(routePose(path, 1, 'down')).toEqual({ x: 3, y: 4, facing: 'right', distance: 1 });
    expect(routePose(path, 8, 'down')).toEqual({ x: 4, y: 4, facing: 'down', distance: 2 });
  });

  it('handles an already reached tile and invalid progress without leaving the path', () => {
    expect(routePose([path[0]], 0, 'left')).toEqual({ ...path[0], facing: 'left', distance: 0 });
    expect(routePose(path, -3, 'down')).toEqual(routePose(path, 0, 'down'));
    expect(routePose(path, NaN, 'down')).toEqual(routePose(path, 0, 'down'));
    expect(() => routePose([], 0, 'up')).toThrow();
  });

  it('keeps the walking cadence independent of refresh rate', () => {
    for (const hz of [30, 60, 120, 144]) {
      let seconds = 0;
      for (let i = 1; i <= hz; i++) seconds += walkDelta((i - 1) * 1000 / hz, i * 1000 / hz, false);
      expect(seconds * WALK_TILES_PER_SECOND).toBeCloseTo(3.75);
    }
  });

  it('pauses when hidden and limits the first frame after a stall', () => {
    expect(walkDelta(null, 8000, false)).toBe(0);
    expect(walkDelta(100, 9000, true)).toBe(0);
    expect(walkDelta(100, 9000, false)).toBe(0.05);
    expect(walkDelta(100, 50, false)).toBe(0);
  });
});

describe('intro continue controls', () => {
  it('visits the door, entrance and first dialogue without skipping the professor', () => {
    let p = nextIntroProgress(0);
    expect(introFrame(p).scene).toBe('exterior');
    expect(introFrame(p).trainer.y).toBe(4);
    p = nextIntroProgress(p);
    expect(introFrame(p).phase).toBe('ENTRANCE_INTRO');
    p = nextIntroProgress(p);
    expect(introFrame(p).dialogueIndex).toBe(0);
  });

  it('survives scroll offset rounding at each button checkpoint', () => {
    const rounded = (p: number) => Math.round(p * 6408) / 6408;
    const door = rounded(nextIntroProgress(0));
    const entrance = rounded(nextIntroProgress(door));
    expect(entrance).toBeGreaterThan(door);
    expect(introFrame(entrance).scene).toBe('laboratory');
    expect(introFrame(nextIntroProgress(entrance)).dialogueIndex).toBe(0);
  });
});

describe('screen fit', () => {
  it('uses the available portrait width so phone objects stay readable', () => {
    expect(screenWidthFor(390, 844, 1)).toBe(390);
    expect(screenWidthFor(320, 568, 1)).toBe(320);
  });
  it('keeps the room within phone, desktop, zoomed and short landscape viewports', () => {
    for (const [w, h, dpr] of [[390, 844, 3], [320, 568, 1], [1920, 1080, 1], [180, 400, 1], [568, 180, 1], [375, 667, 2.5]]) {
      const screen = screenWidthFor(w, h, dpr);
      expect(screen).toBeGreaterThan(0);
      expect(screen).toBeLessThanOrEqual(w);
      expect(screen * 192 / 240).toBeLessThanOrEqual(h);
    }
  });
});

describe('FireRed artwork provenance', () => {
  it('records source sprites, original frame mapping and source file hashes', () => {
    expect(provenance.characters.trainer.file).toContain('red_normal.png');
    expect(provenance.characters.professor.file).toContain('prof_oak.png');
    for (const character of Object.values(provenance.characters)) {
      expect(character.frames).toEqual([[0,3,4],[1,5,6],[2,7,8]]);
    }
    expect(provenance.files.some((file) => file.path.includes('lab/metatiles.bin'))).toBe(true);
    expect(provenance.files.every((file) => /^[a-f0-9]{64}$/.test(file.sha256))).toBe(true);
  });
});
