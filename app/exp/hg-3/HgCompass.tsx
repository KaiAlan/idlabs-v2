import type { CSSProperties, ReactNode, Ref } from 'react';
import HgDeck from '../hg/HgDeck';
import { BLUR, DRIFT, Faces, Logos, RISE, easeIn, easeOut, piece, wave } from '../hg/HgIntro';
import Compass from './Compass';

/* The first fold of /exp/hg-3 (2026-12-29, the user's four frames): the compass on the left; beside it the sentence, a phrase at a time,
   its first line always level with the compass. The next two wait under it, blurred and pale. From one to the next as from the hero to the
   clients (the user): the words of the one go one after another, lifting and fading, the whole of it blurring; the next comes up out
   of its blur, a word at a time, and then its pictures open. The star of the compass turns a little with each, its letters stay.
   The scroll itself, one phrase to a scroll, is HgIntro's, and so is the change to the clients. */

const LAST = 3;                        // the phrases are 0 to 3
const HOLD = 0.45;                     // under the finger (phones): how long a phrase rests, against how long the change takes
const OUT = 0.5, IN = 0.16;            // shares of a change: the one gone by OUT, the next coming from IN
const SOFT = 0.3;                      // em, the blur of those waiting
const PALE = [0.42, 0.16, 0];          // how dark they are: the next, the one after it, the last (0.84 was too dark, the user)
const TURN = 3;                        // degrees the compass turns with each change (a quarter was too much, the user)
const GAP = 1.9;                       // em, from one phrase to the next

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const soft = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Put = (e: HTMLElement, name: string, value: string) => void;
// measured once, and again on a resize; paint(v, turn): v 0 to 1, the scroll through the four; turn, the change to the clients after them.
// It gives the phrase whose pictures are out
export function compassPaint(root: HTMLElement, stepped: boolean, put: Put) {
  root.toggleAttribute('data-live', true);
  const q = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  const phrases = q('.hg3-p'), slots = q('.hg-slot'), after = q('.hg3-after')[0], rose = q('.hg3-rose')[0], star = root.querySelector('.hg3-star')!, list = q('.hg3-list')[0];
  const pieces = phrases.map((e) => [...e.querySelectorAll<HTMLElement>('.hg3-w, .hg-slot')]);
  const high = phrases.map((e) => e.offsetHeight), look = getComputedStyle(list), em = parseFloat(look.fontSize);
  const room = slots[0].querySelector<HTMLElement>('.hg-room')!, gap = room.offsetWidth + room.offsetLeft * 1.1;
  // each phrase in the middle of the screen by itself, both ways, its pictures counted and the compass not (2026-12-29, the user); the compass goes
  // along with it. How far each is from where the list stands. Phones (--mid 0): all from the one edge
  const mid = Number(look.getPropertyValue('--mid')) || 0;
  const wide = phrases.map((e, n) => {
    if (!n) return e.offsetWidth;
    if (n === 1) return Math.max(e.offsetWidth, after.offsetLeft + after.offsetWidth + gap);
    const pic = slots[n - 1].querySelector<HTMLElement>('.hg-room')!;
    return Math.max(e.offsetWidth, slots[n - 1].offsetLeft + pic.offsetLeft + pic.offsetWidth);
  });
  const X = wide.map((w) => mid * ((root.clientWidth - w) / 2 - list.offsetLeft)), Y = high.map((h) => mid * ((root.clientHeight - h) / 2 - list.offsetTop));
  // where phrase n stands while phrase i is read
  const stand = (n: number, i: number) => {
    let y = Y[i];
    for (let k = i; k < n; k++) y += high[k] + GAP * em;
    return y;
  };
  // rests between the changes; stepped, it rests by itself
  const hold = stepped ? 0 : HOLD, total = LAST + hold * (LAST + 1);
  const stops = [0, 1, 2, 3].map((i) => (stepped ? i / LAST : (i * (1 + hold) + hold / 2) / total));
  stops[0] = 0; stops[LAST] = 1;
  const place = (v: number) => {
    const t = v * total;
    for (let i = 0; i < LAST; i++) { const from = hold + i * (1 + hold); if (t < from + 1) return i + clamp01(t - from); }
    return LAST;
  };
  const paint = (v: number, turn: number, still: boolean) => {
    const at = still ? Math.round(place(v)) : place(v), i = Math.min(LAST, Math.floor(at)), t = at - i;
    const go = clamp01(t / OUT), come = clamp01((t - IN) / (1 - IN)), up = soft(come);
    phrases.forEach((e, n) => {
      const seen = n >= i && n - i <= 3 && !(n === i && go >= 1) && !(n - i === 3 && !come);
      put(e, 'visibility', seen ? 'inherit' : 'hidden');
      put(e, 'z-index', n === Math.round(at) ? '2' : '1');
      if (!seen) { put(e, 'filter', 'none'); return; } // no blur left on what isn't there: Chrome stops drawing under it
      const ps = pieces[n];
      let x = mix(X[i], X[i + 1] ?? X[i], up), y = 0, blur = 0, size = 1, open = 1, aside = 1;
      if (n === i) { // the one being read, or going
        x = X[i]; y = stand(n, i) - DRIFT * t; blur = BLUR * easeIn(go); size = 1 - 0.03 * easeIn(go);
        wave(ps, 1, go);
      } else if (n === i + 1) { // coming up out of its blur
        y = mix(stand(n, i) - RISE, stand(n, i + 1), up); blur = SOFT * em * (1 - easeOut(come));
        ps.forEach((w, k) => {
          const a = easeOut(piece(come, k, ps.length));
          put(w, 'opacity', mix(PALE[0], 1, a).toFixed(3)); put(w, 'translate', `0 ${(RISE * (1 - a)).toFixed(1)}px`);
        });
        aside = soft((come - 0.3) / 0.4); open = soft((come - 0.55) / 0.45);
      } else { // waiting
        y = mix(stand(n, i), stand(n, i + 1), up); blur = SOFT * em; aside = open = 0;
        const dark = mix(PALE[n - i - 1], PALE[n - i - 2], up).toFixed(3);
        ps.forEach((w) => { put(w, 'opacity', dark); put(w, 'translate', ''); });
      }
      put(e, 'filter', blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none');
      put(e, 'transform', `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${size.toFixed(4)})`);
      if (n) put(slots[n - 1], '--o', open.toFixed(3));
      if (n === 1) put(after, 'transform', aside ? `translate3d(${(gap * aside).toFixed(2)}px, 0, 0)` : 'none');
    });
    // with each change, the one to the clients too
    put(rose, 'transform', `translate3d(${mix(X[i], X[i + 1] ?? X[i], up).toFixed(2)}px, ${mix(Y[i], Y[i + 1] ?? Y[i], up).toFixed(2)}px, 0)`);
    star.setAttribute('transform', `rotate(${((i + soft(t) + soft(turn)) * TURN).toFixed(2)})`);
    if (!turn) { put(rose, 'opacity', ''); put(rose, 'translate', ''); }
    const near = Math.round(at);
    return Math.abs(at - near) < 0.35 ? near : 0;
  };
  return { stops, paint, parts: [rose, ...pieces[LAST]] };
}

const words = (text: string): ReactNode[] => text.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i} className="hg3-w">{w}</span>]);
// lines, gaps: how much stands over it before the scroll starts (hg3.css), so it is in its place from the first paint
const P = ({ i, lines, children }: { i: number; lines: [wide: number, phone: number]; children: ReactNode }) => (
  <span className="hg3-p" style={{ '--over': lines[0], '--over-m': lines[1], '--gaps': i, '--pale': i ? PALE[i - 1] : 1, filter: i ? `blur(${SOFT}em)` : undefined } as CSSProperties}>{children}{' '}</span>
);

type Props = { ref: Ref<HTMLDivElement>; step: number; open: boolean; setOpen: (v: boolean) => void };
// the line breaks are set: one line or two (the user: three short ones were too narrow, 24em too wide); b, wider only; m, phones only
export default function HgCompass({ ref, step, open, setOpen }: Props) {
  const b = <br className="hg3-b" />, m = <br className="hg3-m" />;
  return (
    <div className="hg3" ref={ref} data-open={open || undefined}>
      <span className="hg3-rose"><Compass /></span>
      <h1 className="hg3-list">
        <P i={0} lines={[0, 0]}>{words('As a Head of Growth')} {m}{words('at Identity Labs,')}</P>
        <P i={1} lines={[1, 2]}>{words('You will be forward-deployed')} {m}{words('in the fastest')} {b}{words('growing tech')} {m}{words('companies')}<Logos on={step === 1} /> <span className="hg3-after">{words('in the world,')}</span></P>
        <P i={2} lines={[3, 5]}>{words('working directly with')} {m}{words('founders,')}<Faces on={step === 2} /></P>
        <P i={3} lines={[4, 7]}>{words('to orchestrate company-')}{m}{words('defining launches')} {b}{words('that drive')} {m}{words('10M+ views and $5M+')} {m}{words('in sales.')}<HgDeck on={step === 3} open={open} setOpen={setOpen} /></P>
      </h1>
    </div>
  );
}
