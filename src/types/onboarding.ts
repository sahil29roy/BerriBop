export type LearningInterest =
  | 'Vocabulary'
  | 'Grammar'
  | 'Reading'
  | 'Writing'
  | 'Listening'
  | 'Speaking'
  | 'Phonics';

export type AssessmentLevel = 'Starter' | 'Explorer' | 'Adventurer';

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
}

export interface AssessmentResult {
  correctCount: number;
  totalCount: number;
  level: AssessmentLevel;
}

export interface OnboardingData {
  age: number;
  interests: LearningInterest[];
  assessmentResult: AssessmentResult;
  completed: boolean;
}
