import { jamOf } from '../../cd-3/cd14-jam-data';
import { dirOf, editOf, planOf, shotsOf, wallOf, type Scenes } from './types';

const D = dirOf('playerzero'), f = (t: number) => `${D}f-${t}.webp`;

export const PLAYERZERO: Scenes = {
  dir: D,
  brief: { launch: '2026-03-23', wall: ['#ffc27a', '#f2702a', '#8a2c08'], face: [0.565, 0.37, 2] },
  line: {
    pick: [1, 2, 3, 6, 7, 10, 12, 15, 17, 18],
    acts: [['The rally', 0], ['Say you’re an engineer', 5], ['The promise', 9]],
    why: 'Engineering is a rally: write, test, write, test. Then AI throws in ten times the balls. One orange room, one bug, one model that finds it.',
  },
  day1: { src: `${D}day1.webp`, alt: 'Four people round a studio table, one of them explaining an idea, a wall of pinned sketches and photos behind' },
  jam: jamOf({
    file: 'PlayerZero — Launch', title: 'PlayerZero storyboard workshop',
    label: 'engineering as ping-pong, ten times the balls, the all-orange office, ten thousand dollars to open source',
    kept: ['Engineering is ping-pong', 'Ten times the balls', 'The all-orange office', '$10,000 to open source'],
    plan: planOf(
      ['Product features', [
        'Finds the root cause', 'Writes the fix', 'Sends it for approval', 'Simulates every case', 'Reads support tickets',
        'Hooks into your code', 'Watches observability', 'Always awake', 'Learns every incident', 'Works on legacy code',
        '90% faster resolution', 'Thousands of simulations', 'Knows who to ask', 'Posts next steps to Slack', 'Tests before you merge',
        '92.6% accuracy', 'One context graph', 'Catches bugs on day 1', 'No test scripts', 'CTO-level agent',
      ]],
      ['Hooks and openings', [
        '“This is how it used to be”', ['10x the code, 10x the balls', 2], 'Cold open: a pager at 3am', '$20M, one line',
        'A serve, straight to lens', '70% of engineering, wasted', 'Red screen, no sound', 'The ball, logo first', '“Something broke”',
        'Paddle down, walk away', 'Start on the net', 'A rally with no players',
      ]],
      ['The world model', [
        'A graph you can bounce on', 'The ball is the bug', 'A globe of every case', 'Ticks down the side', 'Code, tickets, logs, merged',
        'Follow one bug home', 'Bar: minutes vs days', 'Desk, one screen, push in', 'It evaluates two fixes', 'Approve, on a phone',
        'Words behind Animesh', 'The room changes colour', 'A brain, too obvious', 'Pixels become a person', 'The node lights up',
        'Weeks, crossed out', 'Complaints pile overhead', 'Three charts, one colour', 'One hundred QA, one dot', 'Hold on “fixed”',
      ]],
      ['Ways to show a bug', [
        ['Engineering is ping-pong', 1], 'A leaking pipe', 'Domino, one missing', 'Whack-a-mole, literal', 'A kitchen on fire',
        'Detective, red string', 'A crossword, wrong', 'Jenga, last block', 'Needle, real haystack', 'A choir, one off-key',
        'Lost luggage belt', 'A maze from above', 'Pinball', 'Chess against yourself', 'An orchestra, no conductor', 'A mechanic, bonnet up',
      ]],
      ['Viral stunts', [
        ['$10,000 to open source', 4], 'World’s longest rally', '10,000 balls down a stair', 'Ping-pong vs a pro',
        'Table on a rooftop', 'Break our own site, live', 'A bug bounty in cash', 'Serve from a helicopter', 'Office of only orange',
        'A silent on-call choir', 'Pagers in a blender', 'CTO plays every reply', 'Hire a real detective', 'A tournament, CTOs only',
        'Bug on a milk carton', 'A 24-hour incident room', 'Guess the bug, win a table', 'Balls through a data centre', 'Robot umpire',
        'A net across the street', 'Paddle with every repo', 'QA team gets a holiday', 'One ball per bug, 2025', 'A rally across time zones',
      ]],
      ['Proof and stories', [
        ['The all-orange office', 3], 'Zuora, 95% fewer escalations', 'Georgia-Pacific, 5x faster', 'Nylas, 8x', 'The Japanese voice bug',
        'Engineers, silhouettes only', 'An on-call diary', 'The 2am Slack, real', 'Who they raised from', 'A support lead’s Monday',
        '30% of bandwidth back', 'Beats Codex and Claude Code', 'The first customer’s bug', 'A legacy codebase tour', 'What a week of QA costs', 'The engineer who slept',
      ]],
    ),
    chats: [{ by: 3, text: 'ok these four are it', at: 9.6 }, { by: 1, text: 'someone find a ping-pong table', at: 6.6 }],
  }),
  ads: {
    brand: 'PlayerZero', site: 'PLAYERZERO.AI', results: '~120 results', initial: 'P', logo: `${D}mark.webp`, dir: D,
    ads: [
      { src: 'f-1', text: 'This is how engineering used to be.', head: 'The launch film', when: '23 Mar 2026', len: '2:52' },
      { src: 'f-9.5', text: 'We’re shipping 10 times the code.', head: 'Ten times', when: '24 Mar 2026', len: '0:12' },
      { src: 'f-24.5', text: 'The single biggest tax on engineering.', head: 'The tax', when: '25 Mar 2026', len: '0:10' },
      { src: 'f-45.5', text: 'Your users found the bug first.', head: 'The orange room', when: '24 Mar 2026', len: '0:20' },
      { src: 'f-28.3', text: 'The world’s first Engineering World Model.', head: 'World’s first', when: '23 Mar 2026', len: '0:15' },
      { src: 'f-56', text: 'One graph. Code, tickets, logs.', head: 'Context graph', when: '27 Mar 2026', len: '0:18' },
      { src: 'f-133.5', text: 'Accuracy, recall, precision.', head: 'Sim-1', when: '26 Mar 2026', len: '0:08', off: true },
      { src: 'f-101.5', text: 'Minutes. Not a 100-person QA team.', head: 'The comparison', when: '28 Mar 2026', len: '0:15' },
      { src: 'f-32', text: 'Debugging on autopilot.', head: 'Autopilot', when: '29 Mar 2026', len: '0:06', off: true },
      { src: 'f-156', text: 'We miss, open source gets $10,000.', head: 'The promise', when: '30 Mar 2026', len: '0:20' },
      { src: 'f-126.5', text: 'Every case, before your users see it.', head: 'Simulations', when: '31 Mar 2026', len: '0:24', off: true },
      { src: 'f-119', text: 'Weeks of manual work. Cut for Reels.', head: 'The founder', when: '1 Apr 2026', len: '0:30', off: true },
    ],
  },
  mac: {
    label: 'A MacBook at 2am, six launch ideas in Figma, five crossed out; a picture of an orange ping-pong ball arrives on Slack, joins the write and test loop on the board, and the two become the PlayerZero launch',
    lines: [
      [0.2, 8.6, 'Say you’re at 2am workshopping the PlayerZero launch.'],
      [8.8, 13.8, 'Someone on your team drops a picture in Slack: a ping-pong ball with the logo on it.'],
      [13.8, 17.8, 'It goes over the net. It comes back. It goes over the net.'],
      [22, 26.4, 'You connect it to the write, test loop you had earlier,'],
      [27, 35.8, 'and that becomes the launch: engineering is a rally, and AI just threw ten times the balls on the table.'],
    ],
    story: {
      wall: 'PlayerZero. Six ideas on the wall',
      ideas: [
        { title: 'A night on call', note: 'Follow one engineer from the page to the fix.', media: { play: 'Documentary reference' } },
        { title: 'Accuracy vs the others', note: 'True, but nobody shares a bar chart.', media: { bars: [['92.6%', 'Sim-1', 0.926], ['73.8%', 'Claude Code', 0.738]] } },
        { title: 'Open letter to CTOs', note: 'This could be the opening line.', media: { quote: '70% of your engineers’ time is debugging.' } },
        { title: 'The orange office', note: 'Silhouettes, one colour, a bug nobody can find.', media: { pic: f(39) } },
        { title: 'A graph of everything', note: 'Pretty. Means nothing without a story.', media: { pic: f(56) } },
        { title: 'Write, test, write, test', note: 'The whole job is a loop. How do you film a loop?', media: { quote: 'You write. You test. You write. You test.' } },
      ],
      close: 'That could work… but what does a loop look like?',
      slack: { channel: '#launch-playerzero', said: 'Hear me out', url: 'ball.jpg' },
      link: { pic: `${D}ref.webp`, head: 'A ping-pong ball, with the logo on it', by: 'A prop test', url: 'ball.jpg', page: 'Over the net. Back. Over the net. Back.', sub: 'Prop test, orange' },
      whatIf: 'What if engineering is ping-pong?',
      sum: [{ pic: f(17.8), cap: 'Write, test' }, { pic: `${D}ref.webp`, cap: 'The ball' }],
      film: f(4),
      launch: 'You write, you test. Then AI puts ten times the balls on the table.',
    },
  },
  edit: editOf(D),
  founder: { name: 'Animesh Koratana', role: 'CEO', initial: 'A', photo: `${D}founder.webp` },
  team: ['Finn Larsen', 'Adam Keller'],
  wall: wallOf(f, [4, 45.5, 9.5, 91.8, 1, 56], ['gimbal-walk', 'table-cards', 'sticky-path', 'moodboard', 'phone-piano', 'football-pitch']),
  shots: shotsOf('playerzero', [
    ['The ball', 'The logo first. The face is soft.'], ['Write, test', 'The table lights up, side by side.'], ['10x', 'Ten times the balls, same table.'],
    ['Nobody tests', 'The far side can’t keep up.'], ['Front on', '70% of the work is this side.'], ['The tax', 'Yellow, then red.'],
    ['World’s first', 'Words bigger than a person.'], ['Autopilot', 'Nobody playing. The balls carry on.'], ['The orange room', '“Say you’re an engineer.”'],
    ['Complaints', 'They pile up overhead.'], ['The bar', 'Days on one end, minutes on the other.'], ['Context graph', 'The ball again, bouncing through it.'],
    ['The fix', 'One desk. Push in while it works.'], ['Pink', 'Hours, sometimes days. Nobody looks up.'], ['100 people', 'Animesh between us and them.'],
    ['The globe', 'Every case, ticking off.'], ['The charts', 'Ours is the only colour.'], ['The promise', '$10,000 to open source if we miss.'],
  ]),
};
