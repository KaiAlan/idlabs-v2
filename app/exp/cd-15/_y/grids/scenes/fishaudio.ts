import { jamOf } from '../../cd-3/cd14-jam-data';
import { dirOf, editOf, planOf, shotsOf, wallOf, type Scenes } from './types';

const D = dirOf('fishaudio'), f = (t: number) => `${D}f-${t}.webp`;

export const FISHAUDIO: Scenes = {
  dir: D,
  brief: { launch: '2026-07-28', wall: ['#f0bd5a', '#4f7d4a', '#12301f'], face: [0.47, 0.32, 1.75] },
  line: {
    pick: [2, 3, 5, 6, 9, 10, 13, 15, 17, 18],
    acts: [['The voice takes over', 0], ['The pizza order', 4], ['It arrives', 8]],
    why: 'The founder gives it five seconds and walks off. The voice does the pitch, then takes a real pizza order. An hour later, there is pizza.',
  },
  zoom: { launch: 1.14 },
  day1: { src: `${D}day1.webp`, alt: 'Three people round a wooden table in a yellow room, laptops, notes and coffee between them' },
  jam: jamOf({
    file: 'Fish Audio S2.1 — Launch', title: 'Fish Audio storyboard workshop',
    label: 'the voice carries on without her, a real pizza order, one hour later, one month free',
    kept: ['Order a pizza, for real', 'The voice takes over', 'One hour later…', '1 month free, 48 hours'],
    plan: planOf(
      ['Product features', [
        'Clone from 5 seconds', 'Answers in 240 ms', '1/6th of ElevenLabs’ cost', 'Word-level emotion', 'It whispers',
        'Speaks mid-laugh', 'Spells any name', 'Switches language mid-call', 'Hears five people at once', 'Expressive mode',
        '8 million users', 'Dubs a whole film', 'Pauses like a person', 'Changes its mind with you', 'Open weights',
        'Sings, badly, on purpose', 'Phone-line quality, matched', 'Handles “uh…”', 'Any accent', 'One API call',
      ]],
      ['Hooks and openings', [
        'Start on an empty room', ['The voice takes over, Rissa leaves', 2], 'Cold open: wrong voice', '“This isn’t me talking”',
        '$52M, said by the clone', 'Black screen, two voices', 'The founder, on mute', 'Coffee while it pitches', '“Guess who’s real”',
        'A voicemail from yourself', 'Open mid-sentence', 'No lips move for a minute',
      ]],
      ['Voice at work', [
        'The ring fills as you talk', 'Transcript next to the phone', 'A timer: 0.34 s', 'Four orders at once', 'It repeats it all back',
        'Two chairs, nobody talking', 'Swap places, voice stays', 'It corrects the order', 'Laptop answers the room', 'The waveform breathes',
        'It gets the joke', 'Phone close-up, thumb still', 'It says the name right', 'Interrupt it', 'Quiet, then one word',
        'It hums on hold', 'Subtitles, live', 'Chart over the room', 'It says goodbye first', 'Hold on the dial tone',
      ]],
      ['Calls to make', [
        ['Order a pizza, for real', 1], 'Call your landlord', 'Book a haircut', 'Cancel a gym', 'Wrong number, long chat',
        'Ring the bank', 'A radio phone-in', 'Restaurant, fully booked', 'Call your own clone', 'A taxi, in Cantonese',
        'The dentist', 'Prank the investors', 'Customer support, both ends', 'A florist, last minute', 'Call mum', 'An airline, on hold',
      ]],
      ['Viral stunts', [
        ['1 month free, for 48 hours', 4], 'Two clones, one argument', 'A choir of one person', 'Dub a silent film live',
        'Auction, no auctioneer', 'Your voice on a billboard', 'Speed dating by clone', 'A podcast, no guests', 'Karaoke in any voice',
        'Bedtime stories, on tour', 'A drive-through takeover', 'Read the whole phone book', 'A museum of last words', 'Train announcements',
        'Football match, 12 accents', 'Comedy set by a laptop', 'Beat the human operator', 'A vending machine that chats', 'Clone the whole audience',
        'A weather report, whispered', 'Opera, one breath', 'Call 1,000 pizzerias', 'Voice-only launch party', 'Wedding speech, two takes',
      ]],
      ['Proof and stories', [
        ['One hour later… pizza', 3], 'Hundreds of millions of calls', '10 million hours of dubbing', 'HeyGen, Retell, LiveKit', 'The chart, no legend',
        'A creator’s first dub', 'Someone gets a voice back', 'A game with 400 voices', 'The team at one table', 'Blind test, real people',
        '50% off or a year free', 'First year, in calls', 'The latency graph', 'A teacher in 5 languages', 'The crew eats the pizza', 'Invoice, before and after',
      ]],
    ),
    chats: [{ by: 3, text: 'ok these four are it', at: 9.6 }, { by: 1, text: 'and the pizza has to actually arrive', at: 6.6 }],
  }),
  ads: {
    brand: 'Fish Audio', site: 'FISH.AUDIO', results: '~190 results', initial: 'F', logo: `${D}mark.webp`, dir: D,
    ads: [
      { src: 'f-8.5', text: 'Fish Audio is cloning my voice in real time.', head: 'The launch film', when: '28 Jul 2026', len: '2:23' },
      { src: 'f-46.5', text: '“Holaaa, Tony’s Pizza.”', head: 'The pizza order', when: '29 Jul 2026', len: '0:45' },
      { src: 'f-99.5', text: '1/6th the cost of ElevenLabs.', head: 'The bars', when: '30 Jul 2026', len: '0:10' },
      { src: 'f-52.5', text: 'It answers in 0.42 seconds. Cut for 6.', head: 'How fast', when: '29 Jul 2026', len: '0:06' },
      { src: 'f-20.5', text: 'Nobody in this shot is talking.', head: 'The voice', when: '31 Jul 2026', len: '0:15' },
      { src: 'f-118', text: '1 month free of S2.1 Pro. 48 hours only.', head: 'The offer', when: '28 Jul 2026', len: '0:12', off: true },
      { src: 'f-84', text: '“Is that Shijia, like S-H-I-J-I-A?”', head: 'It spells it', when: '1 Aug 2026', len: '0:18' },
      { src: 'f-136.3', text: 'One hour later…', head: 'The pizza arrives', when: '2 Aug 2026', len: '0:08', off: true },
      { src: 'f-27', text: 'Fast and accurate. 240 ms.', head: 'The chart', when: '30 Jul 2026', len: '0:15' },
      { src: 'f-107', text: 'Rissa on the first year. The vertical cut.', head: 'The founder', when: '3 Aug 2026', len: '0:40' },
      { src: 'f-58.5', text: 'Everyone orders at once.', head: 'The team', when: '4 Aug 2026', len: '0:20', off: true },
      { src: 'f-142.8', text: 'S2.1 Pro. Available now.', head: 'The end card', when: '5 Aug 2026', len: '0:06' },
    ],
  },
  mac: {
    label: 'A MacBook at 2am, six launch ideas in Figma, five crossed out; a cartoon “One hour later” card arrives on Slack, joins the pizza call idea on the board, and the two become the Fish Audio launch',
    lines: [
      [0.2, 8.6, 'Say you’re at 2am workshopping the Fish Audio launch.'],
      [8.8, 13.8, 'Someone on your team drops a cartoon card in Slack: “One hour later…”'],
      [13.8, 17.8, 'You laugh, then you stop. It only works if something actually turns up.'],
      [22, 26.4, 'You connect it to the live phone call you had earlier,'],
      [27, 35.8, 'and that becomes the launch: the AI takes a pizza order on camera, and an hour later, there’s pizza.'],
    ],
    story: {
      wall: 'Fish Audio S2.1. Six ideas on the wall',
      ideas: [
        { title: 'A day without speaking', note: 'The founder’s clone does every meeting.', media: { play: 'Documentary reference' } },
        { title: 'What it costs', note: 'True, but nobody shares a bar chart.', media: { bars: [['$100', 'per 1M characters, theirs', 1], ['$15', 'ours', 0.15]] } },
        { title: 'Let the clone say it', note: 'This could be the opening line.', media: { quote: 'We’ve raised $52 million.' } },
        { title: 'Swap places', note: 'The voice stays, the people move. Good start, no ending.', media: { pic: f(20.5) } },
        { title: 'One big offer', note: 'A month free, bigger than the frame. Then what?', media: { pic: f(118) } },
        { title: 'A live phone call', note: 'No script. Someone rings, the AI picks up.', media: { pic: f(41) } },
      ],
      close: 'That could work… but who picks up?',
      slack: { channel: '#launch-fishaudio', said: 'This is the ending', url: 'one-hour-later.gif' },
      link: { pic: `${D}ref.webp`, head: 'One hour later…', by: 'The cartoon card', url: 'one-hour-later.gif', page: 'One hour later…', sub: 'Everybody already knows this one' },
      whatIf: 'What if we order a pizza, and it comes?',
      sum: [{ pic: f(41), cap: 'The live call' }, { pic: `${D}ref.webp`, cap: 'The ending' }],
      film: f(46.5),
      launch: 'The AI takes a real pizza order on camera. One hour later, there’s pizza.',
    },
  },
  edit: editOf(D),
  founder: { name: 'Rissa Cao', role: 'CEO', initial: 'R', photo: `${D}founder.webp` },
  team: ['Owen Hale', 'Julia Lindqvist'],
  wall: wallOf(f, [46.5, 8.5, 136.3, 52.5, 20.5, 95.8], ['moodboard', 'gimbal-walk', 'phone-piano', 'table-cards', 'sketch', 'sticky-path']),
  shots: shotsOf('fishaudio', [
    ['Nobody', 'An empty room, a laptop already open.'], ['Rissa', 'Walks in, sits. Shijia makes coffee.'], ['Five seconds', 'The ring fills up, word by word.'],
    ['Gone', 'Rissa gets up. The voice carries on.'], ['The swap', 'They trade places. No lips move.'], ['240 ms', 'One chart, glass over the room.'],
    ['S2.1 Pro', 'The name, in the air. They sit down.'], ['Shijia', '“Sure, let’s order some pizza.”'], ['Tony’s Pizza', 'The call, as a script.'],
    ['0.42 s', 'How fast it answers. Never explained.'], ['Everyone', 'Four orders, all at once.'], ['Read back', 'Four pizzas, no mistakes.'],
    ['S-H-I-J-I-A', 'It spells the name.'], ['The two', '“Pretty cool, right?”'], ['The cost', 'Four bars. The short one is ours.'],
    ['The offer', '1 month free, too big for the frame.'], ['One hour later', 'The cartoon card. Two seconds.'], ['The pizza', 'Pull back: the set, the rig, us.'],
  ]),
};
