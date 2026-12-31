import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { WRITING_ACTIVITIES } from '../../constants/moduleContent';
import { colors, radius, spacing } from '../../constants/theme';
import { getModuleProgressList } from '../../repositories/learningProgressRepository';
import { ModuleProgressRecord } from '../../types/modules';

interface WritingModuleViewProps {
  onStartLesson: (lessonId: string) => void;
}

export function WritingModuleView({ onStartLesson }: WritingModuleViewProps) {
  const [progressMap, setProgressMap] = useState<
    Record<string, ModuleProgressRecord>
  >({});

  useFocusEffect(
    useCallback(() => {
      getModuleProgressList('writing')
        .then((records) => {
          const map: Record<string, ModuleProgressRecord> = {};
          for (const rec of records) {
            map[rec.itemId] = rec;
          }
          setProgressMap(map);
        })
        .catch((err: unknown) => {
          console.error('Failed to load writing progress:', err);
        });
    }, [])
  );

  return (
    <View style={styles.container}>
      {WRITING_ACTIVITIES.map((activity) => {
        const progress = progressMap[activity.lessonId];
        return (
          <Card key={activity.id} style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.typeBadge}>
                <AppText variant="caption" color="darkBrown">
                  {activity.activityType}
                </AppText>
              </View>
              {progress?.completed ? (
                <View style={styles.doneBadge}>
                  <AppText variant="caption" color="darkBrown">
                    Completed ({progress.correctCount}/{progress.totalCount})
                  </AppText>
                </View>
              ) : null}
            </View>

            <AppText variant="subtitle" color="darkBrown">
              {activity.title}
            </AppText>
            <AppText variant="body" color="textSecondary">
              {activity.instruction}
            </AppText>

            <Button
              label="Start Writing Practice"
              variant="primary"
              onPress={() => onStartLesson(activity.lessonId)}
            />
          </Card>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeBadge: {
    backgroundColor: colors.orange,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  doneBadge: {
    backgroundColor: colors.mintGreen,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
