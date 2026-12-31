import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { AdaptiveInsightsCard } from '../../src/components/dashboard/AdaptiveInsightsCard';
import { CategoryShortcuts } from '../../src/components/dashboard/CategoryShortcuts';
import { ContinueLearningCard } from '../../src/components/dashboard/ContinueLearningCard';
import { DailyGoalCard } from '../../src/components/dashboard/DailyGoalCard';
import { StatsGrid } from '../../src/components/dashboard/StatsGrid';
import { WelcomeBanner } from '../../src/components/dashboard/WelcomeBanner';
import { AppText } from '../../src/components/ui/AppText';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { colors, spacing } from '../../src/constants/theme';
import { getDashboardData } from '../../src/services/dashboardService';
import { DashboardData } from '../../src/types/dashboard';

export default function HomeScreen() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setLoading(true);
      setError(null);

      getDashboardData()
        .then((dashboardData) => {
          if (isActive) {
            setData(dashboardData);
          }
        })
        .catch((err: unknown) => {
          console.error('Failed to load dashboard data:', err);
          if (isActive) {
            setError('Could not load your dashboard right now.');
          }
        })
        .finally(() => {
          if (isActive) {
            setLoading(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, [])
  );

  if (loading && !data) {
    return (
      <ScreenContainer contentContainerStyle={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.darkBrown} />
      </ScreenContainer>
    );
  }

  if (error && !data) {
    return (
      <ScreenContainer contentContainerStyle={styles.centerContainer}>
        <Card backgroundColor={colors.sunshineYellow}>
          <AppText variant="body" color="darkBrown" align="center">
            {error}
          </AppText>
        </Card>
      </ScreenContainer>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <WelcomeBanner profileName={data.profileName} />
      <StatsGrid stats={data.stats} />
      <DailyGoalCard stats={data.stats} />
      <ContinueLearningCard
        item={data.continueLearning}
        onContinueLesson={(lessonId) => router.push(`/lessons/${lessonId}`)}
        onExploreWorlds={() => router.push('/(tabs)/adventure')}
      />
      <AdaptiveInsightsCard
        summary={data.adaptiveSummary}
        onSelectCategory={(worldId) => router.push(`/worlds/${worldId}`)}
      />
      <CategoryShortcuts
        onSelectWorld={(worldId) => router.push(`/worlds/${worldId}`)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
