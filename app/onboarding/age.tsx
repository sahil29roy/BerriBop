import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AGE_OPTIONS } from '../../src/constants/onboarding';
import { colors, radius, shadows, spacing } from '../../src/constants/theme';
import { useOnboarding } from '../../src/hooks/useOnboarding';
import { validateAge } from '../../src/utils/onboardingValidation';

export default function AgeSelectionScreen() {
  const router = useRouter();
  const { age, setAge } = useOnboarding();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectAge = (selectedAge: number) => {
    setAge(selectedAge);
    setErrorMessage(null);
  };

  const handleContinue = () => {
    const validationError = validateAge(age);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    router.push('/onboarding/interests');
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <AppText variant="heading" color="darkBrown">
          How old are you?
        </AppText>
        <AppText variant="body" color="textSecondary">
          Choose your age so we can prepare suitable learning activities.
        </AppText>
      </View>

      <View style={styles.grid}>
        {AGE_OPTIONS.map((option) => {
          const isSelected = age === option;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityLabel={`Age ${option}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => handleSelectAge(option)}
              style={({ pressed }) => [
                styles.ageButton,
                isSelected ? styles.ageButtonSelected : styles.ageButtonUnselected,
                pressed && styles.pressed,
              ]}
            >
              <AppText variant="subheading" color="darkBrown">
                {option}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                years
              </AppText>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.componentSpacing,
    justifyContent: 'space-between',
  },
  ageButton: {
    width: '30%',
    minHeight: 78,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.componentSpacing,
    borderWidth: 2,
    ...shadows.sm,
  },
  ageButtonSelected: {
    backgroundColor: colors.sunshineYellow,
    borderColor: colors.darkBrown,
  },
  ageButtonUnselected: {
    backgroundColor: colors.white,
    borderColor: colors.border,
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
