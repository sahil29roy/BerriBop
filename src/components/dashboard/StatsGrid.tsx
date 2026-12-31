import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import { DashboardStats } from '../../types/dashboard';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';

interface StatsGridProps {
  stats: DashboardStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  const items = [
    {
      label: 'Total XP',
      value: String(stats.totalXp),
      backgroundColor: colors.white,
    },
    {
      label: 'Coins',
      value: String(stats.coins),
      backgroundColor: colors.white,
    },
    {
      label: 'Learning Streak',
      value: `${stats.streakDays}d`,
      backgroundColor: colors.mintGreen,
    },
    {
      label: 'Completed Lessons',
      value: String(stats.completedLessons),
      backgroundColor: colors.skyBlue,
    },
  ];

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <Card
          key={item.label}
          backgroundColor={item.backgroundColor}
          style={styles.statCard}
        >
          <AppText variant="subheading" color="darkBrown">
            {item.value}
          </AppText>
          <AppText variant="caption" color="darkBrown">
            {item.label}
          </AppText>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.componentSpacing,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
