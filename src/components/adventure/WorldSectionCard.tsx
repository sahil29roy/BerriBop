import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../constants/theme';
import { LearningWorld } from '../../types/adventure';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';
import { LevelNode } from './LevelNode';

interface WorldSectionCardProps {
  world: LearningWorld;
  currentLevelId: string | null;
  onSelectWorld: (worldId: string) => void;
  onSelectLevel: (levelId: string) => void;
}

export function WorldSectionCard({
  world,
  currentLevelId,
  onSelectWorld,
  onSelectLevel,
}: WorldSectionCardProps) {
  return (
    <Card style={styles.worldCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${world.name}`}
        onPress={() => onSelectWorld(world.id)}
        style={({ pressed }) => [
          styles.worldHeader,
          { backgroundColor: world.accentColor },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.worldHeaderText}>
          <AppText variant="subtitle" color="darkBrown">
            {world.name}
          </AppText>
          <AppText variant="caption" color="darkBrown">
            {world.description}
          </AppText>
        </View>
        <View style={styles.openPill}>
          <AppText variant="caption" color="darkBrown">
            Open
          </AppText>
        </View>
      </Pressable>

      <View style={styles.levelsPath}>
        {world.levels.map((level, index) => (
          <LevelNode
            key={level.id}
            level={level}
            isCurrentPosition={level.id === currentLevelId}
            showConnector={index < world.levels.length - 1}
            onPress={onSelectLevel}
          />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  worldCard: {
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  worldHeader: {
    borderRadius: radius.button,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  worldHeaderText: {
    flex: 1,
    gap: spacing.xs,
  },
  openPill: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pressed: {
    opacity: 0.88,
  },
  levelsPath: {
    gap: spacing.xs,
  },
});
