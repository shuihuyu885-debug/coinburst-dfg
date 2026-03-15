import React from 'react';
import { motion } from 'framer-motion';
import { Modal } from '../ui/Modal';
import { GlowButton } from '../ui/GlowButton';
import { NeonText } from '../ui/NeonText';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';

interface WelcomePopupProps {
  open:      boolean;
  spinsLeft: number;
  onClose:   () => void;
}

export function WelcomePopup({ open, spinsLeft, onClose }: WelcomePopupProps) {
  return (
    <Modal open={open} maxWidth={340} padding={28}>
      <div style={{ textAlign: 'center' }}>
        {/* Icon */}
        <motion.div
          animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          style={{ fontSize: 48, marginBottom: 12 }}
        >
          🎰
        </motion.div>

        <NeonText color={THEME.neon.cyan} size={22} font="display" align="center" style={{ display: 'block', marginBottom: 6 }}>
          {COPY.welcome.title}
        </NeonText>

        <p style={{
          fontFamily: THEME.font.body,
          fontSize:   13,
          color:      THEME.text.secondary,
          margin:     '0 0 20px',
          lineHeight: 1.5,
        }}>
          {COPY.welcome.subtitle}
        </p>

        {/* Spins badge */}
        <motion.div
          animate={{ boxShadow: [THEME.glow.cyan, THEME.glow.magenta, THEME.glow.cyan] }}
          transition={{ duration: 3, repeat: Infinity }}
          style={{
            display:      'inline-flex',
            alignItems:   'center',
            gap:          10,
            padding:      '10px 20px',
            borderRadius: THEME.radius.pill,
            background:   'linear-gradient(135deg, #003040, #001a28)',
            border:       `1.5px solid ${THEME.neon.cyan}55`,
            marginBottom: 16,
          }}
        >
          <span style={{
            fontFamily: THEME.font.display,
            fontSize:   32,
            fontWeight: 900,
            color:      THEME.neon.cyan,
            textShadow: THEME.glow.cyan,
            lineHeight: 1,
          }}>
            {spinsLeft}
          </span>
          <div style={{ textAlign: 'left' }}>
            <div style={{
              fontFamily: THEME.font.display,
              fontSize:   10,
              fontWeight: 700,
              color:      THEME.neon.cyan,
              letterSpacing: '0.1em',
            }}>
              {COPY.welcome.spinsLabel}
            </div>
          </div>
        </motion.div>

        <p style={{
          fontFamily: THEME.font.body,
          fontSize:   12,
          color:      THEME.text.secondary,
          margin:     '0 0 24px',
          lineHeight: 1.6,
          padding:    '0 4px',
        }}>
          {COPY.welcome.body}
        </p>

        <GlowButton variant="cyan" size="lg" fullWidth onClick={onClose}>
          {COPY.welcome.cta}
        </GlowButton>
      </div>
    </Modal>
  );
}
