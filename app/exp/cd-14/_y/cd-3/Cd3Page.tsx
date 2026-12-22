import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { CLIENTS, CLIPS, CLIPS_BTS, d0 } from '../cd/CdPage';
import CdClients from '../cd/CdClients';
import CdReveal from '../cd/CdReveal';
import Cd3Scene from './Cd3Scene';
import Cd3Grid from './Cd3Grid';
import Cd3Props from './Cd3Props';
import Cd3Scroll from './Cd3Scroll';
import Cd3Stage from './Cd3Stage';
import Cd3Wrap from './Cd3Wrap';
import Cd3Clapper from './Cd3Clapper';
import Cd3Intro from './Cd3Intro';
import { INTROS } from './intro';
import Cd3Names from './Cd3Names';
import Cd3Gallery from './Cd3Gallery';
import Cd3Beats from './Cd3Beats';
import Cd9Strip from './Cd9Strip';
import Cd9Meet from './Cd9Meet';
import Cd10Stack, { EditCut, OnSet, Room, Table, Wall, type YearPoint } from './Cd10Stack';
import { Aside, Mark, Ring } from './Cd10Notes';
import Cd9Rejects from './Cd9Rejects';
import Cd12Ideas from './Cd12Ideas';
import Cd14Jam from './Cd14Jam';
import Cd12Ads from './Cd12Ads';
import Cd12Calm from './Cd12Calm';
import Cd12Credits from './Cd12Credits';
import Cd12Pull from './Cd12Pull';
import Cd12EndDark from './Cd12EndDark';
import Cd9Mac from './Cd9Mac';
import Cd9Board from './Cd9Board';
import Cd9Aha, { ahaGlitch } from './Cd9Aha';
import Cd9Timeline from './Cd9Timeline';
import Cd9Voices from './Cd9Voices';
import Cd9Join from './Cd9Join';
import Cd12Open from './Cd12Open';
import Cd11Rest from './Cd11Rest';
import { CLAIM_PICS } from './Cd3Icons';
import '../cd/cd.css';
import './cd3.css';
import './cd11-watch.css'; // (/exp/cd-11's lines after its film, .cd11-say, and Cd11Rest's [data-rest]; Cd11Watch itself unused here)

/* /exp/cd-3 (2026-11-27): the Creative Director page, editorial (the cd-33 to cd-35 frames). Big type on
   a 12-column grid: Season Mix at display size, two tones (grey for the set-up, ink for the point), IBM
   Plex Mono caps for the small labels. The wordmark stays fixed at the top centre.
   Motion, after how the big labs' pages move (measured 2026-11-27; cd3.css): words rise out of their line
   at load and as each block arrives; the ink words fill in from grey with the scroll, one after another
   (as Linear's and Apple's pages read); the clients rise a name at a time; the gallery comes in as
   /exp/cd's (shopify.design's); the film opens from an inset as it rises. Lenis smooth scroll (the root
   layout). Press G for the grid. */

const SHOWN = ['SpaceX', 'OpenAI', 'Andreessen Horowitz', 'Sequoia', 'Lightspeed', 'Cursor', 'Kleiner Perkins', 'Deel', 'Lovable', 'Airwallex', 'Gamma', 'Pocket FM', 'Wispr Flow', 'Matic']
  .map((n) => CLIENTS.find((c) => c.name === n)!);
/* /exp/cd-6's order (the names from the left, two thirds wide): the long names first, so the lines come
   out near even (2026-12-03, the user found the ragged lines poor) */
const SHOWN_LEFT = ['Andreessen Horowitz', 'SpaceX', 'OpenAI', 'Kleiner Perkins', 'Sequoia', 'Lightspeed', 'Airwallex', 'Pocket FM', 'Wispr Flow', 'Deel', 'Lovable', 'Gamma', 'Cursor', 'Matic']
  .map((n) => CLIENTS.find((c) => c.name === n)!);

/* Words for the text animations (cd.css [data-reveal]: each word in a clip box, the inside rising),
   numbered on from `from` so a block's words follow one another. tone="ink" words fill from grey to ink
   with the block's scroll progress (--p, Cd3Scroll), word k of n at its turn (cd3.css .cd3-ink). */
// breakAt: a line break (.cd3-br) before that word; pics: a little picture before a word, by the word
// as written (Cd3Icons), in its box so it rises in with it
function T({ text, from = 0, tone, breakAt, pics }: { text: string; from?: number; tone?: 'ink'; breakAt?: number; pics?: Record<string, ReactNode> }) {
  const words = text.split(' ');
  const body = words.map((w, k) => (
    <Fragment key={k}>
      {k === breakAt && <br className="cd3-br" />}
      <span className="cd-w">
        <span className="cd-wi" style={{ '--i': from + k, '--k': k } as CSSProperties}>{pics?.[w]}{w}</span>
      </span>
      {k < words.length - 1 ? ' ' : null}
    </Fragment>
  ));
  return tone ? <span className="cd3-ink" style={{ '--n': words.length } as CSSProperties}>{body}</span> : <>{body}</>;
}

/* The process's beats (section 4). Step: an opening line, ink as it arrives and grey again as the scene
   under it rises.
   (The stills, placeholders for the images the doc asks for, are in the sideways stretch: HMedia.) */
// ink: only these words fill in, the rest of the line staying grey (the 'aha' moments, /exp/cd-9); small:
// the line a size down (cd3.css .cd9-step-s); aha: the ink words a button opening the 'aha' x-ray (Cd9Aha)
function Step({ text, ink, small, aha }: { text: string; ink?: string; small?: boolean; aha?: boolean }) {
  const n = text.split(' ').length;
  return (
    <p className={`cd3-lead cd3-span cd3-step${small ? ' cd9-step-s' : ''}`} data-reveal="" style={d0(0, 22)} data-p="0.95 0.7" data-r="0.55 0.3">
      <span><span className="cd3-in"><span className="cd3-line">{ink ? <><T text={text} />{' '}{aha
        ? <button type="button" className="cd9-aha-link" onClick={() => ahaGlitch(true)}><T text={ink} from={n} tone="ink" /></button>
        : <T text={ink} from={n} tone="ink" />}</> : <T text={text} tone="ink" />}</span></span></span>
    </p>
  );
}
/* the sideways stretch's pieces (/exp/cd-9, Cd9Strip): a beat as a short text block, its line in the
   lead's face at a smaller size and its story under it; a still as a group of placeholder pictures, its
   shape by kind (cd3.css .cd9-h-*) */
function HText({ text, ink, story }: { text: string; ink?: string; story?: string }) {
  const n = text.split(' ').length;
  return (
    <div className="cd9-h-item cd9-h-text">
      <p className="cd9-h-line">{ink ? <><T text={text} />{' '}<T text={ink} from={n} tone="ink" /></> : <T text={text} tone="ink" />}</p>
      {story && <p className="cd9-h-story">{story}</p>}
    </div>
  );
}
function HMedia({ kind, note }: { kind: 'grid' | 'wide' | 'pair' | 'board'; note: string }) {
  const tiles = { grid: 9, wide: 1, pair: 2, board: 6 }[kind];
  return (
    <figure className={`cd9-h-item cd9-h-media cd9-h-${kind}`} aria-label={note}>
      {Array.from({ length: tiles }, (_, k) => <div key={k} className="cd9-h-tile cd3-ph">{k === 0 && <p className="cd3-ph-name">{note} · to come</p>}</div>)}
    </figure>
  );
}

// a scene in the strip, held at the middle while the scroll plays it (Cd9Strip); a placeholder until the
// team's film lands
function HFilm({ name, label }: { name: string; label: string }) {
  return (
    <div className="cd9-h-item cd9-h-film cd3-ph" role="img" aria-label={label}>
      <p className="cd3-ph-name">{name} · video to come · scrubbed by the scroll</p>
      <p className="cd3-ph-note">{label}</p>
      <p className="cd3-ph-time"><span>000%</span></p>
    </div>
  );
}

// a section's line over its card (/exp/cd-10, Cd10Stack), its words rising in
// (2026-12-13, the user's references): the words between asterisks in the serif, underlined by hand; note: a
// scribble at one end of it, with an arrow (Cd10Notes); n: the card's number, for the stroke and the side
// (/exp/cd-14, 2026-12-21, the user) *words*: underlined; {words}: circled
function Line({ text, note, n }: { text: string; note?: string; n: number }) {
  const parts = text.split(/(\*[^*]+\*|\{[^}]+\})/).map((t) => t.trim());
  let from = 0, rings = 0;
  return (
    <p className="cd10-line" data-reveal="" style={d0(0, 14)}>
      {note && <Aside side={n % 2 ? 'r' : 'l'}>{note}</Aside>}
      {parts.map((t, k) => {
        if (!t) return null;
        const at = from, under = t.startsWith('*'), ring = t.startsWith('{'), w = under || ring ? t.slice(1, -1).trim() : t;
        from += w.split(' ').length;
        // (2026-12-21) no space before a mark's following punctuation ("…*400% worse*.")
        return <Fragment key={k}>{at > 0 && !/^[.,;:!?…]/.test(t) && ' '}{under ? <Mark n={n}><T text={w} from={at} /></Mark> : ring ? <Ring n={n + rings++}><T text={w} from={at} /></Ring> : <T text={t} from={at} />}</Fragment>;
      })}
    </p>
  );
}

// before paint: hide what will animate in (not for reduced motion); /exp/cd's primary version, for the
// hover and clip-speed rules keyed to it
export const BEFORE_PAINT = "var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('cd-js');d.dataset.cdClients='title';d.dataset.cdLines='off';var i=new URLSearchParams(location.search).get('intro');if(" + JSON.stringify(INTROS.map(([id]) => id)) + ".includes(i))d.dataset.cd3Intro=i";

const STORY = 'Say you’re at 2am workshopping the Wispr Flow launch. Someone on your team drops a MrBeast thumbnail in Slack: “Beat This Race, Win This Lamborghini!” You see it’s got 72M views. You connect it to the Jubilee-style lineup idea you had earlier, and that becomes the launch: find six people who think they can beat Wispr Flow, and challenge them to beat it and take home a brand new Porsche 911.';

/* (2026-12-18, the user: show it happen on the screen, the words on the screen too, so it's easy to follow; then: as
   handwritten notes with arrows to what each is about, not subtitles) STORY, as the Notion has it, cut into the
   laptop's beats (Cd9Mac `lines`: from, to, in the animation's own seconds; where each note stands: Cd9Mac NOTES):
   the hour; the Slack message; the video's views; joined to the lineup idea; the two become the launch */
const STORY_LINES: [number, number, string][] = [
  [0.2, 8.6, 'Say you’re at 2am workshopping the Wispr Flow launch.'],
  [8.8, 13.8, 'Someone on your team drops a MrBeast thumbnail in Slack: “Beat This Race, Win This Lamborghini!”'],
  [13.8, 17.8, 'You see it’s got 72M views.'], // (/exp/cd-13, 2026-12-19: gone before the video's window closes at 18.2, its arrow never left pointing at nothing; it was to 18.4)
  [22, 26.4, 'You connect it to the Jubilee-style lineup idea you had earlier,'],
  [27, 35.8, 'and that becomes the launch: find six people who think they can beat Wispr Flow, and challenge them to beat it and take home a brand new Porsche 911.'],
];
if (STORY_LINES.map(([, , t]) => t).join(' ') !== STORY) throw new Error('STORY_LINES must be STORY, word for word');

const NOTE = 'Our creative directors are forward-deployed inside these companies, working directly with founders';
const NOTE_INK = 'to forge the story of a product they’ve bet the entire company’s success on.';

// script={false}: for a page that mounts this on the client and runs BEFORE_PAINT itself (/exp/cd-5),
// as React never runs a script it renders there. noteApart: the clients' note as a block of its own,
// set as the claim is, its own screen on the stage after the clients' (/exp/cd-5, 2026-12-03); and
// cd-5's picks, no tabs: the clients centred, the plain gallery with the claim mid-screen; the
// process's lines centred, each on a screen of its own (cd3.css .cd3-c5)
// names: the clients' setting with noteApart (centred on /exp/cd-5; left on /exp/cd-6, which has cd-5's layout)
// pics: little pictures in the note and the claim (Cd3Icons; /exp/cd-5)
// office: Scene 1's frames, the team's first office walkthrough (/exp/cd-5 only, 2026-12-08; a test cut,
// its frames local-only in public/assets/cd5/local/office-seq until the final render lands)
// the words in the middle of the board
const MONTHS_LINE = <span data-reveal="" style={d0(0, 45)}><T text="This is what the first 2 months as a Creative Director at Identity Labs looks like." /></span>;
/* the launches on the two years' line (Cd9Timeline), in the order they went out (their posts' times); the views are
   the whole campaign's, the client's figures (components/flow/LaunchesCloud) */
const LAUNCHES = [
  { name: 'Lovable', what: 'Agent launch', views: '20M+', m: 20 },
  { name: 'Wispr Flow', what: 'Feature release', views: '14.9M', m: 14.9 },
  { name: 'PlayerZero', what: 'Product launch', views: '9.2M', m: 9.2 },
  { name: 'Fish Audio', what: 'Seed raise', views: '16.2M', m: 16.2 },
  { name: 'Matic', what: 'Launch', views: '134M', m: 134 },
  { name: 'Pocket FM', what: 'Product launch', views: '40.3M+', m: 40.3 },
  { name: 'Akai', what: 'Launch', views: '2.0M+', m: 2 },
];
/* (2026-12-18, the user: these four lines on the curve, one by one as you scroll, in place of the launches; the
   founders' pictures with the second, the products' logos with the third) the client's words as written. The faces:
   founders from our launch films (public/assets/cd12/founders, cut from public/assets/launches); the logos: the
   launches' own (public/assets/clients) */
const F = (n: string) => `/assets/cd12/founders/${n}.webp`, LG = (n: string) => `/assets/clients/${n}.svg`;
const YEAR_POINTS: YearPoint[] = [
  { text: 'In 2 years of working at identity labs', m: 1 },
  { text: 'you will be working directly with the most ambitious founders', m: 4, faces: ['lovable', 'wispr', 'gamma', 'lindy', 'cartesia', 'triplewhale'].map(F) },
  { text: 'Launching products that will shape this era', m: 16, logos: [[LG('lovable'), 'Lovable'], [LG('wispr'), 'Wispr Flow'], ['/assets/gamma.svg', 'Gamma'], [LG('matic'), 'Matic'], [LG('cartesia'), 'Cartesia'], [LG('pocketfm'), 'Pocket FM']] }, // (six: two even rows)
  { text: 'and driving billions of views and $2B+ in revenue', m: 64 },
];
const YEARS = 'In 2 years of working at identity labs you will be working with the founders and the creatives teams, launching products that will shape this era, driving billions of views and $2B+ in revenue.';
const SCENE1_LINE = 'Every launch begins with you and the founder going deep into the product';

// stack: the sideways strip as a deck of cards (/exp/cd-10)
export default function Cd3Page({ script = true, noteApart = false, names = 'center', pics = false, office, stack = false, endOnly = false, darkOnly = false }: { darkOnly?: boolean; script?: boolean; noteApart?: boolean; names?: 'left' | 'center'; pics?: boolean; stack?: boolean; endOnly?: boolean; office?: { dir: string; count: number; poster: string; glitch?: [number, number][] } }) {
  /* endOnly (/exp/cd-12-end, 2026-12-18, the user: to try the ending without scrolling all the way down): the page's
     dark end alone, the last of the videos and then the pull (Cd12Pull) */
  if (endOnly) return (
    <main className="cd cd3 cd3-c5">
      <Cd12EndDark />
      <Cd9Aha />
      <a className="wordmark cd-mark" href="/" aria-label="Identity Labs home"><span>Identity</span><span className="wm-space"> </span><em>Labs</em></a>
      <section className="cd3-grid cd3-process" aria-label="Our creative process">
        <Cd9Voices label="Alex, Jonathan and Mehul on our creative process" people={['Alex', 'Jonathan', 'Mehul']} />
      </section>
      <Cd12Pull href="/careers/creative-director" options />
    </main>
  );
  const cp = pics ? CLAIM_PICS : undefined;
  // the sideways strip's pieces (/exp/cd-9), the deck's too (/exp/cd-10, `stack`)
  const call = (
    <Cd9Meet
      label="A video call: the creative director explaining to the two co-founders why the demo link goes in the first tweet"
      people={[{ name: 'Ethan Cole', role: 'CD', initial: 'E', tone: '#b3541e', photo: '/assets/cd12/meet-cd.webp' }, { name: 'Marcus Reid', role: 'CEO', initial: 'M', tone: '#00796b', photo: '/assets/cd12/meet-ceo.webp' }, { name: 'Daniel Hartmann', role: 'CTO', initial: 'D', tone: '#5e35b1', photo: '/assets/cd12/meet-cto.webp' }]} /* (2026-12-18, the user: names on the tiles, no roles; any names: made up, stand-ins. Ruchir's and Vedika's tried on the founders' tiles, then reverted) */
      /* (/exp/cd-13, 2026-12-19, the user) no caption, and each name's role after it, with a comma; it was "By tweet two,
         they’re already watching someone else’s launch." */
    />
  );
  const laptop = <Cd9Mac lines={STORY_LINES} label="A MacBook at 2am, six launch ideas in Figma, five crossed out; a MrBeast video arrives on Slack, joins the sixth idea on the board, and the two become the Wispr Flow launch" />;
  const set = <HFilm name="Scene 3" label="A film set in a white studio: lights, a camera dolly, the crew; a white Porsche 911 in the middle, Tanay beside it, the six challengers in a line" />;
  // what came before them, on the board they end in
  const earlier = [
    // eslint-disable-next-line @next/next/no-img-element
    <img key="film" src={office ? `${office.dir}/000.webp` : '/assets/cd9/office-seq/000.webp'} alt="" width={1440} height={810} loading="lazy" draggable={false} />,
    <p key="aha" className="cd9-z-line">Then it’s back to the drawing board to find the product’s <span>‘aha’ moments™</span></p>,
// (the deck's board: the Wispr Flow shot plan in the whiteboard scene's place, 2026-12-17, the user: the moodboard looked random)
    // eslint-disable-next-line @next/next/no-img-element
    stack ? <img key="board" src="/assets/careers/cd/wispr-storyboard.webp" alt="" loading="lazy" draggable={false} /> : <div key="board" className="cd3-ph"><p className="cd3-ph-name">Scene 2 · video to come</p></div>,
  ];
  // the deck, from the ideas to the launch and the two years after it (also /exp/cd-14-dark-outlines, alone)
  const deck = (
        /* /exp/cd-10 (2026-12-12, the user): the same as a deck of cards, each section's line over its picture */
        <Cd10Stack outlines={darkOnly} label="From the idea to the launch" words={MONTHS_LINE} before={earlier} points={YEAR_POINTS}
          /* (/exp/cd-14, 2026-12-22, the user: the old endings back by tabs) the Ring ending's two years: cd-9's graph */
          timeline={<Cd9Timeline say={<p className="cd9-t-say" data-reveal="" style={d0(0, 22)}><T text={YEARS} /></p>} launches={LAUNCHES} />}
          yearsLine={<p data-reveal="" style={d0(0, 14)}><T text={YEARS} /></p> /* (the Boards and Reel endings' words over the two years, as cd-10's) */}
          /* /exp/cd-12 (2026-12-15, the user): cd-10's growth ending, the two years' line up its curve (Cd10Stack) */
          years={null /* (2026-12-18, the user) the words on the curve now (YEAR_POINTS), not over it */}
          // eslint-disable-next-line @next/next/no-img-element
          launch={<img src="/assets/launches/hd/wispr-flow-feature-release.webp" alt="" loading="lazy" draggable={false} />}
          cards={[
          /* (2026-12-18, the client: "stick to what I have written in the Notion, don't add or change anything") each
             card's words are its Notion bullet as written; no handwritten notes. (/exp/cd-13, 2026-12-19, the user: no
             longer split between the line over the card and the words beneath it: all of it over the card, in two lines as needed) */
          { say: <Line n={0} text="You’re *rejecting 400+ features* to arrive at 3 that the launch gets built around" />, node: new URLSearchParams(location.search).get('ideas') === 'board' ? <Cd12Ideas /> : <Cd14Jam /> /* (/exp/cd-14, 2026-12-22, the user) the FigJam session (Cd14Jam) by default, the old board at ?ideas=board; Cd3Page mounts on the client only (Cd5Page), so location is there */, hold: 0.55 },
          { say: <Line n={1} text="Ideas in the room range from “let’s get Charlie Puth to make a beat live with the product” to “what if we got Messi to explain multi-agent AI using a passing move?”" />, node: <Wall /> },
          { say: <Line n={2} text="*You’re on call with the founder* telling them the demo link needs to be in the 1st tweet. 2nd tweet performs 400% worse." />, node: call },
          { say: <Line n={3} text="You find inspiration in *unexpected* places." />, node: <Room>{laptop}</Room>, hold: 0.7 },
          { say: <Line n={4} text="You build the second by second storyboard for *a product a company has bet everything on*" />, node: <Table><Cd9Board label="The Wispr Flow launch’s storyboard, eighteen pencil sketches from 0:00 to 1:50">{null}</Cd9Board></Table> },
          { say: <Line n={5} text="*You’re on set working hands on* with the production team to bring the storyboard to life" />, node: <OnSet />, hold: 3.2, immerse: true /* (/exp/cd-13, 2026-12-19, the user: long and smooth: three screens of the page's own scroll, up to the whole screen, staying, back down, Cd10Stack IMM_*; it was 0.55) */ },
          { say: <Line n={6} text="You’re in the Meta Ads Library pulling every ad a client has ever run, and *turning the narratives that converted into 40 new assets*" />, node: <Cd12Ads /> },
          { say: <Line n={7} text="You’re up at *2am briefing the editing team* - the founder needs to walk in from the left at 0:03, the product demo starts at 0:08, the logo reveal needs to land on the beat drop at 0:22." />, node: <EditCut />, hold: 0.55 }, // (2026-12-21, the user: the Resolve recording again, not the night picture)
        ]} />
  );
  /* darkOnly (/exp/cd-14-dark-outlines, 2026-12-22, the user: cd-14 kept clean; the page's dark part alone, the deck to
     the end, with the drawing details' tabs, to judge them): the deck, the videos, the pull */
  if (darkOnly) return (
    <main className={`cd cd3${noteApart ? ' cd3-c5' : ''}`}>
      {script && <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />}
      <CdReveal />
      <Cd3Scroll />
      <Cd12EndDark />
      <Cd9Aha />
      <Cd12Calm />
      <a className="wordmark cd-mark" href="/" aria-label="Identity Labs home"><span>Identity</span><span className="wm-space"> </span><em>Labs</em></a>
      <section className="cd3-grid cd3-process" aria-label="Our creative process">
        {deck}
        <Cd9Voices label="Alex, Jonathan and Mehul on our creative process" people={['Alex', 'Jonathan', 'Mehul']} />
      </section>
      <Cd12Pull href="/careers/creative-director" />
    </main>
  );
  return (
    <main className={`cd cd3${noteApart ? ' cd3-c5' : ''}`}>
      {script && <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />}
      <CdReveal />
      <Cd3Scroll />
      <Cd3Stage />
      <Cd3Grid />
      <Cd3Intro tabs={!noteApart} />
      <Cd3Names fixed={noteApart ? names : undefined} />
      {noteApart && <Cd3Beats />}
      <Cd9Aha />
      <Cd11Rest />
      {/* /exp/cd-12: the set's hiss and glitches quiet through two stretches (Cd12Calm) */}
      <Cd12Calm />
      <a className="wordmark cd-mark" href="/" aria-label="Identity Labs home">
        <span>Identity</span>
        <span className="wm-space"> </span>
        <em>Labs</em>
      </a>

      {/* the headline and the clients take turns on one pinned screen (Cd3Stage) */}
      <div className="cd3-stage">
      <div className="cd3-pin">
      {/* 1. /exp/cd-12 (2026-12-15, the user): the page opens on a launch, the whole screen, playing on a loop
          under the set's switching on (Cd12Open); its line a caption on it. The headline and its things gone */}
      <Cd12Open
        src="/assets/cd12/macbook-air-2008-sm.mp4" webm="/assets/cd12/macbook-air-2008.webm" cut="/assets/cd12/macbook-air-2008-laptop.webp" stop="/assets/cd12/macbook-air-2008-stop.webp" still="https://i.ytimg.com/vi/ffnspcID1lQ/maxresdefault.jpg"
        label="Steve Jobs unveils the first MacBook Air, 2008"
        line={<p data-reveal="" style={d0(1100, 22)}><T text="Watch Steve Jobs unveil the first MacBook Air." /></p>}
        aha={<p>This is what we call the <em>‘aha’</em> moment</p>}
        note="This is what we call the ‘aha’ moment"
      />

      {/* (/exp/cd-13, 2026-12-21, the user) a screen of its own between the opening and the clients: the line, its words
          coming and going as the others' (Cd3Stage's .cd3-say), "aha moments" and "10 million people" in ink */}
      <section className="cd3-grid cd3-say cd13-aha-say" aria-label="What our creative directors do" data-step="">
        <p className="cd3-lead cd3-span">
          {/* (2026-12-21, the user: the breaks odd; then five lines, not four; then a better shape) five lines, 31-35-31-25-15 characters: the
              widest second, tapering to a short last line, each break between phrases, each kept whole on a wide screen; "aha moments" opening
              the second, "10 million people" the last */}
          {/* (2026-12-21, the user picked B: five lines, a short lead) */}
          <span className="cd13-l"><T text="Our Creative Directors" /></span>{' '}<br className="cd13-br" />
          <span className="cd13-l"><T text="identify" from={3} />{' '}<T text="aha moments" from={4} tone="ink" />{' '}<T text="for" from={6} />{' '}<T text="products" from={7} tone="ink" /></span>{' '}<br className="cd13-br" />
          <span className="cd13-l"><T text="that are shaping this decade" from={8} tone="ink" /></span>{' '}<br className="cd13-br" />
          <span className="cd13-l"><T text="and work backwards to make" from={13} /></span>{' '}<br className="cd13-br" />
          <span className="cd13-l"><T text="10 million people" from={18} tone="ink" />{' '}<T text="want to see it." from={21} /></span>
        </p>
      </section>

      {/* 2. the clients */}
      <section className={`cd3-grid cd3-clients${noteApart ? ' cd3-clients-mid' : ''}`} aria-labelledby="cd3-clients-label" data-step="">
        {/* /exp/cd-12 (2026-12-15, the user): cd-10's, the label and the names */}
        <p id="cd3-clients-label" className="cd3-label cd3-span" data-reveal="fade" style={d0(0, 18)}>
          <T text="We only work with category-defining companies." />
        </p>
        <CdClients clients={noteApart && names === 'left' ? SHOWN_LEFT : SHOWN} end="." className="cd3-names cd3-span" delay={150} />
        {!noteApart && (
          <p className="cd3-label cd3-note" data-reveal="fade" style={d0(200, 10)}>
            <T text={`${NOTE} ${NOTE_INK}`} />
          </p>
        )}
      </section>

      </div>
      </div>

      {/* 3. the claim and the gallery (/exp/cd-12, 2026-12-15, the user's layout: the claim wider, low on the
          screen, right over the gallery; cd12-open.css) */}
      <section className="cd3-grid cd3-work" aria-label="Behind the scenes" data-step="">
        <div className="cd3-span cd3-gallery">
          <Cd3Gallery
            fixed={noteApart ? 'grid' : undefined}
            clips={noteApart ? CLIPS_BTS : CLIPS}
            head={
              <p className="cd3-lead" data-reveal="" style={d0(120, 48)} data-p="0.8 0.3">
                {/* (/exp/cd-13, 2026-12-21, the user) the claim its own block, held mid-screen; the heading under it stays by the gallery */}
                <span className="cd13-claim">
                <T text="We’re the only company in the world" pics={cp} />{' '}
                <T text="with the ability and track record to" from={7} />{' '}
                <T text="guarantee" from={14} tone="ink" /><br className="cd12-br" />{' '}
                <a href="/launches"><T text="10M views on any launch we do" from={15} tone="ink" pics={cp} /></a>
                <T text="." from={22} />
                </span>
                {/* (/exp/cd-13, 2026-12-21, the user) its last sentence apart, on its own line under the claim: the gallery's heading */}
                <span className="cd13-gal-h"><T text="Our creative process is downstream of this." from={23} /></span>
              </p>
            }
          />
        </div>
      </section>

      {/* 4. the process */}
      <section className="cd3-grid cd3-process" aria-label="Our creative process">
        {/* the clapperboard pinned mid-screen, turning; the statement scrolling up through it and parting
            round it (Cd3Wrap). Not on /exp/cd-5 (the user took it off, 2026-12-03) */}
        {!noteApart && (
        <div className="cd3-span cd3-scene">
          <div className="cd3-scene-pin" aria-hidden="true">
            <Cd3Clapper />
          </div>
          <p className="cd3-lead cd3-brief" data-reveal="" style={d0(0, 22)} data-p="0.8 0.35">
            <T text="Most marketing agencies are handed a brief and then told to come up with the strategy." />{' '}
            <T text="Our creative process starts with coming up with the brief." from={16} tone="ink" />
          </p>
          <Cd3Wrap />
        </div>
        )}
        {/* The beats, as the copy doc (Notion, "Creative Director Page Copy", 2026-12-02) has them, its
            words as written. Each opening line inks in as it arrives and goes back to grey as what
            follows rises under it (.cd3-step). The three 3D scenes are the team's videos, scrubbed by
            the scroll (Cd3Scene, placeholders until they land); the stills are placeholders too. */}
        {/* /exp/cd-9 (2026-12-09, the user: the caption as cd-5's): with the film, "Our Creative Process"
            above it and the step's own line on the film as a subtitle, over its last stretch (60-98%) */}
        {/* (/exp/cd-13, 2026-12-21, the user) "Our Creative Process" gone: the section opens on the scene's own line, then the film (no subtitle on it now) */}
        <Step text={SCENE1_LINE} />
        {/* (/exp/cd-14, 2026-12-22, the user) the subtitle on the film again too, as cd-12's (its last stretch, 60-98%), the line above kept */}
        <Cd3Scene name="Scene 1" label="An office: the creative director and the founder in conversation" frames={office} over={office && { text: SCENE1_LINE, from: 0.6, to: 0.98 }} />

        {/* /exp/cd-9 (2026-12-12, the user): a size down, the 'aha' moments picked out in ink */}
        <Step text="Then it’s back to the drawing board to find the product’s" ink="‘aha’ moments™" small /> {/* (/exp/cd-13, 2026-12-19, the user) no longer a link to the 'aha' x-ray */}
        <Cd3Scene name="Scene 2" label="A WeWork-like room, the creative directors in front of a whiteboard; as you scroll it zooms into the whiteboard until it takes the whole screen" />
        {/* /exp/cd-9 (2026-12-12, the user, after igochi.studio/studio): from the 'aha' moment's scene to
            the last line, sideways (Cd9Strip), the set's film held mid-screen while it plays: the beats as short text blocks, the stills as groups of pictures
            in different shapes, placeholders until the pictures land */}
        {/* at its end it all draws back into one board round the words (Cd9Strip's pull back): `before`, what came
            ahead of the strip */}
        {stack ? (
        deck
        ) : (
        <Cd9Strip label="From the idea to the launch"
          say={MONTHS_LINE} before={earlier}>
          {/* the rejected ideas scattered round their line, crossed out by the scroll (Cd9Rejects) */}
          <Cd9Rejects>
            <p className="cd9-h-line"><T text="You’re rejecting 400+ features to arrive at 3 that the launch gets built around" tone="ink" /></p>
          </Cd9Rejects>
          <HText text="Ideas in the room range from “let’s get Charlie Puth to make a beat live with the product” to “what if we got Messi to explain multi-agent AI using a passing move?”" />
          <HMedia kind="grid" note="Image: the ideas in the room" />
          <HText text="You’re on call with the founder telling them the demo link needs to be in the 1st tweet." ink="2nd tweet performs 400% worse." />
          {/* the call itself, a Google Meet with the captions on (Cd9Meet) */}
          {call}
          <HText text="You find inspiration in unexpected places." story={STORY} />
          {/* the story played out on a MacBook, by itself, on a loop: Figma, and Slack out of the notch (Cd9Mac) */}
          {laptop}
          {/* the storyboard's sheets, dealt one by one out of a deck standing in depth (Cd9Board) */}
          <Cd9Board label="The Wispr Flow launch’s storyboard, eighteen pencil sketches from 0:00 to 1:50">
            <p className="cd9-h-line"><T text="You build the second by second storyboard for a product a company has bet everything on" tone="ink" /></p>
          </Cd9Board>
          <HText text="You’re on set working hands on with the production team to bring the storyboard to life" />
          {set}
          <HText text="You’re in the Meta Ads Library pulling every ad a client has ever run, and turning the narratives that converted into 40 new assets" />
          <HText text="You’re up at 2am briefing the editing team - the founder needs to walk in from the left at 0:03, the product demo starts at 0:08, the logo reveal needs to land on the beat drop at 0:22." />
        </Cd9Strip>
        )}

        {/* /exp/cd-9 (2026-12-12, the user): the two years after, the launches along a line (Cd9Timeline): the
            clients whose launch films the gallery shows. A plain screen, scrolled through */}
        {!stack && <Cd9Timeline
          say={<p className="cd9-t-say" data-reveal="" style={d0(0, 22)}><T text={YEARS} /></p>}
          launches={LAUNCHES}
        />}

        {/* /exp/cd-9 (2026-12-12, the user): the copy doc's 4, after the home page's launches (Cd9Voices);
            empty placeholders until the videos land */}
        <Cd9Voices label="Alex, Jonathan and Mehul on our creative process" people={['Alex', 'Jonathan', 'Mehul']} />
      </section>

      {/* /exp/cd-12 (2026-12-18, the user, after wabi.ai/manifesto's ending): Join no longer a section, the end credits not
          after it: the button peeks up from the screen's foot at the page's end, and pulled up brings the credits up
          behind it, settling at their foot as Join (Cd12Pull). Before: Cd9Join, then Cd12Credits */}
      {stack ? <Cd12Pull href="/careers/creative-director" /> : <><Cd9Join href="/careers/creative-director" drawn={stack} /><Cd12Credits /></>}
    </main>
  );
}
