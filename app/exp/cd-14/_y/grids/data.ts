/* /exp/cd-14-launch-grids (2026-12-22, the user: the 2-month board for each of our other launches, everything in a grid
   from that launch's own film). Stills, sketches and clips are pulled from each launch's film (its X post) into
   public/assets/cd14-grids/<slug>/; what goes in the scenes: scenes/<slug>.ts. Deel's grid is the Akai
   launch (Deel's product); its Snoop Dogg and Arsenal ideas are from the user's brief. */

export type Launch = {
  slug: string;
  brand: string;
  what: string;
  views: string;
  /** the on-set clip: an existing behind-the-scenes clip in /assets/cd, or the film's own set shot */
  set: string;
};

export const LAUNCHES: Launch[] = [
  {
    slug: 'lovable', brand: 'Lovable', what: 'Agent launch', views: '20M+',
    set: '/assets/cd14-grids/lovable/set',
  },
  {
    slug: 'akai', brand: 'Deel', what: 'Akai launch', views: '2.0M+',
    set: '/assets/cd/akai-bts',
  },
  {
    slug: 'matic', brand: 'Matic', what: 'Launch', views: '134M',
    set: '/assets/cd/matic-bts',
  },
  {
    slug: 'fishaudio', brand: 'Fish Audio', what: 'Seed raise', views: '16.2M',
    set: '/assets/cd/fishaudio-rig',
  },
  {
    slug: 'pocketfm', brand: 'Pocket FM', what: 'Product launch', views: '40.3M+',
    set: '/assets/cd/pocketfm-pitch',
  },
  {
    slug: 'playerzero', brand: 'PlayerZero', what: 'Enterprise product launch', views: '9.2M',
    set: '/assets/cd/playerzero-grey',
  },
];
