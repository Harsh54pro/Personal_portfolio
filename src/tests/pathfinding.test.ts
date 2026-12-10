import { describe, expect, it } from 'vitest';
import { createGrid, isWalkable } from '../engine/grid';
import { findRoute } from '../engine/pathfinding';
import { LAB_NPCS, LAB_START, WORLD, labGrid } from '../data/labMap';
import { ACTIVE_OBJECTS, OBJECTS } from '../data/registry';
import type { Tile } from '../engine/types';

const orthogonal = (path: Tile[]) =>
  path.every((t, i) => i === 0 || Math.abs(t.x - path[i - 1].x) + Math.abs(t.y - path[i - 1].y) === 1);

describe('findRoute', () => {
  it('finds a shortest orthogonal path around obstacles', () => {
    const grid = createGrid(5, 5, [{ x: 1, y: 1, width: 3, height: 3 }]);
    const r = findRoute(grid, { x: 0, y: 2 }, [{ tile: { x: 4, y: 2 }, facing: 'left' }]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.path[0]).toEqual({ x: 0, y: 2 });
    expect(r.path.at(-1)).toEqual({ x: 4, y: 2 });
    expect(r.path).toHaveLength(9);
    expect(orthogonal(r.path)).toBe(true);
    expect(r.path.every((t) => isWalkable(grid, t))).toBe(true);
  });

  it('picks the nearest of several candidate tiles', () => {
    const grid = createGrid(6, 1, []);
    const r = findRoute(grid, { x: 0, y: 0 }, [
      { tile: { x: 5, y: 0 }, facing: 'up' },
      { tile: { x: 2, y: 0 }, facing: 'down' },
    ]);
    expect(r.ok && r.target.tile).toEqual({ x: 2, y: 0 });
  });

  it('reports failure instead of walking through walls', () => {
    const grid = createGrid(5, 3, [{ x: 2, y: 0, width: 1, height: 3 }]);
    expect(findRoute(grid, { x: 0, y: 1 }, [{ tile: { x: 4, y: 1 }, facing: 'up' }])).toEqual({ ok: false, reason: 'unreachable' });
    expect(findRoute(grid, { x: 2, y: 1 }, [{ tile: { x: 4, y: 1 }, facing: 'up' }])).toEqual({ ok: false, reason: 'start-blocked' });
    expect(findRoute(grid, { x: 0, y: 1 }, [{ tile: { x: 2, y: 1 }, facing: 'up' }])).toEqual({ ok: false, reason: 'no-valid-target' });
  });

  it('returns a single-tile path when already at the target', () => {
    const grid = createGrid(3, 3, []);
    const r = findRoute(grid, { x: 1, y: 1 }, [{ tile: { x: 1, y: 1 }, facing: 'up' }]);
    expect(r.ok && r.path).toEqual([{ x: 1, y: 1 }]);
  });
});

describe('laboratory map + registry', () => {
  it('starts the trainer on a walkable tile', () => {
    expect(isWalkable(labGrid, LAB_START.tile)).toBe(true);
  });

  it('every active object has a walkable, reachable interaction tile from the start and from every other object', () => {
    for (const o of ACTIVE_OBJECTS) {
      expect(o.interactionTiles.length, o.id).toBeGreaterThan(0);
      for (const t of o.interactionTiles) expect(isWalkable(labGrid, t.tile), `${o.id} ${JSON.stringify(t.tile)}`).toBe(true);
      const fromStart = findRoute(labGrid, LAB_START.tile, o.interactionTiles);
      expect(fromStart.ok, o.id).toBe(true);
      for (const other of ACTIVE_OBJECTS) {
        const from = other.interactionTiles[0].tile;
        const r = findRoute(labGrid, from, o.interactionTiles);
        expect(r.ok, `${other.id} -> ${o.id}`).toBe(true);
        if (r.ok) {
          expect(orthogonal(r.path)).toBe(true);
          expect(r.path.every((t) => isWalkable(labGrid, t))).toBe(true);
        }
      }
    }
  });

  it('routes never cross the professor or assistants', () => {
    for (const n of LAB_NPCS) expect(isWalkable(labGrid, n.tile), n.id).toBe(false);
    const r = findRoute(labGrid, { x: 5, y: 3 }, [{ tile: { x: 7, y: 3 }, facing: 'up' }]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.path.some((t) => t.x === 6 && t.y === 3)).toBe(false);
  });

  it('interaction tiles face the object they belong to', () => {
    for (const o of ACTIVE_OBJECTS) {
      for (const { tile, facing } of o.interactionTiles) {
        const cx = tile.x + 0.5;
        const cy = tile.y + 0.5;
        const h = o.hitbox;
        if (facing === 'up') expect(h.y + h.height, o.id).toBeLessThanOrEqual(cy);
        if (facing === 'down') expect(h.y, o.id).toBeGreaterThanOrEqual(cy - 0.5);
        if (facing === 'left') expect(h.x + h.width, o.id).toBeLessThanOrEqual(cx);
        if (facing === 'right') expect(h.x, o.id).toBeGreaterThanOrEqual(cx - 0.5);
      }
    }
  });

  it('hitboxes never overlap one another', () => {
    for (let i = 0; i < OBJECTS.length; i++) {
      for (let j = i + 1; j < OBJECTS.length; j++) {
        const a = OBJECTS[i].hitbox;
        const b = OBJECTS[j].hitbox;
        const overlap = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
        expect(overlap, `${OBJECTS[i].id} vs ${OBJECTS[j].id}`).toBe(false);
      }
    }
  });

  it('keeps the three balls in left-to-right order: internships, work experience, subject stats', () => {
    const [a, b, c] = ['internships', 'work-experience', 'subject-stats'].map((id) => OBJECTS.find((o) => o.id === id)!.hitbox.x);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    const read = OBJECTS.find((o) => o.id === 'books-read')!.hitbox.x;
    const planned = OBJECTS.find((o) => o.id === 'books-planned')!.hitbox.x;
    expect(read).toBeLessThan(planned);
  });

  it('has no rival portfolio object (reserved, not in the current room)', () => {
    expect(OBJECTS.some((o) => (o.id as string) === 'rival')).toBe(false);
  });

  it('maps owner-annotated objects to the right panels', () => {
    const panel = (id: string) => OBJECTS.find((o) => o.id === id)!.panelId;
    expect(panel('books-read')).toBe('books-read');
    expect(panel('computer')).toBe('resources');
    expect(panel('milestones')).toBe('milestones');
    expect(panel('extracurriculars')).toBe('extracurriculars');
    expect(panel('goals')).toBe('goals');
    expect(panel('lab-aide')).toBe('aide-chat');
    // The latest FireRed annotation maps goals to the two top-wall clipboards.
    expect(OBJECTS.find((o) => o.id === 'goals')?.hitbox.x).toBe(6.05);
  });

  it('keeps original FireRed room positions and the latest annotated assignments', () => {
    expect(WORLD).toEqual({ width: 13, height: 14 });
    expect(LAB_START.tile).toEqual({ x: 6, y: 4 });
    expect(LAB_NPCS.find((n) => n.id === 'professor')?.tile).toEqual({ x: 6, y: 3 });
    const hit = (id: string) => OBJECTS.find((o) => o.id === id)!.hitbox;
    expect(hit('computer').x).toBe(2.05);
    expect(hit('extracurriculars').x).toBe(1.05);
    expect(hit('internships').x).toBe(8.05);
    expect(hit('work-experience').x).toBe(9.05);
    expect(hit('subject-stats').x).toBe(10.05);
    expect(hit('books-read').x).toBe(9.05);
    expect(hit('books-planned').x).toBe(11.05);
    expect(hit('easter-egg').x).toBe(0.05);
  });

  it('does not label the lab assistant joke', () => {
    const aide = OBJECTS.find((o) => o.id === 'lab-aide')!;
    expect(aide.label).toBe('');
    expect(aide.visibility).toBe('hidden-cue');
  });

  it('does not label the Easter egg', () => {
    const egg = OBJECTS.find((o) => o.id === 'easter-egg')!;
    expect(egg.label).toBe('');
    expect(egg.visibility).toBe('hidden-cue');
  });
});
