import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { LEARNING_INTERESTS } from '../../src/constants/onboarding';
import { colors, radius, shadows, spacing } from '../../src/constants/theme';
import { useOnboarding } from '../../src/hooks/useOnboarding';
import { LearningInterest } from '../../src/types/onboarding';
import { validateInterests } from '../../src/utils/onboardingValidation';

export default function LearningPreferencesScreen() {
  const router = useRouter();
  const { interests, toggleInterest } = useOnboarding();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleToggle = (interest: LearningInterest) => {
    toggleInterest(interest);
    setErrorMessage(null);
  };

  const handleContinue = () => {
    const validationError = validateInterests(interests);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    router.push('/onboarding/assessment');
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <AppText variant="heading" color="darkBrown">
          What would you like to learn?
        </AppText>
        <AppText variant="body" color="textSecondary">
          Choose the activities you enjoy!
        </AppText>
      </View>

      <View style={styles.optionsList}>
        {LEARNING_INTERESTS.map((interest) => {
          const isSelected = interests.includes(interest);
          return (
            <Pressable
              key={interest}
              accessibilityRole="checkbox"
              accessibilityLabel={interest}
              accessibilityState={{ checked: isSelected }}
              onPress={() => handleToggle(interest)}
              style={({ pressed }) => [
                styles.optionChip,
                isSelected ? styles.optionSelected : styles.optionUnselected,
                pressed && styles.pressed,
              ]}
            >
              <AppText variant="button" color="darkBrown">
                {interest}
              </AppText>
              <View
                style={[
                  styles.indicator,
                  isSelected
                    ? styles.indicatorSelected
                    : styles.indicatorUnselected,
                ]}
              >
                <AppText variant="caption" color="darkBrown">
                  {isSelected ? '✓' : '+'}
                </AppText>
              </View>
            </Pressable>
          );
        })}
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
          style={styles.footerButton}
        />
        <Button
          label="Continue"
          variant="primary"
          onPress={handleContinue}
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
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
  },
  optionsList: {
    gap: spacing.componentSpacing,
  },
  optionChip: {
    minHeight: 56,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.componentSpacing,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    ...shadows.sm,
  },
  optionSelected: {
    backgroundColor: colors.mintGreen,
    borderColor: colors.darkBrown,
  },
  optionUnselected: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  indicator: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorSelected: {
    backgroundColor: colors.sunshineYellow,
  },
  indicatorUnselected: {
    backgroundColor: colors.warmBackground,
  },
  pressed: {
    opacity: 0.88,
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
