import { AdaptiveDashboardSummary } from './adaptive';
import { LearningInterest } from './onboarding';

export interface DashboardStats {
  totalXp: number;
  coins: number;
  streakDays: number;
  completedLessons: number;
  dailyGoalTarget: number;
  dailyGoalCompleted: number;
}

export interface ContinueLearningItem {
  lessonId: string;
  title: string;
  category: LearningInterest;
  progressLabel: string;
}

export interface DashboardData {
  profileName: string;
  stats: DashboardStats;
  continueLearning: ContinueLearningItem | null;
  adaptiveSummary: AdaptiveDashboardSummary;
}
