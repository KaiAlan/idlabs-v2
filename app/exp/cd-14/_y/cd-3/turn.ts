/* whether a scene may play now. On /exp/cd-14 always; in /exp/cd-14-launch-grids' tiles, where the scenes take turns
   (grids/turns.ts), only on its tile's turn. `on` hears of a change; returns how to stop hearing */
export const tileOf = (el: Element) => el.closest<HTMLElement>('.lg-tile[data-turn]');
export const myTurn = (el: Element) => { const t = tileOf(el); return !t || 'play' in t.dataset; };
export const onTurn = (el: Element, on: () => void) => { const t = tileOf(el); t?.addEventListener('turn', on); return () => t?.removeEventListener('turn', on); };
