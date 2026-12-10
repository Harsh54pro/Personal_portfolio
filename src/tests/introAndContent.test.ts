import { describe, expect, it } from 'vitest';
import { CHARACTER_IDS, NATIVE_H, NATIVE_W, ROOMS, SHEET } from '../art/manifest';
import { legsAt } from '../art/walkCycle';
import { content } from '../data/content';
import type { PortfolioContent } from '../data/contentTypes';
import { LAB_START, WORLD } from '../data/labMap';
import { OBJECTS } from '../data/registry';
import { isSafeUrl, safeLinks, validateContent } from '../data/validate';
import { sideForObject, sideLayout } from '../app/sideLayout';
import { DIALOGUE_LINES, introFrame, progressForDialogue } from '../engine/introTimeline';

describe('intro timeline', () => {
  it('visits the exterior, then the lab entrance, then the professor, in order', () => {
    const scenes: string[] = [];
    const phases: string[] = [];
    for (let p = 0; p <= 1.0001; p += 0.001) {
      const f = introFrame(p);
      if (scenes.at(-1) !== f.scene) scenes.push(f.scene);
      if (phases.at(-1) !== f.phase) phases.push(f.phase);
    }
    expect(scenes).toEqual(['exterior', 'laboratory']);
    expect(phases).toEqual(['EXTERIOR_INTRO', 'ENTRANCE_INTRO', 'PROFESSOR_INTRO']);
  });

  it('is a pure function of progress (reverse scrolling is safe)', () => {
    for (const p of [0, 0.1, 0.27, 0.29, 0.4, 0.55, 0.65, 0.8, 1]) {
      expect(introFrame(p, true).scene).toBe(introFrame(p, false).scene);
      expect(introFrame(p).trainer.y).toBe(introFrame(p).trainer.y);
    }
  });

  it('shows the scroll hint only at the start, with no dialogue', () => {
    expect(introFrame(0).showScrollHint).toBe(true);
    expect(introFrame(0).dialogueIndex).toBeNull();
    expect(introFrame(0.2).showScrollHint).toBe(false);
  });

  it('switches scenes only under a full fade', () => {
    expect(introFrame(0.319).fade).toBeGreaterThan(0.95);
    expect(introFrame(0.321).fade).toBeGreaterThan(0.95);
    expect(introFrame(0.2).fade).toBe(0);
    expect(introFrame(0.4).fade).toBe(0);
  });

  it('ends at the professor on the authoritative start tile and shows all dialogue lines', () => {
    const end = introFrame(0.68);
    expect({ x: end.trainer.x, y: end.trainer.y }).toEqual(LAB_START.tile);
    const seen = new Set<number>();
    for (let p = 0.7; p <= 1; p += 0.005) {
      const i = introFrame(p).dialogueIndex;
      if (i !== null) seen.add(i);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    for (let i = 0; i < DIALOGUE_LINES; i++) expect(introFrame(progressForDialogue(i)).dialogueIndex).toBe(i);
  });

  it('clamps invalid progress', () => {
    expect(introFrame(-5).scene).toBe('exterior');
    expect(introFrame(Number.NaN).scene).toBe('exterior');
    expect(introFrame(9).dialogueIndex).toBe(DIALOGUE_LINES - 1);
  });
});

describe('content validation', () => {
  it('accepts the shipped content', () => {
    expect(validateContent(content)).toEqual([]);
  });

  it('accepts only safe URLs', () => {
    expect(isSafeUrl('https://github.com/someone')).toBe(true);
    expect(isSafeUrl('mailto:someone@example.com')).toBe(true);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,hi')).toBe(false);
    expect(isSafeUrl('not a url')).toBe(false);
    expect(safeLinks([{ label: 'x', url: 'javascript:void 0' }, { label: 'ok', url: 'https://example.com' }])).toHaveLength(1);
  });

  it('rejects ratings/stats without a valid scale and unsafe links', () => {
    const bad: PortfolioContent = structuredClone(content);
    bad.books = [{ title: 'T', author: 'A', status: 'planned', rating: { value: 9, scale: 5 } }];
    bad.subjects = [{ name: 'S', stat: { value: 3, scale: 10, criteria: '' } }];
    bad.internships = [{ title: 'I', organization: 'O', links: [{ label: 'x', url: 'javascript:alert(1)' }] }];
    const errors = validateContent(bad);
    expect(errors.some((e) => e.includes('rating'))).toBe(true);
    expect(errors.some((e) => e.includes('only read books'))).toBe(true);
    expect(errors.some((e) => e.includes('criteria'))).toBe(true);
    expect(errors.some((e) => e.includes('unsafe'))).toBe(true);
  });
});

describe('art files', () => {
  // PNGs inlined as data URLs so the test can read their size from the PNG header.
  const files = import.meta.glob<string>('../assets/**/*.png', { eager: true, query: '?inline', import: 'default' });
  const size = (path: string) => {
    const dataUrl = files[`../assets/${path}`];
    expect(dataUrl, `missing src/assets/${path}`).toBeTruthy();
    const bytes = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
    const u32 = (o: number) => ((bytes.charCodeAt(o) << 24) | (bytes.charCodeAt(o + 1) << 16) | (bytes.charCodeAt(o + 2) << 8) | bytes.charCodeAt(o + 3)) >>> 0;
    expect(bytes.slice(1, 4)).toBe('PNG');
    return { w: u32(16), h: u32(20) };
  };

  it('has a 3 × 3 sprite sheet for every character', () => {
    for (const id of CHARACTER_IDS) expect(size(`characters/${id}.png`), id).toEqual({ w: SHEET.frameW * 3, h: SHEET.frameH * 3 });
  });

  it('has a full-size background and on-screen props for every room', () => {
    for (const [id, layout] of Object.entries(ROOMS)) {
      expect(size(`rooms/${id}/${layout.background}`), id).toEqual({ w: NATIVE_W, h: id === 'laboratory' ? WORLD.height * 16 : NATIVE_H });
      for (const p of layout.props) {
        const s = size(`rooms/${id}/${p.file}`);
        expect(p.x + s.w, p.file).toBeGreaterThan(0);
        expect(p.x, p.file).toBeLessThan(NATIVE_W);
        expect(p.baseY, p.file).toBeGreaterThanOrEqual(p.y);
      }
    }
  });

  it('walks like the GBA games: step, stand, other step, stand per two squares', () => {
    expect([0, 0.5, 1, 1.5].map((d) => legsAt(d, true))).toEqual(['stepA', 'stand', 'stepB', 'stand']);
    expect(legsAt(0.7, false)).toBe('stand');
  });

  it('draws the three separate balls above their original table', () => {
    const props = ROOMS.laboratory.props;
    const table = props.find((p) => p.file === 'glass-table.png')!;
    expect({ x: table.x, y: table.y }).toEqual({ x: 128, y: 64 });
    expect(size(`rooms/laboratory/${table.file}`)).toEqual({ w: 48, h: 32 });
    const balls = props.filter((p) => p.file.startsWith('ball-'));
    expect(balls.map((p) => p.x)).toEqual([128, 144, 160]);
    expect(balls.every((p) => p.baseY > table.baseY)).toBe(true);
  });
});

describe('side-docked windows', () => {
  it('opens left objects on the left and right objects on the right', () => {
    expect(sideForObject(1.1, 15)).toBe('left');
    expect(sideForObject(13.4, 15)).toBe('right');
    expect(sideForObject(7.5, 15)).toBe('right');
  });

  it('docks in the margin when it fits, sliding the room over when needed', () => {
    const roomy = sideLayout(1920, 1200, 'left');
    expect(roomy.mode).toBe('side');
    if (roomy.mode === 'side') {
      expect(roomy.panelLeft).toBe(16);
      // the room never overlaps the window
      expect((1920 - 1200) / 2 + roomy.shift).toBeGreaterThanOrEqual(roomy.panelLeft + roomy.panelWidth + 16);
    }
    const right = sideLayout(1366, 720, 'right');
    expect(right.mode === 'side' && right.shift).toBeLessThan(0);
    if (right.mode === 'side') expect((1366 + 720) / 2 + right.shift).toBeLessThanOrEqual(right.panelLeft - 16);
  });

  it('falls back to the centred overlay on narrow screens', () => {
    expect(sideLayout(800, 562, 'left').mode).toBe('overlay');
    expect(sideLayout(375, 360, 'right').mode).toBe('overlay');
  });
});

describe('owner content', () => {
  const photoFiles = Object.keys(import.meta.glob('../../public/photos/*', { query: '?url', import: 'default' })).map((k) =>
    k.slice('../../public/photos/'.length),
  );

  it('keeps the Delhi AQI window as an unlabelled Easter egg', () => {
    const aqi = OBJECTS.find((o) => o.id === 'delhi-aqi')!;
    expect(aqi.visibility).toBe('hidden-cue');
    expect(aqi.label).toBe('');
    expect(aqi.accessibleName).not.toMatch(/aqi|air/i);
  });

  it('only lists photos that exist in public/photos', () => {
    for (const a of content.extracurriculars)
      for (const p of a.photos ?? []) expect(photoFiles, `${a.title}: ${p.file}`).toContain(p.file);
  });

  it('links each Drive folder and the GitHub profile the owner supplied', () => {
    const urls = content.resources.map((r) => r.url);
    expect(urls).toContain('https://github.com/Harsh54pro');
    expect(urls.filter((u) => u?.startsWith('https://drive.google.com/drive/folders/'))).toHaveLength(5);
  });
});
