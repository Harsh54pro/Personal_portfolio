import { useEffect, useRef, useState } from 'react';

export interface IntroScroll {
  progress: number;
  forward: boolean;
  moving: boolean;
}

export function scrollProgress(): number {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

export function scrollToProgress(p: number, smooth: boolean) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({ top: Math.round(p * max), behavior: smooth ? 'smooth' : 'auto' });
}

/**
 * The single scroll authority for the introduction: native page scroll over a
 * tall spacer, sampled once per animation frame. Disabled after unlock so it
 * never competes with click-to-move.
 */
export function useIntroScroll(enabled: boolean): IntroScroll {
  const [state, setState] = useState<IntroScroll>({ progress: 0, forward: true, moving: false });
  const last = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const sample = () => {
      raf = 0;
      const p = scrollProgress();
      const delta = p - last.current;
      if (delta === 0) return;
      const forward = delta > 0;
      last.current = p;
      setState({ progress: p, forward, moving: true });
      clearTimeout(idle);
      idle = setTimeout(() => setState((s) => ({ ...s, moving: false })), 160);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sample);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    sample();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(idle);
    };
  }, [enabled]);

  return state;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}
