import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AudioPlayerControl } from '../../components/audio/AudioPlayerControl';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LISTENING_ACTIVITIES } from '../../constants/moduleContent';
import { colors, radius, spacing } from '../../constants/theme';
import { getModuleProgressList } from '../../repositories/learningProgressRepository';
import { ModuleProgressRecord } from '../../types/modules';

interface ListeningModuleViewProps {
  onStartLesson: (lessonId: string) => void;
}

export function ListeningModuleView({
  onStartLesson,
}: ListeningModuleViewProps) {
  const [progressMap, setProgressMap] = useState<
    Record<string, ModuleProgressRecord>
  >({});

  useFocusEffect(
    useCallback(() => {
      getModuleProgressList('listening')
        .then((records) => {
          const map: Record<string, ModuleProgressRecord> = {};
          for (const rec of records) {
            map[rec.itemId] = rec;
          }
          setProgressMap(map);
        })
        .catch((err: unknown) => {
          console.error('Failed to load listening progress:', err);
        });
    }, [])
  );

  return (
    <View style={styles.container}>
      {LISTENING_ACTIVITIES.map((activity) => {
        const progress = progressMap[activity.lessonId];
        return (
          <Card key={activity.id} style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.badge}>
                <AppText variant="caption" color="darkBrown">
                  {activity.difficulty}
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

            <AudioPlayerControl audioKey={activity.audioKey} label="Listen" />

            <Button
              label="Answer Listening Questions"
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
    backgroundColor: colors.green,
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
