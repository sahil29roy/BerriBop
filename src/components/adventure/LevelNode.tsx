import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { AdventureLevel } from '../../types/adventure';
import { AppText } from '../ui/AppText';

interface LevelNodeProps {
  level: AdventureLevel;
  isCurrentPosition?: boolean;
  showConnector?: boolean;
  onPress: (levelId: string) => void;
}

const STATUS_LABELS: Record<AdventureLevel['status'], string> = {
  available: '★ Ready',
  completed: '✓ Done',
  locked: 'Locked',
};

export function LevelNode({
  level,
  isCurrentPosition = false,
  showConnector = false,
  onPress,
}: LevelNodeProps) {
  const isLocked = level.status === 'locked';

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Level ${level.levelNumber}: ${level.title}, ${STATUS_LABELS[level.status]}`}
        accessibilityState={{ disabled: isLocked }}
        disabled={isLocked}
        onPress={() => onPress(level.id)}
        style={({ pressed }) => [
          styles.nodeRow,
          level.status === 'available' && styles.nodeAvailable,
          level.status === 'completed' && styles.nodeCompleted,
          level.status === 'locked' && styles.nodeLocked,
          pressed && !isLocked && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.numberCircle,
            level.status === 'available' && styles.circleAvailable,
            level.status === 'completed' && styles.circleCompleted,
            level.status === 'locked' && styles.circleLocked,
          ]}
        >
          <AppText
            variant="button"
            color={isLocked ? 'disabledText' : 'darkBrown'}
          >
            {level.levelNumber}
          </AppText>
        </View>

        <View style={styles.textColumn}>
          <AppText
            variant="button"
            color={isLocked ? 'disabledText' : 'darkBrown'}
          >
            {level.title}
          </AppText>
          <AppText
            variant="caption"
            color={isLocked ? 'disabledText' : 'textSecondary'}
          >
            {isLocked
              ? 'Complete the previous level to unlock'
              : isCurrentPosition
                ? 'You are here'
                : STATUS_LABELS[level.status]}
          </AppText>
        </View>

        <View
          style={[
            styles.statusPill,
            level.status === 'available' && styles.pillAvailable,
            level.status === 'completed' && styles.pillCompleted,
            level.status === 'locked' && styles.pillLocked,
          ]}
        >
          <AppText
            variant="caption"
            color={isLocked ? 'disabledText' : 'darkBrown'}
          >
            {STATUS_LABELS[level.status]}
          </AppText>
        </View>
      </Pressable>

      {showConnector ? (
        <View style={styles.connectorContainer}>
          <View style={styles.connectorLine} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.componentSpacing,
    padding: spacing.componentSpacing,
    borderRadius: radius.card,
    borderWidth: 2,
    ...shadows.sm,
  },
  nodeAvailable: {
    backgroundColor: colors.warmBackground,
    borderColor: colors.darkBrown,
  },
  nodeCompleted: {
    backgroundColor: colors.mintGreen,
    borderColor: colors.green,
  },
  nodeLocked: {
    backgroundColor: colors.disabledBackground,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.88,
  },
  numberCircle: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleAvailable: {
    backgroundColor: colors.sunshineYellow,
  },
  circleCompleted: {
    backgroundColor: colors.green,
  },
  circleLocked: {
    backgroundColor: colors.border,
  },
  textColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  statusPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  pillAvailable: {
    backgroundColor: colors.sunshineYellow,
  },
  pillCompleted: {
    backgroundColor: colors.white,
  },
  pillLocked: {
    backgroundColor: colors.border,
  },
  connectorContainer: {
    paddingLeft: 34,
    height: 18,
    justifyContent: 'center',
  },
  connectorLine: {
    width: 4,
    height: '100%',
    backgroundColor: colors.border,
    borderRadius: radius.pill,
  },
});
