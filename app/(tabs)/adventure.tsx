import { Image, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { WorldSectionCard } from '../../src/components/adventure/WorldSectionCard';
import { AppText } from '../../src/components/ui/AppText';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { assets } from '../../src/constants/assets';
import { LEARNING_WORLDS } from '../../src/constants/worlds';
import { colors, radius, spacing } from '../../src/constants/theme';

function findFirstAvailableLevelId(): string | null {
  for (const world of LEARNING_WORLDS) {
    const available = world.levels.find(
      (level) => level.status === 'available'
    );
    if (available) {
      return available.id;
    }
  }
  return null;
}

export default function AdventureScreen() {
  const router = useRouter();
  const currentLevelId = findFirstAvailableLevelId();

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <Card backgroundColor={colors.skyBlue} style={styles.heroBanner}>
        <View style={styles.heroText}>
          <AppText variant="heading" color="darkBrown">
            Adventure Map
          </AppText>
          <AppText variant="body" color="darkBrown">
            Choose a world and follow the path!
          </AppText>
        </View>
        <View style={styles.mascotCircle}>
          <Image
            source={assets.mascots.parrot}
            style={styles.mascot}
            resizeMode="contain"
            accessibilityLabel="BerriBop purple parrot mascot"
          />
        </View>
      </Card>

      <View style={styles.worldsList}>
        {LEARNING_WORLDS.map((world) => (
          <WorldSectionCard
            key={world.id}
            world={world}
            currentLevelId={currentLevelId}
            onSelectWorld={(worldId) => router.push(`/worlds/${worldId}`)}
            onSelectLevel={(levelId) => router.push(`/lessons/${levelId}`)}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.lg,
  },
  heroText: {
    flex: 1,
    gap: spacing.xs,
  },
  mascotCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.warmBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascot: {
    width: 58,
    height: 58,
  },
  worldsList: {
    gap: spacing.lg,
  },
});
