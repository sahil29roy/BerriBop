import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../constants/theme';
import { AdaptiveDashboardSummary } from '../../types/adaptive';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';

interface AdaptiveInsightsCardProps {
  summary: AdaptiveDashboardSummary;
  onSelectCategory: (worldId: string) => void;
}

export function AdaptiveInsightsCard({
  summary,
  onSelectCategory,
}: AdaptiveInsightsCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <AppText variant="subtitle" color="darkBrown">
          Learning Focus
        </AppText>
        <View style={styles.difficultyBadge}>
          <AppText variant="caption" color="darkBrown">
            Level: {summary.currentDifficulty}
          </AppText>
        </View>
      </View>

      {summary.suggestedRevision ? (
        <View style={styles.revisionBanner}>
          <AppText variant="caption" color="darkBrown">
            Suggested Revision: {summary.suggestedRevision.topicTitle} —{' '}
            {summary.suggestedRevision.message}
          </AppText>
        </View>
      ) : null}

      {summary.topicsToPractise.length > 0 ? (
        <View style={styles.topicsList}>
          <AppText variant="caption" color="textSecondary">
            Topics to Practise
          </AppText>
          {summary.topicsToPractise.map((topic) => (
            <Pressable
              key={topic.topicId}
              onPress={() => onSelectCategory(topic.categoryId)}
              style={styles.topicRow}
            >
              <View style={styles.topicInfo}>
                <AppText variant="button" color="darkBrown">
                  {topic.topicTitle}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {topic.message}
                </AppText>
              </View>
              <AppText variant="caption" color="darkBrown">
                {topic.accuracy}%
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : (
        <AppText variant="body" color="textSecondary">
          You&apos;re doing great! Complete a lesson to unlock smart revision
          suggestions.
        </AppText>
      )}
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
  difficultyBadge: {
    backgroundColor: colors.sunshineYellow,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  revisionBanner: {
    backgroundColor: colors.mintGreen,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  topicsList: {
    gap: spacing.sm,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.warmBackground,
    borderRadius: radius.button,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topicInfo: {
    flex: 1,
    gap: spacing.xs,
  },
});
