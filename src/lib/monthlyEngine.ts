/**
 * MONTHLY CHEST ENGINE
 *
 * Generates a fully predetermined chest plan before the player opens anything.
 * Rewards are fixed at generation time — reveal just reads from the plan.
 *
 * Pipeline:
 * 1. Roll chest types (Blue 70% / Purple 25% / Gold 5%)
 * 2. Apply guarantee rules (at least 1 Purple, at least 1 Gold)
 * 3. Apply reward curve (sort Blue → Purple → Gold so earlier = lower)
 * 4. Assign reward from each type's pool (deterministic after this point)
 * 5. Last chest gets final-chest boost (Purple/Gold quality reward)
 */

import type { ChestType, ChestEntry } from '../config/monthly';
import {
  CHEST_TYPE_WEIGHTS,
  CHEST_REWARDS,
  FINAL_CHEST_REWARDS,
  JACKPOT_PROBABILITY,
  JACKPOT_REWARDS,
  computeChestCount,
} from '../config/monthly';

// ─── Weighted random pick ─────────────────────────────────────────────────────

function weightedPick<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

// ─── Single chest type roll ───────────────────────────────────────────────────

function rollChestType(): ChestType {
  const r = Math.random();
  let acc = 0;
  for (const [type, weight] of Object.entries(CHEST_TYPE_WEIGHTS) as [ChestType, number][]) {
    acc += weight;
    if (r < acc) return type;
  }
  return 'blue';
}

// ─── Main generation function ─────────────────────────────────────────────────

export function generateChestPlan(dailyPlayCount: number): ChestEntry[] {
  const count = computeChestCount(dailyPlayCount);

  // Step 1: Roll raw chest types
  const types: ChestType[] = Array.from({ length: count }, () => rollChestType());

  // Step 2: Guarantee rules
  if (!types.includes('purple')) {
    const blueIdx = types
      .map((t, i) => ({ t, i }))
      .filter(x => x.t === 'blue')
      .map(x => x.i);
    if (blueIdx.length > 0) {
      const pick = blueIdx[Math.floor(Math.random() * blueIdx.length)];
      types[pick] = 'purple';
    }
  }

  if (!types.includes('gold')) {
    types[types.length - 1] = 'gold';
  }

  // Step 3: Reward curve — sort Blue first, Purple middle, Gold last
  const order: Record<ChestType, number> = { blue: 0, purple: 1, gold: 2 };
  types.sort((a, b) => order[a] - order[b]);

  // Step 4: Assign rewards (fully predetermined)
  const chests: ChestEntry[] = types.map((type, i) => {
    const isLast    = i === types.length - 1;
    const isJackpot = type === 'gold' && Math.random() < JACKPOT_PROBABILITY;

    let rewardDef;
    if (isJackpot) {
      rewardDef = weightedPick(JACKPOT_REWARDS);
    } else if (isLast) {
      rewardDef = weightedPick(FINAL_CHEST_REWARDS);
    } else {
      rewardDef = weightedPick(CHEST_REWARDS[type]);
    }

    return {
      id:        i,
      type,
      reward:    { kind: rewardDef.kind, amount: rewardDef.amount },
      isJackpot,
    };
  });

  return chests;
}

// ─── Helpers for reward display ───────────────────────────────────────────────

export function formatRewardLabel(reward: ChestEntry['reward']): string {
  return reward.kind === 'cash'
    ? `£${reward.amount} CASH`
    : `${reward.amount} FREE SPINS`;
}

export function formatRewardShort(reward: ChestEntry['reward']): string {
  return reward.kind === 'cash'
    ? `£${reward.amount}`
    : `${reward.amount} FS`;
}
