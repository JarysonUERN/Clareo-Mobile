export const colors = {
  // Brand Colors (Clareo)
  primary: '#2D4664',      
  primaryLight: '#818CF8',
  primaryDark: '#3730A3',
  primarySoft: '#EEF2FF',

  secondary: '#06B6D4',    
  secondaryLight: '#67E8F9',
  secondaryDark: '#0E7490',
  secondarySoft: '#ECFEFF',

  // Backgrounds & Surfaces
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSecondary: '#F1F5F9',

  // Text Colors
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',

  // Borders & Dividers
  border: '#E2E8F0',
  borderFocus: '#2D4664',
  divider: '#F1F5F9',

  // Semantic / Feedback Colors
  success: '#10B981',
  successSoft: '#D1FAE5',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  error: '#EF4444',
  errorSoft: '#FEE2E2',
  info: '#3B82F6',
  infoSoft: '#DBEAFE',

  // Overlay
  overlay: 'rgba(15, 23, 42, 0.5)',
} as const;

export type ColorKeys = keyof typeof colors;

