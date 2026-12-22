import type { CSSProperties } from 'react';
import './cd14-deco.css';

/* /exp/cd-14 (2026-12-22, the client: elements in the black background that look cool, as the Departure Mono site's
   drawing round its specimen; the user: options first) technical-drawing details round the 2 months' board, inside
   its frame (.cd10-frame), so they ride with it. Three looks, the tabs' "Details" (?deco=):
   schematic: a rail down the left, a tap into each row, a boxed unit; a bus under the board, a drop from each column
   measure: dimension lines, the days over it and the phases down its side, the weeks by each row
   registry: crosshair marks at each side's middle, a sheet's notes at its corners, a ruler under it
   Placed by the frame's pad and gaps as shares of it (--dpx, --dpy, --dgx, --dgy: Cd10Stack's measure). Wide screens only. */

const row = (k: number) => ({ '--k': k }) as CSSProperties;
const col = (c: number) => ({ '--c': c }) as CSSProperties;
const WEEKS = ['Wk 01–03', 'Wk 04–06', 'Wk 07–08'];

export default function Cd14Deco({ look }: { look: 'schematic' | 'measure' | 'registry' }) {
  if (look === 'schematic') return (
    <b className="cd14-d cd14-d-sch">
      <b className="d-rail" />
      {[0, 1, 2].map((k) => <b key={k} className="d-tap" style={row(k)}><b /></b>)}
      <b className="d-unit"><small>Creative unit</small></b>
      <b className="d-link" />
      <small className="d-arrow" style={{ top: '33.3%' }}>↕</small>
      <small className="d-arrow" style={{ top: '66.7%' }}>↕</small>
      <small className="d-in">In · 2am</small>
      {[0, 1, 2, 3].map((c) => <b key={c} className="d-drop" style={col(c)}><small>↓</small></b>)}
      <b className="d-bus" />
      <small className="d-out">Out → Launch</small>
    </b>
  );
  if (look === 'measure') return (
    <b className="cd14-d cd14-d-mes">
      <b className="d-dimh"><small>60 days</small></b>
      <b className="d-dimv"><small>3 phases</small></b>
      {[0, 1, 2, 3].map((c) => <small key={c} className="d-colno" style={col(c)}>{String(c + 1).padStart(2, '0')}</small>)}
      {WEEKS.map((w, k) => <b key={k} className="d-lead" style={row(k)}><small>{w}</small></b>)}
      <small className="d-foot d-foot-l">Scale 1:1</small>
      <small className="d-foot d-foot-r">12 frames · 1 launch</small>
    </b>
  );
  return (
    <b className="cd14-d cd14-d-reg">
      {(['t', 'r', 'b', 'l'] as const).map((s) => <b key={s} className={`d-cross d-cross-${s}`} />)}
      <small className="d-meta d-tl">Sheet 01 / 02</small>
      <small className="d-meta d-tr">IDL — CD — 2026</small>
      <small className="d-meta d-bl">Months 01 — 02</small>
      <small className="d-meta d-br">12 / 12</small>
      <b className="d-ruler"><small>0</small><small>60d</small></b>
      <small className="d-star">✳</small>
    </b>
  );
}
