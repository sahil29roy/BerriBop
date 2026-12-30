import { useCallback, useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { assets } from '../../src/constants/assets';
import { colors, radius, shadows, spacing } from '../../src/constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [isNavigating, setIsNavigating] = useState(false);

  const mascotSize = Math.min(width * 0.48, 210);

  useFocusEffect(
    useCallback(() => {
      setIsNavigating(false);
    }, [])
  );

  const handleStart = () => {
    if (isNavigating) {
      return;
    }

    setIsNavigating(true);
    router.push('/onboarding');
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.brandBadge}>
          <AppText variant="button" color="darkBrown">
            BerriBop
          </AppText>
        </View>
      </View>

      <View style={styles.heroSection}>
        <View style={styles.mascotFrame}>
          <View style={[styles.accentDot, styles.dotMint]} />
          <View style={[styles.accentDot, styles.dotSky]} />
          <View style={[styles.accentDot, styles.dotOrange]} />
          <Image
            source={assets.mascots.bear}
            style={{ width: mascotSize, height: mascotSize }}
            resizeMode="contain"
            accessibilityLabel="BerriBop bear mascot"
          />
        </View>
      </View>

      <Card style={styles.storyCard}>
        <AppText variant="heading" color="darkBrown" align="center">
          Welcome to BerriBop!
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          Learn English, play fun games, and explore a world of adventures!
        </AppText>
      </Card>

      <View style={styles.actionSection}>
        <Button
          label="Let's Start"
          variant="primary"
          onPress={handleStart}
          disabled={isNavigating}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  brandRow: {
    alignItems: 'center',
  },
  brandBadge: {
    backgroundColor: colors.sunshineYellow,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    ...shadows.sm,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotFrame: {
    backgroundColor: colors.sunshineYellow,
    borderRadius: radius.modal,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...shadows.md,
  },
  accentDot: {
    position: 'absolute',
    borderRadius: radius.pill,
  },
  dotMint: {
    width: 18,
    height: 18,
    backgroundColor: colors.mintGreen,
    top: spacing.md,
    left: spacing.md,
  },
  dotSky: {
    width: 14,
    height: 14,
    backgroundColor: colors.skyBlue,
    top: spacing.lg,
    right: spacing.md,
  },
  dotOrange: {
    width: 16,
    height: 16,
    backgroundColor: colors.orange,
    bottom: spacing.md,
    right: spacing.lg,
  },
  storyCard: {
    gap: spacing.componentSpacing,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.mintGreen,
  },
  actionSection: {
    paddingBottom: spacing.sm,
  },
});
