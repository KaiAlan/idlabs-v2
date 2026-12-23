import { useEffect, type RefObject } from 'react';

/* a scene's loop: every part on one clock, its keyframes given in seconds. It runs only while on screen; with reduced
   motion it doesn't run at all, and the scene stays as its CSS leaves it, finished */
export type Step = Record<string, string | number>;
type Play = (el: Element, steps: [at: number, to: Step][]) => void;

export function useLoop(root: RefObject<HTMLElement | null>, seconds: number, build: (q: (s: string) => Element[], play: Play) => void) {
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const all: Animation[] = [];
    build((s) => [...el.querySelectorAll(s)], (part, steps) => {
      const a = part.animate(steps.map(([at, to]) => ({ ...to, offset: Math.min(1, at / seconds), easing: 'cubic-bezier(0.3, 0, 0.1, 1)' })), { duration: seconds * 1000, iterations: Infinity });
      a.pause();
      all.push(a);
    });
    const io = new IntersectionObserver(([e]) => all.forEach((a) => (e.isIntersecting ? a.play() : a.pause())));
    io.observe(el);
    return () => { io.disconnect(); all.forEach((a) => a.cancel()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- (a launch's content never changes)
  }, []);
}
