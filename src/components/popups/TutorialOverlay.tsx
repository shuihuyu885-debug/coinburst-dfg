import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlowButton } from '../ui/GlowButton';
import { NeonText } from '../ui/NeonText';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';

interface TutorialOverlayProps {
  open:         boolean;
  step:         number;  // 0 or 1
  onAdvance:    () => void;
  onSkip:       () => void;
}

const STEPS = [COPY.tutorial.step1, COPY.tutorial.step2];

// Mini board diagram for step illustrations
function MiniDiagram({ step }: { step: number }) {
  const cols  = 7;
  const cells = [
    // step 0: 3 locked in a row (row index 3)
    // step 1: full row complete
    Array.from({ length: cols }, (_, c) => step === 0 ? (c >= 2 && c <= 4 ? 'locked' : 'idle') : 'winning'),
  ];

  const COLOR_MAP: Record<string, string> = {
    idle:    'rgba(255,255,255,0.06)',
    locked:  THEME.neon.cyan,
    winning: THEME.neon.gold,
  };

  return (
    <div style={{
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      gap:            6,
      margin:         '16px 0',
    }}>
      {cells[0].map((state, i) => (
        <motion.div
          key={i}
          animate={
            state === 'locked'
              ? { boxShadow: [`0 0 4px ${THEME.neon.cyan}`, `0 0 12px ${THEME.neon.cyan}`, `0 0 4px ${THEME.neon.cyan}`] }
              : state === 'winning'
              ? { boxShadow: [`0 0 4px ${THEME.neon.gold}`, `0 0 16px ${THEME.neon.gold}`, `0 0 4px ${THEME.neon.gold}`] }
              : {}
          }
          transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.5 }}
          style={{
            width:        32,
            height:       32,
            borderRadius: '50%',
            background:
              state === 'idle'    ? 'radial-gradient(circle, #1a1840, #08061a)' :
              state === 'locked'  ? `radial-gradient(circle, ${THEME.neon.cyan}33, #08061a)` :
                                    `radial-gradient(circle, ${THEME.neon.gold}44, #150a00)`,
            border: `2px solid ${COLOR_MAP[state]}`,
          }}
        />
      ))}
      {step === 0 && (
        <div style={{
          position:   'absolute',
          fontFamily: THEME.font.display,
          fontSize:   9,
          color:      THEME.neon.cyan,
          letterSpacing: '0.08em',
          marginTop:  52,
          textShadow: THEME.glow.cyan,
        }}>
          3 LOCKED
        </div>
      )}
    </div>
  );
}

export function TutorialOverlay({ open, step, onAdvance, onSkip }: TutorialOverlayProps) {
  const current = STEPS[step] ?? STEPS[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{   opacity: 0 }}
          style={{
            position:       'fixed',
            inset:          0,
            zIndex:         110,
            display:        'flex',
            alignItems:     'flex-end',
            justifyContent: 'center',
            background:     'rgba(5,5,16,0.7)',
            backdropFilter: 'blur(6px)',
            padding:        '0 20px 60px',
          }}
        >
          <motion.div
            key={step}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0,  opacity: 1 }}
            exit={{   y: 40,  opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            style={{
              width:        '100%',
              maxWidth:     360,
              background:   'linear-gradient(160deg, #0d0b25, #080618)',
              border:       `1.5px solid ${THEME.neon.cyan}33`,
              borderRadius: THEME.radius.xl,
              padding:      24,
              boxShadow:    `0 0 40px rgba(0,0,0,0.8)`,
            }}
          >
            {/* Step indicator */}
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 16 }}>
              {STEPS.map((_, i) => (
                <div key={i} style={{
                  width:        i === step ? 24 : 8,
                  height:       4,
                  borderRadius: 2,
                  background:   i === step ? THEME.neon.cyan : THEME.border.dim,
                  transition:   'width 0.3s, background 0.3s',
                  boxShadow:    i === step ? THEME.glow.cyan : 'none',
                }} />
              ))}
            </div>

            <NeonText
              color={step === 0 ? THEME.neon.cyan : THEME.neon.gold}
              size={18}
              font="display"
              align="center"
              style={{ display: 'block', marginBottom: 8 }}
            >
              {current.title}
            </NeonText>

            {/* Diagram */}
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
              <MiniDiagram step={step} />
            </div>

            <p style={{
              fontFamily: THEME.font.body,
              fontSize:   13,
              color:      THEME.text.secondary,
              lineHeight: 1.6,
              margin:     '12px 0 20px',
              textAlign:  'center',
            }}>
              {current.body}
            </p>

            <div style={{ display: 'flex', gap: 10 }}>
              <GlowButton variant="ghost" size="md" onClick={onSkip} style={{ flex: 1 }}>
                SKIP
              </GlowButton>
              <GlowButton
                variant={step === 1 ? 'gold' : 'cyan'}
                size="md"
                onClick={onAdvance}
                style={{ flex: 2 }}
              >
                {current.cta}
              </GlowButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
