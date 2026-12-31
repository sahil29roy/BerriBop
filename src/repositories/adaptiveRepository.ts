import { getActiveChildProfile } from './childProfileRepository';
import { initializeDatabase } from '../services/database';
import { TopicMasteryStatus, TopicPerformance } from '../types/adaptive';
import { ContentDifficulty, LearningCategoryId } from '../types/content';

interface TopicPerformanceRow {
  topic_id: string;
  category_id: LearningCategoryId;
  total_attempts: number;
  correct_attempts: number;
  incorrect_attempts: number;
  accuracy: number;
  current_difficulty: ContentDifficulty;
  mastery_status: TopicMasteryStatus;
  last_practiced_at: string;
  revision_attempts: number;
  next_revision_at: string;
}

const CREATE_TOPIC_PERFORMANCE_SQL = `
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
`;

const CREATE_RECOMMENDATION_HISTORY_SQL = `
  CREATE TABLE IF NOT EXISTS recommendation_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`;

async function ensureAdaptiveTables(): Promise<string> {
  const db = await initializeDatabase();
  await db.execAsync(CREATE_TOPIC_PERFORMANCE_SQL);
  await db.execAsync(CREATE_RECOMMENDATION_HISTORY_SQL);
  await db.execAsync(
    'CREATE INDEX IF NOT EXISTS idx_topic_performance_profile ON topic_performance (profile_id, category_id);'
  );

  const profile = await getActiveChildProfile();
  return profile?.id ?? 'default-learner';
}

export async function getTopicPerformances(): Promise<TopicPerformance[]> {
  const profileId = await ensureAdaptiveTables();
  const db = await initializeDatabase();

  const rows = await db.getAllAsync<TopicPerformanceRow>(
    `
      SELECT
        topic_id,
        category_id,
        total_attempts,
        correct_attempts,
        incorrect_attempts,
        accuracy,
        current_difficulty,
        mastery_status,
        last_practiced_at,
        revision_attempts,
        next_revision_at
      FROM topic_performance
      WHERE profile_id = ?;
    `,
    [profileId]
  );

  return rows.map((row) => ({
    topicId: row.topic_id,
    categoryId: row.category_id,
    totalAttempts: row.total_attempts,
    correctAttempts: row.correct_attempts,
    incorrectAttempts: row.incorrect_attempts,
    accuracy: row.accuracy,
    currentDifficulty: row.current_difficulty,
    masteryStatus: row.mastery_status,
    lastPracticedAt: row.last_practiced_at,
    revisionAttempts: row.revision_attempts,
    nextRevisionAt: row.next_revision_at,
  }));
}

export async function getTopicPerformanceById(
  topicId: string
): Promise<TopicPerformance | null> {
  const profileId = await ensureAdaptiveTables();
  const db = await initializeDatabase();

  const row = await db.getFirstAsync<TopicPerformanceRow>(
    `
      SELECT
        topic_id,
        category_id,
        total_attempts,
        correct_attempts,
        incorrect_attempts,
        accuracy,
        current_difficulty,
        mastery_status,
        last_practiced_at,
        revision_attempts,
        next_revision_at
      FROM topic_performance
      WHERE profile_id = ? AND topic_id = ?;
    `,
    [profileId, topicId]
  );

  if (!row) {
    return null;
  }

  return {
    topicId: row.topic_id,
    categoryId: row.category_id,
    totalAttempts: row.total_attempts,
    correctAttempts: row.correct_attempts,
    incorrectAttempts: row.incorrect_attempts,
    accuracy: row.accuracy,
    currentDifficulty: row.current_difficulty,
    masteryStatus: row.mastery_status,
    lastPracticedAt: row.last_practiced_at,
    revisionAttempts: row.revision_attempts,
    nextRevisionAt: row.next_revision_at,
  };
}

export async function upsertTopicPerformance(
  record: TopicPerformance
): Promise<void> {
  const profileId = await ensureAdaptiveTables();
  const db = await initializeDatabase();

  await db.runAsync(
    `
      INSERT OR REPLACE INTO topic_performance (
        profile_id,
        topic_id,
        category_id,
        total_attempts,
        correct_attempts,
        incorrect_attempts,
        accuracy,
        current_difficulty,
        mastery_status,
        last_practiced_at,
        revision_attempts,
        next_revision_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    `,
    [
      profileId,
      record.topicId,
      record.categoryId,
      record.totalAttempts,
      record.correctAttempts,
      record.incorrectAttempts,
      record.accuracy,
      record.currentDifficulty,
      record.masteryStatus,
      record.lastPracticedAt,
      record.revisionAttempts,
      record.nextRevisionAt,
    ]
  );
}

export async function recordRecommendation(
  lessonId: string,
  reason: string
): Promise<void> {
  const profileId = await ensureAdaptiveTables();
  const db = await initializeDatabase();

  await db.runAsync(
    `
      INSERT INTO recommendation_history (profile_id, lesson_id, reason, created_at)
      VALUES (?, ?, ?, ?);
    `,
    [profileId, lessonId, reason, new Date().toISOString()]
  );
}
