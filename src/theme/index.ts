import { colors } from './colors';
import { spacing, radius, shadows } from './spacing';
import { typography, fontSizes, fontWeights } from './typography';

export const theme = {
  colors,
  spacing,
  radius,
  shadows,
  typography,
  fontSizes,
  fontWeights,
} as const;

export type Theme = typeof theme;

export { colors, spacing, radius, shadows, typography, fontSizes, fontWeights };

