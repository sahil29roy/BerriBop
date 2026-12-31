import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { LevelNode } from '../../src/components/adventure/LevelNode';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { getWorldById } from '../../src/constants/worlds';
import { colors, spacing } from '../../src/constants/theme';
import { GrammarModuleView } from '../../src/features/grammar/GrammarModuleView';
import { ListeningModuleView } from '../../src/features/listening/ListeningModuleView';
import { ReadingModuleView } from '../../src/features/reading/ReadingModuleView';
import { SpeakingModuleView } from '../../src/features/speaking/SpeakingModuleView';
import { VocabularyModuleView } from '../../src/features/vocabulary/VocabularyModuleView';
import { WritingModuleView } from '../../src/features/writing/WritingModuleView';
import { getCompletedLessonIds } from '../../src/repositories/learningProgressRepository';
import { applyProgressToWorld } from '../../src/utils/worldProgress';

export default function WorldScreen() {
  const router = useRouter();
  const { worldId } = useLocalSearchParams<{ worldId: string }>();
  const baseWorld = worldId ? getWorldById(worldId) : undefined;
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getCompletedLessonIds()
        .then((ids) => {
          if (active) {
            setCompletedIds(ids);
          }
        })
        .catch((err: unknown) => {
          console.error('Failed to load world progress:', err);
        });

      return () => {
        active = false;
      };
    }, [])
  );

  const world = useMemo(
    () => (baseWorld ? applyProgressToWorld(baseWorld, completedIds) : undefined),
    [baseWorld, completedIds]
  );

  if (!world) {
    return (
      <ScreenContainer contentContainerStyle={styles.emptyContainer}>
        <Card style={styles.emptyCard}>
          <AppText variant="subtitle" color="darkBrown" align="center">
            World not found
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            This learning world is not available yet.
          </AppText>
          <Button label="Back" variant="primary" onPress={() => router.back()} />
        </Card>
      </ScreenContainer>
    );
  }

  const handleStartLesson = (lessonId: string) => {
    router.push(`/lessons/${lessonId}`);
  };

  const renderModuleContent = () => {
    switch (world.id) {
      case 'vocabulary':
        return <VocabularyModuleView onStartLesson={handleStartLesson} />;
      case 'grammar':
        return <GrammarModuleView onStartLesson={handleStartLesson} />;
      case 'reading':
        return <ReadingModuleView onStartLesson={handleStartLesson} />;
      case 'writing':
        return <WritingModuleView onStartLesson={handleStartLesson} />;
      case 'listening':
        return <ListeningModuleView onStartLesson={handleStartLesson} />;
      case 'speaking':
        return <SpeakingModuleView />;
      default: {
        const firstAvailable = world.levels.find(
          (level) => level.status === 'available'
        );
        return (
          <View style={styles.levelsSection}>
            <AppText variant="subtitle" color="darkBrown">
              World Levels
            </AppText>
            {world.levels.map((level, index) => (
              <LevelNode
                key={level.id}
                level={level}
                isCurrentPosition={level.id === firstAvailable?.id}
                showConnector={index < world.levels.length - 1}
                onPress={handleStartLesson}
              />
            ))}
          </View>
        );
      }
    }
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <Card backgroundColor={world.accentColor} style={styles.headerCard}>
        <AppText variant="caption" color="darkBrown">
          {world.category}
        </AppText>
        <AppText variant="heading" color="darkBrown">
          {world.name}
        </AppText>
        <AppText variant="body" color="darkBrown">
          {world.description}
        </AppText>
      </Card>

      {renderModuleContent()}

      <Button label="Back" variant="secondary" onPress={() => router.back()} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  emptyContainer: {
    justifyContent: 'center',
  },
  emptyCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerCard: {
    gap: spacing.xs,
    padding: spacing.lg,
  },
  levelsSection: {
    gap: spacing.xs,
  },
});
