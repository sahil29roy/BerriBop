import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../constants/theme';
import { ChildProfile } from '../../types/profile';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface ProfileSummaryCardProps {
  profile: ChildProfile;
  onEdit: () => void;
}

export function ProfileSummaryCard({
  profile,
  onEdit,
}: ProfileSummaryCardProps) {
  return (
    <View style={styles.container}>
      <Card backgroundColor={colors.sunshineYellow} style={styles.identityCard}>
        <AppText variant="caption" color="darkBrown">
          Learner Nickname
        </AppText>
        <AppText variant="heading" color="darkBrown">
          {profile.displayName}
        </AppText>
        <AppText variant="body" color="darkBrown">
          Age: {profile.age} years old
        </AppText>
      </Card>

      <Card style={styles.interestsCard}>
        <AppText variant="subtitle" color="darkBrown">
          Learning Interests
        </AppText>
        <View style={styles.chipsWrap}>
          {profile.interests.map((interest) => (
            <View key={interest} style={styles.chip}>
              <AppText variant="caption" color="darkBrown">
                {interest}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Button label="Edit Profile" variant="primary" onPress={onEdit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  identityCard: {
    gap: spacing.xs,
    padding: spacing.lg,
  },
  interestsCard: {
    gap: spacing.componentSpacing,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.mintGreen,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
