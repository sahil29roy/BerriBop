import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { getLevelById } from '../../src/constants/worlds';
import { colors, spacing } from '../../src/constants/theme';

export default function LessonScreen() {
  const router = useRouter();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const match = lessonId ? getLevelById(lessonId) : undefined;

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <Card backgroundColor={colors.mintGreen} style={styles.card}>
        <AppText variant="caption" color="darkBrown">
          {match ? match.world.name : 'Learning Activity'}
        </AppText>
        <AppText variant="heading" color="darkBrown">
          {match ? match.level.title : lessonId ?? 'Lesson'}
        </AppText>
        <AppText variant="body" color="darkBrown">
          This level is ready for future learning activities.
        </AppText>
      </Card>

      <Button label="Back" variant="primary" onPress={() => router.back()} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    gap: spacing.lg,
  },
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
  },
});
