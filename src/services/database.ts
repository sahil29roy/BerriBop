import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'berribop.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Opens and initializes the local SQLite database for offline storage.
 * Application-specific tables and schemas will be added in future milestones.
 */
export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME);
  }

  return databasePromise;
}
