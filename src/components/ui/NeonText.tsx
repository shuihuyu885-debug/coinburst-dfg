import React from 'react';
import { THEME } from '../../config/theme';

interface NeonTextProps {
  children: React.ReactNode;
  color?: string;
  size?: number | string;
  weight?: number;
  font?: 'display' | 'body';
  glow?: boolean;
  align?: 'left' | 'center' | 'right';
  style?: React.CSSProperties;
  as?: React.ElementType;
}

export function NeonText({
  children,
  color = THEME.neon.cyan,
  size = 16,
  weight = 700,
  font = 'display',
  glow = true,
  align = 'left',
  style,
  as: Tag = 'span',
}: NeonTextProps) {
  const glowColor = glow
    ? `0 0 6px ${color}, 0 0 14px ${color}55`
    : 'none';

  return (
    <Tag
      style={{
        fontFamily:   THEME.font[font],
        fontSize:     typeof size === 'number' ? `${size}px` : size,
        fontWeight:   weight,
        color:        color,
        textShadow:   glowColor,
        textAlign:    align,
        letterSpacing: font === 'display' ? '0.05em' : '0',
        lineHeight:   1.2,
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}
