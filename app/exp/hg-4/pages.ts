import { PIC } from './pics';

/* The six pages in the folder: the client's fourth fold, word for word (Notion; the same as PARTS in ../hg/HgOwn.tsx), and what lies with each
   (scripts/bake-hg4-pics.mjs makes the pictures). set: how the words are laid out (setPage in Folder.tsx); card: which paragraph is on a card of its own instead,
   where there is room for one. on: what lies on the page, the top one first: which, its middle from the page's top left corner (644 by 904), its turn in degrees,
   and how big; tall: the same on a phone, where the words take more room. pics: what comes out from behind it. */
type Name = keyof typeof PIC;
export type Lying = [name: Name, x: number, y: number, turn: number, size?: number];
export type Page = { set: 'talk' | 'list' | 'tree' | 'index'; title: string; text: ['p' | 'li', string][]; card?: number; on: Lying[]; tall: Lying[]; pics: Name[] };
export const PAGES: Page[] = [
  {
    set: 'talk',
    title: 'Set product marketing goals directly with founders',
    text: [
      ['p', 'Say you’re launching a new version of Lovable. You get on a call with the founder, Anton, and align on 1,000 new paying customers in 30 days. You even fly down to SF or Sweden, if required.'],
      ['p', 'Founders hand you the product their whole company spent the last six months building, and the company’s trajectory is determined by the goals you define and own.'],
    ],
    on: [['clip', 196, 232, -4], ['ticket', 202, 550, -4, 0.94], ['lovable', 330, 352, -2, 1.06]],
    tall: [['lovable', 336, 360, -2, 0.98]],
    pics: ['dinner', 'board', 'session'],
  },
  {
    set: 'list',
    title: 'Come up with the launch plan that will drive 1,000 new customers and $5M+ in sales',
    text: [
      ['p', 'Work backwards from Lovable’s launch goal. For eg: 1,000 paying customers means roughly 10M views. So you:'],
      ['li', 'Align with Anton on a killer launch offer users can’t refuse eg: free month of Pro for the first 1,000 sign-ups.'],
      ['li', 'Lock the storyboard for the main launch video 3 weeks out, so production has time to get every frame right.'],
      ['li', 'Source and brief 150 coder/solo founder creators 2 weeks before launch'],
      ['li', 'Plan for 200 assets made by Lovable’s own employees'],
    ],
    on: [['strip', 330, 618, -3], ['clip', 206, 734, 5], ['offer', 158, 800, -4], ['label', 512, 838, 2], ['storyboard', 352, 712, 1.6, 1.12]],
    tall: [],
    pics: ['call', 'assets', 'gantt'],
  },
  {
    set: 'tree',
    title: 'Manage budgets north of $1M',
    text: [
      ['p', 'A million dollars to play with. Ideas in the room can range from'],
      ['li', 'Let’s get Charlie Puth to make a beat live with the product'],
      ['li', 'What if we got Messi to explain multi-agent AI using a passing move?'],
      ['li', 'We need to put up 1,000 billboards across the country by next week'],
      ['li', 'What if we giveaway a porche as a product challenge?'],
      ['li', 'Let’s make someone the official ice cream taster for Snoop Dogg’s ice cream brand'],
    ],
    on: [['sd', 172, 764, -7], ['strip', 420, 512, 3], ['porsche', 392, 628, 2.4, 1.05]],
    tall: [['sd', 330, 790, -5, 0.8]],
    pics: ['beat', 'pitch', 'call'],
  },
  {
    set: 'talk', card: 1,
    title: 'Determine variables only controlled by the founder to make trajectory changing decisions for the whole company',
    text: [
      ['p', 'For Icon’s launch, we told them to change their price from $29 to $999. It was an AI ad platform, and people pay thousands of dollars for ads every month. We knew you could charge for the value the tool is creating instead of charging the standard base SaaS fee. They reached $4M ARR in 30 days.'],
      ['p', 'Matic Robots wanted to announce voice as a new feature. We convinced them to relaunch the entire product with voice at its centre instead, and got 300 of their own customers to post about it on launch day. Matic did $4M in sales the next month, and $3M the month after.'],
    ],
    on: [['arr', 530, 530, -5], ['clip', 530, 632, 3], ['matic', 396, 742, 1.4], ['robot', 240, 540, -2.5, 1.14]],
    tall: [],
    pics: ['founder', 'set', 'grade'],
  },
  {
    set: 'tree',
    title: 'Assemble and lead your own team',
    text: [
      ['p', 'You put together your own launch team, hiring whoever the launch needs externally: a film crew in SF, motion designers, or the right creators depending on the type of launch.'],
      ['li', 'One day you’re running storyboard working sessions with creative directors to align on the main features that go into the launch. Using your sense for virality and business to know which creative decisions will get the launch 10M views and 1,000 customers, and which won’t.'],
      ['li', 'Work with the asset team to extrapolate the aha features from the launch video into 100+ unique assets, each one geared to sell.'],
      ['li', 'Mobilise 500 employee creators and 1,000+ external creators.'],
      ['li', 'Work with the tech team to build the dashboards that track directly attributable SQOs.'],
      ['li', 'Work with the ads team to set the strategy, and change demographics, creatives or use cases mid-launch if something isn’t working.'],
    ],
    on: [['clip', 88, 548, 3], ['calendar', 150, 632, -4, 0.8], ['clip', 188, 772, -5], ['org', 270, 822, -1.5, 0.72]],
    tall: [],
    pics: ['session', 'edit', 'call'],
  },
  {
    set: 'index',
    title: 'Creative and execution freedom to do whatever it takes to win',
    text: [
      ['li', 'You’re in the dashboard figuring out why “we almost shut down” outperformed the funding announcement 4:1, and rebuilding the rest of the campaign around it.'],
      ['li', 'You’re arguing the demo link needs to be in the first tweet, not the second. The second performs 400% worse.'],
      ['li', 'You’re in the Meta Ads Library pulling every ad the client has ever run, cross-referencing them with their top organic posts to find which narratives actually converted, and turning those into 40 new assets.'],
      ['li', 'You’re reviewing 30 assets two days before launch and killing anything generic before it ships.'],
      ['li', 'You’re asking their VP of Sales for three call recordings to find when customers had a jaw-dropping reaction — then building the launch video around it.'],
    ],
    on: [['calls', 186, 794, -5, 0.8], ['strip', 440, 728, -4], ['cards', 446, 796, 3, 0.84]],
    tall: [],
    pics: ['edit', 'grade', 'assets'],
  },
];
