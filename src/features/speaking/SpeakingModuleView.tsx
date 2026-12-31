import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AudioPlayerControl } from '../../components/audio/AudioPlayerControl';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SPEAKING_ACTIVITIES } from '../../constants/moduleContent';
import { colors, radius, spacing } from '../../constants/theme';
import {
  getModuleProgressList,
  recordModuleProgress,
} from '../../repositories/learningProgressRepository';
import { getLocalDateKey } from '../../repositories/gamificationRepository';
import { processQualifyingActivity } from '../../services/gamificationService';
import { ModuleProgressRecord } from '../../types/modules';

export function SpeakingModuleView() {
  const [progressMap, setProgressMap] = useState<
    Record<string, ModuleProgressRecord>
  >({});

  const loadProgress = useCallback(() => {
    getModuleProgressList('speaking')
      .then((records) => {
        const map: Record<string, ModuleProgressRecord> = {};
        for (const rec of records) {
          map[rec.itemId] = rec;
        }
        setProgressMap(map);
      })
      .catch((err: unknown) => {
        console.error('Failed to load speaking progress:', err);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress])
  );

  const handleMarkPractised = async (activityId: string) => {
    try {
      const saved = await recordModuleProgress('speaking', activityId, 1, 1);
      setProgressMap((prev) => ({
        ...prev,
        [activityId]: saved,
      }));
      const dateKey = getLocalDateKey();
      await processQualifyingActivity({
        eventKey: `speaking:${activityId}:${dateKey}`,
        categoryId: 'speaking',
        reason: 'Practised speaking aloud',
      });
    } catch (err: unknown) {
      console.error('Failed to save speaking practice:', err);
    }
  };

  return (
    <View style={styles.container}>
      <Card backgroundColor={colors.mintGreen} style={styles.noticeCard}>
        <AppText variant="caption" color="darkBrown">
          Offline Speaking Practice Mode: Listen to each phrase, repeat it
          aloud, and tap &quot;Mark as Practised&quot;. Device speech
          recognition is not enabled in this offline setup.
        </AppText>
      </Card>

      {SPEAKING_ACTIVITIES.map((activity) => {
        const progress = progressMap[activity.id];
        const isPractised = Boolean(progress?.completed);

        return (
          <Card key={activity.id} style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.badge}>
                <AppText variant="caption" color="darkBrown">
                  {activity.difficulty}
                </AppText>
              </View>
              {isPractised ? (
                <View style={styles.doneBadge}>
                  <AppText variant="caption" color="darkBrown">
                    Practised
                  </AppText>
                </View>
              ) : null}
            </View>

            <AppText variant="subtitle" color="darkBrown">
              {activity.title}
            </AppText>

            <View style={styles.phraseBox}>
              <AppText variant="body" color="darkBrown">
                &quot;{activity.targetText}&quot;
              </AppText>
            </View>

            <AppText variant="caption" color="textSecondary">
              {activity.instruction}
            </AppText>

            <AudioPlayerControl
              audioKey={activity.audioKey}
              label="Listen & Repeat"
            />

            <Button
              label={isPractised ? 'Practised Again' : 'Mark as Practised'}
              variant="primary"
              onPress={() => handleMarkPractised(activity.id)}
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
  noticeCard: {
    padding: spacing.md,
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
  badge: {
    backgroundColor: colors.sunshineYellow,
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
  phraseBox: {
    backgroundColor: colors.warmBackground,
    borderRadius: radius.button,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
