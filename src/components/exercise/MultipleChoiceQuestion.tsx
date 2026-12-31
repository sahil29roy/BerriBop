import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { Question } from '../../types/content';
import { SubmittedAnswer } from '../../types/exercise';
import { AppText } from '../ui/AppText';

interface MultipleChoiceQuestionProps {
  question: Question;
  answer: SubmittedAnswer | undefined;
  disabled: boolean;
  onChange: (answer: SubmittedAnswer) => void;
}

export function MultipleChoiceQuestion({
  question,
  answer,
  disabled,
  onChange,
}: MultipleChoiceQuestionProps) {
  const selectedId =
    answer?.type === 'multiple_choice' ? answer.selectedOptionId : undefined;

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" color="darkBrown">
        {question.prompt}
      </AppText>

      <View style={styles.optionsList}>
        {(question.options ?? []).map((option) => {
          const isSelected = selectedId === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected, disabled }}
              disabled={disabled}
              onPress={() =>
                onChange({
                  type: 'multiple_choice',
                  selectedOptionId: option.id,
                })
              }
              style={({ pressed }) => [
                styles.optionCard,
                isSelected ? styles.optionSelected : styles.optionUnselected,
                pressed && !disabled && styles.pressed,
              ]}
            >
              <AppText variant="button" color="darkBrown">
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  optionsList: {
    gap: spacing.componentSpacing,
  },
  optionCard: {
    minHeight: 54,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.componentSpacing,
    justifyContent: 'center',
    borderWidth: 2,
    ...shadows.sm,
  },
  optionSelected: {
    backgroundColor: colors.sunshineYellow,
    borderColor: colors.darkBrown,
  },
  optionUnselected: {
    backgroundColor: colors.warmBackground,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.88,
  },
});
