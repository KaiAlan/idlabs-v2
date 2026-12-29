/* All that lies on and behind the pages of /exp/hg-4's folder (2026-12-29, the user's pictures: files in layers, a ring binder): real pictures as prints, and small objects made here. White and grey stock, black type and one blue ink, no stickers
   and no shade, so that it stays a file and not a scrapbook (the user). Every word on them is from that page's own copy (pages.ts), none is ours.
   One under the other in pics.webp, 640 by 480 each and stretched to that, a clear margin round each; prints the list for pages.ts.
   node scripts/bake-hg4-pics.mjs */
import { createRequire } from 'module';
import { readFileSync, writeFileSync } from 'fs';
const need = createRequire(import.meta.url), { chromium } = need('playwright'), sharp = need('sharp');
const A = 'public/assets/', G = A + 'cd14-grids/';
const img = (f) => `data:image/webp;base64,${readFileSync(f).toString('base64')}`;
const print = (f, w, h, at = 'center') => ({ w, h, html: `<div class="print"><img src="${img(f)}" style="object-position:${at}"></div>` });
const bars = (n, h, seed = 1) => { let x = 0, s = seed, o = ''; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const b = 1 + (s % 3); o += `<rect x="${x}" width="${b}" height="${h}"/>`; x += b + 1 + ((s >> 5) % 3); } return `<svg viewBox="0 0 ${x} ${h}" preserveAspectRatio="none" class="bars">${o}</svg>`; };
// a cassette: a pale shell, a black printed label with white type, sealed in a vacuum pouch (scripts/bake-hg4-pouch.py)
const pouch = (n) => ['back', 'film'].map((k) => `<img src="${img(`scripts/hg4/pouch-${k}-${n}.webp`)}" style="position:absolute;inset:0;width:100%;height:100%">`);
const cassette = (words, n) => { const [back, film] = pouch(n); return { w: 336, h: 246, html: `<div style="position:relative">${back}<svg viewBox="0 0 520 330" style="position:absolute;left:50px;top:48px;width:236px;height:150px;overflow:visible"><defs>
  <linearGradient id="cs" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#f4f5f7"/><stop offset=".55" stop-color="#e3e6e9"/><stop offset="1" stop-color="#c9ced3"/></linearGradient>
  <linearGradient id="lb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a1c1e"/><stop offset="1" stop-color="#08090a"/></linearGradient>
  <linearGradient id="gl" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#8f9aa3"/><stop offset=".45" stop-color="#d5dde2"/><stop offset="1" stop-color="#77828b"/></linearGradient>
  <radialGradient id="tp"><stop offset=".3" stop-color="#1c1a1a"/><stop offset=".96" stop-color="#121112"/><stop offset="1" stop-color="#575352"/></radialGradient>
  <radialGradient id="hb" cx=".4" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#dfe2e4"/><stop offset="1" stop-color="#9ba1a6"/></radialGradient>
  <radialGradient id="sc" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#a3a9ae"/><stop offset="1" stop-color="#5d6469"/></radialGradient>
  <pattern id="gr" width="17" height="17" patternUnits="userSpaceOnUse" x="38" y="24"><path d="M0 .5h17M.5 0v17" stroke="#fff" stroke-opacity=".13" fill="none"/></pattern>
  <clipPath id="wn"><rect x="202" y="140" width="116" height="52" rx="4"/></clipPath><clipPath id="lc"><rect x="34" y="20" width="452" height="224" rx="7"/></clipPath></defs>
  <path d="M14 1h492l13 13v302l-13 13H14L1 316V14z" fill="url(#cs)"/><path d="M14.500 2h491l12.500 12.500v301L505.500 328h-491L2 315.500v-301z" fill="none" stroke="#fff" stroke-width="2"/><path d="M2 316l12.500 12.500h491L518 316" fill="none" stroke="#7d868d" stroke-width="2"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M8 ${120 + i * 8}h15M497 ${120 + i * 8}h15" stroke="#87919a" stroke-width="2.200"/><path d="M8 ${122.200 + i * 8}h15M497 ${122.200 + i * 8}h15" stroke="#fff" stroke-width="1.400"/>`).join('')}
  <rect x="34" y="20" width="452" height="224" rx="7" fill="url(#lb)"/><rect x="34" y="20" width="452" height="224" rx="7" fill="url(#gr)"/>
  <g clip-path="url(#lc)" fill="none" stroke="#fff"><ellipse cx="260" cy="166" rx="214" ry="58" transform="rotate(-9 260 166)" stroke-opacity=".5" stroke-width="1.200"/><circle cx="452" cy="106" r="15" stroke-opacity=".6" stroke-width="1.200"/><path d="M56 206h22a7 7 0 0 1 7 7v22M84 207l-28 28" stroke-width="4" stroke-linecap="square"/></g>
  <circle cx="104" cy="222" r="0"/><circle cx="66" cy="152" r="3" fill="#fff"/>
  <text x="54" y="61" class="lab">${words[0]}</text><text x="54" y="93" class="lab">${words[1]}</text>
  <rect x="128" y="130" width="264" height="72" rx="36" fill="#dfe3e6"/><rect x="129" y="131" width="262" height="70" rx="35" fill="none" stroke="#fff" stroke-width="1.500"/><path d="M164 201h192a35 35 0 0 0 34-30" fill="none" stroke="#7f888f" stroke-width="1.500"/>
  <g clip-path="url(#wn)"><rect x="202" y="140" width="116" height="52" fill="url(#gl)"/><circle cx="165" cy="166" r="84" fill="url(#tp)"/><circle cx="355" cy="166" r="56" fill="url(#tp)"/><path d="M202 140h62l-30 52h-32z" fill="#fff" opacity=".18"/></g><rect x="202" y="140" width="116" height="52" rx="4" fill="none" stroke="#3a4046" stroke-width="1.600"/>
  ${[[165, 8], [355, 31]].map(([x, t]) => `<circle cx="${x}" cy="166" r="28" fill="#0e0f10"/><circle cx="${x}" cy="166" r="25" fill="url(#hb)"/><circle cx="${x}" cy="166" r="15.500" fill="#0c0d0e"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M${x - 2.4} 149.500h4.800v8l-2.400 2-2.400-2z" fill="#eef0f1" transform="rotate(${a + t} ${x} 166)"/>`).join('')}`).join('')}
  <path d="M108 329l12-60h280l12 60z" fill="#d4d9dd"/><path d="M108 329l12-60h280l12 60" fill="none" stroke="#838d95" stroke-width="1.800"/><path d="M121 271.500h278" stroke="#fff" stroke-width="2"/>
  ${[[150, 304, 9], [370, 304, 9], [204, 308, 6], [316, 308, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#15171a"/><path d="M${x - r} ${y}a${r} ${r} 0 0 0 ${2 * r} 0" fill="none" stroke="#fff"/>`).join('')}
  ${[[18, 259, 20], [502, 259, 65], [18, 311, 80], [502, 311, 5], [260, 288, 40]].map(([x, y, a]) => `<circle cx="${x}" cy="${y}" r="9" fill="#8b949b"/><circle cx="${x}" cy="${y}" r="7.400" fill="url(#sc)"/><path d="M${x - 4.6} ${y}h9.200M${x} ${y - 4.6}v9.200" stroke="#33393e" stroke-width="2" transform="rotate(${a} ${x} ${y})"/>`).join('')}</svg>${film}</div>` }; };
// a memory card, the camera kind (the user), in a pouch of its own shape: cut corner, a notch either side, the lock's slider, a printed label let into the shell
const SHELL = 'M10 1H190L239 50V92h-6v16h6V309a10 10 0 0 1-10 10H11a10 10 0 0 1-10-10V126h7V66H1V10a9 9 0 0 1 9-9z';
const sd = (words, n) => { const [back, film] = pouch(n); return { w: 214, h: 262, html: `<div style="position:relative">${back}<svg viewBox="0 0 240 320" style="position:absolute;left:44px;top:47px;width:126px;height:168px;overflow:visible"><defs>
  <linearGradient id="sh" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset=".5" stop-color="#dde1e5"/><stop offset="1" stop-color="#bfc6cc"/></linearGradient>
  <linearGradient id="lb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c1e20"/><stop offset="1" stop-color="#090a0b"/></linearGradient>
  <linearGradient id="sl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d969d"/><stop offset=".4" stop-color="#fdfdfe"/><stop offset="1" stop-color="#a5adb4"/></linearGradient>
  <pattern id="gr" width="13" height="13" patternUnits="userSpaceOnUse" x="20" y="62"><path d="M0 .5h13M.5 0v13" stroke="#fff" stroke-opacity=".13" fill="none"/></pattern><clipPath id="lc"><rect x="20" y="62" width="200" height="222" rx="6"/></clipPath>
  <filter id="mt" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="6"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .34  0 0 0 0 .38  0 .5 0 0 -.19"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge></filter></defs>
  <path d="M1 60h14v72H1z" fill="#3b4248"/><g filter="url(#mt)"><path d="${SHELL}" fill="url(#sh)"/></g>
  <path d="M2 64V11a8 8 0 0 1 8-8.500H189.500L237.500 50.500" fill="none" stroke="#fff" stroke-width="2.200"/><path d="M238 110V308a10 10 0 0 1-10 10H12a10 10 0 0 1-10-9" fill="none" stroke="#7a848c" stroke-width="2.200"/><path d="M239 92h-6v16h6M1 126h7V66" fill="none" stroke="#6d777f" stroke-width="1.400"/>
  <rect x="-1.500" y="72" width="9" height="25" rx="2" fill="url(#sl)" stroke="#5d676f" stroke-width=".9"/><path d="M0 79h6M0 84.500h6M0 90h6" stroke="#68727a" stroke-width="1.300"/>
  <path d="M22 16H182l28 28H22z" fill="#cfd5da" fill-opacity=".55"/><path d="M22 44V16H182l28 28" fill="none" stroke="#8b959d" stroke-width="1.300"/><path d="M22 45H211" stroke="#fff" stroke-width="1.500"/>${Array.from({ length: 6 }, (_, i) => `<path d="M34 ${21.500 + i * 3.600}h${132 + i * 3.600}" stroke="#96a0a8" stroke-width="1.200"/><path d="M34 ${22.800 + i * 3.600}h${132 + i * 3.600}" stroke="#fff" stroke-width=".9"/>`).join('')}
  <path d="M19 284V67a6 6 0 0 1 6-6H215" fill="none" stroke="#7a848c" stroke-width="1.800"/><path d="M221 66V279a6 6 0 0 1-6 6H26" fill="none" stroke="#fff" stroke-width="1.800"/>
  <rect x="20" y="62" width="200" height="222" rx="6" fill="url(#lb)"/><rect x="20" y="62" width="200" height="222" rx="6" fill="url(#gr)"/>
  <g clip-path="url(#lc)" fill="none" stroke="#fff"><ellipse cx="128" cy="224" rx="84" ry="30" transform="rotate(-14 128 224)" stroke-opacity=".55" stroke-width="1.200"/><circle cx="196" cy="193" r="10" stroke-opacity=".7" stroke-width="1.200"/><path d="M38 246h15a6 6 0 0 1 6 6v15M58 247l-21 21" stroke-width="3.400" stroke-linecap="square"/></g><circle cx="86" cy="215" r="2.600" fill="#fff"/>
  ${words.map((t, i) => `<text x="34" y="${91 + i * 27}" class="lab" style="font-size:21px">${t}</text>`).join('')}
  <path d="M84 301h72" stroke="#8b959d" stroke-width="5" stroke-linecap="round"/><path d="M84 302.500h72" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>${film}</div>` }; };
const MATIC = 'Matic Robots wanted to announce voice as a new feature. We convinced them to relaunch the entire product with voice at its centre instead, and got 300 of their own customers to post about it on launch day. Matic did $4M in sales the next month, and $3M the month after.';
const INK = '#2f4f8f';
// a torn edge, the same every time
const torn = (seed) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, p = []; for (let x = 0; x <= 100; x += 2.5) p.push(`${x}% ${(r() * 5).toFixed(2)}%`); for (let x = 100; x >= 0; x -= 2.5) p.push(`${x}% ${(100 - r() * 6).toFixed(2)}%`); return `polygon(${p.join(',')})`; };

const ALL = {
  // prints
  lovable: print(A + 'hg/lovable.webp', 440, 254), dinner: print(G + 'sm/lovable/own/x-dinner.webp', 205, 235), board: print(G + 'library/lovable/0-whole-board.webp', 300, 226),
  call: print(A + 'hg/call.webp', 300, 176), storyboard: print(A + 'hg/storyboard.webp', 440, 188), assets: print(A + 'hg/assets.webp', 300, 190), gantt: print(A + 'hg/gantt.webp', 300, 218),
  porsche: print(A + 'hg/porsche.webp', 420, 242), beat: print(G + 'sm/ours/idlabs-keyboard.webp', 280, 214), pitch: print(G + 'sm/ours/idlabs-football-pitch.webp', 280, 214),
  founder: print(A + 'hg/founder-film.webp', 330, 166), robot: print(A + 'hg/matic-robot.webp', 330, 162), set: print(A + 'hg/matic-set.webp', 300, 176),
  session: print(A + 'hg/session.webp', 300, 176), org: print(A + 'hg/org.webp', 360, 186), calendar: print(A + 'hg/calendar.webp', 220, 202),
  edit: print(A + 'hg/edit.webp', 300, 176), cards: print(G + 'sm/ours/idlabs-table-cards.webp', 260, 200), grade: print(G + 'sm/ours/idlabs-edit-grade.webp', 300, 176),
  // set product marketing goals: an air ticket
  ticket: { w: 296, h: 122, html: `<div class="pass"><div class="sheet"></div><svg class="wave" viewBox="0 0 296 122">${Array.from({ length: 15 }, (_, i) => `<path d="M0 ${30 + i * 4}${Array.from({ length: 12 }, (_, k) => `q12.500 ${(k % 2 ? 1 : -1) * (6 + i * 1.3)} 25 0`).join('')}"/>`).join('')}</svg>
    <div class="ink"><span style="left:18px;top:14px">FLY DOWN TO</span><b style="left:17px;top:42px">SF</b><span style="left:78px;top:55px">OR</span><b style="left:106px;top:42px">SWEDEN</b><i style="left:18px;top:94px;width:178px">${bars(74, 16, 7)}</i><span style="left:226px;top:14px">SF</span><span style="left:226px;top:27px">OR SWEDEN</span><i style="left:226px;top:48px;width:52px">${bars(20, 62, 31)}</i></div></div>` },
  // the launch plan: a torn slip, and a printed label
  offer: { w: 206, h: 150, html: `<div class="slip" style="clip-path:${torn(11)}"><div class="sheet"></div><div class="ink"><u>Launch offer</u><p>Free month of Pro</p><p>for the first</p><p>1,000 sign-ups</p></div></div>` },
  label: { w: 176, h: 78, html: `<div class="label"><div class="sheet"></div><div class="ink">${bars(44, 40, 23)}<span>200 ASSETS</span></div></div>` },
  // budgets
  sd: sd(['Charlie Puth:', 'a beat live', 'with the', 'product'], 'a'),
  // variables only the founder controls: the second story on a sheet of its own, a rubber stamp
  matic: { w: 372, h: 244, html: `<div class="letter"><div class="white"></div><div class="ink"><p>${MATIC}</p></div></div>` },
  arr: { w: 170, h: 100, html: `<svg viewBox="0 0 170 100" class="full"><g filter="url(#rubber)" fill="${INK}" stroke="none"><rect x="5" y="5" width="160" height="90" rx="4" fill="none" stroke="${INK}" stroke-width="3.200"/><rect x="11" y="11" width="148" height="78" rx="2" fill="none" stroke="${INK}" stroke-width="1"/><text x="85" y="53" class="st1">$4M ARR</text><path d="M22 62h126" stroke="${INK}"/><text x="85" y="80" class="st2">IN 3O DAYS</text></g></svg>` },
  // freedom
  calls: cassette(['Three call recordings', 'Jaw-dropping reaction'], 'b'),
  // what holds them
  strip: { w: 96, h: 32, html: '<div class="strip"></div>' },
  clip: { w: 34, h: 84, html: `<svg viewBox="0 0 68 168" class="full"><g fill="none" stroke-linecap="round"><path id="w" d="M20 52v78a15 15 0 0 0 30 0V30a20 20 0 0 0-40 0v100" stroke="#3b4146" stroke-width="6.5"/><path d="M20 52v78a15 15 0 0 0 30 0V30a20 20 0 0 0-40 0v100" stroke="#aab2b8" stroke-width="3.6"/><path d="M20 52v78a15 15 0 0 0 30 0V30a20 20 0 0 0-40 0v100" stroke="#fff" stroke-width="1.2" transform="translate(-.9 -.7)"/></g></svg>` },
};
// paper: its fibres, uneven tone and a worn edge; ink: type that did not take everywhere alike; rubber: a stamp pressed by hand
const FILTERS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="paper" x="-.02" y="-.02" width="1.040" height="1.040" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".018 .024" numOctaves="3" seed="8" result="b"/><feDisplacementMap in="SourceGraphic" in2="b" scale="1.200" xChannelSelector="R" yChannelSelector="G" result="s"/>
<feTurbulence type="fractalNoise" baseFrequency=".32 .5" numOctaves="4" seed="3" result="f"/><feDiffuseLighting in="f" surfaceScale=".16" diffuseConstant="1.120" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting><feBlend in="s" in2="l" mode="multiply" result="p"/>
<feColorMatrix in="b" values="0 0 0 0 .28  0 0 0 0 .31  0 0 0 0 .33  0 0 .28 0 -.10" result="t"/><feBlend in="t" in2="p" mode="multiply" result="q"/><feComponentTransfer in="q" result="r"><feFuncR type="linear" slope="1.030"/><feFuncG type="linear" slope="1.030"/><feFuncB type="linear" slope="1.030"/></feComponentTransfer><feComposite in="r" in2="s" operator="in"/></filter>
<filter id="fine" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="14"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .39  0 0 0 0 .43  0 0 .26 0 -.085"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge></filter>
<filter id="ink" x="-.02" y="-.02" width="1.040" height="1.040"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".7" result="d"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.200 0 0 0 2" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
<filter id="rubber" x="-.05" y="-.05" width="1.100" height="1.100"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="21" result="n"/><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="9" result="w"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1" result="d"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -5 0 0 0 3.250" result="m"/><feColorMatrix in="w" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -3 0 0 2.700" result="v"/><feComposite in="d" in2="m" operator="in" result="e"/><feComposite in="e" in2="v" operator="in"/></filter></defs></svg>`;
const css = `
@font-face{font-family:PM;src:url(data:font/woff2;base64,${readFileSync('public/fonts/ibm-plex-mono-latin-400-normal.woff2').toString('base64')})}
*{box-sizing:border-box;margin:0} body{background:transparent!important} .t{position:absolute;left:0;top:0;padding:8px} .t>*{width:100%;height:100%;display:block}
.t,.t *{font-family:PM;font-feature-settings:'ss01','ss02';font-weight:400;font-style:normal;text-decoration:none;letter-spacing:0} .full{overflow:visible}
.print{background:#fbfbfa;padding:7px} .print img{width:100%;height:100%;object-fit:cover;display:block}
.bars{fill:#1b2023;display:block;width:100%}
.sheet{position:absolute;inset:0;background:#e9ecec;filter:url(#paper)} .ink{position:absolute;inset:0;filter:url(#ink);color:#1b2023} .pass,.slip,.label,.card{position:relative}
.pass .sheet{background:linear-gradient(90deg,#0000 209px,#8e979a88 209px 210px,#0000 210px),linear-gradient(#aebcc4 0 6px,#0000 6px),#e4e8e9;border-radius:4px;box-shadow:inset 0 0 0 .7px #6f797c88} .pass{-webkit-mask:radial-gradient(circle 1.500px at 50% 50%,#0000 94%,#000) 207px 1px/5px 6px repeat-y,linear-gradient(#000 0 0) 0 0/207px 100% no-repeat,linear-gradient(#000 0 0) 100% 0/84px 100% no-repeat}
.wave{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#8fa3ae;stroke-width:.45;opacity:.55} .pass .ink>*{position:absolute;white-space:nowrap} .pass span{font-size:8.800px;letter-spacing:.04em} .pass b{font-size:28px;line-height:1;letter-spacing:-.02em} .pass i .bars{height:16px} .pass i:last-child .bars{height:58px}
.slip .sheet{background:linear-gradient(#0000 74px,#7b858822 74px 75px,#fff8 75px 76px,#0000 76px),#e3e6e6} .slip .ink{padding:22px 18px} .slip u{display:block;font-size:12.400px;padding-bottom:8px;margin-bottom:9px;border-bottom:1px dashed #1b2023} .slip p{font-size:12.400px;line-height:19px}
.label .sheet{border-radius:4px;background:#eceeee;box-shadow:inset 0 0 0 .7px #6f797c99} .label .ink{padding:9px 12px} .label .bars{height:38px} .label span{display:block;font-size:12px;letter-spacing:.17em;text-align:center;margin-top:5px}
.letter{position:relative} .white{position:absolute;inset:0;filter:url(#fine);box-shadow:inset 0 0 0 .6px #78848c99;background:linear-gradient(#0000 calc(33.3% - 9px),#5b6a7414 calc(33.3% - .6px),#fff 33.3%,#fff calc(33.3% + .8px),#0000 calc(33.3% + 8px)),linear-gradient(#0000 calc(66.6% - 8px),#fff calc(66.6% - .8px),#fff 66.6%,#5b6a7418 calc(66.6% + .6px),#0000 calc(66.6% + 10px)),linear-gradient(#f9fafb 0 33.3%,#f3f5f7 33.3% 66.6%,#f8f9fa 66.6%)}
.letter .ink{padding:31px 28px 0 32px} .letter p{font-size:12.900px;line-height:1.56;text-indent:86px}
.lab{font-size:24px;fill:#fff} .st1{font-size:31px;letter-spacing:-.02em;text-anchor:middle} .st2{font-size:17px;letter-spacing:.08em;text-anchor:middle}
.strip{background:linear-gradient(90deg,#dfe3e2a8,#f1f3f2c0 30%,#e2e6e5ac 70%,#eef0efb8);clip-path:polygon(0 0,3% 12%,0 25%,3% 38%,0 50%,3% 63%,0 75%,3% 88%,0 100%,100% 100%,97% 88%,100% 75%,97% 63%,100% 50%,97% 38%,100% 25%,97% 12%,100% 0)}`;
const b = await chromium.launch(), p = await (await b.newContext({ deviceScaleFactor: 3 })).newPage();
await p.setContent('<body></body>');
await p.evaluate((css) => { document.documentElement.style.cssText = 'background:transparent'; const s = document.createElement('style'); s.textContent = css + ''; document.head.append(s); return document.fonts.load('400 20px PM', 'Aa1$'); }, css);
const names = Object.keys(ALL), tall = Buffer.alloc(640 * 480 * names.length * 4), list = [];
for (const [i, n] of names.entries()) {
  const { w, h, html } = ALL[n], W = w + 16, H = h + 16;
  await p.evaluate(([html, W, H, F]) => { document.body.innerHTML = F + `<div class="t" style="width:${W}px;height:${H}px">${html}</div>`; return Promise.all([...document.images].map((x) => x.decode())); }, [html, W, H, FILTERS]);
  const shot = await p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  const px = await sharp(shot).ensureAlpha().resize(640, 480, { fit: 'fill' }).raw().toBuffer(); px.copy(tall, i * 640 * 480 * 4); list.push(`${n}: [${i}, ${W}, ${H}]`);
}
await b.close();
await sharp(tall, { raw: { width: 640, height: 480 * names.length, channels: 4 } }).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(A + 'hg-4/pics.webp');
await sharp(tall, { raw: { width: 640, height: 480 * names.length, channels: 4 } }).png().toFile(process.env.S ? process.env.S + '/pics.png' : '/dev/null').catch(() => {});
writeFileSync('app/exp/hg-4/pics.ts', `// made by scripts/bake-hg4-pics.mjs: for each picture its number in pics.webp, and its width and height on the folder's own measure\nexport const PIC = {\n  ${list.join(',\n  ')},\n} satisfies Record<string, [number, number, number]>;\n`);
