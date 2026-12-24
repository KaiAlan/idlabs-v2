import { at, own, Page, Sheet, type Own } from './kit';

const A = 'akai';

export const AKAI_OWN: Own = {
  // (the film's workflow at 1:16, the steps as named there, the longer middle of it left out)
  // (the user, 2026-12-24: too much interface, then too much founder: what comes before a launch) our team rehearsing, the first shot drawn then filmed; the set’s props and colours; one line of the film; a pencil page
  ads: <Sheet k={2} name="ow-photo" label="In our studio before the shoot: rehearsing the camera move, script in hand"><img src={`${own(A)}rehearse.webp`} alt="" /></Sheet>,
  line: <Sheet k={7} name="ak-line" label="The film, 0:08: “$140M in 90 days?” “Yeah.”"><h3>$140M in 90 days?</h3><h3 {...at(0.7)}>Yeah.</h3></Sheet>,
  call: <Sheet k={1} name="ak-pair" label="The first shot of the film: as we drew it, and as it was shot"><img src={`${own(A)}drawn.webp`} alt="" /><img src={`${own(A)}shot.webp`} alt="" {...at(0.5)} /></Sheet>,
  jam: <Sheet k={5} name="ow-photo" label="The lower half of a pencil storyboard page: the camera’s angle on the founder and the glass chart, and “90 days”"><img src={`${own(A)}angle.webp`} alt="" /></Sheet>,
  mac: (
    <Sheet k={6} name="ak-props" label="A moodboard for the set: globe lamps, plants, books, a red rug, and the colours taken from them">
      {['lamps', 'plants', 'books', 'rug'].map((n) => <img key={n} src={`${own(A)}${n}.webp`} alt="" loading="lazy" />)}
      <p>{['#f6e3b4', '#6f8f4e', '#24382f', '#5b1f2b', '#b794ff'].map((c, i) => <i key={c} {...at(0.2 + i * 0.12)}><u style={{ background: c }} /></i>)}</p>
    </Sheet>
  ),
  aha: (
    <Sheet k={3} name="ak-190" label="The aha, a line of the film: this agent alone saves us $190K in employee time per year">
      <p>This agent alone saves us</p><h3 {...at(0.3)}>$190K</h3><p>in employee time per year.</p>
    </Sheet>
  ),
  board: (
    <Sheet k={8} name="ak-pages" label="Eight of the launch’s pencil storyboard pages, the iceberg the largest">
      {['15', '05', '02', '17', '07', '09', '13', '19'].map((n) => <Page key={n} slug={A} n={n} />)}
    </Sheet>
  ),
};
