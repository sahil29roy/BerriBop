import { colors } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { spacing } from './spacing';
import { typography } from './typography';

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
} as const;

export type Theme = typeof theme;

export { colors, radius, shadows, spacing, typography };
export type { ColorToken } from './colors';
export type { RadiusToken } from './radius';
export type { ShadowToken } from './shadows';
export type { SpacingToken } from './spacing';
export type { TextVariant } from './typography';
