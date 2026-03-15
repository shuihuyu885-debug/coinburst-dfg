import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { THEME } from '../../config/theme';

interface ModalProps {
  open: boolean;
  children: React.ReactNode;
  onClose?: () => void;
  maxWidth?: number;
  padding?: number;
}

export function Modal({ open, children, onClose, maxWidth = 360, padding = 24 }: ModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          style={{
            position:       'fixed',
            inset:          0,
            zIndex:         100,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            background:     THEME.bg.overlay,
            backdropFilter: 'blur(4px)',
            padding:        '20px',
          }}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1,    opacity: 1, y: 0  }}
            exit={{    scale: 0.85, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={e => e.stopPropagation()}
            style={{
              width:        '100%',
              maxWidth:     maxWidth,
              background:   `linear-gradient(160deg, #0d0b25 0%, #080618 100%)`,
              border:       `1.5px solid rgba(0, 245, 255, 0.2)`,
              borderRadius: THEME.radius.xl,
              boxShadow:    `0 0 40px rgba(0,0,0,0.8), 0 0 1px rgba(0,245,255,0.15) inset`,
              padding:      padding,
              overflow:     'hidden',
              position:     'relative',
            }}
          >
            {/* Subtle top glow line */}
            <div style={{
              position:   'absolute',
              top:        0,
              left:       '10%',
              width:      '80%',
              height:     '1px',
              background: 'linear-gradient(90deg, transparent, rgba(0,245,255,0.4), transparent)',
            }} />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
