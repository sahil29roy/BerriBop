import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { GRAMMAR_TOPICS } from '../../constants/moduleContent';
import { colors, radius, spacing } from '../../constants/theme';
import { getModuleProgressList } from '../../repositories/learningProgressRepository';
import { ModuleProgressRecord } from '../../types/modules';

interface GrammarModuleViewProps {
  onStartLesson: (lessonId: string) => void;
}

export function GrammarModuleView({ onStartLesson }: GrammarModuleViewProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [progressMap, setProgressMap] = useState<
    Record<string, ModuleProgressRecord>
  >({});

  useFocusEffect(
    useCallback(() => {
      getModuleProgressList('grammar')
        .then((records) => {
          const map: Record<string, ModuleProgressRecord> = {};
          for (const rec of records) {
            map[rec.itemId] = rec;
          }
          setProgressMap(map);
        })
        .catch((err: unknown) => {
          console.error('Failed to load grammar progress:', err);
        });
    }, [])
  );

  const activeTopic = GRAMMAR_TOPICS[selectedIndex];
  if (!activeTopic) {
    return null;
  }

  const quizProgress = progressMap[activeTopic.practiceLessonId];

  return (
    <View style={styles.container}>
      <View style={styles.topicTabs}>
        {GRAMMAR_TOPICS.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSelectedIndex(idx)}
              style={[
                styles.topicChip,
                isSelected ? styles.topicSelected : styles.topicUnselected,
              ]}
            >
              <AppText variant="caption" color="darkBrown">
                {item.topic}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <Card style={styles.lessonCard}>
        <View style={styles.topRow}>
          <View style={styles.badge}>
            <AppText variant="caption" color="darkBrown">
              {activeTopic.difficulty}
            </AppText>
          </View>
          {quizProgress?.completed ? (
            <View style={styles.doneBadge}>
              <AppText variant="caption" color="darkBrown">
                Quiz: {quizProgress.correctCount}/{quizProgress.totalCount}
              </AppText>
            </View>
          ) : null}
        </View>

        <AppText variant="subheading" color="darkBrown">
          {activeTopic.title}
        </AppText>
        <AppText variant="body" color="darkBrown">
          {activeTopic.explanation}
        </AppText>

        <View style={styles.rulesSection}>
          <AppText variant="caption" color="textSecondary">
            Important Rules
          </AppText>
          {activeTopic.rules.map((rule) => (
            <AppText key={rule} variant="body" color="darkBrown">
              • {rule}
            </AppText>
          ))}
        </View>

        <View style={styles.examplesSection}>
          <AppText variant="caption" color="textSecondary">
            Examples
          </AppText>
          {activeTopic.examples.map((ex) => (
            <View key={ex.label} style={styles.exampleRow}>
              <AppText variant="button" color="darkBrown">
                {ex.label}:
              </AppText>
              <AppText variant="body" color="darkBrown" style={styles.exampleText}>
                {ex.example}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Button
        label="Practice & Topic Quiz"
        variant="primary"
        onPress={() => onStartLesson(activeTopic.practiceLessonId)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  topicTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  topicChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  topicSelected: {
    backgroundColor: colors.sunshineYellow,
    borderColor: colors.darkBrown,
  },
  topicUnselected: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  lessonCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topRow: {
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
  doneBadge: {
    backgroundColor: colors.skyBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  rulesSection: {
    gap: spacing.xs,
  },
  examplesSection: {
    gap: spacing.sm,
  },
  exampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warmBackground,
    borderRadius: radius.button,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exampleText: {
    flex: 1,
  },
});
