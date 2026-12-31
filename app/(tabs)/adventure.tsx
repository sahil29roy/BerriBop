import { useCallback, useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { WorldSectionCard } from '../../src/components/adventure/WorldSectionCard';
import { AppText } from '../../src/components/ui/AppText';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { assets } from '../../src/constants/assets';
import { LEARNING_WORLDS } from '../../src/constants/worlds';
import { colors, radius, spacing } from '../../src/constants/theme';
import {
  getModuleProgressList,
  getVocabularyMasteryList,
} from '../../src/repositories/learningProgressRepository';
import { LearningWorld, LevelStatus } from '../../src/types/adventure';
import { ModuleProgressType } from '../../src/types/modules';

const PROGRESS_MODULES: readonly ModuleProgressType[] = [
  'grammar',
  'reading',
  'writing',
  'listening',
  'speaking',
];

export default function AdventureScreen() {
  const router = useRouter();
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        getVocabularyMasteryList(),
        ...PROGRESS_MODULES.map((type) => getModuleProgressList(type)),
      ])
        .then(([vocabList, ...moduleLists]) => {
          const next = new Set<string>();
          for (const list of moduleLists) {
            for (const item of list) {
              if (item.completed) {
                next.add(item.itemId);
              }
            }
          }
          if (vocabList.some((v) => v.attempts > 0)) {
            next.add('vocabulary-level-1');
          }
          setCompletedIds(next);
        })
        .catch((err: unknown) => {
          console.error('Failed to load adventure progress:', err);
        });
    }, [])
  );

  const worldsWithProgress = useMemo<LearningWorld[]>(() => {
    return LEARNING_WORLDS.map((world) => {
      let previousCompleted = true;
      const updatedLevels = world.levels.map((level) => {
        const isDone = completedIds.has(level.id);
        let status: LevelStatus = 'locked';
        if (isDone) {
          status = 'completed';
          previousCompleted = true;
        } else if (previousCompleted) {
          status = 'available';
          previousCompleted = false;
        } else {
          status = 'locked';
          previousCompleted = false;
        }
        return {
          ...level,
          status,
        };
      });

      return {
        ...world,
        levels: updatedLevels,
      };
    });
  }, [completedIds]);

  const currentLevelId = useMemo(() => {
    for (const world of worldsWithProgress) {
      const available = world.levels.find(
        (level) => level.status === 'available'
      );
      if (available) {
        return available.id;
      }
    }
    return null;
  }, [worldsWithProgress]);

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
        {worldsWithProgress.map((world) => (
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
