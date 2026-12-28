import { useEffect, type RefObject } from 'react';
import { myTurn, onTurn } from '../cd-3/turn';

/* a scene's loop: every part on one clock, its keyframes given in seconds. It runs only while on screen and on its tile's turn
   (turns.ts); else there are no animations at all and the scene stands as its CSS has it, finished; with reduced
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
      a.cancel();
      all.push(a);
    });
    let seen = false, on = false;
    const set = () => {
      const run = seen && myTurn(el);
      if (run === on) return;
      on = run;
      // (it starts from the finished scene, on its way out)
      all.forEach((a) => { if (run) { a.play(); a.currentTime = (seconds - 0.4) * 1000; } else a.cancel(); });
    };
    const off = onTurn(el, set);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); });
    io.observe(el);
    return () => { off(); io.disconnect(); all.forEach((a) => a.cancel()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- (a launch's content never changes)
  }, []);
}
