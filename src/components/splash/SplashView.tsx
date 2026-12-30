import { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { assets } from '../../constants/assets';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { AppText } from '../ui/AppText';

export function SplashView() {
  const { width } = useWindowDimensions();
  const mascotSize = Math.min(width * 0.42, 180);

  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    let isMounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!isMounted) {
          return;
        }

        if (reduceMotion) {
          opacity.setValue(1);
          scale.setValue(1);
          return;
        }

        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
        ]).start();
      })
      .catch(() => {
        opacity.setValue(1);
        scale.setValue(1);
      });

    return () => {
      isMounted = false;
    };
  }, [opacity, scale]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        <View
          style={[
            styles.mascotBadge,
            {
              width: mascotSize + spacing.xl,
              height: mascotSize + spacing.xl,
            },
          ]}
        >
          <Image
            source={assets.mascots.bear}
            style={{ width: mascotSize, height: mascotSize }}
            resizeMode="contain"
            accessibilityLabel="BerriBop bear mascot"
          />
        </View>

        <AppText variant="heading" color="darkBrown" align="center">
          BerriBop
        </AppText>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.sunshineYellow,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screenPadding,
  },
  content: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  mascotBadge: {
    backgroundColor: colors.warmBackground,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
});
