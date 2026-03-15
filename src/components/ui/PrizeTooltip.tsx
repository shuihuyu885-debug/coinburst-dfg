import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PayableSymbol } from '../../types/game';
import { SYMBOL_DEFS } from '../../config/game';
import { THEME } from '../../config/theme';

interface PrizeTooltipProps {
  sym:       PayableSymbol | null;
  anchorX:   number;
  anchorY:   number;
  onDismiss: () => void;
}

export function PrizeTooltip({ sym, anchorX, anchorY, onDismiss }: PrizeTooltipProps) {
  useEffect(() => {
    if (!sym) return;
    const t = setTimeout(onDismiss, 1800);
    return () => clearTimeout(t);
  }, [sym, onDismiss]);

  const def = sym ? SYMBOL_DEFS[sym] : null;

  return (
    <AnimatePresence>
      {sym && def && (
        <motion.div
          key={sym + anchorX + anchorY}
          initial={{ opacity: 0, scale: 0.7, y: 6 }}
          animate={{ opacity: 1, scale: 1,   y: 0 }}
          exit={{   opacity: 0, scale: 0.7,  y: 6 }}
          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          onClick={onDismiss}
          style={{
            position:      'fixed',
            left:           Math.min(anchorX, window.innerWidth - 100),
            top:            Math.max(anchorY - 44, 4),
            zIndex:         9999,
            padding:        '6px 14px',
            borderRadius:   THEME.radius.pill,
            background:     `linear-gradient(135deg, ${def.color}33, ${def.color}18)`,
            border:         `1.5px solid ${def.color}88`,
            boxShadow:      `0 0 12px ${def.color}44, 0 4px 12px rgba(0,0,0,0.4)`,
            backdropFilter: 'blur(8px)',
            cursor:         'pointer',
            pointerEvents:  'auto',
            whiteSpace:     'nowrap',
          }}
        >
          <span style={{
            fontFamily:    THEME.font.display,
            fontSize:      14,
            fontWeight:    900,
            color:         def.color,
            textShadow:    `0 0 8px ${def.color}`,
            letterSpacing: '0.06em',
          }}>
            {def.prizeTooltip}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
