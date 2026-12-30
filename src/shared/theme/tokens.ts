/**
 * BRAND TOKENS — taken from the SajhaYatri logo (navy disc, Nepal-flag crimson,
 * royal blue, silver, gold ring) and the existing app UI.
 * Colors were matched by eye from the logo image; if you have the original
 * brand file, adjust the hex values here ONCE and all three apps follow.
 */
export const brand = {
  navy900: '#06122E',
  navy800: '#0A1F4D', // logo disc
  navy700: '#122A5E',
  navy600: '#1B3772',
  crimson: '#D0202E', // logo swoosh / Nepal flag
  blue: '#2F54C9',    // logo swoosh
  silver: '#C8D0DC',  // logo silver arc
  gold: '#C9A24B',    // logo ring
} as const;

export const colors = {
  dark: {
    bg: '#0B1020',
    surface: '#161B2E',
    surfaceAlt: '#1E2440',
    border: '#2A3152',
    text: '#F1F4FB',
    textMuted: '#98A2BF',
  },
  light: {
    bg: '#F4F6FB',
    surface: '#FFFFFF',
    surfaceAlt: '#E9EDF7',
    border: '#D5DBEA',
    text: '#0B1530',
    textMuted: '#5A6685',
  },
  primary: '#5B7CF5',     // main buttons (Ride Now, Daily tab)
  primaryText: '#FFFFFF',
  success: '#3E9B6B',     // ONLINE, Active, net earning
  warning: '#E0A33A',     // peak demand, notifications
  danger: '#D0202E',      // SOS, cancel, destination pin
  info: '#2F54C9',
  gold: brand.gold,
  pickupPin: '#3E9B6B',
  dropPin: '#D0202E',
  youDot: '#2F7BFF',
} as const;

export const typography = {
  fontLatin: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  fontDevanagari: "'Noto Sans Devanagari', 'Mukta', sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace", // fares, OTP
  size: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24, xxl: 32 },
  weight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/** Minimum touch target (px) — captains use phones on a bike or in traffic. */
export const touchTarget = 48;

export const theme = { brand, colors, typography, spacing, radius, touchTarget } as const;
export type Theme = typeof theme;
