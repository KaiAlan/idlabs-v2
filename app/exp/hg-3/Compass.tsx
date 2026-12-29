/* The compass of /exp/hg-3, drawn in code after the user's picture (2026-12-29): the star, its two broken rings,
   the four letters, a short line between each two. .hg3-star turns (HgCompass), the letters stay where they are. Shown small, so its lines and letters are heavier than the picture's. Its middle is 0 0, so it turns about it. */

const at = (deg: number, d: number) => { const a = (deg * Math.PI) / 180; return `${(d * Math.sin(a)).toFixed(1)} ${(-d * Math.cos(a)).toFixed(1)}`; };
// a ray of the star: one side dark, one light with a dark sliver along it
const Ray = ({ deg, long, wide }: { deg: number; long: number; wide: number }) => (
  <g transform={`rotate(${deg})`}>
    <path d={`M0 ${-long}L${wide} ${-wide}L0 0L${-wide} ${-wide}Z`} fill="#fff" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
    <path d={`M0 ${-long}L${wide} ${-wide}L0 0Z`} fill="currentColor" />
    <path d={`M-2 ${-long * 0.8}L${-wide * 0.62} ${-wide * 1.25}L${-wide * 0.3} ${-wide * 1.1}Z`} fill="currentColor" />
  </g>
);
// the short lines between the letters
const Line = ({ deg }: { deg: number }) => <path d={`M${at(deg, 194)}L${at(deg, 252)}`} strokeWidth="6" />;

export default function Compass() {
  return (
    <svg viewBox="-300 -300 600 600" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeLinecap="round">
      <g className="hg3-star">
      <circle r="163" strokeWidth="8" strokeDasharray="96 9 42 7 128 12 64 8 150 10 30 9 88 11 120 8 60 9 92 14" />
      <circle r="120" strokeWidth="5" strokeDasharray="44 10 18 9 62 12 30 8 14 10 80 11 26 9 48 10 20 9 70 14 34 10 22 9 58 27" />
      <Line deg={45} /><Line deg={135} /><Line deg={225} /><Line deg={315} />
      <g stroke="none">
        {[45, 135, 225, 315].map((d) => <Ray key={d} deg={d} long={158} wide={19} />)}
        {[90, 180, 270, 0].map((d) => <Ray key={d} deg={d} long={196} wide={25} />)}
      </g>
      <circle r="27" fill="#fff" strokeWidth="3.6" strokeDasharray="34 5 22 4 48 6 30 21" />
      <circle r="11" fill="currentColor" stroke="none" />
      </g>
      <g fill="currentColor" stroke="none" className="hg3-letters">
        <text y="-218">N</text><text x="248" y="28">E</text><text y="274">S</text><text x="-252" y="28">W</text>
      </g>
    </svg>
  );
}
