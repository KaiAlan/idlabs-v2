import { jamOf } from '../../cd-3/cd14-jam-data';
import { dirOf, editOf, planOf, shotsOf, wallOf, type Scenes } from './types';

const D = dirOf('pocketfm'), f = (t: number) => `${D}f-${t}.webp`;

export const POCKETFM: Scenes = {
  dir: D,
  brief: { launch: '2026-09-18', wall: ['#ff9fb0', '#c42a58', '#4a0c26'], face: [0.5, 0.45, 1.2] },
  line: {
    pick: [2, 3, 4, 7, 9, 11, 13, 14, 17, 18],
    acts: [['The investor', 0], ['The board meeting', 3], ['The story', 7]],
    why: 'One investor who will not stop, one founder who never raises their voice. Every number is a joke first. Then the product writes a story and the room goes quiet.',
  },
  day1: { src: `${D}day1.webp`, alt: 'Two people in the boardroom at Pocket FM, one of them explaining at a full whiteboard' },
  jam: jamOf({
    file: 'Pocket FM Sherpa — Launch', title: 'Sherpa storyboard workshop',
    label: 'the investor who won’t stop, you’ve said AI eight times, the alien who builds rockets, can I buy a country',
    kept: ['The investor who won’t stop', '“You’ve said AI 8 times”', 'An alien builds rockets', '“Can I buy a country?”'],
    plan: planOf(
      ['Product features', [
        'Idea to full series', 'It asks you follow-ups', 'Finds the emotional core', 'Trained on 5.5B hours', 'Knows when you’d quit',
        'Writes the cliffhanger', 'Story briefs', 'Voices every character', 'Ten languages', '15M listeners, day one',
        'Cover art included', '550K+ creators', 'Minute-by-minute data', 'Long-form, not a poem', 'Edits like an editor',
        'Remembers episode 1', 'Contest prize pool', 'Storyboard first', 'One writer, whole studio', 'Rewrite one line',
      ]],
      ['Hooks and openings', [
        '“This is the beard of a trillionaire”', ['“You’ve said AI like 8 times now”', 2], 'Cold open: on the phone', '$250M to $500M',
        '“No, no, no, no, no”', 'Walk-in, never cut', 'He forgets the company’s name', '“I put radio on the internet”', 'The board, silent',
        'Start with the cliffhanger', 'A story, no picture', '“Big studios are dead”',
      ]],
      ['Sherpa at work', [
        'He types it, badly', 'Split: prompt and face', 'It asks “but why?”', 'The page fills itself', 'Storyboard is ready',
        'A voice reads it back', 'He gets quiet, listening', '“Wow, this is really deep”', 'Can’t I use ChatGPT?', 'The cover appears',
        'It goes live, mid-meeting', 'Listeners tick up', 'He asks for a sequel', 'Notes on the right', 'One line, three moods',
        'Chat, then chapter', 'The founder explains', 'Zoom into one sentence', 'He claims he wrote it', 'Hold on his face',
      ]],
      ['Stories to write', [
        ['An alien builds rockets', 3], 'A werewolf in accounting', 'The billionaire’s twin', 'A chef who sees ghosts', 'Married to the mafia, again',
        'The last lighthouse', 'A CEO in hiding', 'Dragon, but a lawyer', 'Rent-controlled haunted flat', 'The nanny knows',
        'A heist on a ferry', 'Reborn as the villain', 'The king’s accountant', 'Two spies, one gym', 'A signal from far away', 'The understudy',
      ]],
      ['Viral stunts', [
        ['The investor who won’t stop talking', 1], 'A novel in a lift ride', 'Audio billboard, headphones on', 'A taxi that tells stories',
        '24-hour cliffhanger', 'Boardroom with no chairs', 'Pitch it to a priest', 'Studio funeral, black tie', 'Write with a stranger',
        'An audience votes the death', 'Story hotline, one number', 'Story read in the dark', 'A bookshop, no books', 'Live from a night train',
        'A villain runs our X', 'Cinema, screen off', 'Last page sold at auction', 'A writer vs 100 monkeys', 'Whisper it on a plane',
        'Every listener, one line', 'A trailer for nothing', 'Fake press conference', 'Haunt a hotel, politely', 'Story on a till receipt',
      ]],
      ['Proof and stories', [
        ['“Can I buy a country?”, the last line', 4], 'A writer making $1M a year', '12x the content', 'The driver who listens all day', 'Her first episode',
        'Revenue, doubled', 'Two and a half million hours', 'Monthly active anything', 'A hockey stick, drawn live', 'Retention, by the minute',
        'The first show ever', 'Fans at a meet-up', 'A nurse on nights', 'Writers’ room, before', 'Rohan, calm', 'The board claps, late',
      ]],
    ),
    chats: [{ by: 3, text: 'ok these four are it', at: 9.6 }, { by: 1, text: 'never cut away from the investor', at: 6.6 }],
  }),
  ads: {
    brand: 'Pocket FM', site: 'POCKETFM.COM', results: '~420 results', initial: 'P', logo: `${D}mark.webp`, dir: D,
    ads: [
      { src: 'f-25.5', text: '“People are gonna remember this company.”', head: 'The launch film', when: '18 Sep 2026', len: '3:26' },
      { src: 'f-114', text: '“You’ve said AI like 8 times now.”', head: 'Eight times', when: '19 Sep 2026', len: '0:10' },
      { src: 'f-142', text: 'An alien crash lands on Earth…', head: 'The prompt', when: '20 Sep 2026', len: '0:30' },
      { src: 'f-38', text: '“Look, I put radio on the internet.”', head: 'Radio', when: '19 Sep 2026', len: '0:08' },
      { src: 'f-176', text: 'The Martian Tycoon. Voiced, live.', head: 'The series', when: '22 Sep 2026', len: '0:20' },
      { src: 'f-99', text: '$500 million in revenue run rate.', head: 'The number', when: '21 Sep 2026', len: '0:15', off: true },
      { src: 'f-73', text: 'A 12x increase. Watch the board.', head: 'The board', when: '23 Sep 2026', len: '0:12' },
      { src: 'f-150', text: 'Sherpa asks you back.', head: 'Follow-ups', when: '24 Sep 2026', len: '0:24', off: true },
      { src: 'f-109.2', text: 'Rohan introduces Sherpa. The vertical cut.', head: 'The founder', when: '20 Sep 2026', len: '0:40' },
      { src: 'f-165', text: 'Trained for long-form fiction.', head: 'The page', when: '25 Sep 2026', len: '0:15' },
      { src: 'f-202', text: '“Can I buy a country?”', head: 'The last line', when: '26 Sep 2026', len: '0:06', off: true },
      { src: 'f-134.4', text: 'Say nothing. Cut for Reels.', head: 'The look', when: '27 Sep 2026', len: '0:07', off: true },
    ],
  },
  mac: {
    label: 'A MacBook at 2am, six launch ideas in Figma, five crossed out; a photo of a whiteboard reading “Big studios are dead” arrives on Slack, joins the investor idea on the board, and the two become the Pocket FM launch',
    lines: [
      [0.2, 8.6, 'Say you’re at 2am workshopping the Pocket FM launch.'],
      [8.8, 13.8, 'Someone on your team drops a still in Slack: a whiteboard, “Big studios are dead!!”'],
      [13.8, 17.8, 'You know exactly who’d write that, and how loud.'],
      [22, 26.4, 'You connect it to the investor you had earlier,'],
      [27, 35.8, 'and that becomes the launch: one board meeting, one investor who won’t stop, and a founder who just shows the product.'],
    ],
    story: {
      wall: 'Pocket FM Sherpa. Six ideas on the wall',
      ideas: [
        { title: 'A day with a writer', note: 'From the first idea to the first listener.', media: { play: 'Documentary reference' } },
        { title: 'Revenue, a year apart', note: 'True, but nobody shares a bar chart.', media: { bars: [['$250M', 'a year ago', 0.5], ['$500M', 'now', 1]] } },
        { title: 'Open letter to Hollywood', note: 'This could be the opening line.', media: { quote: 'One writer could now be a studio.' } },
        { title: 'The Martian Tycoon', note: 'Just play the story. But who is asking for it?', media: { pic: f(176) } },
        { title: 'Founder, straight to camera', note: 'Rohan is calm. Too calm alone.', media: { pic: f(86) } },
        { title: 'An investor who won’t stop', note: 'All ego, no idea what the company does.', media: { pic: f(25.5) } },
      ],
      close: 'That could work… but where are we?',
      slack: { channel: '#launch-pocketfm', said: 'Look at the whiteboard', url: 'whiteboard-test.jpg' },
      link: { pic: `${D}ref.webp`, head: '“Big studios are dead!!”', by: 'A still from the camera test', url: 'whiteboard-test.jpg', page: '“Big studios are dead!!”', sub: 'Nobody in the room mentions it' },
      whatIf: 'What if it’s all one board meeting?',
      sum: [{ pic: f(25.5), cap: 'The investor' }, { pic: `${D}ref.webp`, cap: 'The room' }],
      film: f(50),
      launch: 'One board meeting. The investor won’t stop. The founder shows Sherpa.',
    },
  },
  edit: editOf(D),
  founder: { name: 'Rohan Nayak', role: 'CEO', initial: 'R', photo: `${D}founder.webp` },
  team: ['Leo Carver', 'Clara Novak'],
  wall: wallOf(f, [50, 25.5, 142, 38, 176, 73], ['table-cards', 'sticky-path', 'moodboard', 'sketch', 'miniature', 'keyboard']),
  shots: shotsOf('pocketfm', [
    ['The entrance', 'Walks and talks. Handheld, never cut.'], ['No no no', 'Through the glass, still on the call.'], ['The board', 'Nobody moves. One beat more.'],
    ['The pitch', 'Sells the founder before the founder speaks.'], ['Remember this', 'Close, pointing, a bit too loud.'], ['The name', 'He forgets it. It’s on the screen.'],
    ['Radio man', '“I put radio on the internet.”'], ['The wide', 'The whole room, one shot.'], ['The numbers', 'Rohan, calm. No selling.'],
    ['12x', 'The board member’s face does the joke.'], ['The whiteboard', 'Big studios are dead. Never mention it.'], ['The launch', 'One line, to the room.'],
    ['Eight times', '“You’ve said AI like 8 times now.”'], ['The prompt', 'An alien builds rockets to get home.'], ['It asks back', 'Split screen. Rohan explains.'],
    ['The page', 'A full episode, as he reads.'], ['The series', 'The Martian Tycoon. Voiced, live.'], ['The last call', '“Can I buy a country?”'],
  ]),
};
