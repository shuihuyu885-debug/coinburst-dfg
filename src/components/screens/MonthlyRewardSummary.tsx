/**
 * MONTHLY REWARD SUMMARY
 *
 * Celebration screen after all chests are opened.
 * Shows total rewards with confetti burst, laser sweep, and glow pulse.
 * RETURN TO LOBBY always clears monthly flow state.
 */

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { GlowButton } from '../ui/GlowButton';
import { THEME } from '../../config/theme';

// ─── Confetti canvas ──────────────────────────────────────────────────────────

function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const colors = [
      'rgba(0,200,255,0.9)',
      'rgba(180,0,255,0.9)',
      'rgba(255,60,200,0.9)',
      'rgba(255,220,0,0.9)',
      'rgba(0,255,140,0.9)',
    ];

    const pieces = Array.from({ length: 80 }, () => ({
      x:     Math.random() * canvas.width,
      y:     -20 - Math.random() * 100,
      w:     4 + Math.random() * 6,
      h:     8 + Math.random() * 6,
      rot:   Math.random() * 360,
      drot:  (Math.random() - 0.5) * 6,
      dx:    (Math.random() - 0.5) * 2,
      dy:    2.5 + Math.random() * 2.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alive: true,
    }));

    let rafId: number;
    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      let anyAlive = false;
      for (const p of pieces) {
        if (!p.alive) continue;
        anyAlive = true;
        ctx!.save();
        ctx!.translate(p.x, p.y);
        ctx!.rotate((p.rot * Math.PI) / 180);
        ctx!.fillStyle = p.color;
        ctx!.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx!.restore();
        p.x   += p.dx;
        p.y   += p.dy;
        p.rot += p.drot;
        if (p.y > canvas!.height + 20) p.alive = false;
      }
      if (anyAlive) rafId = requestAnimationFrame(draw);
    }
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position:      'absolute',
        inset:          0,
        width:         '100%',
        height:        '100%',
        pointerEvents: 'none',
        zIndex:         5,
      }}
    />
  );
}

// ─── Stat row ─────────────────────────────────────────────────────────────────

function StatRow({
  label, value, color, delay,
}: {
  label: string; value: string; color: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, type: 'spring', stiffness: 260, damping: 22 }}
      style={{
        display:        'flex',
        justifyContent: 'space-between',
        alignItems:     'center',
        width:          '100%',
        padding:        '10px 20px',
        background:     `rgba(${color},0.06)`,
        border:         `1px solid rgba(${color},0.2)`,
        borderRadius:   THEME.radius.md,
      }}
    >
      <span style={{
        fontFamily:    THEME.font.display,
        fontSize:      12,
        fontWeight:    600,
        letterSpacing: '0.1em',
        color:         `rgba(${color},0.8)`,
      }}>
        {label}
      </span>
      <span style={{
        fontFamily: THEME.font.display,
        fontSize:   18,
        fontWeight: 800,
        color:      '#fff',
        textShadow: `0 0 12px rgba(${color},0.7)`,
      }}>
        {value}
      </span>
    </motion.div>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────

interface Props {
  chestsOpened: number;
  totalCash:    number;
  totalSpins:   number;
  onReturn:     () => void;
}

export function MonthlyRewardSummary({
  chestsOpened,
  totalCash,
  totalSpins,
  onReturn,
}: Props) {
  return (
    <div style={{
      width:          '100%',
      height:         '100%',
      position:       'relative',
      background:     '#050510',
      overflow:       'hidden',
      display:        'flex',
      flexDirection:  'column',
      alignItems:     'center',
      justifyContent: 'center',
    }}>
      {/* Background glow */}
      <motion.div
        style={{
          position:   'absolute',
          inset:       0,
          background: 'radial-gradient(ellipse 90% 60% at 50% 50%, rgba(100,0,200,0.20) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Laser sweeps */}
      {[
        { color: 'rgba(0,200,255,0.7)',  angle: -25, top: '20%', delay: 0.5,  dur: 2.5 },
        { color: 'rgba(180,0,255,0.7)',  angle:  20, top: '40%', delay: 1.2,  dur: 3.0 },
        { color: 'rgba(255,220,0,0.5)',  angle: -12, top: '60%', delay: 2.0,  dur: 2.8 },
      ].map((l, i) => (
        <motion.div
          key={i}
          style={{
            position:  'absolute',
            left:      '-10%',
            top:        l.top,
            width:     '120%',
            height:     1.5,
            background:`linear-gradient(90deg, transparent, ${l.color} 30%, ${l.color} 70%, transparent)`,
            transform: `rotate(${l.angle}deg)`,
            filter:    `blur(1px)`,
            opacity:    0,
            pointerEvents: 'none',
          }}
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ duration: l.dur, delay: l.delay, repeat: Infinity, repeatDelay: l.dur, ease: 'easeInOut' }}
        />
      ))}

      {/* Confetti */}
      <ConfettiCanvas />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 24 }}
        animate={{ opacity: 1, scale: 1,    y: 0  }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 280, damping: 26 }}
        style={{
          position:       'relative',
          zIndex:          10,
          width:           '100%',
          maxWidth:         360,
          padding:         '36px 24px 32px',
          margin:          '0 20px',
          background:     'linear-gradient(160deg, rgba(15,13,42,0.97) 0%, rgba(5,5,16,0.97) 100%)',
          border:         '1px solid rgba(180,0,255,0.4)',
          borderRadius:   THEME.radius.xl,
          boxShadow:      '0 0 60px rgba(180,0,255,0.25), 0 0 120px rgba(0,200,255,0.1)',
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          gap:             20,
        }}
      >
        {/* Trophy */}
        <motion.div
          animate={{ rotate: [-4, 4, -4], scale: [1, 1.06, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ fontSize: 52 }}
        >
          🏆
        </motion.div>

        {/* Title */}
        <div style={{ textAlign: 'center' }}>
          <motion.h1
            style={{
              fontFamily:    THEME.font.display,
              fontSize:      22,
              fontWeight:    800,
              color:         '#fff',
              margin:        '0 0 6px',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
            animate={{ textShadow: [
              '0 0 16px rgba(255,220,0,0.7)',
              '0 0 32px rgba(180,0,255,0.8)',
              '0 0 16px rgba(255,220,0,0.7)',
            ]}}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            MONTHLY BONUS<br />COMPLETE
          </motion.h1>
          <p style={{
            fontFamily: THEME.font.body,
            fontSize:   14,
            color:      THEME.text.secondary,
            margin:      0,
          }}>
            {chestsOpened} chest{chestsOpened !== 1 ? 's' : ''} opened
          </p>
        </div>

        {/* Divider */}
        <div style={{
          width:      '85%',
          height:      1,
          background: 'linear-gradient(90deg, transparent, rgba(255,220,0,0.4), rgba(180,0,255,0.4), transparent)',
        }} />

        {/* Stats */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{
            fontFamily:    THEME.font.display,
            fontSize:      11,
            fontWeight:    700,
            letterSpacing: '0.16em',
            color:         THEME.text.muted,
            margin:        '0 0 4px',
            textAlign:     'center',
          }}>
            TOTAL REWARDS
          </p>

          {totalCash > 0 && (
            <StatRow
              label="CASH"
              value={`£${totalCash}`}
              color="0,200,255"
              delay={0.3}
            />
          )}
          {totalSpins > 0 && (
            <StatRow
              label="FREE SPINS"
              value={`${totalSpins}`}
              color="180,0,255"
              delay={0.45}
            />
          )}
          {totalCash === 0 && totalSpins === 0 && (
            <p style={{
              fontFamily: THEME.font.body,
              fontSize:   14,
              color:      THEME.text.muted,
              textAlign:  'center',
              margin:      0,
            }}>
              Better luck next time!
            </p>
          )}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{ width: '100%' }}
        >
          <GlowButton
            variant="gold"
            size="xl"
            fullWidth
            onClick={onReturn}
          >
            RETURN TO LOBBY
          </GlowButton>
        </motion.div>
      </motion.div>
    </div>
  );
}
