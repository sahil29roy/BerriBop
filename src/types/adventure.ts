import { LearningInterest } from './onboarding';

export type WorldStatus = 'available' | 'completed' | 'locked';
export type LevelStatus = 'locked' | 'available' | 'completed';

export interface AdventureLevel {
  id: string;
  worldId: string;
  levelNumber: number;
  title: string;
  status: LevelStatus;
  displayOrder: number;
}

export interface LearningWorld {
  id: string;
  name: string;
  description: string;
  category: LearningInterest;
  displayOrder: number;
  status: WorldStatus;
  accentColor: string;
  levels: readonly AdventureLevel[];
}
