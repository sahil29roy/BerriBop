import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppText } from '../../src/components/ui/AppText';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { assets } from '../../src/constants/assets';
import { colors, radius, spacing } from '../../src/constants/theme';
import { getGamificationSummary } from '../../src/repositories/gamificationRepository';
import { GamificationSummary } from '../../src/types/gamification';

export default function RewardsScreen() {
  const [summary, setSummary] = useState<GamificationSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      getGamificationSummary()
        .then((data) => {
          if (active) {
            setSummary(data);
          }
        })
        .catch((err: unknown) => {
          console.error('Failed to load rewards summary:', err);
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

  if (loading && !summary) {
    return (
      <ScreenContainer contentContainerStyle={styles.center}>
        <ActivityIndicator size="large" color={colors.darkBrown} />
      </ScreenContainer>
    );
  }

  if (!summary) {
    return (
      <ScreenContainer contentContainerStyle={styles.center}>
        <Card>
          <AppText variant="body" color="darkBrown" align="center">
            Could not load rewards right now.
          </AppText>
        </Card>
      </ScreenContainer>
    );
  }

  const levelSpan = Math.max(
    1,
    summary.nextLevelXp - summary.currentLevelBaseXp
  );
  const levelProgress = Math.min(
    1,
    Math.max(0, (summary.totalXp - summary.currentLevelBaseXp) / levelSpan)
  );
  const unlockedBadges = summary.badges.filter((b) => b.unlocked);
  const lockedBadges = summary.badges.filter((b) => !b.unlocked);

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <Card backgroundColor={colors.sunshineYellow} style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.heroText}>
            <AppText variant="caption" color="darkBrown">
              Current Level
            </AppText>
            <AppText variant="heading" color="darkBrown">
              Level {summary.currentLevel}
            </AppText>
            <AppText variant="caption" color="darkBrown">
              {summary.totalXp} / {summary.nextLevelXp} XP
            </AppText>
          </View>
          <View style={styles.mascotCircle}>
            <Image
              source={assets.mascots.bear}
              style={styles.mascot}
              resizeMode="contain"
              accessibilityLabel="BerriBop bear mascot"
            />
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(levelProgress * 100)}%` },
            ]}
          />
        </View>
      </Card>

      <View style={styles.statsRow}>
        <Card backgroundColor={colors.mintGreen} style={styles.statCard}>
          <AppText variant="subheading" color="darkBrown">
            {summary.totalXp}
          </AppText>
          <AppText variant="caption" color="darkBrown">
            Total XP
          </AppText>
        </Card>
        <Card backgroundColor={colors.skyBlue} style={styles.statCard}>
          <AppText variant="subheading" color="darkBrown">
            {summary.coinBalance}
          </AppText>
          <AppText variant="caption" color="darkBrown">
            Coins
          </AppText>
        </Card>
      </View>

      <Card style={styles.milestoneCard}>
        <AppText variant="subtitle" color="darkBrown">
          Learning Milestones
        </AppText>
        <AppText variant="body" color="darkBrown">
          Current Streak: {summary.currentStreak} days (Longest:{' '}
          {summary.longestStreak} days)
        </AppText>
        <AppText variant="body" color="darkBrown">
          Today&apos;s Goal: {summary.dailyGoalCompleted} /{' '}
          {summary.dailyGoalTarget} activities
        </AppText>
        <AppText variant="caption" color="textSecondary">
          Badges Unlocked: {unlockedBadges.length} / {summary.badges.length}
        </AppText>
      </Card>

      <View style={styles.badgesSection}>
        <AppText variant="subtitle" color="darkBrown">
          Unlocked Badges ({unlockedBadges.length})
        </AppText>
        {unlockedBadges.length === 0 ? (
          <Card style={styles.emptyBadgeCard}>
            <AppText variant="body" color="textSecondary">
              Complete a lesson or activity to earn your first badge!
            </AppText>
          </Card>
        ) : (
          unlockedBadges.map((badge) => (
            <Card
              key={badge.id}
              backgroundColor={colors.mintGreen}
              style={styles.badgeCard}
            >
              <Image
                source={assets.mascots[badge.imageKey]}
                style={styles.badgeImage}
                resizeMode="contain"
                accessibilityLabel={badge.name}
              />
              <View style={styles.badgeText}>
                <AppText variant="button" color="darkBrown">
                  {badge.name}
                </AppText>
                <AppText variant="caption" color="darkBrown">
                  {badge.description}
                </AppText>
              </View>
            </Card>
          ))
        )}
      </View>

      <View style={styles.badgesSection}>
        <AppText variant="subtitle" color="darkBrown">
          Locked Badges ({lockedBadges.length})
        </AppText>
        {lockedBadges.map((badge) => (
          <Card
            key={badge.id}
            backgroundColor={colors.disabledBackground}
            style={styles.badgeCard}
          >
            <Image
              source={assets.mascots[badge.imageKey]}
              style={[styles.badgeImage, styles.lockedImage]}
              resizeMode="contain"
              accessibilityLabel={badge.name}
            />
            <View style={styles.badgeText}>
              <AppText variant="button" color="disabledText">
                {badge.name}
              </AppText>
              <AppText variant="caption" color="disabledText">
                {badge.description}
              </AppText>
            </View>
          </Card>
        ))}
      </View>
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
  heroCard: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  heroText: {
    flex: 1,
    gap: spacing.xs,
  },
  mascotCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.warmBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascot: {
    width: 58,
    height: 58,
  },
  progressTrack: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.warmBackground,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.green,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
  },
  statCard: {
    flex: 1,
    gap: spacing.xs,
    alignItems: 'center',
  },
  milestoneCard: {
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgesSection: {
    gap: spacing.sm,
  },
  emptyBadgeCard: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeImage: {
    width: 48,
    height: 48,
  },
  lockedImage: {
    opacity: 0.45,
  },
  badgeText: {
    flex: 1,
    gap: spacing.xs,
  },
});
