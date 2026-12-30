import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { colors, radius, shadows, spacing } from '../../src/constants/theme';
import { useOnboarding } from '../../src/hooks/useOnboarding';
import {
  validateAssessmentAnswers,
  validateQuestionAnswer,
} from '../../src/utils/onboardingValidation';

export default function InitialAssessmentScreen() {
  const router = useRouter();
  const { questions, answers, setAnswer } = useOnboarding();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isLastQuestion = currentIndex === questions.length - 1;
  const progressRatio =
    questions.length > 0 ? (currentIndex + 1) / questions.length : 0;

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) {
      return;
    }

    setAnswer(currentQuestion.id, optionIndex);
    setErrorMessage(null);
  };

  const handlePrevious = () => {
    setErrorMessage(null);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      return;
    }

    router.back();
  };

  const handleNext = () => {
    if (!currentQuestion) {
      return;
    }

    const questionError = validateQuestionAnswer(
      currentQuestion,
      answers[currentQuestion.id]
    );
    if (questionError) {
      setErrorMessage(questionError);
      return;
    }

    if (!isLastQuestion) {
      setErrorMessage(null);
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    const allError = validateAssessmentAnswers(questions, answers);
    if (allError) {
      setErrorMessage(allError);
      return;
    }

    router.push('/onboarding/review');
  };

  if (!currentQuestion) {
    return (
      <ScreenContainer contentContainerStyle={styles.container}>
        <AppText variant="body" color="darkBrown">
          No assessment questions available.
        </AppText>
      </ScreenContainer>
    );
  }

  const hasSelected = selectedOption !== undefined;
  const isCorrectSelection =
    hasSelected && selectedOption === currentQuestion.correctIndex;

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <AppText variant="heading" color="darkBrown">
          Let&apos;s See What You Know!
        </AppText>
        <AppText variant="body" color="textSecondary">
          Answer a few simple questions to get started.
        </AppText>
      </View>

      <View style={styles.progressSection}>
        <AppText variant="caption" color="darkBrown">
          Question {currentIndex + 1} of {questions.length}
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
        <AppText variant="subtitle" color="darkBrown">
          {currentQuestion.prompt}
        </AppText>

        <View style={styles.optionsGroup}>
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedOption === index;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => handleSelectOption(index)}
                style={({ pressed }) => [
                  styles.optionButton,
                  isSelected
                    ? styles.optionSelected
                    : styles.optionUnselected,
                  pressed && styles.pressed,
                ]}
              >
                <AppText variant="button" color="darkBrown">
                  {option}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {hasSelected ? (
          <View
            style={[
              styles.feedbackBanner,
              isCorrectSelection
                ? styles.feedbackPositive
                : styles.feedbackEncouraging,
            ]}
          >
            <AppText variant="caption" color="darkBrown" align="center">
              {isCorrectSelection
                ? 'Great job! Answer recorded.'
                : 'Nice try! Answer recorded.'}
            </AppText>
          </View>
        ) : null}
      </Card>

      {errorMessage ? (
        <Card backgroundColor={colors.sunshineYellow} style={styles.errorCard}>
          <AppText variant="caption" color="darkBrown" align="center">
            {errorMessage}
          </AppText>
        </Card>
      ) : null}

      <View style={styles.footer}>
        <Button
          label={currentIndex === 0 ? 'Back' : 'Previous'}
          variant="secondary"
          onPress={handlePrevious}
          style={styles.footerButton}
        />
        <Button
          label={isLastQuestion ? 'Continue' : 'Next'}
          variant="primary"
          onPress={handleNext}
          style={styles.footerButton}
        />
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
    gap: spacing.sm,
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
    gap: spacing.md,
    padding: spacing.lg,
  },
  optionsGroup: {
    gap: spacing.componentSpacing,
  },
  optionButton: {
    minHeight: 52,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.componentSpacing,
    justifyContent: 'center',
    borderWidth: 2,
    ...shadows.sm,
  },
  optionSelected: {
    backgroundColor: colors.skyBlue,
    borderColor: colors.darkBrown,
  },
  optionUnselected: {
    backgroundColor: colors.warmBackground,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.88,
  },
  feedbackBanner: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  feedbackPositive: {
    backgroundColor: colors.mintGreen,
  },
  feedbackEncouraging: {
    backgroundColor: colors.sunshineYellow,
  },
  errorCard: {
    padding: spacing.componentSpacing,
    borderWidth: 1,
    borderColor: colors.orange,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
    paddingBottom: spacing.sm,
  },
  footerButton: {
    flex: 1,
  },
});
