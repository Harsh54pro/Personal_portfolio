import type { RouteResult } from '../engine/pathfinding';
import type { Facing, Tile } from '../engine/types';
import { LAB_START } from '../data/labMap';
import type { ObjectId } from '../data/registry';

/**
 * EXTERIOR_INTRO -> ENTRANCE_INTRO -> PROFESSOR_INTRO -> EXPLORATION_IDLE
 * EXPLORATION_IDLE -> WALKING_TO_OBJECT -> PANEL_OPEN -> EXPLORATION_IDLE
 * WALKING_TO_OBJECT -> EXPLORATION_IDLE (cancel / recoverable route failure)
 */
export type Phase =
  | 'EXTERIOR_INTRO'
  | 'ENTRANCE_INTRO'
  | 'PROFESSOR_INTRO'
  | 'EXPLORATION_IDLE'
  | 'WALKING_TO_OBJECT'
  | 'PANEL_OPEN';

export type IntroPhase = Extract<Phase, 'EXTERIOR_INTRO' | 'ENTRANCE_INTRO' | 'PROFESSOR_INTRO'>;

export interface Route {
  objectId: ObjectId;
  path: Tile[];
  facing: Facing;
  token: number;
}

export interface GameState {
  phase: Phase;
  unlocked: boolean;
  /** How many times exploration was unlocked. Must never exceed 1. */
  unlockCount: number;
  /** Authoritative logical trainer position in the laboratory (whole tiles). */
  trainer: { tile: Tile; facing: Facing };
  route: Route | null;
  panel: ObjectId | null;
  notice: { kind: 'route-failed'; objectId: ObjectId } | null;
  nextToken: number;
}

export type GameAction =
  | { type: 'INTRO_PHASE'; phase: IntroPhase }
  | { type: 'UNLOCK' }
  | { type: 'SELECT'; objectId: ObjectId; route: RouteResult; instant: boolean }
  | { type: 'STEP'; token: number; tile: Tile; facing: Facing }
  | { type: 'ARRIVE'; token: number }
  | { type: 'CANCEL_WALK'; tile: Tile; facing: Facing }
  | { type: 'CLOSE_PANEL' }
  | { type: 'OPEN_DIRECT'; objectId: ObjectId }
  | { type: 'DISMISS_NOTICE' };

export const initialState: GameState = {
  phase: 'EXTERIOR_INTRO',
  unlocked: false,
  unlockCount: 0,
  trainer: { tile: { ...LAB_START.tile }, facing: LAB_START.facing },
  route: null,
  panel: null,
  notice: null,
  nextToken: 1,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'INTRO_PHASE':
      // Scroll only drives the character before exploration unlocks.
      if (state.unlocked || state.phase === action.phase) return state;
      return { ...state, phase: action.phase };

    case 'UNLOCK':
      if (state.unlocked) return state; // once per introduction; replaying the guide never relocks
      return {
        ...state,
        phase: 'EXPLORATION_IDLE',
        unlocked: true,
        unlockCount: state.unlockCount + 1,
        trainer: { tile: { ...LAB_START.tile }, facing: LAB_START.facing },
      };

    case 'SELECT': {
      // Concurrency policy: ignore new selections while walking or while a panel is open.
      if (state.phase !== 'EXPLORATION_IDLE') return state;
      const { route } = action;
      if (!route.ok) {
        return { ...state, notice: { kind: 'route-failed', objectId: action.objectId } };
      }
      const arrived = route.path.length <= 1;
      if (arrived || action.instant) {
        return {
          ...state,
          phase: 'PANEL_OPEN',
          panel: action.objectId,
          notice: null,
          trainer: { tile: { ...route.target.tile }, facing: route.target.facing },
        };
      }
      return {
        ...state,
        phase: 'WALKING_TO_OBJECT',
        notice: null,
        route: { objectId: action.objectId, path: route.path, facing: route.target.facing, token: state.nextToken },
        nextToken: state.nextToken + 1,
      };
    }

    case 'STEP':
      if (!state.route || state.route.token !== action.token) return state;
      return { ...state, trainer: { tile: { ...action.tile }, facing: action.facing } };

    case 'ARRIVE': {
      // Stale-callback guard: only the live route may open its panel.
      if (state.phase !== 'WALKING_TO_OBJECT' || !state.route || state.route.token !== action.token) return state;
      const { route } = state;
      const end = route.path[route.path.length - 1];
      return {
        ...state,
        phase: 'PANEL_OPEN',
        panel: route.objectId,
        route: null,
        trainer: { tile: { ...end }, facing: route.facing },
      };
    }

    case 'CANCEL_WALK':
      if (state.phase !== 'WALKING_TO_OBJECT') return state;
      return { ...state, phase: 'EXPLORATION_IDLE', route: null, trainer: { tile: { ...action.tile }, facing: action.facing } };

    case 'CLOSE_PANEL':
      if (state.phase !== 'PANEL_OPEN') return state;
      return { ...state, phase: 'EXPLORATION_IDLE', panel: null };

    case 'OPEN_DIRECT':
      // Accessible fallback after a route failure: open without moving.
      if (state.phase !== 'EXPLORATION_IDLE') return state;
      return { ...state, phase: 'PANEL_OPEN', panel: action.objectId, notice: null };

    case 'DISMISS_NOTICE':
      return state.notice ? { ...state, notice: null } : state;
  }
}
