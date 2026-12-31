import { Question } from '../types/content';
import { AnswerEvaluationResult, SubmittedAnswer } from '../types/exercise';

function getCorrectOptionLabel(question: Question): string {
  const option = question.options?.find(
    (opt) => opt.id === question.correctOptionId
  );
  return option?.label ?? '';
}

function buildFeedback(
  isCorrect: boolean,
  correctAnswerDisplay: string,
  explanation?: string
): AnswerEvaluationResult {
  return {
    isValid: true,
    isCorrect,
    correctAnswerDisplay,
    feedbackMessage: isCorrect
      ? "Awesome job! That's right!"
      : `Nice try! The right answer is: ${correctAnswerDisplay}`,
    explanation,
  };
}

export function evaluateAnswer(
  question: Question,
  submitted: SubmittedAnswer | undefined
): AnswerEvaluationResult {
  if (!submitted || submitted.type !== question.type) {
    return {
      isValid: false,
      isCorrect: false,
      correctAnswerDisplay: '',
      feedbackMessage: 'Please complete your answer before submitting.',
    };
  }

  switch (question.type) {
    case 'multiple_choice':
    case 'image_based': {
      if (
        submitted.type !== question.type ||
        !submitted.selectedOptionId.trim()
      ) {
        return {
          isValid: false,
          isCorrect: false,
          correctAnswerDisplay: '',
          feedbackMessage: 'Please choose an option before submitting.',
        };
      }
      const correctLabel = getCorrectOptionLabel(question);
      const isCorrect =
        submitted.selectedOptionId === question.correctOptionId;
      return buildFeedback(isCorrect, correctLabel, question.explanation);
    }

    case 'true_false': {
      if (submitted.type !== 'true_false') {
        return {
          isValid: false,
          isCorrect: false,
          correctAnswerDisplay: '',
          feedbackMessage: 'Please select True or False.',
        };
      }
      const correctBool = Boolean(question.correctBoolean);
      const correctLabel = correctBool ? 'True' : 'False';
      const isCorrect = submitted.selectedValue === correctBool;
      return buildFeedback(isCorrect, correctLabel, question.explanation);
    }

    case 'fill_in_blank': {
      if (submitted.type !== 'fill_in_blank' || !submitted.text.trim()) {
        return {
          isValid: false,
          isCorrect: false,
          correctAnswerDisplay: '',
          feedbackMessage: 'Please type a word in the blank.',
        };
      }
      const normalizedInput = submitted.text.trim().toLowerCase();
      const accepted = question.acceptedAnswers ?? [];
      const isCorrect = accepted.some(
        (ans) => ans.trim().toLowerCase() === normalizedInput
      );
      return buildFeedback(
        isCorrect,
        accepted[0] ?? '',
        question.explanation
      );
    }

    case 'match_following': {
      if (submitted.type !== 'match_following') {
        return {
          isValid: false,
          isCorrect: false,
          correctAnswerDisplay: '',
          feedbackMessage: 'Please match all items before submitting.',
        };
      }
      const pairs = question.pairs ?? [];
      const allMatched = pairs.every(
        (pair) => Boolean(submitted.matches[pair.id])
      );
      if (!allMatched) {
        return {
          isValid: false,
          isCorrect: false,
          correctAnswerDisplay: '',
          feedbackMessage: 'Please match every item before submitting.',
        };
      }
      const isCorrect = pairs.every(
        (pair) => submitted.matches[pair.id] === pair.right
      );
      const correctDisplay = pairs
        .map((pair) => `${pair.left} → ${pair.right}`)
        .join(', ');
      return buildFeedback(isCorrect, correctDisplay, question.explanation);
    }

    case 'word_ordering': {
      if (submitted.type !== 'word_ordering') {
        return {
          isValid: false,
          isCorrect: false,
          correctAnswerDisplay: '',
          feedbackMessage: 'Please arrange all words before submitting.',
        };
      }
      const correctOrder = question.correctOrder ?? [];
      if (submitted.orderedWords.length !== correctOrder.length) {
        return {
          isValid: false,
          isCorrect: false,
          correctAnswerDisplay: '',
          feedbackMessage: 'Please place all words in order before submitting.',
        };
      }
      const isCorrect = correctOrder.every(
        (word, index) => submitted.orderedWords[index] === word
      );
      return buildFeedback(
        isCorrect,
        correctOrder.join(' '),
        question.explanation
      );
    }
  }
}
