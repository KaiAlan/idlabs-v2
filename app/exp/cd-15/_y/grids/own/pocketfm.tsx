import { at, beats, own, Page, rnd, Reel, reelTime, Sheet, type Cut, type Own } from './kit';

const P = 'pocketfm';
// only what is in the film: its faces, and the line on screen at that second
const LINES = [['ai', '1:54', 'You’ve said AI like 8 times now'], ['radio', '0:38', 'Look, I put radio on the internet'], ['board', '0:58', 'You need to come for more board meetings man'], ['hours', '1:09', 'We’ve added two and a half million hours of great content']] as const;

const REEL: Cut[] = [
  ['01', 700], ['01', 400, 2, 62, 22], ['02', 500], ['03', 400, 1.7, 18, 30], ['04', 500], ['05', 400, 1.9, 30, 26], ['06', 400, 1.8, 30, 22], ['07', 500],
  ['09', 400, 1.6, 45, 30], ['10', 400, 1.7, 22, 35], ['11', 400], ['12', 300], ['13', 300], ['14', 400, 1.8, 15, 35], ['15', 500, 1.5, 45, 30], ['16', 400, 1.8, 85, 50],
  ['17', 300], ['18', 300], ['19', 300, 1.6, 40, 25], ['20', 500], ['08', 1600, 1.35, 55, 15],
];

export const POCKET_OWN: Own = {
  call: (
    <Sheet k={1} name="po-reel" turn={reelTime(REEL)} label="A showreel of the launch’s twenty pencil storyboard pages, cut fast"><Reel slug={P} cuts={REEL} /></Sheet>
  ),
  aha: (
    <Sheet k={3} name="po-aha" label="The aha: go from a simple story idea to a published blockbuster show in just 10 minutes">
      {/* (the user's words; the film's own screen says an episode is live about 10 minutes after it is published) */}
      <h3>Go from a simple story&nbsp;idea <em {...at(0.6)}>to a published blockbuster show in just 10&nbsp;minutes.</em></h3>
    </Sheet>
  ),
  line: (
    <Sheet k={7} name="po-script" label="The film as a page of screenplay, the time of each beat in the margin">
      <header>SHERPA, launch film<span>1.</span></header><h3>INT. BOARDROOM, DAY</h3>
      {([[1, null], [4, null], [7, 'BOARD MEMBER'], [9, null], [13, 'INVESTOR'], [14, null], [18, 'INVESTOR']] as const).map(([n, who], i) => { const b = beats(P, [n])[0]; return <div key={n} data-who={who ?? undefined} {...at(0.15 + i * 0.15)}><span>{b.t}</span>{who && <i>{who}</i>}<p>{who ? (b.note.includes('“') ? b.note : b.title).replace(/[“”]/g, '') : `${b.title}. ${b.note}`}</p></div>; })}
    </Sheet>
  ),
  mac: <Sheet k={6} name="ow-photo" label="The inspiration: one board meeting, the investor face to face with the founder, the board watching"><img src={`${own(P)}meeting.webp`} alt="" /></Sheet>,
  jam: (
    <Sheet k={5} name="po-lines" label={`Four lines kept for the film, each with its face: ${LINES.map((l) => l[2]).join('; ')}`}>
      <div>{LINES.map(([n, t, line], i) => <figure key={n} {...at(0.2 + i * 0.25)}><img src={`${own(P)}${n}.webp`} alt="" loading="lazy" /><figcaption>“{line}”<span>{t}</span></figcaption></figure>)}</div>
    </Sheet>
  ),
  board: (
    <Sheet k={8} name="po-play" label="The storyboard as an audio episode: the crash landing, and the beats after it">
      <Page slug={P} n="16" /><h3>The Martian Tycoon</h3><p>Episode 1, storyboard</p>
      <div className="po-bar">{Array.from({ length: 40 }, (_, i) => <i key={i} data-past={i < 15 || undefined} style={{ height: 6 + 34 * rnd(i + 3) }} />)}</div>
      <ol>{beats(P, [14, 15, 16, 17, 18]).map((b, i) => <li key={b.t} data-now={i === 0 || undefined} {...at(0.3 + i * 0.15)}>{b.title}<span>{b.t}</span></li>)}</ol>
    </Sheet>
  ),
};
