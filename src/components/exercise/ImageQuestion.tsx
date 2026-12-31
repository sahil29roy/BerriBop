import { Image, Pressable, StyleSheet, View } from 'react-native';
import { assets } from '../../constants/assets';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { Question } from '../../types/content';
import { SubmittedAnswer } from '../../types/exercise';
import { AppText } from '../ui/AppText';

interface ImageQuestionProps {
  question: Question;
  answer: SubmittedAnswer | undefined;
  disabled: boolean;
  onChange: (answer: SubmittedAnswer) => void;
}

export function ImageQuestion({
  question,
  answer,
  disabled,
  onChange,
}: ImageQuestionProps) {
  const selectedId =
    answer?.type === 'image_based' ? answer.selectedOptionId : undefined;
  const imageSource = question.imageKey
    ? assets.mascots[question.imageKey]
    : undefined;

  return (
    <View style={styles.container}>
      {imageSource ? (
        <View style={styles.imageFrame}>
          <Image
            source={imageSource}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel={question.prompt}
          />
        </View>
      ) : null}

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
                onChange({ type: 'image_based', selectedOptionId: option.id })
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
  imageFrame: {
    backgroundColor: colors.mintGreen,
    borderRadius: radius.card,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: 140,
    height: 140,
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
