import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../constants/theme';
import { DashboardStats } from '../../types/dashboard';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';

interface DailyGoalCardProps {
  stats: DashboardStats;
}

export function DailyGoalCard({ stats }: DailyGoalCardProps) {
  const remaining = Math.max(
    0,
    stats.dailyGoalTarget - stats.dailyGoalCompleted
  );
  const progressRatio =
    stats.dailyGoalTarget > 0
      ? Math.min(1, stats.dailyGoalCompleted / stats.dailyGoalTarget)
      : 0;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <AppText variant="subtitle" color="darkBrown">
          Daily Learning Goal
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {stats.dailyGoalCompleted} / {stats.dailyGoalTarget} lessons
        </AppText>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.round(progressRatio * 100)}%` },
          ]}
        />
      </View>

      <AppText variant="caption" color="textSecondary">
        {remaining === 0
          ? 'Daily goal complete!'
          : `${remaining} more ${remaining === 1 ? 'lesson' : 'lessons'} to reach today's goal`}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.componentSpacing,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  progressTrack: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.green,
  },
});
