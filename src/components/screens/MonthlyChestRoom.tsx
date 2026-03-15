/**
 * MONTHLY CHEST ROOM — VIP Casino Stage
 *
 * Pyramid layout: Gold spotlight (top) → Purple (mid) → Blue rows (base)
 * Background: gold spotlight cone, neon floor grid, lasers, fog
 * Rewards panel: two-column animated count-up
 * Prize Odds button: bottom-sheet popup with reward tables
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ChestType, ChestEntry } from '../../config/monthly';
import { CHEST_REWARDS, CHEST_VISUAL } from '../../config/monthly';
import { ChestNode } from '../game/ChestNode';
import { THEME } from '../../config/theme';
import { COPY } from '../../config/copy';
import sapphireImg    from '../../assets/chests/sapphire.png';
import rubyImg        from '../../assets/chests/ruby.png';
import crystalRingImg from '../../assets/chests/crystal ring.png';

const CHEST_IMAGE: Record<string, string> = {
  blue:   sapphireImg,
  purple: rubyImg,
  gold:   crystalRingImg,
};

// ─── Balance bar ─────────────────────────────────────────────────────────────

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
      flexShrink:     0,
      width:          '100%',
      height:          31,
      background:     'linear-gradient(90deg, #0a0820, #06041a)',
      borderTop:      `1px solid ${THEME.border.dim}`,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'space-between',
      padding:        '0 16px',
      zIndex:          2,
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

// ─── Count-up hook ────────────────────────────────────────────────────────────

function useCountUp(target: number, duration = 700) {
  const [display, setDisplay] = useState(target);
  const prev = useRef(target);

  useEffect(() => {
    if (target === prev.current) return;
    const start = prev.current;
    const diff  = target - start;
    const t0    = performance.now();
    let rafId: number;

    function tick(now: number) {
      const p = Math.min((now - t0) / duration, 1);
      setDisplay(Math.round(start + diff * (1 - Math.pow(1 - p, 3))));
      if (p < 1) rafId = requestAnimationFrame(tick);
      else prev.current = target;
    }
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
}

// ─── Neon floor grid ─────────────────────────────────────────────────────────

function FloorGrid() {
  const W = 400, H = 200, vpX = W / 2;
  const fanXs = [0, 40, 85, 130, 175, 225, 270, 315, 360, 400];
  const crossYs = [48, 86, 116, 140, 158, 172, 183, 192, 198];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '34%', pointerEvents: 'none' }}
    >
      {fanXs.map((bx, i) => (
        <line key={`f${i}`} x1={vpX} y1={0} x2={bx} y2={H}
          stroke="rgba(0,200,255,0.22)" strokeWidth="0.6" />
      ))}
      {crossYs.map((y, i) => {
        const t = y / H;
        const lx = vpX * (1 - t), rx = W - lx;
        return <line key={`c${i}`} x1={lx} y1={y} x2={rx} y2={y}
          stroke="rgba(0,200,255,0.14)" strokeWidth="0.5" />;
      })}
    </svg>
  );
}

// ─── Stage background ─────────────────────────────────────────────────────────

function StagedBackground() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>

      {/* Base */}
      <div style={{ position: 'absolute', inset: 0, background: '#050510' }} />

      {/* Gold spotlight cone — triangle beam from ceiling onto gold chest */}
      <motion.div
        style={{
          position:  'absolute',
          top:        0,
          left:      '50%',
          transform: 'translateX(-50%)',
          width:      220,
          height:     320,
          background: 'linear-gradient(to bottom, rgba(255,210,0,0.28) 0%, rgba(255,180,0,0.06) 65%, transparent 100%)',
          clipPath:  'polygon(50% 0%, 4% 100%, 96% 100%)',
        }}
        animate={{ opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Gold pool on stage floor below the cone */}
      <motion.div
        style={{
          position:     'absolute',
          top:          '29%',
          left:         '50%',
          transform:    'translateX(-50%)',
          width:         200,
          height:         50,
          background:   'radial-gradient(ellipse, rgba(255,190,0,0.13) 0%, transparent 72%)',
          borderRadius: '50%',
        }}
        animate={{ opacity: [0.45, 0.9, 0.45] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Ambient purple bloom */}
      <motion.div
        style={{
          position:   'absolute',
          top:        '-10%',
          left:       '50%',
          transform:  'translateX(-50%)',
          width:       520,
          height:      400,
          background: 'radial-gradient(ellipse, rgba(100,0,240,0.22) 0%, transparent 72%)',
        }}
        animate={{ opacity: [0.55, 0.9, 0.55] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Floor grid */}
      <FloorGrid />

      {/* Floor fog */}
      <div style={{
        position:   'absolute',
        bottom:      0, left: 0, right: 0,
        height:     '28%',
        background: 'linear-gradient(to top, rgba(0,6,28,0.78) 0%, rgba(0,3,14,0.32) 52%, transparent 100%)',
      }} />

      {/* Drifting fog wisp */}
      <motion.div
        style={{
          position:   'absolute',
          bottom:     '2%',
          left:       '-18%',
          width:      '136%',
          height:      72,
          background: 'radial-gradient(ellipse 50% 100% at 50% 100%, rgba(0,130,255,0.07) 0%, transparent 70%)',
          filter:     'blur(7px)',
        }}
        animate={{ x: [0, 24, 0, -20, 0], opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Laser beams */}
      {[
        { color: 'rgba(0,200,255,0.72)',  angle: -24, top: '10%', delay: 0,   dur: 4.2 },
        { color: 'rgba(180,0,255,0.72)',  angle:  21, top: '16%', delay: 1.8, dur: 4.9 },
        { color: 'rgba(255,50,200,0.52)', angle: -13, top: '29%', delay: 3.4, dur: 4.0 },
        { color: 'rgba(0,255,140,0.38)',  angle:  32, top: '6%',  delay: 5.8, dur: 5.3 },
      ].map((l, i) => (
        <motion.div
          key={i}
          style={{
            position:   'absolute',
            left:       '-10%',
            top:         l.top,
            width:      '120%',
            height:      1.5,
            background: `linear-gradient(90deg, transparent, ${l.color} 28%, ${l.color} 72%, transparent)`,
            transform:  `rotate(${l.angle}deg)`,
            filter:     `blur(1px) drop-shadow(0 0 5px ${l.color})`,
            opacity:     0,
          }}
          animate={{ opacity: [0, 0.92, 0.92, 0] }}
          transition={{ duration: l.dur, delay: l.delay, repeat: Infinity, repeatDelay: l.dur * 0.7, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

// ─── Pyramid arc layout ───────────────────────────────────────────────────────

const TIER: Record<string, { size: number; gap: number }> = {
  gold:   { size: 130, gap: 22 },
  purple: { size: 106, gap: 16 },
  blue:   { size:  84, gap: 12 },
};

interface RowDef { chests: ChestEntry[]; size: number; gap: number; type: string }

function PyramidLayout({
  plan, openedIds, animatingId, onOpen, hintActive,
}: {
  plan: ChestEntry[]; openedIds: number[]; animatingId: number | null; onOpen: (id: number) => void; hintActive: boolean;
}) {
  const gold   = plan.filter(c => c.type === 'gold');
  const purple = plan.filter(c => c.type === 'purple');
  const blue   = plan.filter(c => c.type === 'blue');

  const purpleRows: ChestEntry[][] = [];
  for (let i = 0; i < purple.length; i += 3) purpleRows.push(purple.slice(i, i + 3));
  const blueRows: ChestEntry[][] = [];
  for (let i = 0; i < blue.length; i += 4) blueRows.push(blue.slice(i, i + 4));

  const rows: RowDef[] = [
    { chests: gold,   ...TIER.gold,   type: 'gold'   },
    ...purpleRows.map(r => ({ chests: r, ...TIER.purple, type: 'purple' })),
    ...blueRows.map(r =>   ({ chests: r, ...TIER.blue,   type: 'blue'   })),
  ].filter(r => r.chests.length > 0);

  return (
    <div style={{
      display:       'flex',
      flexDirection: 'column',
      alignItems:    'center',
      // gap = label height below chest (≈ size × 0.18) + row breathing room
      gap:            40,
      padding:       '12px 16px 28px',
      width:         '100%',
    }}>
      {rows.map((row, ri) => (
        <motion.div
          key={`row-${ri}`}
          initial={{ opacity: 0, y: 22, scale: 0.9 }}
          animate={{ opacity: 1,  y: 0,  scale: 1   }}
          transition={{ delay: ri * 0.09, type: 'spring', stiffness: 250, damping: 24 }}
          style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: row.gap, width: '100%' }}
        >
          {row.chests.map(chest => (
            <ChestNode
              key={chest.id}
              chest={chest}
              isOpened={openedIds.includes(chest.id)}
              isDisabled={animatingId !== null && animatingId !== chest.id}
              onOpen={onOpen}
              size={row.size}
              hintActive={hintActive}
            />
          ))}

        </motion.div>
      ))}
    </div>
  );
}

// ─── Rewards panel ────────────────────────────────────────────────────────────

function TotalRewardsPanel({ totalCash, totalSpins }: { totalCash: number; totalSpins: number }) {
  const cashD  = useCountUp(totalCash);
  const spinsD = useCountUp(totalSpins);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      style={{
        width:          '100%',
        maxWidth:        380,
        background:     'linear-gradient(135deg, rgba(10,6,30,0.97) 0%, rgba(5,5,18,0.97) 100%)',
        border:         '1px solid rgba(0,200,255,0.28)',
        borderRadius:   THEME.radius.xl,
        backdropFilter: 'blur(14px)',
        padding:        '14px 20px 16px',
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        gap:             10,
        boxShadow:      '0 0 40px rgba(0,80,200,0.16), 0 -16px 48px rgba(0,0,0,0.5)',
      }}
    >
      <span style={{
        fontFamily: THEME.font.display, fontSize: 10, fontWeight: 700,
        letterSpacing: '0.2em', color: THEME.text.muted,
      }}>
        TOTAL REWARDS
      </span>

      <div style={{ display: 'flex', width: '100%' }}>
        {/* Cash */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
          gap: 3, padding: '5px 0', borderRight: '1px solid rgba(255,255,255,0.08)',
        }}>
          <AnimatePresence mode="popLayout">
            <motion.span key={cashD}
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              style={{
                fontFamily: THEME.font.display, fontSize: 32, fontWeight: 900, lineHeight: 1,
                color:      totalCash > 0 ? '#fff' : 'rgba(255,255,255,0.17)',
                textShadow: totalCash > 0 ? '0 0 24px rgba(0,200,255,0.85)' : 'none',
              }}>
              £{cashD}
            </motion.span>
          </AnimatePresence>
          <span style={{ fontFamily: THEME.font.display, fontSize: 9, letterSpacing: '0.16em', color: 'rgba(0,200,255,0.75)' }}>
            CASH
          </span>
        </div>

        {/* Spins */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
          gap: 3, padding: '5px 0',
        }}>
          <AnimatePresence mode="popLayout">
            <motion.span key={spinsD}
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              style={{
                fontFamily: THEME.font.display, fontSize: 32, fontWeight: 900, lineHeight: 1,
                color:      totalSpins > 0 ? '#fff' : 'rgba(255,255,255,0.17)',
                textShadow: totalSpins > 0 ? '0 0 24px rgba(180,0,255,0.85)' : 'none',
              }}>
              {spinsD}
            </motion.span>
          </AnimatePresence>
          <span style={{ fontFamily: THEME.font.display, fontSize: 9, letterSpacing: '0.16em', color: 'rgba(180,0,255,0.75)' }}>
            FREE SPINS
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Prize odds popup ─────────────────────────────────────────────────────────

const CHEST_ORDER: ChestType[] = ['gold', 'purple', 'blue'];

function PrizeOddsPopup({ onClose }: { onClose: () => void }) {
  return (
    <>
      {/* Backdrop */}
      <motion.div
        key="odds-backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(2,2,14,0.86)',
          backdropFilter: 'blur(6px)',
          zIndex: 60,
        }}
      />

      {/* Bottom sheet */}
      <motion.div
        key="odds-sheet"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        style={{
          position:      'fixed',
          bottom:         0, left: 0, right: 0,
          maxHeight:     '80vh',
          background:    'linear-gradient(180deg, rgba(12,9,34,0.99) 0%, rgba(5,5,18,0.99) 100%)',
          border:        '1px solid rgba(180,0,255,0.3)',
          borderBottom:  'none',
          borderRadius:  '20px 20px 0 0',
          zIndex:         61,
          display:       'flex',
          flexDirection: 'column',
          overflow:      'hidden',
        }}
      >
        {/* Sheet handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 0' }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.18)' }} />
        </div>

        {/* Sheet header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '12px 20px 12px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}>
          <div>
            <h2 style={{
              fontFamily: THEME.font.display, fontSize: 17, fontWeight: 800,
              color: '#fff', margin: '0 0 2px', letterSpacing: '0.1em',
              textShadow: '0 0 16px rgba(180,0,255,0.7)',
            }}>
              PRIZE ODDS
            </h2>
            <p style={{
              fontFamily: THEME.font.body, fontSize: 11, color: THEME.text.muted, margin: 0,
            }}>
              Reward chances per chest type
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: '50%', width: 32, height: 32,
              color: THEME.text.secondary, fontSize: 18, lineHeight: '30px', textAlign: 'center',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            ×
          </button>
        </div>

        {/* Sheet body */}
        <div style={{ overflowY: 'auto', padding: '16px 20px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
          {CHEST_ORDER.map((type, ti) => {
            const vis     = CHEST_VISUAL[type];
            const rewards = CHEST_REWARDS[type];
            const total   = rewards.reduce((s, r) => s + r.weight, 0);
            const maxPct  = Math.round((Math.max(...rewards.map(r => r.weight)) / total) * 100);

            return (
              <motion.div
                key={type}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1,  x:   0 }}
                transition={{ delay: 0.08 + ti * 0.06 }}
              >
                {/* Chest type badge */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 14px', marginBottom: 12,
                  background:   `rgba(${type === 'gold' ? '255,180,0' : type === 'purple' ? '180,0,255' : '0,200,255'},0.07)`,
                  border:       `1px solid ${vis.glow}`,
                  borderRadius:  THEME.radius.lg,
                  boxShadow:    `0 0 12px ${vis.glow}`,
                }}>
                  <img src={CHEST_IMAGE[type]} alt={type} style={{ width: 28, height: 28, objectFit: 'contain' }} />
                  <div>
                    <div style={{
                      fontFamily: THEME.font.display, fontSize: 12, fontWeight: 800,
                      color: vis.glowStrong, letterSpacing: '0.1em',
                    }}>
                      {vis.label}
                    </div>
                    {type === 'gold' && (
                      <div style={{ fontFamily: THEME.font.body, fontSize: 10, color: 'rgba(255,220,0,0.6)', marginTop: 1 }}>
                        +2% jackpot bonus chance
                      </div>
                    )}
                  </div>
                </div>

                {/* Reward rows */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {rewards.map((r, i) => {
                    const pct   = Math.round((r.weight / total) * 100);
                    const label = r.kind === 'cash' ? `£${r.amount} Cash` : `${r.amount} Free Spins`;
                    const barW  = `${(pct / maxPct) * 100}%`;
                    const barColor = type === 'gold'
                      ? 'rgba(255,200,0,0.7)'
                      : type === 'purple'
                        ? 'rgba(180,0,255,0.7)'
                        : 'rgba(0,200,255,0.7)';

                    return (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '7px 12px',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: THEME.radius.md,
                      }}>
                        {/* Label */}
                        <span style={{
                          fontFamily: THEME.font.display, fontSize: 12, fontWeight: 600,
                          color: '#fff', minWidth: 110,
                        }}>
                          {label}
                        </span>

                        {/* Bar track */}
                        <div style={{
                          flex: 1, height: 5, background: 'rgba(255,255,255,0.08)',
                          borderRadius: 3, overflow: 'hidden',
                        }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: barW }}
                            transition={{ delay: 0.2 + ti * 0.1 + i * 0.05, duration: 0.5, ease: 'easeOut' }}
                            style={{
                              height: '100%', borderRadius: 3,
                              background: barColor,
                              boxShadow: `0 0 6px ${barColor}`,
                            }}
                          />
                        </div>

                        {/* Percentage */}
                        <span style={{
                          fontFamily: THEME.font.display, fontSize: 12, fontWeight: 700,
                          color: vis.glowStrong, minWidth: 34, textAlign: 'right',
                        }}>
                          {pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}

          {/* Fine print */}
          <p style={{
            fontFamily: THEME.font.body, fontSize: 10, color: THEME.text.muted,
            margin: 0, lineHeight: 1.6, textAlign: 'center',
          }}>
            Percentages are approximate. Jackpot pool applies to Gold chests only.
            Final chest position is guaranteed Purple or Gold tier.
          </p>
        </div>
      </motion.div>
    </>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

interface Props {
  plan:           ChestEntry[];
  openedChestIds: number[];
  totalCash:      number;
  totalSpins:     number;
  onOpenChest:    (id: number) => void;
}

export function MonthlyChestRoom({ plan, openedChestIds, totalCash, totalSpins, onOpenChest }: Props) {
  const [animatingId, setAnimatingId] = useState<number | null>(null);
  const [showOdds,    setShowOdds]    = useState(false);
  const [hintActive,  setHintActive]  = useState(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    setHintActive(false);
    idleTimerRef.current = setTimeout(() => setHintActive(true), 10_000);
  }, []);

  useEffect(() => {
    resetIdleTimer();
    return () => { if (idleTimerRef.current) clearTimeout(idleTimerRef.current); };
  }, [resetIdleTimer]);

  const handleOpen = useCallback((id: number) => {
    resetIdleTimer();
    setAnimatingId(id);
    setTimeout(() => setAnimatingId(null), 1400);
    onOpenChest(id);
  }, [onOpenChest, resetIdleTimer]);

  const remaining = plan.length - openedChestIds.length;

  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative',
      display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden',
    }}>
      {/* Hide WebKit scrollbar (the green bar on iOS/Chrome) */}
      <style>{`.mcr-scroll::-webkit-scrollbar{display:none}`}</style>

      <StagedBackground />

      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 10,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        width: '100%', flex: 1, overflow: 'hidden',
      }}>

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1,  y:   0 }}
          transition={{ duration: 0.45 }}
          style={{ position: 'relative', padding: '24px 20px 6px', textAlign: 'center', flexShrink: 0, width: '100%' }}
        >
          <motion.h1
            style={{
              fontFamily: THEME.font.display, fontSize: 22, fontWeight: 900,
              color: '#fff', margin: '0 0 5px', textTransform: 'uppercase', letterSpacing: '0.08em',
            }}
            animate={{ textShadow: [
              '0 0 22px rgba(180,0,255,0.88), 0 0 48px rgba(180,0,255,0.22)',
              '0 0 22px rgba(0,200,255,0.88), 0 0 48px rgba(0,200,255,0.22)',
              '0 0 22px rgba(180,0,255,0.88), 0 0 48px rgba(180,0,255,0.22)',
            ]}}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            MONTHLY VIP REWARD
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            style={{
              fontFamily: THEME.font.display, fontSize: 13, fontWeight: 700,
              letterSpacing: '0.12em', margin: 0,
              color:      remaining > 0 ? 'rgba(255,220,0,0.92)' : 'rgba(0,255,140,0.92)',
              textShadow: remaining > 0
                ? '0 0 12px rgba(255,180,0,0.6)'
                : '0 0 12px rgba(0,255,140,0.6)',
            }}
          >
            {remaining > 0
              ? `${plan.length} CHEST${plan.length !== 1 ? 'S' : ''} READY`
              : 'ALL CHESTS OPENED!'}
          </motion.p>

        </motion.div>

        {/* ── Pyramid ── */}
        <div style={{
          flex: 1, overflowY: 'auto', overflowX: 'hidden', width: '100%',
          display: 'flex', justifyContent: 'center',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        } as React.CSSProperties}
        className="mcr-scroll"
        >
          <PyramidLayout
            plan={plan}
            openedIds={openedChestIds}
            animatingId={animatingId}
            onOpen={handleOpen}
            hintActive={hintActive}
          />
        </div>

        {/* ── Bottom bar: PRIZE ODDS + rewards panel ── */}
        <div style={{
          flexShrink: 0, width: '100%', padding: '8px 20px 28px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          background: 'linear-gradient(0deg, rgba(5,5,18,0.98) 55%, transparent)',
        }}>
          <motion.button
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            onClick={() => setShowOdds(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{  scale: 0.95 }}
            style={{
              background:   'rgba(180,0,255,0.12)',
              border:       '1px solid rgba(180,0,255,0.42)',
              borderRadius:  THEME.radius.md,
              color:        'rgba(210,120,255,0.95)',
              fontFamily:    THEME.font.display,
              fontSize:       11,
              fontWeight:     700,
              letterSpacing: '0.12em',
              padding:       '13px 24px',
              cursor:        'pointer',
              boxShadow:     '0 0 12px rgba(180,0,255,0.2)',
            }}
          >
            PRIZE ODDS
          </motion.button>

          <TotalRewardsPanel totalCash={totalCash} totalSpins={totalSpins} />
        </div>

        {/* ── Balance bar ── */}
        <BalanceBar />
      </div>

      {/* ── Prize Odds overlay ── */}
      <AnimatePresence>
        {showOdds && <PrizeOddsPopup key="odds" onClose={() => setShowOdds(false)} />}
      </AnimatePresence>
    </div>
  );
}
