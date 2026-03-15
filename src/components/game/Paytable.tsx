import React from 'react';
import { motion } from 'framer-motion';
import type { PayableSymbol } from '../../types/game';
import { SYMBOL_DEFS, PAYABLE_SYMBOLS } from '../../config/game';
import { THEME } from '../../config/theme';

interface PaytableProps {
  selectedSymbol: PayableSymbol | null;
  onSymbolClick:  (sym: PayableSymbol, e: React.MouseEvent) => void;
}

// Inline SVG for each symbol (same paths as SymbolNode)
function SymbolIcon({ svgCase, color, size = 28 }: { svgCase: number; color: string; size?: number }) {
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

export function Paytable({ selectedSymbol, onSymbolClick }: PaytableProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {PAYABLE_SYMBOLS.map(sym => {
        const def        = SYMBOL_DEFS[sym];
        const isSelected = sym === selectedSymbol;
        return (
          <motion.div
            key={sym}
            onClick={e => onSymbolClick(sym, e)}
            whileTap={{ scale: 0.97 }}
            style={{
              display:        'flex',
              alignItems:     'center',
              gap:            10,
              padding:        '7px 10px',
              borderRadius:   THEME.radius.pill,
              background:     isSelected
                ? `${def.color}18`
                : 'rgba(255,255,255,0.03)',
              border:         `1.5px solid ${isSelected ? def.color + '88' : 'rgba(255,255,255,0.08)'}`,
              cursor:         'pointer',
              transition:     'all 0.2s ease',
              boxShadow:      isSelected ? `0 0 8px ${def.color}33` : 'none',
            }}
          >
            {/* Symbol icon circle */}
            <div style={{
              width:          32,
              height:         32,
              borderRadius:   '50%',
              background:     `${def.color}18`,
              border:         `1.5px solid ${def.color}55`,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              flexShrink:     0,
              boxShadow:      isSelected ? `0 0 6px ${def.color}44` : 'none',
            }}>
              <SymbolIcon svgCase={def.svgCase} color={def.color} size={28} />
            </div>

            {/* Symbol name */}
            <span style={{
              flex:          1,
              fontFamily:    THEME.font.display,
              fontSize:      11,
              fontWeight:    700,
              color:         isSelected ? def.color : THEME.text.secondary,
              letterSpacing: '0.04em',
            }}>
              {def.name}
            </span>

            {/* Prize label */}
            <span style={{
              fontFamily:    THEME.font.display,
              fontSize:      13,
              fontWeight:    900,
              color:         isSelected ? def.color : THEME.text.secondary,
              textShadow:    isSelected ? `0 0 8px ${def.color}` : 'none',
              letterSpacing: '0.04em',
            }}>
              {def.prizeLabel}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
