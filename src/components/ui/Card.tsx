import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadows, spacing } from '../../constants/theme';

export interface CardProps {
  children: ReactNode;
  backgroundColor?: string;
  padding?: number;
  style?: StyleProp<ViewStyle>;
}

export function Card({
  children,
  backgroundColor = colors.white,
  padding = spacing.md,
  style,
}: CardProps) {
  return (
    <View
      style={[
        styles.card,
        shadows.sm,
        { backgroundColor, padding },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: radius.card,
  },
});
