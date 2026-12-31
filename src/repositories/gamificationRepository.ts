import {
  BADGE_DEFINITIONS,
  calculateLevelFromXp,
  DAILY_GOAL_RULES,
} from '../constants/learningRules';
import { getActiveChildProfile } from './childProfileRepository';
import { initializeDatabase } from '../services/database';
import {
  BadgeDefinition,
  BadgeId,
  GamificationSummary,
} from '../types/gamification';

interface GamificationStatsRow {
  profile_id: string;
  total_xp: number;
  coin_balance: number;
  current_level: number;
  last_notified_level: number;
  current_streak: number;
  longest_streak: number;
  last_qualifying_date: string | null;
  daily_goal_date: string | null;
  daily_goal_completed: number;
}

interface UnlockedBadgeRow {
  badge_id: BadgeId;
  unlocked_at: string;
}

const CREATE_GAMIFICATION_STATS_SQL = `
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
`;

const CREATE_REWARD_TRANSACTIONS_SQL = `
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
`;

const CREATE_UNLOCKED_BADGES_SQL = `
  CREATE TABLE IF NOT EXISTS unlocked_badges (
    profile_id TEXT NOT NULL,
    badge_id TEXT NOT NULL,
    unlocked_at TEXT NOT NULL,
    PRIMARY KEY (profile_id, badge_id)
  );
`;

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPreviousDateKey(dateKey: string): string {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const date = new Date(
    Number(yearStr),
    Number(monthStr) - 1,
    Number(dayStr) - 1
  );
  return getLocalDateKey(date);
}

async function ensureGamificationTables(): Promise<string> {
  const db = await initializeDatabase();
  await db.execAsync(CREATE_GAMIFICATION_STATS_SQL);
  await db.execAsync(CREATE_REWARD_TRANSACTIONS_SQL);
  await db.execAsync(CREATE_UNLOCKED_BADGES_SQL);

  const profile = await getActiveChildProfile();
  const profileId = profile?.id ?? 'default-learner';

  await db.runAsync(
    `
      INSERT OR IGNORE INTO gamification_stats (profile_id)
      VALUES (?);
    `,
    [profileId]
  );

  return profileId;
}

export async function getGamificationSummary(): Promise<GamificationSummary> {
  const profileId = await ensureGamificationTables();
  const db = await initializeDatabase();

  const row = await db.getFirstAsync<GamificationStatsRow>(
    `SELECT * FROM gamification_stats WHERE profile_id = ?;`,
    [profileId]
  );

  const badgeRows = await db.getAllAsync<UnlockedBadgeRow>(
    `SELECT badge_id, unlocked_at FROM unlocked_badges WHERE profile_id = ?;`,
    [profileId]
  );

  const unlockedMap = new Map<BadgeId, string>();
  for (const b of badgeRows) {
    unlockedMap.set(b.badge_id, b.unlocked_at);
  }

  const totalXp = row?.total_xp ?? 0;
  const levelInfo = calculateLevelFromXp(totalXp);
  const todayKey = getLocalDateKey();
  const dailyGoalCompleted =
    row?.daily_goal_date === todayKey ? (row?.daily_goal_completed ?? 0) : 0;

  return {
    totalXp,
    coinBalance: Math.max(0, row?.coin_balance ?? 0),
    currentLevel: levelInfo.level,
    currentLevelBaseXp: levelInfo.currentLevelBaseXp,
    nextLevelXp: levelInfo.nextLevelXp,
    currentStreak: row?.current_streak ?? 0,
    longestStreak: row?.longest_streak ?? 0,
    lastQualifyingDate: row?.last_qualifying_date ?? null,
    dailyGoalTarget: DAILY_GOAL_RULES.targetActivities,
    dailyGoalCompleted,
    badges: BADGE_DEFINITIONS.map((def) => ({
      ...def,
      unlocked: unlockedMap.has(def.id),
      unlockedAt: unlockedMap.get(def.id) ?? null,
    })),
  };
}

export async function awardRewardOnce(
  eventKey: string,
  rewardType: 'xp' | 'coin',
  amount: number,
  reason: string
): Promise<boolean> {
  if (amount <= 0) {
    return false;
  }

  const profileId = await ensureGamificationTables();
  const db = await initializeDatabase();
  const now = new Date().toISOString();

  const insertResult = await db.runAsync(
    `
      INSERT OR IGNORE INTO reward_transactions (
        profile_id, event_key, reward_type, amount, reason, created_at
      ) VALUES (?, ?, ?, ?, ?, ?);
    `,
    [profileId, eventKey, rewardType, amount, reason, now]
  );

  if (insertResult.changes === 0) {
    return false;
  }

  if (rewardType === 'xp') {
    await db.runAsync(
      `
        UPDATE gamification_stats
        SET total_xp = total_xp + ?
        WHERE profile_id = ?;
      `,
      [amount, profileId]
    );
  } else {
    await db.runAsync(
      `
        UPDATE gamification_stats
        SET coin_balance = MAX(0, coin_balance + ?)
        WHERE profile_id = ?;
      `,
      [amount, profileId]
    );
  }

  return true;
}

export async function updateStreakAndDailyGoal(
  activityEventKey: string
): Promise<{
  currentStreak: number;
  dailyGoalCompleted: number;
  dailyGoalJustCompleted: boolean;
}> {
  const profileId = await ensureGamificationTables();
  const db = await initializeDatabase();
  const todayKey = getLocalDateKey();
  const yesterdayKey = getPreviousDateKey(todayKey);

  // Use reward_transactions marker so the same event does not increment daily goal twice.
  const markerResult = await db.runAsync(
    `
      INSERT OR IGNORE INTO reward_transactions (
        profile_id, event_key, reward_type, amount, reason, created_at
      ) VALUES (?, ?, 'daily_marker', 1, 'Daily goal activity', ?);
    `,
    [profileId, activityEventKey, new Date().toISOString()]
  );

  const row = await db.getFirstAsync<GamificationStatsRow>(
    `SELECT * FROM gamification_stats WHERE profile_id = ?;`,
    [profileId]
  );

  let currentStreak = row?.current_streak ?? 0;
  let longestStreak = row?.longest_streak ?? 0;
  const lastDate = row?.last_qualifying_date ?? null;

  if (lastDate !== todayKey) {
    currentStreak = lastDate === yesterdayKey ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
  }

  const prevDaily =
    row?.daily_goal_date === todayKey ? (row?.daily_goal_completed ?? 0) : 0;
  const nextDaily =
    markerResult.changes > 0 ? prevDaily + 1 : prevDaily;
  const dailyGoalJustCompleted =
    markerResult.changes > 0 &&
    prevDaily < DAILY_GOAL_RULES.targetActivities &&
    nextDaily >= DAILY_GOAL_RULES.targetActivities;

  await db.runAsync(
    `
      UPDATE gamification_stats
      SET
        current_streak = ?,
        longest_streak = ?,
        last_qualifying_date = ?,
        daily_goal_date = ?,
        daily_goal_completed = ?
      WHERE profile_id = ?;
    `,
    [currentStreak, longestStreak, todayKey, todayKey, nextDaily, profileId]
  );

  return {
    currentStreak,
    dailyGoalCompleted: nextDaily,
    dailyGoalJustCompleted,
  };
}

export async function unlockBadgeIfNew(
  badge: BadgeDefinition
): Promise<boolean> {
  const profileId = await ensureGamificationTables();
  const db = await initializeDatabase();
  const now = new Date().toISOString();

  const result = await db.runAsync(
    `
      INSERT OR IGNORE INTO unlocked_badges (profile_id, badge_id, unlocked_at)
      VALUES (?, ?, ?);
    `,
    [profileId, badge.id, now]
  );

  return result.changes > 0;
}

export async function syncLevelAndCheckNotification(
  totalXp: number
): Promise<number | null> {
  const profileId = await ensureGamificationTables();
  const db = await initializeDatabase();
  const { level } = calculateLevelFromXp(totalXp);

  const row = await db.getFirstAsync<GamificationStatsRow>(
    `SELECT * FROM gamification_stats WHERE profile_id = ?;`,
    [profileId]
  );

  const lastNotified = row?.last_notified_level ?? 1;
  if (level > lastNotified) {
    await db.runAsync(
      `
        UPDATE gamification_stats
        SET current_level = ?, last_notified_level = ?
        WHERE profile_id = ?;
      `,
      [level, level, profileId]
    );
    return level;
  }

  await db.runAsync(
    `UPDATE gamification_stats SET current_level = ? WHERE profile_id = ?;`,
    [level, profileId]
  );
  return null;
}
