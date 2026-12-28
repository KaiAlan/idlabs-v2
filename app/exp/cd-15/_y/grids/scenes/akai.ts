import { jamOf } from '../../cd-3/cd14-jam-data';
import { dirOf, editOf, planOf, shotsOf, wallOf, type Scenes } from './types';

const D = dirOf('akai'), f = (t: number) => `${D}f-${t}.webp`;

export const AKAI: Scenes = {
  dir: D,
  brief: { launch: '2026-09-21', wall: ['#b79cff', '#7a4fe0', '#2a1470'], face: [0.56, 0.33, 1.6] },
  line: {
    pick: [1, 2, 4, 7, 10, 11, 13, 16, 17, 18],
    acts: [['The mistake', 0], ['The work nobody sees', 3], ['The guarantee', 9]],
    why: 'Start with the wrong number and correct it on set. Show 1,200 people doing one task, then what is under the water. End on a promise you can hold us to.',
  },
  day1: { src: `${D}day1.webp`, alt: 'Two people talking in armchairs by a big loft window, laptops and coffee on the table' },
  jam: jamOf({
    file: 'Deel Akai — Launch', title: 'Akai storyboard workshop',
    label: 'a Snoop Dogg cameo, an Arsenal match day, the $140M corrected on set, a thousand hours or your money back',
    kept: ['Snoop Dogg cameo', '“Shouldn’t you say $140M?”', 'Arsenal match day', '1,000 hours or a refund'],
    plan: planOf(
      ['Product features', [
        'It watches you work once', 'Records screen and voice', 'Builds the workflow itself', 'Gong to Salesforce, alone', 'Sees every network request',
        'Fixes its own steps', 'Learns from every run', '200 people, one agent', 'Edit it in plain words', 'Audit logs',
        'Permissions per person', 'Adherence up to 98%', 'Cheaper on every run', 'Connects to SAP', 'Runs at 3am',
        'Guardrails, on screen', 'Contextual memory', 'Health scores', 'One click: automate this', 'Works with Ramp and Stripe',
      ]],
      ['Hooks and openings', [
        '“I stopped hiring”', ['“Shouldn’t you say $140M?”', 2], 'Cold open: lights still up', '$140M ARR in 90 days',
        'Someone hands Alex a tablet', 'Same headcount, twice the work', 'The take that went wrong', 'Clapperboard, then the number', '“Are you serious?”',
        'Start on the empty chair', 'A resignation letter, from a task', 'The curve, no words',
      ]],
      ['Agent at work', [
        'The workflow tree, growing', 'Wall of 1,200 cursors', 'One recording, no cuts', 'It asks a teammate', 'Transcript to CRM, live',
        'A step fails, then heals', 'The green ticks pile up', 'Pull back: thousands of them', 'Before and after, one desk', 'A counter: hours saved',
        'Zoom into one request', 'It writes to the lead', '“Added step 4”', 'Split: person and agent', 'Ten tabs become none',
        'The rep never opens it', 'A Friday, given back', 'The agent’s first day', 'Hold on the record button', 'It says “live on next run”',
      ]],
      ['Work to automate', [
        ['Snoop Dogg cameo, on payroll', 1], 'Reimbursements', 'Vendor onboarding', 'Chasing documents', 'Contract redlining',
        'Friday reconciliation', 'Leave approvals', 'Bank verification', 'Renewal tracking', 'Security reviews',
        'Payroll entry', 'Compliance filings', 'Expense receipts', 'Interview scheduling', 'Month-end close', 'Copy, paste, repeat',
      ]],
      ['Viral stunts', [
        ['1,000 hours, or a full refund', 4], 'A funeral for the spreadsheet', 'Burn a filing cabinet', 'Race: agent vs 100 people',
        'Hire the agent on LinkedIn', 'A billboard of one form', 'Automate a stranger’s job', 'Office with one chair', 'The world’s longest invoice',
        'An agent gets a payslip', 'Alex does payroll by hand', 'Livestream month-end', 'A desk dropped at sea', 'Queue round the block, for a form',
        'Paper mountain in Times Sq', 'The intern who never left', 'Pay people to do nothing', 'Copy-paste championship', 'A museum of manual work',
        '600 empty chairs', 'Shred every checklist', 'Karaoke, terms and conditions', 'One form, 1,200 signatures', 'Pigeons deliver invoices',
      ]],
      ['Proof and stories', [
        ['Arsenal match day, one agent', 3], '“The worst part of my job”', 'The Slack thread, read out', '10,000+ agents', '250,000+ cases',
        '1,000,000+ hours saved', 'One agent saves $190K', 'The ops lead’s Friday', 'A finance team at 5pm', 'The rep who got lunch',
        'Forward deployed engineers', 'The first agent, still running', 'We used it before we sold it', 'A regulator’s inbox', 'The people behind it', 'What everyone hated most',
      ]],
    ),
    chats: [{ by: 3, text: 'ok these four are it', at: 9.6 }, { by: 1, text: 'leave the mistake in, it’s the hook', at: 6.6 }],
  }),
  ads: {
    brand: 'Akai by Deel', site: 'AKAI.RUN', results: '~310 results', initial: 'A', logo: `${D}mark.webp`, dir: D,
    ads: [
      { src: 'f-5', text: '“Shouldn’t you say 140 million dollars?”', head: 'The launch film', when: '21 Sep 2026', len: '3:18' },
      { src: 'f-88', text: 'One agent. $190K in employee time, every year.', head: 'One agent', when: '22 Sep 2026', len: '0:15' },
      { src: 'f-118.5', text: 'What others automate, and what is under it.', head: 'The iceberg', when: '23 Sep 2026', len: '0:20' },
      { src: 'f-45.5', text: '1,200 people. The same task. Ten times a day.', head: 'The cursors', when: '22 Sep 2026', len: '0:12' },
      { src: 'f-191.5', text: 'A thousand hours in 30 days, or a full refund.', head: 'The guarantee', when: '25 Sep 2026', len: '0:10' },
      { src: 'f-24.5', text: 'Alex on why Deel built it. The vertical cut.', head: 'The founder', when: '24 Sep 2026', len: '0:45', off: true },
      { src: 'f-32', text: 'Press record. Do the work once.', head: 'How it learns', when: '26 Sep 2026', len: '0:30' },
      { src: 'f-172', text: '1,000,000+ hours saved.', head: 'The count', when: '28 Sep 2026', len: '0:06', off: true },
      { src: 'f-76', text: 'Anyone on the team can add a step.', head: 'The workflow', when: '27 Sep 2026', len: '0:24' },
      { src: 'f-132', text: '“Where should we start?”', head: 'The question', when: '29 Sep 2026', len: '0:08', off: true },
      { src: 'f-96.5', text: 'Thousands of agents, one pull back.', head: 'At scale', when: '30 Sep 2026', len: '0:15' },
      { src: 'f-176', text: 'A dedicated team, from day one.', head: 'The engineers', when: '1 Oct 2026', len: '0:20', off: true },
    ],
  },
  mac: {
    label: 'A MacBook at 2am, six launch ideas in Figma, five crossed out; a Slack thread about the jobs people hate arrives, joins the iceberg idea on the board, and the two become the Akai launch',
    lines: [
      [0.2, 8.6, 'Say you’re at 2am workshopping Deel’s Akai launch.'],
      [8.8, 13.8, 'Someone on your team drops a thread in Slack: “What do you hate most about your job?”'],
      [13.8, 17.8, 'Nobody says the big stuff. It’s vendor forms, receipts, a Friday lost to matching transactions.'],
      [22, 26.4, 'You connect it to the iceberg you had earlier,'],
      [27, 35.8, 'and that becomes the launch: don’t automate the tip, start with the work nobody sees.'],
    ],
    story: {
      wall: 'Akai. Six ideas on the wall',
      ideas: [
        { title: 'A day with the ops team', note: 'Follow one invoice from inbox to paid.', media: { play: 'Documentary reference' } },
        { title: '1,200 people vs one agent', note: 'True, but it reads like a layoff.', media: { bars: [['1,200', 'people, before', 1], ['1', 'agent, now', 0.05]] } },
        { title: 'Open letter to CFOs', note: 'This could be the opening line.', media: { quote: '$140M in 90 days. No new headcount.' } },
        { title: 'The mistake on set', note: 'Alex says the wrong number. Someone walks in.', media: { pic: f(5) } },
        { title: 'One big number', note: 'Full screen, one count. Then what?', media: { pic: f(88) } },
        { title: 'The iceberg', note: 'Everyone automates the tip. The work is underneath.', media: { pic: f(118.5) } },
      ],
      close: 'That could work… but what’s under the water?',
      slack: { channel: '#launch-akai', said: 'Read these replies', url: '#what-do-you-hate-most' },
      link: { pic: `${D}ref.webp`, head: 'What do you hate most about your job?', by: 'A thread from Deel’s team', url: 'slack.com', page: '“I lost most of Friday reconciling Ramp, Airwallex, Adyen and Stripe.”', sub: 'Tom, 10:27 AM' },
      whatIf: 'What if their answers are the iceberg?',
      sum: [{ pic: f(118.5), cap: 'The iceberg' }, { pic: `${D}ref.webp`, cap: 'The thread' }],
      film: f(142),
      launch: 'Start with the repetitive work under the water, one iceberg for every team.',
    },
  },
  edit: editOf(D),
  founder: { name: 'Alex Bouaziz', role: 'CEO', initial: 'A', photo: `${D}founder.webp` },
  team: ['Luke Brandt', 'Nora Whitfield'],
  wall: wallOf(f, [118.5, 5, 45.5, 88, 142, 16], ['sticky-path', 'moodboard', 'table-cards', 'keyboard', 'gimbal-walk', 'sketch']),
  shots: shotsOf('akai', [
    ['On the set', 'Lights in shot. The film hasn’t started yet.'], ['The interruption', '“Shouldn’t you say 140?”'], ['The number', '$140M in ARR, read twice.'],
    ['Take two', 'Now for real, with the curve behind.'], ['The name', 'Say it once. The mark, then gone.'], ['Record', 'Do the work once. It learns.'],
    ['The cursors', '1,200 people, one task.'], ['Ten times a day', 'Pull back until they fill the frame.'], ['Connections', 'Gong, SAP, Salesforce. Tick, tick.'],
    ['The team', 'Anyone can add a step, in plain words.'], ['$190K', 'One agent. Count it up.'], ['Then multiply', 'Thousands of them, same pull back.'],
    ['The iceberg', 'What others automate, and what’s under it.'], ['The question', '“Where should we start?”'], ['More icebergs', 'Recruiting, vendors. Start at the bottom.'],
    ['The thread', '“What do you hate most about your job?”'], ['The count', '10,000. 250,000. 1,000,000+.'], ['The guarantee', 'A thousand hours, or a full refund.'],
  ]),
};
