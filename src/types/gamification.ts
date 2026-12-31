import { ImageAssetKey } from './content';

export type BadgeId =
  | 'first_lesson'
  | 'first_vocab_mastery'
  | 'reading_explorer'
  | 'grammar_learner'
  | 'listening_star'
  | 'speaking_star'
  | 'streak_3_days'
  | 'consistent_learner'
  | 'world_explorer';

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  description: string;
  imageKey: ImageAssetKey;
}

export interface BadgeStatus extends BadgeDefinition {
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface GamificationSummary {
  totalXp: number;
  coinBalance: number;
  currentLevel: number;
  nextLevelXp: number;
  currentLevelBaseXp: number;
  currentStreak: number;
  longestStreak: number;
  lastQualifyingDate: string | null;
  dailyGoalTarget: number;
  dailyGoalCompleted: number;
  badges: readonly BadgeStatus[];
}

export interface GamificationRewardOutcome {
  xpEarned: number;
  coinsEarned: number;
  newlyUnlockedBadges: readonly BadgeDefinition[];
  leveledUpTo: number | null;
}
