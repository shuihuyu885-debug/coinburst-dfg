import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GlowButton } from '../ui/GlowButton';
import { GlowCard } from '../ui/GlowCard';
import { NeonText } from '../ui/NeonText';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';
import { DAILY_SPIN_COUNT, MONTHLY_GAME, SYMBOL_DEFS, PAYABLE_SYMBOLS } from '../../config/game';

// ─── QA forcer: all 7 day cards are always tappable ──────────────────────────
const QA_TEST_MODE = true;

interface LobbyProps {
  onPlay:        (day: number) => void;
  onViewMonthly: () => void;
}

// ─── Ambient neon background ──────────────────────────────────────────────────
function LobbyBackground() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', top: '-80px', left: '50%',
        transform: 'translateX(-50%)', width: '300px', height: '300px',
        borderRadius: '50%',
        background: `radial-gradient(circle, ${THEME.neon.purple}22 0%, transparent 70%)`,
        filter: 'blur(40px)',
      }} />
      <div style={{
        position: 'absolute', top: '30%', left: '-60px',
        width: '200px', height: '200px', borderRadius: '50%',
        background: `radial-gradient(circle, ${THEME.neon.magenta}18 0%, transparent 70%)`,
        filter: 'blur(30px)',
      }} />
      <div style={{
        position: 'absolute', top: '50%', right: '-60px',
        width: '200px', height: '200px', borderRadius: '50%',
        background: `radial-gradient(circle, ${THEME.neon.cyan}15 0%, transparent 70%)`,
        filter: 'blur(30px)',
      }} />
    </div>
  );
}

// ─── Symbol icon (inline SVG) ─────────────────────────────────────────────────
function SymbolIcon({ svgCase, color, size = 20 }: { svgCase: number; color: string; size?: number }) {
  const s = size * 0.6;
  switch (svgCase) {
    case 1: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 2L22 9 12 22 2 9Z" /></svg>;
    case 2: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>;
    case 3: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M2 19h20v2H2zM3 15l4-8 5 5 5-9 4 12H3z" /></svg>;
    case 4: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M13 2L4.5 13.5H11L10 22l9.5-11.5H13L13 2z" /></svg>;
    case 5: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36A5.5 5.5 0 0 1 12 3z" /></svg>;
    case 6: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><circle cx="12" cy="7" r="4" /><circle cx="7" cy="14" r="4" /><circle cx="17" cy="14" r="4" /><rect x="10" y="14" width="4" height="6" rx="1" /></svg>;
    case 7: return <svg width={s} height={s} viewBox="0 0 24 24"><text x="3" y="20" fontFamily="Arial Black, sans-serif" fontSize="22" fontWeight="900" fill={color}>7</text></svg>;
    default: return null;
  }
}

// ─── Bottom balance bar (matches game screen) ─────────────────────────────────
function LobbyBalanceBar() {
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
      height:         31,
      background:     'linear-gradient(90deg, #0a0820, #06041a)',
      borderTop:      `1px solid ${THEME.border.dim}`,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'space-between',
      padding:        '0 16px',
      zIndex:         2,
    }}>
      <span style={{
        fontFamily:    THEME.font.body,
        fontSize:      12,
        fontWeight:    700,
        color:         THEME.text.secondary,
        letterSpacing: '0.03em',
      }}>
        {COPY.lobby.balanceLabel}：<span style={{ color: THEME.neon.gold }}>£100.00</span>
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

// ─── Game logo ────────────────────────────────────────────────────────────────
function GameLogo() {
  return (
    <div style={{ textAlign: 'center', padding: '8px 0' }}>
      <motion.div
        animate={{ textShadow: [THEME.glow.cyan, THEME.glow.magenta, THEME.glow.cyan] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        <NeonText
          color={THEME.neon.cyan}
          size={32}
          font="display"
          align="center"
          style={{ display: 'block', letterSpacing: '0.15em', lineHeight: 1 }}
        >
          {COPY.gameName}
        </NeonText>
      </motion.div>
      <NeonText
        color={THEME.neon.magenta}
        size={10}
        font="display"
        align="center"
        style={{ display: 'block', letterSpacing: '0.25em', marginTop: 3, opacity: 0.85 }}
        glow
      >
        Daily Free Game
      </NeonText>
    </div>
  );
}

// ─── Winners strip ────────────────────────────────────────────────────────────
function WinnersStrip() {
  const stats = [
    { label: 'Winners Today', value: '1,284' },
    { label: 'Total Paid Out', value: '£48,200' },
    { label: 'Biggest Win',   value: '£250'   },
  ];
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {stats.map((s, i) => (
        <div key={i} style={{
          flex:           1,
          background:     'rgba(255,255,255,0.04)',
          border:         `1px solid ${THEME.border.dim}`,
          borderRadius:   THEME.radius.md,
          padding:        '8px 6px',
          textAlign:      'center',
        }}>
          <div style={{
            fontFamily:    THEME.font.display,
            fontSize:      13,
            fontWeight:    900,
            color:         THEME.neon.gold,
            textShadow:    THEME.glow.gold,
          }}>
            {s.value}
          </div>
          <div style={{
            fontFamily:    THEME.font.body,
            fontSize:      9,
            color:         THEME.text.muted,
            marginTop:     2,
            letterSpacing: '0.04em',
          }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Recent winners list ──────────────────────────────────────────────────────
function RecentWinners() {
  return (
    <GlowCard accent="cyan" padding="12px 14px">
      <div style={{
        fontFamily:    THEME.font.display,
        fontSize:      9,
        color:         THEME.neon.cyan,
        letterSpacing: '0.1em',
        marginBottom:  8,
        textTransform: 'uppercase',
      }}>
        {COPY.lobby.winnersTitle}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {COPY.lobby.recentWinners.map((w, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 24, height: 24, borderRadius: '50%',
                background: `radial-gradient(circle, ${THEME.neon.cyan}22, ${THEME.bg.surface})`,
                border: `1px solid ${THEME.neon.cyan}33`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10,
              }}>
                🏆
              </div>
              <span style={{ fontFamily: THEME.font.body, fontSize: 12, color: THEME.text.secondary }}>
                {w.name}
              </span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: THEME.font.display, fontSize: 11, color: THEME.neon.gold, fontWeight: 700 }}>
                {w.prize}
              </div>
              <div style={{ fontFamily: THEME.font.body, fontSize: 9, color: THEME.text.muted }}>
                {w.time}
              </div>
            </div>
          </div>
        ))}
      </div>
    </GlowCard>
  );
}

// ─── Monthly game widget ──────────────────────────────────────────────────────
function MonthlyWidget({ onClick }: { onClick: () => void }) {
  const { title, grandPrize, progressPct, currentDay, daysInMonth } = MONTHLY_GAME;
  return (
    <motion.div whileTap={{ scale: 0.98 }} onClick={onClick}>
      <GlowCard accent="gold" padding="12px 14px" style={{ cursor: 'pointer' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>⭐</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: THEME.font.display, fontSize: 10,
              color: THEME.neon.gold, fontWeight: 700, letterSpacing: '0.05em', marginBottom: 2,
            }}>
              {title}
            </div>
            <div style={{
              fontFamily: THEME.font.body, fontSize: 10,
              color: THEME.text.muted, marginBottom: 5,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {COPY.lobby.monthlyTeaser}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                flex: 1, height: 4, borderRadius: 2,
                background: 'rgba(255,255,255,0.06)', overflow: 'hidden',
              }}>
                <div style={{
                  width: `${progressPct}%`, height: '100%',
                  background: THEME.neon.gold, boxShadow: `0 0 6px ${THEME.neon.gold}`,
                }} />
              </div>
              <span style={{ fontFamily: THEME.font.body, fontSize: 9, color: THEME.neon.gold, flexShrink: 0 }}>
                Day {currentDay}/{daysInMonth}
              </span>
            </div>
          </div>
          <div style={{
            fontFamily: THEME.font.display, fontSize: 12, fontWeight: 900,
            color: THEME.neon.gold, textShadow: THEME.glow.gold, textAlign: 'right', flexShrink: 0,
          }}>
            {grandPrize}
          </div>
        </div>
      </GlowCard>
    </motion.div>
  );
}

// ─── Prize chips (staggered 3-column layout) ──────────────────────────────────
//  col-left:   s2(£40), s5(£150)
//  col-center: s1(£25), s4(£100), s7(50FS)
//  col-right:  s3(£60), s6(£250)

function PrizeChip({ sym }: { sym: typeof PAYABLE_SYMBOLS[number] }) {
  const def = SYMBOL_DEFS[sym];
  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      style={{
        display:      'flex',
        alignItems:   'center',
        gap:          6,
        padding:      '5px 10px 5px 6px',
        borderRadius: THEME.radius.pill,
        background:   `${def.color}14`,
        border:       `1.5px solid ${def.color}44`,
        cursor:       'default',
        userSelect:   'none',
      }}
    >
      <div style={{
        width:          22,
        height:         22,
        borderRadius:   '50%',
        background:     `${def.color}22`,
        border:         `1px solid ${def.color}55`,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        flexShrink:     0,
      }}>
        <SymbolIcon svgCase={def.svgCase} color={def.color} size={20} />
      </div>
      <span style={{
        fontFamily:    THEME.font.display,
        fontSize:      11,
        fontWeight:    900,
        color:         def.color,
        letterSpacing: '0.04em',
        textShadow:    `0 0 6px ${def.color}`,
      }}>
        {def.prizeLabel}
      </span>
    </motion.div>
  );
}

function PrizeChipsSection() {
  const colLeft   = ['s2', 's5'] as const;
  const colCenter = ['s1', 's4', 's7'] as const;
  const colRight  = ['s3', 's6'] as const;

  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{
        fontFamily:    THEME.font.display,
        fontSize:      9,
        color:         THEME.neon.magenta,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        marginBottom:  8,
      }}>
        Prizes to Win
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {colLeft.map(sym => <PrizeChip key={sym} sym={sym} />)}
        </div>
        {/* Center column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {colCenter.map(sym => <PrizeChip key={sym} sym={sym} />)}
        </div>
        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {colRight.map(sym => <PrizeChip key={sym} sym={sym} />)}
        </div>
      </div>
    </div>
  );
}

// ─── Day calendar strip ───────────────────────────────────────────────────────
function DayCalendarStrip({
  previewDay,
  onSelectDay,
}: {
  previewDay:  number;
  onSelectDay: (day: number) => void;
}) {
  return (
    <div>
      <div style={{
        fontFamily:    THEME.font.display,
        fontSize:      9,
        color:         THEME.neon.cyan,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        marginBottom:  8,
      }}>
        {QA_TEST_MODE ? 'QA — All days tappable' : 'Your Week'}
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        {[1, 2, 3, 4, 5, 6, 7].map(day => {
          const isSelected = day === previewDay;
          const isActive   = day <= previewDay;
          return (
            <motion.div
              key={day}
              whileTap={{ scale: 0.93 }}
              onClick={() => onSelectDay(day)}
              style={{
                flex:           1,
                minWidth:       0,
                height:         68,
                borderRadius:   THEME.radius.md,
                background:     isSelected
                  ? `linear-gradient(180deg, ${THEME.neon.gold}22, ${THEME.neon.gold}08)`
                  : 'rgba(255,255,255,0.04)',
                border:         `1.5px solid ${isSelected ? THEME.neon.gold + 'aa' : THEME.border.dim}`,
                boxShadow:      isSelected ? `0 0 10px ${THEME.neon.gold}33` : 'none',
                display:        'flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                gap:            4,
                cursor:         'pointer',
                transition:     'border 0.15s, background 0.15s, box-shadow 0.15s',
              }}
            >
              {/* Star indicator */}
              {day === 6 ? (
                <motion.svg
                  width="20" height="20" viewBox="0 0 20 20"
                  style={{ overflow: 'visible', opacity: isActive ? 1 : 0.55 }}
                  animate={{ filter: [
                    'drop-shadow(0 0 3px #ff0066)',
                    'drop-shadow(0 0 3px #ff6600)',
                    'drop-shadow(0 0 3px #ffcc00)',
                    'drop-shadow(0 0 3px #00ff88)',
                    'drop-shadow(0 0 3px #00f5ff)',
                    'drop-shadow(0 0 3px #9900ff)',
                    'drop-shadow(0 0 3px #ff00cc)',
                    'drop-shadow(0 0 3px #ff0066)',
                  ]}}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                >
                  <motion.polygon
                    points="10,1 12.35,7.27 19,7.64 14,12.14 15.56,18.9 10,15.27 4.44,18.9 6,12.14 1,7.64 7.65,7.27"
                    fill="none"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    animate={{ stroke: [
                      '#ff0066', '#ff6600', '#ffcc00',
                      '#00ff88', '#00f5ff', '#9900ff',
                      '#ff00cc', '#ff0066',
                    ]}}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                  />
                </motion.svg>
              ) : (
                <div style={{ fontSize: 18, lineHeight: 1, opacity: isActive ? 1 : 0.3 }}>
                  {isActive ? '★' : '☆'}
                </div>
              )}
              <div style={{
                fontFamily:    THEME.font.display,
                fontSize:      9,
                fontWeight:    700,
                color:         isSelected ? THEME.neon.gold : THEME.text.muted,
                letterSpacing: '0.04em',
                transition:    'color 0.15s',
              }}>
                Day {day}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Daily game card ──────────────────────────────────────────────────────────
function DailyGameCard({
  previewDay,
  onPlay,
  onSelectDay,
}: {
  previewDay:  number;
  onPlay:      () => void;
  onSelectDay: (day: number) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.4 }}
    >
      <GlowCard accent="magenta" padding={0} style={{ overflow: 'hidden' }}>
        {/* Top gradient bar */}
        <div style={{
          height:     4,
          background: `linear-gradient(90deg, ${THEME.neon.cyan}, ${THEME.neon.magenta}, ${THEME.neon.purple})`,
        }} />
        <div style={{ padding: '14px 16px 18px' }}>
          <div style={{
            fontFamily:    THEME.font.display,
            fontSize:      9,
            color:         THEME.neon.magenta,
            letterSpacing: '0.15em',
            marginBottom:  4,
            textTransform: 'uppercase',
          }}>
            {COPY.lobby.dailyCardTitle}
          </div>
          <div style={{
            fontFamily:  THEME.font.body,
            fontSize:    12,
            color:       THEME.text.secondary,
            marginBottom:12,
            lineHeight:  1.5,
          }}>
            {COPY.lobby.dailyCardDesc}
          </div>

          {/* Prize chips */}
          <PrizeChipsSection />

          {/* Spins remaining */}
          <div style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            marginBottom:   12,
            marginTop:      8,
          }}>
            <div style={{ display: 'flex', gap: 5 }}>
              {Array.from({ length: DAILY_SPIN_COUNT }, (_, i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: THEME.neon.cyan, boxShadow: THEME.glow.cyan,
                }} />
              ))}
            </div>
            <span style={{ fontFamily: THEME.font.body, fontSize: 10, color: THEME.text.secondary }}>
              {DAILY_SPIN_COUNT} free spins · Day {previewDay}
            </span>
          </div>

          {/* Day calendar */}
          <DayCalendarStrip previewDay={previewDay} onSelectDay={onSelectDay} />

          {/* PLAY button */}
          <div style={{ marginTop: 14 }}>
            <GlowButton variant="magenta" size="lg" fullWidth onClick={onPlay}>
              {COPY.lobby.ctaPlay}
            </GlowButton>
          </div>
        </div>
      </GlowCard>
    </motion.div>
  );
}

// ─── Lobby root ───────────────────────────────────────────────────────────────
export function Lobby({ onPlay, onViewMonthly }: LobbyProps) {
  const [previewDay, setPreviewDay] = React.useState(1);

  return (
    <div style={{
      position:      'relative',
      width:         '100%',
      height:        '100%',
      display:       'flex',
      flexDirection: 'column',
      background:    `linear-gradient(180deg, ${THEME.bg.deep} 0%, ${THEME.bg.mid} 50%, ${THEME.bg.deep} 100%)`,
      overflow:      'hidden',
    }}>
      <LobbyBackground />

      {/* Scrollable content */}
      <div style={{
        position:      'relative',
        zIndex:        1,
        flex:          1,
        overflowY:     'auto',
        overflowX:     'hidden',
        padding:       '16px 18px 16px',
        maxWidth:      402,
        width:         '100%',
        margin:        '0 auto',
        display:       'flex',
        flexDirection: 'column',
        gap:           12,
      }}>
        <GameLogo />
        <WinnersStrip />
        <RecentWinners />
        <MonthlyWidget onClick={onViewMonthly} />
        <DailyGameCard
          previewDay={previewDay}
          onPlay={() => onPlay(previewDay)}
          onSelectDay={(day) => {
            setPreviewDay(day);
            if (day === 6) onPlay(6);
          }}
        />

        {/* Bottom tagline */}
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <NeonText color={THEME.text.muted} size={10} font="body" align="center">
            Play responsibly · 18+ · Terms apply
          </NeonText>
        </div>
      </div>

      {/* Fixed bottom bar — same as game screen */}
      <LobbyBalanceBar />
    </div>
  );
}
