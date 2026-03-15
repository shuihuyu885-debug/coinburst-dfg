/**
 * THEME CONFIG — Night Club / Neo Light / Dark Luxury Neon
 *
 * Edit these values to globally adjust the visual style.
 * All components reference this object instead of hardcoding colors.
 */

export const THEME = {
  // ─── Background palette ────────────────────────────────────────────────
  bg: {
    deep:    '#050510',    // page background
    mid:     '#0a0820',    // card/panel base
    surface: '#0f0d2a',    // elevated surface
    overlay: 'rgba(5,5,16,0.88)', // popup backdrop
  },

  // ─── Neon accent colors ────────────────────────────────────────────────
  neon: {
    cyan:    '#00f5ff',
    magenta: '#ff00cc',
    purple:  '#9900ff',
    gold:    '#ffd700',
    green:   '#00ff88',
    blue:    '#0099ff',
    pink:    '#ff66aa',
    orange:  '#ff9900',
  },

  // ─── Text ──────────────────────────────────────────────────────────────
  text: {
    primary:   '#ffffff',
    secondary: '#b0a8d0',
    muted:     '#5a527a',
    gold:      '#ffd700',
  },

  // ─── Border ────────────────────────────────────────────────────────────
  border: {
    dim:     'rgba(80, 60, 140, 0.35)',
    glow:    'rgba(0, 245, 255, 0.4)',
    gold:    'rgba(255, 215, 0, 0.5)',
    subtle:  'rgba(255,255,255,0.06)',
  },

  // ─── Glow shadows (use in box-shadow / filter: drop-shadow) ───────────
  // Format: ready-to-use box-shadow strings
  glow: {
    cyan:    '0 0 8px #00f5ff, 0 0 20px rgba(0,245,255,0.4), 0 0 50px rgba(0,245,255,0.15)',
    magenta: '0 0 8px #ff00cc, 0 0 20px rgba(255,0,204,0.4), 0 0 50px rgba(255,0,204,0.15)',
    purple:  '0 0 8px #9900ff, 0 0 20px rgba(153,0,255,0.4), 0 0 50px rgba(153,0,255,0.15)',
    gold:    '0 0 8px #ffd700, 0 0 20px rgba(255,215,0,0.4), 0 0 50px rgba(255,215,0,0.15)',
    green:   '0 0 8px #00ff88, 0 0 20px rgba(0,255,136,0.4), 0 0 50px rgba(0,255,136,0.15)',
    pink:    '0 0 8px #ff66aa, 0 0 20px rgba(255,102,170,0.4)',
    white:   '0 0 8px rgba(255,255,255,0.6), 0 0 20px rgba(255,255,255,0.2)',
    subtle:  '0 0 4px rgba(0,245,255,0.15)',
    win:     '0 0 12px #ffd700, 0 0 30px rgba(255,215,0,0.6), 0 0 80px rgba(255,215,0,0.25)',
  },

  // ─── Spacing scale ─────────────────────────────────────────────────────
  spacing: {
    xs:  4,
    sm:  8,
    md:  16,
    lg:  24,
    xl:  32,
    xxl: 48,
  },

  // ─── Border radii ──────────────────────────────────────────────────────
  radius: {
    sm:   8,
    md:   16,
    lg:   24,
    xl:   32,
    pill: 999,
    full: '50%',
  },

  // ─── Typography ────────────────────────────────────────────────────────
  font: {
    display: "'Orbitron', sans-serif",
    body:    "'Inter', sans-serif",
  },

  // ─── Glow intensity multiplier (1 = standard) ─────────────────────────
  // Increase for stronger glow effects, decrease for subtlety
  glowIntensity: 1.0,
} as const;

export type Theme = typeof THEME;
