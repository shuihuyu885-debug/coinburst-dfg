import React from 'react';
import { motion } from 'framer-motion';
import type { SlotState, SymbolOutcome, PayableSymbol } from '../../types/game';
import { SYMBOL_DEFS, PAYABLE_SYMBOLS } from '../../config/game';
import { THEME } from '../../config/theme';

interface SymbolNodeProps {
  state:      SlotState | 'winning';  // 'winning' injected by GameBoard for win-path slots
  symbolType: SymbolOutcome | null;   // null = active but not yet spun
  size:       number;
  onClick?:   (sym: PayableSymbol, e: React.MouseEvent) => void;
}

// ─── Symbol SVG icons ─────────────────────────────────────────────────────────

function SymbolSVG({ svgCase, color, size }: { svgCase: number; color: string; size: number }) {
  const s = size * 0.52;

  switch (svgCase) {
    case 1: // Diamond
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M12 2L22 9 12 22 2 9Z" />
        </svg>
      );
    case 2: // Star
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
        </svg>
      );
    case 3: // Crown
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M2 19h20v2H2zM3 15l4-8 5 5 5-9 4 12H3z" />
        </svg>
      );
    case 4: // Lightning
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M13 2L4.5 13.5H11L10 22l9.5-11.5H13L13 2z" />
        </svg>
      );
    case 5: // Moon
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36A5.5 5.5 0 0 1 12 3z" />
        </svg>
      );
    case 6: // Clover
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <circle cx="12" cy="7"  r="4" />
          <circle cx="7"  cy="14" r="4" />
          <circle cx="17" cy="14" r="4" />
          <rect   x="10"  y="14" width="4" height="6" rx="1" />
        </svg>
      );
    case 7: // Seven
      return (
        <svg width={s} height={s} viewBox="0 0 24 24">
          <text x="3" y="20" fontFamily="Arial Black, sans-serif" fontSize="22" fontWeight="900" fill={color}>7</text>
        </svg>
      );
    default:
      return null;
  }
}

// ─── State-based visual styles ────────────────────────────────────────────────

function getNodeStyle(
  state:     SlotState | 'winning',
  hasSymbol: boolean,
  color:     string,
) {
  switch (state) {
    case 'frozen':
      return {
        bg:        'radial-gradient(circle at 35% 35%, #0e1e30, #06111f)',
        border:    'none',
        shadow:    'none',
        opacity:   0.38,
        showShine: false,
      };
    case 'active':
      if (!hasSymbol) {
        return {
          bg:        'radial-gradient(circle at 35% 35%, #1a1840, #08061a)',
          border:    'none',
          shadow:    'none',
          opacity:   1,
          showShine: true,
        };
      }
      return {
        bg:        `radial-gradient(circle at 35% 35%, ${color}22, #0a0820)`,
        border:    'none',
        shadow:    `0 0 8px ${color}33`,
        opacity:   1,
        showShine: true,
      };
    case 'locked':
      return {
        bg:        `radial-gradient(circle at 35% 35%, ${color}44, #0a0820)`,
        border:    `2px solid ${color}`,
        shadow:    `0 0 10px ${color}, 0 0 20px ${color}55`,
        opacity:   1,
        showShine: true,
      };
    case 'winning':
      return {
        bg:        `radial-gradient(circle at 35% 35%, ${THEME.neon.gold}44, #1a0f00)`,
        border:    `2px solid ${THEME.neon.gold}`,
        shadow:    THEME.glow.win,
        opacity:   1,
        showShine: true,
      };
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function SymbolNode({ state, symbolType, size, onClick }: SymbolNodeProps) {
  const symDef   = symbolType && symbolType !== 'empty' ? SYMBOL_DEFS[symbolType] : null;
  const color    = symDef?.color ?? THEME.neon.cyan;
  const svgCase  = symDef?.svgCase ?? 0;
  const hasSymbol = symbolType !== null && symbolType !== 'empty';
  const style    = getNodeStyle(state, hasSymbol, color);


  // Only animate scale — keep boxShadow in style only (avoids JS-driven paint per frame)
  const isAnimated = state === 'locked' || state === 'winning';

  return (
    <motion.div
      animate={{ scale: isAnimated ? [1, 1.06, 1] : 1 }}
      transition={
        isAnimated
          ? { duration: 0.55, repeat: state === 'winning' ? Infinity : 0, repeatDelay: 1.8, ease: 'easeInOut' }
          : { duration: 0.25 }
      }
      onClick={onClick && hasSymbol ? (e) => onClick(symbolType as PayableSymbol, e) : undefined}
      style={{
        width:          size,
        height:         size,
        borderRadius:   '50%',
        background:     style.bg,
        border:         style.border,
        boxShadow:      style.shadow,
        opacity:        style.opacity,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        position:       'relative',
        overflow:       'hidden',
        flexShrink:     0,
        cursor:         (onClick && hasSymbol) ? 'pointer' : 'default',
        pointerEvents:  (onClick && hasSymbol) ? 'auto' : 'none',
      }}
    >
      {/* Inner shine — not shown on frozen slots */}
      {style.showShine && (
        <div style={{
          position:      'absolute',
          top:           '8%',
          left:          '12%',
          width:         '30%',
          height:        '25%',
          borderRadius:  '50%',
          background:    'rgba(255,255,255,0.12)',
          filter:        'blur(3px)',
          pointerEvents: 'none',
        }} />
      )}

      {/* Ice tint overlay for frozen slots */}
      {state === 'frozen' && (
        <div style={{
          position:      'absolute',
          inset:         0,
          borderRadius:  '50%',
          background:    'radial-gradient(circle, rgba(100,180,255,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
      )}

      {/* Symbol reveal — drops in from above with a spring settle.
          No exit animation: SpinCycler (zIndex 20) fully covers this slot during
          spin so the old symbol never needs to animate away. Removing the exit
          prevents the old-symbol exit spring from being visible through a
          partially-transparent or fading SpinCycler, which was the overlap bug. */}
      {hasSymbol && state !== 'frozen' && (
        <motion.div
          initial={false}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <SymbolSVG svgCase={svgCase} color={state === 'winning' ? THEME.neon.gold : color} size={size} />
        </motion.div>
      )}

      {/* Winning pulse ring */}
      {state === 'winning' && (
        <motion.div
          animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          style={{
            position:      'absolute',
            inset:         -2,
            borderRadius:  '50%',
            border:        `2px solid ${THEME.neon.gold}`,
            pointerEvents: 'none',
          }}
        />
      )}
    </motion.div>
  );
}
