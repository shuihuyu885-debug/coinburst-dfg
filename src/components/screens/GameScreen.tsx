import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameBoard } from '../game/GameBoard';
import { PrizeLadder } from '../game/PrizeLadder';
import { NearWinTracker } from '../game/NearWinTracker';
import { PrizeTooltip } from '../ui/PrizeTooltip';
import type { GameState, GameAction, PayableSymbol } from '../../types/game';
import {
  resolveSpin,
  detectConnectedGroups,
  applyGroupLocks,
  findWinPaths,
  debugBoardPipeline,
} from '../../hooks/useGameEngine';
import { SPIN_TIMING } from '../../config/game';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';
import { BOARD_VIEWPORT, BOTTOM_BAR } from '../../config/board';

// ─── Figma design dimensions ──────────────────────────────────────────────────
const DESIGN_W = BOARD_VIEWPORT.width;   // 402
const DESIGN_H = BOARD_VIEWPORT.height;  // 874

interface GameScreenProps {
  state:           GameState;
  dispatch:        React.Dispatch<GameAction>;
  onShowPaytable:  () => void;
  onSelectSymbol:  (sym: PayableSymbol) => void;
}

// ─── Ambient background ───────────────────────────────────────────────────────
function GameBackground() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, #030211 0%, #06041a 40%, #080520 100%)',
      }} />
      <motion.div
        animate={{ opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '14%', left: '50%',
          transform: 'translateX(-50%)', width: '78%', height: '52%',
          background: `radial-gradient(ellipse, ${THEME.neon.purple}18 0%, transparent 65%)`,
          filter: 'blur(24px)',
        }}
      />
      <div style={{
        position: 'absolute', left: 0, top: '18%', width: 2, height: '42%',
        background: `linear-gradient(180deg, transparent, ${THEME.neon.cyan}50, transparent)`,
        boxShadow: `0 0 6px ${THEME.neon.cyan}`,
      }} />
      <div style={{
        position: 'absolute', right: 0, top: '18%', width: 2, height: '42%',
        background: `linear-gradient(180deg, transparent, ${THEME.neon.magenta}50, transparent)`,
        boxShadow: `0 0 6px ${THEME.neon.magenta}`,
      }} />
    </div>
  );
}

// ─── Phase status banner ──────────────────────────────────────────────────────
function PhaseBanner({ phase }: { phase: GameState['phase'] }) {
  const banners: Partial<Record<GameState['phase'], { text: string; color: string }>> = {
    spinning: { text: 'SPINNING...', color: THEME.neon.cyan    },
    settling: { text: 'SPINNING...', color: THEME.neon.cyan    }, // slots still landing
    locking:  { text: 'LOCKING!',   color: THEME.neon.magenta },
    win:      { text: '★ WIN ★',    color: THEME.neon.gold    },
  };
  const banner = banners[phase];
  return (
    <AnimatePresence>
      {banner && (
        <motion.div
          key={banner.text}
          initial={{ opacity: 0, scaleX: 0.7 }}
          animate={{ opacity: 1, scaleX: 1 }}
          exit={{   opacity: 0, scaleX: 0.7 }}
          transition={{ duration: 0.2 }}
          style={{
            position:      'absolute',
            top:           118,
            left:          0,
            right:         0,
            textAlign:     'center',
            fontFamily:    THEME.font.display,
            fontSize:      13,
            fontWeight:    900,
            color:         banner.color,
            textShadow:    `0 0 12px ${banner.color}`,
            letterSpacing: '0.15em',
            pointerEvents: 'none',
            zIndex:        10,
          }}
        >
          {banner.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Spin button ──────────────────────────────────────────────────────────────
function FigmaSpinButton({
  spinsLeft, phase, onSpin,
}: {
  spinsLeft: number;
  phase:     GameState['phase'];
  onSpin:    () => void;
}) {
  const BUSY     = ['spinning', 'settling', 'locking'] as const;
  const isBusy   = (BUSY as readonly string[]).includes(phase);
  const noSpins  = spinsLeft <= 0;
  const disabled = isBusy || noSpins || phase !== 'game_idle';

  const label = isBusy
    ? phase === 'locking' ? 'LOCK' : '···'
    : noSpins ? 'DONE'
    : 'SPIN';

  return (
    <motion.button
      onClick={disabled ? undefined : onSpin}
      whileTap={disabled  ? {} : { scale: 0.94 }}
      whileHover={disabled ? {} : { scale: 1.04 }}
      animate={
        isBusy
          ? { boxShadow: [
              `0 4px 12px rgba(0,0,0,0.3), 0 0 8px ${THEME.neon.cyan}44`,
              `0 4px 12px rgba(0,0,0,0.3), 0 0 22px ${THEME.neon.cyan}99`,
              `0 4px 12px rgba(0,0,0,0.3), 0 0 8px ${THEME.neon.cyan}44`,
            ] }
          : { boxShadow: disabled
              ? '0 2px 6px rgba(0,0,0,0.4)'
              : `0 4px 14px rgba(0,0,0,0.35), 0 0 16px ${THEME.neon.cyan}55`
            }
      }
      transition={isBusy ? { duration: 0.8, repeat: Infinity } : { duration: 0.3 }}
      style={{
        position:     'absolute',
        left:         BOTTOM_BAR.spinButtonX,
        top:          BOTTOM_BAR.spinButtonY,
        width:        BOTTOM_BAR.spinButtonW,
        height:       BOTTOM_BAR.spinButtonH,
        borderRadius: 60,
        background:   disabled
          ? 'linear-gradient(135deg, #111128, #0a0a1e)'
          : 'linear-gradient(135deg, #003850 0%, #005578 50%, #003850 100%)',
        border:       `2px solid ${disabled ? THEME.border.dim : THEME.neon.cyan}`,
        cursor:       disabled ? 'not-allowed' : 'pointer',
        outline:      'none',
        overflow:     'hidden',
        display:      'flex',
        alignItems:   'center',
        padding:      '0 8px',
        gap:          0,
      }}
    >
      {/* Spin count badge */}
      <div style={{
        width:          29,
        height:         27,
        borderRadius:   60,
        background:     disabled ? 'rgba(80,70,120,0.5)' : 'rgba(0,180,220,0.18)',
        border:         `1px solid ${disabled ? THEME.border.dim : THEME.neon.cyan + '66'}`,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        flexShrink:     0,
      }}>
        <span style={{
          fontFamily: THEME.font.display,
          fontSize:   13,
          fontWeight: 900,
          color:      disabled ? THEME.text.muted : THEME.neon.cyan,
          textShadow: disabled ? 'none' : THEME.glow.subtle,
          lineHeight: 1,
        }}>
          {noSpins ? '0' : String(spinsLeft)}
        </span>
      </div>

      {/* SPIN label */}
      <div style={{
        flex:           1,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        position:       'relative',
        overflow:       'hidden',
      }}>
        {!disabled && (
          <motion.div
            animate={{ x: ['-120%', '220%'] }}
            transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }}
            style={{
              position: 'absolute', top: 0, left: 0,
              width: '40%', height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
              pointerEvents: 'none',
            }}
          />
        )}
        <span style={{
          fontFamily:    THEME.font.display,
          fontSize:      14,
          fontWeight:    900,
          letterSpacing: '0.1em',
          color:         disabled ? THEME.text.muted : THEME.neon.cyan,
          textShadow:    disabled ? 'none' : THEME.glow.subtle,
        }}>
          {label}
        </span>
      </div>
    </motion.button>
  );
}

// ─── Near-win tracker bar ─────────────────────────────────────────────────────

function ProgressSection({
  slotStates, slotSymbols, selectedSymbol, onSymbolClick,
}: {
  slotStates:     GameState['slotStates'];
  slotSymbols:    GameState['slotSymbols'];
  selectedSymbol: PayableSymbol | null;
  onSymbolClick:  (sym: PayableSymbol, e: React.MouseEvent) => void;
}) {
  return (
    <div style={{
      position: 'absolute',
      left:     BOTTOM_BAR.progressBarX,
      top:      672,
      width:    BOTTOM_BAR.progressBarW,
      height:   60,
    }}>
      <NearWinTracker
        slotStates={slotStates}
        slotSymbols={slotSymbols}
        selectedSymbol={selectedSymbol}
        onSymbolClick={onSymbolClick}
      />
    </div>
  );
}

// ─── Balance status bar ───────────────────────────────────────────────────────
function BalanceBar() {
  const [time, setTime] = useState(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date();
      setTime(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      position:       'absolute',
      left:           0,
      top:            BOTTOM_BAR.balanceBarY,
      width:          '100%',
      height:         31,
      background:     'linear-gradient(90deg, #0a0820, #06041a)',
      borderTop:      `1px solid ${THEME.border.dim}`,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'space-between',
      padding:        '0 16px',
    }}>
      <span style={{
        fontFamily:    THEME.font.body,
        fontSize:      12,
        fontWeight:    700,
        color:         THEME.text.secondary,
        letterSpacing: '0.03em',
      }}>
        {COPY.game.balanceLabel}：<span style={{ color: THEME.neon.gold }}>£100.00</span>
      </span>
      <span style={{
        fontFamily:    THEME.font.display,
        fontSize:      11,
        fontWeight:    700,
        color:         THEME.text.muted,
        letterSpacing: '0.08em',
      }}>
        {time}
      </span>
    </div>
  );
}

// ─── Prize ladder side panel ──────────────────────────────────────────────────
function PrizeLadderPanel({
  visible, currentDay, onClose,
}: {
  visible:    boolean;
  currentDay: number;
  onClose:    () => void;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{   opacity: 0, x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          style={{
            position:      'absolute',
            top: 0, right: 0, bottom: 0,
            width:         '72%',
            maxWidth:      260,
            background:    'linear-gradient(180deg, #0a0820 0%, #050510 100%)',
            borderLeft:    `1px solid ${THEME.neon.cyan}33`,
            zIndex:        20,
            display:       'flex',
            flexDirection: 'column',
            padding:       '16px 12px',
            overflowY:     'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontFamily: THEME.font.display, fontSize: 12, color: THEME.neon.cyan, fontWeight: 700 }}>
              {COPY.game.prizeLabel}
            </div>
            <button
              onClick={onClose}
              style={{
                width: 24, height: 24, borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)',
                border: `1px solid ${THEME.border.dim}`,
                color: THEME.text.muted, fontSize: 14, cursor: 'pointer',
              }}
            >×</button>
          </div>
          <PrizeLadder currentDay={currentDay} compact={false} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main GameScreen ──────────────────────────────────────────────────────────
export function GameScreen({ state, dispatch, onShowPaytable, onSelectSymbol }: GameScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale]           = useState(1);
  const [showPrizes, setShowPrizes] = useState(false);
  const [tooltip, setTooltip]       = useState<{ sym: PayableSymbol; x: number; y: number } | null>(null);
  const isRunning = useRef(false);

  // Dev helper — callable from browser console: window.dbg('s3')
  useEffect(() => {
    (window as any).dbg = (sym: string) =>
      debugBoardPipeline(state.slotStates, state.slotSymbols, sym as any);
  }, [state.slotStates, state.slotSymbols]);

  // Compute scale so the 402×874 design fits the viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const sw = el.clientWidth  / DESIGN_W;
      const sh = el.clientHeight / DESIGN_H;
      setScale(Math.min(sw, sh, 1));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  const handleSymbolClick = (sym: PayableSymbol, e: React.MouseEvent) => {
    setTooltip({ sym, x: e.clientX, y: e.clientY });
    onSelectSymbol(sym);
  };

  // ─── Async spin sequence ────────────────────────────────────────────────────
  const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

  const runSpinSequence = async (snapshot: GameState) => {
    if (isRunning.current) return;
    isRunning.current = true;
    try {
      await delay(SPIN_TIMING.rerollDelay);

      // 1. Apply new symbols → phase: 'settling' (SpinCyclers begin landing)
      const newSymbols = resolveSpin(snapshot.slotStates, snapshot.slotSymbols, snapshot.currentDay);
      dispatch({ type: 'SPIN_APPLIED', slotSymbols: newSymbols });

      // 2. Wait for all per-slot landing animations to finish, then enter 'locking'
      await delay(SPIN_TIMING.settlingGuard);
      dispatch({ type: 'SETTLING_DONE' });
      await delay(SPIN_TIMING.lockDelay);

      // 3. Detect connected groups (≥3 identical non-empty non-frozen), apply locks
      const groups    = detectConnectedGroups(snapshot.slotStates, newSymbols);
      const newStates = applyGroupLocks(snapshot.slotStates, groups);
      dispatch({ type: 'LOCKS_APPLIED', slotStates: newStates });
      await delay(SPIN_TIMING.winDelay);

      // 3. Find win paths (locked col0→col6 paths), exclude already-paid symbols
      const allPaths = findWinPaths(newStates, newSymbols);
      const newPaths = allPaths.filter(p => !snapshot.dailyPaidSymbols.includes(p.symbolType));

      if (newPaths.length > 0) {
        dispatch({ type: 'WIN_DETECTED', winPaths: newPaths });
      } else {
        dispatch({ type: 'SPIN_DONE' });
      }
    } finally {
      isRunning.current = false;
    }
  };

  const prevPhase = useRef(state.phase);
  useEffect(() => {
    if (prevPhase.current !== 'spinning' && state.phase === 'spinning') {
      runSpinSequence(state);
    }
    prevPhase.current = state.phase;
  }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Reveal trigger — fires after the Welcome popup closes, or on ADVANCE_DAY ─
  // GameBoard watches this counter (not currentDay) so the animation never plays
  // behind the popup.
  const [revealTrigger, setRevealTrigger] = useState(0);
  const revealRef = useRef({ phase: state.phase, day: state.currentDay });
  useEffect(() => {
    const { phase: prevP, day: prevDay } = revealRef.current;
    const closedWelcome = prevP === 'welcome' && state.phase !== 'welcome';
    const dayAdvanced   = state.currentDay > prevDay && state.phase !== 'welcome';
    if (closedWelcome || dayAdvanced) setRevealTrigger(t => t + 1);
    revealRef.current = { phase: state.phase, day: state.currentDay };
  }, [state.phase, state.currentDay]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSpin = () => {
    if (state.phase === 'game_idle' && state.spinsLeft > 0) {
      dispatch({ type: 'SPIN' });
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        position:       'relative',
        width:          '100%',
        height:         '100%',
        overflow:       'hidden',
        display:        'flex',
        alignItems:     'flex-start',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position:        'relative',
          width:            DESIGN_W,
          height:           DESIGN_H,
          flexShrink:       0,
          transformOrigin:  'top center',
          transform:        `scale(${scale})`,
          marginBottom:     scale < 1 ? -(DESIGN_H * (1 - scale)) : 0,
        }}
      >
        {/* ── Background ──────────────────────────────────────────── */}
        <GameBackground />

        {/* ── Game title ──────────────────────────────────────────── */}
        <div style={{ position: 'absolute', left: 11, top: 58, width: 150, zIndex: 2 }}>
          <div style={{
            fontFamily:    THEME.font.display,
            fontSize:      17,
            fontWeight:    900,
            color:         THEME.neon.cyan,
            textShadow:    THEME.glow.cyan,
            letterSpacing: '0.08em',
            lineHeight:    1.1,
          }}>
            {COPY.gameName}
          </div>
          <div style={{
            fontFamily:    THEME.font.body,
            fontSize:      8,
            color:         THEME.neon.magenta,
            letterSpacing: '0.18em',
            marginTop:     3,
            textTransform: 'uppercase',
          }}>
            {COPY.gameSubtitle}
          </div>
        </div>

        {/* ── DEV: phase badge ────────────────────────────────────── */}
        <div style={{
          position:     'absolute',
          left:         11,
          top:          140,
          padding:      '2px 8px',
          borderRadius: 4,
          background:   'rgba(0,0,0,0.7)',
          border:       '1px solid rgba(255,255,255,0.15)',
          fontFamily:   'monospace',
          fontSize:     9,
          color:        state.phase === 'game_idle' ? '#00ff88' : '#ff9900',
          zIndex:       99,
          pointerEvents:'none',
        }}>
          {state.phase} · {state.spinsLeft}sp · Day {state.currentDay} · {state.selectedSymbol ?? '—'}
        </div>

        {/* ── Paytable button ─────────────────────────────────────── */}
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={onShowPaytable}
          style={{
            position:     'absolute',
            left:         300,
            top:          61,
            width:        85,
            height:       41,
            borderRadius: 60,
            background:   'rgba(0,0,0,0.35)',
            border:       `1.5px solid ${THEME.border.glow}`,
            color:        THEME.neon.cyan,
            fontFamily:   THEME.font.display,
            fontSize:     10,
            fontWeight:   700,
            letterSpacing:'0.06em',
            cursor:       'pointer',
            outline:      'none',
            boxShadow:    THEME.glow.subtle,
            zIndex:       2,
          }}
        >
          {COPY.game.paytableBtn}
        </motion.button>

        {/* ── Phase banner ────────────────────────────────────────── */}
        <PhaseBanner phase={state.phase} />

        {/* ── Game board ──────────────────────────────────────────── */}
        <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 1, pointerEvents: 'none' }}>
          <GameBoard
            slotStates={state.slotStates}
            slotSymbols={state.slotSymbols}
            winPaths={state.winPaths}
            currentDay={state.currentDay}
            revealTrigger={revealTrigger}
            isWelcomeOpen={state.phase === 'welcome'}
            isSpinning={state.phase === 'spinning'}
            selectedSymbol={state.selectedSymbol}
            containerWidth={DESIGN_W}
            onSymbolClick={handleSymbolClick}
          />
        </div>

        {/* ── Bottom progress + near-win tracker + spin button ─────── */}
        <ProgressSection
          slotStates={state.slotStates}
          slotSymbols={state.slotSymbols}
          selectedSymbol={state.selectedSymbol}
          onSymbolClick={handleSymbolClick}
        />

        <FigmaSpinButton
          spinsLeft={state.spinsLeft}
          phase={state.phase}
          onSpin={handleSpin}
        />

        {/* ── Balance bar ─────────────────────────────────────────── */}
        <BalanceBar />
      </div>

      {/* ── Prize ladder panel (slides over the canvas) ─────────── */}
      <PrizeLadderPanel
        visible={showPrizes}
        currentDay={state.currentDay}
        onClose={() => setShowPrizes(false)}
      />

      {/* ── Prize tooltip ───────────────────────────────────────── */}
      <PrizeTooltip
        sym={tooltip?.sym ?? null}
        anchorX={tooltip?.x ?? 0}
        anchorY={tooltip?.y ?? 0}
        onDismiss={() => setTooltip(null)}
      />
    </div>
  );
}
