export const radius = {
  sm: 8,
  button: 16,
  input: 14,
  card: 20,
  lg: 24,
  modal: 28,
  pill: 9999,
} as const;

export type RadiusToken = keyof typeof radius;
