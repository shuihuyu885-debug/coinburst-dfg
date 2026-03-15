import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlowButton } from '../ui/GlowButton';
import { THEME } from '../../config/theme';

interface Props {
  open:                boolean;
  dailyPlayCount:      number;
  onOpenRewardRoom:    () => void;
}

export function MonthlyUnlockPopup({ open, dailyPlayCount, onOpenRewardRoom }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="monthly-unlock-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{   opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position:   'fixed',
              inset:       0,
              background: 'rgba(5,5,16,0.88)',
              backdropFilter: 'blur(6px)',
              zIndex:      50,
            }}
          />

          {/* Panel */}
          <motion.div
            key="monthly-unlock-panel"
            initial={{ opacity: 0, scale: 0.82, y: 24 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{   opacity: 0, scale: 0.88,  y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{
              position:       'fixed',
              inset:           0,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              zIndex:          51,
              padding:        '24px',
            }}
          >
            <div style={{
              width:          '100%',
              maxWidth:        360,
              background:     'linear-gradient(160deg, #0f0d2a 0%, #0a0820 100%)',
              border:         '1px solid rgba(180,0,255,0.45)',
              borderRadius:   THEME.radius.xl,
              padding:        '36px 28px 32px',
              boxShadow:      '0 0 60px rgba(180,0,255,0.3), 0 0 120px rgba(0,200,255,0.1)',
              display:        'flex',
              flexDirection:  'column',
              alignItems:     'center',
              gap:             20,
              position:       'relative',
              overflow:       'hidden',
            }}>
              {/* Glow orb behind content */}
              <div style={{
                position:   'absolute',
                top:        '-40px',
                left:       '50%',
                transform:  'translateX(-50%)',
                width:       240,
                height:      240,
                background: 'radial-gradient(circle, rgba(180,0,255,0.18) 0%, transparent 70%)',
                pointerEvents: 'none',
              }} />

              {/* Icon */}
              <motion.div
                animate={{ scale: [1, 1.08, 1], rotate: [0, 4, -4, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ fontSize: 48, position: 'relative', zIndex: 1 }}
              >
                🔓
              </motion.div>

              {/* Title */}
              <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <motion.h2
                  style={{
                    fontFamily:    THEME.font.display,
                    fontSize:      22,
                    fontWeight:    800,
                    color:         '#fff',
                    margin:        '0 0 8px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                  animate={{ textShadow: [
                    '0 0 16px rgba(180,0,255,0.7)',
                    '0 0 28px rgba(0,200,255,0.8)',
                    '0 0 16px rgba(180,0,255,0.7)',
                  ]}}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  MONTHLY BONUS<br />UNLOCKED
                </motion.h2>

                <p style={{
                  fontFamily: THEME.font.body,
                  fontSize:   14,
                  color:      THEME.text.secondary,
                  margin:     0,
                  lineHeight: 1.55,
                }}>
                  You played{' '}
                  <span style={{ color: '#fff', fontWeight: 600 }}>
                    {dailyPlayCount} days
                  </span>{' '}
                  this month.<br />
                  Your VIP reward is ready.
                </p>
              </div>

              {/* Divider */}
              <div style={{
                width:      '80%',
                height:      1,
                background: 'linear-gradient(90deg, transparent, rgba(180,0,255,0.4), transparent)',
              }} />

              {/* CTA */}
              <motion.div
                style={{ width: '100%', position: 'relative', zIndex: 1 }}
                animate={{ boxShadow: [
                  '0 0 0px rgba(180,0,255,0)',
                  '0 0 24px rgba(180,0,255,0.5)',
                  '0 0 0px rgba(180,0,255,0)',
                ]}}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <GlowButton
                  variant="purple"
                  size="xl"
                  fullWidth
                  onClick={onOpenRewardRoom}
                >
                  OPEN REWARD ROOM
                </GlowButton>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
