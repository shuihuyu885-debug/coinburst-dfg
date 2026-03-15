/**
 * CHEST NODE — VIP Stage Edition
 *
 * Animation sequence:
 *   idle → hover → shake (300ms) → energy build (400ms)
 *   → burst (200ms) → reward reveal (400ms) → opened
 *
 * Visual identity per tier:
 *   blue   — cyan border glow + idle pulse
 *   purple — violet border glow + inner radial + idle pulse
 *   gold   — gold halo ring + orbiting sparkles + strongest idle pulse
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ChestEntry } from '../../config/monthly';
import { CHEST_VISUAL } from '../../config/monthly';
import { formatRewardLabel } from '../../lib/monthlyEngine';
import { THEME } from '../../config/theme';
import sapphireImg    from '../../assets/chests/sapphire.png';
import rubyImg        from '../../assets/chests/ruby.png';
import crystalRingImg from '../../assets/chests/crystal ring.png';

const CHEST_IMAGE: Record<string, string> = {
  blue:   sapphireImg,
  purple: rubyImg,
  gold:   crystalRingImg,
};

// ─── Timing ───────────────────────────────────────────────────────────────────

const TIMING = {
  shake:  300,
  build:  400,
  burst:  200,
  reveal: 400,
};

type ChestStatus = 'idle' | 'shaking' | 'building' | 'burst' | 'revealed' | 'opened';

// ─── Gold halo ring ───────────────────────────────────────────────────────────

function GoldHalo({ size }: { size: number }) {
  const d = size * 1.5;
  return (
    <motion.div
      style={{
        position:     'absolute',
        top:          '50%',
        left:         '50%',
        width:         d,
        height:        d,
        marginTop:    -(d / 2),
        marginLeft:   -(d / 2),
        borderRadius: '50%',
        border:       '1.5px solid rgba(255,200,0,0.55)',
        boxShadow:    '0 0 20px rgba(255,180,0,0.45), inset 0 0 14px rgba(255,160,0,0.1)',
        pointerEvents: 'none',
        zIndex:        0,
      }}
      animate={{ opacity: [0.3, 0.85, 0.3], scale: [0.96, 1.04, 0.96] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

// ─── Gold orbiting sparkles ───────────────────────────────────────────────────

function GoldSparkles({ size }: { size: number }) {
  const r = size * 0.64;
  return (
    <>
      {[0, 72, 144, 216, 288].map((angleDeg, i) => {
        const rad = (angleDeg * Math.PI) / 180;
        const cx  = Math.cos(rad) * r;
        const cy  = Math.sin(rad) * r;
        return (
          <motion.span
            key={i}
            style={{
              position:   'absolute',
              top:        '50%',
              left:       '50%',
              x:           cx,
              y:           cy,
              fontSize:   i % 2 === 0 ? 10 : 7,
              lineHeight: 1,
              color:      'rgba(255,220,60,0.95)',
              pointerEvents: 'none',
              zIndex:     6,
              marginTop:  -6,
              marginLeft: -5,
            }}
            animate={{
              x:       [cx - 5, cx, cx + 5, cx - 3, cx],
              y:       [cy - 5, cy, cy + 5, cy + 3, cy],
              opacity: [0.2, 0.95, 0.5, 0.9, 0.2],
              rotate:  [0, 360],
              scale:   [0.7, 1.1, 0.8, 1, 0.7],
            }}
            transition={{
              duration:   3.2 + i * 0.35,
              repeat:     Infinity,
              ease:       'easeInOut',
              delay:      i * 0.5,
            }}
          >
            ✦
          </motion.span>
        );
      })}
    </>
  );
}

// ─── Energy ring ─────────────────────────────────────────────────────────────

function EnergyRing({ color }: { color: string }) {
  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: [0.7, 1.45], opacity: [0.9, 0] }}
      transition={{ duration: TIMING.build / 1000, ease: 'easeOut', repeat: 2, repeatDelay: 0 }}
      style={{
        position:     'absolute',
        inset:        '-10px',
        borderRadius: '50%',
        border:       `2px solid ${color}`,
        boxShadow:    `0 0 16px ${color}`,
        pointerEvents: 'none',
        zIndex:        3,
      }}
    />
  );
}

// ─── Burst particles ──────────────────────────────────────────────────────────

function BurstParticles({ color }: { color: string }) {
  const count = 12;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * 360;
        const dist  = 52 + (i % 3) * 16;
        const dx    = Math.cos((angle * Math.PI) / 180) * dist;
        const dy    = Math.sin((angle * Math.PI) / 180) * dist;
        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: dx, y: dy, scale: 0, opacity: 0 }}
            transition={{ duration: TIMING.burst / 1000 + 0.12, ease: 'easeOut' }}
            style={{
              position:     'absolute',
              width:         6,
              height:        6,
              borderRadius: '50%',
              background:    color,
              boxShadow:    `0 0 8px ${color}`,
              top:          '50%',
              left:         '50%',
              marginTop:    -3,
              marginLeft:   -3,
              pointerEvents: 'none',
              zIndex:        4,
            }}
          />
        );
      })}
    </>
  );
}

// ─── Reward card ─────────────────────────────────────────────────────────────

function RewardCard({ chest }: { chest: ChestEntry }) {
  const vis    = CHEST_VISUAL[chest.type];
  const label  = formatRewardLabel(chest.reward);
  const isCash = chest.reward.kind === 'cash';

  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0, y: 12 }}
      animate={{ scale: [0.5, 1.2, 1], opacity: 1, y: 0 }}
      transition={{ duration: TIMING.reveal / 1000, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position:       'absolute',
        inset:           0,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        background:     'linear-gradient(145deg, rgba(15,13,42,0.98) 0%, rgba(5,5,18,0.98) 100%)',
        border:         `2px solid ${vis.glowStrong}`,
        borderRadius:   THEME.radius.lg,
        boxShadow:      `0 0 28px ${vis.glow}, 0 0 64px ${vis.glow}`,
        gap:             4,
        padding:        '8px 4px',
        zIndex:          2,
      }}
    >
      {chest.isJackpot && (
        <span style={{
          fontFamily:    THEME.font.display,
          fontSize:      9,
          fontWeight:    700,
          letterSpacing: '0.12em',
          color:         'rgba(255,220,0,0.95)',
          lineHeight:    1,
          textShadow:    '0 0 8px rgba(255,200,0,0.8)',
        }}>
          JACKPOT
        </span>
      )}
      <span style={{ fontSize: isCash ? 22 : 18, lineHeight: 1 }}>
        {isCash ? '💰' : '🎰'}
      </span>
      <span style={{
        fontFamily: THEME.font.display,
        fontSize:   isCash ? 14 : 12,
        fontWeight: 900,
        color:      '#fff',
        textAlign:  'center',
        lineHeight: 1.2,
        textShadow: `0 0 12px ${vis.glowStrong}`,
      }}>
        {label}
      </span>
    </motion.div>
  );
}

// ─── ChestNode ────────────────────────────────────────────────────────────────

interface Props {
  chest:      ChestEntry;
  isOpened:   boolean;
  isDisabled: boolean;
  onOpen:     (chestId: number) => void;
  size:       number;
  hintActive: boolean;
}

export function ChestNode({ chest, isOpened, isDisabled, onOpen, size, hintActive }: Props) {
  const [status,     setStatus]     = useState<ChestStatus>(isOpened ? 'opened' : 'idle');
  const [showBurst,  setShowBurst]  = useState(false);
  const [showEnergy, setShowEnergy] = useState(false);
  const vis = CHEST_VISUAL[chest.type];

  useEffect(() => {
    if (isOpened && status === 'idle') setStatus('opened');
  }, [isOpened, status]);

  const handleClick = useCallback(() => {
    if (status !== 'idle' || isDisabled || isOpened) return;

    setStatus('shaking');

    setTimeout(() => {
      setStatus('building');
      setShowEnergy(true);
    }, TIMING.shake);

    setTimeout(() => {
      setStatus('burst');
      setShowEnergy(false);
      setShowBurst(true);
    }, TIMING.shake + TIMING.build);

    setTimeout(() => {
      setShowBurst(false);
      setStatus('revealed');
      onOpen(chest.id);
    }, TIMING.shake + TIMING.build + TIMING.burst);

    setTimeout(() => {
      setStatus('opened');
    }, TIMING.shake + TIMING.build + TIMING.burst + TIMING.reveal);
  }, [status, isDisabled, isOpened, chest.id, onOpen]);

  const isDone = status === 'opened' || status === 'revealed';
  const isGold = chest.type === 'gold';

  const glowIdle   = vis.glow;
  const glowStrong = vis.glowStrong;


  // Per-type interior bloom color (null = no bloom)
  const innerGlow =
    chest.type === 'gold'   ? 'rgba(255,180,0,0.15)' :
    chest.type === 'purple' ? 'rgba(180,0,255,0.14)' :
    null;

  return (
    <motion.div
      onClick={handleClick}
      style={{
        width:      size,
        height:     size,
        position:   'relative',
        cursor:     isDone || isDisabled ? 'default' : 'pointer',
        flexShrink: 0,
      }}
      whileHover={!isDone && !isDisabled ? { scale: 1.07 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Gold halo (behind chest body) */}
      {isGold && !isDone && <GoldHalo size={size} />}

      {/* Gold orbiting sparkles (idle only) */}
      {isGold && status === 'idle' && <GoldSparkles size={size} />}

      {/* Chest body */}
      <motion.div
        style={{
          position:       'absolute',
          inset:           0,
          borderRadius:   THEME.radius.lg,
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          justifyContent: 'center',
          gap:             2,
          background:     isDone
            ? 'rgba(10,8,32,0.4)'
            : 'linear-gradient(145deg, rgba(18,15,48,0.96) 0%, rgba(6,5,20,0.96) 100%)',
          border:         `2px solid ${isDone ? 'rgba(255,255,255,0.07)' : glowIdle}`,
          boxShadow:      isDone
            ? 'none'
            : `0 0 20px ${glowIdle}, inset 0 0 14px rgba(0,0,0,0.6)`,
          opacity:        isDone && status !== 'revealed' ? 0.3 : 1,
          overflow:       'hidden',
          zIndex:          1,
        }}
        animate={
          status === 'shaking' ? {
            rotate: [0, -7, 7, -7, 7, -3, 3, 0],
            transition: { duration: TIMING.shake / 1000 },
          } : status === 'building' ? {
            scale:     [1, 1.05, 1, 1.07, 1],
            boxShadow: [
              `0 0 20px ${glowIdle}`,
              `0 0 52px ${glowStrong}`,
              `0 0 20px ${glowIdle}`,
            ],
            transition: { duration: TIMING.build / 1000 },
          } : status === 'burst' ? {
            scale:   [1.07, 1.3, 0.8],
            opacity: [1, 1, 0],
            transition: { duration: TIMING.burst / 1000, ease: 'easeOut' },
          } : {}
        }
      >
        {status !== 'revealed' && status !== 'opened' && (
          <>
            <img
              src={CHEST_IMAGE[chest.type]}
              alt={chest.type}
              style={{
                width:      size * 0.78,
                height:     size * 0.78,
                objectFit: 'contain',
                display:   'block',
                filter:    `drop-shadow(0 0 8px ${vis.glow})`,
              }}
            />

            {/* Interior bloom for purple and gold */}
            {innerGlow && (
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{
                  position:     'absolute',
                  inset:         0,
                  background:   `radial-gradient(circle at 50% 38%, ${innerGlow}, transparent 68%)`,
                  borderRadius: THEME.radius.lg,
                  pointerEvents: 'none',
                }}
              />
            )}
          </>
        )}
      </motion.div>

      {/* Hint glow: only for unopened chests; outer fades, inner pulses */}
      {!isOpened && !isDone && <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: hintActive ? 1 : 0 }}
        transition={{ duration: 2.0, ease: 'easeInOut' }}
        style={{
          position:     'absolute',
          inset:        -5,
          borderRadius: THEME.radius.lg,
          border:       `2px solid ${glowStrong}`,
          boxShadow:    `0 0 28px ${glowStrong}, 0 0 56px ${glowIdle}, inset 0 0 12px ${glowIdle}`,
          pointerEvents: 'none',
          zIndex:        2,
        }}
      >
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2.6, ease: 'easeInOut', repeat: Infinity }}
          style={{
            position:     'absolute',
            inset:         0,
            borderRadius: THEME.radius.lg,
            background:   `radial-gradient(ellipse at 50% 40%, ${glowStrong} 0%, ${glowIdle} 40%, transparent 72%)`,
          }}
        />
      </motion.div>}

      {/* Chest type label */}
      {!isDone && (
        <div style={{
          position:  'absolute',
          bottom:    -(size * 0.18),
          left:       0,
          right:      0,
          textAlign: 'center',
          fontSize:   Math.max(8, Math.round(size * 0.105)),
          fontFamily: THEME.font.display,
          fontWeight: 700,
          color:      glowStrong,
          letterSpacing: '0.06em',
          whiteSpace: 'nowrap',
          textShadow: `0 0 8px ${glowIdle}`,
          zIndex:      5,
        }}>
          {chest.type.toUpperCase()}
        </div>
      )}

      {/* Energy rings */}
      <AnimatePresence>
        {showEnergy && <EnergyRing key="ring" color={glowStrong} />}
      </AnimatePresence>

      {/* Burst particles */}
      <AnimatePresence>
        {showBurst && <BurstParticles key="burst" color={glowStrong} />}
      </AnimatePresence>

      {/* Reward card */}
      <AnimatePresence>
        {(status === 'revealed' || status === 'opened') && isOpened && (
          <RewardCard key="reward" chest={chest} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
