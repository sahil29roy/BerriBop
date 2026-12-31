import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { Question } from '../../types/content';
import { SubmittedAnswer } from '../../types/exercise';
import { AppText } from '../ui/AppText';

interface TrueFalseQuestionProps {
  question: Question;
  answer: SubmittedAnswer | undefined;
  disabled: boolean;
  onChange: (answer: SubmittedAnswer) => void;
}

const TRUE_FALSE_OPTIONS: readonly { label: string; value: boolean }[] = [
  { label: 'True', value: true },
  { label: 'False', value: false },
];

export function TrueFalseQuestion({
  question,
  answer,
  disabled,
  onChange,
}: TrueFalseQuestionProps) {
  const selectedValue =
    answer?.type === 'true_false' ? answer.selectedValue : undefined;

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" color="darkBrown">
        {question.prompt}
      </AppText>

      <View style={styles.row}>
        {TRUE_FALSE_OPTIONS.map((option) => {
          const isSelected = selectedValue === option.value;
          return (
            <Pressable
              key={option.label}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected, disabled }}
              disabled={disabled}
              onPress={() =>
                onChange({ type: 'true_false', selectedValue: option.value })
              }
              style={({ pressed }) => [
                styles.optionButton,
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
  row: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
  },
  optionButton: {
    flex: 1,
    minHeight: 60,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    ...shadows.sm,
  },
  optionSelected: {
    backgroundColor: colors.mintGreen,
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
