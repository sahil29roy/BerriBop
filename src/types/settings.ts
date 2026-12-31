export type ThemeMode = 'light';

export interface AppSettings {
  soundEffectsEnabled: boolean;
  learningRemindersEnabled: boolean;
  themeMode: ThemeMode;
  updatedAt: string;
}

export interface UpdateAppSettingsInput {
  soundEffectsEnabled?: boolean;
  learningRemindersEnabled?: boolean;
}
