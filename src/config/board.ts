/**
 * BOARD CONFIG — Symbol Positions & Adjacency
 *
 * Source: Figma file HtZcoaVw50Ct7RkG8fNN9n, node 3:98
 * Design viewport: 402 × 874 px  |  Symbol diameter: 42 px
 *
 * ── Symbol numbering (Figma labels) ──────────────────────────────────────────
 *
 *  Slots are identified by symbol number 1–58.
 *  Lower numbers sit at the bottom-centre of the diamond; higher at the top/edges.
 *
 *         col0  col1  col2  col3  col4  col5  col6
 *                           [55]                        ← extra (top of col3)
 *                     [54]  [48]  [56]                  ← extras
 *         [52]  [53]  [49]  [41]  [47]  [57]  [58]     ─ Day 7
 *         [51]  [50]  [40]  [34]  [42]  [46]  [45]     ─ Day 6
 *         [38]  [39]  [35]  [27]  [33]  [43]  [44]     ─ Day 5
 *         [37]  [36]  [26]  [20]  [28]  [32]  [31]     ─ Day 4
 *         [24]  [25]  [19]  [13]  [21]  [29]  [30]     ─ Day 3
 *         [17]  [18]  [12]  [ 7]  [14]  [22]  [23]     ─ Day 2
 *         [10]  [11]  [ 6]  [ 4]  [ 8]  [15]  [16]     ─ Day 1
 *               [ 5]  [ 2]  [ 1]  [ 3]  [ 9]           ← extras (bottom)
 *
 * ── Day activation (cumulative) ──────────────────────────────────────────────
 *
 *  Day d activates symbol numbers 1 … getActiveThreshold(d):
 *    Day 1 → 1–16  (16 slots)
 *    Day 2 → 1–23  (+7)
 *    Day 3 → 1–30  (+7)
 *    Day 4 → 1–37  (+7)
 *    Day 5 → 1–44  (+7)
 *    Day 6 → 1–51  (+7)
 *    Day 7 → 1–58  (+7, full board)
 *
 * ── Adjacency model ──────────────────────────────────────────────────────────
 *
 *  Two slots are orthogonal neighbours if they are:
 *    • Same column, consecutive slot indices (vertical), OR
 *    • Adjacent columns with |centre_y_a − centre_y_b| ≤ 34 px
 *      (stagger ≈ 24 px; same-column pitch = 48 px — 34 is safely between them)
 *
 *  SLOT_NEIGHBORS is symmetric: if A is in B's list, B is in A's list.
 *  Used for group detection, lock logic, win-path BFS, and path highlighting.
 */

export const BOARD_VIEWPORT = { width: 402, height: 874 } as const;
export const SYMBOL_SIZE    = 42; // px, diameter

// ─── Column definitions ───────────────────────────────────────────────────────

export interface ColumnDef {
  x:            number;    // left-edge pixel of the column
  slots:        number[];  // top-y of every slot in this column
  prizeIndices: number[];  // slot indices that map to prizeRow 0–6 (Day7→Day1)
  symbolNums:   number[];  // Figma symbol number (1–58) for each slot, matching `slots`
}

export const BOARD_COLUMNS: ColumnDef[] = [
  // ── Col 0 (x=50) — 7 slots, all prize ──────────────────────────────────────
  { x: 50,
    slots:        [231, 279, 327, 375, 423, 471, 519],
    prizeIndices: [  0,   1,   2,   3,   4,   5,   6],
    symbolNums:   [ 52,  51,  38,  37,  24,  17,  10] },

  // ── Col 1 (x=92) — 8 slots; sym53 (slot0) is a non-prize extra ─────────────
  { x: 92,
    slots:        [206, 254, 302, 350, 398, 446, 494, 542],
    prizeIndices: [  1,   2,   3,   4,   5,   6,   7],
    symbolNums:   [ 53,  50,  39,  36,  25,  18,  11,   5] },

  // ── Col 2 (x=136) — 9 slots; sym54 (slot0) top extra, sym2 (slot8) bottom ──
  { x: 136,
    slots:        [177, 225, 273, 321, 369, 417, 465, 513, 561],
    prizeIndices: [  1,   2,   3,   4,   5,   6,   7],
    symbolNums:   [ 54,  49,  40,  35,  26,  19,  12,   6,   2] },

  // ── Col 3 (x=179) — 10 slots (centre); sym55/sym48 top extras, sym1 bottom ──
  { x: 179,
    slots:        [153, 201, 249, 297, 345, 393, 441, 489, 537, 585],
    prizeIndices: [  2,   3,   4,   5,   6,   7,   8],
    symbolNums:   [ 55,  48,  41,  34,  27,  20,  13,   7,   4,   1] },

  // ── Col 4 (x=223) — 9 slots; sym56 (slot0) top extra, sym3 (slot8) bottom ──
  { x: 223,
    slots:        [179, 227, 275, 323, 371, 419, 467, 515, 563],
    prizeIndices: [  1,   2,   3,   4,   5,   6,   7],
    symbolNums:   [ 56,  47,  42,  33,  28,  21,  14,   8,   3] },

  // ── Col 5 (x=267) — 8 slots; sym57 (slot0) is a non-prize extra ─────────────
  { x: 267,
    slots:        [206, 254, 302, 350, 398, 446, 494, 542],
    prizeIndices: [  1,   2,   3,   4,   5,   6,   7],
    symbolNums:   [ 57,  46,  43,  32,  29,  22,  15,   9] },

  // ── Col 6 (x=310) — 7 slots, all prize ─────────────────────────────────────
  { x: 310,
    slots:        [231, 279, 327, 375, 423, 471, 519],
    prizeIndices: [  0,   1,   2,   3,   4,   5,   6],
    symbolNums:   [ 58,  45,  44,  31,  30,  23,  16] },
];

// ─── Derived lookups ──────────────────────────────────────────────────────────

/** Maps every symbol number (1–58) to its column index (0–6). */
export const SLOT_TO_COLUMN: Record<number, number> = Object.fromEntries(
  BOARD_COLUMNS.flatMap((col, colIdx) => col.symbolNums.map(sn => [sn, colIdx]))
);

/** Returns the pixel centre {cx, cy} of a slot by its Figma symbol number. */
export function slotCenter(symbolNum: number): { cx: number; cy: number } {
  const colIdx  = SLOT_TO_COLUMN[symbolNum];
  const colDef  = BOARD_COLUMNS[colIdx];
  const slotIdx = colDef.symbolNums.indexOf(symbolNum);
  return {
    cx: colDef.x + SYMBOL_SIZE / 2,
    cy: colDef.slots[slotIdx] + SYMBOL_SIZE / 2,
  };
}

/** Returns the pixel centre {cx, cy} of a prize-row cell (legacy helper). */
export function cellCenter(col: number, prizeRow: number): { cx: number; cy: number } {
  const colDef  = BOARD_COLUMNS[col];
  const slotIdx = colDef.prizeIndices[prizeRow];
  return {
    cx: colDef.x + SYMBOL_SIZE / 2,
    cy: colDef.slots[slotIdx] + SYMBOL_SIZE / 2,
  };
}

// ─── Day activation ───────────────────────────────────────────────────────────

/** How many symbol numbers (1…N) are active on a given day. */
export function getActiveThreshold(day: number): number {
  return 16 + (day - 1) * 7;
}

/** True if symbolNum is active (or will activate) by the given day. */
export function isSlotActiveOnDay(symbolNum: number, day: number): boolean {
  return symbolNum <= getActiveThreshold(day);
}

// ─── Adjacency map ────────────────────────────────────────────────────────────
//
//  Derivation: centre_y = top + 21 for each slot.
//  Cross-column pairs included when |cy_a − cy_b| ≤ 34 px.
//  Same-column consecutive slot indices are always neighbours.
//  All entries are symmetric: SLOT_NEIGHBORS[a].includes(b) ↔ SLOT_NEIGHBORS[b].includes(a).
//
export const SLOT_NEIGHBORS: Record<number, number[]> = {
  // ── Col 0 (boundary — no left neighbours) ───────────────────────────────────
  52: [51, 53, 50],
  51: [52, 38, 50, 39],
  38: [51, 37, 39, 36],
  37: [38, 24, 36, 25],
  24: [37, 17, 25, 18],
  17: [24, 10, 18, 11],
  10: [17, 11,  5],

  // ── Col 1 ────────────────────────────────────────────────────────────────────
  53: [50, 52, 54, 49],
  50: [53, 39, 52, 51, 49, 40],
  39: [50, 36, 51, 38, 40, 35],
  36: [39, 25, 38, 37, 35, 26],
  25: [36, 18, 37, 24, 26, 19],
  18: [25, 11, 24, 17, 19, 12],
  11: [18,  5, 17, 10, 12,  6],
   5: [11, 10,  6,  2],

  // ── Col 2 ────────────────────────────────────────────────────────────────────
  54: [49, 53, 55, 48],
  49: [54, 40, 53, 50, 48, 41],
  40: [49, 35, 50, 39, 41, 34],
  35: [40, 26, 39, 36, 34, 27],
  26: [35, 19, 36, 25, 27, 20],
  19: [26, 12, 25, 18, 20, 13],
  12: [19,  6, 18, 11, 13,  7],
   6: [12,  2, 11,  5,  7,  4],
   2: [ 6,  5,  4,  1],

  // ── Col 3 (centre) ───────────────────────────────────────────────────────────
  55: [48, 54, 56],
  48: [55, 41, 54, 49, 56, 47],
  41: [48, 34, 49, 40, 47, 42],
  34: [41, 27, 40, 35, 42, 33],
  27: [34, 20, 35, 26, 33, 28],
  20: [27, 13, 26, 19, 28, 21],
  13: [20,  7, 19, 12, 21, 14],
   7: [13,  4, 12,  6, 14,  8],
   4: [ 7,  1,  6,  2,  8,  3],
   1: [ 4,  2,  3],

  // ── Col 4 ────────────────────────────────────────────────────────────────────
  56: [47, 55, 48, 57],
  47: [56, 42, 48, 41, 57, 46],
  42: [47, 33, 41, 34, 46, 43],
  33: [42, 28, 34, 27, 43, 32],
  28: [33, 21, 27, 20, 32, 29],
  21: [28, 14, 20, 13, 29, 22],
  14: [21,  8, 13,  7, 22, 15],
   8: [14,  3,  7,  4, 15,  9],
   3: [ 8,  4,  1,  9],

  // ── Col 5 ────────────────────────────────────────────────────────────────────
  57: [46, 56, 47, 58],
  46: [57, 43, 47, 42, 58, 45],
  43: [46, 32, 42, 33, 45, 44],
  32: [43, 29, 33, 28, 44, 31],
  29: [32, 22, 28, 21, 31, 30],
  22: [29, 15, 21, 14, 30, 23],
  15: [22,  9, 14,  8, 23, 16],
   9: [15,  8,  3, 16],

  // ── Col 6 (boundary — no right neighbours) ──────────────────────────────────
  58: [45, 57, 46],
  45: [58, 44, 46, 43],
  44: [45, 31, 43, 32],
  31: [44, 30, 32, 29],
  30: [31, 23, 29, 22],
  23: [30, 16, 22, 15],
  16: [23, 15,  9],
};

// ─── Day labels (right-side rotated, from Figma) ──────────────────────────────
export const DAY_LABELS: { day: number; x: number; y: number }[] = [
  { day: 7, x: 377, y: 271 },
  { day: 6, x: 377, y: 319 },
  { day: 5, x: 377, y: 366 },
  { day: 4, x: 377, y: 413 },
  { day: 3, x: 377, y: 461 },
  { day: 2, x: 377, y: 508 },
  { day: 1, x: 377, y: 556 },
];

// ─── Bottom bar layout (Figma-sourced pixel positions) ───────────────────────
export const BOTTOM_BAR = {
  progressBarY:  689,
  progressBarX:   19,
  progressBarW:  362,
  progressBarH:   22,
  prizeButtonX:  319,
  prizeButtonY:  679,
  spinButtonX:   144,
  spinButtonY:   739,
  spinButtonW:   112,
  spinButtonH:    43,
  balanceBarY:   843,
} as const;

export const NUM_COLS = BOARD_COLUMNS.length; // 7
export const NUM_ROWS = 7;                    // prize rows per column
