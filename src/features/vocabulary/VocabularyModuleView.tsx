import { useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AudioPlayerControl } from '../../components/audio/AudioPlayerControl';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { assets } from '../../constants/assets';
import { VOCABULARY_ITEMS } from '../../constants/moduleContent';
import { colors, radius, spacing } from '../../constants/theme';
import {
  getVocabularyMasteryList,
  markVocabularyIntroduced,
} from '../../repositories/learningProgressRepository';
import { VocabularyMasteryRecord } from '../../types/modules';

interface VocabularyModuleViewProps {
  onStartLesson: (lessonId: string) => void;
}

export function VocabularyModuleView({
  onStartLesson,
}: VocabularyModuleViewProps) {
  const [index, setIndex] = useState(0);
  const [masteryMap, setMasteryMap] = useState<
    Record<string, VocabularyMasteryRecord>
  >({});

  const currentWord = VOCABULARY_ITEMS[index];

  const loadMastery = useCallback(() => {
    getVocabularyMasteryList()
      .then((records) => {
        const nextMap: Record<string, VocabularyMasteryRecord> = {};
        for (const record of records) {
          nextMap[record.wordId] = record;
        }
        setMasteryMap(nextMap);
      })
      .catch((err: unknown) => {
        console.error('Failed to load vocabulary mastery:', err);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMastery();
    }, [loadMastery])
  );

  useEffect(() => {
    if (!currentWord) {
      return;
    }
    markVocabularyIntroduced(currentWord.id).catch((err: unknown) => {
      console.error('Failed to mark word introduced:', err);
    });
  }, [currentWord]);

  if (!currentWord) {
    return null;
  }

  const mastery = masteryMap[currentWord.id];
  const masteredCount = Object.values(masteryMap).filter(
    (m) => m.mastered
  ).length;
  const masteryLabel = mastery?.mastered
    ? 'Mastered'
    : mastery?.needsRevision
      ? 'Needs Revision'
      : mastery?.attempts
        ? `Practising (${mastery.correctCount}/2)`
        : 'New Word';

  const imageSource = currentWord.imageKey
    ? assets.mascots[currentWord.imageKey]
    : undefined;

  return (
    <View style={styles.container}>
      <Card backgroundColor={colors.mintGreen} style={styles.progressCard}>
        <AppText variant="caption" color="darkBrown">
          Word {index + 1} of {VOCABULARY_ITEMS.length} • {currentWord.topic}
        </AppText>
        <AppText variant="caption" color="darkBrown">
          Mastered words: {masteredCount} / {VOCABULARY_ITEMS.length}
        </AppText>
      </Card>

      <Card style={styles.wordCard}>
        <View style={styles.wordHeader}>
          <View style={styles.badge}>
            <AppText variant="caption" color="darkBrown">
              {currentWord.difficulty}
            </AppText>
          </View>
          <View style={styles.masteryBadge}>
            <AppText variant="caption" color="darkBrown">
              {masteryLabel}
            </AppText>
          </View>
        </View>

        {imageSource ? (
          <View style={styles.imageBox}>
            <Image
              source={imageSource}
              style={styles.image}
              resizeMode="contain"
              accessibilityLabel={currentWord.word}
            />
          </View>
        ) : null}

        <AppText variant="heading" color="darkBrown" align="center">
          {currentWord.word}
        </AppText>
        <AppText variant="body" color="darkBrown" align="center">
          {currentWord.meaning}
        </AppText>
        <AppText variant="caption" color="textSecondary" align="center">
          {currentWord.definition}
        </AppText>

        <View style={styles.exampleBox}>
          <AppText variant="caption" color="textSecondary">
            Example
          </AppText>
          <AppText variant="body" color="darkBrown">
            {currentWord.exampleSentence}
          </AppText>
        </View>

        <AudioPlayerControl
          audioKey={currentWord.audioKey}
          label="Hear Word"
        />
      </Card>

      <View style={styles.navRow}>
        <Button
          label="Previous Word"
          variant="secondary"
          disabled={index === 0}
          onPress={() => setIndex((prev) => Math.max(0, prev - 1))}
          style={styles.navButton}
        />
        <Button
          label="Next Word"
          variant="secondary"
          disabled={index === VOCABULARY_ITEMS.length - 1}
          onPress={() =>
            setIndex((prev) => Math.min(VOCABULARY_ITEMS.length - 1, prev + 1))
          }
          style={styles.navButton}
        />
      </View>

      <Button
        label="Practice Vocabulary"
        variant="primary"
        onPress={() => onStartLesson(currentWord.practiceLessonId)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  progressCard: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  wordCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  wordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: colors.sunshineYellow,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  masteryBadge: {
    backgroundColor: colors.skyBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  imageBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.warmBackground,
    borderRadius: radius.card,
    padding: spacing.sm,
  },
  image: {
    width: 120,
    height: 120,
  },
  exampleBox: {
    backgroundColor: colors.warmBackground,
    borderRadius: radius.button,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
  },
  navButton: {
    flex: 1,
  },
});
