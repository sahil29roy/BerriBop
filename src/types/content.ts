export type LearningCategoryId =
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'writing'
  | 'listening'
  | 'speaking'
  | 'phonics';

export type ContentDifficulty = 'easy' | 'medium' | 'hard';

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_in_blank'
  | 'match_following'
  | 'word_ordering'
  | 'image_based';

export type ImageAssetKey = 'bear' | 'parrot';

export interface LearningCategory {
  id: LearningCategoryId;
  name: string;
  description: string;
  displayOrder: number;
  worldId: string;
}

export interface World {
  id: string;
  categoryId: LearningCategoryId;
  name: string;
  description: string;
  displayOrder: number;
}

export interface Topic {
  id: string;
  categoryId: LearningCategoryId;
  worldId: string;
  title: string;
  description: string;
  displayOrder: number;
}

export interface AnswerOption {
  id: string;
  label: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface Question {
  id: string;
  exerciseId: string;
  type: QuestionType;
  prompt: string;
  difficulty: ContentDifficulty;
  displayOrder: number;
  explanation?: string;
  options?: readonly AnswerOption[];
  correctOptionId?: string;
  correctBoolean?: boolean;
  sentenceTemplate?: string;
  acceptedAnswers?: readonly string[];
  pairs?: readonly MatchingPair[];
  shuffledWords?: readonly string[];
  correctOrder?: readonly string[];
  imageKey?: ImageAssetKey;
}

export interface Exercise {
  id: string;
  lessonId: string;
  title: string;
  instructions?: string;
  difficulty: ContentDifficulty;
  displayOrder: number;
  questionIds: readonly string[];
}

export interface Lesson {
  id: string;
  topicId: string;
  title: string;
  description: string;
  category: LearningCategoryId;
  difficulty: ContentDifficulty;
  displayOrder: number;
  estimatedMinutes: number;
  exerciseIds: readonly string[];
}

export interface LessonBundle {
  lesson: Lesson;
  exercises: readonly Exercise[];
  questions: readonly Question[];
}
