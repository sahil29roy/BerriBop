import { Pressable, StyleSheet, View } from 'react-native';
import { LEARNING_WORLDS } from '../../constants/worlds';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { AppText } from '../ui/AppText';

interface CategoryShortcutsProps {
  onSelectWorld: (worldId: string) => void;
}

export function CategoryShortcuts({ onSelectWorld }: CategoryShortcutsProps) {
  return (
    <View style={styles.section}>
      <AppText variant="subtitle" color="darkBrown">
        Learning Categories
      </AppText>

      <View style={styles.grid}>
        {LEARNING_WORLDS.map((world) => (
          <Pressable
            key={world.id}
            accessibilityRole="button"
            accessibilityLabel={`${world.category} category`}
            onPress={() => onSelectWorld(world.id)}
            style={({ pressed }) => [
              styles.tile,
              { backgroundColor: world.accentColor },
              pressed && styles.pressed,
            ]}
          >
            <AppText variant="button" color="darkBrown">
              {world.category}
            </AppText>
            <AppText variant="caption" color="darkBrown">
              Explore
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.componentSpacing,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.componentSpacing,
    justifyContent: 'space-between',
  },
  tile: {
    width: '48%',
    minHeight: 72,
    borderRadius: radius.card,
    padding: spacing.md,
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: colors.darkBrown,
    ...shadows.sm,
  },
  pressed: {
    opacity: 0.88,
  },
});
