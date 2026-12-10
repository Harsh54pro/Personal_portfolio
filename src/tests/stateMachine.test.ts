import { describe, expect, it } from 'vitest';
import { gameReducer, initialState, type GameState } from '../app/stateMachine';
import { labGrid } from '../data/labMap';
import { getObject } from '../data/registry';
import { findRoute } from '../engine/pathfinding';

const unlocked = (): GameState => gameReducer(initialState, { type: 'UNLOCK' });
const routeTo = (s: GameState, id: Parameters<typeof getObject>[0]) => findRoute(labGrid, s.trainer.tile, getObject(id).interactionTiles);

describe('game state machine', () => {
  it('follows intro phases until unlock, then ignores scroll phases', () => {
    let s = gameReducer(initialState, { type: 'INTRO_PHASE', phase: 'ENTRANCE_INTRO' });
    expect(s.phase).toBe('ENTRANCE_INTRO');
    s = gameReducer(s, { type: 'INTRO_PHASE', phase: 'PROFESSOR_INTRO' });
    s = gameReducer(s, { type: 'UNLOCK' });
    expect(s.phase).toBe('EXPLORATION_IDLE');
    s = gameReducer(s, { type: 'INTRO_PHASE', phase: 'EXTERIOR_INTRO' });
    expect(s.phase).toBe('EXPLORATION_IDLE');
  });

  it('unlocks exactly once', () => {
    let s = unlocked();
    s = gameReducer(s, { type: 'UNLOCK' });
    s = gameReducer(s, { type: 'UNLOCK' });
    expect(s.unlockCount).toBe(1);
  });

  it('ignores selections before unlock', () => {
    const s = gameReducer(initialState, { type: 'SELECT', objectId: 'computer', route: routeTo(initialState, 'computer'), instant: false });
    expect(s).toBe(initialState);
  });

  it('walks, then opens the panel only on arrival of the live route', () => {
    let s = unlocked();
    s = gameReducer(s, { type: 'SELECT', objectId: 'computer', route: routeTo(s, 'computer'), instant: false });
    expect(s.phase).toBe('WALKING_TO_OBJECT');
    expect(s.panel).toBeNull();
    const token = s.route!.token;

    // Rapid input: a second selection while walking is ignored.
    const again = gameReducer(s, { type: 'SELECT', objectId: 'goals', route: routeTo(s, 'goals'), instant: false });
    expect(again).toBe(s);

    // A stale arrival does nothing.
    expect(gameReducer(s, { type: 'ARRIVE', token: token + 99 })).toBe(s);

    s = gameReducer(s, { type: 'ARRIVE', token });
    expect(s.phase).toBe('PANEL_OPEN');
    expect(s.panel).toBe('computer');
    expect(s.trainer.facing).toBe('up');
    const end = s.trainer.tile;

    s = gameReducer(s, { type: 'CLOSE_PANEL' });
    expect(s.phase).toBe('EXPLORATION_IDLE');
    expect(s.trainer.tile).toEqual(end); // position retained after close
    expect(s.unlocked).toBe(true);
  });

  it('does not open a stale panel after cancelling', () => {
    let s = unlocked();
    s = gameReducer(s, { type: 'SELECT', objectId: 'books-read', route: routeTo(s, 'books-read'), instant: false });
    const token = s.route!.token;
    s = gameReducer(s, { type: 'CANCEL_WALK', tile: { x: 8, y: 6 }, facing: 'up' });
    expect(s.phase).toBe('EXPLORATION_IDLE');
    s = gameReducer(s, { type: 'ARRIVE', token });
    expect(s.phase).toBe('EXPLORATION_IDLE');
    expect(s.panel).toBeNull();
  });

  it('opens immediately with reduced motion (instant)', () => {
    let s = unlocked();
    s = gameReducer(s, { type: 'SELECT', objectId: 'subject-stats', route: routeTo(s, 'subject-stats'), instant: true });
    expect(s.phase).toBe('PANEL_OPEN');
    expect(s.panel).toBe('subject-stats');
  });

  it('handles route failure with a recoverable notice and direct-open fallback', () => {
    let s = unlocked();
    s = gameReducer(s, { type: 'SELECT', objectId: 'goals', route: { ok: false, reason: 'unreachable' }, instant: false });
    expect(s.phase).toBe('EXPLORATION_IDLE');
    expect(s.notice?.objectId).toBe('goals');
    s = gameReducer(s, { type: 'OPEN_DIRECT', objectId: 'goals' });
    expect(s.phase).toBe('PANEL_OPEN');
    expect(s.notice).toBeNull();
  });

  it('replaying the professor guide does not relock the room', () => {
    let s = unlocked();
    s = gameReducer(s, { type: 'SELECT', objectId: 'professor', route: routeTo(s, 'professor'), instant: false });
    expect(s.phase).toBe('PANEL_OPEN'); // already standing in front of the professor
    s = gameReducer(s, { type: 'CLOSE_PANEL' });
    expect(s.unlocked).toBe(true);
    expect(s.phase).toBe('EXPLORATION_IDLE');
  });
});
