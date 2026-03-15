import React from 'react';
import { motion } from 'framer-motion';
import type { GamePhase } from '../../types/game';
import { THEME } from '../../config/theme';
import { COPY } from '../../config/copy';

interface SpinButtonProps {
  spinsLeft: number;
  phase: GamePhase;
  onSpin: () => void;
}

const BUSY_PHASES: GamePhase[] = ['spinning', 'locking'];

export function SpinButton({ spinsLeft, phase, onSpin }: SpinButtonProps) {
  const isBusy     = BUSY_PHASES.includes(phase);
  const noSpins    = spinsLeft <= 0;
  const disabled   = isBusy || noSpins || phase !== 'game_idle';
  const isSpinning = isBusy;

  const label = isSpinning
    ? phase === 'locking' ? COPY.game.lockLabel : '...'
    : noSpins
    ? 'DONE'
    : COPY.game.spinBtn;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {/* Spins remaining badge */}
      <motion.div
        animate={{ opacity: noSpins ? 0.4 : 1 }}
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          width:          42,
          height:         42,
          borderRadius:   '50%',
          background:     noSpins
            ? 'rgba(40,35,70,0.8)'
            : 'radial-gradient(circle at 35% 35%, #1a4060, #081828)',
          border:         `2px solid ${noSpins ? THEME.border.dim : THEME.neon.cyan}`,
          boxShadow:      noSpins ? 'none' : THEME.glow.cyan,
          flexShrink:     0,
        }}
      >
        <span style={{
          fontFamily: THEME.font.display,
          fontSize:   15,
          fontWeight: 900,
          color:      noSpins ? THEME.text.muted : THEME.neon.cyan,
          textShadow: noSpins ? 'none' : THEME.glow.cyan,
          lineHeight: 1,
        }}>
          {spinsLeft}
        </span>
      </motion.div>

      {/* Main spin button */}
      <motion.button
        onClick={disabled ? undefined : onSpin}
        whileTap={disabled ? {} : { scale: 0.93 }}
        whileHover={disabled ? {} : { scale: 1.04 }}
        animate={
          isSpinning
            ? { boxShadow: [`0 0 10px ${THEME.neon.cyan}44`, `0 0 24px ${THEME.neon.cyan}88`, `0 0 10px ${THEME.neon.cyan}44`] }
            : { boxShadow: disabled ? 'none' : THEME.glow.cyan }
        }
        transition={
          isSpinning
            ? { duration: 0.8, repeat: Infinity }
            : { duration: 0.3 }
        }
        style={{
          width:        180,
          height:       52,
          borderRadius: THEME.radius.pill,
          background:   disabled
            ? 'linear-gradient(135deg, #1a1a2e, #0d0d1e)'
            : 'linear-gradient(135deg, #003850 0%, #005a78 50%, #003850 100%)',
          border:       `2px solid ${disabled ? THEME.border.dim : THEME.neon.cyan}`,
          color:        disabled ? THEME.text.muted : THEME.neon.cyan,
          fontFamily:   THEME.font.display,
          fontSize:     18,
          fontWeight:   900,
          letterSpacing:'0.12em',
          cursor:       disabled ? 'not-allowed' : 'pointer',
          outline:      'none',
          position:     'relative',
          overflow:     'hidden',
        }}
      >
        {/* Inner shimmer */}
        {!disabled && (
          <motion.div
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
            style={{
              position:   'absolute',
              top:        0,
              left:       0,
              width:      '40%',
              height:     '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
              pointerEvents: 'none',
            }}
          />
        )}
        {label}
      </motion.button>

      {/* Spins label */}
      <div style={{
        fontFamily: THEME.font.body,
        fontSize:   10,
        fontWeight: 500,
        color:      THEME.text.muted,
        letterSpacing: '0.04em',
        lineHeight: 1.3,
        textAlign:  'center',
        width:      42,
      }}>
        {noSpins ? 'no more\nspins' : `${COPY.game.spinsLeftLabel}`}
      </div>
    </div>
  );
}
