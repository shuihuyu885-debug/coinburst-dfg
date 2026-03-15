import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { GlowButton } from '../ui/GlowButton';
import { computeChestCount } from '../../config/monthly';
import { THEME } from '../../config/theme';

// ─── Laser beam (CSS-animated) ────────────────────────────────────────────────

function LaserBeam({
  color, angle, top, delay, duration,
}: {
  color: string; angle: number; top: string; delay: number; duration: number;
}) {
  return (
    <motion.div
      style={{
        position:  'absolute',
        left:      '-20%',
        top,
        width:     '140%',
        height:    2,
        background: `linear-gradient(90deg, transparent 0%, ${color} 40%, ${color} 60%, transparent 100%)`,
        transform: `rotate(${angle}deg)`,
        transformOrigin: '50% 50%',
        opacity:   0,
        filter:    `blur(1px) drop-shadow(0 0 6px ${color})`,
        pointerEvents: 'none',
      }}
      animate={{ opacity: [0, 0.7, 0.7, 0] }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        repeatDelay: duration * 0.6,
        ease: 'easeInOut',
      }}
    />
  );
}

// ─── Fog / haze layer ────────────────────────────────────────────────────────

function FogLayer() {
  return (
    <motion.div
      style={{
        position:   'absolute',
        inset:       0,
        background: 'radial-gradient(ellipse 110% 55% at 50% 105%, rgba(80,0,180,0.28) 0%, transparent 70%)',
        pointerEvents: 'none',
      }}
      animate={{ opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

// ─── Floor grid ──────────────────────────────────────────────────────────────

function FloorGrid() {
  return (
    <div style={{
      position:   'absolute',
      bottom:     0,
      left:       0,
      right:      0,
      height:     '38%',
      pointerEvents: 'none',
      overflow:   'hidden',
    }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', bottom: 0 }}>
        <defs>
          <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(0,220,255,0.12)" strokeWidth="1" />
          </pattern>
          {/* Perspective fade */}
          <linearGradient id="gridFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id="gridMask">
            <rect width="100%" height="100%" fill="url(#gridFade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" mask="url(#gridMask)" />
      </svg>
    </div>
  );
}

// ─── Chest count badge ───────────────────────────────────────────────────────

function ChestBadge({ count }: { count: number }) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.4, type: 'spring', stiffness: 280, damping: 22 }}
      style={{
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        gap:            4,
        padding:        '18px 36px',
        background:     'linear-gradient(135deg, rgba(180,0,255,0.18) 0%, rgba(0,200,255,0.10) 100%)',
        border:         '1px solid rgba(180,0,255,0.5)',
        borderRadius:   THEME.radius.xl,
        boxShadow:      '0 0 32px rgba(180,0,255,0.25), inset 0 0 24px rgba(180,0,255,0.07)',
      }}
    >
      <motion.span
        style={{
          fontSize:   52,
          fontFamily: THEME.font.display,
          fontWeight: 700,
          color:      '#fff',
          lineHeight: 1,
          textShadow: '0 0 20px rgba(180,0,255,0.8), 0 0 40px rgba(0,200,255,0.4)',
        }}
        animate={{ textShadow: [
          '0 0 20px rgba(180,0,255,0.8), 0 0 40px rgba(0,200,255,0.4)',
          '0 0 32px rgba(0,200,255,0.9), 0 0 60px rgba(180,0,255,0.5)',
          '0 0 20px rgba(180,0,255,0.8), 0 0 40px rgba(0,200,255,0.4)',
        ]}}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {count}
      </motion.span>
      <span style={{
        fontSize:   13,
        fontFamily: THEME.font.display,
        fontWeight: 600,
        color:      'rgba(180,0,255,0.9)',
        letterSpacing: '0.12em',
      }}>
        VIP CHESTS READY
      </span>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface Props {
  dailyPlayCountThisMonth: number;
  onPlayEvent: () => void;
}

export function MonthlyEventLobby({ dailyPlayCountThisMonth, onPlayEvent }: Props) {
  const chestCount = computeChestCount(dailyPlayCountThisMonth);
  const canvasRef  = useRef<HTMLCanvasElement>(null);

  // Subtle animated particle dots on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles = Array.from({ length: 35 }, () => ({
      x:   Math.random() * canvas.width,
      y:   Math.random() * canvas.height,
      r:   Math.random() * 1.5 + 0.5,
      dx:  (Math.random() - 0.5) * 0.3,
      dy:  -(Math.random() * 0.4 + 0.2),
      a:   Math.random(),
      hue: Math.random() > 0.5 ? 270 : 190,
    }));

    let rafId: number;
    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      for (const p of particles) {
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(${p.hue},100%,70%,${p.a * 0.6})`;
        ctx!.fill();
        p.x += p.dx;
        p.y += p.dy;
        p.a  = Math.max(0, p.a - 0.003);
        if (p.a <= 0 || p.y < 0) {
          p.x = Math.random() * canvas!.width;
          p.y = canvas!.height + 5;
          p.a = Math.random() * 0.6 + 0.2;
          p.dy = -(Math.random() * 0.4 + 0.2);
        }
      }
      rafId = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div style={{
      width:      '100%',
      height:     '100%',
      position:   'relative',
      background: '#050510',
      overflow:   'hidden',
      display:    'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      {/* Background layers */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 50% at 50% 20%, rgba(80,0,180,0.18) 0%, transparent 70%)' }} />
      <FloorGrid />
      <FogLayer />

      {/* Laser beams */}
      <LaserBeam color="rgba(0,200,255,0.9)"   angle={-22} top="25%" delay={0}   duration={3.5} />
      <LaserBeam color="rgba(220,0,255,0.9)"   angle={18}  top="30%" delay={1.8} duration={4.0} />
      <LaserBeam color="rgba(255,60,200,0.75)" angle={-8}  top="45%" delay={3.2} duration={3.2} />
      <LaserBeam color="rgba(0,200,255,0.6)"   angle={25}  top="60%" delay={0.9} duration={4.5} />

      {/* Particle canvas */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      />

      {/* Content */}
      <div style={{
        position:      'relative',
        zIndex:        10,
        display:       'flex',
        flexDirection: 'column',
        alignItems:    'center',
        justifyContent:'center',
        flex:           1,
        gap:            28,
        padding:       '48px 32px 32px',
        width:          '100%',
      }}>

        {/* Event badge */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          style={{
            fontSize:      11,
            fontFamily:    THEME.font.display,
            fontWeight:    700,
            letterSpacing: '0.22em',
            color:         'rgba(255,180,0,0.9)',
            textShadow:    '0 0 12px rgba(255,180,0,0.5)',
            background:    'rgba(255,180,0,0.08)',
            border:        '1px solid rgba(255,180,0,0.3)',
            borderRadius:  THEME.radius.pill,
            padding:       '5px 16px',
          }}
        >
          MONTHLY EVENT
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          style={{ textAlign: 'center' }}
        >
          <motion.h1
            style={{
              fontFamily:    THEME.font.display,
              fontSize:      34,
              fontWeight:    800,
              color:         '#fff',
              margin:        0,
              lineHeight:    1.1,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
            animate={{ textShadow: [
              '0 0 20px rgba(0,200,255,0.7), 0 0 40px rgba(180,0,255,0.4)',
              '0 0 30px rgba(180,0,255,0.8), 0 0 60px rgba(0,200,255,0.5)',
              '0 0 20px rgba(0,200,255,0.7), 0 0 40px rgba(180,0,255,0.4)',
            ]}}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            MONTHLY<br />BONUS NIGHT
          </motion.h1>
        </motion.div>

        {/* Play count */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          style={{
            fontFamily: THEME.font.body,
            fontSize:   15,
            color:      THEME.text.secondary,
            margin:     0,
            textAlign:  'center',
          }}
        >
          You played{' '}
          <span style={{ color: '#fff', fontWeight: 600 }}>
            {dailyPlayCountThisMonth} days
          </span>{' '}
          this month
        </motion.p>

        {/* Chest count badge */}
        <ChestBadge count={chestCount} />

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, type: 'spring', stiffness: 260, damping: 22 }}
          style={{ width: '100%', maxWidth: 320 }}
        >
          <GlowButton
            variant="purple"
            size="xl"
            fullWidth
            onClick={onPlayEvent}
            style={{
              boxShadow: '0 0 32px rgba(180,0,255,0.5), 0 0 64px rgba(180,0,255,0.2)',
            }}
          >
            PLAY EVENT
          </GlowButton>
        </motion.div>

        {/* Sub-label */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          style={{
            fontFamily: THEME.font.body,
            fontSize:   12,
            color:      THEME.text.muted,
            margin:     0,
            textAlign:  'center',
          }}
        >
          Play today's Daily Free Game to unlock your VIP reward room
        </motion.p>
      </div>
    </div>
  );
}
