export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  screenPadding: 20,
  componentSpacing: 12,
  sectionSpacing: 24,
} as const;

export type SpacingToken = keyof typeof spacing;
