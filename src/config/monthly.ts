/**
 * MONTHLY GAME CONFIG — Neon Nightclub VIP Reward Event
 *
 * Chest types, reward pools, probability rules, guarantee rules.
 * All randomness happens in monthlyEngine.ts — this file is pure data.
 */

export type ChestType = 'blue' | 'purple' | 'gold';

export interface ChestRewardDef {
  kind:   'cash' | 'freeSpins';
  amount: number;
  weight: number;
}

export interface ChestEntry {
  id:        number;
  type:      ChestType;
  reward:    { kind: 'cash' | 'freeSpins'; amount: number };
  isJackpot: boolean;
}

// ─── Chest type base probabilities ────────────────────────────────────────────

export const CHEST_TYPE_WEIGHTS: Record<ChestType, number> = {
  blue:   0.70,
  purple: 0.25,
  gold:   0.05,
};

// ─── Reward pools ─────────────────────────────────────────────────────────────

export const CHEST_REWARDS: Record<ChestType, ChestRewardDef[]> = {
  blue: [
    { kind: 'cash',      amount: 1,  weight: 0.30 },
    { kind: 'cash',      amount: 2,  weight: 0.25 },
    { kind: 'cash',      amount: 5,  weight: 0.15 },
    { kind: 'freeSpins', amount: 5,  weight: 0.20 },
    { kind: 'freeSpins', amount: 10, weight: 0.10 },
  ],
  purple: [
    { kind: 'cash',      amount: 5,  weight: 0.25 },
    { kind: 'cash',      amount: 10, weight: 0.20 },
    { kind: 'cash',      amount: 15, weight: 0.10 },
    { kind: 'freeSpins', amount: 20, weight: 0.25 },
    { kind: 'freeSpins', amount: 40, weight: 0.20 },
  ],
  gold: [
    { kind: 'cash',      amount: 20, weight: 0.40 },
    { kind: 'cash',      amount: 30, weight: 0.25 },
    { kind: 'cash',      amount: 50, weight: 0.10 },
    { kind: 'freeSpins', amount: 80, weight: 0.15 },
    { kind: 'freeSpins', amount: 100, weight: 0.10 },
  ],
};

// ─── Final-chest boost pool ────────────────────────────────────────────────────
// Used for the last chest position (guaranteed Purple or Gold quality)

export const FINAL_CHEST_REWARDS: ChestRewardDef[] = [
  { kind: 'cash',      amount: 20, weight: 0.30 },
  { kind: 'cash',      amount: 30, weight: 0.25 },
  { kind: 'cash',      amount: 50, weight: 0.15 },
  { kind: 'freeSpins', amount: 80, weight: 0.20 },
  { kind: 'freeSpins', amount: 100, weight: 0.10 },
];

// ─── Jackpot ──────────────────────────────────────────────────────────────────

export const JACKPOT_PROBABILITY = 0.02; // 2% on any Gold chest

export const JACKPOT_REWARDS: ChestRewardDef[] = [
  { kind: 'cash', amount: 100, weight: 0.50 },
  { kind: 'cash', amount: 200, weight: 0.30 },
  { kind: 'cash', amount: 500, weight: 0.20 },
];

// ─── Chest count formula ──────────────────────────────────────────────────────

export function computeChestCount(dailyPlayCount: number): number {
  return Math.min(Math.max(dailyPlayCount, 6), 25);
}

// ─── Visual config per chest type ────────────────────────────────────────────

export const CHEST_VISUAL: Record<ChestType, {
  glow:       string;
  glowStrong: string;
  label:      string;
  emoji:      string;
}> = {
  blue: {
    glow:       'rgba(0, 200, 255, 0.35)',
    glowStrong: 'rgba(0, 200, 255, 0.75)',
    label:      'VIP CHEST',
    emoji:      '📦',
  },
  purple: {
    glow:       'rgba(180, 0, 255, 0.4)',
    glowStrong: 'rgba(180, 0, 255, 0.85)',
    label:      'ELITE CHEST',
    emoji:      '🔮',
  },
  gold: {
    glow:       'rgba(255, 180, 0, 0.45)',
    glowStrong: 'rgba(255, 220, 0, 0.95)',
    label:      'VIP GOLD CHEST',
    emoji:      '👑',
  },
};
