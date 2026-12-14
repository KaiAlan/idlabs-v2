'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import OptionTabs, { useOption } from '../../../../../components/flow/OptionTabs';
import Cd10Stack, { type Card } from './Cd10Stack';

/* /exp/cd-10 (2026-12-14, the user): from the deck's last card to the two years, in variations, by the tabs
   while it is on screen (?end=…):
   - ring: the deck dealt into a ring round "the first 2 months…", then "In 2 years…" over its graph (Cd9Timeline);
   - boards: dealt into a framed board under its line; the board gets small and is one of six, the other
     five sliding out from behind it, under "In 2 years…" (Cd10Stack; the graph gone, its words being here);
   - growth: as the boards, seven of them going up a curve over the two years, on its axes;
   - reel: the boards at their full size down one column, joined by a line, rushing by under the words.
   Another: an entry here, its layout in Cd10Stack. */
export type End = 'ring' | 'boards' | 'growth' | 'reel';
const ENDS: [End, string][] = [['ring', 'Ring'], ['boards', 'Boards'], ['growth', 'Growth'], ['reel', 'Reel']];

// from the first card dealt until what follows has gone by
const here = (r: DOMRect, vh: number) => !!document.querySelector('.cd10[data-dealt]') && r.bottom > -vh * 0.6;

export default function Cd10End({ timeline, ...stack }: { label: string; cards: Card[]; before: ReactNode[]; launch: ReactNode; words: ReactNode; years: ReactNode; timeline: ReactNode }) {
  const [end, pick] = useOption<End>('end', ENDS, 'ring');
  const [body, setBody] = useState<HTMLElement | null>(null);
  useEffect(() => setBody(document.body), []);
  return (
    <>
      <Cd10Stack {...stack} end={end} />
      {end === 'ring' && timeline}
      {/* (on the body: over the set's glass, out of its bulge) */}
      {body && createPortal(
        <OptionTabs dark selector=".cd10" when={here} label="Ending options" groups={[{ label: 'Ending', options: ENDS, value: end, onChange: (v) => {
          pick(v as End);
          // to where it starts, to be seen from there
          window.dispatchEvent(new Event('cd10-replay'));
        } }]} />, body)}
    </>
  );
}
