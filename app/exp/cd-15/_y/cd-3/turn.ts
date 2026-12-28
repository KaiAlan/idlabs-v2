/* whether a scene may play now. On /exp/cd-14 always; in /exp/cd-14-launch-grids' tiles, where the scenes take turns
   (grids/turns.ts), only on its tile's turn. `on` hears of a change; returns how to stop hearing */
export const tileOf = (el: Element) => el.closest<HTMLElement>('.lg-tile[data-turn]');
/* (/exp/cd-15) the first board's scenes are held as they stand (data-hold, Cd10Stack) while it slides away: eight of them playing
   took half of every frame */
const heldBy = (el: Element) => el.closest<HTMLElement>('.cd15-board');
export const myTurn = (el: Element) => { const t = tileOf(el); return t ? 'play' in t.dataset : !heldBy(el)?.hasAttribute('data-hold'); };
export const onTurn = (el: Element, on: () => void) => { const t = tileOf(el) ?? heldBy(el); t?.addEventListener('turn', on); return () => t?.removeEventListener('turn', on); };

/* (/exp/cd-15) where the page's scroll is in the launches' row (px, told by Cd10Stack): while it is there, the rest of the page, all of
   it far off the screen, does nothing with the scroll (each had measured the page again every frame) */
export const rowSpan = { a: Infinity, b: -Infinity };
export const inRowNow = () => { const y = (window as unknown as { __lenis?: { animatedScroll: number } }).__lenis?.animatedScroll ?? window.scrollY; return y > rowSpan.a && y < rowSpan.b; };
