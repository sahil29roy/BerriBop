import { Image, StyleSheet, View } from 'react-native';
import { assets } from '../../constants/assets';
import { colors, radius, spacing } from '../../constants/theme';
import { useExerciseSession } from '../../hooks/useExerciseSession';
import { Exercise, Question } from '../../types/content';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ScreenContainer } from '../ui/ScreenContainer';
import { QuestionRenderer } from './QuestionRenderer';

interface ExerciseContainerProps {
  exercise: Exercise;
  questions: readonly Question[];
  onComplete?: (summary: {
    correctCount: number;
    totalQuestions: number;
  }) => void;
  onExit: () => void;
}

export function ExerciseContainer({
  exercise,
  questions,
  onComplete,
  onExit,
}: ExerciseContainerProps) {
  const {
    currentQuestion,
    currentAnswer,
    currentEvaluation,
    validationError,
    progress,
    selectAnswer,
    submitCurrentAnswer,
    goToNext,
    goToPrevious,
    restart,
  } = useExerciseSession(questions);

  if (progress.completed) {
    return (
      <ScreenContainer scrollable contentContainerStyle={styles.container}>
        <View style={styles.resultHeader}>
          <View style={styles.mascotBadge}>
            <Image
              source={assets.mascots.bear}
              style={styles.mascot}
              resizeMode="contain"
              accessibilityLabel="BerriBop bear mascot"
            />
          </View>
          <AppText variant="heading" color="darkBrown" align="center">
            Exercise Complete!
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            Great effort on {exercise.title}!
          </AppText>
        </View>

        <Card backgroundColor={colors.mintGreen} style={styles.resultCard}>
          <AppText variant="subheading" color="darkBrown" align="center">
            Score: {progress.percentage}%
          </AppText>
          <AppText variant="body" color="darkBrown" align="center">
            Total Questions: {progress.totalQuestions}
          </AppText>
          <AppText variant="body" color="darkBrown" align="center">
            Correct Answers: {progress.correctCount}
          </AppText>
          <AppText variant="body" color="darkBrown" align="center">
            Incorrect Answers: {progress.incorrectCount}
          </AppText>
        </Card>

        <View style={styles.footer}>
          <Button
            label="Try Again"
            variant="secondary"
            onPress={restart}
            style={styles.footerButton}
          />
          <Button
            label="Done"
            variant="primary"
            onPress={onExit}
            style={styles.footerButton}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (!currentQuestion) {
    return (
      <ScreenContainer contentContainerStyle={styles.container}>
        <Card>
          <AppText variant="body" color="darkBrown" align="center">
            No questions are available in this exercise yet.
          </AppText>
        </Card>
        <Button label="Back" variant="primary" onPress={onExit} />
      </ScreenContainer>
    );
  }

  const progressRatio =
    progress.totalQuestions > 0
      ? (progress.currentIndex + 1) / progress.totalQuestions
      : 0;
  const isLastQuestion = progress.currentIndex === progress.totalQuestions - 1;
  const isSubmitted = Boolean(currentEvaluation);

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <AppText variant="subheading" color="darkBrown">
          {exercise.title}
        </AppText>
        {exercise.instructions ? (
          <AppText variant="caption" color="textSecondary">
            {exercise.instructions}
          </AppText>
        ) : null}
      </View>

      <View style={styles.progressSection}>
        <AppText variant="caption" color="darkBrown">
          Question {progress.currentIndex + 1} of {progress.totalQuestions}
        </AppText>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(progressRatio * 100)}%` },
            ]}
          />
        </View>
      </View>

      <Card style={styles.questionCard}>
        <QuestionRenderer
          question={currentQuestion}
          answer={currentAnswer}
          disabled={isSubmitted}
          onChange={(answer) => selectAnswer(currentQuestion.id, answer)}
        />
      </Card>

      {validationError ? (
        <Card backgroundColor={colors.sunshineYellow} style={styles.feedbackCard}>
          <AppText variant="caption" color="darkBrown" align="center">
            {validationError}
          </AppText>
        </Card>
      ) : null}

      {currentEvaluation ? (
        <Card
          backgroundColor={
            currentEvaluation.isCorrect
              ? colors.mintGreen
              : colors.sunshineYellow
          }
          style={styles.feedbackCard}
        >
          <View accessibilityLiveRegion="polite">
            <AppText variant="button" color="darkBrown">
              {currentEvaluation.isCorrect ? '✓ ' : '• '}
              {currentEvaluation.feedbackMessage}
            </AppText>
            {currentEvaluation.explanation ? (
              <AppText variant="caption" color="darkBrown">
                {currentEvaluation.explanation}
              </AppText>
            ) : null}
          </View>
        </Card>
      ) : null}

      <View style={styles.footer}>
        <Button
          label={progress.currentIndex === 0 ? 'Exit' : 'Previous'}
          variant="secondary"
          onPress={progress.currentIndex === 0 ? onExit : goToPrevious}
          style={styles.footerButton}
        />
        {!isSubmitted ? (
          <Button
            label="Submit Answer"
            variant="primary"
            onPress={submitCurrentAnswer}
            style={styles.footerButton}
          />
        ) : (
          <Button
            label={isLastQuestion ? 'Finish' : 'Next'}
            variant="primary"
            onPress={() => {
              if (isLastQuestion && onComplete) {
                onComplete({
                  correctCount: progress.correctCount,
                  totalQuestions: progress.totalQuestions,
                });
              }
              goToNext();
            }}
            style={styles.footerButton}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  header: {
    gap: spacing.xs,
  },
  progressSection: {
    gap: spacing.xs,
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
  questionCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  feedbackCard: {
    gap: spacing.xs,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.darkBrown,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
    paddingBottom: spacing.sm,
  },
  footerButton: {
    flex: 1,
  },
  resultHeader: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  mascotBadge: {
    backgroundColor: colors.sunshineYellow,
    borderRadius: radius.pill,
    padding: spacing.md,
  },
  mascot: {
    width: 96,
    height: 96,
  },
  resultCard: {
    gap: spacing.sm,
    padding: spacing.lg,
  },
});
