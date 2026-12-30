import { Image, StyleSheet, View } from 'react-native';
import { assets } from '../../constants/assets';
import { colors, radius, spacing } from '../../constants/theme';
import { ContinueLearningItem } from '../../types/dashboard';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface ContinueLearningCardProps {
  item: ContinueLearningItem | null;
  onContinueLesson: (lessonId: string) => void;
  onExploreWorlds: () => void;
}

export function ContinueLearningCard({
  item,
  onContinueLesson,
  onExploreWorlds,
}: ContinueLearningCardProps) {
  if (!item) {
    return (
      <Card backgroundColor={colors.mintGreen} style={styles.card}>
        <View style={styles.emptyHeader}>
          <Image
            source={assets.mascots.parrot}
            style={styles.parrot}
            resizeMode="contain"
            accessibilityLabel="BerriBop purple parrot mascot"
          />
          <View style={styles.emptyText}>
            <AppText variant="subtitle" color="darkBrown">
              Continue Learning
            </AppText>
            <AppText variant="body" color="darkBrown">
              No lessons started yet. Pick a world to begin your adventure!
            </AppText>
          </View>
        </View>
        <Button
          label="Explore Adventure Map"
          variant="primary"
          onPress={onExploreWorlds}
        />
      </Card>
    );
  }

  return (
    <Card backgroundColor={colors.mintGreen} style={styles.card}>
      <View style={styles.badge}>
        <AppText variant="caption" color="darkBrown">
          {item.category}
        </AppText>
      </View>
      <AppText variant="subtitle" color="darkBrown">
        {item.title}
      </AppText>
      <AppText variant="caption" color="darkBrown">
        {item.progressLabel}
      </AppText>
      <Button
        label="Continue"
        variant="primary"
        onPress={() => onContinueLesson(item.lessonId)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.componentSpacing,
  },
  emptyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  parrot: {
    width: 60,
    height: 60,
  },
  emptyText: {
    flex: 1,
    gap: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sunshineYellow,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
