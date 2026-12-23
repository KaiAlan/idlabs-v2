/* /exp/cd-14 (2026-12-22, the user: the ideas card like a real snippet of a FigJam session; no real board, so made
   from scratch; docs/superpowers/specs/2026-12-22-figjam-ideas-board-design.md): what is on the board. Four people
   (made-up names, the user's), six sections of short ideas for the Wispr Flow launch, the four kept as on the card (the film's own concepts).
   The board is 1000 x 600 of its own units; a note 46 square, on a 51 step, a little crooked here and there. */

export type Person = { name: string; color: string; paper: string };
export type Note = { text: string; by: number; x: number; y: number; tilt?: number; keep?: 1 | 2 | 3 | 4; votes: number; struck?: boolean };
export type Section = { title: string; x: number; y: number; w: number; h: number; tint: string };

// cursor colours as FigJam's; each person's stickies in a paper of their own
const PEOPLE: Person[] = [
  { name: 'Charlie', color: '#9747ff', paper: '#e3d4fb' },
  { name: 'Leo', color: '#0d99ff', paper: '#c7e4fb' },
  { name: 'Sam', color: '#14ae5c', paper: '#cbeed8' },
  { name: 'Nina', color: '#f24822', paper: '#fde0a6' },
];

/* (2026-12-22, the user: the four kept were generic features; they should be the concepts the film was really made of)
   the film's own (Cd9Board's storyboard): the Porsche prize, the rapper, the mom with her baby, the challengers' lineup.
   On the card short; on their stickies as the team wrote them (Plan's [text, n]) */
const KEPT = ['Beat Flow, win a Porsche', 'A rapper’s fastest verse', 'A mom, baby in one arm', 'The challengers’ lineup'];

// a section's ideas; the kept one named by its place in KEPT (1–4)
export type Plan = Section & { ideas: (string | [string, 1 | 2 | 3 | 4])[] };
const PLAN: Plan[] = [
  { title: 'Product features', x: 20, y: 50, w: 300, h: 240, tint: '#fff4d6', ideas: [
    'Command mode demo', 'Works in every app', 'Snippets you say once', 'Personal dictionary', 'Whisper mode in the office',
    'Auto-formats lists', 'Works offline?', 'Tone matches the app', 'Hotkey anywhere', 'Email in 10 seconds',
    'Slack replies by voice', 'Code comments by voice', 'Notes app side by side', 'Fixes my filler words', 'Undo by voice',
    'iPhone keyboard', 'Speaks your jargon', 'Meeting follow-ups', 'Desktop + phone sync', 'Privacy mode',
  ] },
  { title: 'Hooks and openings', x: 340, y: 50, w: 320, h: 160, tint: '#fde3dc', ideas: [
    'Typing is the bottleneck', ['Beat Flow, win a Porsche 911', 1], '4x faster than typing', 'Cold open: hands off keyboard',
    '“Stop typing.”', 'Your thoughts, at speed', 'A day without a keyboard', 'Talk, don’t type', 'First 3s: the cursor races',
    'Founder talks, it writes', 'Keyboard in the bin', 'Say it like you mean it',
  ] },
  { title: 'Core dictation', x: 680, y: 50, w: 300, h: 240, tint: '#e6f6ee', ideas: [
    'Dictation, zero edits', 'Removes “um”s', 'Punctuation by itself', 'Long dictation, no lag', 'Mid-sentence edits',
    'Accents handled', 'Names spelled right', 'Rambles into bullets', 'Side-by-side vs typing', 'Live word count race',
    'Dictate in a moving car', 'Noisy café test', 'Paragraphs on a walk', 'Self-correcting “no, I mean”', 'Speed test vs pros',
    'Doctors’ notes', 'Lawyers’ memos', 'Students’ essays', 'Emails on a run', 'Clean output, every time',
  ] },
  { title: 'Languages', x: 20, y: 310, w: 230, h: 270, tint: '#dff0fd', ideas: [
    ['Mom, baby in one arm, Hinglish', 3], 'Switch mid-sentence', '100+ languages', 'Spanglish demo', 'Grandma in Tamil',
    'Translate as you talk', 'Japanese, perfect kanji', 'Code-switching test', 'Arabic, right to left', '10 languages, 1 take',
    'Polyglot founder', 'Accent roulette', 'French dictation race', 'Mandarin tones', 'Portuguese + English', 'K-pop fan letter',
  ] },
  { title: 'Viral stunts', x: 270, y: 395, w: 460, h: 185, tint: '#f1e9fe', ideas: [
    ['A lineup: who can beat Flow?', 4], 'Write a novel in a day', 'Billboard you speak to', 'Dictate while skydiving',
    'Fastest email record', 'Keyboard funeral', 'Speed-run a cover letter', 'Live-tweet by voice only', 'Podcast to blog, live',
    'Type-off vs a pro typist', 'Blindfold typing duel', 'Rap battle captions', 'One take, one essay', 'Talk to the city wall',
    'Write a book on a hike', 'Race a court reporter', 'Voice-only hackathon', 'CEO memo, no hands', 'Dictate from a rollercoaster',
    'Typing vs talking ad', 'Boss fight: inbox zero', '100 emails in an hour', 'Wedding vows by voice', 'Comedy roast, transcribed',
  ] },
  { title: 'Challengers', x: 750, y: 310, w: 230, h: 270, tint: '#fff1e0', ideas: [
    ['A rapper’s fastest verse', 2], 'A court stenographer', 'Pro typist, 150 wpm', 'Debate champion', 'An auctioneer',
    'Sports commentator', 'A news anchor', 'Spelling bee champ', 'Gamer mid-match', 'Grandpa, two fingers',
    'Lawyer’s closing argument', 'Teen texting at 200 wpm', 'Chef mid-rush', 'Podcaster, one take', 'Slam poet', 'Twins: one types, one talks',
  ] },
];

// a fixed hash, so the board is the same mess every time
const h = (a: number, b: number) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;

export const NOTE = 46, STEP = 51;
const notesOf = (plan: Plan[]): Note[] => plan.flatMap((s, si) => {
  const cols = Math.floor((s.w - 14) / STEP);
  return s.ideas.map((idea, i) => {
    const [text, keep] = typeof idea === 'string' ? [idea, undefined] : idea;
    const r = h(si, i), c = i % cols, row = Math.floor(i / cols);
    // a few dragged out of line, a few crooked; the kept ones straight
    const off = keep ? 0 : r > 0.86 ? 7 : r < 0.08 ? -6 : 0;
    return {
      text, keep, by: (si + i * 3) % 4,
      x: s.x + 8 + c * STEP + (keep ? 0 : (h(i, si) - 0.5) * 4) + off,
      y: s.y + 26 + row * STEP + (keep ? 0 : (h(si + 7, i) - 0.5) * 4) + (r > 0.9 ? 5 : 0),
      tilt: keep ? 0 : r > 0.82 ? (r - 0.91) * 40 : 0,
      votes: keep ? 4 + Math.floor(h(i, 3) * 3) : Math.floor(h(i, si + 5) ** 3 * 3),
      struck: !keep && h(si + 3, i) > 0.82,
    } satisfies Note;
  });
});

// two cursor chats in the loop, by who and when (seconds into it)
const CHATS: { by: number; text: string; at: number }[] = [
  { by: 3, text: 'ok these four are it', at: 9.6 },
  { by: 1, text: 'the Porsche one is the hook', at: 6.6 },
];

/* a whole session: the file, the board's title, what it is built on, who is in it, its sections and the four kept (each
   launch's own on /exp/cd-14-launch-grids; the Wispr Flow one here) */
export type Jam = { file: string; title: string; label: string; people: Person[]; kept: string[]; sections: Section[]; notes: Note[]; chats: { by: number; text: string; at: number }[] };
export const jamOf = ({ plan, ...j }: Omit<Jam, 'sections' | 'notes' | 'people'> & { plan: Plan[]; people?: Person[] }): Jam => ({ people: PEOPLE, ...j, sections: plan.map(({ ideas: _ideas, ...s }) => s), notes: notesOf(plan) });
export const WISPR_JAM = jamOf({
  file: 'Wispr Flow — Launch', title: 'WisprFlow storyboard workshop', kept: KEPT, plan: PLAN, chats: CHATS,
  label: 'beat Flow and win a Porsche, a rapper\'s fastest verse, a mom with a baby in one arm, the challengers\' lineup',
});
