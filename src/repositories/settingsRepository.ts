import { getActiveChildProfile } from './childProfileRepository';
import { initializeDatabase, runInTransaction } from '../services/database';
import { AppSettings, UpdateAppSettingsInput } from '../types/settings';

interface AppSettingsRow {
  sound_effects_enabled: number;
  learning_reminders_enabled: number;
  theme_mode: 'light';
  updated_at: string;
}

async function resolveProfileId(): Promise<string> {
  const profile = await getActiveChildProfile();
  return profile?.id ?? 'default-learner';
}

export async function getAppSettings(): Promise<AppSettings> {
  const db = await initializeDatabase();
  const profileId = await resolveProfileId();
  const now = new Date().toISOString();

  await db.runAsync(
    `
      INSERT OR IGNORE INTO app_settings (
        profile_id, sound_effects_enabled, learning_reminders_enabled, theme_mode, updated_at
      ) VALUES (?, 1, 0, 'light', ?);
    `,
    [profileId, now]
  );

  const row = await db.getFirstAsync<AppSettingsRow>(
    `
      SELECT sound_effects_enabled, learning_reminders_enabled, theme_mode, updated_at
      FROM app_settings
      WHERE profile_id = ?;
    `,
    [profileId]
  );

  return {
    soundEffectsEnabled: (row?.sound_effects_enabled ?? 1) === 1,
    learningRemindersEnabled: (row?.learning_reminders_enabled ?? 0) === 1,
    themeMode: row?.theme_mode ?? 'light',
    updatedAt: row?.updated_at ?? now,
  };
}

export async function updateAppSettings(
  updates: UpdateAppSettingsInput
): Promise<AppSettings> {
  const current = await getAppSettings();
  const db = await initializeDatabase();
  const profileId = await resolveProfileId();
  const now = new Date().toISOString();

  const nextSound =
    updates.soundEffectsEnabled !== undefined
      ? updates.soundEffectsEnabled
      : current.soundEffectsEnabled;
  const nextReminders =
    updates.learningRemindersEnabled !== undefined
      ? updates.learningRemindersEnabled
      : current.learningRemindersEnabled;

  await db.runAsync(
    `
      UPDATE app_settings
      SET sound_effects_enabled = ?, learning_reminders_enabled = ?, updated_at = ?
      WHERE profile_id = ?;
    `,
    [nextSound ? 1 : 0, nextReminders ? 1 : 0, now, profileId]
  );

  return {
    soundEffectsEnabled: nextSound,
    learningRemindersEnabled: nextReminders,
    themeMode: 'light',
    updatedAt: now,
  };
}

export async function recordExerciseAttempt(input: {
  lessonId: string;
  exerciseId: string;
  correctCount: number;
  totalCount: number;
}): Promise<void> {
  const db = await initializeDatabase();
  const profileId = await resolveProfileId();

  await db.runAsync(
    `
      INSERT INTO exercise_attempts (
        profile_id, lesson_id, exercise_id, correct_count, total_count, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?);
    `,
    [
      profileId,
      input.lessonId,
      input.exerciseId,
      input.correctCount,
      input.totalCount,
      new Date().toISOString(),
    ]
  );
}

export async function resetLearningProgressData(): Promise<void> {
  await runInTransaction(async (db) => {
    await db.execAsync(`
      DELETE FROM vocabulary_mastery;
      DELETE FROM module_progress;
      DELETE FROM topic_performance;
      DELETE FROM recommendation_history;
      DELETE FROM gamification_stats;
      DELETE FROM reward_transactions;
      DELETE FROM unlocked_badges;
      DELETE FROM exercise_attempts;
    `);
  });
}

export async function deleteAllLocalApplicationData(): Promise<void> {
  await runInTransaction(async (db) => {
    await db.execAsync(`
      DELETE FROM vocabulary_mastery;
      DELETE FROM module_progress;
      DELETE FROM topic_performance;
      DELETE FROM recommendation_history;
      DELETE FROM gamification_stats;
      DELETE FROM reward_transactions;
      DELETE FROM unlocked_badges;
      DELETE FROM exercise_attempts;
      DELETE FROM app_settings;
      DELETE FROM child_profiles;
      DELETE FROM onboarding_profile;
    `);
  });
}
