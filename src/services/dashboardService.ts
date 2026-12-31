import { ensureChildProfileFromOnboarding } from '../repositories/childProfileRepository';
import { getGamificationSummary } from '../repositories/gamificationRepository';
import {
  getModuleProgressList,
  getVocabularyMasteryList,
} from '../repositories/learningProgressRepository';
import { getAdaptiveDashboardSummary } from './adaptiveLearningService';
import { LearningInterest } from '../types/onboarding';
import { DashboardData } from '../types/dashboard';
import { ModuleProgressType } from '../types/modules';

const PROGRESS_MODULES: readonly ModuleProgressType[] = [
  'grammar',
  'reading',
  'writing',
  'listening',
  'speaking',
  'phonics',
];

function formatCategoryLabel(category: string): LearningInterest {
  return (category.charAt(0).toUpperCase() +
    category.slice(1)) as LearningInterest;
}

export async function getDashboardData(): Promise<DashboardData> {
  const [profile, gamification, adaptiveSummary, vocabMastery, ...moduleLists] =
    await Promise.all([
      ensureChildProfileFromOnboarding(),
      getGamificationSummary(),
      getAdaptiveDashboardSummary(),
      getVocabularyMasteryList(),
      ...PROGRESS_MODULES.map((type) => getModuleProgressList(type)),
    ]);

  let completedLessons = moduleLists.reduce(
    (sum, list) => sum + list.filter((item) => item.completed).length,
    0
  );
  if (vocabMastery.some((item) => item.attempts > 0)) {
    completedLessons += 1;
  }

  const recommended = adaptiveSummary.recommendedLesson;

  return {
    profileName: profile?.displayName ?? 'Explorer',
    stats: {
      totalXp: gamification.totalXp,
      coins: gamification.coinBalance,
      streakDays: gamification.currentStreak,
      completedLessons,
      dailyGoalTarget: gamification.dailyGoalTarget,
      dailyGoalCompleted: gamification.dailyGoalCompleted,
    },
    continueLearning: recommended
      ? {
          lessonId: recommended.lessonId,
          title: recommended.title,
          category: formatCategoryLabel(recommended.category),
          progressLabel: `${recommended.reason} (${recommended.difficulty})`,
        }
      : null,
    adaptiveSummary,
  };
}
