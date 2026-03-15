import React from 'react';
import { THEME } from '../../config/theme';

interface GlowCardProps {
  children: React.ReactNode;
  accent?: 'cyan' | 'magenta' | 'gold' | 'purple' | 'green' | 'none';
  padding?: number | string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

const ACCENT_BORDER: Record<string, string> = {
  cyan:    `1.5px solid rgba(0, 245, 255, 0.35)`,
  magenta: `1.5px solid rgba(255, 0, 204, 0.35)`,
  gold:    `1.5px solid rgba(255, 215, 0, 0.4)`,
  purple:  `1.5px solid rgba(153, 0, 255, 0.35)`,
  green:   `1.5px solid rgba(0, 255, 136, 0.35)`,
  none:    `1px solid ${THEME.border.subtle}`,
};

const ACCENT_GLOW: Record<string, string> = {
  cyan:    '0 2px 20px rgba(0,245,255,0.08)',
  magenta: '0 2px 20px rgba(255,0,204,0.08)',
  gold:    '0 2px 20px rgba(255,215,0,0.1)',
  purple:  '0 2px 20px rgba(153,0,255,0.08)',
  green:   '0 2px 20px rgba(0,255,136,0.08)',
  none:    '0 2px 12px rgba(0,0,0,0.3)',
};

export function GlowCard({
  children,
  accent = 'none',
  padding = THEME.spacing.md,
  style,
  onClick,
}: GlowCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background:   `linear-gradient(145deg, ${THEME.bg.surface} 0%, ${THEME.bg.mid} 100%)`,
        border:       ACCENT_BORDER[accent],
        borderRadius: THEME.radius.lg,
        boxShadow:    ACCENT_GLOW[accent],
        backdropFilter: 'blur(8px)',
        padding:      typeof padding === 'number' ? `${padding}px` : padding,
        cursor:       onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
