import { Text, TextProps, TextStyle } from 'react-native';
import { colors, ColorToken, TextVariant, typography } from '../../constants/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: ColorToken;
  align?: TextStyle['textAlign'];
}

const DEFAULT_VARIANT_COLOR: Record<TextVariant, ColorToken> = {
  heading: 'textPrimary',
  subheading: 'textPrimary',
  subtitle: 'textSecondary',
  body: 'textPrimary',
  caption: 'textSecondary',
  button: 'textPrimary',
};

export function AppText({
  variant = 'body',
  color,
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const resolvedColor = colors[color ?? DEFAULT_VARIANT_COLOR[variant]];

  return (
    <Text
      style={[
        typography.variants[variant],
        { color: resolvedColor, textAlign: align },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
