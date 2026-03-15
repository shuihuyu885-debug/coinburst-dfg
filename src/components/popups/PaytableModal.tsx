import React from 'react';
import { Modal } from '../ui/Modal';
import { GlowButton } from '../ui/GlowButton';
import { NeonText } from '../ui/NeonText';
import { Paytable } from '../game/Paytable';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';
import type { PayableSymbol } from '../../types/game';

interface PaytableModalProps {
  open:            boolean;
  onClose:         () => void;
  selectedSymbol?: PayableSymbol | null;
  onSymbolClick?:  (sym: PayableSymbol, e: React.MouseEvent) => void;
}

export function PaytableModal({ open, onClose, selectedSymbol, onSymbolClick }: PaytableModalProps) {
  return (
    <Modal open={open} maxWidth={360} padding={24}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <NeonText color={THEME.neon.cyan} size={16} font="display">
          {COPY.paytable.title}
        </NeonText>
        <button
          onClick={onClose}
          style={{
            width:      28,
            height:     28,
            borderRadius:'50%',
            background: 'rgba(255,255,255,0.06)',
            border:     `1px solid ${THEME.border.dim}`,
            color:      THEME.text.muted,
            fontSize:   14,
            cursor:     'pointer',
            display:    'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ×
        </button>
      </div>

      {/* Symbol Prizes */}
      <div style={{ marginBottom: 16 }}>
        <div style={{
          fontFamily:    THEME.font.body,
          fontSize:      10,
          color:         THEME.text.muted,
          letterSpacing: '0.08em',
          marginBottom:  8,
          textTransform: 'uppercase',
        }}>
          Symbol Prizes
        </div>
        <Paytable
          selectedSymbol={selectedSymbol ?? null}
          onSymbolClick={onSymbolClick ?? (() => {})}
        />
      </div>

      {/* Rules */}
      <div style={{
        background:   'rgba(255,255,255,0.03)',
        border:       `1px solid ${THEME.border.subtle}`,
        borderRadius: THEME.radius.md,
        padding:      12,
        marginBottom: 16,
      }}>
        <div style={{
          fontFamily:    THEME.font.body,
          fontSize:      10,
          color:         THEME.text.muted,
          letterSpacing: '0.08em',
          marginBottom:  8,
          textTransform: 'uppercase',
        }}>
          How to Play
        </div>
        {COPY.paytable.rules.map((rule, i) => (
          <div key={i} style={{
            display:    'flex',
            gap:        8,
            marginBottom: 6,
          }}>
            <span style={{
              color:      THEME.neon.cyan,
              fontFamily: THEME.font.display,
              fontSize:   10,
              fontWeight: 700,
              flexShrink: 0,
              marginTop:  1,
            }}>
              {i + 1}.
            </span>
            <p style={{
              fontFamily: THEME.font.body,
              fontSize:   11,
              color:      THEME.text.secondary,
              margin:     0,
              lineHeight: 1.5,
            }}>
              {rule}
            </p>
          </div>
        ))}
      </div>

      <GlowButton variant="cyan" size="md" fullWidth onClick={onClose}>
        {COPY.paytable.ctaClose}
      </GlowButton>
    </Modal>
  );
}
