/**
 * MONTHLY AUDIO HOOKS
 *
 * Structured event hooks for Monthly Game audio.
 * Currently stubs — wire up to a real audio engine when ready.
 *
 * Usage:
 *   import { monthlyAudio } from '../lib/monthlyAudio';
 *   monthlyAudio.chestClick();
 *   monthlyAudio.chestBurst('gold');
 *   monthlyAudio.rewardReveal('cash', 50);
 */

import type { ChestType } from '../config/monthly';

export type AudioEvent =
  | 'chest_click'
  | 'chest_burst_blue'
  | 'chest_burst_purple'
  | 'chest_burst_gold'
  | 'reward_reveal_cash'
  | 'reward_reveal_spins'
  | 'jackpot_trigger'
  | 'summary_celebration';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function play(_event: AudioEvent, _params?: Record<string, unknown>) {
  // TODO: integrate with audio engine
  // e.g. audioEngine.play(_event, _params);
}

export const monthlyAudio = {
  /** Chest tapped — metal tap sound */
  chestClick() {
    play('chest_click');
  },

  /** Chest burst open — bass hit, intensity varies by type */
  chestBurst(type: ChestType) {
    play(`chest_burst_${type}` as AudioEvent);
  },

  /** Reward card revealed */
  rewardReveal(kind: 'cash' | 'freeSpins', amount: number) {
    play(kind === 'cash' ? 'reward_reveal_cash' : 'reward_reveal_spins', { amount });
  },

  /** Jackpot triggered — crowd cheer */
  jackpot() {
    play('jackpot_trigger');
  },

  /** Monthly summary screen — celebration */
  summaryCelebration() {
    play('summary_celebration');
  },
} as const;

// ─── Jackpot extension point ─────────────────────────────────────────────────
//
// To implement the Jackpot event (2% chance on Gold chest):
//
// 1. ChestNode detects `chest.isJackpot === true` when opened.
// 2. Trigger special jackpot animation:
//    - dim all other chests (overlay with opacity 0.8 dark veil)
//    - spotlight on jackpot chest (radial gradient + scale)
//    - drop jackpot chest in with spring animation
//    - play monthlyAudio.jackpot()
// 3. RewardCard shows "JACKPOT" badge (already supported in RewardCard component).
// 4. Call onOpen() as normal — state update and totals are handled identically.
//
// The chest plan already marks jackpot chests via `isJackpot: boolean`.
// No further state changes needed — just UI treatment in ChestNode.
