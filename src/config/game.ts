/**
 * GAME CONFIG — Gameplay Rules, Symbol Definitions & Rewards
 */

// ─── Daily spins ──────────────────────────────────────────────────────────────
export const DAILY_SPIN_COUNT = 3;

// ─── Symbol types ─────────────────────────────────────────────────────────────

/** The 7 payable symbol types (s1 = most common / lowest prize, s7 = rarest / top). */
export type PayableSymbol = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7';

/** Everything a slot can hold after a spin. */
export type SymbolOutcome = PayableSymbol | 'empty';

export interface SymbolDef {
  id:           PayableSymbol;
  name:         string;
  color:        string;                    // neon accent
  svgCase:      number;                    // 1–7 selects the SVG icon case in SymbolNode
  prizeValue:   number;                    // numeric payout value
  prizeKind:    'cash' | 'freeSpins';      // type of prize
  prizeLabel:   string;                    // short display label e.g. '£25' or '50 FS'
  prizeTooltip: string;                    // full tooltip text e.g. '50 Free Spins'
}

export const SYMBOL_DEFS: Record<PayableSymbol, SymbolDef> = {
  s1: { id: 's1', name: 'Diamond',   color: '#00f5ff', svgCase: 1, prizeValue:  25, prizeKind: 'cash',      prizeLabel: '£25',   prizeTooltip: '£25'           },
  s2: { id: 's2', name: 'Star',      color: '#ff00cc', svgCase: 2, prizeValue:  40, prizeKind: 'cash',      prizeLabel: '£40',   prizeTooltip: '£40'           },
  s3: { id: 's3', name: 'Crown',     color: '#ffd700', svgCase: 3, prizeValue:  60, prizeKind: 'cash',      prizeLabel: '£60',   prizeTooltip: '£60'           },
  s4: { id: 's4', name: 'Lightning', color: '#9900ff', svgCase: 4, prizeValue: 100, prizeKind: 'cash',      prizeLabel: '£100',  prizeTooltip: '£100'          },
  s5: { id: 's5', name: 'Moon',      color: '#0099ff', svgCase: 5, prizeValue: 150, prizeKind: 'cash',      prizeLabel: '£150',  prizeTooltip: '£150'          },
  s6: { id: 's6', name: 'Clover',    color: '#00ff88', svgCase: 6, prizeValue: 250, prizeKind: 'cash',      prizeLabel: '£250',  prizeTooltip: '£250'          },
  s7: { id: 's7', name: 'Seven',     color: '#ff9900', svgCase: 7, prizeValue:  50, prizeKind: 'freeSpins', prizeLabel: '50 FS', prizeTooltip: '50 Free Spins' },
};

export const PAYABLE_SYMBOLS: PayableSymbol[] = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'];

// ─── Probability table ────────────────────────────────────────────────────────

const BASE_PROBS_DAY1: Record<SymbolOutcome, number> = {
  s1: 0.16, s2: 0.16, s3: 0.14, s4: 0.11,
  s5: 0.09, s6: 0.07, s7: 0.04, empty: 0.23,
};

/**
 * Returns the spin probability table for a given day.
 * Empty decreases 0.02/day; the delta redistributes proportionally to s1–s7.
 */
export function getSymbolProbs(day: number): Record<SymbolOutcome, number> {
  const reduction   = Math.min(0.02 * (day - 1), BASE_PROBS_DAY1.empty);
  const nonEmptySum = 1 - BASE_PROBS_DAY1.empty; // 0.77
  const probs       = { ...BASE_PROBS_DAY1 };
  probs.empty       = BASE_PROBS_DAY1.empty - reduction;
  for (const sym of PAYABLE_SYMBOLS) {
    probs[sym] = BASE_PROBS_DAY1[sym] + (BASE_PROBS_DAY1[sym] / nonEmptySum) * reduction;
  }
  return probs;
}

// ─── Prize ladder (UI — highest day first) ────────────────────────────────────

export interface PrizeDef {
  day:         number;
  label:       string;
  description: string;
  value:       string;
  tier:        'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
}

export const PRIZE_LADDER: PrizeDef[] = [
  { day: 7, label: 'Day 7', description: 'Monthly Free Game', value: 'Monthly Game',  tier: 'diamond'  },
  { day: 6, label: 'Day 6', description: 'Cash Prize',        value: '£50 Cash',      tier: 'platinum' },
  { day: 5, label: 'Day 5', description: 'Cash Prize',        value: '£20 Cash',      tier: 'gold'     },
  { day: 4, label: 'Day 4', description: 'Free Spins',        value: '10 Free Spins', tier: 'silver'   },
  { day: 3, label: 'Day 3', description: 'Bonus Credit',      value: '£5 Bonus',      tier: 'bronze'   },
  { day: 2, label: 'Day 2', description: 'Win Boost',         value: '2× Win Boost',  tier: 'bronze'   },
  { day: 1, label: 'Day 1', description: 'Free Bet',          value: 'Free Bet',      tier: 'bronze'   },
];

// ─── Free game options ────────────────────────────────────────────────────────

export interface FreeGameOption {
  id: string; name: string; description: string; tag: string; color: string;
}

export const FREE_GAME_OPTIONS: FreeGameOption[] = [
  { id: 'gameA', name: 'Neon Slots',       description: '20 Free Spins on Neon Slots',      tag: 'POPULAR', color: '#00f5ff' },
  { id: 'gameB', name: 'Lucky Stars',      description: '15 Free Spins on Lucky Stars',      tag: 'NEW',     color: '#ff00cc' },
  { id: 'gameC', name: 'Gold Rush',        description: '10 Free Spins + £5 Bonus',          tag: 'HOT',     color: '#ffd700' },
  { id: 'gameD', name: 'Midnight Jackpot', description: '5 Super Spins on Midnight Jackpot', tag: 'JACKPOT', color: '#9900ff' },
];

// ─── Monthly game ─────────────────────────────────────────────────────────────

export const MONTHLY_GAME = {
  title:       'STAR PICK CHALLENGE',
  description: 'Complete all 7 days this month to unlock the Grand Prize.',
  grandPrize:  '£500 Cash Prize',
  daysInMonth: 31,
  currentDay:  12,
  progressPct: 38,
  // Set hasStarted: true once the event goes live.
  // startDate is only used when hasStarted is false to compute the countdown.
  hasStarted:  false,
  startDate:   '2026-03-21T10:00:00Z',
};

// ─── Spin timing (ms) ─────────────────────────────────────────────────────────

export const SPIN_TIMING = {
  rerollDelay:     300,  // after SPIN dispatch — 4 steps × 75ms = 300ms spinning phase
  // Guard covers worst-case: col6 stagger (270ms) + 4×75ms steps (300ms) + bounce (80ms)
  // = 650ms. 700ms adds 50ms safety margin.
  settlingGuard:   700,  // after SPIN_APPLIED — wait for all SpinCyclers to finish landing
  lockDelay:       400,  // after SETTLING_DONE — board is already stable; brief pause before locks show
  winDelay:        500,  // after locking — before win-path check
};
