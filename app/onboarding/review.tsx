import { useRef, useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { assets } from '../../src/constants/assets';
import { colors, radius, shadows, spacing } from '../../src/constants/theme';
import { useOnboarding } from '../../src/hooks/useOnboarding';
import { createChildProfile } from '../../src/repositories/childProfileRepository';
import { saveOnboardingProfile } from '../../src/services/onboardingRepository';
import { validateOnboardingSubmission } from '../../src/utils/onboardingValidation';

export default function ReviewAndConfirmationScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { age, interests, questions, answers, assessmentResult } =
    useOnboarding();

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);

  const mascotSize = Math.min(width * 0.28, 110);

  const handleStartLearning = async () => {
    if (isSubmittingRef.current || isSaving) {
      return;
    }

    const validationError = validateOnboardingSubmission(
      age,
      interests,
      questions,
      answers
    );
    if (validationError || age === null) {
      setErrorMessage(
        validationError ?? 'Please complete all onboarding steps before continuing.'
      );
      return;
    }

    isSubmittingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      await saveOnboardingProfile({
        age,
        interests,
        assessmentResult,
        completed: true,
      });

      await createChildProfile({
        age,
        interests,
      });

      router.replace('/(tabs)/home');
    } catch (error: unknown) {
      console.error('Failed to save onboarding profile:', error);
      setErrorMessage('Could not save your setup. Please try again.');
      isSubmittingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.mascotBadge}>
          <Image
            source={assets.mascots.bear}
            style={{ width: mascotSize, height: mascotSize }}
            resizeMode="contain"
            accessibilityLabel="BerriBop bear mascot"
          />
        </View>
        <AppText variant="heading" color="darkBrown" align="center">
          Your Adventure Is Ready!
        </AppText>
      </View>

      <View style={styles.summaryList}>
        <Card style={styles.summaryCard}>
          <AppText variant="caption" color="textSecondary">
            Selected Age
          </AppText>
          <AppText variant="subtitle" color="darkBrown">
            {age !== null ? `${age} years old` : 'Not selected'}
          </AppText>
        </Card>

        <Card style={styles.summaryCard}>
          <AppText variant="caption" color="textSecondary">
            Learning Interests
          </AppText>
          <AppText variant="body" color="darkBrown">
            {interests.length > 0 ? interests.join(', ') : 'None selected'}
          </AppText>
        </Card>

        <Card backgroundColor={colors.mintGreen} style={styles.summaryCard}>
          <AppText variant="caption" color="darkBrown">
            Initial Assessment Result
          </AppText>
          <AppText variant="subtitle" color="darkBrown">
            {assessmentResult.level}
          </AppText>
          <AppText variant="body" color="darkBrown">
            {assessmentResult.correctCount} of {assessmentResult.totalCount}{' '}
            questions answered correctly
          </AppText>
        </Card>
      </View>

      {errorMessage ? (
        <Card backgroundColor={colors.sunshineYellow} style={styles.errorCard}>
          <AppText variant="caption" color="darkBrown" align="center">
            {errorMessage}
          </AppText>
        </Card>
      ) : null}

      <View style={styles.footer}>
        <Button
          label="Back"
          variant="secondary"
          onPress={() => router.back()}
          disabled={isSaving}
          style={styles.backButton}
        />
        <Button
          label="Start Learning"
          variant="primary"
          onPress={handleStartLearning}
          loading={isSaving}
          disabled={isSaving}
          style={styles.startButton}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  header: {
    alignItems: 'center',
    gap: spacing.md,
  },
  mascotBadge: {
    backgroundColor: colors.sunshineYellow,
    borderRadius: radius.pill,
    padding: spacing.md,
    ...shadows.sm,
  },
  summaryList: {
    gap: spacing.componentSpacing,
  },
  summaryCard: {
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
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
  backButton: {
    flex: 1,
  },
  startButton: {
    flex: 2,
  },
});
