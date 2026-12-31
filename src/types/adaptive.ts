import { ContentDifficulty, LearningCategoryId } from './content';

export type TopicMasteryStatus =
  | 'not_started'
  | 'needs_practice'
  | 'developing'
  | 'mastered';

export interface TopicPerformance {
  topicId: string;
  categoryId: LearningCategoryId;
  totalAttempts: number;
  correctAttempts: number;
  incorrectAttempts: number;
  accuracy: number;
  currentDifficulty: ContentDifficulty;
  masteryStatus: TopicMasteryStatus;
  lastPracticedAt: string;
  revisionAttempts: number;
  nextRevisionAt: string;
}

export interface LearningRecommendation {
  lessonId: string;
  title: string;
  category: LearningCategoryId;
  difficulty: ContentDifficulty;
  reason: string;
}

export interface TopicPracticeSuggestion {
  topicId: string;
  topicTitle: string;
  categoryId: LearningCategoryId;
  accuracy: number;
  message: string;
  isOverdueRevision: boolean;
}

export interface AdaptiveDashboardSummary {
  recommendedLesson: LearningRecommendation | null;
  topicsToPractise: readonly TopicPracticeSuggestion[];
  suggestedRevision: TopicPracticeSuggestion | null;
  currentDifficulty: ContentDifficulty;
}
