# cd-12 card 7, "You're up at 2am briefing the editing team": edit-suite prompts

Replaces `public/assets/cd12/edit-room-still.webp`. Model: Higgsfield Soul Cinema, 16:9, 2K, text prompt
only (attaching a reference image disables the prompt field). Keep the subject in the middle 4:3 because
phones crop the card to 4:3.

## Why the current still reads as AI

- It's too tidy: centred and symmetrical, a perfect corkboard, a shelf of identical books, an arched brick
  niche, a candle-like lamp. Real edit suites look like that nowhere.
- The whole frame has one warm amber grade. At 2am the key light is the cool light of the monitors, with
  one small warm practical and deep shadows.
- The pointing is posed: a straight arm, both faces turned neatly to the screen.
- The screen looks too clean, like a stock photo of a "video editor".

## Look to match (our real stills: scene3-shot1, akai-bts, fishaudio-set)

Real places, mixed colour temperatures, practical lights, clutter left in frame, natural film grain,
documentary framing, nothing glamorous.

---

## Prompt A: over the shoulder (recommended)

Documentary still from behind-the-scenes footage, 2am in a small cramped video edit suite. Over the
shoulder of an editor slumped in a mesh office chair, hoodie, one hand on a mouse, face lit only by the
monitors. A creative director leans in beside him, one hand on the back of his chair, the other pointing at
a specific spot on the timeline, mid-sentence. Two monitors and a smaller reference monitor; the timeline
is dense with stacked video and audio tracks and colored clip blocks; a paused frame of a man walking into
a bright white studio. The room is dark: cool blue-white light from the screens is the main light, plus one
cheap warm desk lamp pushed to the side. The desk is messy: a cold coffee mug, two energy drink cans, a
crumpled takeaway bag, a notebook of handwritten timecodes, tangled cables, a hard drive with a tape
label, Post-it notes stuck to the monitor bezel. Acoustic foam panels and a whiteboard with half-erased
scribbles behind them. Shot on a 35mm lens at f/2, eye level, slightly off-centre, heavy natural grain,
soft halation around the screens, muted colors, real skin texture, tired faces, candid, not posed.

## Prompt B: from behind, wider

Candid wide still, late at night in a converted office used as an editing room. Seen from behind and
slightly to the side, two people at a desk facing a large monitor and a laptop: one seated typing, one
standing with arms crossed, squinting at the screen. On the monitor, an editing timeline with many short
clips, a waveform and a playhead. The only light is the glow of the screens and a dim warm floor lamp in the
corner; most of the room falls off into darkness. Clutter: a whiteboard of crossed-out shot timings,
printed storyboard frames taped to the wall at odd angles, a hard-shell camera case on the floor, a jacket
thrown over a chair. Handheld documentary framing, 28mm lens, a little underexposed, film grain, cool
screen light mixed with tungsten, realistic and unglamorous.

## Prompt C: close detail (if the card wants intimacy)

Tight candid close-up, 2am, an editor's hand on a jog wheel and a mouse, a second person's hand coming
into frame pointing at the screen, the edge of a monitor showing a timeline with a red playhead line.
Lit by the monitor alone, cool light on the knuckles, warm lamp spill at the edge. A sticky note reading
"0:22 beat drop" in handwriting on the bezel, coffee rings on the desk. 50mm, f/1.8, shallow focus, film
grain, slight motion blur on the pointing hand, documentary realism.

---

## Notes

- The screen will still be gibberish. Best fix: comp our real cut in (Edit's earlier cutout path:
  `edit-room.webp` plus the Reel through MAP). Recompute MAP for the new picture's screen corners.
- If faces come out too pretty or "model", add: "ordinary-looking, tired, unshaven, puffy eyes".
- If it comes out too warm again: "no orange-and-teal grade, no candles, no bookshelves".
- Generate 4 or more and pick the messiest one that still reads at card size.

---

## v2 (2026-12-17, the user: too dark; match the loft set from their Soul Cinema board)

The look: a warm brick-and-timber loft, tall arched multi-pane windows letting in low golden sun, a dark
timber-beamed ceiling, black steel columns, a mezzanine with bookshelves, glass-walled rooms with moodboards,
worn plank floors. The CD as on the board: shaggy brown hair, an oversized black tee, headphones round the
neck, silver rings. The prompts themselves are in the chat (v2 A, B, C).
