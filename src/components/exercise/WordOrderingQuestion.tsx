import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { Question } from '../../types/content';
import { SubmittedAnswer } from '../../types/exercise';
import { AppText } from '../ui/AppText';

interface WordOrderingQuestionProps {
  question: Question;
  answer: SubmittedAnswer | undefined;
  disabled: boolean;
  onChange: (answer: SubmittedAnswer) => void;
}

export function WordOrderingQuestion({
  question,
  answer,
  disabled,
  onChange,
}: WordOrderingQuestionProps) {
  const shuffledWords = question.shuffledWords ?? [];
  const orderedWords =
    answer?.type === 'word_ordering' ? answer.orderedWords : [];

  const handleAddWord = (word: string) => {
    if (disabled) {
      return;
    }
    onChange({
      type: 'word_ordering',
      orderedWords: [...orderedWords, word],
    });
  };

  const handleRemoveWordAt = (indexToRemove: number) => {
    if (disabled) {
      return;
    }
    onChange({
      type: 'word_ordering',
      orderedWords: orderedWords.filter((_, idx) => idx !== indexToRemove),
    });
  };

  const availableWords = shuffledWords.filter((word) => {
    const totalCount = shuffledWords.filter((w) => w === word).length;
    const usedCount = orderedWords.filter((w) => w === word).length;
    return usedCount < totalCount;
  });

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" color="darkBrown">
        {question.prompt}
      </AppText>

      <View style={styles.sentenceTray}>
        {orderedWords.length === 0 ? (
          <AppText variant="caption" color="textSecondary">
            Tap words below to build your sentence
          </AppText>
        ) : (
          orderedWords.map((word, index) => (
            <Pressable
              key={`${word}-${index}`}
              disabled={disabled}
              onPress={() => handleRemoveWordAt(index)}
              style={styles.placedChip}
            >
              <AppText variant="button" color="darkBrown">
                {word}
              </AppText>
            </Pressable>
          ))
        )}
      </View>

      <View style={styles.wordBank}>
        {availableWords.map((word, index) => (
          <Pressable
            key={`${word}-${index}`}
            disabled={disabled}
            onPress={() => handleAddWord(word)}
            style={styles.bankChip}
          >
            <AppText variant="button" color="darkBrown">
              {word}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  sentenceTray: {
    minHeight: 68,
    borderRadius: radius.card,
    backgroundColor: colors.warmBackground,
    borderWidth: 2,
    borderColor: colors.skyBlue,
    padding: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  wordBank: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  placedChip: {
    backgroundColor: colors.sunshineYellow,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 2,
    borderColor: colors.darkBrown,
  },
  bankChip: {
    backgroundColor: colors.white,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.sm,
  },
});
