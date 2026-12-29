import { useEffect, type RefObject } from 'react';
import { foldOf } from './HgMore';

/* What comes up when it is first scrolled to: until `share` of the section (or of the screen, if it is taller) shows, it waits, data-wait
   (late.css [data-rise]). Set here, not in the page, so without JavaScript everything simply stands there. then: once, as it arrives.
   On the held screen (HgMore) the change of folds brings everything up instead; there it only says when */
export function useArrive(ref: RefObject<HTMLElement | null>, share: number, then?: () => void) {
  useEffect(() => {
    const e = ref.current;
    if (!e) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { then?.(); return; }
    const fold = foldOf(e);
    if (fold) {
      const here = () => { if (!fold.hasAttribute('data-here')) return; look.disconnect(); then?.(); };
      const look = new MutationObserver(here);
      look.observe(fold, { attributeFilter: ['data-here'] }); here();
      return () => look.disconnect();
    }
    e.setAttribute('data-wait', '');
    const watch = new IntersectionObserver(([x]) => {
      if (x.intersectionRect.height < share * Math.min(x.boundingClientRect.height, window.innerHeight) && x.boundingClientRect.top > 0) return;
      watch.disconnect(); e.removeAttribute('data-wait'); then?.();
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] });
    watch.observe(e);
    return () => watch.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);
}
