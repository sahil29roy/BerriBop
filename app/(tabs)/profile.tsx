import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ProfileEditForm } from '../../src/components/profile/ProfileEditForm';
import { ProfileSummaryCard } from '../../src/components/profile/ProfileSummaryCard';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { assets } from '../../src/constants/assets';
import { colors, radius, spacing } from '../../src/constants/theme';
import { useChildProfile } from '../../src/hooks/useChildProfile';
import { LearningInterest } from '../../src/types/onboarding';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, loading, saving, error, loadProfile, saveProfileUpdates } =
    useChildProfile();
  const [isEditing, setIsEditing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const handleSave = async (
    displayName: string,
    interests: LearningInterest[]
  ) => {
    const ok = await saveProfileUpdates({ displayName, interests });
    if (ok) {
      setIsEditing(false);
    }
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarBadge}>
          <Image
            source={assets.mascots.bear}
            style={styles.avatar}
            resizeMode="contain"
            accessibilityLabel="BerriBop bear mascot"
          />
        </View>
        <View style={styles.headerText}>
          <AppText variant="heading" color="darkBrown">
            My Profile
          </AppText>
          <AppText variant="body" color="textSecondary">
            Your BerriBop learning card
          </AppText>
        </View>
      </View>

      {loading ? (
        <Card style={styles.centerCard}>
          <ActivityIndicator size="large" color={colors.darkBrown} />
        </Card>
      ) : error ? (
        <Card backgroundColor={colors.sunshineYellow} style={styles.centerCard}>
          <AppText variant="body" color="darkBrown" align="center">
            {error}
          </AppText>
        </Card>
      ) : !profile ? (
        <Card style={styles.emptyCard}>
          <AppText variant="subtitle" color="darkBrown" align="center">
            No profile found yet
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            Complete onboarding to create your learner profile.
          </AppText>
          <Button
            label="Go to Onboarding"
            variant="primary"
            onPress={() => router.push('/onboarding')}
          />
        </Card>
      ) : isEditing ? (
        <ProfileEditForm
          profile={profile}
          saving={saving}
          onCancel={() => setIsEditing(false)}
          onSave={handleSave}
        />
      ) : (
        <ProfileSummaryCard
          profile={profile}
          onEdit={() => setIsEditing(true)}
        />
      )}

      <Button
        label="App Settings"
        variant="secondary"
        onPress={() => router.push('/settings')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarBadge: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    backgroundColor: colors.mintGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  centerCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
