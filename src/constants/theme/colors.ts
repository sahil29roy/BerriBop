export const colors = {
  sunshineYellow: '#FFD84D',
  mintGreen: '#A8E6CF',
  orange: '#FF9F43',
  green: '#65C987',
  skyBlue: '#78C9F5',
  white: '#FFFFFF',
  warmBackground: '#FFFDF5',
  darkBrown: '#49372D',
  secondaryText: '#8B8178',

  primary: '#FFD84D',
  secondary: '#A8E6CF',
  accentOrange: '#FF9F43',
  accentGreen: '#65C987',
  accentSky: '#78C9F5',
  surface: '#FFFFFF',
  background: '#FFFDF5',
  textPrimary: '#49372D',
  textSecondary: '#8B8178',
  border: '#EAE3D2',
  disabledBackground: '#E5DFD3',
  disabledText: '#8B8178',
} as const;

export type ColorToken = keyof typeof colors;
