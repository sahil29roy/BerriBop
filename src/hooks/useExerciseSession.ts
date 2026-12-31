import { useCallback, useMemo, useState } from 'react';
import { evaluateAnswer } from '../services/answerEvaluationService';
import { Question } from '../types/content';
import {
  AnswerEvaluationResult,
  ExerciseProgressState,
  SubmittedAnswer,
} from '../types/exercise';

export function useExerciseSession(questions: readonly Question[]) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, SubmittedAnswer>>({});
  const [evaluations, setEvaluations] = useState<
    Record<string, AnswerEvaluationResult>
  >({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;
  const currentEvaluation = currentQuestion
    ? evaluations[currentQuestion.id]
    : undefined;

  const selectAnswer = useCallback(
    (questionId: string, answer: SubmittedAnswer) => {
      if (evaluations[questionId]) {
        return;
      }
      setValidationError(null);
      setAnswers((prev) => ({
        ...prev,
        [questionId]: answer,
      }));
    },
    [evaluations]
  );

  const submitCurrentAnswer = useCallback(() => {
    if (!currentQuestion || evaluations[currentQuestion.id]) {
      return;
    }

    const result = evaluateAnswer(currentQuestion, answers[currentQuestion.id]);
    if (!result.isValid) {
      setValidationError(result.feedbackMessage);
      return;
    }

    setValidationError(null);
    setEvaluations((prev) => ({
      ...prev,
      [currentQuestion.id]: result,
    }));
  }, [answers, currentQuestion, evaluations]);

  const goToNext = useCallback(() => {
    setValidationError(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }
    setCompleted(true);
  }, [currentIndex, questions.length]);

  const goToPrevious = useCallback(() => {
    setValidationError(null);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const restart = useCallback(() => {
    setCurrentIndex(0);
    setAnswers({});
    setEvaluations({});
    setValidationError(null);
    setCompleted(false);
  }, []);

  const progress = useMemo<ExerciseProgressState>(() => {
    const totalQuestions = questions.length;
    const evaluationList = Object.values(evaluations);
    const answeredCount = evaluationList.length;
    const correctCount = evaluationList.filter((item) => item.isCorrect).length;
    const incorrectCount = answeredCount - correctCount;
    const percentage =
      totalQuestions > 0
        ? Math.round((correctCount / totalQuestions) * 100)
        : 0;

    return {
      currentIndex,
      totalQuestions,
      answeredCount,
      correctCount,
      incorrectCount,
      completed,
      percentage,
    };
  }, [completed, currentIndex, evaluations, questions.length]);

  return {
    currentQuestion,
    currentAnswer,
    currentEvaluation,
    validationError,
    progress,
    selectAnswer,
    submitCurrentAnswer,
    goToNext,
    goToPrevious,
    restart,
  };
}
