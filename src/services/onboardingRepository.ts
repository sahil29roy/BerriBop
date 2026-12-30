import { initializeDatabase } from './database';
import { AssessmentLevel, LearningInterest, OnboardingData } from '../types/onboarding';

interface OnboardingProfileRow {
  id: number;
  age: number;
  interests: string;
  assessment_correct: number;
  assessment_total: number;
  assessment_level: AssessmentLevel;
  completed: number;
}

const CREATE_ONBOARDING_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS onboarding_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    age INTEGER NOT NULL,
    interests TEXT NOT NULL,
    assessment_correct INTEGER NOT NULL,
    assessment_total INTEGER NOT NULL,
    assessment_level TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
`;

async function ensureOnboardingTable(): Promise<void> {
  const db = await initializeDatabase();
  await db.execAsync(CREATE_ONBOARDING_TABLE_SQL);
}

export async function saveOnboardingProfile(data: OnboardingData): Promise<void> {
  await ensureOnboardingTable();
  const db = await initializeDatabase();

  await db.runAsync(
    `
      INSERT OR REPLACE INTO onboarding_profile (
        id,
        age,
        interests,
        assessment_correct,
        assessment_total,
        assessment_level,
        completed,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `,
    [
      1,
      data.age,
      JSON.stringify(data.interests),
      data.assessmentResult.correctCount,
      data.assessmentResult.totalCount,
      data.assessmentResult.level,
      data.completed ? 1 : 0,
      new Date().toISOString(),
    ]
  );
}

export async function getOnboardingProfile(): Promise<OnboardingData | null> {
  await ensureOnboardingTable();
  const db = await initializeDatabase();

  const row = await db.getFirstAsync<OnboardingProfileRow>(
    `
      SELECT
        id,
        age,
        interests,
        assessment_correct,
        assessment_total,
        assessment_level,
        completed
      FROM onboarding_profile
      WHERE id = 1;
    `
  );

  if (!row) {
    return null;
  }

  let parsedInterests: LearningInterest[] = [];
  try {
    const raw: unknown = JSON.parse(row.interests);
    if (Array.isArray(raw)) {
      parsedInterests = raw.filter(
        (item): item is LearningInterest => typeof item === 'string'
      );
    }
  } catch {
    parsedInterests = [];
  }

  return {
    age: row.age,
    interests: parsedInterests,
    assessmentResult: {
      correctCount: row.assessment_correct,
      totalCount: row.assessment_total,
      level: row.assessment_level,
    },
    completed: row.completed === 1,
  };
}
