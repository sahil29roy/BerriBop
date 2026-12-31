import { getActiveChildProfile } from './childProfileRepository';
import { initializeDatabase } from '../services/database';
import {
  ModuleProgressRecord,
  ModuleProgressType,
  VocabularyMasteryRecord,
} from '../types/modules';

interface VocabularyMasteryRow {
  word_id: string;
  introduced: number;
  attempts: number;
  correct_count: number;
  incorrect_count: number;
  mastered: number;
  needs_revision: number;
  updated_at: string;
}

interface ModuleProgressRow {
  module_type: ModuleProgressType;
  item_id: string;
  completed: number;
  correct_count: number;
  total_count: number;
  attempts: number;
  updated_at: string;
}

const CREATE_VOCABULARY_MASTERY_SQL = `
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
`;

const CREATE_MODULE_PROGRESS_SQL = `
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
`;

async function ensureProgressTables(): Promise<string> {
  const db = await initializeDatabase();
  await db.execAsync(CREATE_VOCABULARY_MASTERY_SQL);
  await db.execAsync(CREATE_MODULE_PROGRESS_SQL);

  const profile = await getActiveChildProfile();
  return profile?.id ?? 'default-learner';
}

export async function markVocabularyIntroduced(wordId: string): Promise<void> {
  const profileId = await ensureProgressTables();
  const db = await initializeDatabase();
  const now = new Date().toISOString();

  await db.runAsync(
    `
      INSERT INTO vocabulary_mastery (
        profile_id, word_id, introduced, attempts, correct_count, incorrect_count, mastered, needs_revision, updated_at
      ) VALUES (?, ?, 1, 0, 0, 0, 0, 0, ?)
      ON CONFLICT(profile_id, word_id) DO UPDATE SET
        introduced = 1,
        updated_at = excluded.updated_at;
    `,
    [profileId, wordId, now]
  );
}

export async function recordVocabularyPracticeAttempt(
  wordId: string,
  isCorrect: boolean
): Promise<VocabularyMasteryRecord> {
  const profileId = await ensureProgressTables();
  const db = await initializeDatabase();
  const now = new Date().toISOString();

  const existing = await db.getFirstAsync<VocabularyMasteryRow>(
    `
      SELECT word_id, introduced, attempts, correct_count, incorrect_count, mastered, needs_revision, updated_at
      FROM vocabulary_mastery
      WHERE profile_id = ? AND word_id = ?;
    `,
    [profileId, wordId]
  );

  const attempts = (existing?.attempts ?? 0) + 1;
  const correctCount = (existing?.correct_count ?? 0) + (isCorrect ? 1 : 0);
  const incorrectCount =
    (existing?.incorrect_count ?? 0) + (isCorrect ? 0 : 1);

  // Deterministic mastery rule: requires at least 2 correct answers and more correct than incorrect.
  const mastered = correctCount >= 2 && correctCount > incorrectCount;
  const needsRevision = !mastered && incorrectCount > 0;

  await db.runAsync(
    `
      INSERT OR REPLACE INTO vocabulary_mastery (
        profile_id, word_id, introduced, attempts, correct_count, incorrect_count, mastered, needs_revision, updated_at
      ) VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?);
    `,
    [
      profileId,
      wordId,
      attempts,
      correctCount,
      incorrectCount,
      mastered ? 1 : 0,
      needsRevision ? 1 : 0,
      now,
    ]
  );

  return {
    wordId,
    introduced: true,
    attempts,
    correctCount,
    incorrectCount,
    mastered,
    needsRevision,
    updatedAt: now,
  };
}

export async function getVocabularyMasteryList(): Promise<
  VocabularyMasteryRecord[]
> {
  const profileId = await ensureProgressTables();
  const db = await initializeDatabase();

  const rows = await db.getAllAsync<VocabularyMasteryRow>(
    `
      SELECT word_id, introduced, attempts, correct_count, incorrect_count, mastered, needs_revision, updated_at
      FROM vocabulary_mastery
      WHERE profile_id = ?;
    `,
    [profileId]
  );

  return rows.map((row) => ({
    wordId: row.word_id,
    introduced: row.introduced === 1,
    attempts: row.attempts,
    correctCount: row.correct_count,
    incorrectCount: row.incorrect_count,
    mastered: row.mastered === 1,
    needsRevision: row.needs_revision === 1,
    updatedAt: row.updated_at,
  }));
}

export async function recordModuleProgress(
  moduleType: ModuleProgressType,
  itemId: string,
  correctCount: number,
  totalCount: number
): Promise<ModuleProgressRecord> {
  const profileId = await ensureProgressTables();
  const db = await initializeDatabase();
  const now = new Date().toISOString();

  const existing = await db.getFirstAsync<ModuleProgressRow>(
    `
      SELECT module_type, item_id, completed, correct_count, total_count, attempts, updated_at
      FROM module_progress
      WHERE profile_id = ? AND module_type = ? AND item_id = ?;
    `,
    [profileId, moduleType, itemId]
  );

  const attempts = (existing?.attempts ?? 0) + 1;
  const bestCorrect = Math.max(existing?.correct_count ?? 0, correctCount);

  await db.runAsync(
    `
      INSERT OR REPLACE INTO module_progress (
        profile_id, module_type, item_id, completed, correct_count, total_count, attempts, updated_at
      ) VALUES (?, ?, ?, 1, ?, ?, ?, ?);
    `,
    [profileId, moduleType, itemId, bestCorrect, totalCount, attempts, now]
  );

  return {
    moduleType,
    itemId,
    completed: true,
    correctCount: bestCorrect,
    totalCount,
    attempts,
    updatedAt: now,
  };
}

export async function getModuleProgressList(
  moduleType: ModuleProgressType
): Promise<ModuleProgressRecord[]> {
  const profileId = await ensureProgressTables();
  const db = await initializeDatabase();

  const rows = await db.getAllAsync<ModuleProgressRow>(
    `
      SELECT module_type, item_id, completed, correct_count, total_count, attempts, updated_at
      FROM module_progress
      WHERE profile_id = ? AND module_type = ?;
    `,
    [profileId, moduleType]
  );

  return rows.map((row) => ({
    moduleType: row.module_type,
    itemId: row.item_id,
    completed: row.completed === 1,
    correctCount: row.correct_count,
    totalCount: row.total_count,
    attempts: row.attempts,
    updatedAt: row.updated_at,
  }));
}

export async function getCompletedLessonIds(): Promise<Set<string>> {
  const profileId = await ensureProgressTables();
  const db = await initializeDatabase();
  const completed = new Set<string>();

  const moduleRows = await db.getAllAsync<{ item_id: string }>(
    `
      SELECT item_id
      FROM module_progress
      WHERE profile_id = ? AND completed = 1;
    `,
    [profileId]
  );
  for (const row of moduleRows) {
    completed.add(row.item_id);
  }

  const vocabRows = await db.getAllAsync<{ word_id: string }>(
    `
      SELECT word_id
      FROM vocabulary_mastery
      WHERE profile_id = ? AND attempts > 0
      LIMIT 1;
    `,
    [profileId]
  );
  if (vocabRows.length > 0) {
    completed.add('vocabulary-level-1');
  }

  const attemptTable = await db.getFirstAsync<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'exercise_attempts';`
  );
  if (attemptTable) {
    const attemptRows = await db.getAllAsync<{ lesson_id: string }>(
      `
        SELECT DISTINCT lesson_id
        FROM exercise_attempts
        WHERE profile_id = ?;
      `,
      [profileId]
    );
    for (const row of attemptRows) {
      completed.add(row.lesson_id);
    }
  }

  return completed;
}
