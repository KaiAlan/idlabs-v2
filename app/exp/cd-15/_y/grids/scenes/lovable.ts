import { jamOf } from '../../cd-3/cd14-jam-data';
import type { Scenes } from './types';

const L = '/assets/cd14-grids/sm/lovable/', CD = '/assets/cd14-grids/sm/ours/', f = (t: number) => `${L}f-${t}.webp`;

export const LOVABLE: Scenes = {
  dir: L,
  day1: { src: `${L}day1.webp`, alt: 'Three people on a curved blue sofa, talking the launch through over a laptop and notes' },
  brief: { launch: '2025-07-23', wall: ['#ff8a3d', '#f0529c', '#3f5be0'], face: [0.5, 0.33, 1.8] },
  line: {
    pick: [2, 3, 6, 7, 10, 12, 13, 15, 17, 18],
    acts: [['The hook', 0], ['One sentence, live', 3], ['The offer', 9]],
    why: 'Open on the money, then stop talking and build something everyone pays for, live. The tweet proves someone already did it. The offer lands once you believe it.',
  },
  jam: jamOf({
    file: 'Lovable Agent — Launch', title: 'Lovable Agent storyboard workshop',
    label: 'rebuild DocuSign from one prompt, the cease and desist tweet, $200M in the first five seconds, $100 in credits for a quote',
    kept: ['Rebuild DocuSign, live', 'The cease & desist tweet', '$200M, first 5 seconds', 'Quote it, get $100'],
    plan: [
      { title: 'Product features', x: 20, y: 50, w: 300, h: 240, tint: '#fff4d6', ideas: [
        'It plans before it builds', 'Reads your whole codebase', 'Searches the web itself', 'Fixes its own errors', 'Errors down 91%',
        'Stripe in one sentence', 'Emails that really send', 'Publish button, live site', 'GitHub sync', 'Visual edits',
        'Chat mode vs Agent mode', 'Attach a screenshot', 'Custom domains', 'Supabase login', 'Undo any change',
        'Remix a project', 'Works on your phone', 'Security scan', 'Dark mode, one prompt', 'Usage-based pricing',
      ] },
      { title: 'Hooks and openings', x: 340, y: 50, w: 320, h: 160, tint: '#fde3dc', ideas: [
        '“Meet the last engineer”', ['$200M raised, first 5 seconds', 3], 'Cold open: a blank prompt', '$100M ARR in 8 months',
        'Faster than OpenAI, Cursor, Wiz', 'Anton says one sentence', 'Error screen, full volume', 'Type first, talk later', '“What would you build?”',
        'Start with the finished app', 'A countdown from 60', 'The founder on a sofa',
      ] },
      { title: 'Agent at work', x: 680, y: 50, w: 300, h: 240, tint: '#e6f6ee', ideas: [
        'The task tree, growing', 'Error detected, fixed', 'One prompt, no cuts', 'Split: chat and preview', 'It reads the Stripe docs',
        'Timer in the corner', 'Zoom into one task', 'Old Lovable vs new', 'Two bars, no axis', 'It asks a question back',
        'Code scrolling, fast', 'Preview pops in', 'Camera rides the tree', 'It tests the button', 'Ten tasks in parallel',
        'Green ticks, one by one', 'It says “Finished”', 'Sound of keys, then none', 'Hold on the thinking', 'A bug left in, on purpose',
      ] },
      { title: 'Apps to rebuild', x: 20, y: 310, w: 230, h: 270, tint: '#dff0fd', ideas: [
        ['Rebuild DocuSign, live, one prompt', 1], 'Calendly in a minute', 'A CRM for a barber', 'Notion, but for one team', 'Airbnb for boats',
        'Expense tool, live', 'A bakery’s order page', 'Typeform clone', 'Your gym’s booking app', 'An invoice maker',
        'Tinder for dog walks', 'A school timetable', 'Trello from memory', 'A wedding site', 'Menu for a food truck', 'Rebuild our own site',
      ] },
      { title: 'Viral stunts', x: 270, y: 395, w: 460, h: 185, tint: '#f1e9fe', ideas: [
        ['Quote the post, get $100 in credits', 4], 'Build an app in an elevator', 'Replies become apps', 'A billboard you can prompt',
        '100 apps in 100 minutes', 'A taxi driver ships a SaaS', 'Grandma’s first startup', 'Live-build a rival’s site', 'Prompt from a surfboard',
        'Hackathon, no developers', 'Best reply gets built', 'Launch an app mid-flight', 'Mystery prompt in a box', 'App store in a day',
        'A prompt on a T-shirt', 'Street: “what do you need?”', 'Built before Anton sits down', 'The intern vs the agent', 'One app a day, July',
        'A vending machine for apps', 'Anton answers every DM', 'Twitch chat builds it', 'Office with no engineers', 'Bet: done by lunch',
      ] },
      { title: 'Proof and stories', x: 750, y: 310, w: 230, h: 270, tint: '#fff1e0', ideas: [
        ['The cease & desist tweet, on screen', 2], 'QuickTables’ revenue', 'A nurse who shipped', 'Two brothers, one app', 'The edtech in Brazil',
        'First customer’s call', 'A teacher’s homework app', 'Read real error tickets', 'Founders on a wall', 'Before/after inboxes',
        'A letter, read out loud', 'The $15B on screen', 'Reply guys, quoted', 'Their first $1', 'The team at dinner', 'A lawyer reacts',
      ] },
    ],
    chats: [{ by: 3, text: 'ok these four are it', at: 9.6 }, { by: 1, text: 'DocuSign one is the whole film', at: 6.6 }],
  }),
  ads: {
    brand: 'Lovable', site: 'LOVABLE.DEV', results: '~260 results', initial: 'L', logo: '/assets/cd14-grids/sm/lovable/mark.webp', dir: L,
    ads: [
      { src: 'f-4.8', text: 'Introducing Lovable Agent.', head: 'The launch film', when: '23 Jul 2025', len: '1:48' },
      { src: 'f-24', text: '“Build me a document signing app like DocuSign.”', head: 'One prompt', when: '24 Jul 2025', len: '0:30' },
      { src: 'f-7.4', text: 'Introducing Agent. Cut for 6 seconds.', head: 'The title card', when: '23 Jul 2025', len: '0:06' },
      { src: 'f-72', text: 'QuickTables, built on Lovable.', head: 'Built with Lovable', when: '28 Jul 2025', len: '0:15' },
      { src: 'f-33.6', text: 'It plans, then it builds. Cut for 30 seconds.', head: 'Agent at work', when: '25 Jul 2025', len: '0:30' },
      { src: 'f-62.4', text: '“I got a cease and desist from DocuSign.”', head: 'The tweet', when: '26 Jul 2025', len: '0:20', off: true },
      { src: 'f-9.6', text: 'Anton on what Agent does. The vertical cut.', head: 'The founder', when: '24 Jul 2025', len: '0:40' },
      { src: 'f-98', text: 'You’ve got $100 in credits.', head: 'The offer', when: '29 Jul 2025', len: '0:10', off: true },
      { src: 'f-56', text: 'A signing app, from one sentence.', head: 'The app it built', when: '27 Jul 2025', len: '0:24' },
      { src: 'f-88.8', text: 'Old Lovable vs new Lovable.', head: 'Fewer errors', when: '30 Jul 2025', len: '0:12', off: true },
      { src: 'f-52.8', text: 'Error detected. Finished.', head: 'It fixes itself', when: '31 Jul 2025', len: '0:15' },
      { src: 'f-75', text: 'Real apps, real revenue. Cut for Reels.', head: 'Built with Lovable', when: '1 Aug 2025', len: '0:20', off: true },
    ],
  },
  mac: {
    label: 'A MacBook at 2am, six launch ideas in Figma, five crossed out; a tweet about a cease and desist from DocuSign arrives on Slack, joins the sixth idea on the board, and the two become the Lovable Agent launch',
    lines: [
      [0.2, 8.6, 'Say you’re at 2am workshopping the Lovable Agent launch.'],
      [8.8, 13.8, 'Someone on your team drops a tweet in Slack: “I got a cease and desist from DocuSign for my free SaaS.”'],
      [13.8, 17.8, 'They’d built their own DocuSign. “Turns out not that hard.”'],
      [22, 26.4, 'You connect it to the live build idea you had earlier,'],
      [27, 35.8, 'and that becomes the launch: one sentence, and Lovable builds a DocuSign while you watch.'],
    ],
    story: {
      wall: 'Lovable Agent. Six ideas on the wall',
      ideas: [
        { title: 'A day with a first-time founder', note: 'Follow one person from idea to first customer.', media: { play: 'Documentary reference' } },
        { title: 'Old Lovable vs new Lovable', note: 'True, but nobody shares a bar chart.', media: { bars: [['100%', 'of the errors, before', 1], ['9%', 'of them, with Agent', 0.09]] } },
        { title: 'Open letter to developers', note: 'This could be the opening line.', media: { quote: 'Faster than OpenAI, Cursor and Wiz.' } },
        { title: 'The team at dinner', note: 'Open on the whole team round one table. Warm, no product.', media: { pic: '/assets/cd14-grids/sm/ours/lovable-fundraise.webp' } },
        { title: 'One big title card', note: 'Full bleed colour, one word. Then what?', media: { pic: f(7.4) } },
        { title: 'Build an app live', note: 'One prompt, no cuts. It plans, breaks, fixes and ships.', media: { pic: f(33.6) } },
      ],
      close: 'That could work… but what does it build?',
      slack: { channel: '#launch-lovable', said: 'Do check out this tweet', url: 'x.com/AzianMike' },
      link: { pic: `${L}ref.webp`, head: 'I got a cease and desist from DocuSign', by: 'Michael Luo · @AzianMike', url: 'x.com/AzianMike', page: 'I got a cease and desist from DocuSign for my free SaaS.', sub: 'Michael Luo · @AzianMike' },
      whatIf: 'What if the agent builds a DocuSign?',
      sum: [{ pic: f(33.6), cap: 'The live build' }, { pic: `${L}ref.webp`, cap: 'The story' }],
      film: f(24),
      launch: 'One sentence, and Lovable builds a DocuSign while you watch.',
    },
  },
  // (the ruler in the cut runs on the film's seconds: $1.8B at 0:02, the title at 0:07, closer on Anton at 0:10)
  edit: { film: { name: 'edit-cut', dir: L, to: 5.35, webm: true }, cues: [['0:02', 0.492], ['0:07', 0.776], ['0:10', 0.947]] },
  founder: { name: 'Anton Osika', role: 'CEO', initial: 'A', photo: `${L}founder.webp` },
  team: ['Jack Rowan', 'Nico Ferrara'],
  wall: [
    [`${CD}idlabs-table-cards.webp`, f(24), `${CD}idlabs-keyboard.webp`],
    [f(79.2), `${CD}idlabs-sketch.webp`, f(56)],
    [`${CD}idlabs-sticky-path.webp`, f(7.4), `${CD}idlabs-gimbal-walk.webp`],
    [f(98), `${CD}idlabs-moodboard.webp`, f(9.6)],
  ],
  shots: [
    [0, 'The number', '“We have raised $200M.”'], [3, 'The second number', 'At a valuation of $1.8B, on the other side.'], [6, 'Title card', 'Introducing Agent. Two seconds, gone.'],
    [9, 'Closer', 'B cam. The heart lamp stays in shot.'], [14, 'The name', 'DocuSign. Nobody expects us to say it.'], [16, 'How big', '$15B company, 6,700 employees.'],
    [19, 'The prompt', 'Typed live, at real speed.'], [23, 'One sentence', '“Build me a document signing app like DocuSign.”'], [26, 'The plan', 'Chat on the left, the work on the right.'],
    [30, 'The tree', 'It gathers, searches, builds. The camera follows.'], [49, 'The error', 'It breaks, then it fixes itself.'], [54, 'The app', 'Sign documents, clicked through.'],
    [59, 'The tweet', '“I got a cease and desist from DocuSign.”'], [64, 'The letter', 'The real one. Hold for two seconds.'], [69, 'QuickTables', 'Someone real built this. The line goes up.'],
    [78, 'Back to Anton', 'Wide, one take.'], [83, 'The chart', 'Two bars, no axis, no legend.'], [95, 'The offer', '$100 in credits if you quote it.'],
  ],
};
