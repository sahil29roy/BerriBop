import { Image, StyleSheet, View } from 'react-native';
import { assets } from '../../constants/assets';
import { colors, radius, spacing } from '../../constants/theme';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';

interface WelcomeBannerProps {
  profileName: string;
}

export function WelcomeBanner({ profileName }: WelcomeBannerProps) {
  return (
    <Card backgroundColor={colors.sunshineYellow} style={styles.banner}>
      <View style={styles.textColumn}>
        <AppText variant="subheading" color="darkBrown">
          Hello, {profileName}!
        </AppText>
        <AppText variant="body" color="darkBrown">
          Ready for another learning adventure?
        </AppText>
      </View>

      <View style={styles.mascotCircle}>
        <Image
          source={assets.mascots.bear}
          style={styles.mascot}
          resizeMode="contain"
          accessibilityLabel="BerriBop bear mascot"
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.lg,
  },
  textColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  mascotCircle: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.warmBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascot: {
    width: 64,
    height: 64,
  },
});
