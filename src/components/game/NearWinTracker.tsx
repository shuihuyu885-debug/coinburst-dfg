import React from 'react';
import { motion } from 'framer-motion';
import type { SlotState, SymbolOutcome, PayableSymbol } from '../../types/game';
import { SYMBOL_DEFS, PAYABLE_SYMBOLS } from '../../config/game';
import { computeNearWinProgress } from '../../hooks/useGameEngine';
import { THEME } from '../../config/theme';

interface NearWinTrackerProps {
  slotStates:     Record<number, SlotState>;
  slotSymbols:    Record<number, SymbolOutcome | null>;
  selectedSymbol: PayableSymbol | null;
  onSymbolClick:  (sym: PayableSymbol, e: React.MouseEvent) => void;
}

function SymbolIcon({ svgCase, color, size = 22 }: { svgCase: number; color: string; size?: number }) {
  const s = size * 0.6;
  switch (svgCase) {
    case 1: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 2L22 9 12 22 2 9Z" /></svg>;
    case 2: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>;
    case 3: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M2 19h20v2H2zM3 15l4-8 5 5 5-9 4 12H3z" /></svg>;
    case 4: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M13 2L4.5 13.5H11L10 22l9.5-11.5H13L13 2z" /></svg>;
    case 5: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36A5.5 5.5 0 0 1 12 3z" /></svg>;
    case 6: return <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><circle cx="12" cy="7" r="4" /><circle cx="7" cy="14" r="4" /><circle cx="17" cy="14" r="4" /><rect x="10" y="14" width="4" height="6" rx="1" /></svg>;
    case 7: return <svg width={s} height={s} viewBox="0 0 24 24"><text x="3" y="20" fontFamily="Arial Black, sans-serif" fontSize="22" fontWeight="900" fill={color}>7</text></svg>;
    default: return null;
  }
}

export function NearWinTracker({
  slotStates, slotSymbols, selectedSymbol, onSymbolClick,
}: NearWinTrackerProps) {
  const sym    = selectedSymbol;
  const def    = sym ? SYMBOL_DEFS[sym] : null;
  const cols   = sym ? computeNearWinProgress(slotStates, slotSymbols, sym) : new Set<number>();
  const color  = def?.color ?? THEME.text.muted;

  return (
    <div style={{
      display:        'flex',
      alignItems:     'center',
      gap:            10,
      width:          '100%',
      height:         '100%',
      padding:        '0 10px',
      background:     'rgba(10,8,28,0.85)',
      border:         `1px solid ${THEME.border.dim}`,
      borderRadius:   10,
    }}>
      {/* Symbol icon — clickable */}
      <motion.div
        onClick={sym ? (e) => onSymbolClick(sym, e) : undefined}
        whileTap={sym ? { scale: 0.88 } : {}}
        style={{
          width:          46,
          height:         46,
          borderRadius:   '50%',
          background:     def ? `${def.color}20` : 'rgba(255,255,255,0.05)',
          border:         `2px solid ${def ? def.color + '66' : 'rgba(255,255,255,0.1)'}`,
          boxShadow:      def ? `0 0 10px ${def.color}44` : 'none',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          flexShrink:     0,
          cursor:         sym ? 'pointer' : 'default',
          pointerEvents:  'auto',
        }}
      >
        {def && <SymbolIcon svgCase={def.svgCase} color={def.color} size={46} />}
      </motion.div>

      {/* 7 column markers — fill left-to-right by count, not board position */}
      <div style={{ display: 'flex', gap: 5, flex: 1 }}>
        {[0, 1, 2, 3, 4, 5, 6].map(colIdx => {
          const isLit = colIdx < cols.size;
          return (
            <motion.div
              key={colIdx}
              animate={isLit ? { opacity: [0.65, 1, 0.65] } : { opacity: 1 }}
              transition={isLit ? { duration: 1.4, repeat: Infinity } : {}}
              style={{
                flex:         1,
                height:       12,
                borderRadius: 6,
                background:   isLit ? color : 'rgba(255,255,255,0.10)',
                boxShadow:    isLit ? `0 0 8px ${color}` : 'none',
                transition:   'background 0.3s, box-shadow 0.3s',
              }}
            />
          );
        })}
      </div>

      {/* Prize label */}
      <span style={{
        fontFamily:    THEME.font.display,
        fontSize:      15,
        fontWeight:    900,
        color:         def ? def.color : THEME.text.muted,
        textShadow:    def ? `0 0 8px ${def.color}` : 'none',
        letterSpacing: '0.04em',
        flexShrink:    0,
        minWidth:      48,
        textAlign:     'right',
      }}>
        {def?.prizeLabel ?? '—'}
      </span>
    </div>
  );
}
