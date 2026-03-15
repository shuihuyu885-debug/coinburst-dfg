import React from 'react';
import { motion } from 'framer-motion';
import { PRIZE_LADDER } from '../../config/game';
import { THEME } from '../../config/theme';

interface PrizeLadderProps {
  currentDay: number;
  compact?:   boolean;
}

const TIER_COLORS: Record<string, string> = {
  diamond:  THEME.neon.cyan,
  platinum: THEME.neon.magenta,
  gold:     THEME.neon.gold,
  silver:   THEME.neon.purple,
  bronze:   THEME.neon.green,
};

export function PrizeLadder({ currentDay, compact = false }: PrizeLadderProps) {
  return (
    <div style={{
      display:       'flex',
      flexDirection: 'column',
      gap:           compact ? 4 : 6,
      width:         '100%',
    }}>
      {PRIZE_LADDER.map((prize) => {
        const isUnlocked = prize.day <= currentDay;
        const isCurrent  = prize.day === currentDay;
        const color      = TIER_COLORS[prize.tier];

        return (
          <motion.div
            key={prize.day}
            animate={isCurrent ? { scale: [1, 1.03, 1] } : { scale: 1 }}
            transition={isCurrent ? { duration: 0.6, repeat: Infinity, repeatDelay: 2 } : {}}
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          compact ? 6 : 8,
              padding:      compact ? '4px 8px' : '6px 10px',
              borderRadius: THEME.radius.md,
              background:   isCurrent
                ? `linear-gradient(90deg, ${THEME.neon.gold}22, ${THEME.neon.gold}11)`
                : isUnlocked
                ? `rgba(${hexToRgb(color)}, 0.06)`
                : 'transparent',
              border:       isCurrent
                ? `1px solid ${THEME.neon.gold}55`
                : isUnlocked
                ? `1px solid ${color}33`
                : `1px solid transparent`,
              boxShadow:    isCurrent ? THEME.glow.win : 'none',
              opacity:      isUnlocked ? 1 : 0.4,
              transition:   'all 0.3s ease',
            }}
          >
            {/* Day badge */}
            <div style={{
              width:          compact ? 28 : 32,
              height:         compact ? 28 : 32,
              borderRadius:   THEME.radius.sm,
              background:     isCurrent
                ? `linear-gradient(135deg, ${THEME.neon.gold}33, ${THEME.neon.gold}11)`
                : `rgba(${hexToRgb(color)}, 0.12)`,
              border:         `1px solid ${isCurrent ? THEME.neon.gold : color}55`,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              flexShrink:     0,
            }}>
              <span style={{
                fontFamily:    THEME.font.display,
                fontSize:      compact ? 8 : 9,
                fontWeight:    700,
                color:         isCurrent ? THEME.neon.gold : color,
                letterSpacing: '0.03em',
              }}>
                {prize.day}
              </span>
            </div>

            {/* Prize info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily:    THEME.font.display,
                fontSize:      compact ? 10 : 11,
                fontWeight:    700,
                color:         isCurrent ? THEME.neon.gold : isUnlocked ? color : THEME.text.muted,
                letterSpacing: '0.04em',
                whiteSpace:    'nowrap',
                overflow:      'hidden',
                textOverflow:  'ellipsis',
                textShadow:    isCurrent ? THEME.glow.gold : 'none',
              }}>
                {prize.value}
              </div>
              {!compact && (
                <div style={{
                  fontFamily: THEME.font.body,
                  fontSize:   9,
                  color:      THEME.text.muted,
                  marginTop:  1,
                }}>
                  {prize.description}
                </div>
              )}
            </div>

            {/* Current day indicator */}
            {isCurrent && (
              <motion.div
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{
                  width:          8,
                  height:         8,
                  borderRadius:   '50%',
                  background:     THEME.neon.gold,
                  flexShrink:     0,
                  boxShadow:      THEME.glow.gold,
                }}
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Helper ───────────────────────────────────────────────────────────────────
function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}
