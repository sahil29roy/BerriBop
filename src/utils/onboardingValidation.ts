import {
  AssessmentLevel,
  AssessmentQuestion,
  AssessmentResult,
  LearningInterest,
} from '../types/onboarding';

export function validateAge(age: number | null): string | null {
  if (age === null || !Number.isInteger(age) || age < 4 || age > 12) {
    return 'Please choose your age to continue.';
  }

  return null;
}

export function validateInterests(interests: readonly LearningInterest[]): string | null {
  if (interests.length === 0) {
    return 'Please choose at least one activity you enjoy.';
  }

  return null;
}

export function validateQuestionAnswer(
  question: AssessmentQuestion,
  selectedIndex: number | undefined
): string | null {
  if (
    selectedIndex === undefined ||
    selectedIndex < 0 ||
    selectedIndex >= question.options.length
  ) {
    return 'Please pick an answer before continuing.';
  }

  return null;
}

export function validateAssessmentAnswers(
  questions: readonly AssessmentQuestion[],
  answers: Readonly<Record<string, number>>
): string | null {
  if (questions.length === 0) {
    return 'No assessment questions are available.';
  }

  for (const question of questions) {
    const error = validateQuestionAnswer(question, answers[question.id]);
    if (error) {
      return 'Please answer all questions before continuing.';
    }
  }

  return null;
}

export function calculateAssessmentResult(
  questions: readonly AssessmentQuestion[],
  answers: Readonly<Record<string, number>>
): AssessmentResult {
  let correctCount = 0;

  for (const question of questions) {
    if (answers[question.id] === question.correctIndex) {
      correctCount += 1;
    }
  }

  const totalCount = questions.length;
  let level: AssessmentLevel = 'Starter';

  if (totalCount > 0) {
    const ratio = correctCount / totalCount;
    if (ratio >= 0.85) {
      level = 'Adventurer';
    } else if (ratio >= 0.5) {
      level = 'Explorer';
    }
  }

  return {
    correctCount,
    totalCount,
    level,
  };
}

export function validateOnboardingSubmission(
  age: number | null,
  interests: readonly LearningInterest[],
  questions: readonly AssessmentQuestion[],
  answers: Readonly<Record<string, number>>
): string | null {
  return (
    validateAge(age) ??
    validateInterests(interests) ??
    validateAssessmentAnswers(questions, answers)
  );
}
