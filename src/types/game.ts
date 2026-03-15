import type { PrizeDef, PayableSymbol, SymbolOutcome } from '../config/game';
import type { ChestEntry } from '../config/monthly';

// ─── Slot state ───────────────────────────────────────────────────────────────
/** frozen = not yet unlocked for this day cycle.
 *  active  = participates in spins; symbol may be null (not spun yet) or set.
 *  locked  = symbol is fixed (part of a connected group ≥ 3); never rerolled. */
export type SlotState = 'frozen' | 'active' | 'locked';

// Re-export so components import from one place
export type { PayableSymbol, SymbolOutcome };

// ─── Win path ────────────────────────────────────────────────────────────────
export interface WinPath {
  symbolType: PayableSymbol;
  slots:      number[];   // symbol numbers (1–58) forming the path
  prize:      number;     // £ value
}

// ─── Game phases ─────────────────────────────────────────────────────────────
export type GamePhase =
  | 'lobby'
  | 'welcome'
  | 'tutorial'
  | 'game_idle'
  | 'spinning'
  | 'settling'            // symbols applied, SpinCyclers landing — no lock UI yet
  | 'locking'
  | 'win'
  | 'summary_daily'
  | 'summary_win'
  | 'free_game_select'
  | 'paytable'
  | 'monthly_game'
  // ── Monthly event phases ──────────────────────────────────────────────
  | 'monthly_lobby'         // Day 6 entry point — nightclub lobby screen
  | 'monthly_unlock_popup'  // After Day 6 daily game: overlay on GameScreen
  | 'monthly_chest_game'    // Chest room — full screen
  | 'monthly_summary';      // All chests opened — full screen

// ─── Game state ───────────────────────────────────────────────────────────────
export interface GameState {
  phase: GamePhase;

  // Core board — flat maps indexed by symbol number 1–58
  slotStates:  Record<number, SlotState>;
  slotSymbols: Record<number, SymbolOutcome | null>; // null = active, not yet spun

  // Session
  spinsLeft:           number;
  currentDay:          number;  // 1–7
  spinCount:           number;

  // Win tracking
  dailyPaidSymbols:    PayableSymbol[];
  winPaths:            WinPath[];
  wonPrize:            PrizeDef | null;     // synthetic entry for popup display
  totalWonThisSession: string[];            // formatted £ strings for SummaryPopup

  // Symbol selection
  selectedSymbol:       PayableSymbol | null;
  selectedSymbolSource: 'auto' | 'user';

  // UI
  showTutorial:    boolean;
  tutorialStep:    number;
  monthlyProgress: number;

  // ── Monthly event state ────────────────────────────────────────────────────
  fromMonthlyFlow:         boolean;        // entered Day 6 via monthly lobby
  dailyPlayCountThisMonth: number;         // determines chest count
  monthlyChestPlan:        ChestEntry[] | null; // predetermined at chest-room entry
  openedChestIds:          number[];       // which chest ids the player has opened
  monthlyTotalCash:        number;         // running £ total
  monthlyTotalSpins:       number;         // running free-spins total
}

// ─── Actions ─────────────────────────────────────────────────────────────────
export type GameAction =
  | { type: 'ENTER_GAME'; day?: number }
  | { type: 'CLOSE_WELCOME' }
  | { type: 'ADVANCE_TUTORIAL' }
  | { type: 'CLOSE_TUTORIAL' }
  | { type: 'SPIN' }
  | { type: 'SPIN_APPLIED';   slotSymbols: Record<number, SymbolOutcome | null> }
  | { type: 'SETTLING_DONE' }
  | { type: 'LOCKS_APPLIED'; slotStates:  Record<number, SlotState> }
  | { type: 'WIN_DETECTED';  winPaths: WinPath[] }
  | { type: 'SPIN_DONE' }
  | { type: 'WIN_ACKNOWLEDGED' }
  | { type: 'ADVANCE_DAY' }
  | { type: 'SUMMARY_CONTINUE' }
  | { type: 'SELECT_FREE_GAME'; gameId: string }
  | { type: 'SELECT_SYMBOL'; sym: PayableSymbol }
  | { type: 'SHOW_PAYTABLE' }
  | { type: 'CLOSE_PAYTABLE' }
  | { type: 'SHOW_MONTHLY' }
  | { type: 'CLOSE_MONTHLY' }
  | { type: 'RETURN_TO_LOBBY' }
  // ── Monthly event actions ──────────────────────────────────────────────────
  | { type: 'ENTER_MONTHLY_LOBBY' }         // Day 6 click in normal lobby
  | { type: 'PLAY_MONTHLY_EVENT' }          // PLAY EVENT in monthly lobby → Day 6 daily game
  | { type: 'OPEN_MONTHLY_CHEST_ROOM' }     // OPEN REWARD ROOM in unlock popup
  | { type: 'OPEN_CHEST'; chestId: number } // player clicks a chest
  | { type: 'MONTHLY_SUMMARY_CONTINUE' };   // RETURN TO LOBBY from monthly summary
