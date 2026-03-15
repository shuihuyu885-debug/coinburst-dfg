import React from 'react';
import { motion } from 'framer-motion';
import { THEME } from '../../config/theme';

interface GlowButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'cyan' | 'magenta' | 'gold' | 'purple' | 'ghost' | 'green';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  fullWidth?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

const VARIANT_STYLES: Record<string, { bg: string; border: string; glow: string; text: string }> = {
  cyan:    { bg: 'linear-gradient(135deg, #003040 0%, #005060 100%)', border: THEME.neon.cyan,    glow: THEME.glow.cyan,    text: THEME.neon.cyan    },
  magenta: { bg: 'linear-gradient(135deg, #3a0030 0%, #5a0050 100%)', border: THEME.neon.magenta, glow: THEME.glow.magenta, text: THEME.neon.magenta },
  gold:    { bg: 'linear-gradient(135deg, #3a2800 0%, #5a3c00 100%)', border: THEME.neon.gold,    glow: THEME.glow.gold,    text: THEME.neon.gold    },
  purple:  { bg: 'linear-gradient(135deg, #1a0035 0%, #2a0055 100%)', border: THEME.neon.purple,  glow: THEME.glow.purple,  text: THEME.neon.purple  },
  green:   { bg: 'linear-gradient(135deg, #003020 0%, #005030 100%)', border: THEME.neon.green,   glow: THEME.glow.green,   text: THEME.neon.green   },
  ghost:   { bg: 'transparent',                                        border: THEME.border.dim,   glow: 'none',             text: THEME.text.secondary },
};

const SIZE_STYLES: Record<string, { padding: string; fontSize: string; borderRadius: number; height: string }> = {
  sm:  { padding: '0 14px', fontSize: '11px', borderRadius: THEME.radius.pill, height: '32px' },
  md:  { padding: '0 20px', fontSize: '13px', borderRadius: THEME.radius.pill, height: '40px' },
  lg:  { padding: '0 28px', fontSize: '15px', borderRadius: THEME.radius.pill, height: '48px' },
  xl:  { padding: '0 36px', fontSize: '17px', borderRadius: THEME.radius.pill, height: '58px' },
};

export function GlowButton({
  children,
  onClick,
  variant = 'cyan',
  size = 'md',
  disabled = false,
  fullWidth = false,
  style,
}: GlowButtonProps) {
  const v = VARIANT_STYLES[variant];
  const s = SIZE_STYLES[size];

  return (
    <motion.button
      onClick={disabled ? undefined : onClick}
      whileTap={disabled ? {} : { scale: 0.95 }}
      whileHover={disabled ? {} : { scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      style={{
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        width:           fullWidth ? '100%' : 'auto',
        height:          s.height,
        padding:         s.padding,
        background:      disabled ? '#1a1a2e' : v.bg,
        border:          `1.5px solid ${disabled ? THEME.border.dim : v.border}`,
        borderRadius:    s.borderRadius,
        boxShadow:       disabled ? 'none' : v.glow,
        color:           disabled ? THEME.text.muted : v.text,
        fontFamily:      THEME.font.display,
        fontSize:        s.fontSize,
        fontWeight:      700,
        letterSpacing:   '0.08em',
        cursor:          disabled ? 'not-allowed' : 'pointer',
        userSelect:      'none',
        WebkitUserSelect:'none',
        outline:         'none',
        opacity:         disabled ? 0.45 : 1,
        transition:      'box-shadow 0.2s ease, border-color 0.2s ease',
        ...style,
      }}
    >
      {children}
    </motion.button>
  );
}
