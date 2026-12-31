import { ensureChildProfileFromOnboarding } from '../repositories/childProfileRepository';
import { DashboardData } from '../types/dashboard';

export async function getDashboardData(): Promise<DashboardData> {
  const profile = await ensureChildProfileFromOnboarding();

  return {
    profileName: profile?.displayName ?? 'Explorer',
    stats: {
      totalXp: 0,
      coins: 0,
      streakDays: 0,
      completedLessons: 0,
      dailyGoalTarget: 3,
      dailyGoalCompleted: 0,
    },
    continueLearning: null,
  };
}
