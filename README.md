# Coinburst DFG — Mobile Prototype

A mobile-first F2P daily free game prototype with a night club / neo light / dark luxury neon visual direction.

---

## How to Run

```bash
# Install dependencies
npm install       # or: pnpm install / yarn

# Start dev server
npm run dev

# Open in browser (mobile viewport recommended)
# Chrome DevTools → Toggle Device Toolbar → iPhone 14 Pro (390×844)
```

Build for production:
```bash
npm run build
npm run preview
```

> **Node.js 18+** required.

---

## Project Structure

```
src/
├── config/          ← ALL editable values live here
│   ├── theme.ts     ← Colors, glow, spacing, fonts
│   ├── board.ts     ← Symbol positions (Figma-faithful)
│   ├── game.ts      ← Prizes, spins, symbols, respin logic
│   └── copy.ts      ← All UI text / copy
├── types/
│   └── game.ts      ← TypeScript types for game state
├── hooks/
│   └── useGameEngine.ts  ← Reducer + exported logic functions
├── components/
│   ├── ui/          ← GlowButton, GlowCard, Modal, NeonText
│   ├── game/        ← SymbolNode, GameBoard, SpinButton, PrizeLadder
│   ├── screens/     ← Lobby, GameScreen
│   └── popups/      ← Welcome, Tutorial, Win, Summary, etc.
└── styles/
    └── globals.css  ← Base reset + keyframes
```

---

## Where to Tweak

### Symbol Positions (`src/config/board.ts`)
- `BOARD_COLUMNS[col].x` — horizontal position of each column (px)
- `BOARD_COLUMNS[col].slots` — array of top-y pixel positions for each symbol in the column
- `BOARD_COLUMNS[col].prizeIndices` — which slot indices map to Day 1–7 prize rows
- `DAY_LABELS` — x/y of the rotated day labels on the right side
- `SYMBOL_SIZE` — diameter of each symbol circle (default 42px)
- `BOARD_VIEWPORT` — reference design canvas size (402×874px)

**Figma source:** all positions extracted from node `1:3` in file `HtZcoaVw50Ct7RkG8fNN9n`.
The center column (col 3, x=179) has 10 symbols; outer columns taper symmetrically.

### Theme Colors (`src/config/theme.ts`)
- `THEME.bg.*` — background layers (deep, mid, surface, overlay)
- `THEME.neon.*` — all neon accent colors
- `THEME.glow.*` — ready-to-use `box-shadow` strings
- `THEME.glowIntensity` — global multiplier (not yet wired to all shadows; use as reference)
- `THEME.font.display` — Orbitron (title/labels); `THEME.font.body` — Inter

### Reward Copy (`src/config/game.ts`)
- `PRIZE_LADDER` — edit `value` and `description` for each Day row
- `DAILY_SPIN_COUNT` — how many free spins per day (default 3)
- `FREE_GAME_OPTIONS` — the 4 choices in Free Game Selection
- `MONTHLY_GAME` — grand prize, progress, title
- `RESPIN` — timing delays for spin/lock/respin phases
- `PROTO_SPIN` — reveals-per-column, progress bias, last-spin win guarantee

### All UI Text (`src/config/copy.ts`)
Every piece of user-visible text — button labels, popup titles, tutorial steps, rules — is in this single file.

---

## Screen Flow

```
Lobby
  └─► [PLAY FREE] ──► Welcome Popup
                          └─► Tutorial (step 1 & 2, first session only)
                                  └─► Game Screen (idle)
                                           ├─► [SPIN] ──► spin → lock → respin → ...
                                           │                    └─► Win Popup
                                           │                           └─► Free Game Select (if top prize)
                                           │                                   └─► Summary (Win)
                                           │                                           └─► Lobby
                                           ├─► [PAYTABLE] ──► Paytable Modal ──► back
                                           └─► (no spins left) ──► Summary (Daily) ──► Lobby

Lobby
  └─► [Monthly widget] ──► Monthly Game Modal
```

---

## Gameplay Logic

1. Player taps SPIN (costs 1 spin from daily allowance).
2. Random symbols are revealed across the 7×7 prize grid.
3. Any run of **3+ consecutive revealed cells in the same row** → those cells **lock**.
4. An auto-**respin** follows (up to 3 respins per spin turn).
5. If **all 7 columns** in a row become locked → that row's prize is **won**.
6. When spins and respins are exhausted without a win → Summary (Daily).
7. On last spin with `winOnLastSpin: true`, the most-progressed row is force-completed for demo purposes.

---

## Assumptions & Notes

- **Figma symbol positions**: extracted directly from node `1:3`. All 7 columns and their slot y-coordinates are stored verbatim in `config/board.ts`.
- **Symbol icons**: created as inline SVG paths (no external assets). The 8 symbol types map to the 8 Figma ellipse images (Ellipse1–8). Extra/decorative slots use the "idle" dark-circle style.
- **No backend**: all game state is in-memory React state. Spin results are semi-random with a prototype bias toward completing rows.
- **Balance**: displayed as a static placeholder (£100.00). Wire to real balance API as needed.
- **Date/time**: static "12 Mar" placeholder in lobby header.
- **Monthly game**: progress is a static value in `config/game.ts → MONTHLY_GAME.progressPct`.
- **First-session tutorial**: controlled by `showTutorial: true` in initial state. After first play it is set to `false` in memory (not persisted across page refresh — add localStorage as needed).
- **No landscape support**: intentionally portrait-only. The board uses CSS scale to fit narrower viewports.
