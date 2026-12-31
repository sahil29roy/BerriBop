import { useCallback, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { assets } from '../../constants/assets';
import { READING_PASSAGES } from '../../constants/moduleContent';
import { colors, radius, spacing } from '../../constants/theme';
import {
  getModuleProgressList,
  recordModuleProgress,
} from '../../repositories/learningProgressRepository';
import { ModuleProgressRecord } from '../../types/modules';

interface ReadingModuleViewProps {
  onStartLesson: (lessonId: string) => void;
}

export function ReadingModuleView({ onStartLesson }: ReadingModuleViewProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [progressMap, setProgressMap] = useState<
    Record<string, ModuleProgressRecord>
  >({});

  const loadProgress = useCallback(() => {
    getModuleProgressList('reading')
      .then((records) => {
        const map: Record<string, ModuleProgressRecord> = {};
        for (const rec of records) {
          map[rec.itemId] = rec;
        }
        setProgressMap(map);
      })
      .catch((err: unknown) => {
        console.error('Failed to load reading progress:', err);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress])
  );

  const passage = READING_PASSAGES[selectedIndex];
  if (!passage) {
    return null;
  }

  const passageProgress = progressMap[passage.id];
  const comprehensionProgress = progressMap[passage.comprehensionLessonId];
  const imageSource = passage.imageKey
    ? assets.mascots[passage.imageKey]
    : undefined;

  const handleOpenQuestions = () => {
    recordModuleProgress('reading', passage.id, 1, 1).catch(
      (err: unknown) => {
        console.error('Failed to record reading passage:', err);
      }
    );
    onStartLesson(passage.comprehensionLessonId);
  };

  return (
    <View style={styles.container}>
      <View style={styles.selectorRow}>
        {READING_PASSAGES.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSelectedIndex(idx)}
              style={[
                styles.storyTab,
                isSelected ? styles.storyTabSelected : styles.storyTabDefault,
              ]}
            >
              <AppText variant="caption" color="darkBrown" numberOfLines={1}>
                Story {idx + 1}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <Card style={styles.passageCard}>
        <View style={styles.metaRow}>
          <View style={styles.badge}>
            <AppText variant="caption" color="darkBrown">
              {passage.readingLevel}
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary">
            {passage.estimatedMinutes} min read
          </AppText>
        </View>

        <AppText variant="subheading" color="darkBrown">
          {passage.title}
        </AppText>

        {imageSource ? (
          <View style={styles.illustrationBox}>
            <Image
              source={imageSource}
              style={styles.illustration}
              resizeMode="contain"
              accessibilityLabel={passage.title}
            />
          </View>
        ) : null}

        <View style={styles.paragraphs}>
          {passage.paragraphs.map((paragraph, idx) => (
            <AppText key={idx} variant="body" color="darkBrown">
              {paragraph}
            </AppText>
          ))}
        </View>

        {passageProgress?.completed || comprehensionProgress?.completed ? (
          <View style={styles.statusBanner}>
            <AppText variant="caption" color="darkBrown">
              {comprehensionProgress?.completed
                ? `Comprehension completed (${comprehensionProgress.correctCount}/${comprehensionProgress.totalCount})`
                : 'Passage read!'}
            </AppText>
          </View>
        ) : null}
      </Card>

      <Button
        label="Answer Comprehension Questions"
        variant="primary"
        onPress={handleOpenQuestions}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  selectorRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  storyTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
  },
  storyTabSelected: {
    backgroundColor: colors.skyBlue,
    borderColor: colors.darkBrown,
  },
  storyTabDefault: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  passageCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: colors.mintGreen,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  illustrationBox: {
    alignItems: 'center',
    backgroundColor: colors.warmBackground,
    borderRadius: radius.card,
    padding: spacing.sm,
  },
  illustration: {
    width: 100,
    height: 100,
  },
  paragraphs: {
    gap: spacing.sm,
  },
  statusBanner: {
    backgroundColor: colors.mintGreen,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
});
