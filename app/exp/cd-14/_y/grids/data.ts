/* /exp/cd-14-launch-grids (2026-12-22, the user: the 2-month board for each of our other launches, everything in a grid
   from that launch's own film). Stills, sketches and clips are pulled from each launch's film (its X post) into
   public/assets/cd14-grids/<slug>/; the kept ideas and the cues are that film's own beats. Deel's grid is the Akai
   launch (Deel's product); its Snoop Dogg and Arsenal ideas are from the user's brief. */

export type Launch = {
  slug: string;
  brand: string;
  what: string;
  views: string;
  /** the ideas kept on the board: the film's real hooks */
  kept: [string, string, string, string];
  /** what the inspiration was, in the creative director's note */
  insp: string;
  /** three cues flagged on the edit's timeline */
  cues: [string, string][];
  /** the on-set clip: an existing behind-the-scenes clip in /assets/cd, or the film's own set shot */
  set: string;
  second: boolean;
};

export const LAUNCHES: Launch[] = [
  {
    slug: 'lovable', brand: 'Lovable', what: 'Agent launch', views: '20M+',
    kept: ['Build DocuSign, live', 'The cease & desist', '$200M in 5 seconds', '$100 in credits'],
    insp: 'a cease & desist tweet → the whole story',
    cues: [['0:00', '$200M'], ['0:24', 'live build'], ['1:00', 'the tweet']],
    set: '/assets/cd14-grids/lovable/set', second: false,
  },
  {
    slug: 'akai', brand: 'Deel', what: 'Akai launch', views: '2.0M+',
    kept: ['Snoop Dogg cameo', 'Arsenal match day', '$140M ARR in 90 days', 'Automation guarantee'],
    insp: 'the iceberg: the work nobody sees',
    cues: [['0:04', '$140M?'], ['1:24', '$190K saved'], ['2:56', 'guarantee']],
    set: '/assets/cd/akai-bts', second: true,
  },
  {
    slug: 'matic', brand: 'Matic', what: 'Launch', views: '134M',
    kept: ['“Hey Matic”, 75 languages', 'Unsupervised, at home', 'Your data never leaves', 'Free cleaning, SF & NYC'],
    insp: 'WIRED gave it 10/10 → put the review in',
    cues: [['0:00', '$115M'], ['0:36', 'Hey Matic'], ['1:52', 'SF & NYC']],
    set: '/assets/cd/matic-bts', second: false,
  },
  {
    slug: 'fishaudio', brand: 'Fish Audio', what: 'Seed raise', views: '16.2M',
    kept: ['The voice takes over', 'A live pizza order', '1/6th the cost', '1 month free'],
    insp: 'order a pizza on camera, unscripted',
    cues: [['0:04', 'handover'], ['0:40', 'Tony’s Pizza'], ['2:04', '1 month free']],
    set: '/assets/cd/fishaudio-rig', second: true,
  },
  {
    slug: 'pocketfm', brand: 'Pocket FM', what: 'Product launch', views: '40.3M+',
    kept: ['The first trillionaire', '“You said AI 8 times”', 'A billion-dollar IP', 'Can I buy a country?'],
    insp: 'a boardroom, and one investor who won’t stop',
    cues: [['0:00', 'trillionaire'], ['1:08', 'one year'], ['2:40', 'live demo']],
    set: '/assets/cd/pocketfm-pitch', second: true,
  },
  {
    slug: 'playerzero', brand: 'PlayerZero', what: 'Enterprise product launch', views: '9.2M',
    kept: ['Ping-pong: write, test', 'The orange ball', 'Minutes, not a QA team', 'The world-model globe'],
    insp: 'a ping-pong table → write / test / write',
    cues: [['0:00', 'used to be'], ['0:08', 'the table'], ['1:04', 'world model']],
    set: '/assets/cd/playerzero-grey', second: false,
  },
];
