'use client';

import { useEffect } from 'react';

/* The folder (2026-12-29, the user): every fold a sheet of paper, coming up from the bottom at a slight angle, its top right corner first,
   and laid on the one before. The browser does the holding (position: sticky); here is only the angle, taken from how far up the sheet
   has come, so it goes back the same way. A sheet taller than the screen is read to its foot before the next one comes (--top).
   Under each lie up to three blank sheets, fanned out at the top right: the ones before it. Those themselves are put out once they are
   covered, so no more than two sheets are ever painted.
   Also: each figure draws itself once, as its sheet lands ([data-wait]). */

const TILT = 2.8;                  // degrees, as it comes in
const FAN = [0.4, 0.75, 1.05];     // the sheets under it; more on a phone, where a degree is a few px
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function Stack() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.at'), calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!root || calm.matches) return; // one sheet after another, straight
    const sheets = [...root.querySelectorAll<HTMLElement>('.at-sheet')].map((el) => ({
      el, paper: el.querySelector<HTMLElement>('.at-paper')!, under: [...el.querySelectorAll<HTMLElement>('.at-under')], figs: [...el.querySelectorAll<HTMLElement>('[data-fig]')], p: -1, out: 0,
    }));
    let H = 0, rest = 0, wide = true, raf = 0;
    root.dataset.stack = '';
    sheets.forEach((s) => s.figs.forEach((f) => f.setAttribute('data-wait', '')));

    const layout = () => {
      H = window.innerHeight; wide = window.innerWidth >= 900;
      rest = parseFloat(getComputedStyle(root).getPropertyValue('--rest-px')) || (wide ? 86 : 74);
      const foot = wide ? 22 : 12;
      for (const s of sheets) { s.el.style.setProperty('--top', `${Math.min(rest, H - foot - s.el.offsetHeight)}px`); s.p = -1; }
      paint();
    };
    const paint = () => {
      raf = 0;
      const tops = sheets.map((s) => s.el.getBoundingClientRect().top); // all the reading first
      sheets.forEach((s, i) => {
        const p = i ? clamp01((H - tops[i]) / (H - rest)) : 1, next = i + 1 < sheets.length ? clamp01((H - tops[i + 1]) / (H - rest)) : 0;
        if (p !== s.p) {
          s.p = p;
          const left = (1 - p) ** 1.15;
          s.paper.style.transform = left ? `rotate(${(-TILT * left).toFixed(3)}deg)` : '';
          s.paper.style.willChange = p > 0 && p < 1 ? 'transform' : '';
          s.under.forEach((u, k) => { u.style.transform = `rotate(${(-FAN[s.under.length - 1 - k] * (wide ? 1 : 2.2) * p).toFixed(3)}deg)`; u.style.opacity = p > 0.7 ? '1' : '0'; });
          if (p > 0.62) s.figs.forEach((f) => { if (f.getBoundingClientRect().top < H * 0.94) f.removeAttribute('data-wait'); });
        } else if (p === 1 && next < 1 && s.figs.some((f) => f.hasAttribute('data-wait'))) {
          s.figs.forEach((f) => { if (f.getBoundingClientRect().top < H * 0.9) f.removeAttribute('data-wait'); }); // further down a long sheet
        }
        const out = clamp01((next - 0.84) / 0.13); // what still shows of it, over the next one's edge, goes as that lands
        if (out !== s.out) { s.out = out; s.el.style.opacity = out ? String(1 - out) : ''; }
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    // Join us: to where its sheet has just landed. (A link's own jump would stop where the sheet starts to come)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const to = a && sheets.find((s) => s.el.id === a.hash.slice(1));
      if (!to || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); e.stopPropagation();
      const stack = root.querySelector<HTMLElement>('.at-stack')!;
      let y = root.offsetTop + stack.offsetTop + parseFloat(getComputedStyle(stack).paddingTop); // the sheets' places in the page, not where they are held
      for (const s of sheets) { if (s === to) break; y += s.el.offsetHeight + parseFloat(getComputedStyle(s.el).marginBottom); }
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(Math.max(0, y - rest), { duration: 1.4 }); else window.scrollTo(0, Math.max(0, y - rest));
    };
    layout();
    const sizes = new ResizeObserver(layout);
    sheets.forEach((s) => sizes.observe(s.el));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', layout);
    root.addEventListener('click', onClick, true);
    return () => {
      cancelAnimationFrame(raf); sizes.disconnect(); delete root.dataset.stack;
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', layout); root.removeEventListener('click', onClick, true);
      sheets.forEach((s) => { s.el.style.opacity = s.paper.style.transform = ''; s.figs.forEach((f) => f.removeAttribute('data-wait')); });
    };
  }, []);
  return null;
}
