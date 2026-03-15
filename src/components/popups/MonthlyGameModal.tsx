import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Modal } from '../ui/Modal';
import { GlowButton } from '../ui/GlowButton';
import { NeonText } from '../ui/NeonText';
import { MONTHLY_GAME } from '../../config/game';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';

interface MonthlyGameModalProps {
  open:    boolean;
  onClose: () => void;
  onPlay?: () => void;
}

// ─── Countdown helper ─────────────────────────────────────────────────────────

function computeCountdown(startDate: string): string {
  const diff = new Date(startDate).getTime() - Date.now();
  if (diff <= 0) return 'STARTING SOON';
  const totalHours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const dLabel = `${days} DAY${days !== 1 ? 'S' : ''}`;
  const hLabel = `${hours} HOUR${hours !== 1 ? 'S' : ''}`;
  return days > 0 ? `START IN ${dLabel} ${hLabel}` : `START IN ${hLabel}`;
}

function useCountdown(startDate: string, enabled: boolean): string {
  const [label, setLabel] = useState(() => computeCountdown(startDate));
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => setLabel(computeCountdown(startDate)), 60_000);
    return () => clearInterval(id);
  }, [startDate, enabled]);
  return label;
}

// ─── Star grid ────────────────────────────────────────────────────────────────

function StarGrid({ progress }: { progress: number }) {
  const totalStars = 31;
  const filled     = Math.floor((progress / 100) * totalStars);

  return (
    <div style={{
      display:             'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap:                 6,
      padding:             '12px 0',
    }}>
      {Array.from({ length: totalStars }, (_, i) => {
        const isFilled = i < filled;
        return (
          <motion.div
            key={i}
            initial={false}
            animate={isFilled ? { scale: [1, 1.15, 1] } : {}}
            transition={{ delay: i * 0.02 }}
            style={{
              width:          30,
              height:         30,
              borderRadius:   THEME.radius.sm,
              background:     isFilled
                ? `linear-gradient(135deg, ${THEME.neon.gold}44, ${THEME.neon.gold}22)`
                : 'rgba(255,255,255,0.04)',
              border:         `1px solid ${isFilled ? THEME.neon.gold + '55' : THEME.border.subtle}`,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              fontSize:       14,
              boxShadow:      isFilled ? `0 0 6px ${THEME.neon.gold}44` : 'none',
            }}
          >
            {isFilled ? '⭐' : ''}
          </motion.div>
        );
      })}
    </div>
  );
}

export function MonthlyGameModal({ open, onClose, onPlay }: MonthlyGameModalProps) {
  const { title, description, grandPrize, progressPct, currentDay, daysInMonth,
          hasStarted, startDate } = MONTHLY_GAME;
  const countdownLabel = useCountdown(startDate, !hasStarted && open);

  return (
    <Modal open={open} maxWidth={360} padding={24}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <NeonText color={THEME.neon.gold} size={15} font="display">
          {COPY.monthly.title}
        </NeonText>
        <button
          onClick={onClose}
          style={{
            width:      28,
            height:     28,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
            border:     `1px solid ${THEME.border.dim}`,
            color:      THEME.text.muted,
            fontSize:   14,
            cursor:     'pointer',
            display:    'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ×
        </button>
      </div>

      {/* Subtitle */}
      <p style={{
        fontFamily: THEME.font.body,
        fontSize:   12,
        color:      THEME.text.secondary,
        margin:     '0 0 16px',
        lineHeight: 1.5,
      }}>
        {COPY.monthly.subtitle}
      </p>

      {/* Progress summary */}
      <div style={{
        display:      'flex',
        alignItems:   'center',
        gap:          12,
        padding:      '10px 14px',
        borderRadius: THEME.radius.md,
        background:   `linear-gradient(135deg, ${THEME.neon.gold}11, transparent)`,
        border:       `1px solid ${THEME.neon.gold}33`,
        marginBottom: 14,
      }}>
        <div style={{ fontSize: 28, lineHeight: 1 }}>⭐</div>
        <div>
          <div style={{
            fontFamily: THEME.font.display,
            fontSize:   14,
            fontWeight: 700,
            color:      THEME.neon.gold,
            textShadow: THEME.glow.gold,
          }}>
            Day {currentDay} / {daysInMonth}
          </div>
          <div style={{
            fontFamily: THEME.font.body,
            fontSize:   10,
            color:      THEME.text.muted,
          }}>
            {description}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        width:        '100%',
        height:       6,
        borderRadius: 3,
        background:   'rgba(255,255,255,0.06)',
        overflow:     'hidden',
        marginBottom: 4,
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{
            height:     '100%',
            background: `linear-gradient(90deg, ${THEME.neon.gold}, ${THEME.neon.orange})`,
            boxShadow:  `0 0 8px ${THEME.neon.gold}`,
          }}
        />
      </div>
      <div style={{
        fontFamily: THEME.font.body,
        fontSize:   10,
        color:      THEME.text.muted,
        textAlign:  'right',
        marginBottom: 12,
      }}>
        {progressPct}% complete
      </div>

      {/* Star grid */}
      <StarGrid progress={progressPct} />

      {/* Grand prize teaser */}
      <div style={{
        textAlign:    'center',
        padding:      '10px',
        borderRadius: THEME.radius.md,
        background:   'rgba(255,215,0,0.05)',
        border:       `1px dashed ${THEME.neon.gold}44`,
        margin:       '12px 0 16px',
      }}>
        <div style={{
          fontFamily: THEME.font.body,
          fontSize:   10,
          color:      THEME.text.muted,
          letterSpacing: '0.06em',
          marginBottom: 2,
        }}>
          GRAND PRIZE
        </div>
        <div style={{
          fontFamily: THEME.font.display,
          fontSize:   18,
          fontWeight: 900,
          color:      THEME.neon.gold,
          textShadow: THEME.glow.gold,
        }}>
          {grandPrize}
        </div>
      </div>

      <p style={{
        fontFamily: THEME.font.body,
        fontSize:   11,
        color:      THEME.text.muted,
        margin:     '0 0 16px',
        textAlign:  'center',
        lineHeight: 1.5,
        fontStyle:  'italic',
      }}>
        {COPY.monthly.info}
      </p>

      {hasStarted ? (
        // ── ACTIVE STATE: event has started ──────────────────────────────────
        <div style={{ display: 'flex', gap: 10 }}>
          <GlowButton variant="ghost" size="md" onClick={onClose} style={{ flex: 1 }}>
            {COPY.monthly.ctaClose}
          </GlowButton>
          {onPlay && (
            <GlowButton variant="gold" size="md" onClick={onPlay} style={{ flex: 2 }}>
              {COPY.monthly.ctaPlay}
            </GlowButton>
          )}
        </div>
      ) : (
        // ── PRE-START STATE: countdown only, no entry ─────────────────────────
        <div
          style={{
            width:          '100%',
            padding:        '13px 16px',
            borderRadius:   THEME.radius.md,
            background:     `linear-gradient(135deg, ${THEME.neon.gold}22, ${THEME.neon.gold}0d)`,
            border:         `1.5px solid ${THEME.neon.gold}55`,
            textAlign:      'center',
            fontFamily:     THEME.font.display,
            fontSize:       13,
            fontWeight:     900,
            color:          `${THEME.neon.gold}99`,
            letterSpacing:  '0.06em',
            userSelect:     'none',
            pointerEvents:  'none',
            opacity:        0.72,
          }}
        >
          {countdownLabel}
        </div>
      )}
    </Modal>
  );
}
