import { initializeDatabase } from '../services/database';
import { getOnboardingProfile } from '../services/onboardingRepository';
import { LearningInterest } from '../types/onboarding';
import {
  ChildProfile,
  CreateChildProfileInput,
  ProfileStatus,
  UpdateChildProfileInput,
} from '../types/profile';

interface ChildProfileRow {
  id: string;
  display_name: string;
  age: number;
  interests: string;
  created_at: string;
  updated_at: string;
  status: ProfileStatus;
}

const DEFAULT_PROFILE_ID = 'child-profile-1';
const DEFAULT_DISPLAY_NAME = 'Little Explorer';

const CREATE_CHILD_PROFILES_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS child_profiles (
    id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    age INTEGER NOT NULL,
    interests TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
  );
`;

async function ensureChildProfilesTable(): Promise<void> {
  const db = await initializeDatabase();
  await db.execAsync(CREATE_CHILD_PROFILES_TABLE_SQL);
}

function parseInterests(rawInterests: string): LearningInterest[] {
  try {
    const parsed: unknown = JSON.parse(rawInterests);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is LearningInterest => typeof item === 'string'
      );
    }
  } catch {
    return [];
  }
  return [];
}

function mapRowToProfile(row: ChildProfileRow): ChildProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    age: row.age,
    interests: parseInterests(row.interests),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: row.status,
  };
}

export async function getActiveChildProfile(): Promise<ChildProfile | null> {
  await ensureChildProfilesTable();
  const db = await initializeDatabase();

  const row = await db.getFirstAsync<ChildProfileRow>(
    `
      SELECT
        id,
        display_name,
        age,
        interests,
        created_at,
        updated_at,
        status
      FROM child_profiles
      WHERE status = 'active'
      ORDER BY created_at ASC
      LIMIT 1;
    `
  );

  return row ? mapRowToProfile(row) : null;
}

export async function createChildProfile(
  input: CreateChildProfileInput
): Promise<ChildProfile> {
  await ensureChildProfilesTable();
  const existing = await getActiveChildProfile();
  if (existing) {
    return existing;
  }

  const db = await initializeDatabase();
  const now = new Date().toISOString();
  const displayName = input.displayName?.trim() || DEFAULT_DISPLAY_NAME;

  await db.runAsync(
    `
      INSERT INTO child_profiles (
        id,
        display_name,
        age,
        interests,
        created_at,
        updated_at,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?);
    `,
    [
      DEFAULT_PROFILE_ID,
      displayName,
      input.age,
      JSON.stringify(input.interests),
      now,
      now,
      'active',
    ]
  );

  return {
    id: DEFAULT_PROFILE_ID,
    displayName,
    age: input.age,
    interests: input.interests,
    createdAt: now,
    updatedAt: now,
    status: 'active',
  };
}

export async function ensureChildProfileFromOnboarding(): Promise<ChildProfile | null> {
  const activeProfile = await getActiveChildProfile();
  if (activeProfile) {
    return activeProfile;
  }

  const onboarding = await getOnboardingProfile();
  if (!onboarding) {
    return null;
  }

  return createChildProfile({
    age: onboarding.age,
    interests: onboarding.interests,
  });
}

export async function updateChildProfile(
  id: string,
  updates: UpdateChildProfileInput
): Promise<ChildProfile> {
  await ensureChildProfilesTable();
  const db = await initializeDatabase();

  const currentRow = await db.getFirstAsync<ChildProfileRow>(
    `
      SELECT
        id,
        display_name,
        age,
        interests,
        created_at,
        updated_at,
        status
      FROM child_profiles
      WHERE id = ?;
    `,
    [id]
  );

  if (!currentRow) {
    throw new Error('Child profile not found.');
  }

  const current = mapRowToProfile(currentRow);
  const nextDisplayName =
    updates.displayName !== undefined
      ? updates.displayName.trim()
      : current.displayName;
  const nextInterests =
    updates.interests !== undefined ? updates.interests : current.interests;
  const updatedAt = new Date().toISOString();

  await db.runAsync(
    `
      UPDATE child_profiles
      SET display_name = ?, interests = ?, updated_at = ?
      WHERE id = ?;
    `,
    [nextDisplayName, JSON.stringify(nextInterests), updatedAt, id]
  );

  return {
    ...current,
    displayName: nextDisplayName,
    interests: nextInterests,
    updatedAt,
  };
}
