import { jamOf } from '../../cd-3/cd14-jam-data';
import { dirOf, editOf, planOf, shotsOf, wallOf, type Scenes } from './types';

const D = dirOf('matic'), f = (t: number) => `${D}f-${t}.webp`;

export const MATIC: Scenes = {
  dir: D,
  brief: { launch: '2026-08-13', wall: ['#e9d3ae', '#5f9186', '#173b3a'], face: [0.535, 0.35, 1.45] },
  line: {
    pick: [3, 4, 5, 7, 8, 10, 12, 14, 17, 18],
    acts: [['Nine years', 0], ['Just ask it', 2], ['The proof', 8]],
    why: 'Nine years on plinths, then a kid spills milk. From there nobody explains anything: people ask and it does it. WIRED says the rest.',
  },
  zoom: { set: 1.27 },
  // the documentary, 2:07 (its subtitle taken off)
  day1: { src: `${D}day1.webp`, alt: 'Mehul, Matic’s co-founder, in the workshop, pointing a Matic robot at a spill on the floor' },
  jam: jamOf({
    file: 'Matic Cues — Launch', title: 'Matic Cues storyboard workshop',
    label: '“Follow me” in one take, nine years of robots on plinths, a real spill, WIRED’s ten out of ten',
    kept: ['“Follow me”, one take', 'WIRED’s 10 out of 10', 'Nine years on plinths', 'Free cleaning, SF & NYC'],
    plan: planOf(
      ['Product features', [
        'Point at a spill', '“Hey Matic”', '75 languages', 'Sees a wire, goes round', 'Eyes, front and rear',
        'Mops and vacuums', 'Never sends your data', 'Works unsupervised', 'Knows rug from wood', 'Quiet enough for a nap',
        'Maps the home in 3D', 'Hears you across the room', 'Climbs onto the carpet', 'Follows you, room to room', 'It empties nothing on you',
        'Big wheels', 'One bag, sealed', 'No app needed', 'Square, for corners', 'Goes under the sofa',
      ]],
      ['Hooks and openings', [
        '“We’ve raised $115 million”', ['Nine years of robots, on plinths', 3], 'Cold open: milk, slow motion', 'Start in the dark, lights up',
        'The kid looks guilty', 'Robot’s eye view', 'Nobody talks for 10 seconds', 'A robot walks on stage', '“It’s listening”',
        'The first prototype, sparking', 'Open on the crumbs', 'Someone says sorry to it',
      ]],
      ['Robot at home', [
        'Real spill, one take', 'Drop a cable in its path', 'The dog digs up the plant', 'Grandpa: “yo, Matic”', 'It waits at the door',
        'Toys everywhere, it copes', 'Lens macro: the eyes', 'The rug at golden hour', 'Family on the sofa', 'It parks by the dog',
        'Point, no words', 'Spanish, then Hindi', 'Glass door, reflection', 'Clean floor, bare feet', 'Hold on the empty room',
        'It turns when called', 'Shadow under the table', 'The kid tries it alone', 'A spill behind its back', 'It leaves before guests',
      ]],
      ['Who asks it', [
        ['“Follow me”, all in one take', 1], 'A chef mid-service', 'New parents, 4am', 'A kid with a secret', 'Grandpa, his own way',
        'A wedding morning', 'Roommates blaming it', 'A dog walker', 'The neighbour, jealous', 'A tired nurse',
        'Someone on crutches', 'A magician', 'Two languages, one home', 'A clean freak', 'A painter', 'A whole kindergarten',
      ]],
      ['Viral stunts', [
        ['Free home cleaning, SF & NYC', 4], 'Matic on the subway', 'Clean Times Square', 'Robot vs a food fight',
        'Glitter. All of it.', 'A robot in a museum', 'World’s dirtiest carpet', 'A frat house, Sunday', '1,000 toddlers, one Matic',
        'It cleans our set, live', 'Race an old round one', 'Spill a whole latte tower', 'A vacuum’s retirement party', 'It opens for a DJ',
        'Coffee shop, closing time', 'Parade of prototypes', 'Popcorn cinema, after', 'Clean a stranger’s flat', 'Rice, in every corner',
        'Sleepover, the morning after', 'A red carpet, literally', 'Follow me, across a city', 'Matic at a car wash', 'A confetti cannon',
      ]],
      ['Proof and stories', [
        ['WIRED’s 10 out of 10, on screen', 2], 'Families’ own messages', 'The engineers’ first map', 'The 2018 prototype', 'A review, read out loud',
        'Customers name theirs', 'The wall of love notes', 'Nine years in one cut', 'Why it’s square', 'The lab at midnight',
        'What Mehul’s home looks like', 'Data stays on the robot', 'The founders’ garage', 'The one that failed', 'Steve Jobs’ line, at the end', 'A home with three dogs',
      ]],
    ),
    chats: [{ by: 3, text: 'ok these four are it', at: 9.6 }, { by: 1, text: 'real milk or we don’t shoot it', at: 6.6 }],
  }),
  ads: {
    brand: 'Matic', site: 'MATICROBOTS.COM', results: '~140 results', initial: 'm', dir: D,
    ads: [
      { src: 'f-5.8', text: 'Nine years. One robot.', head: 'The launch film', when: '13 Aug 2026', len: '2:04' },
      { src: 'f-33', text: '“Follow me.” And it does.', head: 'Follow me', when: '14 Aug 2026', len: '0:15' },
      { src: 'f-22.5', text: 'Point at the spill. That’s it.', head: 'The spill', when: '14 Aug 2026', len: '0:10' },
      { src: 'f-106', text: '“The best robot vacuum we’ve tested.”', head: 'WIRED, 10 out of 10', when: '16 Aug 2026', len: '0:12' },
      { src: 'f-60', text: '“Yo, Matic.” Anyone can ask.', head: 'Grandpa', when: '18 Aug 2026', len: '0:08' },
      { src: 'f-72.5', text: 'Hey Matic, in 75 languages.', head: 'Any language', when: '17 Aug 2026', len: '0:20', off: true },
      { src: 'f-91', text: 'Your data is secure. It never leaves the robot.', head: 'Privacy', when: '20 Aug 2026', len: '0:15' },
      { src: 'f-86', text: 'The dog did it.', head: 'The plant', when: '19 Aug 2026', len: '0:06', off: true },
      { src: 'f-41', text: 'We gave it eyes and ears.', head: 'How it sees', when: '21 Aug 2026', len: '0:18' },
      { src: 'f-103', text: 'Families love Matic.', head: 'Love letters', when: '22 Aug 2026', len: '0:15', off: true },
      { src: 'f-97', text: 'It lives here too. Cut for Reels.', head: 'The sofa', when: '23 Aug 2026', len: '0:20' },
      { src: 'f-121', text: 'maticrobots.com', head: 'The end card', when: '24 Aug 2026', len: '0:06', off: true },
    ],
  },
  mac: {
    label: 'A MacBook at 2am, six launch ideas in Figma, five crossed out; WIRED’s ten out of ten review of Matic arrives on Slack, joins the sixth idea on the board, and the two become the Matic Cues launch',
    lines: [
      [0.2, 8.6, 'Say you’re at 2am workshopping the Matic Cues launch.'],
      [8.8, 13.8, 'Someone on your team drops WIRED’s review in Slack: ten out of ten, best robot vacuum they’ve tested.'],
      [13.8, 17.8, 'So nobody needs to be told it cleans.'],
      [22, 26.4, 'You connect it to the “just ask it” idea you had earlier,'],
      [27, 35.8, 'and that becomes the launch: stop selling a vacuum. Say “follow me” and let it follow.'],
    ],
    story: {
      wall: 'Matic Cues. Six ideas on the wall',
      ideas: [
        { title: 'Nine years in the lab', note: 'Every prototype, in order. Beautiful, but slow.', media: { play: 'Documentary reference' } },
        { title: 'Languages it speaks', note: 'True, but nobody shares a bar chart.', media: { bars: [['75', 'languages, Matic', 1], ['0', 'for the old ones', 0.03]] } },
        { title: 'Open on the raise', note: 'This could be the opening line.', media: { quote: '$115 million, and nine years.' } },
        { title: 'The dog did it', note: 'A family, a plant, a golden retriever. Then what?', media: { pic: f(86) } },
        { title: 'Eyes and ears', note: 'Macro on the cameras. Feels like a spec sheet.', media: { pic: f(41) } },
        { title: 'Just ask it', note: 'No app, no buttons. Someone talks, it listens.', media: { pic: f(20) } },
      ],
      close: 'That could work… but what do you ask it?',
      slack: { channel: '#launch-matic', said: 'Ten out of ten', url: 'wired.com' },
      link: { pic: `${D}ref.webp`, head: 'Review: Matic Robot Vacuum', by: 'WIRED · Gear', url: 'wired.com', page: '“This is the best robot vacuum we’ve tested, and it scored a rare 10 out of 10.”', sub: 'WIRED · 3 May 2025' },
      whatIf: 'What if we never mention cleaning?',
      sum: [{ pic: f(20), cap: 'Just ask it' }, { pic: `${D}ref.webp`, cap: 'The review' }],
      film: f(33),
      launch: 'Say “follow me”, walk off, and the robot follows. One take.',
    },
  },
  edit: editOf(D),
  founder: { name: 'Mehul Nariyawala', role: 'Co-founder', initial: 'M', photo: `${D}founder.webp` },
  team: ['Sam Whitlock', 'Max Adler'],
  wall: wallOf(f, [5.8, 33, 22.5, 60, 86, 41], ['sketch', 'phone-piano', 'keyboard', 'miniature', 'table-cards', 'gimbal-walk']),
  shots: shotsOf('matic', [
    ['Lights up', 'A dark stage, nine years of robots.'], ['The number', '$115,000,000, on the cloth.'], ['Every version', '2018 to now, lit one by one.'],
    ['The name', 'Close. The logo sits on the wall.'], ['Pull focus', 'The kid. The milk.'], ['Listening', 'It hears. Floor level.'],
    ['The spill', 'Real milk, one take, no CG.'], ['Follow me', 'The host walks off. It follows.'], ['The living room', 'Rug, toys, sun.'],
    ['Eyes and ears', 'Macro lens, thin labels.'], ['The wire', 'It sees it land and goes around.'], ['Grandpa', '“Yo, Matic.”'],
    ['75 languages', 'Two words either side of the face.'], ['The dog', 'Digs up the plant. Unscripted.'], ['Your data', 'The words part with the door.'],
    ['The family', 'And the robot, next to the dog.'], ['WIRED', '10 out of 10. Let them read it.'], ['The floor', 'The url as big as the robot.'],
  ]),
};
