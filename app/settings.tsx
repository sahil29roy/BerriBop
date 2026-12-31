import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Switch, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppText } from '../src/components/ui/AppText';
import { Button } from '../src/components/ui/Button';
import { Card } from '../src/components/ui/Card';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { colors, spacing } from '../src/constants/theme';
import {
  deleteAllLocalData,
  getApplicationVersion,
  loadSettings,
  resetLearningProgress,
  saveSettings,
} from '../src/services/settingsService';
import { AppSettings } from '../src/types/settings';

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const appVersion = getApplicationVersion();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      loadSettings()
        .then((loaded) => {
          if (active) {
            setSettings(loaded);
          }
        })
        .catch((err: unknown) => {
          console.error('Failed to load settings:', err);
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });

      return () => {
        active = false;
      };
    }, [])
  );

  const handleToggleSound = async (value: boolean) => {
    try {
      const updated = await saveSettings({ soundEffectsEnabled: value });
      setSettings(updated);
    } catch (err: unknown) {
      console.error('Failed to update sound setting:', err);
    }
  };

  const handleToggleReminders = async (value: boolean) => {
    try {
      const updated = await saveSettings({ learningRemindersEnabled: value });
      setSettings(updated);
    } catch (err: unknown) {
      console.error('Failed to update reminder setting:', err);
    }
  };

  const handleResetProgress = () => {
    Alert.alert(
      'Reset Learning Progress?',
      'This will delete your XP, coins, badges, streaks, and lesson progress. Your child profile and settings will be kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Progress',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await resetLearningProgress();
              Alert.alert(
                'Progress Reset',
                'Your learning progress has been reset.'
              );
            } catch (err: unknown) {
              console.error('Failed to reset learning progress:', err);
              Alert.alert(
                'Error',
                'Could not reset learning progress. Please try again.'
              );
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  const handleDeleteAllData = () => {
    Alert.alert(
      'Delete Local Application Data?',
      'This will permanently remove all locally stored information on this device, including your child profile, onboarding setup, settings, and all learning progress.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All Data',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await deleteAllLocalData();
              router.replace('/(auth)/welcome');
            } catch (err: unknown) {
              console.error('Failed to delete local data:', err);
              Alert.alert(
                'Error',
                'Could not delete local application data. Please try again.'
              );
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  if (loading && !settings) {
    return (
      <ScreenContainer contentContainerStyle={styles.center}>
        <ActivityIndicator size="large" color={colors.darkBrown} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <AppText variant="heading" color="darkBrown">
        Settings
      </AppText>

      <Card style={styles.sectionCard}>
        <AppText variant="subtitle" color="darkBrown">
          Learning Settings
        </AppText>

        <View style={styles.settingRow}>
          <View style={styles.settingText}>
            <AppText variant="button" color="darkBrown">
              Sound Effects
            </AppText>
            <AppText variant="caption" color="textSecondary">
              Enable or mute learning audio playback
            </AppText>
          </View>
          <Switch
            value={settings?.soundEffectsEnabled ?? true}
            onValueChange={handleToggleSound}
            disabled={busy}
            trackColor={{ false: colors.border, true: colors.mintGreen }}
            thumbColor={colors.sunshineYellow}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingText}>
            <AppText variant="button" color="darkBrown">
              Learning Reminder Preference
            </AppText>
            <AppText variant="caption" color="textSecondary">
              Saved locally on this device
            </AppText>
          </View>
          <Switch
            value={settings?.learningRemindersEnabled ?? false}
            onValueChange={handleToggleReminders}
            disabled={busy}
            trackColor={{ false: colors.border, true: colors.mintGreen }}
            thumbColor={colors.sunshineYellow}
          />
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <AppText variant="subtitle" color="darkBrown">
          Display Settings
        </AppText>
        <View style={styles.settingRow}>
          <View style={styles.settingText}>
            <AppText variant="button" color="darkBrown">
              Theme
            </AppText>
            <AppText variant="caption" color="textSecondary">
              BerriBop Storybook Light Theme
            </AppText>
          </View>
          <AppText variant="caption" color="darkBrown">
            Light
          </AppText>
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <AppText variant="subtitle" color="darkBrown">
          Application Settings
        </AppText>
        <AppText variant="body" color="darkBrown">
          About BerriBop: An offline-first English-learning adventure for
          children.
        </AppText>
        <AppText variant="caption" color="textSecondary">
          Version: {appVersion}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          Privacy: All profiles, progress, and settings stay locally on your
          device. No personal data is sent to external servers.
        </AppText>
      </Card>

      <Card style={styles.sectionCard}>
        <AppText variant="subtitle" color="darkBrown">
          Data Management
        </AppText>
        <Button
          label="Reset Learning Progress"
          variant="secondary"
          onPress={handleResetProgress}
          disabled={busy}
        />
        <Button
          label="Delete Local Application Data"
          variant="secondary"
          onPress={handleDeleteAllData}
          disabled={busy}
        />
      </Card>

      <Button
        label="Back"
        variant="primary"
        onPress={() => router.back()}
        disabled={busy}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionCard: {
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  settingText: {
    flex: 1,
    gap: spacing.xs,
  },
});
