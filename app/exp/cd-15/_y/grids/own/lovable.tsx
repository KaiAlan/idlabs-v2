import type { CSSProperties } from 'react';
import { at, clock, cuts, kept, own, Sheet, type Own } from './kit';

const L = 'lovable', ASK = 'Build me a document signing app like DocuSign';
const cut = cuts(L, 7, 30), k4 = kept(L);
const rows = [cut[0], k4[0], cut[1], cut[2], k4[1], cut[3], cut[4], k4[2], cut[5], cut[6], k4[3]].map((t) => ({ t, keep: k4.includes(t) }));
// the film's own frames, by second
const FILM: [number, string][] = [[7.4, 'Introducing Agent'], [16.8, 'The $15B company'], [24, 'One prompt'], [33.6, 'It plans the build'], [56, 'The app, working'], [98, '$100 in credits']];

export const LOVABLE_OWN: Own = {
  day1: <Sheet k={0} name="ow-photo" label="The film’s offer: a Lovable card, “You’ve got $100 in credits!”"><img src={`${own(L)}card.webp`} alt="" /></Sheet>,
  // (the film's own chart, 1:28; the bars as long as they are there)
  call: (
    <Sheet k={1} name="lo-chart" label="The film’s chart: the new Lovable makes far fewer common errors than the old one, and is far more capable">
      {([['Common errors', 95, 17], ['Capability', 38, 100]] as const).map(([what, old, now], i) => (
        <div key={what}><h3>{what}</h3>{([['Old Lovable', old], ['New Lovable', now]] as const).map(([who, w], j) => <p key={who}><span>{who}</span><i data-new={j === 1 || undefined} style={{ width: `${w}%`, '--d': 0.2 + i * 0.7 + j * 0.3 } as CSSProperties} /></p>)}</div>
      ))}
    </Sheet>
  ),
  aha: (
    <Sheet k={3} name="lo-ask" label={`The aha: one sentence typed into Lovable, “${ASK}”`}>
      <div className="lo-box"><p><span>{ASK}</span></p><div><i>+</i><em>Agent</em><b><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" /></svg></b></div></div>
    </Sheet>
  ),
  line: (
    <Sheet k={7} name="lo-line" label={`The film on a timeline: ${FILM.map((f) => `${clock(f[0])} ${f[1]}`).join(', ')}`}>
      <header>Lovable Agent<span>1:48</span></header>
      <ol>{FILM.map(([t, what], i) => <li key={t} {...at(0.15 + i * 0.18)}><span>{clock(t)}</span><img src={`${own(L)}f${Math.floor(t)}.webp`} alt="" loading="lazy" /><p>{what}</p></li>)}</ol>
    </Sheet>
  ),
  mac: (
    <Sheet k={6} name="lo-post" label="The inspiration: Michael Luo’s post about a cease and desist from DocuSign">
      <header><img src={`${own(L)}face.webp`} alt="" /><p>Michael Luo<small>@AzianMike</small></p></header>
      <p>I got a cease and desist from DocuSign for my free SaaS.</p>
      <p>Me being naive, I thought “how hard could it actually be to build a DocuSign alternative?”</p>
      <p>Turns out not that hard.</p>
    </Sheet>
  ),
  jam: (
    <Sheet k={5} name="lo-log" label={`A history of launch ideas as prompts, all rejected but four: ${k4.join(', ')}`}>
      <header>Launch ideas<span>400+ tried, 4 kept</span></header>
      <ul>{rows.map(({ t, keep }, i) => <li key={t} data-keep={keep || undefined} {...at(0.1 + i * 0.08)}><i />{t}<span>{keep ? 'Kept' : 'Rejected'}</span></li>)}</ul>
    </Sheet>
  ),
  board: (
    <Sheet k={8} name="lo-flow" label="Four pencil storyboard pages joined as the agent’s build: the prompt, the window, the tree, the app">
      {([['07', 'Prompt'], ['09', 'Plan'], ['11', 'Build'], ['14', 'Live app']] as const).map(([n, t], i) => <figure key={n} {...at(0.2 + i * 0.35)}><figcaption><i />{t}</figcaption><img src={`${own(L)}z${n}.webp`} alt="" loading="lazy" /></figure>)}
    </Sheet>
  ),
};
