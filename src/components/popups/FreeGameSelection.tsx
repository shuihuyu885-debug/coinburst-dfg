import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Modal } from '../ui/Modal';
import { GlowButton } from '../ui/GlowButton';
import { NeonText } from '../ui/NeonText';
import { FREE_GAME_OPTIONS } from '../../config/game';
import { COPY } from '../../config/copy';
import { THEME } from '../../config/theme';

interface FreeGameSelectionProps {
  open:     boolean;
  onSelect: (gameId: string) => void;
  onSkip:   () => void;
}

export function FreeGameSelection({ open, onSelect, onSkip }: FreeGameSelectionProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleConfirm = () => {
    if (selected) onSelect(selected);
  };

  return (
    <Modal open={open} maxWidth={360} padding={24}>
      <NeonText
        color={THEME.neon.gold}
        size={18}
        font="display"
        align="center"
        style={{ display: 'block', marginBottom: 4 }}
      >
        {COPY.freeGameSelect.title}
      </NeonText>

      <p style={{
        fontFamily: THEME.font.body,
        fontSize:   12,
        color:      THEME.text.secondary,
        margin:     '0 0 18px',
        textAlign:  'center',
        lineHeight: 1.5,
      }}>
        {COPY.freeGameSelect.subtitle}
      </p>

      {/* Game cards grid */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: '1fr 1fr',
        gap:                 10,
        marginBottom:        20,
      }}>
        {FREE_GAME_OPTIONS.map((game) => {
          const isSelected = selected === game.id;
          return (
            <motion.div
              key={game.id}
              whileTap={{ scale: 0.96 }}
              onClick={() => setSelected(game.id)}
              style={{
                padding:      12,
                borderRadius: THEME.radius.lg,
                background:   isSelected
                  ? `linear-gradient(135deg, ${game.color}22, ${game.color}0a)`
                  : 'linear-gradient(135deg, #0d0b25, #080618)',
                border:       `${isSelected ? 2 : 1}px solid ${isSelected ? game.color : THEME.border.dim}`,
                boxShadow:    isSelected ? `0 0 16px ${game.color}44` : 'none',
                cursor:       'pointer',
                transition:   'all 0.25s ease',
                position:     'relative',
                overflow:     'hidden',
              }}
            >
              {/* Tag */}
              <div style={{
                position:     'absolute',
                top:          6,
                right:        6,
                padding:      '1px 6px',
                borderRadius: 3,
                background:   `${game.color}33`,
                border:       `1px solid ${game.color}55`,
                fontFamily:   THEME.font.display,
                fontSize:     7,
                fontWeight:   700,
                color:        game.color,
                letterSpacing:'0.06em',
              }}>
                {game.tag}
              </div>

              {/* Game name */}
              <div style={{
                fontFamily:    THEME.font.display,
                fontSize:      13,
                fontWeight:    700,
                color:         isSelected ? game.color : THEME.text.primary,
                marginBottom:  4,
                textShadow:    isSelected ? `0 0 8px ${game.color}` : 'none',
                paddingRight:  24,
              }}>
                {game.name}
              </div>

              {/* Description */}
              <div style={{
                fontFamily: THEME.font.body,
                fontSize:   10,
                color:      THEME.text.muted,
                lineHeight: 1.4,
              }}>
                {game.description}
              </div>

              {/* Selected check */}
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    position:       'absolute',
                    bottom:         8,
                    right:          8,
                    width:          18,
                    height:         18,
                    borderRadius:   '50%',
                    background:     game.color,
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ fontSize: 10, color: '#000', fontWeight: 900 }}>✓</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <GlowButton
          variant="gold"
          size="lg"
          fullWidth
          disabled={!selected}
          onClick={handleConfirm}
        >
          {COPY.freeGameSelect.ctaConfirm}
        </GlowButton>
        <GlowButton variant="ghost" size="sm" fullWidth onClick={onSkip}>
          {COPY.freeGameSelect.ctaSkip}
        </GlowButton>
      </div>
    </Modal>
  );
}
