'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Words } from './HgMore';
import { useArrive } from './useArrive';

/* The client's sixth fold (2026-12-29): who it is for, and beside it the messages from their Notion page, looking as they do there (the
   user, after a timed log), played out one at a time once they are on the screen; the X-ray is scanned as it comes in. Theirs was with
   OpenAI's account, about a Creative Director; here it is with Identity Labs, about this role: nobody else's name on words they never
   said. The X-ray is theirs. The words on the left are the client's, exactly. */

type Said = { mine?: boolean; text?: string; pic?: boolean; at: string; wait: number; typed?: number }; // ms after the one before; typed: of those, with the three dots
const CHAT: Said[] = [
  { mine: true, text: 'Saw you’re hiring a Head of Growth.', at: '23:44', wait: 700 },
  { text: 'Do you have any relevant qualifications?', at: '23:44', wait: 1700, typed: 1100 },
  { mine: true, pic: true, at: '23:44', wait: 1300 },
  { text: 'wtf is that?', at: '23:45', wait: 4300, typed: 1000 }, // once the film is scanned
  { mine: true, text: 'The dog in me.', at: '23:45', wait: 1400 },
];
const nth = (i: number) => ({ '--i': i }) as CSSProperties;

const Face = () => <span className="hgn-face" aria-hidden="true">I<em>L</em></span>;

export default function HgNotFor() {
  const section = useRef<HTMLElement>(null), chat = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);          // false: all of it there, as without JavaScript
  const [said, setSaid] = useState(CHAT.length);    // how many messages are out
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setSaid(0); setLive(true);
  }, []);
  const [playing, setPlaying] = useState(false);
  useArrive(section, 0.3);
  useArrive(chat, 0.55, useCallback(() => setPlaying(true), []));

  useEffect(() => {
    if (!playing || !live || said >= CHAT.length) return;
    const { wait, typed } = CHAT[said];
    const dots = typed ? window.setTimeout(() => setTyping(true), wait - typed) : 0;
    const out = window.setTimeout(() => { setTyping(false); setSaid(said + 1); }, wait);
    return () => { window.clearTimeout(dots); window.clearTimeout(out); };
  }, [playing, live, said]);

  return (
    <section className="hgn" ref={section} aria-labelledby="hgn-head">
      <div className="hgn-words">
        <h2 id="hgn-head" data-rise=""><Words>This role isn’t for everyone,</Words> <span><Words>it may require late nights, managing a team across multiple timezones, flights to SF on a few days’ notice.</Words></span></h2>
        <p data-rise="" data-bit="" style={nth(1)}>We’re looking for people who can independently grow any business to $1M in under a year.</p>
        <p data-rise="" data-bit="" style={nth(2)}>The kind of people who.. dare I say it.. have the dog in them</p>
      </div>
      <div className="hgn-chat" data-bit="" ref={chat}>
        <div className="hgn-with">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7" /></svg>
          <Face />
          <p>Identity Labs<span>@IdentityLabsInc</span></p>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2" /><path d="M15.5 10.5l6-3.5v10l-6-3.5" /></svg>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.2v.4" /></svg>
        </div>
        <ol>
          {CHAT.map((m, i) => (
            <li key={i} data-mine={m.mine || undefined} data-out={i < said || undefined} data-typing={(typing && i === said) || undefined}>
              {!m.mine && <Face />}
              <div className="hgn-said">
                {m.pic
                  ? <div className="hgn-film"><img src="/assets/hg/xray.webp" alt="An X-ray of a chest, with a dog inside it" width={618} height={459} loading="lazy" decoding="async" draggable={false} /><i aria-hidden="true" /></div>
                  : <p>{m.text}</p>}
                <time>{m.at}{m.mine && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" /></svg>}</time>
                {m.typed && <span className="hgn-dots" aria-hidden="true"><i /><i /><i /></span>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
