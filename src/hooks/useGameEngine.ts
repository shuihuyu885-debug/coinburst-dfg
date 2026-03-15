import { useReducer } from 'react';
import type { GameState, GameAction, SlotState, WinPath } from '../types/game';
import type { PayableSymbol, SymbolOutcome }               from '../config/game';
import { generateChestPlan }                               from '../lib/monthlyEngine';
import {
  DAILY_SPIN_COUNT,
  PAYABLE_SYMBOLS,
  SYMBOL_DEFS,
  getSymbolProbs,
} from '../config/game';
import {
  BOARD_COLUMNS,
  SLOT_NEIGHBORS,
  SLOT_TO_COLUMN,
  getActiveThreshold,
} from '../config/board';

// ─── Board initialisation ─────────────────────────────────────────────────────

export function buildInitialSlotStates(day: number): Record<number, SlotState> {
  const threshold = getActiveThreshold(day);
  const states: Record<number, SlotState> = {};
  for (let n = 1; n <= 58; n++) {
    states[n] = n <= threshold ? 'active' : 'frozen';
  }
  return states;
}

export function buildInitialSlotSymbols(): Record<number, SymbolOutcome | null> {
  const symbols: Record<number, SymbolOutcome | null> = {};
  for (let n = 1; n <= 58; n++) symbols[n] = null;
  return symbols;
}

// ─── Weighted symbol generation ───────────────────────────────────────────────

export function weightedSymbol(day: number): SymbolOutcome {
  const probs = getSymbolProbs(day);
  let r = Math.random();
  for (const sym of [...PAYABLE_SYMBOLS, 'empty'] as SymbolOutcome[]) {
    r -= probs[sym];
    if (r <= 0) return sym;
  }
  return 'empty';
}

// ─── Spin resolution ──────────────────────────────────────────────────────────

/**
 * Reroll every active (non-locked, non-frozen) slot.
 * Locked slots keep their existing symbol unchanged.
 * Frozen slots remain null — not touched.
 */
export function resolveSpin(
  slotStates:  Record<number, SlotState>,
  slotSymbols: Record<number, SymbolOutcome | null>,
  day: number,
): Record<number, SymbolOutcome | null> {
  const next = { ...slotSymbols };
  for (let n = 1; n <= 58; n++) {
    if (slotStates[n] === 'active') {
      next[n] = weightedSymbol(day);
    }
    // locked → unchanged | frozen → unchanged
  }
  return next;
}

// ─── Connected-group detection ────────────────────────────────────────────────

/**
 * Find all connected groups of identical non-empty symbol type.
 *
 * - Frozen slots are excluded entirely.
 * - Both active and locked slots with the same payable symbol are eligible.
 * - Only groups of size ≥ 3 are returned.
 * - Uses SLOT_NEIGHBORS (the shared adjacency map) for all traversal.
 */
export function detectConnectedGroups(
  slotStates:  Record<number, SlotState>,
  slotSymbols: Record<number, SymbolOutcome | null>,
): number[][] {
  const visited = new Set<number>();
  const groups:  number[][] = [];

  for (let n = 1; n <= 58; n++) {
    if (visited.has(n)) continue;
    if (slotStates[n] === 'frozen') { visited.add(n); continue; }
    const outcome = slotSymbols[n];
    if (!outcome || outcome === 'empty') { visited.add(n); continue; }

    // BFS — collect connected same-symbol non-frozen slots
    const group: number[] = [];
    const queue = [n];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (visited.has(curr))           continue;
      if (slotStates[curr]  === 'frozen') { visited.add(curr); continue; }
      if (slotSymbols[curr] !== outcome)  { visited.add(curr); continue; }
      visited.add(curr);
      group.push(curr);
      for (const nb of SLOT_NEIGHBORS[curr] ?? []) {
        if (!visited.has(nb)) queue.push(nb);
      }
    }

    if (group.length >= 3) groups.push(group);
  }

  return groups;
}

// ─── Lock application ─────────────────────────────────────────────────────────

/**
 * For every group (size ≥ 3): active slots → locked; locked slots stay locked.
 */
export function applyGroupLocks(
  slotStates: Record<number, SlotState>,
  groups:     number[][],
): Record<number, SlotState> {
  const next = { ...slotStates };
  for (const group of groups) {
    for (const n of group) {
      if (next[n] === 'active') next[n] = 'locked';
    }
  }
  return next;
}

// ─── Win-path detection ───────────────────────────────────────────────────────

// Col-0 and col-6 slot numbers, used as left/right boundaries
const COL0_SLOTS = new Set(BOARD_COLUMNS[0].symbolNums);
const COL6_SLOTS = new Set(BOARD_COLUMNS[6].symbolNums);

/**
 * Detect left-to-right win paths through LOCKED slots only.
 *
 * For each payable symbol type:
 *  1. Seed BFS from locked col-0 slots of that type.
 *  2. Traverse SLOT_NEIGHBORS, visiting only locked same-type slots.
 *  3. A win exists if the BFS reaches any col-6 slot.
 *
 * Frozen slots are implicitly excluded (they can never be 'locked').
 * 'empty' slots are also implicitly excluded (they can never be 'locked'
 * because detectConnectedGroups ignores empty slots).
 */
export function findWinPaths(
  slotStates:  Record<number, SlotState>,
  slotSymbols: Record<number, SymbolOutcome | null>,
): WinPath[] {
  const wins: WinPath[] = [];

  for (const symType of PAYABLE_SYMBOLS) {
    const seeds = BOARD_COLUMNS[0].symbolNums.filter(
      n => slotStates[n] === 'locked' && slotSymbols[n] === symType,
    );
    if (seeds.length === 0) continue;

    const visited    = new Set<number>();
    const queue      = [...seeds];
    const pathSlots: number[] = [];
    let   reachedRight = false;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (visited.has(curr))              continue;
      if (slotStates[curr]  !== 'locked') continue;
      if (slotSymbols[curr] !== symType)  continue;
      visited.add(curr);
      pathSlots.push(curr);
      if (COL6_SLOTS.has(curr)) reachedRight = true;
      for (const nb of SLOT_NEIGHBORS[curr] ?? []) {
        if (!visited.has(nb)) queue.push(nb);
      }
    }

    if (reachedRight) {
      wins.push({
        symbolType: symType,
        slots:      pathSlots,
        prize:      SYMBOL_DEFS[symType].prizeValue,
      });
    }
  }

  return wins;
}

// ─── Near-win progress (BFS through locked same-symbol slots) ─────────────────

/**
 * BFS from locked col-0 slots of `sym` through locked same-symbol slots
 * via SLOT_NEIGHBORS. Returns the set of column indices (0–6) reached.
 */
export function computeNearWinProgress(
  slotStates:  Record<number, SlotState>,
  slotSymbols: Record<number, SymbolOutcome | null>,
  sym:         PayableSymbol,
): Set<number> {
  // Collect all locked same-symbol slots
  const lockedSym = new Set<number>();
  for (let n = 1; n <= 58; n++) {
    if (slotStates[n] === 'locked' && slotSymbols[n] === sym) {
      lockedSym.add(n);
    }
  }
  if (lockedSym.size === 0) return new Set<number>();

  // Split into connected components; return the one with most covered columns
  const globalVisited = new Set<number>();
  let bestCols = new Set<number>();

  for (const start of lockedSym) {
    if (globalVisited.has(start)) continue;

    // BFS from this node — strictly within lockedSym
    const component = new Set<number>();
    const stack = [start];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (component.has(curr)) continue;
      component.add(curr);
      globalVisited.add(curr);
      for (const nb of SLOT_NEIGHBORS[curr] ?? []) {
        if (lockedSym.has(nb) && !component.has(nb)) stack.push(nb);
      }
    }

    // Column coverage for this component
    const cols = new Set<number>();
    for (const n of component) {
      const c = SLOT_TO_COLUMN[n];
      if (c !== undefined) cols.add(c);
    }

    if (cols.size > bestCols.size) bestCols = cols;
  }

  return bestCols;
}

// ─── Debug: full board-pipeline inspector ─────────────────────────────────────

/**
 * Call from the browser console or a dev overlay:
 *   debugBoardPipeline(state.slotStates, state.slotSymbols, 's3')
 *
 * Logs (grouped) for the given symbol:
 *  1. All locked slots
 *  2. Every connected component (slots + columns)
 *  3. Chosen best component
 *  4. Greedy route (one slot per column)
 *  5. Column coverage count
 */
export function debugBoardPipeline(
  slotStates:  Record<number, SlotState>,
  slotSymbols: Record<number, SymbolOutcome | null>,
  sym:         PayableSymbol,
): void {
  console.group(`[BoardPipeline] sym=${sym}`);

  // 1. Locked slots
  const lockedSym: number[] = [];
  for (let n = 1; n <= 58; n++) {
    if (slotStates[n] === 'locked' && slotSymbols[n] === sym) lockedSym.push(n);
  }
  console.log('1. Locked slots:', lockedSym, `(${lockedSym.length} total)`);

  if (lockedSym.length === 0) { console.groupEnd(); return; }

  // 2. Connected components
  const lockedSet     = new Set(lockedSym);
  const globalVisited = new Set<number>();
  const components:   { slots: number[]; cols: number[] }[] = [];

  for (const start of lockedSet) {
    if (globalVisited.has(start)) continue;
    const comp  = new Set<number>();
    const stack = [start];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (comp.has(curr)) continue;
      comp.add(curr);
      globalVisited.add(curr);
      for (const nb of SLOT_NEIGHBORS[curr] ?? []) {
        if (lockedSet.has(nb) && !comp.has(nb)) stack.push(nb);
      }
    }
    const cols = [...new Set([...comp].map(n => SLOT_TO_COLUMN[n]).filter(c => c !== undefined))].sort((a, b) => a - b);
    components.push({ slots: [...comp].sort((a, b) => a - b), cols });
  }

  console.log('2. Connected components:');
  components.forEach((c, i) => {
    console.log(`   [${i}] slots=${JSON.stringify(c.slots)}  cols=${JSON.stringify(c.cols)}  (${c.cols.length} cols)`);
  });

  // 3. Best component (most columns)
  const best = components.reduce((a, b) => b.cols.length > a.cols.length ? b : a, components[0]);
  console.log('3. Best component:', best);

  // 4. Greedy route
  const byCol = new Map<number, number[]>();
  for (const n of best.slots) {
    const col = SLOT_TO_COLUMN[n];
    if (col === undefined) continue;
    if (!byCol.has(col)) byCol.set(col, []);
    byCol.get(col)!.push(n);
  }

  const route: { col: number; chosen: number; candidates: number[] }[] = [];
  let prevChosen: number | null = null;
  for (const col of [...byCol.keys()].sort((a, b) => a - b)) {
    const candidates = byCol.get(col)!;
    let chosen = candidates[0];
    if (prevChosen !== null) {
      const prevNbs = new Set(SLOT_NEIGHBORS[prevChosen] ?? []);
      const direct  = candidates.find(c => prevNbs.has(c));
      if (direct !== undefined) chosen = direct;
    }
    route.push({ col, chosen, candidates });
    prevChosen = chosen;
  }

  console.log('4. Greedy route:');
  route.forEach(r => {
    const isForced = r.candidates.length > 1;
    console.log(`   col${r.col}: chosen=${r.chosen}${isForced ? `  (candidates=${JSON.stringify(r.candidates)})` : ''}`);
  });

  // 5. Coverage
  console.log(`5. Column coverage: ${route.length} / 7  (${route.map(r => r.col).join(',')})`);

  console.groupEnd();
}

// ─── Default selected symbol (auto-pick) ──────────────────────────────────────

/**
 * Returns the symbol with the most BFS-reachable columns from col-0.
 * Tie-break 1: highest locked slot count overall.
 * Tie-break 2: higher prize tier (s7 > s6 > ... > s1).
 * Returns null if no locked symbols exist anywhere.
 */
export function defaultSelectedSymbol(
  slotStates:  Record<number, SlotState>,
  slotSymbols: Record<number, SymbolOutcome | null>,
): PayableSymbol | null {
  // Check if any locked symbols exist
  let anyLocked = false;
  for (let n = 1; n <= 58; n++) {
    if (slotStates[n] === 'locked' && slotSymbols[n] && slotSymbols[n] !== 'empty') {
      anyLocked = true;
      break;
    }
  }
  if (!anyLocked) return null;

  // Count locked slots per symbol
  const lockedCount: Record<string, number> = {};
  for (const sym of PAYABLE_SYMBOLS) lockedCount[sym] = 0;
  for (let n = 1; n <= 58; n++) {
    if (slotStates[n] === 'locked') {
      const s = slotSymbols[n];
      if (s && s !== 'empty') lockedCount[s as PayableSymbol]++;
    }
  }

  // Compute BFS column reach per symbol
  let best: PayableSymbol | null = null;
  let bestCols  = -1;
  let bestLocks = -1;
  // Iterate s7 down to s1 so higher tier wins ties automatically
  for (let i = PAYABLE_SYMBOLS.length - 1; i >= 0; i--) {
    const sym  = PAYABLE_SYMBOLS[i];
    const cols  = computeNearWinProgress(slotStates, slotSymbols, sym).size;
    const locks = lockedCount[sym];
    if (
      cols  > bestCols ||
      (cols === bestCols && locks > bestLocks)
    ) {
      best      = sym;
      bestCols  = cols;
      bestLocks = locks;
    }
  }

  return best;
}

// ─── Day advancement ──────────────────────────────────────────────────────────

/**
 * Compute the state delta for advancing to the next day:
 * - New slots (previously frozen): frozen → active, symbol = null.
 * - Existing active slots with symbols: untouched (player keeps their reveals).
 * - Locked slots: completely unchanged.
 * - spinsLeft and dailyPaidSymbols reset.
 */
export function computeDayAdvance(state: GameState): Partial<GameState> {
  const newDay       = Math.min(state.currentDay + 1, 7);
  const oldThreshold = getActiveThreshold(state.currentDay);
  const newThreshold = getActiveThreshold(newDay);

  const newSlotStates  = { ...state.slotStates };
  const newSlotSymbols = { ...state.slotSymbols };

  for (let n = oldThreshold + 1; n <= newThreshold; n++) {
    if (newSlotStates[n] === 'frozen') {
      newSlotStates[n]  = 'active';
      newSlotSymbols[n] = null;
    }
  }

  return {
    currentDay:       newDay,
    slotStates:       newSlotStates,
    slotSymbols:      newSlotSymbols,
    spinsLeft:        DAILY_SPIN_COUNT,
    dailyPaidSymbols: [],
    winPaths:         [],
  };
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

const DEV_SKIP_INTRO = false;

const initialState: GameState = {
  phase:               DEV_SKIP_INTRO ? 'game_idle' : 'lobby',
  slotStates:          buildInitialSlotStates(1),
  slotSymbols:         buildInitialSlotSymbols(),
  spinsLeft:           DAILY_SPIN_COUNT,
  currentDay:          1,
  spinCount:           0,
  dailyPaidSymbols:    [],
  winPaths:            [],
  wonPrize:            null,
  totalWonThisSession: [],
  showTutorial:        !DEV_SKIP_INTRO,
  tutorialStep:        0,
  monthlyProgress:     38,
  selectedSymbol:      null,
  selectedSymbolSource:'auto' as const,
  // Monthly event
  fromMonthlyFlow:         false,
  dailyPlayCountThisMonth: 10, // demo value; real value comes from server
  monthlyChestPlan:        null,
  openedChestIds:          [],
  monthlyTotalCash:        0,
  monthlyTotalSpins:       0,
};

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {

    case 'ENTER_GAME': {
      const day = action.day ?? 1;
      return {
        ...state,
        phase:                'welcome',
        slotStates:           buildInitialSlotStates(day),
        slotSymbols:          buildInitialSlotSymbols(),
        spinsLeft:            DAILY_SPIN_COUNT,
        spinCount:            0,
        currentDay:           day,
        dailyPaidSymbols:     [],
        winPaths:             [],
        wonPrize:             null,
        selectedSymbol:       null,
        selectedSymbolSource: 'auto',
      };
    }

    case 'CLOSE_WELCOME':
      return { ...state, phase: state.showTutorial ? 'tutorial' : 'game_idle' };

    case 'ADVANCE_TUTORIAL':
      if (state.tutorialStep === 0) return { ...state, tutorialStep: 1 };
      return { ...state, phase: 'game_idle', showTutorial: false, tutorialStep: 0 };

    case 'CLOSE_TUTORIAL':
      return { ...state, phase: 'game_idle', showTutorial: false, tutorialStep: 0 };

    case 'SPIN': {
      if (state.spinsLeft <= 0 || state.phase !== 'game_idle') return state;
      return {
        ...state,
        phase:     'spinning',
        spinsLeft: state.spinsLeft - 1,
        spinCount: state.spinCount + 1,
      };
    }

    case 'SPIN_APPLIED': {
      // Phase → 'settling': symbols are applied, SpinCyclers begin their landing
      // sequences. Do NOT enter 'locking' yet — the board is still visually active.
      const newSlotSymbols = action.slotSymbols;
      let newSelectedSymbol = state.selectedSymbol;
      if (state.selectedSymbolSource === 'auto') {
        newSelectedSymbol = defaultSelectedSymbol(state.slotStates, newSlotSymbols);
      }
      return {
        ...state,
        phase:          'settling',
        slotSymbols:    newSlotSymbols,
        selectedSymbol: newSelectedSymbol,
      };
    }

    case 'SETTLING_DONE':
      // All SpinCycler landing animations are now complete — board is visually stable.
      return { ...state, phase: 'locking' };

    case 'LOCKS_APPLIED': {
      const newSlotStates = action.slotStates;
      let newSelectedSymbol = state.selectedSymbol;
      if (state.selectedSymbolSource === 'auto') {
        newSelectedSymbol = defaultSelectedSymbol(newSlotStates, state.slotSymbols);
      }
      return {
        ...state,
        slotStates:     newSlotStates,
        selectedSymbol: newSelectedSymbol,
      };
    }

    case 'SELECT_SYMBOL':
      return {
        ...state,
        selectedSymbol:       action.sym,
        selectedSymbolSource: 'user',
      };

    case 'WIN_DETECTED': {
      let totalCash = 0;
      let totalFS   = 0;
      for (const w of action.winPaths) {
        const def = SYMBOL_DEFS[w.symbolType];
        if (def.prizeKind === 'freeSpins') {
          totalFS += w.prize;
        } else {
          totalCash += w.prize;
        }
      }

      let prizeString: string;
      if (totalCash > 0 && totalFS > 0) {
        prizeString = `£${totalCash} + ${totalFS} Free Spins`;
      } else if (totalFS > 0) {
        prizeString = `${totalFS} Free Spins`;
      } else {
        prizeString = `£${totalCash}`;
      }

      const newPaid  = [
        ...state.dailyPaidSymbols,
        ...action.winPaths.map(w => w.symbolType),
      ] as PayableSymbol[];
      const wonPrize = {
        day:         state.currentDay,
        label:       action.winPaths.map(w => SYMBOL_DEFS[w.symbolType].name).join(' + '),
        description: 'Path Complete!',
        value:       prizeString,
        tier:        'gold' as const,
      };
      return {
        ...state,
        phase:               'win',
        winPaths:            action.winPaths,
        dailyPaidSymbols:    newPaid,
        wonPrize,
        totalWonThisSession: [...state.totalWonThisSession, prizeString],
      };
    }

    case 'SPIN_DONE': {
      if (state.spinsLeft <= 0 && state.fromMonthlyFlow) {
        return { ...state, phase: 'monthly_unlock_popup', winPaths: [] };
      }
      return {
        ...state,
        phase:    state.spinsLeft <= 0 ? 'summary_daily' : 'game_idle',
        winPaths: [],
      };
    }

    case 'WIN_ACKNOWLEDGED': {
      if (state.spinsLeft <= 0 && state.fromMonthlyFlow) {
        return { ...state, phase: 'monthly_unlock_popup' };
      }
      return {
        ...state,
        phase: state.spinsLeft <= 0 ? 'summary_win' : 'game_idle',
      };
    }

    case 'ADVANCE_DAY': {
      const update = computeDayAdvance(state);
      return { ...state, ...update, phase: 'game_idle' };
    }

    case 'SUMMARY_CONTINUE':
      return { ...state, phase: 'lobby' };

    case 'SELECT_FREE_GAME':
      return { ...state, phase: 'summary_win' };

    case 'SHOW_PAYTABLE':  return { ...state, phase: 'paytable'     };
    case 'CLOSE_PAYTABLE': return { ...state, phase: 'game_idle'    };
    case 'SHOW_MONTHLY':   return { ...state, phase: 'monthly_game' };
    case 'CLOSE_MONTHLY':  return { ...state, phase: 'lobby'       };

    case 'RETURN_TO_LOBBY':
      return {
        ...state,
        phase:               'lobby',
        slotStates:          buildInitialSlotStates(1),
        slotSymbols:         buildInitialSlotSymbols(),
        spinsLeft:           DAILY_SPIN_COUNT,
        spinCount:           0,
        currentDay:          1,
        dailyPaidSymbols:    [],
        winPaths:            [],
        wonPrize:            null,
        fromMonthlyFlow:     false,
        monthlyChestPlan:    null,
        openedChestIds:      [],
        monthlyTotalCash:    0,
        monthlyTotalSpins:   0,
      };

    // ── Monthly event ────────────────────────────────────────────────────────

    case 'ENTER_MONTHLY_LOBBY':
      return { ...state, phase: 'monthly_lobby' };

    case 'PLAY_MONTHLY_EVENT': {
      // Enter Day 6 daily game with fromMonthlyFlow flag
      return {
        ...state,
        phase:                'welcome',
        fromMonthlyFlow:      true,
        slotStates:           buildInitialSlotStates(6),
        slotSymbols:          buildInitialSlotSymbols(),
        spinsLeft:            DAILY_SPIN_COUNT,
        spinCount:            0,
        currentDay:           6,
        dailyPaidSymbols:     [],
        winPaths:             [],
        wonPrize:             null,
        selectedSymbol:       null,
        selectedSymbolSource: 'auto',
      };
    }

    case 'OPEN_MONTHLY_CHEST_ROOM': {
      // Generate chest plan now — fully predetermined before player opens anything
      const chestPlan = generateChestPlan(state.dailyPlayCountThisMonth);
      return {
        ...state,
        phase:             'monthly_chest_game',
        monthlyChestPlan:  chestPlan,
        openedChestIds:    [],
        monthlyTotalCash:  0,
        monthlyTotalSpins: 0,
      };
    }

    case 'OPEN_CHEST': {
      const plan   = state.monthlyChestPlan;
      const chest  = plan?.find(c => c.id === action.chestId);
      if (!chest || state.openedChestIds.includes(action.chestId)) return state;

      const newCash  = chest.reward.kind === 'cash'
        ? state.monthlyTotalCash  + chest.reward.amount
        : state.monthlyTotalCash;
      const newSpins = chest.reward.kind === 'freeSpins'
        ? state.monthlyTotalSpins + chest.reward.amount
        : state.monthlyTotalSpins;

      const allOpened = plan!.length === state.openedChestIds.length + 1;

      return {
        ...state,
        phase:            allOpened ? 'monthly_summary' : 'monthly_chest_game',
        openedChestIds:   [...state.openedChestIds, action.chestId],
        monthlyTotalCash:  newCash,
        monthlyTotalSpins: newSpins,
      };
    }

    case 'MONTHLY_SUMMARY_CONTINUE':
      return {
        ...state,
        phase:             'lobby',
        fromMonthlyFlow:   false,
        monthlyChestPlan:  null,
        openedChestIds:    [],
        monthlyTotalCash:  0,
        monthlyTotalSpins: 0,
      };

    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useGameEngine() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const actions = {
    enterGame:       (day?: number) => dispatch({ type: 'ENTER_GAME', day }),
    closeWelcome:    () => dispatch({ type: 'CLOSE_WELCOME'    }),
    advanceTutorial: () => dispatch({ type: 'ADVANCE_TUTORIAL' }),
    closeTutorial:   () => dispatch({ type: 'CLOSE_TUTORIAL'   }),
    showPaytable:    () => dispatch({ type: 'SHOW_PAYTABLE'    }),
    closePaytable:   () => dispatch({ type: 'CLOSE_PAYTABLE'   }),
    showMonthly:     () => dispatch({ type: 'SHOW_MONTHLY'     }),
    closeMonthly:    () => dispatch({ type: 'CLOSE_MONTHLY'    }),
    winAcknowledged: () => dispatch({ type: 'WIN_ACKNOWLEDGED' }),
    summaryContinue: () => dispatch({ type: 'SUMMARY_CONTINUE' }),
    advanceDay:      () => dispatch({ type: 'ADVANCE_DAY'      }),
    selectFreeGame:  (gameId: string) => dispatch({ type: 'SELECT_FREE_GAME', gameId }),
    returnToLobby:   () => dispatch({ type: 'RETURN_TO_LOBBY'  }),
    selectSymbol:    (sym: PayableSymbol) => dispatch({ type: 'SELECT_SYMBOL', sym }),
    // Monthly event
    enterMonthlyLobby:    () => dispatch({ type: 'ENTER_MONTHLY_LOBBY'     }),
    playMonthlyEvent:     () => dispatch({ type: 'PLAY_MONTHLY_EVENT'      }),
    openMonthlyChestRoom: () => dispatch({ type: 'OPEN_MONTHLY_CHEST_ROOM' }),
    openChest:            (chestId: number) => dispatch({ type: 'OPEN_CHEST', chestId }),
    monthlySummaryContinue: () => dispatch({ type: 'MONTHLY_SUMMARY_CONTINUE' }),
  };

  return { state, dispatch, actions };
}
