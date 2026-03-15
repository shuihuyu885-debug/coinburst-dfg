import React from 'react';
import { motion } from 'framer-motion';
import { Modal } from '../ui/Modal';
import { GlowButton } from '../ui/GlowButton';
import { NeonText } from '../ui/NeonText';
import type { PrizeDef } from '../../config/game';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';

interface SummaryPopupProps {
  open:      boolean;
  variant:   'win' | 'daily';
  prize:     PrizeDef | null;
  wonList:   string[];
  onClaim:   () => void;
  onReturn:  () => void;
}

export function SummaryPopup({ open, variant, prize, wonList, onClaim, onReturn }: SummaryPopupProps) {
  const isWin = variant === 'win';
  const c     = isWin ? COPY.summaryWin : COPY.summaryDaily;

  return (
    <Modal open={open} maxWidth={340} padding={28}>
      <div style={{ textAlign: 'center' }}>
        {/* Icon */}
        <motion.div
          animate={isWin ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
          style={{ fontSize: 48, marginBottom: 12, display: 'block', lineHeight: 1 }}
        >
          {isWin ? '✨' : '🌙'}
        </motion.div>

        <NeonText
          color={isWin ? THEME.neon.gold : THEME.neon.cyan}
          size={20}
          font="display"
          align="center"
          style={{ display: 'block', marginBottom: 6 }}
        >
          {c.title}
        </NeonText>

        <p style={{
          fontFamily: THEME.font.body,
          fontSize:   13,
          color:      THEME.text.secondary,
          margin:     '0 0 18px',
          lineHeight: 1.5,
        }}>
          {c.subtitle}
        </p>

        {/* Prize / won list */}
        {isWin && prize ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
              padding:      '12px 16px',
              borderRadius: THEME.radius.lg,
              background:   `linear-gradient(135deg, ${THEME.neon.gold}1a, transparent)`,
              border:       `1.5px solid ${THEME.neon.gold}44`,
              marginBottom: 20,
              boxShadow:    `0 0 20px ${THEME.neon.gold}22`,
            }}
          >
            <div style={{
              fontFamily: THEME.font.display,
              fontSize:   22,
              fontWeight: 900,
              color:      THEME.neon.gold,
              textShadow: THEME.glow.gold,
            }}>
              {prize.value}
            </div>
            <div style={{
              fontFamily: THEME.font.body,
              fontSize:   11,
              color:      THEME.text.secondary,
              marginTop:  4,
            }}>
              {prize.description}
            </div>
          </motion.div>
        ) : (
          <div style={{ marginBottom: 20 }}>
            {wonList.length > 0 ? (
              <>
                <div style={{
                  fontFamily:    THEME.font.body,
                  fontSize:      11,
                  color:         THEME.text.muted,
                  letterSpacing: '0.06em',
                  marginBottom:  8,
                }}>
                  {COPY.summaryDaily.wonLabel}
                </div>
                {wonList.map((w, i) => (
                  <div key={i} style={{
                    fontFamily: THEME.font.display,
                    fontSize:   13,
                    color:      THEME.neon.cyan,
                    padding:    '4px 0',
                  }}>
                    {w}
                  </div>
                ))}
              </>
            ) : (
              <div style={{
                fontFamily: THEME.font.body,
                fontSize:   12,
                color:      THEME.text.muted,
                fontStyle:  'italic',
                padding:    '8px 0',
              }}>
                {COPY.summaryDaily.nothingYet}
              </div>
            )}
          </div>
        )}

        {/* CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {isWin && (
            <GlowButton variant="gold" size="lg" fullWidth onClick={onClaim}>
              {COPY.summaryWin.ctaClaim}
            </GlowButton>
          )}
          <GlowButton
            variant={isWin ? 'ghost' : 'cyan'}
            size="md"
            fullWidth
            onClick={onReturn}
          >
            {COPY.summaryDaily.ctaReturn}
          </GlowButton>
        </div>
      </div>
    </Modal>
  );
}
