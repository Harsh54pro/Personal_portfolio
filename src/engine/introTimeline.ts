import type { Facing } from './types';

/**
 * The scroll-driven introduction is a pure function of scroll progress p ∈ [0, 1].
 * Because every frame is derived from p alone, fast or reverse scrolling cannot
 * duplicate events or leave scenes half-switched.
 *
 * As in the reference, the entrance hall is the lower part of the laboratory:
 * outside → (fade) → mat → up the aisle between the cabinets → professor.
 */
export type IntroScene = 'exterior' | 'laboratory';
export type IntroPhase = 'EXTERIOR_INTRO' | 'ENTRANCE_INTRO' | 'PROFESSOR_INTRO';

export interface IntroFrame {
  scene: IntroScene;
  phase: IntroPhase;
  trainer: { x: number; y: number; facing: Facing; distance: number };
  /** Black overlay opacity for the scene transition, 0..1. */
  fade: number;
  /** Index of the professor dialogue line to show, or null. */
  dialogueIndex: number | null;
  showScrollHint: boolean;
}

export const DIALOGUE_START = 0.7;
export const DIALOGUE_STEP = 0.075;
export const DIALOGUE_LINES = 4;

const EXTERIOR_WALK = [0.03, 0.28] as const;
const FADE_PEAK = 0.32;
const INTERIOR_WALK = [0.36, 0.66] as const;
const FADE_HALF_WIDTH = 0.035;

/** Scripted intro routes (world tiles). The interior end tile is authoritative (LAB_START). */
export const INTRO_PATHS = {
  exterior: { x: 6, fromY: 9, toY: 4 },
  laboratory: { x: 6, fromY: 12, toY: 4 },
} as const;
/** Rows below this are the entrance part of the lab. */
const ENTRANCE_ROW = 7.5;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const progressIn = (p: number, [a, b]: readonly [number, number]) => clamp01((p - a) / (b - a));

export function introFrame(rawP: number, facingForward = true): IntroFrame {
  const p = clamp01(Number.isFinite(rawP) ? rawP : 0);
  const fade = clamp01(1 - Math.abs(p - FADE_PEAK) / FADE_HALF_WIDTH);
  const walkFacing: Facing = facingForward ? 'up' : 'down';

  if (p < FADE_PEAK) {
    const t = progressIn(p, EXTERIOR_WALK);
    const { x, fromY, toY } = INTRO_PATHS.exterior;
    const d = t * (fromY - toY);
    return {
      scene: 'exterior',
      phase: 'EXTERIOR_INTRO',
      trainer: { x, y: fromY - d, facing: t > 0 && t < 1 ? walkFacing : 'up', distance: d },
      fade,
      dialogueIndex: null,
      showScrollHint: p < EXTERIOR_WALK[0] + 0.02,
    };
  }
  const t = progressIn(p, INTERIOR_WALK);
  const { x, fromY, toY } = INTRO_PATHS.laboratory;
  const d = t * (fromY - toY);
  const y = fromY - d;
  const dialogueIndex =
    p < DIALOGUE_START ? null : Math.min(DIALOGUE_LINES - 1, Math.floor((p - DIALOGUE_START) / DIALOGUE_STEP));
  return {
    scene: 'laboratory',
    phase: y > ENTRANCE_ROW ? 'ENTRANCE_INTRO' : 'PROFESSOR_INTRO',
    trainer: { x, y, facing: t > 0 && t < 1 ? walkFacing : 'up', distance: d },
    fade,
    dialogueIndex,
    showScrollHint: false,
  };
}

/** Scroll progress at which a given dialogue line becomes visible (used by the Next button). */
export function progressForDialogue(index: number): number {
  return Math.min(1, DIALOGUE_START + index * DIALOGUE_STEP + 0.01);
}

/** Buttons use the same scroll timeline, with a stop at the door and entrance. */
export function nextIntroProgress(progress: number): number {
  // Scroll offsets round to CSS pixels: stop just past each boundary so the
  // next click cannot get stuck retrying the checkpoint it already reached.
  if (progress < EXTERIOR_WALK[1]) return EXTERIOR_WALK[1] + 0.001;
  if (progress < INTERIOR_WALK[0]) return INTERIOR_WALK[0] + 0.001;
  return progressForDialogue(0);
}
