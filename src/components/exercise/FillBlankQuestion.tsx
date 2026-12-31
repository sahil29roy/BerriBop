import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../constants/theme';
import { Question } from '../../types/content';
import { SubmittedAnswer } from '../../types/exercise';
import { AppText } from '../ui/AppText';

interface FillBlankQuestionProps {
  question: Question;
  answer: SubmittedAnswer | undefined;
  disabled: boolean;
  onChange: (answer: SubmittedAnswer) => void;
}

export function FillBlankQuestion({
  question,
  answer,
  disabled,
  onChange,
}: FillBlankQuestionProps) {
  const currentText = answer?.type === 'fill_in_blank' ? answer.text : '';

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" color="darkBrown">
        {question.prompt}
      </AppText>

      {question.sentenceTemplate ? (
        <View style={styles.sentenceBox}>
          <AppText variant="body" color="darkBrown">
            {question.sentenceTemplate}
          </AppText>
        </View>
      ) : null}

      <TextInput
        value={currentText}
        onChangeText={(text) => onChange({ type: 'fill_in_blank', text })}
        placeholder="Type your answer here"
        placeholderTextColor={colors.secondaryText}
        editable={!disabled}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  sentenceBox: {
    backgroundColor: colors.warmBackground,
    borderRadius: radius.button,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    ...typography.variants.body,
    color: colors.darkBrown,
    backgroundColor: colors.white,
    borderRadius: radius.input,
    borderWidth: 2,
    borderColor: colors.skyBlue,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.componentSpacing,
    minHeight: 52,
  },
});
