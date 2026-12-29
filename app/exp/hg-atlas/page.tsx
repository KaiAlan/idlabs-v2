import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { NOINDEX } from '../../../components/seo';
import { Atlas, CITIES, Earned, Hours, Launch, Rates, STEP_FIGS, Stride, Third, Views, Words, Years } from './Figs';
import Stack from './Stack';
import './atlas.css';

/* /exp/hg-atlas (2026-12-29, from the user's six references): the Head of Growth page as sheets of paper, each laid on the last (Stack).
   The words are the client's Notion page as it stands and nothing else, no captions, notes or tables (the user: "keep copy very clean as
   in notion"); the detail is in the figures, drawn from the numbers in it (Figs). */

export const metadata: Metadata = { title: 'Head of Growth, atlas — Identity Labs', robots: NOINDEX };
export const viewport: Viewport = { themeColor: '#e6e3dc' };

/* a sheet; behind it, the edges of up to three before */
const Sheet = ({ n, id, className = '', children }: { n: number; id?: string; className?: string; children: ReactNode }) => (
  <section className={`at-sheet ${className}`} id={id}>
    {Array.from({ length: Math.min(3, n - 1) }, (_, i) => <i key={i} className="at-under" aria-hidden="true" />)}
    <div className="at-paper"><div className="at-body">{children}</div></div>
  </section>
);
const Fig = ({ children, wide }: { children: ReactNode; wide?: boolean }) => <figure data-fig="" className={wide ? 'wideplate' : undefined}>{children}</figure>;

const STEPS: [title: string, body: ReactNode][] = [
  ['Set product marketing goals directly with founders', <>
    <p>Say you’re launching a new version of Lovable. You get on a call with the founder, Anton, and align on 1,000 new paying customers in 30 days. You even fly down to SF or Sweden, if required.</p>
    <p>Founders hand you the product their whole company spent the last six months building, and the company’s trajectory is determined by the goals you define and own.</p></>],
  ['Come up with the launch plan that will drive 1,000 new customers and $5M+ in sales', <>
    <p>Work backwards from Lovable’s launch goal. For eg: 1,000 paying customers means roughly 10M views. So you:</p>
    <ul><li>Align with Anton on a killer launch offer users can’t refuse eg: free month of Pro for the first 1,000 sign-ups.</li><li>Lock the storyboard for the main launch video 3 weeks out, so production has time to get every frame right.</li><li>Source and brief 150 coder/solo founder creators 2 weeks before launch</li><li>Plan for 200 assets made by Lovable’s own employees</li></ul></>],
  ['Manage budgets north of $1M', <>
    <p>A million dollars to play with. Ideas in the room can range from</p>
    <ul><li>Let’s get Charlie Puth to make a beat live with the product</li><li>What if we got Messi to explain multi-agent AI using a passing move?</li><li>We need to put up 1,000 billboards across the country by next week</li><li>What if we giveaway a Porsche as a product challenge?</li><li>Let’s make someone the official ice cream taster for Snoop Dogg’s ice cream brand</li></ul></>],
  ['Determine variables only controlled by the founder to make trajectory changing decisions for the whole company', <>
    <p>For Icon’s launch, we told them to change their price from $29 to $999. It was an AI ad platform, and people pay thousands of dollars for ads every month. We knew you could charge for the value the tool is creating instead of charging the standard base SaaS fee. They reached $4M ARR in 30 days.</p>
    <p>Matic Robots wanted to announce voice as a new feature. We convinced them to relaunch the entire product with voice at its centre instead, and got 300 of their own customers to post about it on launch day. Matic did $4M in sales the next month, and $3M the month after.</p></>],
  ['Assemble and lead your own team', <>
    <p>You put together your own launch team, hiring whoever the launch needs externally: a film crew in SF, motion designers, or the right creators depending on the type of launch.</p>
    <ul><li>One day you’re running storyboard working sessions with creative directors to align on the main features that go into the launch. Using your sense for virality and business to know which creative decisions will get the launch 10M views and 1,000 customers, and which won’t.</li><li>Work with the asset team to extrapolate the aha features from the launch video into 100+ unique assets, each one geared to sell.</li><li>Mobilise 500 employee creators and 1,000+ external creators.</li><li>Work with the tech team to build the dashboards that track directly attributable SQOs.</li><li>Work with the ads team to set the strategy, and change demographics, creatives or use cases mid-launch if something isn’t working.</li></ul></>],
  ['Creative and execution freedom to do whatever it takes to win',
    <ul key="six"><li>You’re in the dashboard figuring out why “we almost shut down” outperformed the funding announcement 4:1, and rebuilding the rest of the campaign around it.</li><li>You’re arguing the demo link needs to be in the first tweet, not the second. The second performs 400% worse.</li><li>You’re in the Meta Ads Library pulling every ad the client has ever run, cross-referencing them with their top organic posts to find which narratives actually converted, and turning those into 40 new assets.</li><li>You’re reviewing 30 assets two days before launch and killing anything generic before it ships.</li><li>You’re asking their VP of Sales for three call recordings to find when customers had a jaw-dropping reaction — then building the launch video around it.</li></ul>],
];
const FOUND: [string, () => ReactNode, string][] = [
  ['Vijay', Words, '“Once a user dictates 4,000 words on Wispr flow, they’re retained for life. All their marketing decisions are downstream of this”'],
  ['Adam', Rates, '“Wispr Flow is 200% more accurate because unlike other speech-to-text tools it focuses more on zero edit rate as opposed to zero error rate”'],
  ['Sophia', Third, '“Akai’s whole GTM strategy was shaped by a $100K refund guarantee if Akai is not able to automate 30% of all F&A processes”'],
];
const RETURN = [
  'A decorated portfolio of orchestrating 20+ launches for some of the most exciting companies on earth',
  'Driven tens of millions in directly attributable revenue',
  'Direct relationships with the founders, investors and operators behind each launch',
  'An understanding of the business and growth engine deeper than any role can teach you, short of being the founder.',
  'Learn an undeniable skill: getting 10M views for any product. Any company will be happy to hire you if you can guarantee virality.',
];

export default function HeadOfGrowthAtlasPage() {
  preload('/experiment/fonts/season-mix-regular.otf', { as: 'font', type: 'font/otf', crossOrigin: '' });
  return (
    <main className="at">
      <Stack />
      <header className="at-nav">
        <a className="wordmark at-mark" href="/" aria-label="Identity Labs home"><span>Identity</span><span className="wm-space"> </span><em>Labs</em></a>
        <a className="at-join" href="#join">Join us</a>
      </header>
      <div className="at-stack">
        <Sheet n={1} className="at-cover">
          <h1>As a Head of Growth at Identity Labs, you will be forward-deployed in the fastest growing tech companies in the world, working directly with founders, to orchestrate company-defining launches that drive 10M+ views and $5M+ in sales.</h1>
          <Fig wide><Launch /></Fig>
        </Sheet>

        <Sheet n={2} className="at-world">
          <h2>We only work with category-defining companies</h2>
          <Fig wide><Atlas /></Fig>
          <p className="at-names">{CITIES.flatMap((c) => c.who).join(', ')}</p>
        </Sheet>

        <Sheet n={3}>
          <div className="at-two at-impact">
            <Fig><Views /></Fig>
            <div>
              <div><h2>We’re the only company in the world with the ability and track record to guarantee 10M views on any launch we do.</h2>
                <p className="at-lead at-said">So far, we’ve turned 1B+ views into $100M+ in directly attributable revenue for our clients.</p></div>
              <Fig><Earned /></Fig>
            </div>
          </div>
        </Sheet>

        {STEPS.map(([title, body], i) => {
          const F = STEP_FIGS[i];
          return (
            <Sheet key={title} n={i + 4}>
              <div className="at-two at-step">
                <div>{i === 0 && <h2>Founder level ownership to run launches end-to-end</h2>}<h3>{i + 1}. {title}</h3><div className="at-said">{body}</div></div>
                <Fig><F /></Fig>
              </div>
            </Sheet>
          );
        })}

        <Sheet n={10}>
          <h2>Counter-intuitive things our heads of growth have learned from running launches</h2>
          <div className="at-three at-found">{FOUND.map(([who, F, words]) => <article key={who}><Fig><F /></Fig><h3>{who}</h3><blockquote>{words}</blockquote></article>)}</div>
        </Sheet>

        <Sheet n={11}>
          <h2>This role isn’t for everyone, <span>it may require late nights, managing a team across multiple timezones, flights to SF on a few days’ notice.</span></h2>
          <Fig wide><Hours /></Fig>
          <div className="at-two"><p>We’re looking for people who can independently grow any business to $1M in under a year.</p><p>The kind of people who.. dare I say it.. have the dog in them</p></div>
        </Sheet>

        <Sheet n={12}>
          <h2>And in return, 2 years in this role will give you what takes most people 20</h2>
          <Fig wide><Years /></Fig>
          <ul className="at-three at-return">{RETURN.map((r) => <li key={r}>{r}</li>)}</ul>
        </Sheet>

        <Sheet n={13} id="join" className="at-end">
          <Fig><Stride /></Fig>
          <div><h2>Unleash the dog in you</h2><a className="at-go" href="/careers/head-of-growth">Join us</a></div>
        </Sheet>
      </div>
    </main>
  );
}
