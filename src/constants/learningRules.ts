import { BadgeDefinition } from '../types/gamification';

export const ADAPTIVE_RULES = {
  minAttemptsForDifficultyChange: 3,
  highAccuracyThreshold: 85,
  lowAccuracyThreshold: 50,
  weakTopicAccuracyThreshold: 65,
  revisionIntervalDays: {
    weak: 1,
    moderate: 3,
    strong: 7,
  },
} as const;

export const XP_REWARDS = {
  lessonCompleted: 25,
  exerciseCompleted: 15,
  readingCompleted: 20,
  listeningCompleted: 20,
  speakingPractised: 15,
  dailyGoalBonus: 20,
} as const;

export const COIN_REWARDS = {
  lessonCompleted: 5,
  readingCompleted: 5,
  listeningCompleted: 5,
  speakingPractised: 3,
  dailyGoalBonus: 10,
  badgeUnlocked: 10,
} as const;

export const LEVEL_XP_THRESHOLDS: readonly number[] = [
  0,
  50,
  120,
  220,
  350,
  520,
  750,
  1000,
];

export const DAILY_GOAL_RULES = {
  targetActivities: 3,
} as const;

export const BADGE_DEFINITIONS: readonly BadgeDefinition[] = [
  {
    id: 'first_lesson',
    name: 'First Lesson Completed',
    description: 'Complete your very first BerriBop lesson.',
    imageKey: 'bear',
  },
  {
    id: 'first_vocab_mastery',
    name: 'First Vocabulary Mastery',
    description: 'Master your first vocabulary word.',
    imageKey: 'parrot',
  },
  {
    id: 'reading_explorer',
    name: 'Reading Explorer',
    description: 'Complete a reading story and comprehension check.',
    imageKey: 'bear',
  },
  {
    id: 'grammar_learner',
    name: 'Grammar Learner',
    description: 'Complete a grammar topic quiz.',
    imageKey: 'parrot',
  },
  {
    id: 'listening_star',
    name: 'Listening Star',
    description: 'Complete a listening activity.',
    imageKey: 'parrot',
  },
  {
    id: 'speaking_star',
    name: 'Speaking Star',
    description: 'Practise speaking aloud in the Speaking module.',
    imageKey: 'bear',
  },
  {
    id: 'streak_3_days',
    name: '3-Day Streak',
    description: 'Learn for 3 days in a row.',
    imageKey: 'bear',
  },
  {
    id: 'consistent_learner',
    name: 'Consistent Learner',
    description: 'Reach your daily learning goal.',
    imageKey: 'parrot',
  },
  {
    id: 'world_explorer',
    name: 'World Explorer',
    description: 'Complete activities in at least 3 different worlds.',
    imageKey: 'bear',
  },
];

export function calculateLevelFromXp(totalXp: number): {
  level: number;
  currentLevelBaseXp: number;
  nextLevelXp: number;
} {
  for (let i = LEVEL_XP_THRESHOLDS.length - 1; i >= 0; i -= 1) {
    const threshold = LEVEL_XP_THRESHOLDS[i] ?? 0;
    if (totalXp >= threshold) {
      const nextThreshold =
        LEVEL_XP_THRESHOLDS[i + 1] ?? threshold + 250;
      return {
        level: i + 1,
        currentLevelBaseXp: threshold,
        nextLevelXp: nextThreshold,
      };
    }
  }

  return {
    level: 1,
    currentLevelBaseXp: 0,
    nextLevelXp: LEVEL_XP_THRESHOLDS[1] ?? 50,
  };
}
