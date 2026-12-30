import { StyleSheet, View } from 'react-native';
import { AppText } from '../../src/components/ui/AppText';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { spacing } from '../../src/constants/theme';

export default function WelcomeScreen() {
  const handlePress = () => {};

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <AppText variant="heading">BerriBop</AppText>
        <AppText variant="subtitle">
          Playful English learning for curious kids
        </AppText>
      </View>

      <Card>
        <AppText variant="body">
          Welcome to the BerriBop design system preview. Warm surfaces, rounded
          corners, and friendly colours keep every screen clear and cheerful.
        </AppText>
      </Card>

      <View style={styles.actions}>
        <Button
          label="Start Learning"
          variant="primary"
          onPress={handlePress}
        />
        <Button
          label="Explore Worlds"
          variant="secondary"
          onPress={handlePress}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    gap: spacing.sectionSpacing,
  },
  header: {
    gap: spacing.sm,
  },
  actions: {
    gap: spacing.componentSpacing,
  },
});
