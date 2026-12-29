# How scroll-read text is built, and what /exp/hg takes from it (2026-12-28)

The complaint: scrolling /exp/hg did not feel smooth, and it was hard to tell when, or if, the scroll did anything.

## Why the first version felt dead
- Lenis was on (components/SmoothScroll, site-wide), but it only smooths the page's position. The text was scroll-*triggered*:
  four switches over 320svh, each playing on a timer. Between two switches nothing on the screen moved.
- The section was pinned, so the page gave no sign of moving either.
- Each switch re-laid the text out and re-rendered it.

## What the sources say
| Source | What it says or does |
| --- | --- |
| reboot.studio, the client's recording of 1 Dec 2026 (the live site has since been redesigned) | The page is not pinned: the text climbs as it is read. Words light one by one, several half-lit at once. Logos and faces open in the line as the reading reaches them. |
| NN/g, Scrolljacking 101 (usability study) | People were disoriented when scrolling changed nothing, some thought the page was broken. It went better when one or two scrolls showed a result and when the section was short. Text to read plus altered scrolling was the worst case. |
| apple.com/airpods-pro, measured | The tall pinned section found: a 900px stage in a 2250px track, 2.5 screens. |
| Motion docs | Scroll-triggered = plays when reached; scroll-linked = tied to position, the one for storytelling. Smooth a linked value with a spring. |
| GSAP ScrollTrigger docs | `scrub: true` ties progress to the scrollbar; a number is the seconds it takes to catch up. |
| Osmo, highlight text on scroll | Faded 0.2, stagger 0.1, linear, `scrub: true`. |
| Lenis README | Update linked animation from Lenis's own scroll event, or it runs a frame late. Off under reduced motion. |
| Codrops, Horeca | CSS sticky instead of JS pins; exact scrub on desktop, smoothed on mobile, with Lenis off there; no new tweens or DOM queries per frame. |

## What /exp/hg does
1. Everything is scroll-linked: the words, the room opening in the line, the pictures. It runs backwards the same way.
2. No dead scroll: the first pixel starts the next phrase, and the whole sentence climbs slowly throughout (up to 12svh).
3. Two screens of scrolling, 3 in all (phones and tablets).
4. No layout while scrolling, and no re-wrapping (the user: the way the text shifts): the line breaks are set, each phrase has its
   own lines with room for its picture. Only what shares a line with a picture moves, sideways.
5. Eased, not exact (the user, same day: following the scroll exactly was too fast and snappy): the reading comes after the
   scroll by two 60ms easings in a row, so one notch of the wheel starts and ends softly. GSAP's
   numeric scrub is the same idea. Several words are part-lit at once, and pictures take ten words' worth of scroll to open.
   And there is a top speed, 60 words a second (8 felt too slow to the user; still too fast without one: easing softens a flick, it does not slow it). Only the
   reading is held to it, never the page.
6. Laptops and wider (the user): one scroll, however small, plays the next phrase whole, in 0.85s (2.4 and 1.3 were too slow); 380px of scrolling in one go adds
   another phrase. Before the first and after the last the page scrolls on as usual. This is what NN/g calls scrolljacking; its
   conditions for getting away with it are met: short, and every scroll shows a result. Phones and tablets stay continuous (3 to 5).
7. Sentence to clients: /exp/cd-15's change of folds (Cd3Stage), its own numbers, on one held screen; one scroll, a second long. Left
   part way by a finger, it finishes by itself.
8. Things that live on their own time, not the scroll's: the logos changing, the films, the deck opening on hover.

Sources: nngroup.com/articles/scrolljacking-101, motion.dev/docs/react-scroll-animations, gsap.com/docs/v3/Plugins/ScrollTrigger,
github.com/darkroomengineering/lenis, osmo.supply/resource/highlight-text-on-scroll,
tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs
