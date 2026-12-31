import Constants from 'expo-constants';
import {
  deleteAllLocalApplicationData,
  getAppSettings,
  resetLearningProgressData,
  updateAppSettings,
} from '../repositories/settingsRepository';
import { AppSettings, UpdateAppSettingsInput } from '../types/settings';

export function getApplicationVersion(): string {
  return Constants.expoConfig?.version ?? '1.0.0';
}

export async function loadSettings(): Promise<AppSettings> {
  return getAppSettings();
}

export async function saveSettings(
  updates: UpdateAppSettingsInput
): Promise<AppSettings> {
  return updateAppSettings(updates);
}

export async function resetLearningProgress(): Promise<void> {
  await resetLearningProgressData();
}

export async function deleteAllLocalData(): Promise<void> {
  await deleteAllLocalApplicationData();
}
