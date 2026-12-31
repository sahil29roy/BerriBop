import type { SQLiteDatabase } from 'expo-sqlite';

export const LATEST_DATABASE_VERSION = 2;

const MIGRATION_V1_SQL = `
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

  CREATE TABLE IF NOT EXISTS child_profiles (
    id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    age INTEGER NOT NULL,
    interests TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS vocabulary_mastery (
    profile_id TEXT NOT NULL,
    word_id TEXT NOT NULL,
    introduced INTEGER NOT NULL DEFAULT 1,
    attempts INTEGER NOT NULL DEFAULT 0,
    correct_count INTEGER NOT NULL DEFAULT 0,
    incorrect_count INTEGER NOT NULL DEFAULT 0,
    mastered INTEGER NOT NULL DEFAULT 0,
    needs_revision INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (profile_id, word_id)
  );

  CREATE TABLE IF NOT EXISTS module_progress (
    profile_id TEXT NOT NULL,
    module_type TEXT NOT NULL,
    item_id TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    correct_count INTEGER NOT NULL DEFAULT 0,
    total_count INTEGER NOT NULL DEFAULT 0,
    attempts INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (profile_id, module_type, item_id)
  );

  CREATE TABLE IF NOT EXISTS topic_performance (
    profile_id TEXT NOT NULL,
    topic_id TEXT NOT NULL,
    category_id TEXT NOT NULL,
    total_attempts INTEGER NOT NULL DEFAULT 0,
    correct_attempts INTEGER NOT NULL DEFAULT 0,
    incorrect_attempts INTEGER NOT NULL DEFAULT 0,
    accuracy REAL NOT NULL DEFAULT 0,
    current_difficulty TEXT NOT NULL DEFAULT 'easy',
    mastery_status TEXT NOT NULL DEFAULT 'not_started',
    last_practiced_at TEXT NOT NULL,
    revision_attempts INTEGER NOT NULL DEFAULT 0,
    next_revision_at TEXT NOT NULL,
    PRIMARY KEY (profile_id, topic_id)
  );

  CREATE TABLE IF NOT EXISTS recommendation_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS gamification_stats (
    profile_id TEXT PRIMARY KEY,
    total_xp INTEGER NOT NULL DEFAULT 0,
    coin_balance INTEGER NOT NULL DEFAULT 0,
    current_level INTEGER NOT NULL DEFAULT 1,
    last_notified_level INTEGER NOT NULL DEFAULT 1,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    last_qualifying_date TEXT,
    daily_goal_date TEXT,
    daily_goal_completed INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS reward_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    event_key TEXT NOT NULL,
    reward_type TEXT NOT NULL,
    amount INTEGER NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE (profile_id, event_key, reward_type)
  );

  CREATE TABLE IF NOT EXISTS unlocked_badges (
    profile_id TEXT NOT NULL,
    badge_id TEXT NOT NULL,
    unlocked_at TEXT NOT NULL,
    PRIMARY KEY (profile_id, badge_id)
  );

  CREATE INDEX IF NOT EXISTS idx_topic_performance_profile
    ON topic_performance (profile_id, category_id);
`;

const MIGRATION_V2_SQL = `
  CREATE TABLE IF NOT EXISTS app_settings (
    profile_id TEXT PRIMARY KEY,
    sound_effects_enabled INTEGER NOT NULL DEFAULT 1,
    learning_reminders_enabled INTEGER NOT NULL DEFAULT 0,
    theme_mode TEXT NOT NULL DEFAULT 'light',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS exercise_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    exercise_id TEXT NOT NULL,
    correct_count INTEGER NOT NULL,
    total_count INTEGER NOT NULL,
    completed_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_exercise_attempts_profile_lesson
    ON exercise_attempts (profile_id, lesson_id);
`;

export async function runDatabaseMigrations(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;'
  );
  let currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATION_V1_SQL);
      await db.execAsync('PRAGMA user_version = 1;');
    });
    currentVersion = 1;
  }

  if (currentVersion < 2) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATION_V2_SQL);
      await db.execAsync('PRAGMA user_version = 2;');
    });
  }
}
