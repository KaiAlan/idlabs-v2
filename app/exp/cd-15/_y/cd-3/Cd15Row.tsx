import type { YearPoint } from './Cd10Stack';
import LaunchBoard, { BENTOS } from '../grids/LaunchBoard';
import './cd15-row.css';

/* /exp/cd-15 (2026-12-26, the user): the two years as six of our launches, each one's Bento (/exp/cd-14-launch-bento), in a row
   that the scroll carries past sideways after the Wispr Flow board, in place of the line up the curve. The two years' words
   (the client's, as they were on the curve) over it one at a time, the months along the foot. Placed and moved by Cd10Stack */
export default function Cd15Row({ points }: { points: YearPoint[] }) {
  return (
    <>
      <div className="cd15-says">
        {points.map((p) => (
          <p key={p.text} className="cd15-say"><span>{p.text}</span>
            {p.faces && <span className="cd12-faces" aria-hidden="true">{p.faces.map((src) => <img key={src} src={src} alt="" loading="lazy" draggable={false} />)}</span>}
            {p.logos && <span className="cd12-logos">{p.logos.map(([src, name]) => <img key={src} src={src} alt={name} loading="lazy" draggable={false} />)}</span>}
          </p>
        ))}
      </div>
      <ol className="lg cd15-row" aria-label="Six of our launches, across the two years">{BENTOS.map((c) => <LaunchBoard key={c.slug} c={c} />)}</ol>
      <div className="cd15-rule" aria-hidden="true"><i /><span>02 Months</span><span>24 Months</span></div>
    </>
  );
}
