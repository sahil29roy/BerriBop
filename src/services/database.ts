import * as SQLite from 'expo-sqlite';
import { runDatabaseMigrations } from '../database/migrations';

const DATABASE_NAME = 'berribop.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await runDatabaseMigrations(db);
      return db;
    })().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

export async function runInTransaction(
  task: (db: SQLite.SQLiteDatabase) => Promise<void>
): Promise<void> {
  const db = await initializeDatabase();
  await db.withTransactionAsync(async () => {
    await task(db);
  });
}
