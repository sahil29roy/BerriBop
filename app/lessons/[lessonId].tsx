import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ExerciseContainer } from '../../src/components/exercise/ExerciseContainer';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { colors, spacing } from '../../src/constants/theme';
import {
  getExercisesByLesson,
  getLessonById,
  getQuestionsByExercise,
} from '../../src/services/contentService';

export default function LessonScreen() {
  const router = useRouter();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();

  const lesson = lessonId ? getLessonById(lessonId) : undefined;
  const exercises = lesson ? getExercisesByLesson(lesson.id) : [];
  const activeExercise = exercises[0];
  const questions = activeExercise
    ? getQuestionsByExercise(activeExercise.id)
    : [];

  if (lesson && activeExercise && questions.length > 0) {
    return (
      <ExerciseContainer
        exercise={activeExercise}
        questions={questions}
        onExit={() => router.back()}
      />
    );
  }

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <Card backgroundColor={colors.mintGreen} style={styles.card}>
        <AppText variant="caption" color="darkBrown">
          Learning Activity
        </AppText>
        <AppText variant="heading" color="darkBrown">
          {lesson ? lesson.title : 'Lesson Unavailable'}
        </AppText>
        <AppText variant="body" color="darkBrown">
          This level does not have an active exercise yet.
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
