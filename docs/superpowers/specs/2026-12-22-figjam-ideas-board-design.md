# FigJam ideas board: a variant of cd-14's first deck card

## Intent
The deck's first card ("You're rejecting 400+ … the 3-4 that the whole launch gets built around") should read as a real
snippet of a team's FigJam session, not a diagram. There is no real board, so it is made from scratch, from how FigJam
brainstorms actually look (Figma's brainstorming and sticky-note template pages).

## Goals
- The FigJam window: its dark top bar (file name, collaborators, Share, zoom) and its toolbar along the bottom (select, hand,
  sticky, shapes, connector, text, stamp); no Figma design panels.
- About 100–140 stickies with short, readable Wispr Flow launch ideas, in 5–6 sections, each person's notes in their own
  colour; a little mess: a few notes crooked, overlapping, dragged out of line.
- Four named cursors moving about, dropping notes, one or two cursor chats.
- The story in beats, as now but as a session: notes go up → voting dots pile on → most ideas grey out, a few struck through →
  the four kept turn green, connectors draw to "The launch, built around" card (its four lines as now).
- Plays as a loop (~12–15s) while the card is on screen; paused off screen (the board sleeps as it does now).

## Non-goals / anti-goals
- Not a copy of any real Figma file or of Figma's branding beyond the generic FigJam UI look.
- No AI-generated imagery (garbled text reads fake).
- Must not bring back the deck's lag: fewer elements than today's 507, no var() inside big shorthands, no :has() above
  what it styles, motion on transform/opacity.

## Approaches (picked: A)
- **A. Rebuilt in code as a live session.** Readable, editable, light. Picked.
- B. A recorded video of A. Only if A proves heavy.
- C. AI image/video. Ruled out.

## Decided by the user
- A, as a variant; the current board kept.
- Made-up names for the cursors, not the team's. The rest of the design approved as written (2026-12-22).

## My calls (correct any)
- The new board is the default in cd-14's first card; the current one stays at `?ideas=board`.
- Cursor names (the user: other realistic, made-up names, not the team's): Charlie, Leo, Sam and Nina.
- Sections: Product features, Viral stunts, Languages, Famous users, Hooks and openings, Core dictation; the four kept as now
  (Speak and it's written, Works in every app, Edits itself as you talk, 100+ languages).
- The idea text written by me, in the team's voice, short (2–6 words a note).
- The counter stays ("412 ideas" running down to "4 kept").

## Left to the builder
- Exact layout, timings and easing (the page's emphasized curves), sticky sizes, which notes go crooked.
