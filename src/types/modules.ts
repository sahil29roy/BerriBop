import { AudioAssetKey } from '../constants/assets';
import { ContentDifficulty, ImageAssetKey } from './content';

export interface VocabularyItem {
  id: string;
  word: string;
  meaning: string;
  definition: string;
  exampleSentence: string;
  topic: string;
  difficulty: ContentDifficulty;
  imageKey?: ImageAssetKey;
  audioKey?: AudioAssetKey;
  practiceLessonId: string;
}

export interface VocabularyMasteryRecord {
  wordId: string;
  introduced: boolean;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  mastered: boolean;
  needsRevision: boolean;
  updatedAt: string;
}

export interface GrammarExample {
  label: string;
  example: string;
}

export interface GrammarTopicItem {
  id: string;
  topic: string;
  title: string;
  explanation: string;
  rules: readonly string[];
  examples: readonly GrammarExample[];
  difficulty: ContentDifficulty;
  practiceLessonId: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  topic: string;
  difficulty: ContentDifficulty;
  readingLevel: string;
  estimatedMinutes: number;
  paragraphs: readonly string[];
  imageKey?: ImageAssetKey;
  comprehensionLessonId: string;
}

export interface WritingActivity {
  id: string;
  title: string;
  activityType:
    | 'Word Spelling'
    | 'Missing Letter'
    | 'Sentence Formation'
    | 'Word Ordering';
  instruction: string;
  difficulty: ContentDifficulty;
  lessonId: string;
}

export interface ListeningActivity {
  id: string;
  title: string;
  instruction: string;
  audioKey?: AudioAssetKey;
  difficulty: ContentDifficulty;
  lessonId: string;
}

export interface SpeakingActivity {
  id: string;
  title: string;
  targetText: string;
  instruction: string;
  audioKey?: AudioAssetKey;
  difficulty: ContentDifficulty;
}

export type ModuleProgressType =
  | 'grammar'
  | 'reading'
  | 'writing'
  | 'listening'
  | 'speaking'
  | 'phonics';

export interface ModuleProgressRecord {
  moduleType: ModuleProgressType;
  itemId: string;
  completed: boolean;
  correctCount: number;
  totalCount: number;
  attempts: number;
  updatedAt: string;
}
