/* /exp/cd-14-launch-grids (2026-12-22, the user: the 2-month board for each of our other launches, everything in a grid
   from that launch's own film). Stills, sketches and clips are pulled from each launch's film (its X post) into
   public/assets/cd14-grids/<slug>/; what goes in the scenes: scenes/<slug>.ts. Deel's grid is the Akai
   launch (Deel's product); its Snoop Dogg and Arsenal ideas are from the user's brief. */

export type Launch = {
  slug: string;
  brand: string;
  what: string;
  views: string;
  /** the on-set clip, without its extension (.webm, .mp4, and the .webp still) */
  set: string;
};

export const LAUNCHES: Launch[] = [
  {
    slug: 'lovable', brand: 'Lovable', what: 'Agent launch', views: '20M+',
    // (2026-12-23, the user) a recreated set, made in Higgsfield, not footage from the shoot; the film's own shot is still at lovable/set
    set: '/assets/cd14-grids/sm/lovable/onset',
  },
  {
    slug: 'akai', brand: 'Deel', what: 'Akai launch', views: '2.0M+',
    // (2026-12-23, the user) a recreated set, made in Flow and Higgsfield, not footage from the shoot; the film's own opening is still at /assets/cd/akai-bts (zoom 1.25)
    set: '/assets/cd14-grids/sm/akai/onset',
  },
  {
    slug: 'matic', brand: 'Matic', what: 'Launch', views: '134M',
    // the real shoot: 7.1s to 13.8s of /assets/cd/matic-bts
    set: '/assets/cd14-grids/sm/matic/onset',
  },
  {
    slug: 'fishaudio', brand: 'Fish Audio', what: 'Seed raise', views: '16.2M',
    set: '/assets/cd14-grids/sm/fishaudio/onset',
  },
  {
    slug: 'pocketfm', brand: 'Pocket FM', what: 'Product launch', views: '40.3M+',
    // (2026-12-23, the user) a recreated set, made in Higgsfield, not footage from the shoot; the film's own shot is still at /assets/cd/pocketfm-pitch
    set: '/assets/cd14-grids/sm/pocketfm/onset',
  },
  {
    slug: 'playerzero', brand: 'PlayerZero', what: 'Enterprise product launch', views: '9.2M',
    // (2026-12-23, the user) a recreated set, made in Higgsfield, not footage from the shoot; the film's own shot is still at /assets/cd/playerzero-grey (zoom 1.14)
    set: '/assets/cd14-grids/sm/playerzero/onset',
  },
];
