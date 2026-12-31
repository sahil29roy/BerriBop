import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { assets } from '../../src/constants/assets';
import { colors, radius, shadows, spacing } from '../../src/constants/theme';

export default function OnboardingStartScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const mascotSize = Math.min(width * 0.44, 180);

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.heroWrapper}>
        <View style={styles.mascotBadge}>
          <Image
            source={assets.mascots.parrot}
            style={{ width: mascotSize, height: mascotSize }}
            resizeMode="contain"
            accessibilityLabel="BerriBop purple parrot mascot"
          />
        </View>
      </View>

      <Card style={styles.card}>
        <AppText variant="heading" color="darkBrown" align="center">
          Let&apos;s Get Started!
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          Let&apos;s set up your learning adventure!
        </AppText>
      </Card>

      <View style={styles.actions}>
        <Button
          label="Continue"
          variant="primary"
          onPress={() => router.push('/onboarding/age')}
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
  heroWrapper: {
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  mascotBadge: {
    backgroundColor: colors.mintGreen,
    borderRadius: radius.modal,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  card: {
    gap: spacing.componentSpacing,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.sunshineYellow,
  },
  actions: {
    paddingBottom: spacing.sm,
  },
});
