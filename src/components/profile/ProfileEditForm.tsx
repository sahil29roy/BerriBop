import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { LEARNING_INTERESTS } from '../../constants/onboarding';
import { colors, radius, spacing, typography } from '../../constants/theme';
import { LearningInterest } from '../../types/onboarding';
import { ChildProfile } from '../../types/profile';
import { validateInterests } from '../../utils/onboardingValidation';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface ProfileEditFormProps {
  profile: ChildProfile;
  saving: boolean;
  onCancel: () => void;
  onSave: (displayName: string, interests: LearningInterest[]) => Promise<void>;
}

export function ProfileEditForm({
  profile,
  saving,
  onCancel,
  onSave,
}: ProfileEditFormProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [selectedInterests, setSelectedInterests] = useState<LearningInterest[]>(
    profile.interests
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleToggleInterest = (interest: LearningInterest) => {
    setValidationError(null);
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  };

  const handleSubmit = async () => {
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setValidationError('Please enter a nickname.');
      return;
    }

    const interestsError = validateInterests(selectedInterests);
    if (interestsError) {
      setValidationError(interestsError);
      return;
    }

    setValidationError(null);
    await onSave(trimmedName, selectedInterests);
  };

  return (
    <View style={styles.container}>
      <Card style={styles.formCard}>
        <View style={styles.field}>
          <AppText variant="caption" color="textSecondary">
            Nickname
          </AppText>
          <TextInput
            value={displayName}
            onChangeText={(text) => {
              setDisplayName(text);
              setValidationError(null);
            }}
            placeholder="Enter your nickname"
            placeholderTextColor={colors.secondaryText}
            maxLength={24}
            style={styles.input}
            editable={!saving}
          />
        </View>

        <View style={styles.field}>
          <AppText variant="caption" color="textSecondary">
            Learning Interests
          </AppText>
          <View style={styles.chipsWrap}>
            {LEARNING_INTERESTS.map((interest) => {
              const isSelected = selectedInterests.includes(interest);
              return (
                <Pressable
                  key={interest}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => handleToggleInterest(interest)}
                  disabled={saving}
                  style={[
                    styles.chip,
                    isSelected ? styles.chipSelected : styles.chipUnselected,
                  ]}
                >
                  <AppText variant="caption" color="darkBrown">
                    {interest}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Card>

      {validationError ? (
        <Card backgroundColor={colors.sunshineYellow} style={styles.errorCard}>
          <AppText variant="caption" color="darkBrown" align="center">
            {validationError}
          </AppText>
        </Card>
      ) : null}

      <View style={styles.actions}>
        <Button
          label="Cancel"
          variant="secondary"
          onPress={onCancel}
          disabled={saving}
          style={styles.actionButton}
        />
        <Button
          label="Save Changes"
          variant="primary"
          onPress={handleSubmit}
          loading={saving}
          disabled={saving}
          style={styles.actionButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  formCard: {
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  field: {
    gap: spacing.sm,
  },
  input: {
    ...typography.variants.body,
    color: colors.darkBrown,
    backgroundColor: colors.warmBackground,
    borderRadius: radius.input,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.componentSpacing,
    minHeight: 48,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 2,
  },
  chipSelected: {
    backgroundColor: colors.mintGreen,
    borderColor: colors.darkBrown,
  },
  chipUnselected: {
    backgroundColor: colors.warmBackground,
    borderColor: colors.border,
  },
  errorCard: {
    padding: spacing.componentSpacing,
    borderWidth: 1,
    borderColor: colors.orange,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
  },
  actionButton: {
    flex: 1,
  },
});
