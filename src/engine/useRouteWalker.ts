import { useCallback, useEffect, useRef, useState } from 'react';
import type { Route } from '../app/stateMachine';
import { facingBetween, type Facing, type Tile } from './types';
import { routePose, walkDelta, WALK_TILES_PER_SECOND, type WalkerPose } from './movement';

interface Callbacks {
  onStep: (token: number, tile: Tile, facing: Facing) => void;
  onArrive: (token: number) => void;
}

/**
 * Animates the trainer along a precomputed route with requestAnimationFrame.
 * Emits a STEP for every whole tile reached and ARRIVE once at the end.
 * The animation frame is cancelled whenever the route changes or unmounts.
 */
export function useRouteWalker(route: Route | null, callbacks: Callbacks, tilesPerSecond = WALK_TILES_PER_SECOND) {
  const [pose, setPose] = useState<WalkerPose | null>(null);
  const poseRef = useRef<WalkerPose | null>(null);
  const cb = useRef(callbacks);
  cb.current = callbacks;

  useEffect(() => {
    if (!route) {
      poseRef.current = null;
      setPose(null);
      return;
    }
    const { path, token } = route;
    let raf = 0;
    let previous: number | null = null;
    let distance = 0;
    let lastIndex = 0;
    const segments = path.length - 1;

    const frame = (now: number) => {
      distance += walkDelta(previous, now, document.hidden) * tilesPerSecond;
      previous = now;
      const p = routePose(path, distance, route.facing);
      const d = p.distance;
      while (lastIndex < Math.floor(d) && lastIndex < segments) {
        lastIndex++;
        const reached = path[lastIndex];
        const next = path[lastIndex + 1];
        cb.current.onStep(token, reached, next ? facingBetween(reached, next) : route.facing);
      }
      poseRef.current = p;
      setPose(p);
      if (d >= segments) {
        cb.current.onArrive(token);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => { previous = null; };
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [route, tilesPerSecond]);

  /** Nearest whole tile on the current segment, used when the walk is cancelled. */
  const nearestTile = useCallback((): { tile: Tile; facing: Facing } | null => {
    const p = poseRef.current;
    if (!p) return null;
    return { tile: { x: Math.round(p.x), y: Math.round(p.y) }, facing: p.facing };
  }, []);

  return { pose, nearestTile };
}
