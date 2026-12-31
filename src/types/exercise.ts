export type SubmittedAnswer =
  | { type: 'multiple_choice'; selectedOptionId: string }
  | { type: 'true_false'; selectedValue: boolean }
  | { type: 'fill_in_blank'; text: string }
  | { type: 'match_following'; matches: Record<string, string> }
  | { type: 'word_ordering'; orderedWords: string[] }
  | { type: 'image_based'; selectedOptionId: string };

export interface AnswerEvaluationResult {
  isValid: boolean;
  isCorrect: boolean;
  correctAnswerDisplay: string;
  feedbackMessage: string;
  explanation?: string;
}

export interface ExerciseProgressState {
  currentIndex: number;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  incorrectCount: number;
  completed: boolean;
  percentage: number;
}
