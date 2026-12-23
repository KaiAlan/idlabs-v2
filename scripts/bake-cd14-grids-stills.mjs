/* /exp/cd-14-launch-grids: two sets of pictures, taken off the page itself (npm run dev on :3000), into public/assets/cd14-grids/sm/<launch>/:
     ads.webp        the Ads Library's feed, one round of it (the page scrolls the picture, not some 700 elements)
     m/<tile>.webp   each scene, finished (as for reduced motion), for phones
   Again after a scene or its content changes, feeds first:
     node --env-file=.env.local scripts/bake-cd14-grids-stills.mjs ads|stills [launch ...]
   One tile only: TILES=1 before it. */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ALL = ['lovable', 'akai', 'matic', 'fishaudio', 'pocketfm', 'playerzero'];
const [what, ...some] = process.argv.slice(2);
const TILES = process.env.TILES?.split(',') ?? [0, 1, 2, 4, 5, 6, 7, 8, 10];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2.5, reducedMotion: 'reduce' });
  await page.goto(`http://localhost:3000/exp/cd-14-launch-grids${what === 'ads' ? '?live' : ''}`, { waitUntil: 'domcontentloaded' });
  const gate = page.locator('input[type=password]');
  if (await gate.count()) { await gate.first().fill(process.env.EXP_PASSWORD); await gate.first().press('Enter'); }
  await page.locator('.lg-grid').first().waitFor();
  if (what === 'ads' && !page.url().includes('live')) await page.goto('http://localhost:3000/exp/cd-14-launch-grids?live', { waitUntil: 'domcontentloaded' });
  for (const slug of some.length ? some : ALL) {
    const dir = `public/assets/cd14-grids/sm/${slug}/`, grid = page.locator('.lg-grid').nth(ALL.indexOf(slug));
    mkdirSync(`${dir}m`, { recursive: true });
    await grid.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await grid.locator('.lg-scene').first().waitFor();
    await page.waitForFunction((el) => [...el.querySelectorAll('img')].every((i) => i.complete), await grid.elementHandle());
    await page.waitForTimeout(3500);
    if (what === 'ads') {
      const feed = grid.locator('.cd12-a-grid');
      await feed.evaluate((el) => {
        [...el.children].slice(el.children.length / 2).forEach((c) => c.remove());
        // only the feed, on its own grey, with nothing round it to show at the edges
        const grey = getComputedStyle(el.closest('.cd12-a')).backgroundColor, tile = el.closest('.lg-tile');
        tile.style.zIndex = 99; [...tile.parentElement.children].forEach((c) => { if (c !== tile) c.style.opacity = 0; });
        el.style.boxShadow = `0 0 0 40px ${grey}`; el.style.background = grey;
        for (let p = el.parentElement; !p.matches('.lg-grid'); p = p.parentElement) { p.style.overflow = 'visible'; p.style.clipPath = 'none'; p.style.boxShadow = 'none'; }
      });
      await page.waitForTimeout(400);
      await sharp(await feed.screenshot()).resize({ width: 640 }).webp({ quality: 72, effort: 6 }).toFile(`${dir}ads.webp`);
    } else for (const k of TILES) {
      await sharp(await grid.locator(`.lg-tile[style*="--k:${k};"], .lg-tile[style$="--k:${k}"], .lg-tile[style*="--k: ${k};"]`).first().locator('.lg-in').screenshot()).resize(480, 270, { fit: 'cover' }).webp({ quality: 70, effort: 6 }).toFile(`${dir}m/${k}.webp`);
    }
  }
} finally { await browser.close(); }
