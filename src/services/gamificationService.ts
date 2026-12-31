import {
  BADGE_DEFINITIONS,
  COIN_REWARDS,
  XP_REWARDS,
} from '../constants/learningRules';
import {
  awardRewardOnce,
  getGamificationSummary,
  getLocalDateKey,
  syncLevelAndCheckNotification,
  unlockBadgeIfNew,
  updateStreakAndDailyGoal,
} from '../repositories/gamificationRepository';
import {
  getModuleProgressList,
  getVocabularyMasteryList,
} from '../repositories/learningProgressRepository';
import { LearningCategoryId } from '../types/content';
import {
  BadgeDefinition,
  GamificationRewardOutcome,
} from '../types/gamification';
import { ModuleProgressType } from '../types/modules';

const PROGRESS_TYPES: readonly ModuleProgressType[] = [
  'grammar',
  'reading',
  'writing',
  'listening',
  'speaking',
  'phonics',
];

function getRewardAmounts(categoryId: LearningCategoryId): {
  xp: number;
  coins: number;
} {
  switch (categoryId) {
    case 'reading':
      return {
        xp: XP_REWARDS.readingCompleted,
        coins: COIN_REWARDS.readingCompleted,
      };
    case 'listening':
      return {
        xp: XP_REWARDS.listeningCompleted,
        coins: COIN_REWARDS.listeningCompleted,
      };
    case 'speaking':
      return {
        xp: XP_REWARDS.speakingPractised,
        coins: COIN_REWARDS.speakingPractised,
      };
    default:
      return {
        xp: XP_REWARDS.lessonCompleted,
        coins: COIN_REWARDS.lessonCompleted,
      };
  }
}

export async function processQualifyingActivity(input: {
  eventKey: string;
  categoryId: LearningCategoryId;
  reason: string;
}): Promise<GamificationRewardOutcome> {
  const { xp, coins } = getRewardAmounts(input.categoryId);

  let xpEarned = 0;
  let coinsEarned = 0;

  const xpAwarded = await awardRewardOnce(
    input.eventKey,
    'xp',
    xp,
    input.reason
  );
  if (xpAwarded) {
    xpEarned += xp;
  }

  const coinsAwarded = await awardRewardOnce(
    input.eventKey,
    'coin',
    coins,
    input.reason
  );
  if (coinsAwarded) {
    coinsEarned += coins;
  }

  const streakResult = await updateStreakAndDailyGoal(input.eventKey);

  if (streakResult.dailyGoalJustCompleted) {
    const todayBonusKey = `daily-goal:${getLocalDateKey()}`;
    if (
      await awardRewardOnce(
        todayBonusKey,
        'xp',
        XP_REWARDS.dailyGoalBonus,
        'Daily learning goal bonus'
      )
    ) {
      xpEarned += XP_REWARDS.dailyGoalBonus;
    }
    if (
      await awardRewardOnce(
        todayBonusKey,
        'coin',
        COIN_REWARDS.dailyGoalBonus,
        'Daily learning goal bonus'
      )
    ) {
      coinsEarned += COIN_REWARDS.dailyGoalBonus;
    }
  }

  const [vocabMastery, ...moduleLists] = await Promise.all([
    getVocabularyMasteryList(),
    ...PROGRESS_TYPES.map((type) => getModuleProgressList(type)),
  ]);

  const completedWorlds = new Set<string>();
  const moduleMap = new Map<ModuleProgressType, number>();
  PROGRESS_TYPES.forEach((type, idx) => {
    const list = moduleLists[idx] ?? [];
    const completedCount = list.filter((item) => item.completed).length;
    moduleMap.set(type, completedCount);
    if (completedCount > 0) {
      completedWorlds.add(type);
    }
  });

  if (vocabMastery.some((item) => item.attempts > 0)) {
    completedWorlds.add('vocabulary');
  }

  const hasAnyLessonCompleted =
    Array.from(moduleMap.values()).some((count) => count > 0) ||
    vocabMastery.some((item) => item.attempts > 0);
  const hasVocabMastered = vocabMastery.some((item) => item.mastered);

  const badgeConditions: Record<string, boolean> = {
    first_lesson: hasAnyLessonCompleted,
    first_vocab_mastery: hasVocabMastered,
    reading_explorer: (moduleMap.get('reading') ?? 0) > 0,
    grammar_learner: (moduleMap.get('grammar') ?? 0) > 0,
    listening_star: (moduleMap.get('listening') ?? 0) > 0,
    speaking_star: (moduleMap.get('speaking') ?? 0) > 0,
    streak_3_days: streakResult.currentStreak >= 3,
    consistent_learner: streakResult.dailyGoalJustCompleted,
    world_explorer: completedWorlds.size >= 3,
  };

  const newlyUnlockedBadges: BadgeDefinition[] = [];
  for (const badge of BADGE_DEFINITIONS) {
    if (badgeConditions[badge.id]) {
      const unlocked = await unlockBadgeIfNew(badge);
      if (unlocked) {
        newlyUnlockedBadges.push(badge);
        const badgeCoinAwarded = await awardRewardOnce(
          `badge:${badge.id}`,
          'coin',
          COIN_REWARDS.badgeUnlocked,
          `Unlocked badge: ${badge.name}`
        );
        if (badgeCoinAwarded) {
          coinsEarned += COIN_REWARDS.badgeUnlocked;
        }
      }
    }
  }

  const summary = await getGamificationSummary();
  const leveledUpTo = await syncLevelAndCheckNotification(summary.totalXp);

  return {
    xpEarned,
    coinsEarned,
    newlyUnlockedBadges,
    leveledUpTo,
  };
}
