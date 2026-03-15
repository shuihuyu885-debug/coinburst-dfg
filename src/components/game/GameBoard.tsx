import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { SymbolNode } from './SymbolNode';
import type { SlotState, SymbolOutcome, WinPath, PayableSymbol } from '../../types/game';
import {
  BOARD_COLUMNS,
  BOARD_VIEWPORT,
  SYMBOL_SIZE,
  DAY_LABELS,
  SLOT_NEIGHBORS,
  SLOT_TO_COLUMN,
  slotCenter,
  getActiveThreshold,
} from '../../config/board';
import { SYMBOL_DEFS, PAYABLE_SYMBOLS } from '../../config/game';
import { THEME } from '../../config/theme';

// ─── Symbol cycling for spin phase ────────────────────────────────────────────

function CyclerIcon({ sym, size }: { sym: PayableSymbol; size: number }) {
  const def = SYMBOL_DEFS[sym];
  const s   = size * 0.52;
  switch (def.svgCase) {
    case 1: return <svg width={s} height={s} viewBox="0 0 24 24" fill={def.color}><path d="M12 2L22 9 12 22 2 9Z"/></svg>;
    case 2: return <svg width={s} height={s} viewBox="0 0 24 24" fill={def.color}><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>;
    case 3: return <svg width={s} height={s} viewBox="0 0 24 24" fill={def.color}><path d="M2 19h20v2H2zM3 15l4-8 5 5 5-9 4 12H3z"/></svg>;
    case 4: return <svg width={s} height={s} viewBox="0 0 24 24" fill={def.color}><path d="M13 2L4.5 13.5H11L10 22l9.5-11.5H13L13 2z"/></svg>;
    case 5: return <svg width={s} height={s} viewBox="0 0 24 24" fill={def.color}><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36A5.5 5.5 0 0 1 12 3z"/></svg>;
    case 6: return <svg width={s} height={s} viewBox="0 0 24 24" fill={def.color}><circle cx="12" cy="7" r="4"/><circle cx="7" cy="14" r="4"/><circle cx="17" cy="14" r="4"/><rect x="10" y="14" width="4" height="6" rx="1"/></svg>;
    case 7: return <svg width={s} height={s} viewBox="0 0 24 24"><text x="3" y="20" fontFamily="Arial Black, sans-serif" fontSize="22" fontWeight="900" fill={def.color}>7</text></svg>;
    default: return null;
  }
}

/**
 * Spin timing arc (within the 1500ms rerollDelay window):
 *   0–150ms    fade-in (opacity 0→1, 0.22s ease-in)
 *   150–900ms  fast cycling    75ms/frame  (~10 symbols/sec)
 *   900–1250ms medium cycling  140ms/frame (~7 symbols/sec)  ← perceptible slow-down
 *   1250ms+    slow cycling    260ms/frame (~4 symbols/sec)  ← clearly decelerating
 *
 * When isSpinning stops (SPIN_APPLIED fires at rerollDelay):
 *   Stagger by column (col × 45ms), then fade out over 0.32s.
 *   SymbolNode's spring drop-in plays underneath during the fade-out.
 */
/**
 * Spin cycling overlay — single continuous arc: fast → slow → snap → bounce → done.
 *
 *  SPIN   — constant 75ms/frame (fast, no deceleration — spinning is pure speed)
 *  SETTLE — isSpinning goes false; cycleRef keeps running at 75ms during the column-
 *           stagger delay (col × 45ms) — no freeze between phases. Then SETTLE_STEPS
 *           6 symbol changes with ×1.28 increasing delays (35→45→57→73→94→120ms ≈ 424ms),
 *           matching spinning's ~6 changes but visibly decelerating. Then snap.
 *  BOUNCE — scale pulse on the landed symbol (same 280ms for every slot).
 *  END    — vanishes; SymbolNode below already shows the same symbol at rest.
 */
function SpinCycler({
  symbolNum, isSpinning, slotState, size, currentSymbol, targetSymbol,
}: {
  symbolNum:     number;
  isSpinning:    boolean;
  slotState:     SlotState;
  size:          number;
  currentSymbol: SymbolOutcome | null;
  targetSymbol:  SymbolOutcome | null;
}) {
  const L = PAYABLE_SYMBOLS.length;

  const [idx,      setIdx]      = useState(0);
  const [visible,  setVisible]  = useState(false);
  const [bouncing, setBouncing] = useState(false);

  const cycleRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idxRef     = useRef(0);
  const stepRef    = useRef(1);
  const wasSpinRef = useRef(false);

  useEffect(() => {
    const clearAll = () => {
      if (cycleRef.current) { clearInterval(cycleRef.current); cycleRef.current = null; }
      if (stopRef.current)  { clearTimeout(stopRef.current);   stopRef.current  = null; }
    };

    const switchSpeed = (ms: number) => {
      if (cycleRef.current) { clearInterval(cycleRef.current); cycleRef.current = null; }
      cycleRef.current = setInterval(() => {
        idxRef.current = (idxRef.current + stepRef.current) % L;
        setIdx(idxRef.current);
      }, ms);
    };

    if (isSpinning && slotState === 'active') {
      // ── Spinning phase: constant fast cycling only — no deceleration here ──────
      wasSpinRef.current = true;
      clearAll();

      const prevIdx = (currentSymbol && currentSymbol !== 'empty')
        ? PAYABLE_SYMBOLS.indexOf(currentSymbol as typeof PAYABLE_SYMBOLS[number])
        : -1;

      idxRef.current  = prevIdx >= 0 ? prevIdx : Math.floor(Math.random() * L);
      stepRef.current = 1 + Math.floor(Math.random() * 3); // 1,2,3 — all coprime with 7
      setIdx(idxRef.current);
      setBouncing(false);
      setVisible(true);

      switchSpeed(75);

    } else {
      // ── Settling phase: 6 steps at 75ms each, then snap + bounce ───────────────
      // cycleRef is intentionally kept alive by the cleanup (see return below)
      // so cycling continues uninterrupted across the phase boundary.
      if (!wasSpinRef.current) return;
      wasSpinRef.current = false;

      stepRef.current = 1;

      const col      = SLOT_TO_COLUMN[symbolNum] ?? 0;
      const colDelay = col * 45; // left-to-right stagger 0–270ms

      const tIdx = (targetSymbol && targetSymbol !== 'empty')
        ? PAYABLE_SYMBOLS.indexOf(targetSymbol as typeof PAYABLE_SYMBOLS[number])
        : -1;

      const SETTLE_STEPS = 4;
      const SETTLE_MS    = 75;

      stopRef.current = setTimeout(() => {
        if (cycleRef.current) { clearInterval(cycleRef.current); cycleRef.current = null; }

        let step = 0;

        const next = () => {
          if (step >= SETTLE_STEPS) {
            if (tIdx === -1) { setVisible(false); return; }
            idxRef.current = tIdx;
            setIdx(tIdx);
            setBouncing(true);
            stopRef.current = setTimeout(() => { setBouncing(false); setVisible(false); }, 80);
            return;
          }
          stopRef.current = setTimeout(() => {
            idxRef.current = (idxRef.current + stepRef.current) % L;
            setIdx(idxRef.current);
            step++;
            next();
          }, SETTLE_MS);
        };

        next();
      }, colDelay);
    }

    // When transitioning spinning→settling, preserve cycleRef so the interval
    // keeps firing with no gap across the effect cleanup boundary.
    return () => {
      if (stopRef.current) { clearTimeout(stopRef.current); stopRef.current = null; }
      if (!wasSpinRef.current) {
        // settling already started (or never spun) — safe to clear the interval
        if (cycleRef.current) { clearInterval(cycleRef.current); cycleRef.current = null; }
      }
      // if wasSpinRef is still true we're mid-spin→settle: leave cycleRef running
    };
  }, [isSpinning]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!visible || slotState !== 'active') return null;

  const sym = PAYABLE_SYMBOLS[idx];
  const def = SYMBOL_DEFS[sym];

  return (
    <div style={{
      position:       'absolute',
      inset:          0,
      borderRadius:   '50%',
      // Two-layer background: solid #0a0820 base (fully opaque) prevents SymbolNode
      // from bleeding through the semi-transparent tint layer. Visual result is
      // identical to SymbolNode's active-with-symbol background, so the instant
      // hide at landing end is imperceptible.
      background:     `radial-gradient(circle at 35% 35%, ${def.color}22, transparent), #0a0820`,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      zIndex:         20,
      pointerEvents:  'none',
      overflow:       'hidden',
    }}>
      {/* Shine — matches SymbolNode active shine exactly */}
      <div style={{
        position: 'absolute', top: '8%', left: '12%',
        width: '30%', height: '25%', borderRadius: '50%',
        background: 'rgba(255,255,255,0.12)', filter: 'blur(3px)',
      }} />
      <motion.div
        animate={{ scale: bouncing ? [1, 1.1, 1] : 1 }}
        transition={{ duration: 0.08, ease: 'easeOut' }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <CyclerIcon sym={sym} size={size} />
      </motion.div>
    </div>
  );
}

// ─── GameBoardProps ────────────────────────────────────────────────────────────

interface GameBoardProps {
  slotStates:      Record<number, SlotState>;
  slotSymbols:     Record<number, SymbolOutcome | null>;
  winPaths:        WinPath[];
  currentDay:      number;
  revealTrigger?:  number;
  isWelcomeOpen?:  boolean;   // true while the Welcome popup is covering the board
  isSpinning?:     boolean;   // true during the 'spinning' phase — shows spin overlay on active slots
  selectedSymbol?: PayableSymbol | null;
  containerWidth?: number;
  onSymbolClick?:  (sym: PayableSymbol, e: React.MouseEvent) => void;
}

// ─── Route computation ────────────────────────────────────────────────────────
// For the selected symbol: find the best connected component, then pick one
// representative slot per column (preferring direct neighbours of the previous
// column's chosen slot) to form a clean single-path highlight.

function computeRouteSlots(
  slotStates:  Record<number, SlotState>,
  slotSymbols: Record<number, SymbolOutcome | null>,
  sym:         PayableSymbol | null,
): Set<number> {
  if (!sym) return new Set();

  const lockedSym = new Set<number>();
  for (let n = 1; n <= 58; n++) {
    if (slotStates[n] === 'locked' && slotSymbols[n] === sym) lockedSym.add(n);
  }
  if (lockedSym.size === 0) return new Set();

  // Find connected component with most column coverage
  const globalVisited = new Set<number>();
  let bestComponent   = new Set<number>();

  for (const start of lockedSym) {
    if (globalVisited.has(start)) continue;
    const comp  = new Set<number>();
    const stack = [start];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (comp.has(curr)) continue;
      comp.add(curr);
      globalVisited.add(curr);
      for (const nb of SLOT_NEIGHBORS[curr] ?? []) {
        if (lockedSym.has(nb) && !comp.has(nb)) stack.push(nb);
      }
    }
    const colCount     = new Set([...comp].map(n => SLOT_TO_COLUMN[n])).size;
    const bestColCount = new Set([...bestComponent].map(n => SLOT_TO_COLUMN[n])).size;
    if (colCount > bestColCount) bestComponent = comp;
  }

  if (bestComponent.size === 0) return new Set();

  // Group by column
  const byCol = new Map<number, number[]>();
  for (const n of bestComponent) {
    const col = SLOT_TO_COLUMN[n];
    if (!byCol.has(col)) byCol.set(col, []);
    byCol.get(col)!.push(n);
  }

  // Greedy: pick one slot per column, prefer direct neighbour of previous chosen
  const routeSlots  = new Set<number>();
  let   prevChosen: number | null = null;

  for (const col of [...byCol.keys()].sort((a, b) => a - b)) {
    const candidates = byCol.get(col)!;
    let chosen = candidates[0];

    if (prevChosen !== null) {
      const prevNbs  = new Set(SLOT_NEIGHBORS[prevChosen] ?? []);
      const direct   = candidates.find(c => prevNbs.has(c));
      if (direct !== undefined) chosen = direct;
    }

    routeSlots.add(chosen);
    prevChosen = chosen;
  }

  return routeSlots;
}

// ─── Win-path SVG overlay ─────────────────────────────────────────────────────
// Draws glowing edges between adjacent slots that share a win path.

function WinPathOverlay({ winPaths }: { winPaths: WinPath[] }) {
  if (winPaths.length === 0) return null;

  // Collect unique edges for each win path
  type Edge = { x1: number; y1: number; x2: number; y2: number; color: string };
  const edges: Edge[] = [];
  const edgeKeys = new Set<string>();

  for (const wp of winPaths) {
    const slotSet = new Set(wp.slots);
    for (const n of wp.slots) {
      for (const nb of SLOT_NEIGHBORS[n] ?? []) {
        if (!slotSet.has(nb)) continue;
        const key = `${Math.min(n, nb)}-${Math.max(n, nb)}-${wp.symbolType}`;
        if (edgeKeys.has(key)) continue;
        edgeKeys.add(key);
        const a = slotCenter(n);
        const b = slotCenter(nb);
        edges.push({ x1: a.cx, y1: a.cy, x2: b.cx, y2: b.cy, color: THEME.neon.gold });
      }
    }
  }

  if (edges.length === 0) return null;

  return (
    <svg
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5 }}
      width={BOARD_VIEWPORT.width}
      height={BOARD_VIEWPORT.height}
    >
      <defs>
        <filter id="glow-win">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      {edges.map((e, i) => (
        <React.Fragment key={i}>
          <motion.line
            x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
            stroke={e.color} strokeWidth={3}
            strokeLinecap="round" filter="url(#glow-win)"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
          />
          <motion.line
            x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
            stroke="white" strokeWidth={1.5}
            strokeLinecap="round" strokeOpacity={0.5}
            initial={{ opacity: 0 }} animate={{ opacity: 0.5 }}
            transition={{ duration: 0.4, delay: i * 0.04 + 0.1 }}
          />
        </React.Fragment>
      ))}
    </svg>
  );
}

// ─── Lock connector lines ─────────────────────────────────────────────────────
// For the selected symbol: draws lines only along the best-route (one slot per
// column). For all other locked symbols: draws all adjacent same-symbol edges.

function LockConnectorLines({
  slotStates, slotSymbols, selectedSymbol,
}: {
  slotStates:      Record<number, SlotState>;
  slotSymbols:     Record<number, SymbolOutcome | null>;
  selectedSymbol?: PayableSymbol | null;
}) {
  const routeSlots = computeRouteSlots(slotStates, slotSymbols, selectedSymbol ?? null);

  type Edge = { x1: number; y1: number; x2: number; y2: number; color: string };
  const edges: Edge[] = [];
  const edgeKeys = new Set<string>();

  for (let n = 1; n <= 58; n++) {
    if (slotStates[n] !== 'locked') continue;
    const sym = slotSymbols[n];
    if (!sym || sym === 'empty') continue;
    const color         = SYMBOL_DEFS[sym as keyof typeof SYMBOL_DEFS]?.color ?? THEME.neon.cyan;
    const isSelectedSym = sym === selectedSymbol;

    for (const nb of SLOT_NEIGHBORS[n] ?? []) {
      if (nb <= n) continue;
      if (slotStates[nb] !== 'locked') continue;
      if (slotSymbols[nb] !== sym) continue;

      // For the selected symbol: only draw edges where BOTH endpoints are on the route
      if (isSelectedSym && !(routeSlots.has(n) && routeSlots.has(nb))) continue;

      const key = `${n}-${nb}`;
      if (edgeKeys.has(key)) continue;
      edgeKeys.add(key);

      const a = slotCenter(n);
      const b = slotCenter(nb);
      edges.push({ x1: a.cx, y1: a.cy, x2: b.cx, y2: b.cy, color });
    }
  }

  if (edges.length === 0) return null;

  return (
    <svg
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
      width={BOARD_VIEWPORT.width}
      height={BOARD_VIEWPORT.height}
    >
      {edges.map((e, i) => (
        <line
          key={i}
          x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
          stroke={e.color} strokeWidth={1.5}
          strokeOpacity={0.5} strokeDasharray="4 2"
        />
      ))}
    </svg>
  );
}

// ─── Day labels (right side, rotated) ────────────────────────────────────────
// Lit for days ≤ currentDay; animates in when the current day activates.

function DayLabels({ currentDay, animatingDay }: { currentDay: number; animatingDay: boolean }) {
  return (
    <>
      {DAY_LABELS.map(({ day, x, y }) => {
        const isActive  = day <= currentDay;
        const isCurrent = day === currentDay;
        const color     = isCurrent ? THEME.neon.gold
          : isActive    ? THEME.neon.cyan
          :                THEME.text.muted;

        return (
          <motion.div
            key={day}
            animate={isCurrent && animatingDay
              ? { filter: ['brightness(0.3)', 'brightness(2.2)', 'brightness(1)'] }
              : undefined
            }
            transition={isCurrent && animatingDay
              ? { duration: 0.5, ease: 'easeOut' }
              : undefined
            }
            style={{
              position:      'absolute',
              left:          x - 28,
              top:           y - 14,
              transform:     `rotate(${29.85}deg) skewX(${3.63}deg)`,
              width:         62,
              textAlign:     'center',
              fontFamily:    THEME.font.display,
              fontSize:      10,
              fontWeight:    700,
              color,
              letterSpacing: '0.05em',
              textShadow:    isCurrent ? THEME.glow.gold : isActive ? THEME.glow.cyan : 'none',
              whiteSpace:    'nowrap',
              opacity:       isActive ? 1 : 0.35,
            }}
          >
            {`Day ${day}`}
          </motion.div>
        );
      })}
    </>
  );
}

// ─── Main GameBoard ───────────────────────────────────────────────────────────

export function GameBoard({
  slotStates, slotSymbols, winPaths, currentDay, revealTrigger, isWelcomeOpen, isSpinning,
  selectedSymbol, containerWidth, onSymbolClick,
}: GameBoardProps) {
  const designWidth = BOARD_VIEWPORT.width;
  const scale       = containerWidth ? Math.min(1, containerWidth / designWidth) : 1;

  // ── Day-unlock reveal animation ──────────────────────────────────────────────
  const [revealingSlots, setRevealingSlots] = useState<Set<number>>(new Set());
  const [shouldAnimate,  setShouldAnimate]  = useState(false);
  const [animatingDay,   setAnimatingDay]   = useState(false);

  // Helper: compute the set of newly-unlocked slots for the current day
  function newlyUnlockedSlots() {
    const lo = currentDay === 1 ? 1 : getActiveThreshold(currentDay - 1) + 1;
    const hi = getActiveThreshold(currentDay);
    const s = new Set<number>();
    for (let n = lo; n <= hi; n++) s.add(n);
    return s;
  }

  // Pre-mount frozen covers while the Welcome popup is visible.
  // This guarantees covers are already in the DOM before the user clicks "LET'S PLAY",
  // so there is no render-cycle gap where active slots are visible without a cover.
  useEffect(() => {
    if (!isWelcomeOpen) return;
    setRevealingSlots(newlyUnlockedSlots());
    setShouldAnimate(false);
    setAnimatingDay(false);
  }, [isWelcomeOpen, currentDay]); // eslint-disable-line react-hooks/exhaustive-deps

  // Animate trigger — fires when the popup closes (or on ADVANCE_DAY).
  // Covers are already mounted for the welcome case; this just flips them to animated.
  // For ADVANCE_DAY there is no pre-mount, so we also set revealingSlots here.
  useEffect(() => {
    if (!revealTrigger) return; // 0 or undefined → no trigger yet
    setRevealingSlots(newlyUnlockedSlots());
    setShouldAnimate(true);
    setAnimatingDay(true);

    const t = setTimeout(() => {
      setRevealingSlots(new Set());
      setShouldAnimate(false);
      setAnimatingDay(false);
    }, 1300);
    return () => clearTimeout(t);
  }, [revealTrigger]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lowest slot number in the reveal range (for stagger offset)
  const revealLo = currentDay === 1 ? 1 : getActiveThreshold(currentDay - 1) + 1;

  // Build a set of slot numbers that are on any win path (for 'winning' visual state)
  const winningSlots = new Set<number>();
  for (const wp of winPaths) {
    for (const n of wp.slots) winningSlots.add(n);
  }

  // Route slots for the selected symbol (one per column — used for dimming off-route nodes)
  const routeSlots = computeRouteSlots(slotStates, slotSymbols, selectedSymbol ?? null);

  return (
    <div
      style={{
        position:        'relative',
        width:            designWidth,
        height:           BOARD_VIEWPORT.height,
        transformOrigin:  'top center',
        transform:        `scale(${scale})`,
        marginBottom:     scale < 1 ? -(BOARD_VIEWPORT.height * (1 - scale)) : 0,
      }}
    >
      {/* Connector lines — route-only for selected symbol */}
      <LockConnectorLines slotStates={slotStates} slotSymbols={slotSymbols} selectedSymbol={selectedSymbol} />

      {/* Win-path glow overlay */}
      {winPaths.length > 0 && (
        <WinPathOverlay winPaths={winPaths} />
      )}

      {/* Day labels — current day brightens on entry */}
      <DayLabels currentDay={currentDay} animatingDay={animatingDay} />

      {/* All symbol nodes */}
      {BOARD_COLUMNS.map((colDef, col) =>
        colDef.slots.map((topY, slotIdx) => {
          const symbolNum   = colDef.symbolNums[slotIdx];
          const slotState   = slotStates[symbolNum];
          const symbolType  = slotSymbols[symbolNum];
          const isWinning   = winningSlots.has(symbolNum);
          const visualState: SlotState | 'winning' = isWinning ? 'winning' : slotState;
          const nodeKey     = `${col}-${slotIdx}`;
          const isRevealing = revealingSlots.has(symbolNum);
          const revealDelay = isRevealing ? (symbolNum - revealLo) * 0.04 : 0;

          // Dim locked nodes of the selected symbol that are NOT on the best route
          const isOffRoute = selectedSymbol
            && slotState === 'locked'
            && symbolType === selectedSymbol
            && !isWinning
            && !routeSlots.has(symbolNum);

          return (
            <motion.div
              key={nodeKey}
              initial={false}
              style={{
                position: 'absolute',
                left:     colDef.x,
                top:      topY,
                zIndex:   isWinning ? 3 : slotState === 'locked' ? 2 : 1,
                opacity:  isOffRoute ? 0.3 : 1,
              }}
            >
              <SymbolNode
                state={visualState}
                symbolType={symbolType ?? null}
                size={SYMBOL_SIZE}
                onClick={onSymbolClick}
              />

              {/* Symbol cycler — rapid icon cycling during spin, stagger-stops by column */}
              <SpinCycler
                symbolNum={symbolNum}
                isSpinning={!!isSpinning}
                slotState={slotState}
                size={SYMBOL_SIZE}
                currentSymbol={symbolType ?? null}
                targetSymbol={symbolType ?? null}
              />
              {/* Slot activation reveal */}
              {isRevealing && (
                shouldAnimate ? (
                  // ── Animated phase: cover fades out while stroke traces on ──
                  <>
                    {/* Animated cover — fades out after stroke plays */}
                    <motion.div
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 0 }}
                      transition={{ duration: 0.22, delay: revealDelay + 0.32, ease: 'easeIn' }}
                      style={{
                        position:      'absolute',
                        inset:         0,
                        borderRadius:  '50%',
                        background:    'radial-gradient(circle at 35% 35%, #0d1c2e, #060f1c)',
                        border:        '1px solid rgba(100,180,255,0.08)',
                        pointerEvents: 'none',
                        zIndex:        15,
                      }}
                    />
                    {/* Stroke trace ring */}
                    <svg
                      style={{
                        position:      'absolute',
                        left:          -3,
                        top:           -3,
                        overflow:      'visible',
                        pointerEvents: 'none',
                        zIndex:        16,
                      }}
                      width={SYMBOL_SIZE + 6}
                      height={SYMBOL_SIZE + 6}
                      viewBox={`0 0 ${SYMBOL_SIZE + 6} ${SYMBOL_SIZE + 6}`}
                    >
                      <motion.circle
                        cx={(SYMBOL_SIZE + 6) / 2}
                        cy={(SYMBOL_SIZE + 6) / 2}
                        r={SYMBOL_SIZE / 2}
                        fill="none"
                        stroke={THEME.neon.cyan}
                        strokeWidth={2}
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: [0, 1, 1, 0] }}
                        transition={{
                          pathLength: { duration: 0.32, delay: revealDelay,        ease: [0.4, 0, 0.2, 1] },
                          opacity:    { duration: 0.54, delay: revealDelay, times: [0, 0.06, 0.62, 1]   },
                        }}
                      />
                    </svg>
                    {/* Neon glow burst */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: [0, 0.8, 0], scale: [0.8, 1.35, 1.05] }}
                      transition={{ duration: 0.38, delay: revealDelay + 0.22, ease: 'easeOut' }}
                      style={{
                        position:      'absolute',
                        inset:         -6,
                        borderRadius:  '50%',
                        background:    `radial-gradient(circle, ${THEME.neon.cyan}55 0%, ${THEME.neon.cyan}18 50%, transparent 72%)`,
                        pointerEvents: 'none',
                        zIndex:        16,
                      }}
                    />
                  </>
                ) : (
                  // ── Static phase: plain cover sits over the slot while popup is open ──
                  // No animation — just hides the active slot so it looks inactive.
                  <div style={{
                    position:      'absolute',
                    inset:         0,
                    borderRadius:  '50%',
                    background:    'radial-gradient(circle at 35% 35%, #0d1c2e, #060f1c)',
                    border:        '1px solid rgba(100,180,255,0.08)',
                    pointerEvents: 'none',
                    zIndex:        15,
                  }} />
                )
              )}
            </motion.div>
          );
        })
      )}
    </div>
  );
}
