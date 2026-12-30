import { LearningInterest } from './onboarding';

export type ProfileStatus = 'active' | 'inactive';

export interface ChildProfile {
  id: string;
  displayName: string;
  age: number;
  interests: LearningInterest[];
  createdAt: string;
  updatedAt: string;
  status: ProfileStatus;
}

export interface CreateChildProfileInput {
  displayName?: string;
  age: number;
  interests: LearningInterest[];
}

export interface UpdateChildProfileInput {
  displayName?: string;
  interests?: LearningInterest[];
}
