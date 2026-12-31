import { Stack } from 'expo-router';
import { OnboardingProvider } from '../../src/hooks/useOnboarding';

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack screenOptions={{ headerShown: false, animation: 'none' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="age" />
        <Stack.Screen name="interests" />
        <Stack.Screen name="assessment" />
        <Stack.Screen name="review" />
      </Stack>
    </OnboardingProvider>
  );
}
