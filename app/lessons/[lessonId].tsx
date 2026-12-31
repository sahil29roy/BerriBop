import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ExerciseContainer } from '../../src/components/exercise/ExerciseContainer';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { VOCABULARY_ITEMS } from '../../src/constants/moduleContent';
import { colors, spacing } from '../../src/constants/theme';
import {
  recordModuleProgress,
  recordVocabularyPracticeAttempt,
} from '../../src/repositories/learningProgressRepository';
import { recordExerciseAttempt } from '../../src/repositories/settingsRepository';
import { recordLearningPerformance } from '../../src/services/adaptiveLearningService';
import {
  getExercisesByLesson,
  getLessonById,
  getQuestionsByExercise,
} from '../../src/services/contentService';
import { getLocalDateKey } from '../../src/repositories/gamificationRepository';
import { processQualifyingActivity } from '../../src/services/gamificationService';
import { ModuleProgressType } from '../../src/types/modules';

const MODULE_CATEGORIES: readonly ModuleProgressType[] = [
  'grammar',
  'reading',
  'writing',
  'listening',
  'speaking',
  'phonics',
];

export default function LessonScreen() {
  const router = useRouter();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();

  const lesson = lessonId ? getLessonById(lessonId) : undefined;
  const exercises = lesson ? getExercisesByLesson(lesson.id) : [];
  const activeExercise = exercises[0];
  const questions = activeExercise
    ? getQuestionsByExercise(activeExercise.id)
    : [];

  const handleExerciseComplete = (summary: {
    correctCount: number;
    totalQuestions: number;
  }) => {
    if (!lesson) {
      return;
    }

    if ((MODULE_CATEGORIES as readonly string[]).includes(lesson.category)) {
      recordModuleProgress(
        lesson.category as ModuleProgressType,
        lesson.id,
        summary.correctCount,
        summary.totalQuestions
      ).catch((err: unknown) => {
        console.error('Failed to record module progress:', err);
      });
    } else if (lesson.category === 'vocabulary') {
      const passed =
        summary.totalQuestions > 0 &&
        summary.correctCount * 2 >= summary.totalQuestions;
      const relatedWords = VOCABULARY_ITEMS.filter(
        (item) => item.practiceLessonId === lesson.id
      );
      for (const word of relatedWords) {
        recordVocabularyPracticeAttempt(word.id, passed).catch(
          (err: unknown) => {
            console.error('Failed to record vocabulary mastery:', err);
          }
        );
      }
    }

    recordExerciseAttempt({
      lessonId: lesson.id,
      exerciseId: activeExercise.id,
      correctCount: summary.correctCount,
      totalCount: summary.totalQuestions,
    }).catch((err: unknown) => {
      console.error('Failed to record exercise attempt:', err);
    });

    recordLearningPerformance({
      categoryId: lesson.category,
      topicId: lesson.topicId,
      correctCount: summary.correctCount,
      totalCount: summary.totalQuestions,
    }).catch((err: unknown) => {
      console.error('Failed to record adaptive performance:', err);
    });

    const dateKey = getLocalDateKey();
    processQualifyingActivity({
      eventKey: `lesson:${lesson.id}:${dateKey}`,
      categoryId: lesson.category,
      reason: `Completed ${lesson.title}`,
    }).catch((err: unknown) => {
      console.error('Failed to process gamification rewards:', err);
    });
  };

  if (lesson && activeExercise && questions.length > 0) {
    return (
      <ExerciseContainer
        exercise={activeExercise}
        questions={questions}
        onComplete={handleExerciseComplete}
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
