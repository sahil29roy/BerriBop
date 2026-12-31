import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../../constants/theme';
import { Question } from '../../types/content';
import { SubmittedAnswer } from '../../types/exercise';
import { AppText } from '../ui/AppText';

interface MatchingQuestionProps {
  question: Question;
  answer: SubmittedAnswer | undefined;
  disabled: boolean;
  onChange: (answer: SubmittedAnswer) => void;
}

export function MatchingQuestion({
  question,
  answer,
  disabled,
  onChange,
}: MatchingQuestionProps) {
  const pairs = useMemo(() => question.pairs ?? [], [question.pairs]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);

  const rightOptions = useMemo(() => {
    const rights = pairs.map((pair) => pair.right);
    return [...rights].sort((a, b) => a.localeCompare(b));
  }, [pairs]);

  const currentMatches = useMemo<Record<string, string>>(
    () => (answer?.type === 'match_following' ? answer.matches : {}),
    [answer]
  );

  const handleSelectRight = (rightValue: string) => {
    if (disabled || !selectedLeftId) {
      return;
    }

    const nextMatches: Record<string, string> = { ...currentMatches };
    for (const key of Object.keys(nextMatches)) {
      if (nextMatches[key] === rightValue) {
        delete nextMatches[key];
      }
    }
    nextMatches[selectedLeftId] = rightValue;

    onChange({ type: 'match_following', matches: nextMatches });
    setSelectedLeftId(null);
  };

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" color="darkBrown">
        {question.prompt}
      </AppText>
      <AppText variant="caption" color="textSecondary">
        Tap an item on the left, then tap its match on the right.
      </AppText>

      <View style={styles.columns}>
        <View style={styles.column}>
          {pairs.map((pair) => {
            const isSelected = selectedLeftId === pair.id;
            const matchedRight = currentMatches[pair.id];
            return (
              <Pressable
                key={pair.id}
                disabled={disabled}
                onPress={() => setSelectedLeftId(pair.id)}
                style={[
                  styles.itemCard,
                  isSelected
                    ? styles.leftSelected
                    : matchedRight
                      ? styles.leftMatched
                      : styles.itemDefault,
                ]}
              >
                <AppText variant="button" color="darkBrown">
                  {pair.left}
                </AppText>
                {matchedRight ? (
                  <AppText variant="caption" color="darkBrown">
                    → {matchedRight}
                  </AppText>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.column}>
          {rightOptions.map((rightValue) => {
            const isUsed = Object.values(currentMatches).includes(rightValue);
            return (
              <Pressable
                key={rightValue}
                disabled={disabled || !selectedLeftId}
                onPress={() => handleSelectRight(rightValue)}
                style={[
                  styles.itemCard,
                  isUsed ? styles.rightUsed : styles.itemDefault,
                ]}
              >
                <AppText variant="button" color="darkBrown">
                  {rightValue}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  columns: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
  },
  column: {
    flex: 1,
    gap: spacing.sm,
  },
  itemCard: {
    minHeight: 54,
    borderRadius: radius.button,
    padding: spacing.sm,
    justifyContent: 'center',
    borderWidth: 2,
    ...shadows.sm,
  },
  itemDefault: {
    backgroundColor: colors.warmBackground,
    borderColor: colors.border,
  },
  leftSelected: {
    backgroundColor: colors.sunshineYellow,
    borderColor: colors.darkBrown,
  },
  leftMatched: {
    backgroundColor: colors.mintGreen,
    borderColor: colors.green,
  },
  rightUsed: {
    backgroundColor: colors.skyBlue,
    borderColor: colors.darkBrown,
  },
});
