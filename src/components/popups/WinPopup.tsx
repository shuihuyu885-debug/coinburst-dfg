import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Modal } from '../ui/Modal';
import { GlowButton } from '../ui/GlowButton';
import { NeonText } from '../ui/NeonText';
import type { PrizeDef } from '../../config/game';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';

interface WinPopupProps {
  open:     boolean;
  prize:    PrizeDef | null;
  onClose:  () => void;
}

// Particle burst effect
function Particles() {
  const particles = Array.from({ length: 18 }, (_, i) => ({
    angle: (i / 18) * 360,
    color: [THEME.neon.gold, THEME.neon.cyan, THEME.neon.magenta, THEME.neon.purple][i % 4],
    delay: Math.random() * 0.3,
    dist:  80 + Math.random() * 60,
  }));

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {particles.map((p, i) => {
        const rad  = (p.angle * Math.PI) / 180;
        const endX = Math.cos(rad) * p.dist;
        const endY = Math.sin(rad) * p.dist;
        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: endX, y: endY, scale: 0, opacity: 0 }}
            transition={{ duration: 0.9, delay: p.delay, ease: 'easeOut' }}
            style={{
              position:     'absolute',
              top:          '50%',
              left:         '50%',
              width:        6,
              height:       6,
              borderRadius: '50%',
              background:   p.color,
              boxShadow:    `0 0 6px ${p.color}`,
            }}
          />
        );
      })}
    </div>
  );
}

export function WinPopup({ open, prize, onClose }: WinPopupProps) {
  const [showParticles, setShowParticles] = useState(false);

  useEffect(() => {
    if (open) {
      setShowParticles(true);
      const t = setTimeout(() => setShowParticles(false), 1200);
      return () => clearTimeout(t);
    }
  }, [open]);

  return (
    <Modal open={open} maxWidth={340} padding={28}>
      <div style={{ textAlign: 'center', position: 'relative' }}>
        {showParticles && <Particles />}

        {/* Trophy icon */}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
          style={{ fontSize: 56, marginBottom: 8, display: 'block', lineHeight: 1 }}
        >
          🏆
        </motion.div>

        <NeonText
          color={THEME.neon.gold}
          size={24}
          font="display"
          align="center"
          style={{ display: 'block', marginBottom: 4 }}
        >
          {COPY.win.title}
        </NeonText>

        <p style={{
          fontFamily: THEME.font.body,
          fontSize:   13,
          color:      THEME.text.secondary,
          margin:     '0 0 20px',
        }}>
          {COPY.win.subtitle}
        </p>

        {/* Prize display */}
        {prize && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
            style={{
              padding:      '14px 20px',
              borderRadius: THEME.radius.lg,
              background:   `linear-gradient(135deg, ${THEME.neon.gold}22, ${THEME.neon.gold}08)`,
              border:       `2px solid ${THEME.neon.gold}66`,
              boxShadow:    THEME.glow.win,
              marginBottom: 24,
            }}
          >
            <div style={{
              fontFamily:    THEME.font.display,
              fontSize:      28,
              fontWeight:    900,
              color:         THEME.neon.gold,
              textShadow:    THEME.glow.gold,
              letterSpacing: '0.04em',
              marginBottom:  4,
            }}>
              {prize.value}
            </div>
            <div style={{
              fontFamily: THEME.font.body,
              fontSize:   11,
              color:      THEME.text.secondary,
              letterSpacing: '0.06em',
            }}>
              {prize.description} — {prize.label}
            </div>
          </motion.div>
        )}

        <GlowButton variant="gold" size="lg" fullWidth onClick={onClose}>
          {COPY.win.ctaContinue}
        </GlowButton>
      </div>
    </Modal>
  );
}
