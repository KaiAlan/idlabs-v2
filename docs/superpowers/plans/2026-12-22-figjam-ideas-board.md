# FigJam Ideas Board Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A FigJam-session version of cd-14's first deck card, the default there, with the current board kept at `?ideas=board`.

**Architecture:** Plain data (sections, notes, people, the four kept) in one module; one client component renders the FigJam window and board from it and runs a looping clock that sets the beat on the root (`data-beat`) and moves the cursors with transforms; CSS does every visual change. Cd3Page picks the variant from the address.

**Tech Stack:** Next.js app router (client components), React 19, TypeScript, plain CSS; checks with Playwright (node script, no test runner in the repo) and `npx tsc --noEmit`.

**Spec:** `docs/superpowers/specs/2026-12-22-figjam-ideas-board-design.md`

## Global Constraints

- cd-14 only: files under `app/exp/cd-14/_y/cd-3/`; cd-13 and cd-12 untouched.
- Cursor names: Charlie, Leo, Sam, Nina.
- The four kept, as now: "Speak, and it’s written", "Works in every app", "Edits itself as you talk", "100+ languages"; the card's head "The launch, built around".
- Sections: Product features, Viral stunts, Languages, Famous users, Hooks and openings, Core dictation.
- 100–140 stickies, 2–6 words each; loop 12–15 s; counter from the full count down to "4 kept".
- Performance rules from today's work: no `var()` inside a big shorthand per note (use `em` + `currentColor`), no `:has()` above what it styles, motion on `transform`/`opacity` only, the board asleep (`content-visibility: hidden`) when off screen or with 2+ cards over it, the clock stopped while asleep.
- No bold weights (medium at most). Reduced motion: the final beat, still.

## Review Focus

1. Scrolling back up past the card and down again: the loop restarts from its first beat, not mid-way.
2. The tab hidden or the card covered: the clock stops (no work), and resumes where sensible when seen again.
3. A narrow window (phones, < 760 px): notes stay readable or the board scales as a whole; nothing spills out of the card.
4. `?ideas=board`: the old board, unchanged, with its own sleep gate and class (`is-ideas`) still applied.
5. The deck's lag doesn't come back: deck scroll fps in real Chrome no worse than with the old board.

---

### Task 1: The board's content

**Files:**
- Create: `app/exp/cd-14/_y/cd-3/cd14-jam-data.ts`

**Interfaces:**
- Produces: `export type Person = { name: string; color: string }`; `export const PEOPLE: Person[]` (4, the names above, each a FigJam-like cursor colour); `export type Note = { text: string; by: number /* PEOPLE index */; x: number; y: number; tilt?: number; keep?: 1 | 2 | 3 | 4 }` in board units (board 1000 × 600); `export type Section = { title: string; x: number; y: number; w: number; h: number; tint: string }`; `export const SECTIONS: Section[]` (6); `export const NOTES: Note[]` (100–140); `export const KEPT: string[]` (the four, in order); `export const CHATS: { by: number; text: string; at: number /* s into the loop */ }[]` (2).

- [ ] **Step 1:** Write the module: realistic Wispr Flow launch ideas in the team's voice, spread across the six sections, a few notes overlapping or tilted (`tilt` −4…4 deg), exactly four with `keep` 1–4 whose `text` equals `KEPT`.
- [ ] **Step 2:** Run `npx tsc --noEmit -p .` — no errors under `app/`.

### Task 2: The FigJam board component

**Files:**
- Create: `app/exp/cd-14/_y/cd-3/Cd14Jam.tsx`, `app/exp/cd-14/_y/cd-3/cd14-jam.css`
- Create: `scripts/check-cd14-jam.mjs`

**Interfaces:**
- Consumes: Task 1's exports.
- Produces: `export default function Cd14Jam(): JSX.Element` — root `div.cd14-jam` with `data-beat` ∈ `fill | vote | cut | keep`, children `.cd14-jam-note` (one per note, text inside), `.cd14-jam-cursor` (4, each with its name), `.cd14-jam-card` (the launch card with `KEPT`), `.cd14-jam-count`; adds `is-ideas` to its `.cd10-card` like Cd12Ideas; sets `data-asleep` by the same rule as Cd12Ideas (off screen, or `data-now` index − its card's index ≥ 2).

- [ ] **Step 1: Write the check** `scripts/check-cd14-jam.mjs` (Playwright, dev server, unlock with `EXP_PASSWORD`, scroll the deck to its first card): asserts `.cd14-jam` exists; `.cd14-jam-note` count 100–140 and every one has non-empty text; 4 `.cd14-jam-cursor` with texts Charlie, Leo, Sam, Nina; `data-beat` takes all four values within 16 s and returns to `fill` (the loop); after scrolling 3 screens past the deck, `data-asleep` is set and `data-beat` stops changing for 3 s; scrolling back shows `data-beat=fill` first; at `?ideas=board` `.cd12-i` exists and `.cd14-jam` doesn't.
- [ ] **Step 2:** Run `node scripts/check-cd14-jam.mjs` — fails (no `.cd14-jam`).
- [ ] **Step 3: Build the window** in `Cd14Jam.tsx` + `cd14-jam.css`: FigJam's dark top bar (file "Wispr Flow — Launch / Ideas, round 1", four avatars, Share, zoom %), the canvas with its dot grid, the toolbar centred at the foot (select, hand, sticky, shapes, connector, text, stamp; sticky active); sizes from the card's `--k`/`--b` units as Cd12Ideas does, one `font-size` on each note and `em` inside.
- [ ] **Step 4: Build the board**: sections (tinted, titled), notes placed from data (text, author colour, tilt), counter, launch card, connectors from the four kept notes to the card (SVG, `pathLength=1`, drawn by dash on short paths only), voting dots per note (a few to many), cursors with name tags, cursor chats.
- [ ] **Step 5: The loop**: one clock (`setInterval` 50 ms or rAF, stopped while asleep or `document.hidden`) over ~13 s: 0–4 s `fill` (notes appear in authored order, cursors travel to where notes land), 4–7 s `vote` (dots pile, counter runs down), 7–9.5 s `cut` (non-kept grey, a few struck), 9.5–13 s `keep` (the four green, lifted, connectors draw, card in, "4 kept"), then back to `fill` behind a short fade; reduced motion: `keep`, no clock. Cursor moves: `transform` only, eased with the page's emphasized curves `(0.2, 0, 0, 1)` / `(0.05, 0.7, 0.1, 1)`.
- [ ] **Step 6:** Run `node scripts/check-cd14-jam.mjs` — passes; `npx tsc --noEmit -p .` clean.
- [ ] **Step 7:** Commit `Cd14Jam.tsx`, `cd14-jam.css`, `cd14-jam-data.ts`, the check.

### Task 3: Wire it in, keep the old one, measure

**Files:**
- Modify: `app/exp/cd-14/_y/cd-3/Cd3Page.tsx` (the first deck card's `node: <Cd12Ideas />`)

**Interfaces:**
- Consumes: `Cd14Jam` (Task 2), `Cd12Ideas` (as is).

- [ ] **Step 1:** In Cd3Page, `node:` is `<Cd12Ideas />` when `new URLSearchParams(location.search).get('ideas') === 'board'`, else `<Cd14Jam />` (Cd3Page mounts client-side only, after Cd5Page's mount, so reading `location` at render is safe).
- [ ] **Step 2:** Run `node scripts/check-cd14-jam.mjs` — passes (including the `?ideas=board` case).
- [ ] **Step 3:** Screenshot the card at each beat (desktop 1440×900 and 390×844) and look: readable notes, nothing spilling, FigJam look.
- [ ] **Step 4:** Measure deck scroll fps in Windows Chrome over CDP (the deckscroll method from today), new board vs `?ideas=board`; the new one no worse.
- [ ] **Step 5:** Commit.
