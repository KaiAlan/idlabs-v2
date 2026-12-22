// Checks /exp/cd-14's FigJam ideas board (Cd14Jam; docs/superpowers/plans/2026-12-22-figjam-ideas-board.md) on the dev
// server. Run: set -a; source .env.local; set +a; node scripts/check-cd14-jam.mjs   (BASE=http://localhost:3000 by default)
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:3000';
const fails = [];
const ok = (cond, what) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${what}`); if (!cond) fails.push(what); };

const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto(`${BASE}/exp/unlock`);
await p.evaluate((pw) => { const f = document.querySelector('form'); if (f) { f.querySelector('input').value = pw; f.requestSubmit(); } }, process.env.EXP_PASSWORD);
await p.waitForTimeout(2500);

const open = async (q = '') => {
  await p.goto(`${BASE}/exp/cd-14${q}`, { waitUntil: 'load', timeout: 180000 });
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tv-done'), null, { timeout: 180000 });
};
// the deck's first card, its line in: scrolled to gently, as a reader would
const toCard = async () => {
  await p.evaluate(() => window.__lenis.scrollTo(13600, { immediate: true, force: true }));
  await p.waitForTimeout(1500);
  for (let y = 13800; y <= 15300; y += 300) { await p.evaluate((y) => window.__lenis.scrollTo(y, { duration: 0.4, force: true }), y); await p.waitForTimeout(700); }
  await p.waitForTimeout(1500);
};
const beat = () => p.evaluate(() => document.querySelector('.cd14-jam')?.dataset.beat ?? null);

await open();
await toCard();
ok(await p.evaluate(() => !!document.querySelector('.cd14-jam')), 'the FigJam board is on the first card');
// (the stickies are drawn on a canvas: their count from the board, the canvas drawn on)
const nn = await p.evaluate(() => +(document.querySelector('.cd14-jam')?.dataset.notes ?? 0));
ok(nn >= 100 && nn <= 140, `100–140 stickies (${nn})`);
ok(await p.evaluate(() => { const c = document.querySelector('.cd14-jam-paper'); if (!c || !c.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 400) if (d[i]) n++; return n > 100; }), 'the paper is drawn on');
const who = await p.evaluate(() => [...document.querySelectorAll('.cd14-jam-cursor')].map((c) => c.textContent.trim()));
ok(['Charlie', 'Leo', 'Sam', 'Nina'].every((n) => who.some((w) => w.includes(n))) && who.length === 4, `four cursors, Charlie, Leo, Sam, Nina (${who.join(', ')})`);

// the loop: every beat within 16s, and back to fill after keep
const seen = [];
const t0 = Date.now();
while (Date.now() - t0 < 18000) { const b2 = await beat(); if (b2 && seen[seen.length - 1] !== b2) seen.push(b2); await p.waitForTimeout(150); }
ok(['fill', 'vote', 'cut', 'keep'].every((x) => seen.includes(x)), `all four beats played (${seen.join(' → ')})`);
const k = seen.indexOf('keep');
ok(k >= 0 && seen.slice(k + 1).includes('fill'), 'it loops: fill again after keep');

// asleep once two of the deck's cards are over it: the clock stopped (scrolled on until they are; the deck holds the
// first card a while, so not a fixed distance)
for (let y = 16000; y <= 30000; y += 1000) {
  await p.evaluate((y) => window.__lenis.scrollTo(y, { duration: 0.6, force: true }), y);
  await p.waitForTimeout(1800);
  if (await p.evaluate(() => { const c = [...document.querySelectorAll('.cd10 .cd10-card')]; return c.findIndex((x) => x.hasAttribute('data-now')) >= 2; })) break;
}
await p.waitForTimeout(1000);
ok(await p.evaluate(() => document.querySelector('.cd14-jam')?.hasAttribute('data-asleep')), 'asleep when covered or off screen');
const b1 = await beat(); await p.waitForTimeout(3000); const b3 = await beat();
const clock1 = await p.evaluate(() => document.querySelector('.cd14-jam')?.dataset.t);
await p.waitForTimeout(1000);
const clock2 = await p.evaluate(() => document.querySelector('.cd14-jam')?.dataset.t);
ok(b1 === b3 && clock1 === clock2, 'its clock stopped while asleep');

// back: from the first beat
await p.evaluate(() => window.__lenis.scrollTo(15300, { duration: 0.6, force: true }));
let first = null;
// (it wakes on 'blank', the board cleared, then its first frame sets 'fill': the first beat past blank counts)
for (let i = 0; i < 40 && !first; i++) { await p.waitForTimeout(100); if (!(await p.evaluate(() => document.querySelector('.cd14-jam')?.hasAttribute('data-asleep')))) { const bt = await beat(); if (bt !== 'blank') first = bt; } }
ok(first === 'fill', `back on it: starts again from fill (${first})`);

// the old board kept
await open('?ideas=board');
ok(await p.evaluate(() => !!document.querySelector('.cd12-i') && !document.querySelector('.cd14-jam')), '?ideas=board: the old board, not the new one');

await b.close();
console.log(fails.length ? `\n${fails.length} FAILED` : '\nALL PASS');
process.exit(fails.length ? 1 : 0);
